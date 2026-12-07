import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private hasAppRole = false;

  constructor() {
    super({
      log:
        process.env.NODE_ENV === 'development'
          ? ['warn', 'error']
          : ['error'],
      errorFormat: 'pretty',
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      const roleCheck = await this.$queryRaw<{ exists: boolean }[]>`
        SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'nexora_app') AS "exists"
      `;
      this.hasAppRole = Boolean(roleCheck?.[0]?.exists);
      this.logger.log(
        `Connected to PostgreSQL via Prisma (RLS role nexora_app: ${this.hasAppRole ? 'ACTIVE' : 'FALLBACK'})`,
      );
    } catch (err: any) {
      this.logger.warn(`Prisma connection pending: ${err.message}`);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /**
   * Executes database operations inside a PostgreSQL transaction scoped to a single workspace
   * using transaction-local `set_config(..., true)` and the non-BYPASSRLS `nexora_app` role.
   * Pooled connections never retain tenant context after commit or rollback.
   */
  async withWorkspaceContext<T>(
    workspaceId: string,
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
    options?: { userId?: string },
  ): Promise<T> {
    if (!workspaceId || !UUID_REGEX.test(workspaceId)) {
      throw new BadRequestException('Invalid workspace tenant identifier');
    }

    return this.$transaction(async (tx) => {
      if (this.hasAppRole) {
        await tx.$executeRawUnsafe('SET LOCAL ROLE nexora_app');
      }
      await tx.$executeRaw`SELECT set_config('app.current_workspace_id', ${workspaceId}, true)`;
      if (options?.userId && UUID_REGEX.test(options.userId)) {
        await tx.$executeRaw`SELECT set_config('app.current_user_id', ${options.userId}, true)`;
      }
      return fn(tx);
    });
  }

  /**
   * Executes privileged system-level operations (e.g. Super Admin governance or global audit logging)
   * with explicit transaction-local `SYSTEM_ADMIN` RLS scope.
   */
  async withSystemContext<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.rls_mode', 'SYSTEM_ADMIN', true)`;
      return fn(tx);
    });
  }
}

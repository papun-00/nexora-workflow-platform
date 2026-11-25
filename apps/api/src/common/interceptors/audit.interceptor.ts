import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../prisma/prisma.service';
import { AuditAction } from '@nexora/shared';

@Injectable()
export class AuditLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditLoggingInterceptor.name);

  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, user, ip } = request;
    const userAgent = request.get('user-agent') || 'Unknown';

    // Only log mutating requests (POST, PUT, PATCH, DELETE)
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);

    return next.handle().pipe(
      tap({
        next: async () => {
          if (isMutating && user?.id) {
            try {
              let action: AuditAction = AuditAction.SYSTEM_SETTING_CHANGED;
              if (url.includes('/auth/login')) action = AuditAction.USER_LOGIN;
              else if (url.includes('/auth/logout')) action = AuditAction.USER_LOGOUT;
              else if (url.includes('/workspaces') && method === 'POST') action = AuditAction.WORKSPACE_CREATED;
              else if (url.includes('/workspaces') && method === 'DELETE') action = AuditAction.WORKSPACE_DELETED;
              else if (url.includes('/projects') && method === 'POST') action = AuditAction.PROJECT_CREATED;
              else if (url.includes('/projects') && method === 'DELETE') action = AuditAction.PROJECT_DELETED;
              else if (url.includes('/tasks') && method === 'DELETE') action = AuditAction.TASK_DELETED;
              else if (url.includes('/files') && method === 'POST') action = AuditAction.FILE_UPLOADED;
              else if (url.includes('/files') && method === 'DELETE') action = AuditAction.FILE_DELETED;

              const workspaceId =
                request.params?.workspaceId ||
                (request.params?.id && (url.includes('/workspaces/') || url.endsWith('/workspaces'))
                  ? request.params.id
                  : null) ||
                request.body?.workspaceId ||
                null;

              await this.prisma.auditLog.create({
                data: {
                  userId: user.id,
                  workspaceId,
                  action,
                  ipAddress: ip,
                  userAgent,
                  resource: `${method} ${url}`,
                  metadata: {
                    body: request.body ? Object.keys(request.body) : [],
                    timestamp: new Date().toISOString(),
                  },
                },
              });
            } catch (err: any) {
              this.logger.error(`Failed to write audit log: ${err.message}`);
            }
          }
        },
      }),
    );
  }
}

import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { PrismaService } from '../common/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuditAction, WorkspaceRole, SystemRole } from '@nexora/shared';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private parseDeviceLabel(userAgent?: string): string {
    if (!userAgent) return 'API / CLI Client';
    const ua = userAgent.toLowerCase();
    const browser = ua.includes('edg')
      ? 'Edge'
      : ua.includes('chrome')
        ? 'Chrome'
        : ua.includes('safari')
          ? 'Safari'
          : ua.includes('firefox')
            ? 'Firefox'
            : 'Browser';
    const os = ua.includes('mac')
      ? 'macOS'
      : ua.includes('windows')
        ? 'Windows'
        : ua.includes('linux')
          ? 'Linux'
          : ua.includes('iphone') || ua.includes('android')
            ? 'Mobile'
            : 'Unknown OS';
    return `${browser} on ${os}`;
  }

  async register(dto: RegisterDto, ip?: string, userAgent?: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existing) {
      throw new ConflictException('An account with this email address already exists');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: Number(process.env.ARGON2_MEMORY_COST) || 65536,
      timeCost: Number(process.env.ARGON2_TIME_COST) || 3,
      parallelism: Number(process.env.ARGON2_PARALLELISM) || 4,
    });

    const { user } = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: dto.email.toLowerCase().trim(),
          passwordHash,
          profile: {
            create: {
              fullName: dto.fullName.trim(),
              jobTitle: dto.jobTitle?.trim(),
            },
          },
          preferences: {
            create: {
              theme: 'light',
            },
          },
        },
        include: {
          profile: true,
          preferences: true,
        },
      });

      const slug = `${dto.fullName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-workspace-${Date.now().toString().slice(-4)}`;
      const newWorkspace = await tx.workspace.create({
        data: {
          name: `${dto.fullName}'s Workspace`,
          slug,
          description: 'Personal initial workspace',
          ownerId: newUser.id,
          members: {
            create: {
              userId: newUser.id,
              role: WorkspaceRole.OWNER,
            },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          userId: newUser.id,
          workspaceId: newWorkspace?.id || null,
          action: AuditAction.USER_REGISTERED,
          ipAddress: ip,
          userAgent,
          resource: 'POST /api/v1/auth/register',
        },
      });

      return { user: newUser, workspace: newWorkspace };
    });

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.systemRole as any,
      ip,
      userAgent,
    );
    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, tokens };
  }

  async login(dto: LoginDto, ip?: string, userAgent?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      include: {
        profile: true,
        preferences: true,
        workspaceMemberships: {
          include: { workspace: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('This account has been deactivated. Contact an administrator.');
    }

    const isMatch = await argon2.verify(user.passwordHash, dto.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        action: AuditAction.USER_LOGIN,
        ipAddress: ip,
        userAgent,
        resource: 'POST /api/v1/auth/login',
      },
    });

    const tokens = await this.generateTokens(
      user.id,
      user.email,
      user.systemRole as any,
      ip,
      userAgent,
    );
    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, tokens };
  }

  /**
   * Atomic Refresh Token Rotation with Token-Family Replay Detection & Concurrency Safety
   */
  async refreshTokens(refreshToken: string, ip?: string, userAgent?: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret:
          process.env.JWT_REFRESH_SECRET ||
          'nexora_super_secret_refresh_jwt_key_at_least_32_chars_long_2026!',
      });

      const tokenHash = this.hashToken(refreshToken);

      const txResult = await this.prisma.$transaction(async (tx) => {
        const storedToken = await tx.refreshToken.findUnique({
          where: { tokenHash },
        });

        if (!storedToken) {
          return { status: 'NOT_FOUND' as const };
        }

        const now = new Date();
        const familyId =
          storedToken.familyId || payload.familyId || crypto.randomUUID();

        // Replay Attack Check: token already revoked prior to this request
        if (storedToken.isRevoked) {
          return {
            status: 'REVOKED_REPLAY' as const,
            userId: storedToken.userId,
            familyId,
          };
        }

        // Expiration Check
        if (storedToken.expiresAt <= now) {
          await tx.refreshToken.updateMany({
            where: { id: storedToken.id, isRevoked: false },
            data: {
              isRevoked: true,
              revokedAt: now,
              revokeReason: 'EXPIRED',
            },
          });
          return { status: 'EXPIRED' as const };
        }

        // Atomic Compare-And-Swap Consumption (protects against concurrent race condition!)
        const consumed = await tx.refreshToken.updateMany({
          where: {
            id: storedToken.id,
            isRevoked: false,
            expiresAt: { gt: now },
          },
          data: {
            isRevoked: true,
            revokedAt: now,
            lastUsedAt: now,
            revokeReason: 'ROTATED',
          },
        });

        if (consumed.count === 0) {
          return {
            status: 'CONCURRENT_REPLAY' as const,
            userId: storedToken.userId,
            familyId,
          };
        }

        const user = await tx.user.findUnique({
          where: { id: payload.sub },
        });

        if (!user || !user.isActive) {
          return { status: 'UNAUTHORIZED_USER' as const };
        }

        const tokens = await this.generateTokensWithClient(
          tx,
          user.id,
          user.email,
          user.systemRole as any,
          ip,
          userAgent,
          familyId,
          storedToken.id,
        );
        return { status: 'OK' as const, tokens };
      });

      if (txResult.status === 'NOT_FOUND') {
        throw new UnauthorizedException('Refresh token is invalid or unrecognized');
      }

      if (txResult.status === 'EXPIRED') {
        throw new UnauthorizedException('Refresh token is invalid or has expired');
      }

      if (txResult.status === 'UNAUTHORIZED_USER') {
        throw new UnauthorizedException('User is not authorized');
      }

      if (
        txResult.status === 'REVOKED_REPLAY' ||
        txResult.status === 'CONCURRENT_REPLAY'
      ) {
        const reason =
          txResult.status === 'REVOKED_REPLAY'
            ? 'TOKEN_REUSE_DETECTED'
            : 'CONCURRENT_REUSE_DETECTED';
        const revokedAt = new Date();
        this.logger.warn(
          `Security alert (${reason}): Refresh token reuse detected for user=${txResult.userId} family=${txResult.familyId}. Revoking token family.`,
        );
        // Committed outside transaction so throwing UnauthorizedException never rolls back family revocation
        await this.prisma.refreshToken.updateMany({
          where: { familyId: txResult.familyId },
          data: {
            isRevoked: true,
            revokedAt,
            revokeReason: reason,
          },
        });
        await this.safeWriteAudit(
          this.prisma,
          txResult.userId,
          ip,
          userAgent,
          { event: reason, familyId: txResult.familyId },
        );
        throw new UnauthorizedException(
          'Security alert: Refresh token reuse detected. Session family revoked.',
        );
      }

      return txResult.tokens;
    } catch (err: any) {
      if (err?.name === 'UnauthorizedException' || err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string, refreshToken?: string) {
    const now = new Date();
    if (refreshToken) {
      const tokenHash = this.hashToken(refreshToken);
      const token = await this.prisma.refreshToken.findUnique({
        where: { tokenHash },
      });

      if (token && token.userId === userId) {
        await this.prisma.refreshToken.updateMany({
          where: { userId, familyId: token.familyId, isRevoked: false },
          data: {
            isRevoked: true,
            revokedAt: now,
            revokeReason: 'USER_LOGOUT',
          },
        });
      }
    } else {
      await this.prisma.refreshToken.updateMany({
        where: { userId, isRevoked: false },
        data: {
          isRevoked: true,
          revokedAt: now,
          revokeReason: 'USER_LOGOUT_ALL',
        },
      });
    }

    return { success: true, message: 'Logged out successfully' };
  }

  async listActiveSessions(userId: string, currentRefreshToken?: string) {
    const now = new Date();
    const currentHash = currentRefreshToken ? this.hashToken(currentRefreshToken) : null;

    const tokens = await this.prisma.refreshToken.findMany({
      where: {
        userId,
        isRevoked: false,
        expiresAt: { gt: now },
      },
      select: {
        id: true,
        familyId: true,
        tokenHash: true,
        deviceLabel: true,
        ipAddress: true,
        userAgent: true,
        lastUsedAt: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Deduplicate by familyId and NEVER return tokenHash
    const sessionMap = new Map<string, any>();
    for (const t of tokens) {
      const existing = sessionMap.get(t.familyId);
      const isCurrent = Boolean(currentHash && t.tokenHash === currentHash);
      if (!existing || isCurrent) {
        sessionMap.set(t.familyId, {
          familyId: t.familyId,
          deviceLabel: t.deviceLabel || this.parseDeviceLabel(t.userAgent || undefined),
          ipAddress: t.ipAddress || 'Unknown IP',
          userAgent: t.userAgent || 'Unknown Client',
          lastUsedAt: t.lastUsedAt || t.createdAt,
          createdAt: t.createdAt,
          expiresAt: t.expiresAt,
          isCurrent,
        });
      }
    }

    return Array.from(sessionMap.values());
  }

  async revokeSessionFamily(userId: string, familyId: string, ip?: string, userAgent?: string) {
    const now = new Date();
    const res = await this.prisma.refreshToken.updateMany({
      where: { userId, familyId, isRevoked: false },
      data: {
        isRevoked: true,
        revokedAt: now,
        revokeReason: 'SESSION_REVOKED',
      },
    });

    if (res.count === 0) {
      throw new NotFoundException('Active session not found');
    }

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.USER_LOGOUT,
        ipAddress: ip,
        userAgent,
        resource: `DELETE /api/v1/auth/sessions/${familyId}`,
        metadata: { familyId },
      },
    });

    return { success: true, message: 'Session revoked successfully', familyId };
  }

  async revokeAllSessions(userId: string, ip?: string, userAgent?: string) {
    const now = new Date();
    await this.prisma.refreshToken.updateMany({
      where: { userId, isRevoked: false },
      data: {
        isRevoked: true,
        revokedAt: now,
        revokeReason: 'REVOKE_ALL_SESSIONS',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.USER_LOGOUT,
        ipAddress: ip,
        userAgent,
        resource: 'DELETE /api/v1/auth/sessions',
      },
    });

    return { success: true, message: 'All active sessions revoked' };
  }

  private async safeWriteAudit(
    tx: Prisma.TransactionClient,
    userId: string,
    ip: string | undefined,
    userAgent: string | undefined,
    metadata: Record<string, any>,
  ) {
    try {
      await tx.auditLog.create({
        data: {
          userId,
          action: AuditAction.SYSTEM_SETTING_CHANGED,
          ipAddress: ip,
          userAgent,
          resource: `POST /api/v1/auth/refresh (${metadata.event})`,
          metadata,
        },
      });
    } catch {
      // Non-blocking audit log fallback
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
    systemRole: SystemRole,
    ip?: string,
    userAgent?: string,
    familyId?: string,
    parentTokenId?: string,
  ) {
    return this.generateTokensWithClient(
      this.prisma,
      userId,
      email,
      systemRole,
      ip,
      userAgent,
      familyId,
      parentTokenId,
    );
  }

  private async generateTokensWithClient(
    db: Prisma.TransactionClient | PrismaService,
    userId: string,
    email: string,
    systemRole: SystemRole,
    ip?: string,
    userAgent?: string,
    familyId?: string,
    parentTokenId?: string,
  ) {
    const resolvedFamilyId = familyId || crypto.randomUUID();
    const jti = crypto.randomUUID();
    const payload = { sub: userId, email, systemRole, jti, familyId: resolvedFamilyId };

    const accessToken = this.jwtService.sign(payload, {
      secret:
        process.env.JWT_ACCESS_SECRET ||
        'nexora_super_secret_access_jwt_key_at_least_32_chars_long_2026!',
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret:
        process.env.JWT_REFRESH_SECRET ||
        'nexora_super_secret_refresh_jwt_key_at_least_32_chars_long_2026!',
      expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any,
    });

    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await db.refreshToken.create({
      data: {
        userId,
        familyId: resolvedFamilyId,
        parentTokenId: parentTokenId || null,
        tokenHash,
        expiresAt,
        deviceLabel: this.parseDeviceLabel(userAgent),
        ipAddress: ip,
        userAgent,
      },
    });

    return {
      accessToken,
      refreshToken,
      familyId: resolvedFamilyId,
      expiresIn: 900,
      tokenType: 'Bearer',
    };
  }
}

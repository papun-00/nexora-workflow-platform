import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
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

  async register(dto: RegisterDto, ip?: string, userAgent?: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existing) {
      throw new ConflictException('An account with this email address already exists');
    }

    const passwordHash = await argon2.hash(dto.password, {
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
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

      // Automatically create a default personal workspace for the new user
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

    const tokens = await this.generateTokens(user.id, user.email, user.systemRole as any, ip, userAgent);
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

    const tokens = await this.generateTokens(user.id, user.email, user.systemRole as any, ip, userAgent);
    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, tokens };
  }

  async refreshTokens(refreshToken: string, ip?: string, userAgent?: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'nexora_super_secret_refresh_jwt_key_at_least_32_chars_long_2026!',
      });

      const tokenHash = this.hashToken(refreshToken);
      const storedToken = await this.prisma.refreshToken.findUnique({
        where: { tokenHash },
      });

      // Defensive Security: OAuth 2.0 Refresh Token Reuse / Replay Attack Detection
      if (storedToken && storedToken.isRevoked) {
        this.logger.warn(`Security alert: Revoked refresh token reuse attempted by user ${storedToken.userId}. Revoking all sessions.`);
        await this.prisma.refreshToken.updateMany({
          where: { userId: storedToken.userId },
          data: { isRevoked: true },
        });
        try {
          await this.prisma.auditLog.create({
            data: {
              userId: storedToken.userId,
              action: AuditAction.SYSTEM_SETTING_CHANGED,
              ipAddress: ip,
              userAgent,
              resource: 'POST /api/v1/auth/refresh (TOKEN_REUSE_DETECTED)',
            },
          });
        } catch {
          // Non-blocking audit log
        }
        throw new UnauthorizedException('Security alert: Refresh token reuse detected. All sessions revoked.');
      }

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Refresh token is invalid or has expired');
      }

      // Invalidate old token (Rotation)
      await this.prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { isRevoked: true },
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User is not authorized');
      }

      return await this.generateTokens(user.id, user.email, user.systemRole as any, ip, userAgent);
    } catch (err: any) {
      if (err?.name === 'UnauthorizedException' || err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      const tokenHash = this.hashToken(refreshToken);
      await this.prisma.refreshToken.updateMany({
        where: { userId, tokenHash },
        data: { isRevoked: true },
      });
    } else {
      // Revoke all tokens for this user
      await this.prisma.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      });
    }
    return { success: true, message: 'Logged out successfully' };
  }

  private async generateTokens(
    userId: string,
    email: string,
    systemRole: SystemRole,
    ip?: string,
    userAgent?: string,
  ) {
    const jti = crypto.randomUUID();
    const payload = { sub: userId, email, systemRole, jti };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'nexora_super_secret_access_jwt_key_at_least_32_chars_long_2026!',
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'nexora_super_secret_refresh_jwt_key_at_least_32_chars_long_2026!',
      expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any,
    });

    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
        ipAddress: ip,
        userAgent,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 mins
      tokenType: 'Bearer',
    };
  }
}

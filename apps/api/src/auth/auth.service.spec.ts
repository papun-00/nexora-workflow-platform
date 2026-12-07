import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: any;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      workspace: {
        create: jest.fn(),
      },
      refreshToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      auditLog: {
        create: jest.fn(),
      },
      $transaction: jest.fn((cb) => (typeof cb === 'function' ? cb(prisma) : Promise.all(cb))),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mocked.jwt.token'),
      verify: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should throw ConflictException if user email already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: '1', email: 'alex@nexora.io' });

      await expect(
        service.register({
          email: 'alex@nexora.io',
          password: 'Password123!',
          fullName: 'Alex Vance',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should hash password with Argon2id, create user, and issue a session family', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'new-user-id',
        email: 'new@nexora.io',
        systemRole: 'USER',
        profile: { fullName: 'New User' },
        preferences: {},
      });
      prisma.workspace.create.mockResolvedValue({
        id: 'ws-new',
        name: "New User's Workspace",
        slug: 'new-user-workspace-1234',
      });

      const result = await service.register({
        email: 'new@nexora.io',
        password: 'SecurePassword123!',
        fullName: 'New User',
      });

      expect(result).toHaveProperty('tokens');
      expect(result.tokens).toHaveProperty('accessToken');
      expect(result.tokens).toHaveProperty('familyId');
      expect(result.user.email).toBe('new@nexora.io');
    });
  });

  describe('login', () => {
    it('should reject with UnauthorizedException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'unknown@nexora.io',
          password: 'WrongPassword!',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should verify password against Argon2id hash', async () => {
      const password = 'CorrectPassword123!';
      const hash = await argon2.hash(password);

      prisma.user.findUnique.mockResolvedValue({
        id: 'user-id',
        email: 'alex@nexora.io',
        passwordHash: hash,
        isActive: true,
        systemRole: 'USER',
        profile: { fullName: 'Alex' },
      });

      const result = await service.login({
        email: 'alex@nexora.io',
        password,
      });

      expect(result).toHaveProperty('tokens');
      expect(result.tokens.familyId).toBeDefined();
      expect(result.user.id).toBe('user-id');
    });
  });

  describe('refreshTokens', () => {
    it('should detect reuse of a revoked token, revoke the entire family atomically, and raise security alert', async () => {
      jwtService.verify.mockReturnValue({ sub: 'compromised-user-id', familyId: 'fam-123' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'revoked-token-id',
        userId: 'compromised-user-id',
        familyId: 'fam-123',
        isRevoked: true,
        expiresAt: new Date(Date.now() + 100000),
      });

      await expect(
        service.refreshTokens('already.revoked.jwt'),
      ).rejects.toThrow('Security alert: Refresh token reuse detected. Session family revoked.');

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { familyId: 'fam-123' },
          data: expect.objectContaining({
            isRevoked: true,
            revokeReason: 'TOKEN_REUSE_DETECTED',
          }),
        }),
      );
    });

    it('should detect concurrent refresh race when atomic updateMany returns count 0 and revoke family', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-race', familyId: 'fam-race' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'race-token-id',
        userId: 'user-race',
        familyId: 'fam-race',
        isRevoked: false,
        expiresAt: new Date(Date.now() + 100000),
      });
      prisma.refreshToken.updateMany.mockResolvedValueOnce({ count: 0 }).mockResolvedValueOnce({ count: 2 });

      await expect(service.refreshTokens('racing.jwt')).rejects.toThrow(
        'Security alert: Refresh token reuse detected. Session family revoked.',
      );

      expect(prisma.refreshToken.updateMany).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          where: { familyId: 'fam-race' },
          data: expect.objectContaining({ revokeReason: 'CONCURRENT_REUSE_DETECTED' }),
        }),
      );
    });

    it('should reject expired refresh tokens and mark them EXPIRED', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-1', familyId: 'fam-exp' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'exp-token-id',
        userId: 'user-1',
        familyId: 'fam-exp',
        isRevoked: false,
        expiresAt: new Date(Date.now() - 5000),
      });

      await expect(service.refreshTokens('expired.jwt')).rejects.toThrow(
        'Refresh token is invalid or has expired',
      );

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'exp-token-id', isRevoked: false },
          data: expect.objectContaining({ revokeReason: 'EXPIRED' }),
        }),
      );
    });

    it('should rotate valid refresh token atomically while preserving familyId and setting parentTokenId', async () => {
      jwtService.verify.mockReturnValue({ sub: 'valid-user-id', familyId: 'fam-keep' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'active-token-id',
        userId: 'valid-user-id',
        familyId: 'fam-keep',
        isRevoked: false,
        expiresAt: new Date(Date.now() + 100000),
      });
      prisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });
      prisma.user.findUnique.mockResolvedValue({
        id: 'valid-user-id',
        email: 'alex@nexora.io',
        isActive: true,
        systemRole: 'USER',
      });

      const rotated = await service.refreshTokens('valid.jwt');

      expect(rotated).toHaveProperty('accessToken');
      expect(rotated).toHaveProperty('refreshToken');
      expect(rotated.familyId).toBe('fam-keep');
      expect(prisma.refreshToken.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            familyId: 'fam-keep',
            parentTokenId: 'active-token-id',
          }),
        }),
      );
    });
  });

  describe('sessions management', () => {
    it('should list deduplicated active sessions without exposing tokenHash', async () => {
      prisma.refreshToken.findMany.mockResolvedValue([
        {
          id: 't1',
          familyId: 'fam-1',
          tokenHash: 'secret-hash-1',
          deviceLabel: 'Chrome on macOS',
          ipAddress: '127.0.0.1',
          userAgent: 'Chrome',
          createdAt: new Date(),
          lastUsedAt: new Date(),
          expiresAt: new Date(Date.now() + 100000),
        },
      ]);

      const sessions = await service.listActiveSessions('user-1');
      expect(sessions).toHaveLength(1);
      expect(sessions[0].familyId).toBe('fam-1');
      expect(sessions[0].tokenHash).toBeUndefined();
    });

    it('should revoke a specific session family and throw NotFoundException if missing', async () => {
      prisma.refreshToken.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });

      const ok = await service.revokeSessionFamily('user-1', 'fam-1');
      expect(ok.success).toBe(true);

      await expect(service.revokeSessionFamily('user-1', 'missing')).rejects.toThrow(NotFoundException);
    });
  });
});

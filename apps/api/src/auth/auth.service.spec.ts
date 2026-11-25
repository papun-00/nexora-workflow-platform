import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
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

    it('should successfully hash password with Argon2id and create user', async () => {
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
      expect(result.user.id).toBe('user-id');
    });
  });

  describe('refreshTokens', () => {
    it('should detect reuse of a revoked token, revoke all sessions, and raise security alert', async () => {
      jwtService.verify.mockReturnValue({ sub: 'compromised-user-id' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'revoked-token-id',
        userId: 'compromised-user-id',
        isRevoked: true,
        expiresAt: new Date(Date.now() + 100000),
      });

      await expect(
        service.refreshTokens('already.revoked.jwt'),
      ).rejects.toThrow('Security alert: Refresh token reuse detected. All sessions revoked.');

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'compromised-user-id' },
        data: { isRevoked: true },
      });
    });

    it('should rotate valid refresh token, revoke previous token, and issue fresh pair', async () => {
      jwtService.verify.mockReturnValue({ sub: 'valid-user-id' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'active-token-id',
        userId: 'valid-user-id',
        isRevoked: false,
        expiresAt: new Date(Date.now() + 100000),
      });
      prisma.user.findUnique.mockResolvedValue({
        id: 'valid-user-id',
        email: 'alex@nexora.io',
        isActive: true,
        systemRole: 'USER',
      });

      const tokens = await service.refreshTokens('valid.active.jwt');

      expect(prisma.refreshToken.update).toHaveBeenCalledWith({
        where: { id: 'active-token-id' },
        data: { isRevoked: true },
      });
      expect(tokens).toHaveProperty('accessToken');
      expect(tokens).toHaveProperty('refreshToken');
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';
import { SystemRole } from '@nexora/shared';

describe('AdminService', () => {
  let service: AdminService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      user: {
        update: jest.fn(),
        count: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('should prevent Super Admin from suspending their own account', async () => {
    await expect(
      service.toggleUserStatus('admin-1', 'admin-1', false),
    ).rejects.toThrow(BadRequestException);
  });

  it('should prevent Super Admin from revoking their own Super Admin role', async () => {
    await expect(
      service.changeUserRole('admin-1', 'admin-1', SystemRole.USER),
    ).rejects.toThrow(BadRequestException);
  });

  it('should allow Super Admin to update other users status and roles', async () => {
    prisma.user.update.mockResolvedValue({ id: 'user-2', isActive: false });

    const result = await service.toggleUserStatus('admin-1', 'user-2', false);
    expect(result.id).toBe('user-2');
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'user-2' },
        data: { isActive: false },
        select: expect.objectContaining({
          id: true,
          email: true,
          isActive: true,
        }),
      }),
    );
    const callArgs = prisma.user.update.mock.calls[0][0];
    expect(callArgs.select.passwordHash).toBeUndefined();
  });
});

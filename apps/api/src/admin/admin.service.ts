import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { SystemRole } from '@nexora/shared';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getPlatformOverview() {
    const [
      totalUsers,
      activeUsers,
      totalWorkspaces,
      totalProjects,
      totalTasks,
      totalAuditLogs,
      recentUsers,
      recentWorkspaces,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.workspace.count(),
      this.prisma.project.count(),
      this.prisma.task.count(),
      this.prisma.auditLog.count(),
      this.prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          systemRole: true,
          isActive: true,
          isEmailVerified: true,
          createdAt: true,
          updatedAt: true,
          profile: true,
        },
      }),
      this.prisma.workspace.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { email: true, profile: true } },
          _count: { select: { members: true, projects: true } },
        },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalWorkspaces,
      totalProjects,
      totalTasks,
      totalAuditLogs,
      recentUsers,
      recentWorkspaces,
    };
  }

  async listAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        systemRole: true,
        isActive: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
        profile: true,
        _count: {
          select: {
            workspaceMemberships: true,
            createdTasks: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleUserStatus(currentAdminId: string, userId: string, isActive: boolean) {
    if (currentAdminId === userId && !isActive) {
      throw new BadRequestException('Security protection: You cannot suspend your own Administrator account');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        email: true,
        systemRole: true,
        isActive: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async changeUserRole(currentAdminId: string, userId: string, systemRole: SystemRole) {
    if (currentAdminId === userId && systemRole !== SystemRole.SUPER_ADMIN) {
      throw new BadRequestException('Security protection: You cannot demote your own Super Admin role');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { systemRole },
      select: {
        id: true,
        email: true,
        systemRole: true,
        isActive: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async listWorkspaces() {
    return this.prisma.workspace.findMany({
      include: {
        owner: { select: { id: true, email: true, profile: true } },
        _count: { select: { members: true, projects: true, tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAuditLogs(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, profile: true } },
          workspace: { select: { id: true, name: true } },
        },
      }),
      this.prisma.auditLog.count(),
    ]);

    return { logs, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}

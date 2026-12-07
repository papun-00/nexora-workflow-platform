import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto/create-workspace.dto';
import { InviteMemberDto, UpdateMemberRoleDto } from './dto/invite-member.dto';
import { WorkspaceRole, AuditAction, NotificationType } from '@nexora/shared';
import * as crypto from 'crypto';

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateWorkspaceDto, userId: string) {
    const slug =
      dto.slug ||
      `${dto.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;

    const existing = await this.prisma.workspace.findUnique({
      where: { slug },
    });
    if (existing) {
      throw new ConflictException('A workspace with this URL slug already exists');
    }

    const workspace = await this.prisma.workspace.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        logoUrl: dto.logoUrl,
        ownerId: userId,
        members: {
          create: {
            userId,
            role: WorkspaceRole.OWNER,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              include: { profile: true },
            },
          },
        },
      },
    });

    return workspace;
  }

  async findAllForUser(userId: string) {
    const memberships = await this.prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: {
          include: {
            _count: {
              select: {
                members: true,
                projects: true,
                tasks: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return memberships.map((m) => ({
      ...m.workspace,
      userRole: m.role,
      membersCount: m.workspace._count.members,
      projectsCount: m.workspace._count.projects,
      tasksCount: m.workspace._count.tasks,
    }));
  }

  async findOne(idOrSlug: string, userId: string) {
    const workspace = await this.prisma.workspace.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        members: {
          some: { userId },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        projects: {
          take: 10,
          orderBy: { updatedAt: 'desc' },
        },
        _count: {
          select: {
            members: true,
            projects: true,
            tasks: true,
            files: true,
          },
        },
      },
    });

    if (!workspace) {
      throw new NotFoundException('Workspace not found or access denied');
    }

    return workspace;
  }

  async update(workspaceId: string, dto: UpdateWorkspaceDto) {
    return this.prisma.workspace.update({
      where: { id: workspaceId },
      data: dto,
    });
  }

  async delete(workspaceId: string) {
    return this.prisma.workspace.delete({
      where: { id: workspaceId },
    });
  }

  async inviteMember(workspaceId: string, dto: InviteMemberDto, invitedById: string) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: { include: { user: true } } },
    });
    if (!workspace) throw new NotFoundException('Workspace not found');

    const invitedUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (invitedUser) {
      const alreadyMember = workspace.members.some((m) => m.userId === invitedUser.id);
      if (alreadyMember) {
        throw new ConflictException('User is already a member of this workspace');
      }

      const member = await this.prisma.workspaceMember.create({
        data: {
          workspaceId,
          userId: invitedUser.id,
          role: dto.role,
        },
        include: {
          user: {
            select: { id: true, email: true, profile: true },
          },
        },
      });

      await this.prisma.notification.create({
        data: {
          userId: invitedUser.id,
          workspaceId,
          type: NotificationType.WORKSPACE_INVITATION,
          title: 'Workspace Invitation',
          message: `You have been added to ${workspace.name} as ${dto.role}`,
        },
      });

      return member;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    return this.prisma.workspaceInvitation.create({
      data: {
        workspaceId,
        email: dto.email.toLowerCase().trim(),
        role: dto.role,
        token,
        expiresAt,
        invitedById,
      },
    });
  }

  async updateMemberRole(workspaceId: string, memberId: string, role: WorkspaceRole) {
    const member = await this.prisma.workspaceMember.findUnique({
      where: { id: memberId },
    });
    if (!member || member.workspaceId !== workspaceId) {
      throw new NotFoundException('Member record not found in this workspace');
    }
    if (member.role === WorkspaceRole.OWNER && role !== WorkspaceRole.OWNER) {
      throw new ForbiddenException('Cannot demote the workspace owner');
    }

    return this.prisma.workspaceMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: { select: { id: true, email: true, profile: true } },
      },
    });
  }

  async removeMember(workspaceId: string, memberId: string) {
    const member = await this.prisma.workspaceMember.findUnique({
      where: { id: memberId },
    });
    if (!member || member.workspaceId !== workspaceId) {
      throw new NotFoundException('Member record not found in workspace');
    }
    if (member.role === WorkspaceRole.OWNER) {
      throw new ForbiddenException('Cannot remove the workspace owner');
    }
    return this.prisma.workspaceMember.delete({
      where: { id: memberId },
    });
  }

  async getActivities(workspaceId: string) {
    return this.prisma.withWorkspaceContext(workspaceId, (tx) =>
      tx.activityLog.findMany({
        where: { workspaceId },
        include: {
          user: {
            select: { id: true, email: true, profile: true },
          },
          task: {
            select: { id: true, title: true, status: true, priority: true },
          },
          project: {
            select: { id: true, name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    );
  }

  async getWorkspaceAuditLogs(workspaceId: string) {
    return this.prisma.withWorkspaceContext(workspaceId, (tx) =>
      tx.auditLog.findMany({
        where: { workspaceId },
        include: {
          user: {
            select: { id: true, email: true, profile: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    );
  }
}

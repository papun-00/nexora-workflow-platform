import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto, CreateMilestoneDto } from './dto/create-project.dto';
import { EventsGateway } from '../common/events/events.gateway';
import { ProjectStatus, Priority } from '@nexora/shared';

@Injectable()
export class ProjectsService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async create(workspaceId: string, dto: CreateProjectDto, userId: string) {
    const project = await this.prisma.project.create({
      data: {
        workspaceId,
        name: dto.name,
        description: dto.description,
        status: dto.status || ProjectStatus.PLANNING,
        priority: dto.priority || Priority.MEDIUM,
        coverImage: dto.coverImage,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        managerId: dto.managerId || userId,
        members: {
          create: {
            userId,
            role: 'LEAD',
          },
        },
      },
      include: {
        manager: {
          select: { id: true, email: true, profile: true },
        },
        members: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
      },
    });

    this.eventsGateway.broadcastToWorkspace(workspaceId, 'project:created', project);

    return project;
  }

  async findAllInWorkspace(workspaceId: string, status?: ProjectStatus) {
    const where: any = { workspaceId };
    if (status) {
      where.status = status;
    }

    const projects = await this.prisma.project.findMany({
      where,
      include: {
        manager: {
          select: { id: true, email: true, profile: true },
        },
        members: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        _count: {
          select: {
            tasks: true,
            milestones: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return projects.map((p) => ({
      ...p,
      tasksCount: p._count.tasks,
      milestonesCount: p._count.milestones,
    }));
  }

  async findOne(workspaceId: string, projectId: string) {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      include: {
        manager: {
          select: { id: true, email: true, profile: true },
        },
        members: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        milestones: {
          orderBy: { createdAt: 'asc' },
        },
        tasks: {
          include: {
            assignees: {
              include: {
                user: { select: { id: true, email: true, profile: true } },
              },
            },
            subtasks: true,
            labels: {
              include: { label: true },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found in this workspace');
    }

    return project;
  }

  async update(workspaceId: string, projectId: string, dto: UpdateProjectDto) {
    const project = await this.prisma.project.update({
      where: { id: projectId },
      data: {
        name: dto.name,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        coverImage: dto.coverImage,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        managerId: dto.managerId,
        progress: dto.progress,
      },
      include: {
        manager: {
          select: { id: true, email: true, profile: true },
        },
      },
    });

    this.eventsGateway.broadcastToWorkspace(workspaceId, 'project:updated', project);
    return project;
  }

  async delete(workspaceId: string, projectId: string) {
    const deleted = await this.prisma.project.delete({
      where: { id: projectId },
    });
    this.eventsGateway.broadcastToWorkspace(workspaceId, 'project:deleted', { projectId });
    return deleted;
  }

  async addMilestone(projectId: string, dto: CreateMilestoneDto) {
    return this.prisma.projectMilestone.create({
      data: {
        projectId,
        title: dto.title,
        description: dto.description,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      },
    });
  }

  async toggleMilestone(milestoneId: string, isCompleted: boolean) {
    return this.prisma.projectMilestone.update({
      where: { id: milestoneId },
      data: { isCompleted },
    });
  }
}

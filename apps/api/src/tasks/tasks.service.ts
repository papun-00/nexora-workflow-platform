import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTaskDto, UpdateTaskStatusDto, CreateSubtaskDto } from './dto/create-task.dto';
import { EventsGateway } from '../common/events/events.gateway';
import { AutomationService } from '../automation/automation.service';
import { TaskStatus, Priority, NotificationType, AutomationTrigger } from '@nexora/shared';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
    private automationService: AutomationService,
  ) {}

  async create(workspaceId: string, dto: CreateTaskDto, userId: string) {
    // Verify project belongs to workspace if provided
    if (dto.projectId) {
      const project = await this.prisma.project.findFirst({
        where: { id: dto.projectId, workspaceId },
      });
      if (!project) {
        throw new NotFoundException('Project not found in this workspace');
      }
    }

    // Deduplicate and validate assignees against workspace members
    const assigneeIds = dto.assigneeIds && dto.assigneeIds.length > 0
      ? Array.from(new Set(dto.assigneeIds))
      : [];

    if (assigneeIds.length > 0) {
      const members = await this.prisma.workspaceMember.findMany({
        where: { workspaceId, userId: { in: assigneeIds } },
      });
      if (members.length !== assigneeIds.length) {
        throw new BadRequestException('One or more assignees are not members of this workspace');
      }
    }

    const labelIds = dto.labelIds && dto.labelIds.length > 0
      ? Array.from(new Set(dto.labelIds))
      : [];

    const task = await this.prisma.task.create({
      data: {
        workspaceId,
        projectId: dto.projectId,
        title: dto.title,
        description: dto.description,
        status: dto.status || TaskStatus.TODO,
        priority: dto.priority || Priority.MEDIUM,
        order: dto.order ?? 0,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        creatorId: userId,
        assignees: assigneeIds.length > 0 ? {
          create: assigneeIds.map((assigneeId) => ({ userId: assigneeId })),
        } : undefined,
        labels: labelIds.length > 0 ? {
          create: labelIds.map((labelId) => ({ labelId })),
        } : undefined,
      },
      include: {
        assignees: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: true,
      },
    });

    // Notify assignees
    if (assigneeIds.length > 0) {
      for (const assigneeId of assigneeIds) {
        if (assigneeId !== userId) {
          await this.prisma.notification.create({
            data: {
              userId: assigneeId,
              workspaceId,
              type: NotificationType.TASK_ASSIGNMENT,
              title: 'New Task Assigned',
              message: `You were assigned to: ${task.title}`,
              entityId: task.id,
              entityType: 'TASK',
            },
          });
          this.eventsGateway.sendToUser(assigneeId, 'notification:new', {
            title: 'New Task Assigned',
            message: `You were assigned to: ${task.title}`,
          });
        }
      }

      // Fire TASK_ASSIGNED automation
      await this.automationService.processEvent({
        trigger: AutomationTrigger.TASK_ASSIGNED,
        workspaceId,
        projectId: task.projectId || undefined,
        taskId: task.id,
        userId,
        data: {
          assigneeIds,
          title: task.title,
        },
      }).catch((err) => this.logger.warn(`Automation execution failed: ${err.message}`));
    }

    // Fire TASK_CREATED automation
    await this.automationService.processEvent({
      trigger: AutomationTrigger.TASK_CREATED,
      workspaceId,
      projectId: task.projectId || undefined,
      taskId: task.id,
      userId,
      data: {
        priority: task.priority,
        status: task.status,
        title: task.title,
      },
    }).catch((err) => this.logger.warn(`Automation execution failed: ${err.message}`));

    this.eventsGateway.broadcastToWorkspace(workspaceId, 'task:created', task);
    return task;
  }

  async findAll(workspaceId: string, projectId?: string, status?: TaskStatus) {
    const where: any = { workspaceId };
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;

    return this.prisma.task.findMany({
      where,
      include: {
        assignees: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: {
          orderBy: { order: 'asc' },
        },
        _count: {
          select: {
            comments: true,
            attachments: true,
          },
        },
      },
      orderBy: [{ status: 'asc' }, { order: 'asc' }, { updatedAt: 'desc' }],
    });
  }

  async findOne(workspaceId: string, taskId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
      include: {
        creator: {
          select: { id: true, email: true, profile: true },
        },
        assignees: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: {
          orderBy: { order: 'asc' },
        },
        comments: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: {
          include: { file: true },
        },
        dependencies: {
          include: { dependsOnTask: true },
        },
        dependents: {
          include: { task: true },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found in this workspace');
    }

    return task;
  }

  async updateStatus(workspaceId: string, taskId: string, dto: UpdateTaskStatusDto, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
    });
    if (!task) throw new NotFoundException('Task not found in this workspace');

    const prevStatus = task.status;
    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: dto.status,
        order: dto.order !== undefined ? dto.order : task.order,
      },
      include: {
        assignees: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: true,
      },
    });

    // Record activity
    await this.prisma.activityLog.create({
      data: {
        workspaceId,
        projectId: task.projectId,
        taskId: task.id,
        userId,
        action: 'TASK_STATUS_CHANGED',
        details: { from: prevStatus, to: dto.status },
      },
    });

    // Fire automation events
    if (dto.status === TaskStatus.COMPLETED && prevStatus !== TaskStatus.COMPLETED) {
      await this.automationService.processEvent({
        trigger: AutomationTrigger.TASK_COMPLETED,
        workspaceId,
        projectId: task.projectId || undefined,
        taskId: task.id,
        userId,
        data: {
          fromStatus: prevStatus,
          toStatus: dto.status,
          title: task.title,
        },
      }).catch((err) => this.logger.warn(`Automation execution failed: ${err.message}`));
    } else if (dto.status !== prevStatus) {
      await this.automationService.processEvent({
        trigger: AutomationTrigger.TASK_STATUS_CHANGED,
        workspaceId,
        projectId: task.projectId || undefined,
        taskId: task.id,
        userId,
        data: {
          fromStatus: prevStatus,
          toStatus: dto.status,
          title: task.title,
        },
      }).catch((err) => this.logger.warn(`Automation execution failed: ${err.message}`));
    }

    this.eventsGateway.broadcastToWorkspace(workspaceId, 'task:status_changed', {
      taskId: updatedTask.id,
      status: updatedTask.status,
      order: updatedTask.order,
    });

    return updatedTask;
  }

  async update(workspaceId: string, taskId: string, data: Partial<CreateTaskDto>, userId: string) {
    const existing = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
    });
    if (!existing) {
      throw new NotFoundException('Task not found in this workspace');
    }

    if (data.projectId && data.projectId !== existing.projectId) {
      const project = await this.prisma.project.findFirst({
        where: { id: data.projectId, workspaceId },
      });
      if (!project) {
        throw new NotFoundException('Target project not found in this workspace');
      }
    }

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
      include: {
        assignees: {
          include: {
            user: { select: { id: true, email: true, profile: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: true,
      },
    });

    this.eventsGateway.broadcastToWorkspace(workspaceId, 'task:updated', updated);
    return updated;
  }

  async delete(workspaceId: string, taskId: string) {
    const existing = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
    });
    if (!existing) {
      throw new NotFoundException('Task not found in this workspace');
    }

    const deleted = await this.prisma.task.delete({
      where: { id: taskId },
    });
    this.eventsGateway.broadcastToWorkspace(workspaceId, 'task:deleted', { taskId });
    return deleted;
  }

  async addSubtask(workspaceId: string, taskId: string, dto: CreateSubtaskDto) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
    });
    if (!task) {
      throw new NotFoundException('Task not found in this workspace');
    }

    return this.prisma.subtask.create({
      data: {
        taskId,
        title: dto.title,
        order: dto.order ?? 0,
      },
    });
  }

  async toggleSubtask(workspaceId: string, taskId: string, subtaskId: string, isCompleted: boolean) {
    const subtask = await this.prisma.subtask.findFirst({
      where: { id: subtaskId, taskId, task: { workspaceId } },
    });
    if (!subtask) {
      throw new NotFoundException('Subtask not found in this workspace');
    }

    return this.prisma.subtask.update({
      where: { id: subtaskId },
      data: { isCompleted },
    });
  }
}

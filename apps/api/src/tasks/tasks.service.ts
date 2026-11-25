import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTaskDto, UpdateTaskStatusDto, CreateSubtaskDto } from './dto/create-task.dto';
import { EventsGateway } from '../common/events/events.gateway';
import { TaskStatus, Priority, NotificationType } from '@nexora/shared';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async create(workspaceId: string, dto: CreateTaskDto, userId: string) {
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
        assignees: dto.assigneeIds && dto.assigneeIds.length > 0 ? {
          create: dto.assigneeIds.map((assigneeId) => ({ userId: assigneeId })),
        } : undefined,
        labels: dto.labelIds && dto.labelIds.length > 0 ? {
          create: dto.labelIds.map((labelId) => ({ labelId })),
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
    if (dto.assigneeIds && dto.assigneeIds.length > 0) {
      for (const assigneeId of dto.assigneeIds) {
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
    }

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
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async updateStatus(workspaceId: string, taskId: string, dto: UpdateTaskStatusDto, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
    });
    if (!task) throw new NotFoundException('Task not found');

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
        details: { from: task.status, to: dto.status },
      },
    });

    this.eventsGateway.broadcastToWorkspace(workspaceId, 'task:status_changed', {
      taskId: updatedTask.id,
      status: updatedTask.status,
      order: updatedTask.order,
    });

    return updatedTask;
  }

  async update(workspaceId: string, taskId: string, data: Partial<CreateTaskDto>, userId: string) {
    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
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
    const deleted = await this.prisma.task.delete({
      where: { id: taskId },
    });
    this.eventsGateway.broadcastToWorkspace(workspaceId, 'task:deleted', { taskId });
    return deleted;
  }

  async addSubtask(taskId: string, dto: CreateSubtaskDto) {
    return this.prisma.subtask.create({
      data: {
        taskId,
        title: dto.title,
        order: dto.order ?? 0,
      },
    });
  }

  async toggleSubtask(subtaskId: string, isCompleted: boolean) {
    return this.prisma.subtask.update({
      where: { id: subtaskId },
      data: { isCompleted },
    });
  }
}

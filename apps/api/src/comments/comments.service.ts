import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { WorkspaceRole, SystemRole, NotificationType } from '@nexora/shared';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  private async verifyTaskAccess(taskId: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });
    if (!task) throw new NotFoundException('Task not found');

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.systemRole === SystemRole.SUPER_ADMIN) {
      return task;
    }

    const membership = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: task.workspaceId,
          userId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You do not have access to this task');
    }

    return task;
  }

  async create(taskId: string, userId: string, content: string) {
    if (!content || !content.trim()) {
      throw new BadRequestException('Comment content cannot be empty');
    }

    const task = await this.verifyTaskAccess(taskId, userId);

    const comment = await this.prisma.taskComment.create({
      data: {
        taskId,
        userId,
        content: content.trim(),
      },
      include: {
        user: {
          select: { id: true, email: true, profile: true },
        },
      },
    });

    // Notify task creator if someone else commented
    if (task.creatorId !== userId) {
      try {
        await this.prisma.notification.create({
          data: {
            userId: task.creatorId,
            workspaceId: task.workspaceId,
            type: NotificationType.NEW_COMMENT,
            title: 'New Comment on Task',
            message: `Someone commented on your task: ${task.title}`,
            entityId: task.id,
            entityType: 'TASK',
          },
        });
      } catch (err: any) {
        // Non-blocking notification dispatch
      }
    }

    this.eventsGateway.broadcastToWorkspace(task.workspaceId, 'comment:created', {
      taskId,
      comment,
    });

    return comment;
  }

  async findAllForTask(taskId: string, userId: string) {
    await this.verifyTaskAccess(taskId, userId);

    return this.prisma.taskComment.findMany({
      where: { taskId },
      include: {
        user: {
          select: { id: true, email: true, profile: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async delete(commentId: string, userId: string) {
    const comment = await this.prisma.taskComment.findUnique({
      where: { id: commentId },
      include: { task: true },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.userId !== userId) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user?.systemRole !== SystemRole.SUPER_ADMIN) {
        const membership = await this.prisma.workspaceMember.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId: comment.task.workspaceId,
              userId,
            },
          },
        });
        if (
          !membership ||
          (membership.role !== WorkspaceRole.OWNER && membership.role !== WorkspaceRole.ADMIN)
        ) {
          throw new ForbiddenException('You do not have permission to delete this comment');
        }
      }
    }

    return this.prisma.taskComment.delete({
      where: { id: commentId },
    });
  }
}

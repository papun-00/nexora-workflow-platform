import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async create(taskId: string, userId: string, content: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });
    if (!task) throw new NotFoundException('Task not found');

    const comment = await this.prisma.taskComment.create({
      data: {
        taskId,
        userId,
        content,
      },
      include: {
        user: {
          select: { id: true, email: true, profile: true },
        },
      },
    });

    this.eventsGateway.broadcastToWorkspace(task.workspaceId, 'comment:created', {
      taskId,
      comment,
    });

    return comment;
  }

  async findAllForTask(taskId: string) {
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
    });
    if (!comment) throw new NotFoundException('Comment not found');

    return this.prisma.taskComment.delete({
      where: { id: commentId },
    });
  }
}

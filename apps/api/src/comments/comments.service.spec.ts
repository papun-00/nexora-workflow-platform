import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { WorkspaceRole, SystemRole } from '@nexora/shared';

describe('CommentsService', () => {
  let service: CommentsService;
  let prisma: any;
  let eventsGateway: any;

  beforeEach(async () => {
    prisma = {
      task: {
        findUnique: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
      },
      workspaceMember: {
        findUnique: jest.fn(),
      },
      taskComment: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
      notification: {
        create: jest.fn().mockResolvedValue({}),
      },
    };

    eventsGateway = {
      broadcastToWorkspace: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: EventsGateway, useValue: eventsGateway },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  it('should block non-members from adding comments to tasks', async () => {
    prisma.task.findUnique.mockResolvedValue({
      id: 'task-1',
      workspaceId: 'ws-secret',
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-intruder',
      systemRole: SystemRole.USER,
    });
    prisma.workspaceMember.findUnique.mockResolvedValue(null);

    await expect(
      service.create('task-1', 'user-intruder', 'Sneaky comment'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should allow workspace members to post comments and broadcast', async () => {
    prisma.task.findUnique.mockResolvedValue({
      id: 'task-1',
      workspaceId: 'ws-team',
      creatorId: 'user-creator',
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-member',
      systemRole: SystemRole.USER,
    });
    prisma.workspaceMember.findUnique.mockResolvedValue({
      workspaceId: 'ws-team',
      userId: 'user-member',
      role: WorkspaceRole.MEMBER,
    });
    prisma.taskComment.create.mockResolvedValue({
      id: 'comment-1',
      taskId: 'task-1',
      userId: 'user-member',
      content: 'LGTM!',
    });

    const result = await service.create('task-1', 'user-member', 'LGTM!');
    expect(result.id).toBe('comment-1');
    expect(eventsGateway.broadcastToWorkspace).toHaveBeenCalledWith(
      'ws-team',
      'comment:created',
      expect.anything(),
    );
  });

  it('should prevent non-authors and non-admins from deleting someone else comment', async () => {
    prisma.taskComment.findUnique.mockResolvedValue({
      id: 'comment-1',
      userId: 'user-original-author',
      task: { workspaceId: 'ws-team' },
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-other',
      systemRole: SystemRole.USER,
    });
    prisma.workspaceMember.findUnique.mockResolvedValue({
      role: WorkspaceRole.MEMBER,
    });

    await expect(
      service.delete('comment-1', 'user-other'),
    ).rejects.toThrow(ForbiddenException);
  });
});

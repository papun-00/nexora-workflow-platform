import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { AutomationService } from '../automation/automation.service';
import { TaskStatus, Priority } from '@nexora/shared';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: any;
  let eventsGateway: any;
  let automationService: any;

  beforeEach(async () => {
    prisma = {
      project: {
        findFirst: jest.fn(),
      },
      task: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      workspaceMember: {
        findMany: jest.fn(),
      },
      activityLog: {
        create: jest.fn(),
      },
      notification: {
        create: jest.fn(),
      },
    };

    eventsGateway = {
      broadcastToWorkspace: jest.fn(),
      sendToUser: jest.fn(),
    };

    automationService = {
      processEvent: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: prisma },
        { provide: EventsGateway, useValue: eventsGateway },
        { provide: AutomationService, useValue: automationService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should create a task, validate project tenancy, and trigger automation', async () => {
    prisma.project.findFirst.mockResolvedValue({
      id: 'proj-1',
      workspaceId: 'ws-1',
    });

    const mockTask = {
      id: 'task-1',
      title: 'Build Real-time WebSocket',
      workspaceId: 'ws-1',
      projectId: 'proj-1',
      status: TaskStatus.TODO,
      priority: Priority.HIGH,
      order: 0,
    };

    prisma.task.create.mockResolvedValue(mockTask);

    const result = await service.create(
      'ws-1',
      {
        title: 'Build Real-time WebSocket',
        projectId: 'proj-1',
        priority: Priority.HIGH,
      },
      'user-1',
    );

    expect(result.id).toBe('task-1');
    expect(eventsGateway.broadcastToWorkspace).toHaveBeenCalledWith(
      'ws-1',
      'task:created',
      mockTask,
    );
    expect(automationService.processEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        trigger: 'TASK_CREATED',
        workspaceId: 'ws-1',
        taskId: 'task-1',
      }),
    );
  });

  it('should update task status for Kanban drag-and-drop and record activity', async () => {
    prisma.task.findFirst.mockResolvedValue({
      id: 'task-1',
      workspaceId: 'ws-1',
      projectId: 'proj-1',
      status: TaskStatus.TODO,
      order: 0,
      title: 'Build Real-time WebSocket',
    });

    const updatedTask = {
      id: 'task-1',
      status: TaskStatus.IN_PROGRESS,
      order: 1,
    };
    prisma.task.update.mockResolvedValue(updatedTask);

    const result = await service.updateStatus(
      'ws-1',
      'task-1',
      { status: TaskStatus.IN_PROGRESS, order: 1 },
      'user-1',
    );

    expect(result.status).toBe(TaskStatus.IN_PROGRESS);
    expect(prisma.activityLog.create).toHaveBeenCalled();
    expect(eventsGateway.broadcastToWorkspace).toHaveBeenCalledWith(
      'ws-1',
      'task:status_changed',
      { taskId: 'task-1', status: TaskStatus.IN_PROGRESS, order: 1 },
    );
  });

  it('should block cross-tenant IDOR when updating task not in workspace', async () => {
    prisma.task.findFirst.mockResolvedValue(null);

    await expect(
      service.update('ws-attacker', 'task-victim', { title: 'Hacked Task' }, 'user-attacker'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should block cross-tenant IDOR when deleting task not in workspace', async () => {
    prisma.task.findFirst.mockResolvedValue(null);

    await expect(
      service.delete('ws-attacker', 'task-victim'),
    ).rejects.toThrow(NotFoundException);
  });
});

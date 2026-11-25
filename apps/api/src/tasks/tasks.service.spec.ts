import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { TaskStatus, Priority } from '@nexora/shared';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: any;
  let eventsGateway: any;

  beforeEach(async () => {
    prisma = {
      task: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: prisma },
        { provide: EventsGateway, useValue: eventsGateway },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should create a task and broadcast event to workspace', async () => {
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
  });

  it('should update task status for Kanban drag-and-drop and record activity', async () => {
    prisma.task.findFirst.mockResolvedValue({
      id: 'task-1',
      workspaceId: 'ws-1',
      projectId: 'proj-1',
      status: TaskStatus.TODO,
      order: 0,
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
});

import { Test, TestingModule } from '@nestjs/testing';
import { AutomationService } from './automation.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { AutomationTrigger, AutomationActionType } from '@nexora/shared';

describe('AutomationService', () => {
  let service: AutomationService;
  let prisma: any;
  let eventsGateway: any;

  beforeEach(async () => {
    prisma = {
      automationRule: {
        findMany: jest.fn(),
        update: jest.fn(),
      },
      automationExecution: {
        create: jest.fn(),
      },
      notification: {
        create: jest.fn(),
      },
      task: {
        update: jest.fn(),
      },
    };

    eventsGateway = {
      broadcastToWorkspace: jest.fn(),
      sendToUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AutomationService,
        { provide: PrismaService, useValue: prisma },
        { provide: EventsGateway, useValue: eventsGateway },
      ],
    }).compile();

    service = module.get<AutomationService>(AutomationService);
  });

  it('should evaluate Trigger -> Condition -> Action and execute action when conditions match', async () => {
    const mockRule = {
      id: 'rule-1',
      name: 'Notify on Urgent Task Created',
      workspaceId: 'ws-1',
      trigger: AutomationTrigger.TASK_CREATED,
      isActive: true,
      conditions: [
        { field: 'priority', operator: 'EQUALS', value: 'URGENT' },
      ],
      actions: [
        {
          type: AutomationActionType.SEND_NOTIFICATION,
          payload: { title: 'Urgent Task Alert', message: 'An urgent task has been flagged' },
        },
      ],
    };

    prisma.automationRule.findMany.mockResolvedValue([mockRule]);

    await service.processEvent({
      trigger: AutomationTrigger.TASK_CREATED,
      workspaceId: 'ws-1',
      userId: 'user-manager',
      taskId: 'task-urgent',
      data: { priority: 'URGENT', title: 'Security vulnerability fix' },
    });

    expect(prisma.notification.create).toHaveBeenCalled();
    expect(prisma.automationExecution.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          ruleId: 'rule-1',
          status: 'SUCCESS',
        }),
      }),
    );
  });

  it('should skip execution when condition does not match', async () => {
    const mockRule = {
      id: 'rule-1',
      name: 'Notify on Urgent Task Created',
      workspaceId: 'ws-1',
      trigger: AutomationTrigger.TASK_CREATED,
      isActive: true,
      conditions: [
        { field: 'priority', operator: 'EQUALS', value: 'URGENT' },
      ],
      actions: [
        { type: AutomationActionType.SEND_NOTIFICATION },
      ],
    };

    prisma.automationRule.findMany.mockResolvedValue([mockRule]);

    await service.processEvent({
      trigger: AutomationTrigger.TASK_CREATED,
      workspaceId: 'ws-1',
      userId: 'user-manager',
      taskId: 'task-low',
      data: { priority: 'LOW' }, // Does not match URGENT
    });

    expect(prisma.notification.create).not.toHaveBeenCalled();
  });
});

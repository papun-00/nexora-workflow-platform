import { Test, TestingModule } from '@nestjs/testing';
import { AutomationService } from './automation.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { buildActionIdempotencyKey, buildDeterministicJobId } from './automation-queue.constants';
import { AutomationTrigger, AutomationActionType } from '@nexora/shared';

describe('AutomationService', () => {
  let service: AutomationService;
  let prisma: any;
  let eventsGateway: any;

  beforeEach(async () => {
    prisma = {
      automationRule: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      automationExecution: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      automationActionExecution: {
        findUnique: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
      },
      notification: {
        create: jest.fn(),
      },
      task: {
        updateMany: jest.fn(),
      },
      withWorkspaceContext: jest.fn(async (_wsId: string, cb: any) => cb(prisma)),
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

  it('should generate deterministic BullMQ job IDs and SHA-256 action idempotency keys', () => {
    const jobId = buildDeterministicJobId('ws-1', 'rule-1', 'exec-1');
    expect(jobId).toBe('ws_ws-1_rule_rule-1_exec_exec-1');

    const keyA = buildActionIdempotencyKey('ws-1', 'rule-1', 'exec-1', 0, 'SEND_NOTIFICATION');
    const keyB = buildActionIdempotencyKey('ws-1', 'rule-1', 'exec-1', 0, 'SEND_NOTIFICATION');
    const keyC = buildActionIdempotencyKey('ws-2', 'rule-1', 'exec-1', 0, 'SEND_NOTIFICATION');

    expect(keyA).toBe(keyB);
    expect(keyA).not.toBe(keyC);
    expect(keyA).toHaveLength(64);
  });

  it('should evaluate Trigger -> Condition -> Action and execute action idempotently', async () => {
    const mockRule = {
      id: 'rule-1',
      name: 'Notify on Urgent Task Created',
      workspaceId: 'ws-1',
      trigger: AutomationTrigger.TASK_CREATED,
      isActive: true,
      conditions: [{ field: 'priority', operator: 'EQUALS', value: 'URGENT' }],
      actions: [
        {
          type: AutomationActionType.SEND_NOTIFICATION,
          payload: { title: 'Urgent Task Alert', message: 'An urgent task has been flagged' },
        },
      ],
    };

    const payload = {
      trigger: AutomationTrigger.TASK_CREATED,
      workspaceId: 'ws-1',
      userId: 'user-manager',
      taskId: 'task-urgent',
      data: { priority: 'URGENT', title: 'Security vulnerability fix' },
    };

    prisma.automationRule.findMany.mockResolvedValue([mockRule]);
    prisma.automationExecution.create.mockImplementation(async ({ data }: any) => ({
      ...data,
      rule: mockRule,
    }));
    prisma.automationExecution.findUnique.mockImplementation(async ({ where }: any) => ({
      id: where.id,
      workspaceId: 'ws-1',
      ruleId: 'rule-1',
      status: 'PENDING',
      attemptCount: 0,
      maxAttempts: 3,
      payload,
      rule: mockRule,
    }));
    prisma.automationActionExecution.findUnique.mockResolvedValue(null);
    prisma.automationActionExecution.upsert.mockResolvedValue({ id: 'action-exec-1' });

    await service.processEvent(payload);

    expect(prisma.notification.create).toHaveBeenCalledTimes(1);
    expect(prisma.automationActionExecution.upsert).toHaveBeenCalled();
    expect(prisma.automationExecution.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'SUCCESS', deadLettered: false }),
      }),
    );
  });

  it('should skip already-succeeded actions on retry after worker crash (effectively-once semantics)', async () => {
    const mockRule = {
      id: 'rule-1',
      name: 'Multi-action pipeline',
      workspaceId: 'ws-1',
      actions: [
        { type: AutomationActionType.SEND_NOTIFICATION, payload: { title: 'Step 1' } },
        { type: AutomationActionType.UPDATE_PRIORITY, payload: { priority: 'URGENT' } },
      ],
    };

    prisma.automationExecution.findUnique.mockResolvedValue({
      id: 'exec-retry-1',
      workspaceId: 'ws-1',
      ruleId: 'rule-1',
      status: 'FAILED',
      attemptCount: 1,
      maxAttempts: 3,
      payload: { workspaceId: 'ws-1', userId: 'u-1', taskId: 'task-1', data: {} },
      rule: mockRule,
    });

    // Action 0 already succeeded before crash; Action 1 has not succeeded yet
    prisma.automationActionExecution.findUnique
      .mockResolvedValueOnce({ id: 'a0', status: 'SUCCESS' })
      .mockResolvedValueOnce(null);
    prisma.automationActionExecution.upsert.mockResolvedValue({ id: 'a1' });

    await service.executeDurableRun('exec-retry-1');

    // Step 0 notification MUST NOT be sent twice!
    expect(prisma.notification.create).not.toHaveBeenCalled();
    // Step 1 task priority update MUST run once!
    expect(prisma.task.updateMany).toHaveBeenCalledTimes(1);
  });

  it('should mark execution DEAD_LETTER when max retry attempts are exhausted', async () => {
    const mockRule = {
      id: 'rule-fail',
      name: 'Failing Rule',
      workspaceId: 'ws-1',
      actions: [{ type: AutomationActionType.SEND_NOTIFICATION, payload: { title: 'Alert' } }],
    };

    prisma.automationExecution.findUnique.mockResolvedValue({
      id: 'exec-dlq',
      workspaceId: 'ws-1',
      ruleId: 'rule-fail',
      status: 'FAILED',
      attemptCount: 2,
      maxAttempts: 3,
      payload: { workspaceId: 'ws-1', userId: 'u-1', data: {} },
      rule: mockRule,
    });

    prisma.automationActionExecution.findUnique.mockResolvedValue(null);
    prisma.automationActionExecution.upsert.mockResolvedValue({ id: 'a-fail' });
    prisma.notification.create.mockRejectedValue(new Error('Downstream failure'));

    await expect(service.executeDurableRun('exec-dlq')).rejects.toThrow('Downstream failure');

    expect(prisma.automationExecution.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'DEAD_LETTER',
          deadLettered: true,
          error: 'Downstream failure',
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
      conditions: [{ field: 'priority', operator: 'EQUALS', value: 'URGENT' }],
      actions: [{ type: AutomationActionType.SEND_NOTIFICATION }],
    };

    prisma.automationRule.findMany.mockResolvedValue([mockRule]);

    await service.processEvent({
      trigger: AutomationTrigger.TASK_CREATED,
      workspaceId: 'ws-1',
      userId: 'user-manager',
      taskId: 'task-low',
      data: { priority: 'LOW' },
    });

    expect(prisma.notification.create).not.toHaveBeenCalled();
  });
});

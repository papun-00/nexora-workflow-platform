import {
  Injectable,
  Logger,
  NotFoundException,
  Optional,
  BadRequestException,
  OnModuleDestroy,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import * as crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { getCurrentTenantContext } from '../common/context/tenant-context';
import { assertSafeExternalUrl } from '../common/security/url-validator';
import {
  AUTOMATION_JOB_NAME,
  AUTOMATION_QUEUE,
  buildActionIdempotencyKey,
  buildDeterministicJobId,
} from './automation-queue.constants';
import {
  AutomationTrigger,
  AutomationActionType,
  AutomationConditionOperator,
  NotificationType,
} from '@nexora/shared';

export interface ExecuteTriggerPayload {
  trigger: AutomationTrigger;
  workspaceId: string;
  projectId?: string;
  taskId?: string;
  userId?: string;
  data: Record<string, any>;
}

@Injectable()
export class AutomationService implements OnModuleDestroy {
  private readonly logger = new Logger(AutomationService.name);
  private readonly scheduledTimers = new Set<NodeJS.Timeout>();

  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
    @Optional() @InjectQueue(AUTOMATION_QUEUE) private automationQueue?: Queue,
  ) {}

  onModuleDestroy() {
    for (const timer of this.scheduledTimers) {
      clearTimeout(timer);
    }
    this.scheduledTimers.clear();
  }

  private async runInTenantTx<T>(
    workspaceId: string,
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    if (typeof this.prisma.withWorkspaceContext === 'function') {
      return this.prisma.withWorkspaceContext(workspaceId, fn);
    }
    return fn(this.prisma as any);
  }

  async createRule(
    workspaceId: string,
    data: {
      name: string;
      description?: string;
      trigger: AutomationTrigger;
      conditions: any[];
      actions: any[];
    },
  ) {
    // Validate external webhook action URLs against SSRF rules
    for (const action of data.actions || []) {
      if (action?.payload?.webhookUrl) {
        assertSafeExternalUrl(String(action.payload.webhookUrl));
      }
    }

    return this.runInTenantTx(workspaceId, (tx) =>
      tx.automationRule.create({
        data: {
          workspaceId,
          name: data.name,
          description: data.description,
          trigger: data.trigger,
          conditions: data.conditions,
          actions: data.actions,
          isActive: true,
        },
      }),
    );
  }

  async findAllInWorkspace(workspaceId: string) {
    return this.runInTenantTx(workspaceId, (tx) =>
      tx.automationRule.findMany({
        where: { workspaceId },
        include: {
          executions: {
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
              actionExecutions: {
                orderBy: { actionIndex: 'asc' },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    );
  }

  async getExecutions(
    workspaceId: string,
    page = 1,
    limit = 20,
    status?: string,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;
    const where: any = { workspaceId };
    if (status && status !== 'ALL') where.status = status;

    return this.runInTenantTx(workspaceId, async (tx) => {
      const [items, total] = await Promise.all([
        tx.automationExecution.findMany({
          where,
          include: {
            rule: { select: { id: true, name: true, trigger: true } },
            actionExecutions: { orderBy: { actionIndex: 'asc' } },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: safeLimit,
        }),
        tx.automationExecution.count({ where }),
      ]);

      return {
        items,
        meta: {
          total,
          page: safePage,
          limit: safeLimit,
          totalPages: Math.max(1, Math.ceil(total / safeLimit)),
        },
      };
    });
  }

  async getQueueMetrics(workspaceId: string) {
    return this.runInTenantTx(workspaceId, async (tx) => {
      const [
        totalExecutions,
        successCount,
        failedCount,
        deadLetterCount,
        pendingCount,
        avgDuration,
      ] = await Promise.all([
        tx.automationExecution.count({ where: { workspaceId } }),
        tx.automationExecution.count({ where: { workspaceId, status: 'SUCCESS' } }),
        tx.automationExecution.count({ where: { workspaceId, status: 'FAILED' } }),
        tx.automationExecution.count({ where: { workspaceId, deadLettered: true } }),
        tx.automationExecution.count({
          where: { workspaceId, status: { in: ['PENDING', 'SCHEDULED', 'RUNNING', 'RETRYING'] } },
        }),
        tx.automationExecution.aggregate({
          where: { workspaceId, status: 'SUCCESS' },
          _avg: { executionTimeMs: true },
        }),
      ]);

      let queueDepth: Record<string, number> | null = null;
      if (this.automationQueue) {
        try {
          queueDepth = await this.automationQueue.getJobCounts(
            'waiting',
            'active',
            'delayed',
            'failed',
            'completed',
          );
        } catch {
          queueDepth = null;
        }
      }

      return {
        driver: this.automationQueue ? 'bullmq-redis' : 'durable-db-async-fallback',
        totalExecutions,
        successCount,
        failedCount,
        deadLetterCount,
        pendingCount,
        avgExecutionTimeMs: Math.round(avgDuration._avg.executionTimeMs || 0),
        queueDepth,
      };
    });
  }

  async toggleRule(workspaceId: string, ruleId: string, isActive: boolean) {
    return this.runInTenantTx(workspaceId, async (tx) => {
      const existing = await tx.automationRule.findFirst({
        where: { id: ruleId, workspaceId },
      });
      if (!existing) {
        throw new NotFoundException('Automation rule not found in this workspace');
      }

      return tx.automationRule.update({
        where: { id: ruleId },
        data: { isActive },
      });
    });
  }

  async deleteRule(workspaceId: string, ruleId: string) {
    return this.runInTenantTx(workspaceId, async (tx) => {
      const existing = await tx.automationRule.findFirst({
        where: { id: ruleId, workspaceId },
      });
      if (!existing) {
        throw new NotFoundException('Automation rule not found in this workspace');
      }

      return tx.automationRule.delete({
        where: { id: ruleId },
      });
    });
  }

  async triggerRuleManually(
    workspaceId: string,
    ruleId: string,
    userId: string,
    options?: { delayMs?: number; data?: Record<string, any> },
  ) {
    const rule = await this.runInTenantTx(workspaceId, (tx) =>
      tx.automationRule.findFirst({
        where: { id: ruleId, workspaceId },
      }),
    );

    if (!rule) {
      throw new NotFoundException('Automation rule not found in this workspace');
    }

    const execution = await this.createAndDispatchExecution(
      rule,
      {
        trigger: rule.trigger as AutomationTrigger,
        workspaceId,
        userId,
        data: options?.data || { manualTrigger: true, priority: 'URGENT' },
      },
      options?.delayMs || 0,
    );

    return execution;
  }

  async retryExecution(workspaceId: string, executionId: string) {
    const execution = await this.runInTenantTx(workspaceId, async (tx) => {
      const existing = await tx.automationExecution.findFirst({
        where: { id: executionId, workspaceId },
      });
      if (!existing) {
        throw new NotFoundException('Execution record not found in this workspace');
      }
      if (existing.status === 'SUCCESS') {
        throw new BadRequestException('Execution has already completed successfully');
      }
      return tx.automationExecution.update({
        where: { id: executionId },
        data: {
          status: 'PENDING',
          deadLettered: false,
          error: null,
        },
      });
    });

    return this.dispatchExecutionJob(execution.id, execution.workspaceId, execution.ruleId, 0);
  }

  /**
   * Evaluates matching workspace rules and creates durable execution records,
   * dispatching idempotent jobs to BullMQ (or durable in-process runner when Redis is absent).
   */
  async processEvent(
    payload: ExecuteTriggerPayload,
    options?: { delayMs?: number },
  ) {
    const rules = await this.runInTenantTx(payload.workspaceId, (tx) =>
      tx.automationRule.findMany({
        where: {
          workspaceId: payload.workspaceId,
          trigger: payload.trigger,
          isActive: true,
        },
      }),
    );

    if (!rules || rules.length === 0) return [];

    const dispatched: any[] = [];
    for (const rule of rules) {
      const conditions = (rule.conditions as any[]) || [];
      const matches = this.evaluateConditions(conditions, payload.data);
      if (!matches) continue;

      const exec = await this.createAndDispatchExecution(
        rule,
        payload,
        options?.delayMs || 0,
      );
      dispatched.push(exec);
    }

    return dispatched;
  }

  private async createAndDispatchExecution(
    rule: any,
    payload: ExecuteTriggerPayload,
    delayMs = 0,
  ) {
    const executionId = crypto.randomUUID();
    const bullJobId = buildDeterministicJobId(
      payload.workspaceId,
      rule.id,
      executionId,
    );
    const correlationId =
      getCurrentTenantContext()?.correlationId || crypto.randomUUID();
    const scheduledFor = delayMs > 0 ? new Date(Date.now() + delayMs) : null;

    const execution = await this.runInTenantTx(payload.workspaceId, (tx) =>
      tx.automationExecution.create({
        data: {
          id: executionId,
          workspaceId: payload.workspaceId,
          ruleId: rule.id,
          triggerEvent: payload.trigger,
          correlationId,
          bullJobId,
          status: delayMs > 0 ? 'SCHEDULED' : 'PENDING',
          attemptCount: 0,
          maxAttempts: 3,
          payload: payload as any,
          scheduledFor,
        },
      }),
    );

    await this.dispatchExecutionJob(
      execution?.id || executionId,
      payload.workspaceId,
      rule.id,
      delayMs,
    );

    return execution;
  }

  private async dispatchExecutionJob(
    executionId: string,
    workspaceId: string,
    ruleId: string,
    delayMs = 0,
  ) {
    const jobId = buildDeterministicJobId(workspaceId, ruleId, executionId);

    if (this.automationQueue) {
      try {
        await this.automationQueue.add(
          AUTOMATION_JOB_NAME,
          { executionId },
          {
            jobId,
            delay: delayMs > 0 ? delayMs : undefined,
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 2000,
            },
            removeOnComplete: 100,
            removeOnFail: false,
          },
        );
        return { executionId, queued: true, driver: 'bullmq', jobId };
      } catch (err: any) {
        this.logger.warn(
          `BullMQ enqueue unavailable (${err.message}); falling back to durable DB executor.`,
        );
      }
    }

    if (delayMs > 0) {
      const timer = setTimeout(() => {
        this.scheduledTimers.delete(timer);
        this.executeDurableRun(executionId).catch((e) =>
          this.logger.error(`Scheduled execution ${executionId} failed: ${e.message}`),
        );
      }, delayMs);
      this.scheduledTimers.add(timer);
      return { executionId, scheduled: true, driver: 'local-timer', jobId };
    }

    // Immediate execution for local non-Redis mode and synchronous test verification
    const result = await this.executeDurableRun(executionId);
    return { executionId, driver: 'durable-db', jobId, result };
  }

  /**
   * Executes a durable AutomationExecution run by deriving tenant context solely from the
   * trusted PostgreSQL record, enforcing RLS and action-level SHA-256 idempotency keys.
   */
  async executeDurableRun(executionId: string) {
    const startTime = Date.now();

    // Step 1: Load execution record inside explicit system read to obtain trusted workspaceId
    const executionRecord = await this.prisma.automationExecution.findUnique({
      where: { id: executionId },
      include: { rule: true },
    });

    if (!executionRecord) {
      throw new NotFoundException(`Execution ${executionId} not found`);
    }

    if (executionRecord.status === 'SUCCESS') {
      this.logger.debug(`Execution ${executionId} already succeeded; skipping duplicate job.`);
      return executionRecord;
    }

    const trustedWorkspaceId = executionRecord.workspaceId;
    const rule = executionRecord.rule;
    const payload = (executionRecord.payload || {}) as unknown as ExecuteTriggerPayload;
    const actions = ((rule?.actions as any[]) || []);
    const nextAttempt = (executionRecord.attemptCount || 0) + 1;

    try {
      await this.runInTenantTx(trustedWorkspaceId, async (tx) => {
        await tx.automationExecution.update({
          where: { id: executionRecord.id },
          data: {
            status: 'RUNNING',
            attemptCount: nextAttempt,
            startedAt: executionRecord.startedAt || new Date(),
            error: null,
          },
        });

        for (let idx = 0; idx < actions.length; idx++) {
          const action = actions[idx];
          await this.executeActionIdempotently(
            tx,
            trustedWorkspaceId,
            rule.id,
            executionRecord.id,
            idx,
            action,
            { ...payload, workspaceId: trustedWorkspaceId },
          );
        }

        const duration = Date.now() - startTime;
        await tx.automationExecution.update({
          where: { id: executionRecord.id },
          data: {
            status: 'SUCCESS',
            executionTimeMs: duration,
            completedAt: new Date(),
            deadLettered: false,
            error: null,
          },
        });

        await tx.automationRule.update({
          where: { id: rule.id },
          data: {
            executionCount: { increment: 1 },
            lastExecutedAt: new Date(),
          },
        });
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `Automation rule "${rule?.name}" (exec=${executionRecord.id}) completed idempotently in ${duration}ms`,
      );
      return { status: 'SUCCESS', executionId: executionRecord.id, durationMs: duration };
    } catch (err: any) {
      const duration = Date.now() - startTime;
      const isDeadLetter = nextAttempt >= (executionRecord.maxAttempts || 3);

      this.logger.error(
        `Automation execution ${executionRecord.id} attempt ${nextAttempt} failed: ${err.message}`,
      );

      await this.runInTenantTx(trustedWorkspaceId, (tx) =>
        tx.automationExecution.update({
          where: { id: executionRecord.id },
          data: {
            status: isDeadLetter ? 'DEAD_LETTER' : 'FAILED',
            deadLettered: isDeadLetter,
            error: err.message,
            executionTimeMs: duration,
          },
        }),
      );

      throw err;
    }
  }

  /**
   * Executes a single workflow action inside the tenant RLS transaction using a deterministic
   * SHA-256 idempotency key stored in `AutomationActionExecution`.
   */
  private async executeActionIdempotently(
    tx: Prisma.TransactionClient,
    workspaceId: string,
    ruleId: string,
    executionId: string,
    actionIndex: number,
    action: any,
    context: ExecuteTriggerPayload,
  ) {
    const actionType = String(action?.type || 'UNKNOWN');
    const idempotencyKey = buildActionIdempotencyKey(
      workspaceId,
      ruleId,
      executionId,
      actionIndex,
      actionType,
    );

    const existingAction = tx.automationActionExecution
      ? await tx.automationActionExecution.findUnique({
          where: { idempotencyKey },
        })
      : null;

    if (existingAction?.status === 'SUCCESS') {
      this.logger.debug(
        `Skipping already-completed idempotent action idx=${actionIndex} key=${idempotencyKey.slice(0, 12)}`,
      );
      return existingAction;
    }

    const actionRecord = tx.automationActionExecution
      ? await tx.automationActionExecution.upsert({
          where: { idempotencyKey },
          create: {
            executionId,
            workspaceId,
            ruleId,
            actionIndex,
            actionType,
            idempotencyKey,
            status: 'PROCESSING',
            attempts: 1,
          },
          update: {
            status: 'PROCESSING',
            attempts: { increment: 1 },
            error: null,
          },
        })
      : null;

    try {
      const outcome = await this.executeAction(tx, action, context);

      if (tx.automationActionExecution && actionRecord) {
        await tx.automationActionExecution.update({
          where: { id: actionRecord.id },
          data: {
            status: 'SUCCESS',
            result: (outcome || {}) as any,
            processedAt: new Date(),
            error: null,
          },
        });
      }
      return outcome;
    } catch (err: any) {
      if (tx.automationActionExecution && actionRecord) {
        await tx.automationActionExecution.update({
          where: { id: actionRecord.id },
          data: {
            status: 'FAILED',
            error: err.message,
          },
        });
      }
      throw err;
    }
  }

  private evaluateConditions(conditions: any[], data: Record<string, any>): boolean {
    if (!conditions || conditions.length === 0) return true;

    return conditions.every((cond) => {
      const fieldVal = data?.[cond.field] ?? data?.[cond.field?.toLowerCase()];
      const targetVal = cond.value;

      switch (cond.operator) {
        case AutomationConditionOperator.EQUALS:
          return String(fieldVal) === String(targetVal);
        case AutomationConditionOperator.NOT_EQUALS:
          return String(fieldVal) !== String(targetVal);
        case AutomationConditionOperator.CONTAINS:
          return String(fieldVal ?? '')
            .toLowerCase()
            .includes(String(targetVal).toLowerCase());
        case AutomationConditionOperator.GREATER_THAN:
          return Number(fieldVal) > Number(targetVal);
        case AutomationConditionOperator.LESS_THAN:
          return Number(fieldVal) < Number(targetVal);
        default:
          return true;
      }
    });
  }

  private async executeAction(
    tx: Prisma.TransactionClient,
    action: any,
    context: ExecuteTriggerPayload,
  ) {
    switch (action.type) {
      case AutomationActionType.SEND_NOTIFICATION: {
        const title = action.payload?.title || 'Automation Notification';
        const message = action.payload?.message || 'Triggered by workflow rule';
        const targetUserId = action.payload?.userId || context.userId;

        if (targetUserId) {
          await tx.notification.create({
            data: {
              userId: targetUserId,
              workspaceId: context.workspaceId,
              type: NotificationType.AUTOMATION_ACTIVITY,
              title,
              message,
              entityId: context.taskId || context.projectId,
              entityType: context.taskId ? 'TASK' : 'PROJECT',
            },
          });
          this.eventsGateway.sendToUser(targetUserId, 'notification:new', {
            title,
            message,
          });
        }
        return { notifiedUserId: targetUserId || null };
      }

      case AutomationActionType.CHANGE_TASK_STATUS: {
        if (context.taskId && action.payload?.status) {
          await tx.task.updateMany({
            where: { id: context.taskId, workspaceId: context.workspaceId },
            data: { status: action.payload.status },
          });
          this.eventsGateway.broadcastToWorkspace(
            context.workspaceId,
            'task:status_changed',
            {
              taskId: context.taskId,
              status: action.payload.status,
            },
          );
        }
        return { status: action.payload?.status };
      }

      case AutomationActionType.UPDATE_PRIORITY: {
        if (context.taskId && action.payload?.priority) {
          await tx.task.updateMany({
            where: { id: context.taskId, workspaceId: context.workspaceId },
            data: { priority: action.payload.priority },
          });
          this.eventsGateway.broadcastToWorkspace(context.workspaceId, 'task:updated', {
            taskId: context.taskId,
            priority: action.payload.priority,
          });
        }
        return { priority: action.payload?.priority };
      }

      case AutomationActionType.ADD_COMMENT: {
        if (context.taskId && action.payload?.comment) {
          const authorId = context.userId;
          if (authorId) {
            await tx.taskComment.create({
              data: {
                taskId: context.taskId,
                userId: authorId,
                content: `🤖 [Automated]: ${action.payload.comment}`,
              },
            });
          }
        }
        return { commented: Boolean(context.taskId && action.payload?.comment) };
      }

      case AutomationActionType.CREATE_ACTIVITY_RECORD: {
        if (context.userId) {
          await tx.activityLog.create({
            data: {
              workspaceId: context.workspaceId,
              projectId: context.projectId,
              taskId: context.taskId,
              userId: context.userId,
              action: 'AUTOMATION_EXECUTED',
              details: { message: action.payload?.message || 'Automated action' },
            },
          });
        }
        return { loggedActivity: Boolean(context.userId) };
      }

      default:
        return { skippedUnsupportedType: action.type };
    }
  }
}

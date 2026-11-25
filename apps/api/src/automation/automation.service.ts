import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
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
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async createRule(workspaceId: string, data: {
    name: string;
    description?: string;
    trigger: AutomationTrigger;
    conditions: any[];
    actions: any[];
  }) {
    return this.prisma.automationRule.create({
      data: {
        workspaceId,
        name: data.name,
        description: data.description,
        trigger: data.trigger,
        conditions: data.conditions,
        actions: data.actions,
        isActive: true,
      },
    });
  }

  async findAllInWorkspace(workspaceId: string) {
    return this.prisma.automationRule.findMany({
      where: { workspaceId },
      include: {
        executions: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleRule(workspaceId: string, ruleId: string, isActive: boolean) {
    const existing = await this.prisma.automationRule.findFirst({
      where: { id: ruleId, workspaceId },
    });
    if (!existing) {
      throw new NotFoundException('Automation rule not found in this workspace');
    }

    return this.prisma.automationRule.update({
      where: { id: ruleId },
      data: { isActive },
    });
  }

  async deleteRule(workspaceId: string, ruleId: string) {
    const existing = await this.prisma.automationRule.findFirst({
      where: { id: ruleId, workspaceId },
    });
    if (!existing) {
      throw new NotFoundException('Automation rule not found in this workspace');
    }

    return this.prisma.automationRule.delete({
      where: { id: ruleId },
    });
  }

  /**
   * Process event trigger pipeline against active workspace rules
   */
  async processEvent(payload: ExecuteTriggerPayload) {
    const rules = await this.prisma.automationRule.findMany({
      where: {
        workspaceId: payload.workspaceId,
        trigger: payload.trigger,
        isActive: true,
      },
    });

    if (!rules || rules.length === 0) return;

    for (const rule of rules) {
      const startTime = Date.now();
      try {
        const conditions = (rule.conditions as any[]) || [];
        const matches = this.evaluateConditions(conditions, payload.data);

        if (!matches) {
          continue;
        }

        // Execute Actions
        const actions = (rule.actions as any[]) || [];
        for (const action of actions) {
          await this.executeAction(action, payload);
        }

        const duration = Date.now() - startTime;
        await this.prisma.automationExecution.create({
          data: {
            ruleId: rule.id,
            triggerEvent: payload.trigger,
            status: 'SUCCESS',
            executionTimeMs: duration,
          },
        });

        await this.prisma.automationRule.update({
          where: { id: rule.id },
          data: {
            executionCount: { increment: 1 },
            lastExecutedAt: new Date(),
          },
        });

        this.logger.log(`Automation rule "${rule.name}" executed successfully in ${duration}ms`);
      } catch (err: any) {
        const duration = Date.now() - startTime;
        this.logger.error(`Error executing automation rule ${rule.id}: ${err.message}`);
        await this.prisma.automationExecution.create({
          data: {
            ruleId: rule.id,
            triggerEvent: payload.trigger,
            status: 'FAILED',
            error: err.message,
            executionTimeMs: duration,
          },
        });
      }
    }
  }

  private evaluateConditions(conditions: any[], data: Record<string, any>): boolean {
    if (!conditions || conditions.length === 0) return true;

    return conditions.every((cond) => {
      const fieldVal = data[cond.field] ?? data[cond.field.toLowerCase()];
      const targetVal = cond.value;

      switch (cond.operator) {
        case AutomationConditionOperator.EQUALS:
          return String(fieldVal) === String(targetVal);
        case AutomationConditionOperator.NOT_EQUALS:
          return String(fieldVal) !== String(targetVal);
        case AutomationConditionOperator.CONTAINS:
          return String(fieldVal).toLowerCase().includes(String(targetVal).toLowerCase());
        case AutomationConditionOperator.GREATER_THAN:
          return Number(fieldVal) > Number(targetVal);
        case AutomationConditionOperator.LESS_THAN:
          return Number(fieldVal) < Number(targetVal);
        default:
          return true;
      }
    });
  }

  private async executeAction(action: any, context: ExecuteTriggerPayload) {
    switch (action.type) {
      case AutomationActionType.SEND_NOTIFICATION: {
        const title = action.payload?.title || 'Automation Notification';
        const message = action.payload?.message || 'Triggered by workflow rule';
        const targetUserId = action.payload?.userId || context.userId;

        if (targetUserId) {
          await this.prisma.notification.create({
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
          this.eventsGateway.sendToUser(targetUserId, 'notification:new', { title, message });
        }
        break;
      }

      case AutomationActionType.CHANGE_TASK_STATUS: {
        if (context.taskId && action.payload?.status) {
          await this.prisma.task.update({
            where: { id: context.taskId },
            data: { status: action.payload.status },
          });
          this.eventsGateway.broadcastToWorkspace(context.workspaceId, 'task:status_changed', {
            taskId: context.taskId,
            status: action.payload.status,
          });
        }
        break;
      }

      case AutomationActionType.UPDATE_PRIORITY: {
        if (context.taskId && action.payload?.priority) {
          await this.prisma.task.update({
            where: { id: context.taskId },
            data: { priority: action.payload.priority },
          });
          this.eventsGateway.broadcastToWorkspace(context.workspaceId, 'task:updated', {
            taskId: context.taskId,
            priority: action.payload.priority,
          });
        }
        break;
      }

      case AutomationActionType.ADD_COMMENT: {
        if (context.taskId && action.payload?.comment) {
          const user = await this.prisma.user.findFirst();
          if (user) {
            await this.prisma.taskComment.create({
              data: {
                taskId: context.taskId,
                userId: user.id,
                content: `🤖 [Automated]: ${action.payload.comment}`,
              },
            });
          }
        }
        break;
      }

      case AutomationActionType.CREATE_ACTIVITY_RECORD: {
        if (context.userId) {
          await this.prisma.activityLog.create({
            data: {
              workspaceId: context.workspaceId,
              projectId: context.projectId,
              taskId: context.taskId,
              userId: context.userId,
              action: 'AUTOMATION_ACTION_EXECUTED',
              details: action.payload || {},
            },
          });
        }
        break;
      }
    }
  }
}

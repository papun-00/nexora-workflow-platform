import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AutomationService } from './automation.service';
import { CreateRuleDto } from './dto/create-rule.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { WorkspaceRoles } from '../common/decorators/workspace-role.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WorkspaceRole } from '@nexora/shared';

@ApiTags('Workflow Automation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  @Post('rules')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Create a Trigger-Condition-Action automation rule' })
  async createRule(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateRuleDto,
  ) {
    return this.automationService.createRule(workspaceId, dto);
  }

  @Get('rules')
  @ApiOperation({ summary: 'List all automation rules in the workspace' })
  async findAll(@Param('workspaceId') workspaceId: string) {
    return this.automationService.findAllInWorkspace(workspaceId);
  }

  @Get('executions')
  @ApiOperation({ summary: 'List durable automation execution history with action idempotency records' })
  async getExecutions(
    @Param('workspaceId') workspaceId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.automationService.getExecutions(
      workspaceId,
      Number(page) || 1,
      Number(limit) || 20,
      status,
    );
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Get BullMQ queue health, execution latency, and dead-letter telemetry' })
  async getMetrics(@Param('workspaceId') workspaceId: string) {
    return this.automationService.getQueueMetrics(workspaceId);
  }

  @Post('rules/:ruleId/trigger')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @ApiOperation({ summary: 'Trigger an automation rule manually or with a scheduled delay' })
  async triggerRule(
    @Param('workspaceId') workspaceId: string,
    @Param('ruleId') ruleId: string,
    @CurrentUser('id') userId: string,
    @Body() body?: { delayMs?: number; data?: Record<string, any> },
  ) {
    return this.automationService.triggerRuleManually(workspaceId, ruleId, userId, body);
  }

  @Post('executions/:executionId/retry')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Idempotently retry a failed or dead-lettered execution' })
  async retryExecution(
    @Param('workspaceId') workspaceId: string,
    @Param('executionId') executionId: string,
  ) {
    return this.automationService.retryExecution(workspaceId, executionId);
  }

  @Patch('rules/:ruleId')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Toggle enable/disable automation rule' })
  async toggleRule(
    @Param('workspaceId') workspaceId: string,
    @Param('ruleId') ruleId: string,
    @Body('isActive') isActive: boolean,
  ) {
    return this.automationService.toggleRule(workspaceId, ruleId, isActive);
  }

  @Delete('rules/:ruleId')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Delete automation rule' })
  async deleteRule(
    @Param('workspaceId') workspaceId: string,
    @Param('ruleId') ruleId: string,
  ) {
    return this.automationService.deleteRule(workspaceId, ruleId);
  }
}

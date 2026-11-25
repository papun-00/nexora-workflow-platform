import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AutomationService } from './automation.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { WorkspaceRoles } from '../common/decorators/workspace-role.decorator';
import { WorkspaceRole, AutomationTrigger } from '@nexora/shared';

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
    @Body() body: {
      name: string;
      description?: string;
      trigger: AutomationTrigger;
      conditions: any[];
      actions: any[];
    },
  ) {
    return this.automationService.createRule(workspaceId, body);
  }

  @Get('rules')
  @ApiOperation({ summary: 'List all automation rules in the workspace' })
  async findAll(@Param('workspaceId') workspaceId: string) {
    return this.automationService.findAllInWorkspace(workspaceId);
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

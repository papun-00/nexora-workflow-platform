import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto/create-workspace.dto';
import { InviteMemberDto, UpdateMemberRoleDto } from './dto/invite-member.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WorkspaceRoles } from '../common/decorators/workspace-role.decorator';
import { WorkspaceRole } from '@nexora/shared';

@ApiTags('Workspaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new workspace' })
  async create(@Body() dto: CreateWorkspaceDto, @CurrentUser('id') userId: string) {
    return this.workspacesService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all workspaces the authenticated user belongs to' })
  async findAll(@CurrentUser('id') userId: string) {
    return this.workspacesService.findAllForUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get workspace details by ID or slug' })
  async findOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.workspacesService.findOne(id, userId);
  }

  @Get(':id/activities')
  @UseGuards(WorkspaceGuard)
  @ApiOperation({ summary: 'Get recent workspace activity telemetry' })
  async getActivities(@Param('id') workspaceId: string) {
    return this.workspacesService.getActivities(workspaceId);
  }

  @Get(':id/audit-logs')
  @UseGuards(WorkspaceGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Inspect workspace-scoped security audit logs (RLS enforced)' })
  async getWorkspaceAuditLogs(@Param('id') workspaceId: string) {
    return this.workspacesService.getWorkspaceAuditLogs(workspaceId);
  }

  @Patch(':id')
  @UseGuards(WorkspaceGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Update workspace metadata' })
  async update(@Param('id') id: string, @Body() dto: UpdateWorkspaceDto) {
    return this.workspacesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(WorkspaceGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER)
  @ApiOperation({ summary: 'Delete a workspace (Owner only)' })
  async delete(@Param('id') id: string) {
    return this.workspacesService.delete(id);
  }

  @Post(':id/members')
  @UseGuards(WorkspaceGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Invite or add a member to the workspace' })
  async inviteMember(
    @Param('id') workspaceId: string,
    @Body() dto: InviteMemberDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.workspacesService.inviteMember(workspaceId, dto, userId);
  }

  @Patch(':id/members/:memberId')
  @UseGuards(WorkspaceGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Change a workspace member role' })
  async updateMemberRole(
    @Param('id') workspaceId: string,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.workspacesService.updateMemberRole(workspaceId, memberId, dto.role);
  }

  @Delete(':id/members/:memberId')
  @UseGuards(WorkspaceGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Remove a member from the workspace' })
  async removeMember(
    @Param('id') workspaceId: string,
    @Param('memberId') memberId: string,
  ) {
    return this.workspacesService.removeMember(workspaceId, memberId);
  }
}

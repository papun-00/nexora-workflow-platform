import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto, CreateMilestoneDto } from './dto/create-project.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WorkspaceRoles } from '../common/decorators/workspace-role.decorator';
import { WorkspaceRole, ProjectStatus } from '@nexora/shared';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @ApiOperation({ summary: 'Create a new project in the workspace' })
  async create(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateProjectDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.projectsService.create(workspaceId, dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all projects within the workspace' })
  @ApiQuery({ name: 'status', enum: ProjectStatus, required: false })
  async findAll(
    @Param('workspaceId') workspaceId: string,
    @Query('status') status?: ProjectStatus,
  ) {
    return this.projectsService.findAllInWorkspace(workspaceId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get full project details with milestones and tasks' })
  async findOne(
    @Param('workspaceId') workspaceId: string,
    @Param('id') projectId: string,
  ) {
    return this.projectsService.findOne(workspaceId, projectId);
  }

  @Patch(':id')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @ApiOperation({ summary: 'Update project settings, status, or progress' })
  async update(
    @Param('workspaceId') workspaceId: string,
    @Param('id') projectId: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.projectsService.update(workspaceId, projectId, dto);
  }

  @Delete(':id')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @ApiOperation({ summary: 'Delete a project' })
  async delete(
    @Param('workspaceId') workspaceId: string,
    @Param('id') projectId: string,
  ) {
    return this.projectsService.delete(workspaceId, projectId);
  }

  @Post(':id/milestones')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @ApiOperation({ summary: 'Add milestone to project' })
  async addMilestone(
    @Param('workspaceId') workspaceId: string,
    @Param('id') projectId: string,
    @Body() dto: CreateMilestoneDto,
  ) {
    return this.projectsService.addMilestone(workspaceId, projectId, dto);
  }

  @Patch(':id/milestones/:milestoneId')
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @ApiOperation({ summary: 'Toggle milestone completion' })
  async toggleMilestone(
    @Param('workspaceId') workspaceId: string,
    @Param('id') projectId: string,
    @Param('milestoneId') milestoneId: string,
    @Body('isCompleted') isCompleted: boolean,
  ) {
    return this.projectsService.toggleMilestone(workspaceId, projectId, milestoneId, isCompleted);
  }
}

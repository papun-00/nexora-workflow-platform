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
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskStatusDto, CreateSubtaskDto } from './dto/create-task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TaskStatus } from '@nexora/shared';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  async create(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateTaskDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.create(workspaceId, dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List tasks with optional project and status filters' })
  @ApiQuery({ name: 'projectId', required: false })
  @ApiQuery({ name: 'status', enum: TaskStatus, required: false })
  async findAll(
    @Param('workspaceId') workspaceId: string,
    @Query('projectId') projectId?: string,
    @Query('status') status?: TaskStatus,
  ) {
    return this.tasksService.findAll(workspaceId, projectId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get complete task details with comments and subtasks' })
  async findOne(
    @Param('workspaceId') workspaceId: string,
    @Param('id') taskId: string,
  ) {
    return this.tasksService.findOne(workspaceId, taskId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update task status and order for Kanban drag-and-drop' })
  async updateStatus(
    @Param('workspaceId') workspaceId: string,
    @Param('id') taskId: string,
    @Body() dto: UpdateTaskStatusDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.updateStatus(workspaceId, taskId, dto, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task metadata' })
  async update(
    @Param('workspaceId') workspaceId: string,
    @Param('id') taskId: string,
    @Body() dto: Partial<CreateTaskDto>,
    @CurrentUser('id') userId: string,
  ) {
    return this.tasksService.update(workspaceId, taskId, dto, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a task' })
  async delete(
    @Param('workspaceId') workspaceId: string,
    @Param('id') taskId: string,
  ) {
    return this.tasksService.delete(workspaceId, taskId);
  }

  @Post(':id/subtasks')
  @ApiOperation({ summary: 'Add subtask to task' })
  async addSubtask(
    @Param('workspaceId') workspaceId: string,
    @Param('id') taskId: string,
    @Body() dto: CreateSubtaskDto,
  ) {
    return this.tasksService.addSubtask(workspaceId, taskId, dto);
  }

  @Patch(':id/subtasks/:subtaskId')
  @ApiOperation({ summary: 'Toggle subtask completion state' })
  async toggleSubtask(
    @Param('workspaceId') workspaceId: string,
    @Param('id') taskId: string,
    @Param('subtaskId') subtaskId: string,
    @Body('isCompleted') isCompleted: boolean,
  ) {
    return this.tasksService.toggleSubtask(workspaceId, taskId, subtaskId, isCompleted);
  }
}

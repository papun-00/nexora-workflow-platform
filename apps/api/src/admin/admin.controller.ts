import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SystemRole } from '@nexora/shared';

@ApiTags('Super Admin Administration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(SystemRole.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Platform-wide metrics and aggregates' })
  async getOverview() {
    return this.adminService.getPlatformOverview();
  }

  @Get('users')
  @ApiOperation({ summary: 'List all registered platform users' })
  async listUsers() {
    return this.adminService.listAllUsers();
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Activate or suspend user account' })
  async toggleUserStatus(
    @CurrentUser('id') currentAdminId: string,
    @Param('id') userId: string,
    @Body('isActive') isActive: boolean,
  ) {
    return this.adminService.toggleUserStatus(currentAdminId, userId, isActive);
  }

  @Patch('users/:id/role')
  @ApiOperation({ summary: 'Promote or demote user system role' })
  async changeUserRole(
    @CurrentUser('id') currentAdminId: string,
    @Param('id') userId: string,
    @Body('systemRole') systemRole: SystemRole,
  ) {
    return this.adminService.changeUserRole(currentAdminId, userId, systemRole);
  }

  @Get('workspaces')
  @ApiOperation({ summary: 'Monitor all workspaces' })
  async listWorkspaces() {
    return this.adminService.listWorkspaces();
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Inspect immutable system security audit logs' })
  async getAuditLogs(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.adminService.getAuditLogs(Number(page) || 1, Number(limit) || 50);
  }
}

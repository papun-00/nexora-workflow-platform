import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../common/guards/workspace.guard';

@ApiTags('Productivity Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Compute full workspace productivity metrics from DB' })
  async getSummary(@Param('workspaceId') workspaceId: string) {
    return this.analyticsService.getWorkspaceSummary(workspaceId);
  }

  @Get('export-csv')
  @ApiOperation({ summary: 'Export structured task performance report as CSV' })
  async exportCsv(@Param('workspaceId') workspaceId: string, @Res() res: Response) {
    const csv = await this.analyticsService.exportReportCsv(workspaceId);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="nexora-report-${workspaceId}.csv"`);
    res.send(csv);
  }
}

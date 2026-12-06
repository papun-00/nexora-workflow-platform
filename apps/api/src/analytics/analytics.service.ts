import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { ProjectStatus, TaskStatus, Priority } from '@nexora/shared';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getWorkspaceSummary(workspaceId: string) {
    const now = new Date();
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 14);
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const [
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      completedTasks,
      overdueTasks,
      tasksByStatus,
      tasksByPriority,
      teamMembers,
      recentTasks,
      automationAgg,
      activeAutomationRules,
      fileAgg,
    ] = await Promise.all([
      this.prisma.project.count({ where: { workspaceId } }),
      this.prisma.project.count({ where: { workspaceId, status: ProjectStatus.ACTIVE } }),
      this.prisma.project.count({ where: { workspaceId, status: ProjectStatus.COMPLETED } }),
      this.prisma.task.count({ where: { workspaceId } }),
      this.prisma.task.count({ where: { workspaceId, status: TaskStatus.COMPLETED } }),
      this.prisma.task.count({
        where: {
          workspaceId,
          dueDate: { lt: now },
          status: { not: TaskStatus.COMPLETED },
        },
      }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: { workspaceId },
        _count: { id: true },
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { workspaceId },
        _count: { id: true },
      }),
      this.prisma.workspaceMember.findMany({
        where: { workspaceId },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: true,
              assignedTasks: {
                where: { task: { workspaceId } },
                include: { task: { select: { status: true } } },
              },
            },
          },
        },
      }),
      this.prisma.task.findMany({
        where: {
          workspaceId,
          OR: [{ createdAt: { gte: fourteenDaysAgo } }, { updatedAt: { gte: fourteenDaysAgo } }],
        },
        select: {
          id: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.automationRule.aggregate({
        where: { workspaceId },
        _sum: { executionCount: true },
      }),
      this.prisma.automationRule.count({
        where: { workspaceId, isActive: true },
      }),
      this.prisma.file.aggregate({
        where: { workspaceId },
        _count: { id: true },
        _sum: { size: true },
      }),
    ]);

    const pendingTasks = totalTasks - completedTasks;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const statusDistribution = [
      { status: 'Backlog', count: tasksByStatus.find((s) => s.status === TaskStatus.BACKLOG)?._count.id || 0 },
      { status: 'To Do', count: tasksByStatus.find((s) => s.status === TaskStatus.TODO)?._count.id || 0 },
      { status: 'In Progress', count: tasksByStatus.find((s) => s.status === TaskStatus.IN_PROGRESS)?._count.id || 0 },
      { status: 'In Review', count: tasksByStatus.find((s) => s.status === TaskStatus.IN_REVIEW)?._count.id || 0 },
      { status: 'Completed', count: tasksByStatus.find((s) => s.status === TaskStatus.COMPLETED)?._count.id || 0 },
    ];

    const priorityDistribution = [
      { priority: 'Low', count: tasksByPriority.find((p) => p.priority === Priority.LOW)?._count.id || 0 },
      { priority: 'Medium', count: tasksByPriority.find((p) => p.priority === Priority.MEDIUM)?._count.id || 0 },
      { priority: 'High', count: tasksByPriority.find((p) => p.priority === Priority.HIGH)?._count.id || 0 },
      { priority: 'Urgent', count: tasksByPriority.find((p) => p.priority === Priority.URGENT)?._count.id || 0 },
    ];

    const teamWorkload = teamMembers.map((m) => {
      const assigned = m.user.assignedTasks.length;
      const done = m.user.assignedTasks.filter((t) => t.task.status === TaskStatus.COMPLETED).length;
      return {
        memberId: m.user.id,
        memberName: m.user.profile?.fullName || m.user.email.split('@')[0],
        assignedTasks: assigned,
        completedTasks: done,
      };
    });

    // Build rolling 7-day daily activity from genuine PostgreSQL timestamps
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyActivity = Array.from({ length: 7 }, (_, offset) => {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - offset));
      const nextDay = new Date(d);
      nextDay.setDate(d.getDate() + 1);

      const created = recentTasks.filter((t) => t.createdAt >= d && t.createdAt < nextDay).length;
      const completed = recentTasks.filter(
        (t) =>
          t.status === TaskStatus.COMPLETED &&
          t.updatedAt >= d &&
          t.updatedAt < nextDay,
      ).length;

      return {
        day: dayNames[d.getDay()],
        date: d.toISOString().slice(0, 10),
        created,
        completed,
      };
    });

    // Previous 7-day window comparison
    const currentCreated = recentTasks.filter((t) => t.createdAt >= sevenDaysAgo).length;
    const previousCreated = recentTasks.filter(
      (t) => t.createdAt >= fourteenDaysAgo && t.createdAt < sevenDaysAgo,
    ).length;
    const currentCompleted = recentTasks.filter(
      (t) => t.status === TaskStatus.COMPLETED && t.updatedAt >= sevenDaysAgo,
    ).length;
    const previousCompleted = recentTasks.filter(
      (t) =>
        t.status === TaskStatus.COMPLETED &&
        t.updatedAt >= fourteenDaysAgo &&
        t.updatedAt < sevenDaysAgo,
    ).length;

    const calcDeltaPct = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Math.round(((curr - prev) / prev) * 100);
    };

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      pendingTasks,
      completedTasks,
      overdueTasks,
      completionRate,
      statusDistribution,
      priorityDistribution,
      weeklyActivity,
      teamWorkload,
      periodComparison: {
        windowDays: 7,
        currentCreated,
        previousCreated,
        createdDeltaPct: calcDeltaPct(currentCreated, previousCreated),
        currentCompleted,
        previousCompleted,
        completedDeltaPct: calcDeltaPct(currentCompleted, previousCompleted),
      },
      activeAutomationRules,
      totalAutomationExecutions: automationAgg._sum.executionCount || 0,
      totalDocuments: fileAgg._count.id || 0,
      totalStorageBytes: fileAgg._sum.size || 0,
    };
  }

  async exportReportCsv(workspaceId: string): Promise<string> {
    const tasks = await this.prisma.task.findMany({
      where: { workspaceId },
      include: {
        project: { select: { name: true } },
        creator: { select: { email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const headers = 'ID,Project,Title,Status,Priority,Due Date,Created At\n';
    const rows = tasks
      .map(
        (t) =>
          `"${t.id}","${t.project.name}","${t.title.replace(/"/g, '""')}","${t.status}","${t.priority}","${t.dueDate ? t.dueDate.toISOString() : ''}","${t.createdAt.toISOString()}"`,
      )
      .join('\n');

    return headers + rows;
  }
}

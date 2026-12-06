import { api } from '@/lib/api-client';
import {
  ActivityLogDto,
  AnalyticsSummaryDto,
  AutomationRuleDto,
  DocumentDto,
  ProjectDto,
  TaskDto,
} from '@nexora/shared';
import {
  DashboardAlert,
  DashboardDataset,
  DashboardFilterState,
  DateRangePreset,
  PeriodDeltaMetrics,
} from './types';

function getCutoffDate(range: DateRangePreset): Date | null {
  if (range === 'all') return null;
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - days);
  return cutoff;
}

export async function fetchDashboardDataset(workspaceId: string): Promise<DashboardDataset> {
  const partialErrors: string[] = [];

  const [summaryRes, projectsRes, tasksRes, activitiesRes, automationRes, filesRes] =
    await Promise.allSettled([
      api.get<AnalyticsSummaryDto>(`/workspaces/${workspaceId}/analytics/summary`),
      api.get<ProjectDto[]>(`/workspaces/${workspaceId}/projects`),
      api.get<TaskDto[]>(`/workspaces/${workspaceId}/tasks`),
      api.get<ActivityLogDto[]>(`/workspaces/${workspaceId}/activities`),
      api.get<AutomationRuleDto[]>(`/workspaces/${workspaceId}/automation/rules`),
      api.get<{ files?: DocumentDto[] }>(`/workspaces/${workspaceId}/files`),
    ]);

  const summary = summaryRes.status === 'fulfilled' ? summaryRes.value : null;
  if (summaryRes.status === 'rejected') partialErrors.push('Analytics summary unavailable');

  const projects = projectsRes.status === 'fulfilled' ? projectsRes.value : [];
  if (projectsRes.status === 'rejected') partialErrors.push('Projects failed to load');

  const tasks = tasksRes.status === 'fulfilled' ? tasksRes.value : [];
  if (tasksRes.status === 'rejected') partialErrors.push('Tasks failed to load');

  const activities = activitiesRes.status === 'fulfilled' ? activitiesRes.value : [];
  if (activitiesRes.status === 'rejected') partialErrors.push('Activity telemetry unavailable');

  const automationRules = automationRes.status === 'fulfilled' ? automationRes.value : [];
  const documents =
    filesRes.status === 'fulfilled' && Array.isArray(filesRes.value?.files)
      ? filesRes.value.files
      : [];

  if (partialErrors.length >= 3) {
    throw new Error(partialErrors[0] || 'Failed to load workspace dashboard data');
  }

  return {
    summary,
    projects,
    tasks,
    activities,
    automationRules,
    documents,
    partialErrors,
    fetchedAt: new Date().toISOString(),
  };
}

export function filterTasks(tasks: TaskDto[], filters: DashboardFilterState): TaskDto[] {
  const cutoff = getCutoffDate(filters.dateRange);
  const q = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (filters.projectId !== 'ALL' && task.projectId !== filters.projectId) return false;
    if (filters.status !== 'ALL' && task.status !== filters.status) return false;
    if (filters.priority !== 'ALL' && task.priority !== filters.priority) return false;
    if (cutoff && new Date(task.createdAt) < cutoff && new Date(task.updatedAt) < cutoff) {
      return false;
    }
    if (q) {
      const matchesTitle = task.title.toLowerCase().includes(q);
      const matchesDesc = (task.description || '').toLowerCase().includes(q);
      const matchesAssignee = (task.assignees || []).some((a) =>
        (a.user?.profile?.fullName || a.user?.email || '').toLowerCase().includes(q),
      );
      if (!matchesTitle && !matchesDesc && !matchesAssignee) return false;
    }
    return true;
  });
}

export function filterProjects(projects: ProjectDto[], filters: DashboardFilterState): ProjectDto[] {
  const q = filters.search.trim().toLowerCase();
  return projects.filter((p) => {
    if (filters.projectId !== 'ALL' && p.id !== filters.projectId) return false;
    if (filters.priority !== 'ALL' && p.priority !== filters.priority) return false;
    if (q) {
      const hit =
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });
}

export function filterActivities(
  activities: ActivityLogDto[],
  filters: DashboardFilterState,
): ActivityLogDto[] {
  const cutoff = getCutoffDate(filters.dateRange);
  const q = filters.search.trim().toLowerCase();

  return activities.filter((act) => {
    if (filters.projectId !== 'ALL' && act.projectId && act.projectId !== filters.projectId) {
      return false;
    }
    if (cutoff && new Date(act.createdAt) < cutoff) return false;
    if (q) {
      const hit =
        act.action.toLowerCase().includes(q) ||
        (act.task?.title || '').toLowerCase().includes(q) ||
        (act.project?.name || '').toLowerCase().includes(q) ||
        (act.user?.profile?.fullName || act.user?.email || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });
}

export function computePeriodComparison(
  allTasks: TaskDto[],
  range: DateRangePreset,
): PeriodDeltaMetrics {
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  const now = new Date();
  const currentStart = new Date(now);
  currentStart.setDate(now.getDate() - days);
  const prevStart = new Date(currentStart);
  prevStart.setDate(currentStart.getDate() - days);

  const createdCurrent = allTasks.filter((t) => new Date(t.createdAt) >= currentStart).length;
  const createdPrevious = allTasks.filter((t) => {
    const d = new Date(t.createdAt);
    return d >= prevStart && d < currentStart;
  }).length;

  const completedCurrent = allTasks.filter(
    (t) => t.status === 'COMPLETED' && new Date(t.updatedAt) >= currentStart,
  ).length;
  const completedPrevious = allTasks.filter((t) => {
    if (t.status !== 'COMPLETED') return false;
    const d = new Date(t.updatedAt);
    return d >= prevStart && d < currentStart;
  }).length;

  const calcPct = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return Math.round(((curr - prev) / prev) * 100);
  };

  return {
    windowLabel: range === 'all' ? '30d' : range,
    completedCurrent,
    completedPrevious,
    completedDeltaPct: calcPct(completedCurrent, completedPrevious),
    createdCurrent,
    createdPrevious,
    createdDeltaPct: calcPct(createdCurrent, createdPrevious),
  };
}

export function computeVelocitySeries(tasks: TaskDto[], range: DateRangePreset) {
  const bucketCount = range === '7d' ? 7 : range === '30d' ? 10 : 12;
  const stepDays = range === '7d' ? 1 : range === '30d' ? 3 : 7;
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  return Array.from({ length: bucketCount }, (_, i) => {
    const end = new Date(now);
    end.setDate(now.getDate() - (bucketCount - 1 - i) * stepDays);
    const start = new Date(end);
    start.setDate(end.getDate() - stepDays);
    start.setHours(0, 0, 0, 0);

    const created = tasks.filter((t) => {
      const d = new Date(t.createdAt);
      return d >= start && d <= end;
    }).length;

    const completed = tasks.filter((t) => {
      if (t.status !== 'COMPLETED') return false;
      const d = new Date(t.updatedAt);
      return d >= start && d <= end;
    }).length;

    const label =
      stepDays === 1
        ? end.toLocaleDateString(undefined, { weekday: 'short' })
        : end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    return { label, created, completed };
  });
}

export function computeThresholdAlerts(
  tasks: TaskDto[],
  projects: ProjectDto[],
): DashboardAlert[] {
  const alerts: DashboardAlert[] = [];
  const now = new Date();

  const overdueCount = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'COMPLETED',
  ).length;
  const urgentOpenCount = tasks.filter(
    (t) => t.priority === 'URGENT' && t.status !== 'COMPLETED',
  ).length;
  const stagnantProjects = projects.filter(
    (p) => p.status === 'ACTIVE' && p.priority === 'URGENT' && p.progress < 30,
  ).length;

  if (overdueCount > 0) {
    alerts.push({
      id: 'overdue-threshold',
      severity: 'critical',
      title: `${overdueCount} Overdue Task${overdueCount > 1 ? 's' : ''} Exceeded Deadline`,
      description: 'Review or reassign overdue sprint deliverables to stay on schedule.',
      filterPatch: { status: 'TODO' },
    });
  }

  if (urgentOpenCount > 0) {
    alerts.push({
      id: 'urgent-blockers',
      severity: 'warning',
      title: `${urgentOpenCount} Urgent Priority Task${urgentOpenCount > 1 ? 's' : ''} Open`,
      description: 'Click to isolate urgent items across active workspace projects.',
      filterPatch: { priority: 'URGENT' },
    });
  }

  if (stagnantProjects > 0) {
    alerts.push({
      id: 'stagnant-projects',
      severity: 'info',
      title: `${stagnantProjects} High-Risk Project${stagnantProjects > 1 ? 's' : ''} Below 30% Progress`,
      description: 'Urgent initiatives may require milestone reallocation.',
      filterPatch: { priority: 'URGENT' },
    });
  }

  return alerts;
}

export function exportFilteredTasksCsv(tasks: TaskDto[], workspaceSlug = 'workspace') {
  const headers = ['ID', 'Title', 'Status', 'Priority', 'Due Date', 'Created At', 'Assignees'];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;

  const rows = tasks.map((t) =>
    [
      t.id,
      t.title,
      t.status,
      t.priority,
      t.dueDate ? new Date(t.dueDate).toISOString() : '',
      new Date(t.createdAt).toISOString(),
      (t.assignees || [])
        .map((a) => a.user?.profile?.fullName || a.user?.email || '')
        .filter(Boolean)
        .join('; '),
    ]
      .map(escape)
      .join(','),
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `nexora-${workspaceSlug}-filtered-tasks.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

import {
  ActivityLogDto,
  AnalyticsSummaryDto,
  AutomationRuleDto,
  DocumentDto,
  ProjectDto,
  TaskDto,
} from '@nexora/shared';

export type DateRangePreset = '7d' | '30d' | '90d' | 'all';

export interface DashboardFilterState {
  search: string;
  dateRange: DateRangePreset;
  status: string; // 'ALL' | TaskStatus
  priority: string; // 'ALL' | Priority
  projectId: string; // 'ALL' | uuid
}

export const DEFAULT_DASHBOARD_FILTERS: DashboardFilterState = {
  search: '',
  dateRange: '30d',
  status: 'ALL',
  priority: 'ALL',
  projectId: 'ALL',
};

export interface SavedDashboardView {
  id: string;
  name: string;
  filters: DashboardFilterState;
  createdAt: string;
}

export interface DashboardDataset {
  summary: AnalyticsSummaryDto | null;
  projects: ProjectDto[];
  tasks: TaskDto[];
  activities: ActivityLogDto[];
  automationRules: AutomationRuleDto[];
  documents: DocumentDto[];
  partialErrors: string[];
  fetchedAt: string;
}

export interface DashboardAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  filterPatch?: Partial<DashboardFilterState>;
}

export interface PeriodDeltaMetrics {
  windowLabel: string;
  completedCurrent: number;
  completedPrevious: number;
  completedDeltaPct: number;
  createdCurrent: number;
  createdPrevious: number;
  createdDeltaPct: number;
}

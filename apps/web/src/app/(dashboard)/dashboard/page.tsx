'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { TaskDto } from '@nexora/shared';
import {
  FolderKanban,
  Plus,
  ArrowRight,
  Sparkles,
  KanbanSquare,
  CheckSquare,
  Activity,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DashboardDataset,
  DashboardFilterState,
  DEFAULT_DASHBOARD_FILTERS,
  SavedDashboardView,
} from '@/features/dashboard/types';
import {
  computePeriodComparison,
  computeThresholdAlerts,
  exportFilteredTasksCsv,
  fetchDashboardDataset,
  filterActivities,
  filterProjects,
  filterTasks,
} from '@/features/dashboard/dashboard-adapter';
import { DashboardFilterBar } from '@/features/dashboard/components/dashboard-filter-bar';
import { KpiGrid } from '@/features/dashboard/components/kpi-grid';
import { DashboardCharts } from '@/features/dashboard/components/dashboard-charts';
import { TaskDrilldownDrawer } from '@/features/dashboard/components/task-drilldown-drawer';
import { QuickTaskModal } from '@/features/dashboard/components/quick-task-modal';

export default function DashboardPage() {
  const { user, currentWorkspace } = useAuth();
  const [dataset, setDataset] = useState<DashboardDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [filters, setFilters] = useState<DashboardFilterState>(DEFAULT_DASHBOARD_FILTERS);
  const [savedViews, setSavedViews] = useState<SavedDashboardView[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskDto | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  // Load workspace-scoped saved views from localStorage
  useEffect(() => {
    if (!currentWorkspace?.id || typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(`nexora_dashboard_views_${currentWorkspace.id}`);
      setSavedViews(raw ? JSON.parse(raw) : []);
    } catch {
      setSavedViews([]);
    }
  }, [currentWorkspace?.id]);

  const persistSavedViews = (next: SavedDashboardView[]) => {
    setSavedViews(next);
    if (currentWorkspace?.id && typeof window !== 'undefined') {
      localStorage.setItem(
        `nexora_dashboard_views_${currentWorkspace.id}`,
        JSON.stringify(next),
      );
    }
  };

  const loadData = useCallback(
    async (silent = false) => {
      if (!currentWorkspace?.id) {
        setIsLoading(false);
        return;
      }

      if (!silent && !dataset) setIsLoading(true);
      else setIsRefreshing(true);

      setErrorMessage(null);
      try {
        const res = await fetchDashboardDataset(currentWorkspace.id);
        setDataset(res);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Unable to load workspace telemetry.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [currentWorkspace?.id],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Optional 30s live polling
  useEffect(() => {
    if (!autoRefresh || !currentWorkspace?.id) return;
    const id = setInterval(() => loadData(true), 30000);
    return () => clearInterval(id);
  }, [autoRefresh, currentWorkspace?.id, loadData]);

  const allProjects = dataset?.projects || [];
  const allTasks = dataset?.tasks || [];
  const allActivities = dataset?.activities || [];

  const filteredTasks = useMemo(
    () => filterTasks(allTasks, filters),
    [allTasks, filters],
  );
  const filteredProjects = useMemo(
    () => filterProjects(allProjects, filters),
    [allProjects, filters],
  );
  const filteredActivities = useMemo(
    () => filterActivities(allActivities, filters),
    [allActivities, filters],
  );
  const periodDelta = useMemo(
    () => computePeriodComparison(allTasks, filters.dateRange),
    [allTasks, filters.dateRange],
  );
  const alerts = useMemo(
    () => computeThresholdAlerts(allTasks, allProjects),
    [allTasks, allProjects],
  );

  const activeProjectsCount = useMemo(
    () => filteredProjects.filter((p) => p.status === 'ACTIVE').length,
    [filteredProjects],
  );
  const completedCount = useMemo(
    () => filteredTasks.filter((t) => t.status === 'COMPLETED').length,
    [filteredTasks],
  );
  const inProgressCount = useMemo(
    () =>
      filteredTasks.filter((t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW')
        .length,
    [filteredTasks],
  );
  const urgentCount = useMemo(
    () =>
      filteredTasks.filter(
        (t) =>
          (t.priority === 'URGENT' || (t.dueDate && new Date(t.dueDate) < new Date())) &&
          t.status !== 'COMPLETED',
      ).length,
    [filteredTasks],
  );
  const completionRate = useMemo(
    () =>
      filteredTasks.length > 0
        ? Math.round((completedCount / filteredTasks.length) * 100)
        : 0,
    [filteredTasks.length, completedCount],
  );

  const activeAutomationRules =
    dataset?.summary?.activeAutomationRules ??
    (dataset?.automationRules || []).filter((r) => r.isActive).length;
  const totalAutomationExecutions =
    dataset?.summary?.totalAutomationExecutions ??
    (dataset?.automationRules || []).reduce((acc, r) => acc + (r.executionCount || 0), 0);
  const totalDocuments = dataset?.summary?.totalDocuments ?? (dataset?.documents || []).length;
  const totalStorageBytes =
    dataset?.summary?.totalStorageBytes ??
    (dataset?.documents || []).reduce((acc, d) => acc + (d.size || 0), 0);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleSaveView = (name: string) => {
    const nextView: SavedDashboardView = {
      id: `${Date.now()}`,
      name,
      filters,
      createdAt: new Date().toISOString(),
    };
    persistSavedViews([...savedViews, nextView]);
  };

  const handleDeleteView = (id: string) => {
    persistSavedViews(savedViews.filter((v) => v.id !== id));
  };

  const handleTaskCreated = (created: TaskDto) => {
    setDataset((prev) =>
      prev ? { ...prev, tasks: [created, ...prev.tasks] } : prev,
    );
  };

  const handleTaskUpdated = (updated: TaskDto) => {
    setDataset((prev) =>
      prev
        ? {
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === updated.id ? updated : t)),
          }
        : prev,
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting Banner */}
      <div className="doppelrand-shell">
        <div className="doppelrand-core p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Workspace Mission Control</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-slate-400 font-mono text-[11px]">
                  {currentWorkspace?.name || 'Workspace'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {getGreeting()},{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                  {user?.profile?.fullName?.split(' ')[0] ||
                    user?.email?.split('@')[0] ||
                    'Team'}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                Filtered sprint velocity is running at{' '}
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  {completionRate}% completion
                </span>{' '}
                across {filteredTasks.length} matching tasks in {filteredProjects.length} projects.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(true)}
                disabled={allProjects.length === 0}
                className="group relative inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 pl-3.5 pr-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                <span>Quick Task</span>
                <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-lg bg-white/20 text-white transition-transform group-hover:rotate-90">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </button>

              <Link href="/kanban">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl shadow-sm text-xs font-semibold"
                >
                  <KanbanSquare className="mr-1.5 h-3.5 w-3.5 text-indigo-500" /> Open Kanban
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Error & Retry Banner */}
      {errorMessage && (
        <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 flex items-center justify-between gap-4 text-xs text-red-700 dark:text-red-300">
          <div className="flex items-center space-x-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="font-medium">{errorMessage}</span>
          </div>
          <Button size="sm" variant="outline" onClick={() => loadData()} className="h-7 text-xs">
            <RefreshCw className="h-3 w-3 mr-1" /> Retry
          </Button>
        </div>
      )}

      {/* Threshold Alerts Strip */}
      {!isLoading && alerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {alerts.map((alert) => (
            <button
              key={alert.id}
              type="button"
              onClick={() =>
                alert.filterPatch &&
                setFilters({ ...DEFAULT_DASHBOARD_FILTERS, ...alert.filterPatch })
              }
              className={cn(
                'p-3 rounded-xl border text-left transition-all hover:scale-[1.01]',
                alert.severity === 'critical'
                  ? 'border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/25 text-red-700 dark:text-red-300'
                  : alert.severity === 'warning'
                    ? 'border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/25 text-amber-700 dark:text-amber-300'
                    : 'border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/70 dark:bg-indigo-950/25 text-indigo-700 dark:text-indigo-300',
              )}
            >
              <div className="flex items-center space-x-1.5 text-xs font-bold">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{alert.title}</span>
              </div>
              <p className="text-[11px] opacity-80 mt-1 line-clamp-1">{alert.description}</p>
            </button>
          ))}
        </div>
      )}

      {/* Multi-Facet Filter Bar & Saved Views */}
      <DashboardFilterBar
        filters={filters}
        onChange={setFilters}
        projects={allProjects}
        savedViews={savedViews}
        onSaveView={handleSaveView}
        onDeleteView={handleDeleteView}
        onRefresh={() => loadData(true)}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        onExportFilteredCsv={() =>
          exportFilteredTasksCsv(filteredTasks, currentWorkspace?.slug || 'workspace')
        }
        filteredCount={filteredTasks.length}
      />

      {/* Metric Velocity Cards + Automation/Storage Telemetry */}
      <KpiGrid
        isLoading={isLoading}
        activeProjects={activeProjectsCount}
        totalProjects={filteredProjects.length}
        completedCount={completedCount}
        completionRate={completionRate}
        inProgressCount={inProgressCount}
        urgentCount={urgentCount}
        periodDelta={periodDelta}
        activeAutomationRules={activeAutomationRules}
        totalAutomationExecutions={totalAutomationExecutions}
        totalDocuments={totalDocuments}
        totalStorageBytes={totalStorageBytes}
        onQuickFilterUrgent={() =>
          setFilters({
            ...filters,
            priority: filters.priority === 'URGENT' ? 'ALL' : 'URGENT',
          })
        }
      />

      {/* Interactive Recharts Velocity & Stage Distribution */}
      {!isLoading && (
        <DashboardCharts
          tasks={filteredTasks}
          dateRange={filters.dateRange}
          activeStatusFilter={filters.status}
          onSelectStatusFilter={(status) => setFilters({ ...filters, status })}
        />
      )}

      {/* Active Projects & Clickable Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Projects Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FolderKanban className="h-4 w-4 text-indigo-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Active Projects ({filteredProjects.length})
              </h2>
            </div>
            <Link
              href="/projects"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
            >
              View all projects <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="doppelrand-shell">
                  <div className="doppelrand-core p-5 h-20 animate-pulse bg-slate-100/40 dark:bg-slate-900/40" />
                </div>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="doppelrand-shell">
              <div className="doppelrand-core p-8 text-center border-dashed">
                <FolderKanban className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  No matching projects found
                </p>
                <p className="text-xs text-slate-500 mb-4">
                  Adjust active filters or create a new team project.
                </p>
                <Link href="/projects">
                  <Button size="sm" variant="gradient">
                    Create Project
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProjects.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="doppelrand-shell group hover:scale-[1.005] transition-spring"
                >
                  <div className="doppelrand-core p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1 truncate">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 dark:text-white text-sm truncate">
                          {p.name}
                        </span>
                        <Badge
                          variant={p.status === 'ACTIVE' ? 'success' : 'secondary'}
                          className="text-[10px]"
                        >
                          {p.status}
                        </Badge>
                        <Badge
                          variant={
                            p.priority === 'HIGH' || p.priority === 'URGENT'
                              ? 'destructive'
                              : 'default'
                          }
                          className="text-[10px]"
                        >
                          {p.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {p.description || 'No description provided'}
                      </p>
                    </div>

                    <div className="flex items-center space-x-6 sm:shrink-0">
                      <div className="w-28 text-right">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {p.progress}% Complete
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                      </div>

                      <Link href={`/projects/${p.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clickable Actionable Tasks Column (Opens Drilldown Drawer) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckSquare className="h-4 w-4 text-violet-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Tasks ({filteredTasks.length})
              </h2>
            </div>
            <Link
              href="/kanban"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
            >
              Kanban <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="doppelrand-shell">
            <div className="doppelrand-core p-4 space-y-2.5">
              {filteredTasks.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No tasks match the current filter criteria
                </p>
              ) : (
                filteredTasks.slice(0, 6).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTask(t)}
                    className="w-full text-left p-3 rounded-xl border border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-slate-950/40 hover:bg-indigo-50/40 dark:hover:bg-slate-800/60 hover:border-indigo-500/30 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                        {t.title}
                      </span>
                      <Badge
                        variant={t.status === 'COMPLETED' ? 'success' : 'default'}
                        className="text-[10px] shrink-0"
                      >
                        {t.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                      <span className={t.priority === 'URGENT' ? 'text-red-500 font-bold' : ''}>
                        {t.priority}
                      </span>
                      <span>
                        {t.subtasks?.length
                          ? `${t.subtasks.filter((s) => s.isCompleted).length}/${t.subtasks.length} subtasks`
                          : 'Click to inspect'}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Live Telemetry & Activity Stream */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Workspace Live Activity & Telemetry
            </h2>
          </div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Live Audit Feed</span>
          </div>
        </div>

        <div className="doppelrand-shell">
          <div className="doppelrand-core p-4">
            {filteredActivities.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 italic">
                No workspace events match the selected time window.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {filteredActivities.slice(0, 8).map((act) => (
                  <div
                    key={act.id}
                    className="py-3 flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <Avatar
                        name={act.user?.profile?.fullName || act.user?.email || 'User'}
                        size="sm"
                        className="h-7 w-7 text-[10px]"
                      />
                      <div className="truncate">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {act.user?.profile?.fullName || act.user?.email}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-200/60 dark:border-indigo-800/60">
                            {act.action}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {act.task?.title
                            ? `Task: ${act.task.title}`
                            : act.project?.name
                              ? `Project: ${act.project.name}`
                              : 'Workspace update'}
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400 shrink-0 font-mono">
                      {new Date(act.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Drilldown Slide-Over Drawer */}
      <TaskDrilldownDrawer
        task={selectedTask}
        workspaceId={currentWorkspace?.id}
        onClose={() => setSelectedTask(null)}
        onTaskUpdated={handleTaskUpdated}
      />

      {/* Decoupled Quick Task Modal */}
      <QuickTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        workspaceId={currentWorkspace?.id}
        projects={allProjects}
        defaultProjectId={filters.projectId}
        onTaskCreated={handleTaskCreated}
      />
    </div>
  );
}

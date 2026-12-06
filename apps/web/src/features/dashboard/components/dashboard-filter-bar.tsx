'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProjectDto } from '@nexora/shared';
import {
  Search,
  RefreshCw,
  Download,
  Bookmark,
  BookmarkPlus,
  X,
  RotateCcw,
  Radio,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DashboardFilterState,
  DateRangePreset,
  DEFAULT_DASHBOARD_FILTERS,
  SavedDashboardView,
} from '../types';

interface DashboardFilterBarProps {
  filters: DashboardFilterState;
  onChange: (next: DashboardFilterState) => void;
  projects: ProjectDto[];
  savedViews: SavedDashboardView[];
  onSaveView: (name: string) => void;
  onDeleteView: (id: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  onExportFilteredCsv: () => void;
  filteredCount: number;
}

const DATE_PRESETS: { key: DateRangePreset; label: string }[] = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: 'all', label: 'All' },
];

export function DashboardFilterBar({
  filters,
  onChange,
  projects,
  savedViews,
  onSaveView,
  onDeleteView,
  onRefresh,
  isRefreshing,
  autoRefresh,
  onToggleAutoRefresh,
  onExportFilteredCsv,
  filteredCount,
}: DashboardFilterBarProps) {
  const [isSavingView, setIsSavingView] = useState(false);
  const [viewName, setViewName] = useState('');

  const hasActiveFilters =
    filters.search !== '' ||
    filters.dateRange !== DEFAULT_DASHBOARD_FILTERS.dateRange ||
    filters.status !== 'ALL' ||
    filters.priority !== 'ALL' ||
    filters.projectId !== 'ALL';

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewName.trim()) return;
    onSaveView(viewName.trim());
    setViewName('');
    setIsSavingView(false);
  };

  return (
    <div className="doppelrand-shell">
      <div className="doppelrand-core p-4 space-y-3">
        {/* Top Row: Search, Facet Selects, Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Filter tasks, projects, assignees, or telemetry..."
              className="pl-8 pr-8 h-9 text-xs bg-slate-50/70 dark:bg-slate-950/60"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, search: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Date Range + Multi-Facet Selects */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Date Window Switcher */}
            <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100/70 dark:bg-slate-950/70 p-0.5">
              {DATE_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => onChange({ ...filters, dateRange: preset.key })}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all',
                    filters.dateRange === preset.key
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200',
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Project Select */}
            <select
              value={filters.projectId}
              onChange={(e) => onChange({ ...filters, projectId: e.target.value })}
              aria-label="Filter by project"
              className="h-9 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* Status Select */}
            <select
              value={filters.status}
              onChange={(e) => onChange({ ...filters, status: e.target.value })}
              aria-label="Filter by status"
              className="h-9 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="BACKLOG">Backlog</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Completed</option>
            </select>

            {/* Priority Select */}
            <select
              value={filters.priority}
              onChange={(e) => onChange({ ...filters, priority: e.target.value })}
              aria-label="Filter by priority"
              className="h-9 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Priorities</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Right Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleAutoRefresh}
              className={cn(
                'inline-flex items-center space-x-1.5 h-9 px-3 rounded-xl border text-[11px] font-semibold transition-all',
                autoRefresh
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-950 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200',
              )}
              title="Toggle 30-second live polling"
            >
              <Radio className={cn('h-3.5 w-3.5', autoRefresh && 'animate-pulse')} />
              <span>{autoRefresh ? 'Live 30s' : 'Manual'}</span>
            </button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="h-9 rounded-xl text-xs"
              title="Refresh workspace data"
            >
              <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', isRefreshing && 'animate-spin')} />
              Refresh
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onExportFilteredCsv}
              className="h-9 rounded-xl text-xs"
              title={`Export ${filteredCount} filtered tasks to CSV`}
            >
              <Download className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
              Export ({filteredCount})
            </Button>
          </div>
        </div>

        {/* Bottom Row: Saved Views & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center">
              <Bookmark className="h-3 w-3 mr-1" /> Views:
            </span>

            {/* Built-in Quick Views */}
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_DASHBOARD_FILTERS, priority: 'URGENT' })}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors',
                filters.priority === 'URGENT' && filters.status === 'ALL'
                  ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
                  : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              Urgent Blockers
            </button>

            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_DASHBOARD_FILTERS, status: 'IN_PROGRESS' })}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors',
                filters.status === 'IN_PROGRESS'
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                  : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              Active Sprint
            </button>

            {/* User Saved Views */}
            {savedViews.map((view) => (
              <div
                key={view.id}
                className="inline-flex items-center rounded-lg border border-indigo-200/70 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => onChange(view.filters)}
                  className="px-2 py-1 font-medium hover:underline"
                >
                  {view.name}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteView(view.id)}
                  className="pr-1.5 text-indigo-400 hover:text-red-500"
                  aria-label={`Delete saved view ${view.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {/* Inline Save View Creator */}
            {isSavingView ? (
              <form onSubmit={handleSaveSubmit} className="inline-flex items-center gap-1 ml-1">
                <Input
                  value={viewName}
                  onChange={(e) => setViewName(e.target.value)}
                  placeholder="View name..."
                  className="h-7 w-32 text-[11px] px-2"
                  autoFocus
                />
                <Button type="submit" size="sm" variant="gradient" className="h-7 px-2 text-[11px]">
                  Save
                </Button>
                <button
                  type="button"
                  onClick={() => setIsSavingView(false)}
                  className="text-slate-400 hover:text-slate-600 px-1"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsSavingView(true)}
                className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
              >
                <BookmarkPlus className="h-3 w-3" />
                <span>Save View</span>
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_DASHBOARD_FILTERS)}
              className="inline-flex items-center space-x-1 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

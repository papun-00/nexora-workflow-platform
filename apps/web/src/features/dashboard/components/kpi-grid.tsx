'use client';

import React from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Zap,
  Files,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PeriodDeltaMetrics } from '../types';
import { formatBytes } from '../dashboard-adapter';

interface KpiGridProps {
  isLoading: boolean;
  activeProjects: number;
  totalProjects: number;
  completedCount: number;
  completionRate: number;
  inProgressCount: number;
  urgentCount: number;
  periodDelta: PeriodDeltaMetrics;
  activeAutomationRules: number;
  totalAutomationExecutions: number;
  totalDocuments: number;
  totalStorageBytes: number;
  onQuickFilterUrgent: () => void;
}

function DeltaPill({ pct, label }: { pct: number; label: string }) {
  const positive = pct >= 0;
  return (
    <span
      className={cn(
        'inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded-md border',
        positive
          ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
          : 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      )}
    >
      {positive ? (
        <TrendingUp className="h-2.5 w-2.5 mr-1" />
      ) : (
        <TrendingDown className="h-2.5 w-2.5 mr-1" />
      )}
      {positive ? `+${pct}%` : `${pct}%`} {label}
    </span>
  );
}

export function KpiGrid({
  isLoading,
  activeProjects,
  totalProjects,
  completedCount,
  completionRate,
  inProgressCount,
  urgentCount,
  periodDelta,
  activeAutomationRules,
  totalAutomationExecutions,
  totalDocuments,
  totalStorageBytes,
  onQuickFilterUrgent,
}: KpiGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="doppelrand-shell">
            <div className="doppelrand-core p-5 space-y-3 animate-pulse">
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-8 w-16 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-32 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Primary 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Projects */}
        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Active Projects
              </span>
              <div className="h-8 w-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <FolderKanban className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeProjects}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{totalProjects} matching scope</span>
              <DeltaPill
                pct={periodDelta.createdDeltaPct}
                label={`vs prev ${periodDelta.windowLabel}`}
              />
            </div>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Completed Tasks
              </span>
              <div className="h-8 w-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
              {completedCount}
            </div>
            <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <span>{completionRate}% completion</span>
              <DeltaPill
                pct={periodDelta.completedDeltaPct}
                label={`vs prev ${periodDelta.windowLabel}`}
              />
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                In Development
              </span>
              <div className="h-8 w-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/60 dark:border-purple-800/60 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 tracking-tight">
              {inProgressCount}
            </div>
            <div className="text-xs text-slate-500">
              <span>Active progress & code review</span>
            </div>
          </div>
        </div>

        {/* Urgent / Overdue */}
        <button
          type="button"
          onClick={onQuickFilterUrgent}
          className="doppelrand-shell group hover:scale-[1.01] transition-spring text-left w-full"
          title="Click to isolate urgent/overdue tasks"
        >
          <div className="doppelrand-core p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Urgent / Blockers
              </span>
              <div className="h-8 w-8 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200/60 dark:border-red-800/60 flex items-center justify-center text-red-600 dark:text-red-400">
                <AlertCircle className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 tracking-tight">
              {urgentCount}
            </div>
            <div className="text-xs text-red-500 font-medium">
              <span>{urgentCount > 0 ? 'Click to filter blockers' : 'Zero blockers in queue'}</span>
            </div>
          </div>
        </button>
      </div>

      {/* Compact Secondary Telemetry Strip (Automations & Document Storage) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-white/70 dark:bg-slate-900/50 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300">
            <Zap className="h-3.5 w-3.5 text-violet-500" />
            <span className="font-semibold">Automation Pipelines</span>
          </div>
          <div className="flex items-center space-x-3 font-mono text-[11px]">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {activeAutomationRules} Active Rules
            </span>
            <span className="text-slate-400">{totalAutomationExecutions} Executions</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-white/70 dark:bg-slate-900/50 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300">
            <Files className="h-3.5 w-3.5 text-indigo-500" />
            <span className="font-semibold">Document Vault</span>
          </div>
          <div className="flex items-center space-x-3 font-mono text-[11px]">
            <span className="text-slate-700 dark:text-slate-200 font-semibold">
              {totalDocuments} Files
            </span>
            <span className="text-slate-400">{formatBytes(totalStorageBytes)} Used</span>
          </div>
        </div>
      </div>
    </div>
  );
}

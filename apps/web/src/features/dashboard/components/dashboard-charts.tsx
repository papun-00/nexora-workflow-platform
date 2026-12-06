'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { TaskDto } from '@nexora/shared';
import { BarChart3, TrendingUp } from 'lucide-react';
import { DateRangePreset } from '../types';
import { computeVelocitySeries } from '../dashboard-adapter';

interface DashboardChartsProps {
  tasks: TaskDto[];
  dateRange: DateRangePreset;
  activeStatusFilter: string;
  onSelectStatusFilter: (statusKey: string) => void;
}

const STATUS_META: { key: string; label: string; color: string }[] = [
  { key: 'BACKLOG', label: 'Backlog', color: '#64748B' },
  { key: 'TODO', label: 'To Do', color: '#3B82F6' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#8B5CF6' },
  { key: 'IN_REVIEW', label: 'In Review', color: '#F59E0B' },
  { key: 'COMPLETED', label: 'Completed', color: '#10B981' },
];

export function DashboardCharts({
  tasks,
  dateRange,
  activeStatusFilter,
  onSelectStatusFilter,
}: DashboardChartsProps) {
  const velocityData = React.useMemo(
    () => computeVelocitySeries(tasks, dateRange),
    [tasks, dateRange],
  );

  const statusData = React.useMemo(
    () =>
      STATUS_META.map((item) => ({
        ...item,
        count: tasks.filter((t) => t.status === item.key).length,
      })),
    [tasks],
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Task Velocity & Completion Trend */}
      <div className="lg:col-span-2 doppelrand-shell">
        <div className="doppelrand-core p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-indigo-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Sprint Velocity & Throughput ({dateRange === 'all' ? 'All Time' : dateRange.toUpperCase()})
              </h3>
            </div>
            <div className="flex items-center space-x-3 text-[11px] text-slate-500">
              <span className="flex items-center">
                <span className="h-2 w-2 rounded-full bg-indigo-500 mr-1.5" /> Created
              </span>
              <span className="flex items-center">
                <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5" /> Completed
              </span>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={velocityData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashCreatedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dashCompletedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '0.75rem',
                    fontSize: '11px',
                    color: '#F8FAFC',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#dashCreatedGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#dashCompletedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Clickable Pipeline Distribution */}
      <div className="doppelrand-shell">
        <div className="doppelrand-core p-5 space-y-4 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-violet-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Pipeline Stages
              </h3>
            </div>
            <span className="text-[10px] text-slate-400">Click bar to filter</span>
          </div>

          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 9, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '0.75rem',
                    fontSize: '11px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Tasks"
                  radius={[6, 6, 0, 0]}
                  onClick={(entry: any) => {
                    if (entry?.key) {
                      onSelectStatusFilter(activeStatusFilter === entry.key ? 'ALL' : entry.key);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={entry.color}
                      fillOpacity={
                        activeStatusFilter === 'ALL' || activeStatusFilter === entry.key ? 0.9 : 0.3
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {statusData.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onSelectStatusFilter(activeStatusFilter === s.key ? 'ALL' : s.key)}
                className="inline-flex items-center space-x-1 text-[10px] font-medium px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] hover:border-indigo-500/40 text-slate-600 dark:text-slate-300"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                <span>
                  {s.label}: {s.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

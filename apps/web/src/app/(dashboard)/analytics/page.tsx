'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { BarChart3, Download, TrendingUp, Users, CheckCircle2, Clock, Sparkles } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  Backlog: '#64748B',
  'To Do': '#3B82F6',
  'In Progress': '#8B5CF6',
  'In Review': '#F59E0B',
  Completed: '#10B981',
};

const PRIORITY_COLORS: Record<string, string> = {
  Low: '#10B981',
  Medium: '#3B82F6',
  High: '#F59E0B',
  Urgent: '#EF4444',
};

export default function AnalyticsPage() {
  const { currentWorkspace } = useAuth();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!currentWorkspace?.id) return;

    const loadAnalytics = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/workspaces/${currentWorkspace.id}/analytics/summary`);
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [currentWorkspace]);

  const handleExportCsv = async () => {
    if (!currentWorkspace) return;
    try {
      await api.download(
        `/workspaces/${currentWorkspace.id}/analytics/export-csv`,
        `nexora-report-${currentWorkspace.slug || currentWorkspace.id}.csv`,
      );
    } catch (err: any) {
      alert(err?.message || 'Failed to export CSV');
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 text-center text-xs text-slate-500">
        <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Computing analytics from live database records...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Telemetry & Reporting</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> Productivity Analytics & Reports
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time calculations aggregated dynamically from PostgreSQL database rows in {currentWorkspace?.name}.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleExportCsv} className="shadow-sm rounded-xl text-xs font-semibold">
          <Download className="mr-1.5 h-3.5 w-3.5 text-indigo-500" /> Export CSV Report
        </Button>
      </div>

      {/* Top Velocity Stats in Doppelrand Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Completion Velocity</span>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{data?.completionRate ?? 0}%</div>
            <span className="text-[11px] text-slate-400 block">{data?.completedTasks} of {data?.totalTasks} tasks resolved</span>
          </div>
        </div>

        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Projects</span>
            <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">{data?.activeProjects ?? 0}</div>
            <span className="text-[11px] text-slate-400 block">{data?.totalProjects} total in workspace</span>
          </div>
        </div>

        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tasks Pending</span>
            <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{data?.pendingTasks ?? 0}</div>
            <span className="text-[11px] text-slate-400 block">In backlog or active sprint</span>
          </div>
        </div>

        <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
          <div className="doppelrand-core p-4 space-y-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Overdue Alerts</span>
            <div className="text-2xl font-extrabold text-red-600 dark:text-red-400">{data?.overdueTasks ?? 0}</div>
            <span className="text-[11px] text-slate-400 block">Past designated due date</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="doppelrand-shell">
          <div className="doppelrand-core p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Tasks Distribution by Status</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.statusDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="status" fontSize={11} stroke="#888" tickLine={false} />
                  <YAxis fontSize={11} stroke="#888" tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {data?.statusDistribution?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || '#4F46E5'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="doppelrand-shell">
          <div className="doppelrand-core p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Tasks by Priority Level</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.priorityDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="priority" fontSize={11} stroke="#888" tickLine={false} />
                  <YAxis fontSize={11} stroke="#888" tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {data?.priorityDistribution?.map((entry: any, index: number) => (
                      <Cell key={`cell-p-${index}`} fill={PRIORITY_COLORS[entry.priority] || '#3B82F6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Weekly Productivity Velocity */}
        <div className="doppelrand-shell">
          <div className="doppelrand-core p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-indigo-500" />
              Weekly Task Velocity (Created vs. Completed)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.weeklyActivity || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="day" fontSize={11} stroke="#888" tickLine={false} />
                  <YAxis fontSize={11} stroke="#888" tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="created" stroke="#8B5CF6" strokeWidth={2.5} name="Tasks Created" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2.5} name="Tasks Completed" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Team Member Workload */}
        <div className="doppelrand-shell">
          <div className="doppelrand-core p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
              <Users className="h-4 w-4 mr-2 text-indigo-500" />
              Team Member Workload
            </h3>
            <div className="h-64 overflow-y-auto pr-1">
              <div className="space-y-4">
                {!data?.teamWorkload || data?.teamWorkload.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">
                    No member assignments recorded yet.
                  </div>
                ) : (
                  data?.teamWorkload?.map((m: any) => (
                    <div key={m.memberId} className="space-y-1.5 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-slate-800 dark:text-slate-200">{m.memberName}</span>
                        <span className="text-slate-500 font-mono text-[11px]">{m.completedTasks} done / {m.assignedTasks} assigned</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition-all"
                          style={{
                            width: `${m.assignedTasks > 0 ? (m.completedTasks / m.assignedTasks) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

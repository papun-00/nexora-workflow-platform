'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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
import { BarChart3, Download, TrendingUp, Users, CheckCircle2, Clock } from 'lucide-react';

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
      window.open(
        `http://localhost:4000/api/v1/workspaces/${currentWorkspace.id}/analytics/export-csv`,
        '_blank',
      );
    } catch (err) {
      alert('Failed to export CSV');
    }
  };

  if (isLoading) {
    return <div className="py-12 text-center text-sm text-slate-500">Computing analytics from database records...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
            <BarChart3 className="mr-2 h-6 w-6 text-indigo-600" /> Productivity Analytics & Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time calculations aggregated dynamically from PostgreSQL database records.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleExportCsv}>
          <Download className="mr-1.5 h-4 w-4" /> Export CSV Report
        </Button>
      </div>

      {/* Top Velocity Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completion Velocity</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{data?.completionRate ?? 0}%</div>
          <span className="text-xs text-slate-400 mt-1 block">{data?.completedTasks} of {data?.totalTasks} tasks resolved</span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Projects</span>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">{data?.activeProjects ?? 0}</div>
          <span className="text-xs text-slate-400 mt-1 block">{data?.totalProjects} total in workspace</span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tasks Pending</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{data?.pendingTasks ?? 0}</div>
          <span className="text-xs text-slate-400 mt-1 block">In backlog or active sprint</span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overdue Alerts</span>
          <div className="text-2xl font-extrabold text-red-600 mt-1">{data?.overdueTasks ?? 0}</div>
          <span className="text-xs text-slate-400 mt-1 block">Past designated due date</span>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold">Tasks Distribution by Status</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.statusDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="status" fontSize={11} stroke="#888" />
                <YAxis fontSize={11} stroke="#888" />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data?.statusDistribution?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.status] || '#4F46E5'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold">Tasks by Priority Level</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.priorityDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="priority" fontSize={11} stroke="#888" />
                <YAxis fontSize={11} stroke="#888" />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data?.priorityDistribution?.map((entry: any, index: number) => (
                    <Cell key={`cell-p-${index}`} fill={PRIORITY_COLORS[entry.priority] || '#3B82F6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Weekly Productivity Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-indigo-500" />
              Weekly Task Velocity (Created vs Completed)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.weeklyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" fontSize={11} stroke="#888" />
                <YAxis fontSize={11} stroke="#888" />
                <Tooltip />
                <Line type="monotone" dataKey="created" stroke="#8B5CF6" strokeWidth={2} name="Tasks Created" />
                <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} name="Tasks Completed" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Team Member Workload */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center">
              <Users className="h-4 w-4 mr-2 text-indigo-500" />
              Team Member Workload
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64 overflow-y-auto">
            <div className="space-y-4">
              {data?.teamWorkload?.map((m: any) => (
                <div key={m.memberId} className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-800 dark:text-slate-200">{m.memberName}</span>
                    <span className="text-slate-500">{m.completedTasks} done / {m.assignedTasks} assigned</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{
                        width: `${m.assignedTasks > 0 ? (m.completedTasks / m.assignedTasks) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

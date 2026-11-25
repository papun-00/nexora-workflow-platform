'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Calendar,
  Layers,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, currentWorkspace } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick Task Create Modal
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');

  useEffect(() => {
    if (!currentWorkspace?.id) return;

    const loadDashboardData = async () => {
      setIsLoading(true);
      try {
        const [summaryData, projectsList, tasksList] = await Promise.all([
          api.get(`/workspaces/${currentWorkspace.id}/analytics/summary`).catch(() => null),
          api.get(`/workspaces/${currentWorkspace.id}/projects`).catch(() => []),
          api.get(`/workspaces/${currentWorkspace.id}/tasks`).catch(() => []),
        ]);

        setMetrics(summaryData);
        setProjects(projectsList);
        setTasks(tasksList);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [currentWorkspace]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskProjectId || !currentWorkspace) return;

    try {
      const created = await api.post(`/workspaces/${currentWorkspace.id}/tasks`, {
        title: taskTitle.trim(),
        projectId: taskProjectId,
        priority: taskPriority,
      });

      setTasks([created, ...tasks]);
      setIsTaskModalOpen(false);
      setTaskTitle('');
    } catch (err: any) {
      alert(err.message || 'Failed to create task');
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-8">
      {/* Personalized Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Workspace Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {getGreeting()},{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {user?.profile?.fullName?.split(' ')[0] || user?.email?.split('@')[0] || 'Team'}
            </span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Here is your daily workflow velocity and mission status across {currentWorkspace?.name || 'your workspace'}.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="default"
            onClick={() => setIsTaskModalOpen(true)}
            disabled={projects.length === 0}
            className="shadow-sm"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Quick Task
          </Button>

          <Link href="/projects">
            <Button variant="outline">
              <FolderKanban className="mr-1.5 h-4 w-4" /> View Projects
            </Button>
          </Link>
        </div>
      </div>

      {/* METRICS STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Projects
            </CardTitle>
            <FolderKanban className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {metrics?.activeProjects ?? projects.filter((p) => p.status === 'ACTIVE').length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {metrics?.totalProjects ?? projects.length} total managed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Tasks
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {metrics?.completedTasks ?? tasks.filter((t) => t.status === 'COMPLETED').length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {metrics?.completionRate ?? 0}% overall completion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tasks In Progress
            </CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {tasks.filter((t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW').length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Under active development
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overdue / Urgent
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {metrics?.overdueTasks ?? tasks.filter((t) => t.priority === 'URGENT' && t.status !== 'COMPLETED').length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ACTIVE PROJECTS & UPCOMING TASKS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Projects Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
              <FolderKanban className="h-5 w-5 mr-2 text-indigo-500" />
              Active Projects
            </h2>
            <Link href="/projects" className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 flex items-center">
              View all <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-8 text-center bg-white dark:bg-slate-900/40">
              <FolderKanban className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No projects created yet</p>
              <p className="text-xs text-slate-500 mb-4">Start by creating your first team project.</p>
              <Link href="/projects">
                <Button size="sm" variant="gradient">Create Project</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-indigo-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-900 dark:text-white text-sm">{p.name}</span>
                      <Badge variant={p.status === 'ACTIVE' ? 'success' : 'secondary'} className="text-[10px]">
                        {p.status}
                      </Badge>
                      <Badge variant={p.priority === 'HIGH' || p.priority === 'URGENT' ? 'destructive' : 'default'} className="text-[10px]">
                        {p.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">{p.description || 'No description'}</p>
                  </div>

                  <div className="flex items-center space-x-6 sm:shrink-0">
                    <div className="w-28 text-right">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">{p.progress}% Complete</div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
                        <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${p.progress}%` }} />
                      </div>
                    </div>

                    <Link href={`/projects/${p.id}`}>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actionable Tasks Column */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-violet-500" />
              Recent Tasks
            </h2>
            <Link href="/kanban" className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 flex items-center">
              Kanban <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
            {tasks.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No tasks logged yet</p>
            ) : (
              tasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                      {t.title}
                    </span>
                    <Badge variant={t.status === 'COMPLETED' ? 'success' : 'default'} className="text-[10px]">
                      {t.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                    <span className={t.priority === 'URGENT' ? 'text-red-500 font-bold' : ''}>
                      {t.priority}
                    </span>
                    <span>{t.subtasks?.length ? `${t.subtasks.filter((s: any) => s.isCompleted).length}/${t.subtasks.length} subtasks` : '0 subtasks'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title="Create New Task"
        description="Add a task to a project in your active workspace."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Task Title
            </label>
            <Input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Implement refresh token rotation"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Project
            </label>
            <select
              value={taskProjectId}
              onChange={(e) => setTaskProjectId(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              required
            >
              <option value="">Select project...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Priority
            </label>
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit">
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

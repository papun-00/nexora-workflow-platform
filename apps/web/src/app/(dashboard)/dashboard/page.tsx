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
  KanbanSquare,
  BarChart3,
  Check,
  CheckSquare,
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
  const [isCreatingTask, setIsCreatingTask] = useState(false);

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

    setIsCreatingTask(true);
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
    } finally {
      setIsCreatingTask(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const completedCount = metrics?.completedTasks ?? tasks.filter((t) => t.status === 'COMPLETED').length;
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW').length;
  const urgentCount = metrics?.overdueTasks ?? tasks.filter((t) => t.priority === 'URGENT' && t.status !== 'COMPLETED').length;
  const completionRate = metrics?.completionRate ?? (tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Personalized Greeting Banner */}
      <div className="relative rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-slate-900/80 p-6 sm:p-8 card-bezel overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Workspace Mission Control</span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-slate-400 font-mono text-[11px]">{currentWorkspace?.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {getGreeting()},{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                {user?.profile?.fullName?.split(' ')[0] || user?.email?.split('@')[0] || 'Team'}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
              Real-time sprint velocity is running at <span className="font-bold text-indigo-600 dark:text-indigo-400">{completionRate}% completion</span> with {tasks.length} total tasks tracked across active projects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="gradient"
              onClick={() => setIsTaskModalOpen(true)}
              disabled={projects.length === 0}
              className="shadow-sm"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Quick Task
            </Button>

            <Link href="/kanban">
              <Button variant="outline" className="shadow-sm">
                <KanbanSquare className="mr-1.5 h-4 w-4 text-indigo-500" /> Open Kanban
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* METRIC VELOCITY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Projects */}
        <Card className="hover:border-indigo-500/40 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Projects
            </span>
            <div className="h-7 w-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <FolderKanban className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {metrics?.activeProjects ?? projects.filter((p) => p.status === 'ACTIVE').length}
            </div>
            <div className="flex items-center text-xs text-slate-500 mt-1">
              <span>{projects.length} total managed in workspace</span>
            </div>
          </CardContent>
        </Card>

        {/* Completed Tasks */}
        <Card className="hover:border-emerald-500/40 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Completed Tasks
            </span>
            <div className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
              {completedCount}
            </div>
            <div className="flex items-center text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>{completionRate}% overall sprint completion</span>
            </div>
          </CardContent>
        </Card>

        {/* In Progress */}
        <Card className="hover:border-purple-500/40 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              In Development
            </span>
            <div className="h-7 w-7 rounded-lg bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 tracking-tight">
              {inProgressCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              <span>Under active development & review</span>
            </div>
          </CardContent>
        </Card>

        {/* Overdue / Urgent */}
        <Card className="hover:border-red-500/40 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Urgent / Blockers
            </span>
            <div className="h-7 w-7 rounded-lg bg-red-50 dark:bg-red-950/60 flex items-center justify-center text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 tracking-tight">
              {urgentCount}
            </div>
            <div className="text-xs text-red-500 font-medium mt-1">
              <span>Requires immediate sprint attention</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ACTIVE PROJECTS & ACTIONABLE RECENT TASKS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Projects Column (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FolderKanban className="h-4 w-4 text-indigo-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Projects</h2>
            </div>
            <Link href="/projects" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center">
              View all projects <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <Card className="p-8 text-center border-dashed">
              <FolderKanban className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No projects created yet</p>
              <p className="text-xs text-slate-500 mb-4">Start by creating your first team project.</p>
              <Link href="/projects">
                <Button size="sm" variant="gradient">Create Project</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map((p) => (
                <Card
                  key={p.id}
                  className="p-4 hover:border-indigo-500/40 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 truncate">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm truncate">{p.name}</span>
                      <Badge variant={p.status === 'ACTIVE' ? 'success' : 'secondary'} className="text-[10px]">
                        {p.status}
                      </Badge>
                      <Badge variant={p.priority === 'HIGH' || p.priority === 'URGENT' ? 'destructive' : 'default'} className="text-[10px]">
                        {p.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">{p.description || 'No description provided'}</p>
                  </div>

                  <div className="flex items-center space-x-6 sm:shrink-0">
                    <div className="w-28 text-right">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300">{p.progress}% Complete</div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
                        <div className="bg-indigo-600 h-1.5 rounded-full transition-all" style={{ width: `${p.progress}%` }} />
                      </div>
                    </div>

                    <Link href={`/projects/${p.id}`}>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Actionable Tasks Column (1 col) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckSquare className="h-4 w-4 text-violet-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Tasks</h2>
            </div>
            <Link href="/kanban" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center">
              Kanban <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          <Card className="p-4 space-y-3">
            {tasks.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No tasks logged in this workspace yet</p>
            ) : (
              tasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                      {t.title}
                    </span>
                    <Badge variant={t.status === 'COMPLETED' ? 'success' : 'default'} className="text-[10px] shrink-0">
                      {t.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                    <span className={t.priority === 'URGENT' ? 'text-red-500 font-bold' : ''}>
                      {t.priority}
                    </span>
                    <span>
                      {t.subtasks?.length ? `${t.subtasks.filter((s: any) => s.isCompleted).length}/${t.subtasks.length} subtasks` : '0 subtasks'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>

      {/* Quick Task Creation Modal */}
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
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
            <Button variant="gradient" type="submit" isLoading={isCreatingTask}>
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

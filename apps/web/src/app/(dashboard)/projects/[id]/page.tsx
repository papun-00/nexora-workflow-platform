'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Avatar } from '@/components/ui/avatar';
import {
  FolderKanban,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Users,
  KanbanSquare,
  Sparkles,
} from 'lucide-react';

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const { currentWorkspace } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Milestone creation
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentWorkspace?.id || !projectId) return;
    loadProject();
  }, [currentWorkspace, projectId]);

  const loadProject = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/workspaces/${currentWorkspace?.id}/projects/${projectId}`);
      setProject(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMilestone = async (milestoneId: string, currentStatus: boolean) => {
    try {
      await api.patch(
        `/workspaces/${currentWorkspace?.id}/projects/${projectId}/milestones/${milestoneId}`,
        { isCompleted: !currentStatus },
      );
      loadProject();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneTitle.trim() || !currentWorkspace) return;

    setIsSubmitting(true);
    try {
      await api.post(`/workspaces/${currentWorkspace.id}/projects/${projectId}/milestones`, {
        title: milestoneTitle.trim(),
      });
      setIsMilestoneModalOpen(false);
      setMilestoneTitle('');
      loadProject();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 text-center text-xs text-slate-500">
        <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading project details...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-16">
        <p className="text-sm text-slate-500">Project not found or access denied.</p>
        <Link href="/projects">
          <Button variant="outline" size="sm" className="mt-4">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const completedMilestones = project.milestones?.filter((m: any) => m.isCompleted).length || 0;
  const totalMilestones = project.milestones?.length || 0;
  const milestonePercent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Breadcrumb & Action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-2 transition-colors"
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to Projects
          </Link>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {project.name}
            </h1>
            <Badge variant={project.status === 'ACTIVE' ? 'success' : 'secondary'} className="text-[10px]">
              {project.status}
            </Badge>
            <Badge variant={project.priority === 'URGENT' ? 'destructive' : 'default'} className="text-[10px]">
              {project.priority}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            {project.description || 'No strategic description provided for this project.'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link href="/kanban">
            <Button variant="outline" size="sm">
              <KanbanSquare className="mr-1.5 h-4 w-4 text-indigo-500" /> View in Kanban
            </Button>
          </Link>
          <Button variant="gradient" size="sm" onClick={() => setIsMilestoneModalOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> Add Milestone
          </Button>
        </div>
      </div>

      {/* Progress & Milestone Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Project Progress</span>
          <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{project.progress}%</div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
            <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${project.progress}%` }} />
          </div>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Milestones Resolved</span>
          <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {completedMilestones} / {totalMilestones}
          </div>
          <span className="text-xs text-slate-400 mt-2 block">{milestonePercent}% milestones reached</span>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Target Due Date</span>
          <div className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-2 flex items-center">
            <Calendar className="mr-2 h-5 w-5 text-indigo-500" />
            {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'Continuous Delivery'}
          </div>
          <span className="text-xs text-slate-400 mt-2 block">Tracked against sprint targets</span>
        </Card>
      </div>

      {/* Milestones Checklist */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base font-bold flex items-center">
            <CheckCircle2 className="mr-2 h-4 w-4 text-indigo-500" /> Project Milestones ({totalMilestones})
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setIsMilestoneModalOpen(true)} className="text-xs">
            <Plus className="mr-1 h-3.5 w-3.5" /> Add
          </Button>
        </CardHeader>
        <CardContent>
          {totalMilestones === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No milestones defined yet. Break this project down into testable goals.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {project.milestones.map((m: any) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={m.isCompleted}
                      onChange={() => handleToggleMilestone(m.id, m.isCompleted)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span className={`text-xs font-semibold ${m.isCompleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {m.title}
                    </span>
                  </div>

                  <Badge variant={m.isCompleted ? 'success' : 'secondary'} className="text-[10px]">
                    {m.isCompleted ? 'Completed' : 'Pending'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Associated Project Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">Associated Tasks ({project.tasks?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {!project.tasks || project.tasks.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No tasks created under this project yet. Use Kanban to add tasks.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {project.tasks.map((task: any) => (
                <div key={task.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{task.title}</span>
                    <span className="text-[11px] text-slate-400">{task.description || 'No description'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={task.status === 'COMPLETED' ? 'success' : 'default'} className="text-[10px]">
                      {task.status}
                    </Badge>
                    <span className={`text-[10px] font-extrabold uppercase ${task.priority === 'URGENT' ? 'text-red-500' : 'text-slate-400'}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Milestone Modal */}
      <Modal
        isOpen={isMilestoneModalOpen}
        onClose={() => setIsMilestoneModalOpen(false)}
        title="Add Project Milestone"
        description="Milestones represent high-level delivery gates."
      >
        <form onSubmit={handleAddMilestone} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Milestone Objective
            </label>
            <Input
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              placeholder="e.g. Complete OAuth 2.0 Security Audit"
              className="mt-1"
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsMilestoneModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit" isLoading={isSubmitting}>
              Add Milestone
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

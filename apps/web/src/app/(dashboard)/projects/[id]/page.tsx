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

    try {
      await api.post(`/workspaces/${currentWorkspace.id}/projects/${projectId}/milestones`, {
        title: milestoneTitle.trim(),
      });
      setIsMilestoneModalOpen(false);
      setMilestoneTitle('');
      loadProject();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (isLoading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading project details...</div>;
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-slate-500">Project not found or access denied.</p>
        <Link href="/projects">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button & Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <Link href="/projects" className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-indigo-600 mb-2">
            <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Back to Projects
          </Link>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{project.name}</h1>
            <Badge variant={project.status === 'ACTIVE' ? 'success' : 'default'}>{project.status}</Badge>
            <Badge variant={project.priority === 'URGENT' ? 'destructive' : 'default'}>{project.priority}</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">{project.description || 'No description provided.'}</p>
        </div>

        <div className="flex items-center space-x-3">
          <Link href={`/kanban?project=${project.id}`}>
            <Button variant="default" size="sm">
              <KanbanSquare className="mr-1.5 h-4 w-4" /> Open Kanban Board
            </Button>
          </Link>
        </div>
      </div>

      {/* Progress & Milestones Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Milestones */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-bold flex items-center">
                <CheckCircle2 className="h-4 w-4 mr-2 text-indigo-500" />
                Project Milestones
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => setIsMilestoneModalOpen(true)}>
                <Plus className="mr-1 h-3.5 w-3.5" /> Add Milestone
              </Button>
            </CardHeader>
            <CardContent>
              {project.milestones?.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No milestones created yet.</p>
              ) : (
                <div className="space-y-2">
                  {project.milestones.map((m: any) => (
                    <div
                      key={m.id}
                      onClick={() => handleToggleMilestone(m.id, m.isCompleted)}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={m.isCompleted}
                          onChange={() => {}}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className={`text-sm ${m.isCompleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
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

          {/* Connected Tasks Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center">
                <KanbanSquare className="h-4 w-4 mr-2 text-violet-500" />
                Connected Project Tasks ({project.tasks?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.tasks?.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No tasks assigned to this project yet.</p>
              ) : (
                <div className="space-y-2">
                  {project.tasks.map((task: any) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate max-w-md">
                        {task.title}
                      </span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="default" className="text-[10px]">{task.status}</Badge>
                        <Badge variant="secondary" className="text-[10px]">{task.priority}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Meta & Members */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold">Project Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <span className="text-slate-500 block mb-1">Overall Progress</span>
                <div className="flex justify-between font-bold mb-1">
                  <span>{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${project.progress}%` }} />
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Manager</span>
                  <span className="font-semibold">{project.manager?.profile?.fullName || project.manager?.email || 'Unassigned'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Created</span>
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Deadline</span>
                  <span>{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'None set'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center">
                <Users className="h-4 w-4 mr-2 text-indigo-500" />
                Team Contributors
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {project.members?.map((m: any) => (
                  <div key={m.id} className="flex items-center space-x-3 text-xs">
                    <Avatar name={m.user?.profile?.fullName || m.user?.email || 'U'} size="sm" />
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {m.user?.profile?.fullName || m.user?.email}
                      </div>
                      <div className="text-[11px] text-slate-500">{m.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Milestone Modal */}
      <Modal
        isOpen={isMilestoneModalOpen}
        onClose={() => setIsMilestoneModalOpen(false)}
        title="Add Project Milestone"
        description="Milestones demarcate key sprint targets and architectural releases."
      >
        <form onSubmit={handleAddMilestone} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Milestone Title</label>
            <Input
              value={milestoneTitle}
              onChange={(e) => setMilestoneTitle(e.target.value)}
              placeholder="e.g. Phase 2: Live Socket Integration"
              className="mt-1"
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsMilestoneModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="default" type="submit">
              Save Milestone
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

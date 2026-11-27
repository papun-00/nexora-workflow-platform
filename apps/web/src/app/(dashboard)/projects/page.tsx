'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import {
  FolderKanban,
  Plus,
  Calendar,
  Clock,
  ArrowRight,
  Filter,
  CheckCircle2,
  Sparkles,
  Layers,
} from 'lucide-react';

export default function ProjectsPage() {
  const { currentWorkspace } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Create Project Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [status, setStatus] = useState('PLANNING');
  const [dueDate, setDueDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadProjects();
  }, [currentWorkspace]);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/workspaces/${currentWorkspace?.id}/projects`);
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !currentWorkspace) return;

    setIsSubmitting(true);
    try {
      const created = await api.post(`/workspaces/${currentWorkspace.id}/projects`, {
        name: name.trim(),
        description: description.trim() || undefined,
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      });

      setProjects([created, ...projects]);
      setIsModalOpen(false);
      setName('');
      setDescription('');
    } catch (err: any) {
      alert(err.message || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (filterStatus === 'ALL') return true;
    return p.status === filterStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Workspace Portfolios</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
            <FolderKanban className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> Projects Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your project lifecycles, milestones, and deliverable goals across {currentWorkspace?.name}.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="flex h-9 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-slate-900 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="PLANNING">Planning</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 pl-3.5 pr-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:brightness-105 active:scale-[0.98] transition-all"
          >
            <span>New Project</span>
            <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-lg bg-white/20 text-white transition-transform group-hover:rotate-90">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-500">
          <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          Loading workspace projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="doppelrand-shell">
          <div className="doppelrand-core p-12 text-center border-dashed">
            <FolderKanban className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No projects found</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">Create your first project to organize tasks and track velocity.</p>
            <Button variant="gradient" size="sm" onClick={() => setIsModalOpen(true)}>
              Create Project
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div key={project.id} className="doppelrand-shell group hover:scale-[1.01] transition-spring">
              <div className="doppelrand-core p-5 flex flex-col justify-between h-full space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={project.status === 'ACTIVE' ? 'success' : project.status === 'COMPLETED' ? 'secondary' : 'default'} className="text-[10px]">
                      {project.status}
                    </Badge>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${project.priority === 'URGENT' ? 'text-red-500 bg-red-500/10 border border-red-500/20' : project.priority === 'HIGH' ? 'text-amber-500 bg-amber-500/10 border border-amber-500/20' : 'text-slate-400 bg-slate-100 dark:bg-slate-800'}`}>
                      {project.priority}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">{project.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      <span>Sprint Progress</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-400">
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span className="text-[11px]">{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No deadline'}</span>
                    </div>

                    <Link href={`/projects/${project.id}`}>
                      <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg">
                        Open Project <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Project"
        description="Projects group milestones, tasks, and document specifications."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Project Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. NextGen Microservices Engine"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1 flex w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 p-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Strategic goals and deliverable scope..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="PLANNING">Planning</option>
                <option value="ACTIVE">Active</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Due Date
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit" isLoading={isSubmitting}>
              Create Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

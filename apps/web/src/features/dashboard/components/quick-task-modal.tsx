'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { ProjectDto, TaskDto } from '@nexora/shared';

interface QuickTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId?: string;
  projects: ProjectDto[];
  defaultProjectId?: string;
  onTaskCreated: (task: TaskDto) => void;
}

export function QuickTaskModal({
  isOpen,
  onClose,
  workspaceId,
  projects,
  defaultProjectId,
  onTaskCreated,
}: QuickTaskModalProps) {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState(defaultProjectId || '');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && !taskProjectId && projects.length > 0) {
      setTaskProjectId(defaultProjectId && defaultProjectId !== 'ALL' ? defaultProjectId : projects[0].id);
    }
  }, [isOpen, defaultProjectId, projects, taskProjectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskProjectId || !workspaceId) return;

    setIsCreating(true);
    setError(null);
    try {
      const created = await api.post<TaskDto>(`/workspaces/${workspaceId}/tasks`, {
        title: taskTitle.trim(),
        projectId: taskProjectId,
        priority: taskPriority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      });

      onTaskCreated(created);
      setTaskTitle('');
      setDueDate('');
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create task');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Task"
      description="Add a task directly to any project in your active workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/40 p-2.5 text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50">
            {error}
          </div>
        )}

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
            Assign to Project
          </label>
          <select
            value={taskProjectId}
            onChange={(e) => setTaskProjectId(e.target.value)}
            className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value="">Select a project...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Priority
            </label>
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Due Date (Optional)
            </label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-3">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="gradient" type="submit" isLoading={isCreating}>
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { TaskDto, TaskStatus } from '@nexora/shared';
import {
  X,
  Calendar,
  CheckSquare,
  Square,
  KanbanSquare,
  Loader2,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskDrilldownDrawerProps {
  task: TaskDto | null;
  workspaceId?: string;
  onClose: () => void;
  onTaskUpdated: (updated: TaskDto) => void;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: TaskStatus.BACKLOG, label: 'Backlog' },
  { value: TaskStatus.TODO, label: 'To Do' },
  { value: TaskStatus.IN_PROGRESS, label: 'In Progress' },
  { value: TaskStatus.IN_REVIEW, label: 'In Review' },
  { value: TaskStatus.COMPLETED, label: 'Completed' },
];

export function TaskDrilldownDrawer({
  task,
  workspaceId,
  onClose,
  onTaskUpdated,
}: TaskDrilldownDrawerProps) {
  const [detailedTask, setDetailedTask] = useState<TaskDto | null>(task);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    setDetailedTask(task);
    if (!task || !workspaceId) return;

    let cancelled = false;
    setIsLoadingDetails(true);
    api
      .get<TaskDto>(`/workspaces/${workspaceId}/tasks/${task.id}`)
      .then((res) => {
        if (!cancelled && res) setDetailedTask(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoadingDetails(false);
      });

    return () => {
      cancelled = true;
    };
  }, [task, workspaceId]);

  if (!task || !detailedTask) return null;

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!workspaceId) return;
    setIsUpdatingStatus(true);
    try {
      const updated = await api.patch<TaskDto>(
        `/workspaces/${workspaceId}/tasks/${detailedTask.id}/status`,
        { status: newStatus, order: detailedTask.order || 0 },
      );
      const merged = { ...detailedTask, ...updated, status: newStatus };
      setDetailedTask(merged);
      onTaskUpdated(merged);
    } catch (err: any) {
      alert(err?.message || 'Failed to update task status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleToggleSubtask = async (subtaskId: string, currentVal: boolean) => {
    if (!workspaceId) return;
    const nextVal = !currentVal;
    const optimisticSubtasks = (detailedTask.subtasks || []).map((s) =>
      s.id === subtaskId ? { ...s, isCompleted: nextVal } : s,
    );
    const optimisticTask = { ...detailedTask, subtasks: optimisticSubtasks };
    setDetailedTask(optimisticTask);
    onTaskUpdated(optimisticTask);

    try {
      await api.patch(
        `/workspaces/${workspaceId}/tasks/${detailedTask.id}/subtasks/${subtaskId}`,
        { isCompleted: nextVal },
      );
    } catch {
      setDetailedTask(detailedTask);
      onTaskUpdated(detailedTask);
    }
  };

  const isOverdue =
    detailedTask.dueDate &&
    new Date(detailedTask.dueDate) < new Date() &&
    detailedTask.status !== 'COMPLETED';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-white/[0.1] h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center space-x-2">
            <Badge
              variant={
                detailedTask.priority === 'URGENT' || detailedTask.priority === 'HIGH'
                  ? 'destructive'
                  : 'default'
              }
            >
              {detailedTask.priority}
            </Badge>
            <span className="text-[11px] font-mono text-slate-400">
              {detailedTask.id.slice(0, 8)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Close task drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
              {detailedTask.title}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {detailedTask.description || 'No detailed task description provided.'}
            </p>
          </div>

          {/* Inline Status Control */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Workflow Stage</span>
              {isUpdatingStatus && <Loader2 className="h-3 w-3 animate-spin text-indigo-500" />}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusChange(opt.value)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left',
                    detailedTask.status === opt.value
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Metadata Row */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-slate-900/50">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center">
                <Calendar className="h-3 w-3 mr-1" /> Due Date
              </div>
              <div className={cn('font-semibold', isOverdue ? 'text-red-500' : 'text-slate-800 dark:text-slate-200')}>
                {detailedTask.dueDate
                  ? `${new Date(detailedTask.dueDate).toLocaleDateString()}${isOverdue ? ' (Overdue)' : ''}`
                  : 'No deadline set'}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-slate-900/50">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center">
                <Clock className="h-3 w-3 mr-1" /> Created
              </div>
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                {new Date(detailedTask.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Assignees */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Assigned Members ({detailedTask.assignees?.length || 0})
            </div>
            {detailedTask.assignees && detailedTask.assignees.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {detailedTask.assignees.map((a) => (
                  <div
                    key={a.id}
                    className="inline-flex items-center space-x-2 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-900 text-xs"
                  >
                    <Avatar
                      name={a.user?.profile?.fullName || a.user?.email || 'Member'}
                      size="sm"
                      className="h-5 w-5 text-[9px]"
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {a.user?.profile?.fullName || a.user?.email}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Unassigned</p>
            )}
          </div>

          {/* Interactive Subtask Checklist */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Subtasks ({detailedTask.subtasks?.length || 0})</span>
              {isLoadingDetails && <Loader2 className="h-3 w-3 animate-spin text-slate-400" />}
            </div>

            {detailedTask.subtasks && detailedTask.subtasks.length > 0 ? (
              <div className="space-y-1.5">
                {detailedTask.subtasks.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleToggleSubtask(sub.id, sub.isCompleted)}
                    className="w-full flex items-center space-x-2.5 p-2.5 rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 text-left text-xs transition-colors"
                  >
                    {sub.isCompleted ? (
                      <CheckSquare className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span
                      className={cn(
                        'flex-1',
                        sub.isCompleted
                          ? 'line-through text-slate-400'
                          : 'text-slate-700 dark:text-slate-200 font-medium',
                      )}
                    >
                      {sub.title}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No subtasks defined for this task.</p>
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
          <Link href="/kanban" onClick={onClose}>
            <Button variant="outline" size="sm">
              <KanbanSquare className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
              Open Full Kanban
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

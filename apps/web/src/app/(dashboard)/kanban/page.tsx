'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import {
  KanbanSquare,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MoreVertical,
  ChevronRight,
  ChevronLeft,
  Calendar,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';

const COLUMNS = [
  { id: 'BACKLOG', label: 'Backlog', color: 'border-slate-500' },
  { id: 'TODO', label: 'To Do', color: 'border-blue-500' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'border-purple-500' },
  { id: 'IN_REVIEW', label: 'In Review', color: 'border-amber-500' },
  { id: 'COMPLETED', label: 'Completed', color: 'border-emerald-500' },
];

export default function KanbanPage() {
  const { currentWorkspace, user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Task creation modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newProjectId, setNewProjectId] = useState('');
  const [newPriority, setNewPriority] = useState('MEDIUM');
  const [newStatus, setNewStatus] = useState('TODO');

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadKanbanData();
  }, [currentWorkspace]);

  const loadKanbanData = async () => {
    setIsLoading(true);
    try {
      const [tasksData, projectsData] = await Promise.all([
        api.get(`/workspaces/${currentWorkspace?.id}/tasks`),
        api.get(`/workspaces/${currentWorkspace?.id}/projects`),
      ]);
      setTasks(tasksData);
      setProjects(projectsData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMoveStatus = async (taskId: string, targetStatus: string) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t)),
    );

    try {
      await api.patch(
        `/workspaces/${currentWorkspace?.id}/tasks/${taskId}/status`,
        { status: targetStatus },
      );
    } catch (err: any) {
      alert(err.message || 'Failed to move task');
      loadKanbanData();
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newProjectId || !currentWorkspace) return;

    try {
      const created = await api.post(`/workspaces/${currentWorkspace.id}/tasks`, {
        title: newTitle.trim(),
        description: newDescription.trim() || undefined,
        projectId: newProjectId,
        priority: newPriority,
        status: newStatus,
      });

      setTasks([...tasks, created]);
      setIsModalOpen(false);
      setNewTitle('');
      setNewDescription('');
    } catch (err: any) {
      alert(err.message || 'Failed to create task');
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = selectedPriority === 'ALL' || t.priority === selectedPriority;
    return matchesSearch && matchesPriority;
  });

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8rem)]">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
            <KanbanSquare className="mr-2 h-6 w-6 text-indigo-600" /> Interactive Kanban Board
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time multi-column task pipeline with optimistic drag updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-44 sm:w-56 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs text-slate-700 dark:text-slate-300"
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          <Button
            variant="default"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            disabled={projects.length === 0}
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add Task
          </Button>
        </div>
      </div>

      {/* KANBAN BOARD COLUMNS */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
          Loading Kanban board...
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto pb-4">
          <div className="flex space-x-4 min-w-[1100px] h-full">
            {COLUMNS.map((col, colIdx) => {
              const columnTasks = filteredTasks.filter((t) => t.status === col.id);

              return (
                <div
                  key={col.id}
                  className="flex flex-col w-72 rounded-xl bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80 p-3 h-full"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`h-2.5 w-2.5 rounded-full border-2 ${col.color}`} />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {col.label}
                      </span>
                    </div>
                    <Badge variant="secondary" className="text-[11px] h-5 px-2 font-mono">
                      {columnTasks.length}
                    </Badge>
                  </div>

                  {/* Tasks List */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {columnTasks.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-800/60 p-6 text-center text-xs text-slate-400">
                        No tasks
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <div
                          key={task.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm hover:border-indigo-500/40 hover:shadow-md transition-all space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {task.title}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase shrink-0 ${
                                task.priority === 'URGENT'
                                  ? 'text-red-500'
                                  : task.priority === 'HIGH'
                                  ? 'text-amber-500'
                                  : 'text-slate-400'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          {task.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          {/* Footer Meta & Move Buttons */}
                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                            <div className="flex items-center space-x-2">
                              {task.assignees?.length > 0 ? (
                                <Avatar
                                  name={task.assignees[0].user?.profile?.fullName || task.assignees[0].user?.email || 'U'}
                                  size="sm"
                                  className="h-5 w-5 text-[9px]"
                                />
                              ) : (
                                <span className="text-[10px] text-slate-400">Unassigned</span>
                              )}
                              {task.subtasks?.length > 0 && (
                                <span className="text-[10px]">
                                  {task.subtasks.filter((s: any) => s.isCompleted).length}/{task.subtasks.length}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center space-x-1">
                              {colIdx > 0 && (
                                <button
                                  onClick={() => handleMoveStatus(task.id, COLUMNS[colIdx - 1].id)}
                                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                                  title={`Move to ${COLUMNS[colIdx - 1].label}`}
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {colIdx < COLUMNS.length - 1 && (
                                <button
                                  onClick={() => handleMoveStatus(task.id, COLUMNS[colIdx + 1].id)}
                                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-600"
                                  title={`Move to ${COLUMNS[colIdx + 1].label}`}
                                >
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fast Task Creation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Task to Kanban Board"
        description="Creates task with real-time sync across connected peers."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Task Title
            </label>
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Audit Redis session store"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={2}
              className="mt-1 flex w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-sm"
              placeholder="Detailed instructions or acceptance criteria..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Project
              </label>
              <select
                value={newProjectId}
                onChange={(e) => setNewProjectId(e.target.value)}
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
                Initial Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>{col.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit">
              Add Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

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
  CheckCircle2,
  Clock,
  MoreVertical,
  ChevronRight,
  ChevronLeft,
  Calendar,
  MessageSquare,
  AlertTriangle,
  Layers,
  Sparkles,
} from 'lucide-react';

const COLUMNS = [
  { id: 'BACKLOG', label: 'Backlog', color: 'border-slate-500 bg-slate-500', glow: 'text-slate-400' },
  { id: 'TODO', label: 'To Do', color: 'border-blue-500 bg-blue-500', glow: 'text-blue-400' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'border-purple-500 bg-purple-500', glow: 'text-purple-400' },
  { id: 'IN_REVIEW', label: 'In Review', color: 'border-amber-500 bg-amber-500', glow: 'text-amber-400' },
  { id: 'COMPLETED', label: 'Completed', color: 'border-emerald-500 bg-emerald-500', glow: 'text-emerald-400' },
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
  const [isCreating, setIsCreating] = useState(false);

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

    setIsCreating(true);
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
    } finally {
      setIsCreating(false);
    }
  };

  const openModalWithStatus = (statusId: string) => {
    setNewStatus(statusId);
    if (projects.length > 0 && !newProjectId) {
      setNewProjectId(projects[0].id);
    }
    setIsModalOpen(true);
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = selectedPriority === 'ALL' || t.priority === selectedPriority;
    return matchesSearch && matchesPriority;
  });

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8.5rem)] animate-fade-in">
      {/* Top Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/90 dark:border-white/[0.08] pb-4 shrink-0">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Real-Time Workflow Pipeline</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
            <KanbanSquare className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> Interactive Kanban Board
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time drag & shift multi-column pipeline with optimistic updates across {currentWorkspace?.name}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-40 sm:w-52 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-slate-900/80 pl-8 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 shadow-sm"
            />
          </div>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-slate-900/80 px-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 shadow-sm"
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          {/* New Task Button */}
          <Button
            variant="gradient"
            size="sm"
            onClick={() => openModalWithStatus('TODO')}
            disabled={projects.length === 0}
            className="shadow-sm"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Task
          </Button>
        </div>
      </div>

      {/* KANBAN BOARD COLUMNS CONTAINER */}
      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-xs text-slate-500 space-y-2">
          <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span>Synchronizing Kanban tasks...</span>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto pb-4">
          <div className="flex space-x-4 min-w-[1100px] h-full">
            {COLUMNS.map((col, colIdx) => {
              const columnTasks = filteredTasks.filter((t) => t.status === col.id);

              return (
                <div
                  key={col.id}
                  className="flex flex-col w-72 rounded-2xl bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-white/[0.06] p-3 h-full shadow-inner"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.06] mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.color}`} />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        {col.label}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <Badge variant="secondary" className="text-[11px] h-5 px-2 font-mono">
                        {columnTasks.length}
                      </Badge>
                      <button
                        onClick={() => openModalWithStatus(col.id)}
                        disabled={projects.length === 0}
                        className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                        title={`Add task to ${col.label}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Tasks Scrollable List */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {columnTasks.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/[0.06] p-6 text-center text-xs text-slate-400">
                        No tasks in {col.label}
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <div
                          key={task.id}
                          className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-3.5 shadow-sm hover:border-indigo-500/50 hover:shadow-md transition-all card-bezel space-y-3 group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                              {task.title}
                            </span>
                            <span
                              className={`text-[9px] font-extrabold uppercase tracking-wider shrink-0 px-1.5 py-0.5 rounded ${
                                task.priority === 'URGENT'
                                  ? 'text-red-500 bg-red-500/10 border border-red-500/20'
                                  : task.priority === 'HIGH'
                                  ? 'text-amber-500 bg-amber-500/10 border border-amber-500/20'
                                  : 'text-slate-400 bg-slate-100 dark:bg-slate-800'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          {task.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          {/* Footer Meta & Column Shift Controls */}
                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                            <div className="flex items-center space-x-2">
                              {task.assignees?.length > 0 ? (
                                <Avatar
                                  name={task.assignees[0].user?.profile?.fullName || task.assignees[0].user?.email || 'U'}
                                  size="sm"
                                  className="h-5 w-5 text-[9px]"
                                />
                              ) : (
                                <span className="text-[10px] text-slate-400 font-mono">Unassigned</span>
                              )}
                              {task.subtasks?.length > 0 && (
                                <span className="text-[10px] text-slate-500">
                                  {task.subtasks.filter((s: any) => s.isCompleted).length}/{task.subtasks.length}
                                </span>
                              )}
                            </div>

                            {/* Left/Right Column Shift Buttons */}
                            <div className="flex items-center space-x-1">
                              {colIdx > 0 && (
                                <button
                                  onClick={() => handleMoveStatus(task.id, COLUMNS[colIdx - 1].id)}
                                  className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                  title={`Move to ${COLUMNS[colIdx - 1].label}`}
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {colIdx < COLUMNS.length - 1 && (
                                <button
                                  onClick={() => handleMoveStatus(task.id, COLUMNS[colIdx + 1].id)}
                                  className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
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

      {/* Task Creation Modal */}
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
              className="mt-1 flex w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 p-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                Initial Column
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>{col.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Priority Level
            </label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit" isLoading={isCreating}>
              Add Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

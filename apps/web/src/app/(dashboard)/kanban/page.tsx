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
  ArrowRight,
  Filter,
  Trash2,
  Send,
  CheckSquare,
  Square,
  User,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const COLUMNS = [
  { id: 'BACKLOG', label: 'Backlog', dotColor: 'bg-slate-400', badgeColor: 'text-slate-400 bg-slate-500/10' },
  { id: 'TODO', label: 'To Do', dotColor: 'bg-blue-500', badgeColor: 'text-blue-500 bg-blue-500/10' },
  { id: 'IN_PROGRESS', label: 'In Progress', dotColor: 'bg-purple-500', badgeColor: 'text-purple-500 bg-purple-500/10' },
  { id: 'IN_REVIEW', label: 'In Review', dotColor: 'bg-amber-500', badgeColor: 'text-amber-500 bg-amber-500/10' },
  { id: 'COMPLETED', label: 'Completed', dotColor: 'bg-emerald-500', badgeColor: 'text-emerald-500 bg-emerald-500/10' },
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

  // Detailed Task Inspection & Collaboration Modal
  const [activeTask, setActiveTask] = useState<any | null>(null);
  const [taskDetails, setTaskDetails] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);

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

  // Open detailed task drawer
  const handleOpenTaskDetails = async (task: any) => {
    setActiveTask(task);
    try {
      const [details, commentsList] = await Promise.all([
        api.get(`/workspaces/${currentWorkspace?.id}/tasks/${task.id}`).catch(() => task),
        api.get(`/tasks/${task.id}/comments`).catch(() => []),
      ]);
      setTaskDetails(details);
      setComments(commentsList);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveStatus = async (taskId: string, targetStatus: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t)),
    );
    if (activeTask?.id === taskId) {
      setActiveTask((prev: any) => (prev ? { ...prev, status: targetStatus } : null));
    }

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

  const handleUpdateTaskPriority = async (newPri: string) => {
    if (!activeTask || !currentWorkspace) return;
    try {
      const updated = await api.patch(`/workspaces/${currentWorkspace.id}/tasks/${activeTask.id}`, {
        priority: newPri,
      });
      setActiveTask((prev: any) => ({ ...prev, priority: newPri }));
      setTasks((prev) => prev.map((t) => (t.id === activeTask.id ? { ...t, priority: newPri } : t)));
    } catch (err: any) {
      alert(err.message || 'Failed to update priority');
    }
  };

  const handleToggleSubtask = async (subtaskId: string, currentCompleted: boolean) => {
    if (!activeTask || !currentWorkspace) return;
    try {
      await api.patch(
        `/workspaces/${currentWorkspace.id}/tasks/${activeTask.id}/subtasks/${subtaskId}`,
        { isCompleted: !currentCompleted },
      );

      // Update local state
      const updatedSubtasks = (taskDetails?.subtasks || []).map((s: any) =>
        s.id === subtaskId ? { ...s, isCompleted: !currentCompleted } : s,
      );
      setTaskDetails((prev: any) => ({ ...prev, subtasks: updatedSubtasks }));
      setTasks((prev) =>
        prev.map((t) => (t.id === activeTask.id ? { ...t, subtasks: updatedSubtasks } : t)),
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update subtask');
    }
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim() || !activeTask || !currentWorkspace) return;

    setIsAddingSubtask(true);
    try {
      const created = await api.post(
        `/workspaces/${currentWorkspace.id}/tasks/${activeTask.id}/subtasks`,
        { title: newSubtaskTitle.trim() },
      );

      const updatedSubtasks = [...(taskDetails?.subtasks || []), created];
      setTaskDetails((prev: any) => ({ ...prev, subtasks: updatedSubtasks }));
      setTasks((prev) =>
        prev.map((t) => (t.id === activeTask.id ? { ...t, subtasks: updatedSubtasks } : t)),
      );
      setNewSubtaskTitle('');
    } catch (err: any) {
      alert(err.message || 'Failed to add subtask');
    } finally {
      setIsAddingSubtask(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !activeTask) return;

    setIsPostingComment(true);
    try {
      const created = await api.post(`/tasks/${activeTask.id}/comments`, {
        content: newComment.trim(),
      });
      setComments([created, ...comments]);
      setNewComment('');
    } catch (err: any) {
      alert(err.message || 'Failed to post comment');
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to permanently delete this task?')) return;
    try {
      await api.delete(`/workspaces/${currentWorkspace?.id}/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setActiveTask(null);
    } catch (err: any) {
      alert(err.message || 'Failed to delete task');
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-4 shrink-0">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Real-Time Workflow Pipeline</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
            <KanbanSquare className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> Interactive Kanban Board
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any task card to inspect subtasks, post comments, and manage deliverable specs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-40 sm:w-56 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-slate-900/80 pl-8 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 shadow-sm"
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

          {/* New Task Button with Button-in-Button Trailing Icon */}
          <button
            onClick={() => openModalWithStatus('TODO')}
            disabled={projects.length === 0}
            className="group relative inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 pl-3.5 pr-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            <span>Add Task</span>
            <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-lg bg-white/20 text-white transition-transform group-hover:rotate-90">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </button>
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
          <div className="flex space-x-4 min-w-[1150px] h-full">
            {COLUMNS.map((col, colIdx) => {
              const columnTasks = filteredTasks.filter((t) => t.status === col.id);

              return (
                <div
                  key={col.id}
                  className="flex flex-col w-72 rounded-2xl bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-white/[0.06] p-3 h-full shadow-inner"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/[0.06] mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor}`} />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        {col.label}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <Badge variant="secondary" className="text-[10px] h-5 px-2 font-mono">
                        {columnTasks.length}
                      </Badge>
                      <button
                        onClick={() => openModalWithStatus(col.id)}
                        disabled={projects.length === 0}
                        className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 transition-colors"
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
                          onClick={() => handleOpenTaskDetails(task)}
                          className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-3.5 shadow-sm hover:border-indigo-500/50 hover:shadow-md transition-all card-bezel space-y-3 group cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {task.title}
                            </span>
                            <span
                              className={`text-[9px] font-extrabold uppercase tracking-wider shrink-0 px-2 py-0.5 rounded-full ${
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
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {task.subtasks.filter((s: any) => s.isCompleted).length}/{task.subtasks.length} subtasks
                                </span>
                              )}
                            </div>

                            {/* Left/Right Column Shift Buttons */}
                            <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
                              {colIdx > 0 && (
                                <button
                                  onClick={(e) => handleMoveStatus(task.id, COLUMNS[colIdx - 1].id, e)}
                                  className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                  title={`Move to ${COLUMNS[colIdx - 1].label}`}
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {colIdx < COLUMNS.length - 1 && (
                                <button
                                  onClick={(e) => handleMoveStatus(task.id, COLUMNS[colIdx + 1].id, e)}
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
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Priority
              </label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit" isLoading={isCreating}>
              Create Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* DETAILED TASK COLLABORATION MODAL (SUBTASKS + DISCUSSION) */}
      {activeTask && (
        <Modal
          isOpen={!!activeTask}
          onClose={() => setActiveTask(null)}
          title={activeTask.title}
          description="Detailed deliverables, subtasks checklist, and team discussion."
        >
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
            {/* Status & Priority Row */}
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/[0.06]">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </label>
                <select
                  value={activeTask.status}
                  onChange={(e) => handleMoveStatus(activeTask.id, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Priority
                </label>
                <select
                  value={activeTask.priority}
                  onChange={(e) => handleUpdateTaskPriority(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>

            {/* Description */}
            {activeTask.description && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Description
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200/60 dark:border-white/[0.04]">
                  {activeTask.description}
                </p>
              </div>
            )}

            {/* SUBTASKS CHECKLIST SECTION */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center">
                  <CheckSquare className="h-4 w-4 mr-1.5 text-indigo-500" />
                  Subtasks ({(taskDetails?.subtasks || []).filter((s: any) => s.isCompleted).length}/
                  {(taskDetails?.subtasks || []).length})
                </span>
              </div>

              {/* Subtasks List */}
              <div className="space-y-1.5">
                {(taskDetails?.subtasks || []).length === 0 ? (
                  <p className="text-xs text-slate-400 py-2 italic">No subtasks logged yet.</p>
                ) : (
                  (taskDetails?.subtasks || []).map((subtask: any) => (
                    <div
                      key={subtask.id}
                      onClick={() => handleToggleSubtask(subtask.id, subtask.isCompleted)}
                      className="flex items-center space-x-2.5 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/[0.06]"
                    >
                      <button
                        type="button"
                        className={cn(
                          'h-4 w-4 rounded flex items-center justify-center border transition-colors',
                          subtask.isCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500',
                        )}
                      >
                        {subtask.isCompleted && <CheckCircle2 className="h-3 w-3" />}
                      </button>
                      <span
                        className={cn(
                          'text-xs flex-1',
                          subtask.isCompleted
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200 font-medium',
                        )}
                      >
                        {subtask.title}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Add Subtask Form */}
              <form onSubmit={handleAddSubtask} className="flex items-center space-x-2 pt-1">
                <Input
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  placeholder="Add a checklist subtask..."
                  className="h-8 text-xs"
                />
                <Button variant="outline" size="sm" type="submit" isLoading={isAddingSubtask} className="h-8 text-xs shrink-0">
                  <Plus className="h-3 w-3 mr-1" /> Add
                </Button>
              </form>
            </div>

            {/* DISCUSSION & COMMENTS SECTION */}
            <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-white/[0.08]">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center">
                <MessageSquare className="h-4 w-4 mr-1.5 text-indigo-500" />
                Team Discussion ({comments.length})
              </span>

              {/* Comments Thread */}
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2 italic">No comments yet. Start the conversation!</p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-white/[0.06] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-900 dark:text-slate-200">
                          {c.user?.profile?.fullName || c.user?.email || 'User'}
                        </span>
                        <span className="text-slate-400 text-[10px]">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {c.content}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Post Comment Input */}
              <form onSubmit={handlePostComment} className="flex items-center space-x-2 pt-1">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a message or update..."
                  className="flex-1 h-9 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <Button variant="gradient" size="sm" type="submit" isLoading={isPostingComment} className="h-9 px-3 shrink-0">
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
            </div>

            {/* Footer Action Row: Delete & Close */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => handleDeleteTask(activeTask.id)}
                className="inline-flex items-center text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 font-semibold transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete Task
              </button>

              <Button variant="outline" size="sm" onClick={() => setActiveTask(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

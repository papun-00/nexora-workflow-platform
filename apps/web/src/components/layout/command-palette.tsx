'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import {
  Search,
  LayoutDashboard,
  FolderKanban,
  KanbanSquare,
  Calendar,
  Zap,
  Files,
  BarChart3,
  Settings,
  ShieldAlert,
  Bell,
  User,
  Moon,
  Sun,
  Plus,
  Download,
  ArrowRight,
  Sparkles,
  Command,
  X,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { user, currentWorkspace, workspaces, setCurrentWorkspace, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load workspace tasks and projects for live search
  useEffect(() => {
    if (!isOpen || !currentWorkspace?.id) return;
    const fetchSearchData = async () => {
      try {
        const [taskList, projectList] = await Promise.all([
          api.get(`/workspaces/${currentWorkspace.id}/tasks`).catch(() => []),
          api.get(`/workspaces/${currentWorkspace.id}/projects`).catch(() => []),
        ]);
        setTasks(taskList);
        setProjects(projectList);
      } catch (e) {
        console.error(e);
      }
    };
    fetchSearchData();
  }, [isOpen, currentWorkspace]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Base navigation items
  const navItems = [
    { title: 'Dashboard', category: 'Navigation', icon: LayoutDashboard, href: '/dashboard' },
    { title: 'Kanban Board', category: 'Navigation', icon: KanbanSquare, href: '/kanban' },
    { title: 'Projects', category: 'Navigation', icon: FolderKanban, href: '/projects' },
    { title: 'Calendar Roadmap', category: 'Navigation', icon: Calendar, href: '/calendar' },
    { title: 'Workflow Automations', category: 'Navigation', icon: Zap, href: '/automation' },
    { title: 'Documents & Storage', category: 'Navigation', icon: Files, href: '/documents' },
    { title: 'Productivity Analytics', category: 'Navigation', icon: BarChart3, href: '/analytics' },
    { title: 'Workspace Settings', category: 'Navigation', icon: Settings, href: '/settings' },
    { title: 'Notifications', category: 'Navigation', icon: Bell, href: '/notifications' },
    { title: 'Profile & Account', category: 'Navigation', icon: User, href: '/profile' },
    ...(user?.systemRole === 'SUPER_ADMIN'
      ? [{ title: 'Super Admin Portal', category: 'Navigation', icon: ShieldAlert, href: '/admin' }]
      : []),
  ];

  // Action items
  const actionItems = [
    {
      title: 'Create New Task',
      category: 'Actions',
      icon: Plus,
      action: () => router.push('/kanban'),
    },
    {
      title: 'Create New Project',
      category: 'Actions',
      icon: Plus,
      action: () => router.push('/projects'),
    },
    {
      title: 'Export Analytics CSV Report',
      category: 'Actions',
      icon: Download,
      action: () => {
        if (currentWorkspace?.id) {
          api
            .download(
              `/workspaces/${currentWorkspace.id}/analytics/export-csv`,
              `nexora-report-${currentWorkspace.slug || currentWorkspace.id}.csv`,
            )
            .catch((err) => console.error('CSV export failed:', err));
        }
      },
    },
    {
      title: theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
      category: 'Actions',
      icon: theme === 'dark' ? Sun : Moon,
      action: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    },
    {
      title: 'Sign Out of NEXORA',
      category: 'Account',
      icon: LogOut,
      action: () => {
        onClose();
        logout();
      },
    },
  ];

  // Task search results
  const taskResults = tasks
    .filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5)
    .map((t) => ({
      title: t.title,
      category: 'Tasks',
      subtitle: `${t.status} • ${t.priority}`,
      icon: CheckCircle2,
      action: () => router.push('/kanban'),
    }));

  // Project search results
  const projectResults = projects
    .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 4)
    .map((p) => ({
      title: p.name,
      category: 'Projects',
      subtitle: `${p.status} • ${p.progress}% Complete`,
      icon: FolderKanban,
      action: () => router.push(`/projects/${p.id}`),
    }));

  // Combined filtered items
  const filteredNav = navItems.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()));
  const filteredActions = actionItems.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()));

  const allItems = query
    ? [...taskResults, ...projectResults, ...filteredNav, ...filteredActions]
    : [...filteredActions, ...filteredNav];

  // Handle keyboard arrow navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (allItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (allItems.length || 1)) % (allItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = allItems[selectedIndex];
      if (selected) {
        if ('action' in selected && selected.action) {
          selected.action();
        } else if ('href' in selected && selected.href) {
          router.push(selected.href);
        }
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/70 backdrop-blur-md transition-all animate-fade-in">
      {/* Click outside to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Floating Modal Shell (Doppelrand) */}
      <div className="relative z-10 w-full max-w-2xl doppelrand-shell shadow-2xl">
        <div className="doppelrand-core bg-white dark:bg-slate-900 overflow-hidden">
          {/* Search Input Bar */}
          <div className="flex items-center px-4 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-slate-950/40">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search tasks, projects, actions, or jump to page..."
              className="w-full px-3 py-3.5 text-sm bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              ESC
            </kbd>
            <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-600 sm:hidden ml-2">
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Results List */}
          <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
            {allItems.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No matching results found for &ldquo;{query}&rdquo;
              </div>
            ) : (
              allItems.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`${item.category}-${item.title}-${idx}`}
                    onClick={() => {
                      if ('action' in item && item.action) {
                        item.action();
                      } else if ('href' in item && item.href) {
                        router.push(item.href);
                      }
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={cn(
                      'w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs text-left transition-all',
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200/80 dark:border-indigo-800/60'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent',
                    )}
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="truncate">
                        <div className="truncate font-semibold">{item.title}</div>
                        {'subtitle' in item && (
                          <div className="text-[10px] text-slate-400 font-normal leading-none mt-0.5">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {item.category}
                      </span>
                      {isSelected && <ArrowRight className="h-3.5 w-3.5 text-indigo-500" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Navigation Hints */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-slate-950/40 text-[11px] text-slate-400">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <kbd className="font-mono rounded border border-slate-200 dark:border-slate-800 px-1 py-0.2 text-[9px]">↑</kbd>
                <kbd className="font-mono rounded border border-slate-200 dark:border-slate-800 px-1 py-0.2 text-[9px]">↓</kbd>
                <span>Navigate</span>
              </span>
              <span className="flex items-center space-x-1">
                <kbd className="font-mono rounded border border-slate-200 dark:border-slate-800 px-1 py-0.2 text-[9px]">↵</kbd>
                <span>Select</span>
              </span>
            </div>
            <div className="flex items-center space-x-1 text-indigo-500 font-semibold text-[10px]">
              <Sparkles className="h-3 w-3" />
              <span>NEXORA Quick Command</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

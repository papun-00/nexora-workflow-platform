'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  KanbanSquare,
  Calendar,
  Zap,
  Files,
  BarChart3,
  Settings,
  ShieldAlert,
  ChevronDown,
  Plus,
  LogOut,
  Bell,
  User,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';

export function Sidebar() {
  const pathname = usePathname();
  const { user, currentWorkspace, workspaces, setCurrentWorkspace, refreshWorkspaces, logout } = useAuth();
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'Kanban Board', href: '/kanban', icon: KanbanSquare },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
    { name: 'Automations', href: '/automation', icon: Zap },
    { name: 'Documents', href: '/documents', icon: Files },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ];

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;
    setIsCreating(true);
    try {
      const created = await api.post('/workspaces', { name: newWorkspaceName.trim() });
      await refreshWorkspaces();
      setCurrentWorkspace(created);
      setIsCreateModalOpen(false);
      setNewWorkspaceName('');
    } catch (err: any) {
      alert(err.message || 'Failed to create workspace');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <aside
        className={cn(
          'relative flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-all duration-300 z-30',
          isCollapsed ? 'w-20' : 'w-64',
        )}
      >
        {/* Workspace Switcher Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4">
          {!isCollapsed && (
            <div className="relative flex-1 mr-2">
              <button
                onClick={() => setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen)}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                <div className="flex items-center space-x-2 truncate">
                  <div className="h-6 w-6 rounded-md bg-indigo-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                    {currentWorkspace?.name ? currentWorkspace.name[0] : 'N'}
                  </div>
                  <span className="truncate">{currentWorkspace?.name || 'My Workspace'}</span>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              {isWorkspaceMenuOpen && (
                <div className="absolute left-0 top-12 z-50 w-60 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-xl">
                  <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Workspaces
                  </div>
                  {workspaces.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        setCurrentWorkspace(w);
                        setIsWorkspaceMenuOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
                        currentWorkspace?.id === w.id && 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-medium',
                      )}
                    >
                      <span className="truncate">{w.name}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    onClick={() => {
                      setIsWorkspaceMenuOpen(false);
                      setIsCreateModalOpen(true);
                    }}
                    className="flex w-full items-center space-x-2 rounded-lg px-2.5 py-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 font-medium"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Workspace</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-700"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200',
                  isCollapsed && 'justify-center px-0',
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn('h-5 w-5 shrink-0', isActive && 'text-indigo-600 dark:text-indigo-400')} />
                {!isCollapsed && <span>{item.name}</span>}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
            <Link
              href="/settings"
              className={cn(
                'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900',
                pathname === '/settings' && 'bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white',
                isCollapsed && 'justify-center px-0',
              )}
            >
              <Settings className="h-5 w-5 shrink-0" />
              {!isCollapsed && <span>Settings</span>}
            </Link>

            {user?.systemRole === 'SUPER_ADMIN' && (
              <Link
                href="/admin"
                className={cn(
                  'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30',
                  pathname.startsWith('/admin') && 'bg-amber-100 dark:bg-amber-950/50',
                  isCollapsed && 'justify-center px-0',
                )}
              >
                <ShieldAlert className="h-5 w-5 shrink-0" />
                {!isCollapsed && <span>Super Admin</span>}
              </Link>
            )}
          </div>
        </div>

        {/* User Card & Logout */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between">
            <Link href="/profile" className={cn('flex items-center space-x-3 truncate', isCollapsed && 'justify-center')}>
              <Avatar name={user?.profile?.fullName || user?.email || 'User'} size="sm" />
              {!isCollapsed && (
                <div className="truncate text-left">
                  <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {user?.profile?.fullName || 'User'}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">{user?.email}</div>
                </div>
              )}
            </Link>

            {!isCollapsed && (
              <button
                onClick={() => logout()}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-red-600 transition-colors"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Create Workspace Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Workspace"
        description="Workspaces provide isolated environments for your team projects and workflows."
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Workspace Name
            </label>
            <Input
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              placeholder="e.g. Acme Innovations"
              className="mt-1"
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="default" type="submit" isLoading={isCreating}>
              Create Workspace
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

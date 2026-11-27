'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  PanelLeftClose,
  PanelLeft,
  Check,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ isMobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, currentWorkspace, workspaces, setCurrentWorkspace, refreshWorkspaces, logout } = useAuth();
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, shortcut: '⌘1' },
    { name: 'Projects', href: '/projects', icon: FolderKanban, shortcut: '⌘2' },
    { name: 'Kanban Board', href: '/kanban', icon: KanbanSquare, shortcut: '⌘3' },
    { name: 'Calendar', href: '/calendar', icon: Calendar, shortcut: '⌘4' },
    { name: 'Automations', href: '/automation', icon: Zap, shortcut: '⌘5' },
    { name: 'Documents', href: '/documents', icon: Files, shortcut: '⌘6' },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, shortcut: '⌘7' },
    { name: 'Notifications', href: '/notifications', icon: Bell, shortcut: '⌘8' },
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
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 lg:static flex flex-col border-r border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-slate-950/95 backdrop-blur-xl transition-all duration-300 ease-in-out',
          isCollapsed ? 'w-20' : 'w-64',
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Workspace Switcher Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 dark:border-white/[0.08] px-3.5">
          {isCollapsed ? (
            <div className="w-full flex items-center justify-center">
              <div className="h-8 w-8 rounded-xl overflow-hidden shadow-sm shadow-indigo-500/30">
                <Image src="/logo.png" alt="NEXORA" width={32} height={32} className="h-full w-full object-cover" />
              </div>
            </div>
          ) : (
            <div className="relative flex-1 mr-2">
              <button
                onClick={() => setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen)}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/[0.08]"
              >
                <div className="flex items-center space-x-2.5 truncate">
                  <div className="h-7 w-7 rounded-lg overflow-hidden shadow-sm shadow-indigo-500/30 shrink-0">
                    <Image src="/logo.png" alt="NEXORA" width={28} height={28} className="h-full w-full object-cover" />
                  </div>
                  <div className="truncate text-left">
                    <div className="truncate text-xs font-bold leading-tight text-slate-900 dark:text-slate-100">
                      {currentWorkspace?.name || 'My Workspace'}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 leading-none mt-0.5">
                      {currentWorkspace?.userRole || 'Admin'}
                    </div>
                  </div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1" />
              </button>

              {/* Workspace Selector Popover */}
              {isWorkspaceMenuOpen && (
                <div className="absolute left-0 top-12 z-50 w-64 rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 p-2 shadow-2xl card-bezel animate-fade-in">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Your Workspaces
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-1 my-1">
                    {workspaces.map((w) => {
                      const isSelected = currentWorkspace?.id === w.id;
                      return (
                        <button
                          key={w.id}
                          onClick={() => {
                            setCurrentWorkspace(w);
                            setIsWorkspaceMenuOpen(false);
                          }}
                          className={cn(
                            'flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors',
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-800/60'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60',
                          )}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <span className="h-5 w-5 rounded bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                              {w.name[0]}
                            </span>
                            <span className="truncate">{w.name}</span>
                          </div>
                          {isSelected && <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    onClick={() => {
                      setIsWorkspaceMenuOpen(false);
                      setIsCreateModalOpen(true);
                    }}
                    className="flex w-full items-center space-x-2 rounded-xl px-2.5 py-2 text-xs text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-semibold transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create New Workspace</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Collapse Sidebar Button (Hidden on Mobile) */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-1 select-none">
            {!isCollapsed && 'Navigation'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onMobileClose}
                className={cn(
                  'group flex items-center justify-between rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-semibold border border-indigo-200/80 dark:border-indigo-800/60 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900/60 dark:hover:text-slate-200',
                  isCollapsed && 'justify-center px-0',
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <div className="flex items-center space-x-3 truncate">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300',
                    )}
                  />
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                </div>

                {!isCollapsed && (
                  <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.shortcut}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-1 select-none">
              {!isCollapsed && 'System'}
            </div>

            <Link
              href="/settings"
              onClick={onMobileClose}
              className={cn(
                'flex items-center space-x-3 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900/60 transition-colors',
                pathname === '/settings' && 'bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white font-semibold',
                isCollapsed && 'justify-center px-0',
              )}
            >
              <Settings className="h-4 w-4 shrink-0 text-slate-400" />
              {!isCollapsed && <span>Workspace Settings</span>}
            </Link>

            {user?.systemRole === 'SUPER_ADMIN' && (
              <Link
                href="/admin"
                onClick={onMobileClose}
                className={cn(
                  'flex items-center space-x-3 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors',
                  pathname.startsWith('/admin') && 'bg-amber-100/70 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60',
                  isCollapsed && 'justify-center px-0',
                )}
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />
                {!isCollapsed && <span>Super Admin</span>}
              </Link>
            )}
          </div>
        </div>

        {/* User Card & Logout Footer */}
        <div className="border-t border-slate-200/80 dark:border-white/[0.08] p-3 bg-slate-50/50 dark:bg-slate-950/60">
          <div className="flex items-center justify-between">
            <Link
              href="/profile"
              onClick={onMobileClose}
              className={cn('flex items-center space-x-3 truncate group rounded-lg p-1 hover:bg-white dark:hover:bg-slate-900 transition-colors', isCollapsed && 'justify-center')}
            >
              <Avatar name={user?.profile?.fullName || user?.email || 'User'} size="sm" showStatus statusOnline />
              {!isCollapsed && (
                <div className="truncate text-left">
                  <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {user?.profile?.fullName || 'User'}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">{user?.email}</div>
                </div>
              )}
            </Link>

            {!isCollapsed && (
              <button
                onClick={() => logout()}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 transition-colors ml-2"
                title="Log out of NEXORA"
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
        description="Workspaces provide isolated multi-tenant environments for projects, files, and automations."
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
            <Button variant="gradient" type="submit" isLoading={isCreating}>
              Create Workspace
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

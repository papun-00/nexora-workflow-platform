'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Search, Sun, Moon, Bell, Menu, Sparkles, Command, Layers } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
  onOpenCommandPalette?: () => void;
}

export function Header({ onToggleMobileMenu, onOpenCommandPalette }: HeaderProps) {
  const { user, currentWorkspace } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-slate-950/80 px-4 sm:px-6 backdrop-blur-xl">
      {/* Left side: Mobile Toggle & Workspace Breadcrumb */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Mobile Sidebar Hamburger Button */}
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          aria-label="Open mobile navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Workspace Breadcrumb Pill */}
        <div className="flex items-center space-x-2 text-xs sm:text-sm">
          <div className="flex items-center space-x-2 px-2.5 py-1 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.06]">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {currentWorkspace?.name || 'Workspace'}
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {currentWorkspace?.userRole || 'Member'}
            </span>
          </div>
        </div>
      </div>

      {/* Center Search Pill (Desktop - Linear style) */}
      <div className="hidden md:flex items-center">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/80 dark:bg-slate-900/50 text-xs text-slate-400 hover:border-indigo-500/40 hover:text-slate-600 dark:hover:text-slate-300 transition-all shadow-sm w-72 text-left"
        >
          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="flex-1 text-left truncate">Search tasks, projects, automations...</span>
          <kbd className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 shadow-sm">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls: Sync Pill, Theme, Notifications, Avatar */}
      <div className="flex items-center space-x-2 sm:space-x-2.5">
        {/* Realtime Live Sync Pulse Badge */}
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold tracking-wide">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span>Live Sync</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          title="Toggle color theme"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications Icon Link */}
        <Link
          href="/notifications"
          className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-slate-950" />
        </Link>

        {/* Profile Avatar Link */}
        <Link href="/profile" className="pl-1">
          <Avatar
            name={user?.profile?.fullName || user?.email || 'User'}
            size="sm"
            showStatus
            statusOnline
          />
        </Link>
      </div>
    </header>
  );
}

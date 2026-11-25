'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Search, Sun, Moon, Bell, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Avatar } from '@/components/ui/avatar';

export function Header() {
  const { user, currentWorkspace } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-6 backdrop-blur-md">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-sm text-slate-500">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {currentWorkspace?.name || 'Workspace'}
          </span>
          <span>/</span>
          <span className="text-xs font-mono uppercase bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-indigo-600 dark:text-indigo-400">
            {currentWorkspace?.userRole || 'Member'}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Realtime Live Sync Badge */}
        <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Sync</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications Icon Link */}
        <Link
          href="/notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 transition-colors"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-slate-950" />
        </Link>

        {/* Profile Link */}
        <Link href="/profile">
          <Avatar name={user?.profile?.fullName || user?.email || 'User'} size="sm" />
        </Link>
      </div>
    </header>
  );
}

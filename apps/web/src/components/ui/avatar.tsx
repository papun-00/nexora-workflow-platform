import React from 'react';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showStatus?: boolean;
  statusOnline?: boolean;
}

export function Avatar({
  name,
  src,
  size = 'md',
  className,
  showStatus = false,
  statusOnline = true,
}: AvatarProps) {
  const initials = (name || 'User')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizeClasses = {
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm font-semibold',
  };

  const statusDotSizes = {
    sm: 'h-2 w-2 bottom-0 right-0',
    md: 'h-2.5 w-2.5 bottom-0 right-0',
    lg: 'h-3.5 w-3.5 bottom-0.5 right-0.5',
  };

  // Deterministic soft gradient from name
  const gradients = [
    'from-indigo-600 to-violet-600',
    'from-blue-600 to-cyan-600',
    'from-emerald-600 to-teal-600',
    'from-violet-600 to-purple-600',
    'from-amber-600 to-rose-600',
  ];
  const colorIndex = (name || 'U').charCodeAt(0) % gradients.length;

  return (
    <div className="relative inline-block shrink-0">
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn(
            'rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-800',
            sizeClasses[size],
            className,
          )}
        />
      ) : (
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-gradient-to-tr text-white font-bold tracking-wider shadow-sm select-none ring-1 ring-white/10',
            gradients[colorIndex],
            sizeClasses[size],
            className,
          )}
        >
          {initials}
        </div>
      )}

      {showStatus && (
        <span
          className={cn(
            'absolute rounded-full ring-2 ring-white dark:ring-slate-950',
            statusDotSizes[size],
            statusOnline ? 'bg-emerald-500' : 'bg-slate-400',
          )}
        />
      )}
    </div>
  );
}

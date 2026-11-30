'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Moon, Sun, ArrowRight, Menu, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const navLinks = [
    { label: 'Features', href: '/features' },
    { label: 'Solutions', href: '/solutions' },
    { label: 'Security', href: '/security' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 lg:px-8 pt-3 pb-2 pointer-events-none">
      <div className="max-w-7xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-slate-950/80 backdrop-blur-xl shadow-sm card-bezel pointer-events-auto">
        {/* Brand Logo with authentic NEXORA app icon */}
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl overflow-hidden shadow-sm shadow-indigo-500/25 group-hover:scale-105 transition-all duration-200">
            <Image
              src="/logo.png"
              alt="NEXORA Logo"
              width={32}
              height={32}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-800 dark:from-white dark:via-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
              NEXORA
            </span>
            <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60">
              SaaS
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links with subtle hover pills */}
        <nav className="hidden md:flex items-center space-x-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-1.5 rounded-lg transition-all duration-150',
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/40 font-semibold'
                    : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900/60',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Theme Toggle & Button-in-Button CTA */}
        <div className="flex items-center space-x-2 sm:space-x-2.5">
          {/* Theme Toggle Button */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center min-w-[32px] min-h-[32px]"
            aria-label="Toggle theme"
          >
            {mounted ? (
              theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
            ) : (
              <span className="inline-block h-4 w-4" />
            )}
          </button>

          <Link href="/login" className="hidden sm:inline-block">
            <Button variant="ghost" size="sm" className="h-8 text-xs font-medium px-3 text-slate-700 dark:text-slate-300">
              Sign In
            </Button>
          </Link>

          {/* Button-in-Button Launch App Affordance */}
          <Link href="/register">
            <button className="group relative inline-flex h-8 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 pl-3 pr-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:brightness-105 active:scale-[0.98] transition-all">
              <span>Launch App</span>
              <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-lg bg-white/20 text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-3 w-3" />
              </span>
            </button>
          </Link>

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className="md:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            aria-label="Toggle navigation"
          >
            {isMobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {isMobileNavOpen && (
        <div className="md:hidden mt-2 max-w-7xl mx-auto rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl p-4 space-y-3 shadow-2xl pointer-events-auto animate-fade-in card-bezel">
          <div className="flex flex-col space-y-1 text-xs font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileNavOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2">
            <Link href="/login" className="flex-1" onClick={() => setIsMobileNavOpen(false)}>
              <Button variant="outline" size="sm" className="w-full text-xs">
                Sign In
              </Button>
            </Link>
            <Link href="/register" className="flex-1" onClick={() => setIsMobileNavOpen(false)}>
              <Button variant="gradient" size="sm" className="w-full text-xs">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight,
  KanbanSquare,
  Zap,
  ShieldCheck,
  BarChart3,
  Users2,
  FolderLock,
  Sparkles,
  CheckCircle2,
  Lock,
  Layers,
  ChevronRight,
  FileText,
  Calendar,
  Cpu,
  RefreshCw,
  Terminal,
  Activity,
  Check,
  Clock,
  TrendingUp,
  Workflow,
  Shield,
  Layers3,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'kanban' | 'automation' | 'analytics'>('kanban');

  const faqItems = [
    {
      q: 'How does NEXORA enforce multi-tenant data isolation?',
      a: 'NEXORA applies strict workspace tenancy filters at the Prisma ORM layer on every single database transaction. All incoming requests validate the JWT bearer token and check workspace membership roles. Cross-tenant queries return 403 Forbidden with security audit logging.',
    },
    {
      q: 'What makes the automation engine event-driven?',
      a: 'NEXORA integrates BullMQ with Redis for background queue orchestration. When tasks are created or updated, domain events trigger rule evaluation matching Trigger → Condition → Action schemas, dispatching automated alerts and status updates reliably.',
    },
    {
      q: 'Is real-time synchronization supported across team members?',
      a: 'Yes. The backend utilizes Socket.IO WebSocket gateways room-scoped to workspace and project IDs. Drag-and-drop task moves on the Kanban board emit instant state updates that broadcast to all actively connected peers without page reloads.',
    },
    {
      q: 'How are passwords and session tokens secured?',
      a: 'Passwords are encrypted using Argon2id with 64MB memory cost, 3 iterations, and 4 threads. Authentication issues short-lived 15-minute JWT access tokens coupled with cryptographically hashed sliding refresh tokens that automatically detect reuse and revoke compromised sessions.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-32 bg-grid-pattern">
          {/* Subtle Ambient Radial Spotlights */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-indigo-500/12 via-violet-500/8 to-transparent blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Pill Header Badge with Glow Dot */}
            <div className="inline-flex items-center space-x-2.5 rounded-full border border-indigo-200/80 dark:border-white/[0.12] bg-white/70 dark:bg-slate-900/60 px-4 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 backdrop-blur-md mb-8 shadow-sm card-bezel">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
              </span>
              <span>NEXORA v1.0 Production SaaS</span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-slate-500 dark:text-slate-400 font-normal">One Platform. Every Workflow. Complete Control.</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.08] text-slate-950 dark:text-white">
              One Platform.{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                Every Workflow.
              </span>{' '}
              Complete Control.
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-normal">
              Centralized project lifecycle management, real-time drag-and-drop Kanban collaboration,
              event-driven automation pipelines, and zero-trust security — built as an integrated, high-performance web platform.
            </p>

            {/* CTA Buttons with Mechanical Button-in-Button Affordance */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="w-full sm:w-auto">
                <button className="group relative inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 pl-7 pr-2.5 text-sm font-semibold text-white shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:brightness-105 active:scale-[0.98] transition-all">
                  <span>Launch Your Workspace</span>
                  <span className="ml-3 inline-flex h-7 w-7 items-center justify-center rounded-xl bg-white/20 text-white transition-transform group-hover:translate-x-1">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-7 text-sm rounded-2xl font-semibold">
                  Sign In to Live Demo
                </Button>
              </Link>
            </div>

            {/* INTERACTIVE DASHBOARD PREVIEW IN CONCENTRIC DOPPELRAND FRAME */}
            <div className="mt-14 sm:mt-18 relative max-w-5xl mx-auto">
              {/* Outer Doppelrand Shell */}
              <div className="doppelrand-shell">
                {/* Inner Concentric Core */}
                <div className="doppelrand-core overflow-hidden">
                  {/* Top Bar with Live Tabs & Window Controls */}
                  <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-200 dark:border-white/[0.08] px-4 py-3 bg-slate-100/50 dark:bg-slate-900/80 gap-3">
                    <div className="flex items-center space-x-3 w-full sm:w-auto">
                      <div className="flex space-x-1.5">
                        <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                        <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                        <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono ml-2 truncate">
                        Acme Innovations / NEXORA Core Engine
                      </span>
                    </div>

                    {/* Interactive Tab Switchers */}
                    <div className="flex items-center rounded-xl p-1 bg-slate-200/60 dark:bg-slate-950/80 border border-slate-300/40 dark:border-white/[0.06]">
                      <button
                        onClick={() => setActiveTab('kanban')}
                        className={cn(
                          'flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all',
                          activeTab === 'kanban'
                            ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white',
                        )}
                      >
                        <KanbanSquare className="h-3.5 w-3.5" />
                        <span>Kanban</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('automation')}
                        className={cn(
                          'flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all',
                          activeTab === 'automation'
                            ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white',
                        )}
                      >
                        <Workflow className="h-3.5 w-3.5" />
                        <span>Automations</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('analytics')}
                        className={cn(
                          'flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all',
                          activeTab === 'analytics'
                            ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white',
                        )}
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        <span>Analytics</span>
                      </button>
                    </div>

                    {/* Live Sync Badge */}
                    <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Live WebSocket Sync</span>
                    </div>
                  </div>

                  {/* Tab Body Preview */}
                  <div className="p-4 sm:p-6 text-left bg-slate-950">
                    {/* TAB 1: KANBAN BOARD */}
                    {activeTab === 'kanban' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 animate-fade-in">
                        {/* Column 1: TODO */}
                        <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800/80 space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                            <div className="flex items-center space-x-2">
                              <span className="h-2 w-2 rounded-full bg-blue-500" />
                              <span>TO DO</span>
                            </div>
                            <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">3</span>
                          </div>

                          <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm hover:border-slate-600 transition-colors">
                            <div className="font-semibold text-slate-200">Architect JWT Token Rotation</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">URGENT</span>
                              <span className="text-slate-400">2 subtasks</span>
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm hover:border-slate-600 transition-colors">
                            <div className="font-semibold text-slate-200">Configure BullMQ Redis Queues</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">HIGH</span>
                              <span className="text-slate-400">1 subtask</span>
                            </div>
                          </div>
                        </div>

                        {/* Column 2: IN PROGRESS */}
                        <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800/80 space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                            <div className="flex items-center space-x-2">
                              <span className="h-2 w-2 rounded-full bg-purple-500" />
                              <span>IN PROGRESS</span>
                            </div>
                            <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">2</span>
                          </div>

                          <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm hover:border-slate-600 transition-colors">
                            <div className="font-semibold text-slate-200">WebSocket Live Kanban Sync</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/20">ACTIVE</span>
                              <span className="text-slate-400">Alex V.</span>
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm hover:border-slate-600 transition-colors">
                            <div className="font-semibold text-slate-200">Dark/Light Design System Tokens</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">MEDIUM</span>
                              <span className="text-slate-400">Sarah C.</span>
                            </div>
                          </div>
                        </div>

                        {/* Column 3: IN REVIEW */}
                        <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800/80 space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                            <div className="flex items-center space-x-2">
                              <span className="h-2 w-2 rounded-full bg-amber-500" />
                              <span>IN REVIEW</span>
                            </div>
                            <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">1</span>
                          </div>

                          <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm hover:border-slate-600 transition-colors">
                            <div className="font-semibold text-slate-200">Role-Based Access Guard Tests</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">AUDIT</span>
                              <span className="text-slate-400">Pass 9/9</span>
                            </div>
                          </div>
                        </div>

                        {/* Column 4: COMPLETED */}
                        <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800/80 space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                            <div className="flex items-center space-x-2">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              <span>COMPLETED</span>
                            </div>
                            <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">4</span>
                          </div>

                          <div className="rounded-lg bg-slate-800/80 p-3 border border-slate-700/40 text-xs space-y-2.5 opacity-85">
                            <div className="font-semibold text-slate-300 line-through">PostgreSQL Prisma 24 Models</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">VERIFIED</span>
                              <span className="text-slate-400">Completed</span>
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-800/80 p-3 border border-slate-700/40 text-xs space-y-2.5 opacity-85">
                            <div className="font-semibold text-slate-300 line-through">Argon2id Password Hashing</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">SECURED</span>
                              <span className="text-slate-400">Completed</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB 2: AUTOMATION WORKFLOW PREVIEW */}
                    {activeTab === 'automation' && (
                      <div className="space-y-4 animate-fade-in py-2">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                          <div>
                            <div className="text-sm font-bold text-white flex items-center space-x-2">
                              <Zap className="h-4 w-4 text-violet-400" />
                              <span>Active Pipeline: Auto-Promote Urgent Bugs to Sprint Lead</span>
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">Rule #NEX-AUTO-409 • Executed 38 times in past 24h</div>
                          </div>
                          <Badge variant="default" className="text-emerald-400 bg-emerald-500/10 border-emerald-500/30">
                            RUNNING
                          </Badge>
                        </div>

                        {/* Node Chain */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                          {/* Node 1: Trigger */}
                          <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/30 p-4 space-y-2">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-bold">1. TRIGGER</div>
                            <div className="text-xs font-semibold text-white">WHEN Task Priority = Urgent</div>
                            <div className="text-[11px] text-slate-400">Fired via TaskStateChangeEvent</div>
                          </div>

                          {/* Node 2: Condition */}
                          <div className="rounded-xl border border-violet-500/30 bg-violet-950/30 p-4 space-y-2">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-violet-400 font-bold">2. CONDITION</div>
                            <div className="text-xs font-semibold text-white">AND Status in [Backlog, ToDo]</div>
                            <div className="text-[11px] text-slate-400">Scoped to Active Workspace</div>
                          </div>

                          {/* Node 3: Action */}
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 space-y-2">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">3. ACTION</div>
                            <div className="text-xs font-semibold text-white">THEN Auto-Assign Lead & Notify</div>
                            <div className="text-[11px] text-slate-400">Dispatched via BullMQ Queue</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB 3: PRODUCTIVITY ANALYTICS */}
                    {activeTab === 'analytics' && (
                      <div className="space-y-4 animate-fade-in py-2">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Sprint Velocity</div>
                            <div className="text-xl font-bold text-white">94.8%</div>
                            <div className="text-[10px] text-emerald-400 flex items-center font-semibold">
                              <TrendingUp className="h-3 w-3 mr-1" /> +12% this week
                            </div>
                          </div>
                          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Tasks Completed</div>
                            <div className="text-xl font-bold text-white">128</div>
                            <div className="text-[10px] text-slate-400">Across 6 projects</div>
                          </div>
                          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Avg Cycle Time</div>
                            <div className="text-xl font-bold text-white">1.8d</div>
                            <div className="text-[10px] text-emerald-400 flex items-center font-semibold">
                              <TrendingUp className="h-3 w-3 mr-1" /> 24% faster
                            </div>
                          </div>
                          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1">
                            <div className="text-[10px] uppercase font-bold text-slate-400">Security Score</div>
                            <div className="text-xl font-bold text-emerald-400">100 / 100</div>
                            <div className="text-[10px] text-slate-400">Zero IDOR findings</div>
                          </div>
                        </div>

                        {/* Progress Bar Visualization */}
                        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                          <div className="flex justify-between text-xs font-semibold text-slate-300">
                            <span>Sprint Burndown Progression</span>
                            <span className="text-indigo-400 font-mono">82% on track</span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
                            <div className="bg-emerald-500 h-full w-[65%]" />
                            <div className="bg-indigo-500 h-full w-[17%]" />
                            <div className="bg-amber-500 h-full w-[10%]" />
                            <div className="bg-slate-700 h-full w-[8%]" />
                          </div>
                          <div className="flex items-center space-x-4 text-[10px] text-slate-400 pt-1">
                            <span className="flex items-center"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" /> Completed</span>
                            <span className="flex items-center"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mr-1" /> In Progress</span>
                            <span className="flex items-center"><span className="h-1.5 w-1.5 rounded-full bg-amber-500 mr-1" /> In Review</span>
                            <span className="flex items-center"><span className="h-1.5 w-1.5 rounded-full bg-slate-700 mr-1" /> Backlog</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CORE PLATFORM MODULES (DOPPELRAND BENTO GRID) */}
        <section className="py-24 border-t border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-slate-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                Unified SaaS Architecture
              </h2>
              <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                Everything Modern Engineering Teams Need
              </p>
              <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                NEXORA eliminates fragmented point solutions by unifying sprint planning, automated execution, security compliance, and organizational intelligence.
              </p>
            </div>

            {/* Concentric Double-Bezel Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Card 1: Kanban */}
              <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
                <div className="doppelrand-core p-6 space-y-4">
                  <div className="h-11 w-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 border border-indigo-200/60 dark:border-indigo-800/60">
                    <KanbanSquare className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Real-Time Kanban Boards</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Visual multi-column task pipeline with optimistic drag updates, multi-assignee tracking, checklist subtasks, and real-time WebSocket state broadcasting.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Backlog, To Do, In Progress, In Review, Done</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Priority tagging (Low, Medium, High, Urgent)</li>
                  </ul>
                </div>
              </div>

              {/* Card 2: Automation */}
              <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
                <div className="doppelrand-core p-6 space-y-4">
                  <div className="h-11 w-11 rounded-xl bg-violet-50 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4 border border-violet-200/60 dark:border-violet-800/60">
                    <Zap className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Event-Driven Automation</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Build autonomous Trigger → Condition → Action pipelines powered by BullMQ queues. Auto-assign tasks, promote statuses, and fire notifications.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Asynchronous BullMQ background worker queues</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Tamper-evident execution telemetry and logs</li>
                  </ul>
                </div>
              </div>

              {/* Card 3: Security */}
              <div className="doppelrand-shell group hover:scale-[1.01] transition-spring">
                <div className="doppelrand-core p-6 space-y-4">
                  <div className="h-11 w-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 border border-emerald-200/60 dark:border-emerald-800/60">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Zero-Trust Security Core</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Argon2id password hashing, rotating sliding refresh tokens, strict workspace tenant isolation, and immutable security audit logs on every API mutation.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Enforced multi-tenant SQL data isolation</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Role-based access control (Owner, Admin, Member)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ARCHITECTURAL METRICS / STATS SECTION */}
        <section className="py-20 border-t border-slate-200/90 dark:border-white/[0.08] bg-slate-100/50 dark:bg-slate-950/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Argon2id</div>
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Cryptographic Hash</div>
                <div className="text-[11px] text-slate-400">64MB memory cost, 3 iter</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">&lt; 15ms</div>
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">WebSocket Latency</div>
                <div className="text-[11px] text-slate-400">Socket.IO room broadcasts</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">24 Models</div>
                <div className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Prisma ORM Entities</div>
                <div className="text-[11px] text-slate-400">Normalized multi-tenant schema</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">100%</div>
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">IDOR Protected</div>
                <div className="text-[11px] text-slate-400">Enforced workspace tenancy</div>
              </div>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="py-24 border-t border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-slate-900/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                Technical Architecture FAQ
              </h2>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Engineering & Verification Answers
              </p>
            </div>

            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <div key={idx} className="doppelrand-shell">
                  <div className="doppelrand-core p-5 sm:p-6 space-y-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-start">
                      <span className="text-indigo-600 dark:text-indigo-400 mr-2.5 font-mono text-xs mt-0.5">0{idx + 1}.</span>
                      {item.q}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 pl-6 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

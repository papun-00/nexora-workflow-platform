'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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
} from 'lucide-react';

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
        <section className="relative overflow-hidden pt-20 pb-28 md:pt-32 md:pb-36 bg-grid-pattern">
          {/* Subtle Ambient Radial Spotlights */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-indigo-500/15 via-violet-500/10 to-transparent blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Pill Header Badge */}
            <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200/80 dark:border-white/[0.12] bg-white/70 dark:bg-slate-900/60 px-4 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 backdrop-blur-md mb-8 shadow-sm card-bezel">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
              <span>NEXORA v1.0 Production SaaS</span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-slate-500 dark:text-slate-400 font-normal">Next-Gen Workflow Intelligence</span>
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
            <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Centralized project lifecycle management, real-time drag-and-drop Kanban collaboration,
              event-driven automation pipelines, and zero-trust security — built as an integrated, high-performance web platform.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="w-full sm:w-auto">
                <Button variant="gradient" size="lg" className="w-full sm:w-auto h-12 px-8 text-base shadow-xl shadow-indigo-500/25">
                  Launch Your Workspace <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 text-base">
                  Sign In to Live Demo
                </Button>
              </Link>
            </div>

            {/* DASHBOARD PREVIEW MOCKUP */}
            <div className="mt-16 sm:mt-20 relative max-w-5xl mx-auto rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-white/40 dark:bg-slate-900/40 p-2 sm:p-3 shadow-2xl backdrop-blur-xl card-bezel">
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 sm:p-6 text-left">
                {/* Mock Window Header */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="flex space-x-1.5">
                      <div className="h-3 w-3 rounded-full bg-red-500/80" />
                      <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                      <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                    </div>
                    <span className="text-xs text-slate-400 font-mono ml-3">
                      Acme Innovations / NEXORA Core Engine
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Live Sync Connected</span>
                    </div>
                  </div>
                </div>

                {/* Mock Kanban Board Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {/* Column 1: TODO */}
                  <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>TO DO</span>
                      </div>
                      <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">3</span>
                    </div>

                    <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm">
                      <div className="font-semibold text-slate-200">Architect JWT Token Rotation</div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">URGENT</span>
                        <span className="text-slate-400">2 subtasks</span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm">
                      <div className="font-semibold text-slate-200">Configure BullMQ Redis Queues</div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">HIGH</span>
                        <span className="text-slate-400">1 subtask</span>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: IN PROGRESS */}
                  <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-purple-500" />
                        <span>IN PROGRESS</span>
                      </div>
                      <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">2</span>
                    </div>

                    <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm">
                      <div className="font-semibold text-slate-200">WebSocket Live Kanban Sync</div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/20">ACTIVE</span>
                        <span className="text-slate-400">Alex V.</span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm">
                      <div className="font-semibold text-slate-200">Dark/Light Design System Tokens</div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">MEDIUM</span>
                        <span className="text-slate-400">Sarah C.</span>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: IN REVIEW */}
                  <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 pb-2 border-b border-slate-800/60">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <span>IN REVIEW</span>
                      </div>
                      <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">1</span>
                    </div>

                    <div className="rounded-lg bg-slate-800/90 p-3 border border-slate-700/60 text-xs space-y-2.5 shadow-sm">
                      <div className="font-semibold text-slate-200">Role-Based Access Guard Tests</div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">AUDIT</span>
                        <span className="text-slate-400">Pass 9/9</span>
                      </div>
                    </div>
                  </div>

                  {/* Column 4: COMPLETED */}
                  <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800 space-y-3">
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
              </div>
            </div>
          </div>
        </section>

        {/* CORE PLATFORM MODULES (BENTO GRID) */}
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Card 1: Kanban */}
              <Card className="hover:border-indigo-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                    <KanbanSquare className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Real-Time Kanban Boards</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Visual multi-column task pipeline with optimistic drag updates, multi-assignee tracking, checklist subtasks, and real-time WebSocket state broadcasting.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Backlog, To Do, In Progress, In Review, Done</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Priority tagging (Low, Medium, High, Urgent)</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Card 2: Automation */}
              <Card className="hover:border-violet-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4">
                    <Zap className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Event-Driven Automation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Build autonomous Trigger → Condition → Action pipelines powered by BullMQ queues. Auto-assign tasks, promote statuses, and fire notifications.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Asynchronous BullMQ background worker queues</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Tamper-evident execution telemetry and logs</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Card 3: Security */}
              <Card className="hover:border-emerald-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Zero-Trust Security Core</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Argon2id password hashing, rotating sliding refresh tokens, strict workspace tenant isolation, and immutable security audit logs on every API mutation.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Enforced multi-tenant SQL data isolation</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Full audit logs with IP, user agent & timestamps</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Card 4: Analytics */}
              <Card className="hover:border-blue-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                    <BarChart3 className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Dynamic PostgreSQL Analytics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Live velocity computations aggregated directly from relational database rows. Interactive charts, team workload distribution, and CSV export.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Real-time completion velocity metrics</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> One-click CSV executive report export</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Card 5: Documents */}
              <Card className="hover:border-purple-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4">
                    <FileText className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Protected Document Vault</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    MIME-validated secure document storage with folder hierarchies, version tracking, and authenticated streaming access.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Protected file upload and download pipeline</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Traversal protection and filename sanitization</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Card 6: Calendar */}
              <Card className="hover:border-amber-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
                    <Calendar className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Milestone & Delivery Calendar</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
                    Visual month-by-month sprint delivery map. Prevent slipped deadlines by spotting task crunches and overdue items ahead of time.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Sprint timeline visualization with priority tags</li>
                    <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" /> Proactive deadline reminders and alerts</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ARCHITECTURAL SPECIFICATION TABLE */}
        <section className="py-20 border-t border-slate-200/90 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-950">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                Production Technology Stack
              </h2>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                Industry-Grade Engineering Standards
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-slate-900 overflow-hidden card-bezel shadow-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                    <Terminal className="h-5 w-5" />
                    <span>Frontend Architecture</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Framework</span>
                      <span className="font-semibold">Next.js 15 App Router</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Language</span>
                      <span className="font-semibold">TypeScript Strict Mode</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Styling & UI</span>
                      <span className="font-semibold">Tailwind CSS + shadcn/ui</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Data Visualization</span>
                      <span className="font-semibold">Recharts Responsive Charts</span>
                    </li>
                    <li className="flex items-center justify-between py-1">
                      <span className="text-slate-400">State & Realtime</span>
                      <span className="font-semibold">Context API + Socket.IO Client</span>
                    </li>
                  </ul>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-3 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                    <Cpu className="h-5 w-5" />
                    <span>Backend & Database Stack</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Backend Core</span>
                      <span className="font-semibold">Node.js + NestJS 11</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Primary Database</span>
                      <span className="font-semibold">PostgreSQL 16 Relational Engine</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">ORM Schema</span>
                      <span className="font-semibold">Prisma ORM (24 Relational Models)</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                      <span className="text-slate-400">Background Queues</span>
                      <span className="font-semibold">Redis + BullMQ Event Pipeline</span>
                    </li>
                    <li className="flex items-center justify-between py-1">
                      <span className="text-slate-400">Security & Hashing</span>
                      <span className="font-semibold">Argon2id + Sliding JWT Refresh</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="py-20 border-t border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-slate-900/40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                Technical FAQ
              </h2>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                Frequently Answered Questions
              </p>
            </div>

            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-5 card-bezel"
                >
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {item.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA BANNER */}
        <section className="py-20 bg-gradient-to-b from-indigo-950 via-slate-950 to-slate-950 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Ready to Upgrade Your Entire Team's Workflow?
            </h2>
            <p className="mt-4 text-indigo-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Experience the unified power of NEXORA today. Create your workspace, invite team members, and manage every project from start to finish.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="/register" className="w-full sm:w-auto">
                <Button variant="gradient" size="lg" className="w-full sm:w-auto h-12 px-8 shadow-xl shadow-indigo-500/30">
                  Get Started For Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 border-slate-700 hover:bg-slate-800 text-white">
                  Demo Login
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

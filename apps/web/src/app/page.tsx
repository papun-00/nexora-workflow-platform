'use client';

import React from 'react';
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
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-20 pb-28 md:pt-32 md:pb-36">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.25),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(79,70,229,0.2),rgba(10,15,29,0))]" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/80 dark:bg-indigo-950/40 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 backdrop-blur-md mb-8">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>Next-Generation Productivity Platform</span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-slate-500 dark:text-slate-400">Enterprise Ready</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1]">
              One Platform.{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                Every Workflow.
              </span>{' '}
              Complete Control.
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Centralized project intelligence, real-time Kanban collaboration, event-driven
              workflow automation, and military-grade security — integrated into a single seamless SaaS dashboard.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button variant="gradient" size="lg" className="w-full sm:w-auto h-12 px-8 text-base shadow-lg shadow-indigo-500/30">
                  Launch Your Workspace <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 text-base border-slate-300 dark:border-slate-800">
                  Explore Live Demo
                </Button>
              </Link>
            </div>

            {/* DASHBOARD PREVIEW MOCKUP */}
            <div className="mt-16 sm:mt-20 relative max-w-5xl mx-auto rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/50 p-2 shadow-2xl backdrop-blur-xl">
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 sm:p-6 text-left">
                {/* Mock header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <div className="h-3 w-3 rounded-full bg-amber-500" />
                    <div className="h-3 w-3 rounded-full bg-emerald-500" />
                    <span className="text-xs text-slate-400 font-mono ml-4">Acme Innovations / NEXORA Core Engine</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="success" className="text-[10px]">99.9% Uptime</Badge>
                    <Badge variant="default" className="text-[10px]">Real-time Sync Active</Badge>
                  </div>
                </div>

                {/* Mock Kanban Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                    <div className="flex items-center justify-between mb-3 text-xs font-semibold text-slate-400">
                      <span>TO DO (3)</span>
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                    </div>
                    <div className="rounded-lg bg-slate-800/90 p-3 shadow-sm border border-slate-700/60 text-xs space-y-2">
                      <div className="font-medium text-slate-200">Architect JWT Rotation</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="text-amber-400 font-semibold">URGENT</span>
                        <span>Dec 14</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                    <div className="flex items-center justify-between mb-3 text-xs font-semibold text-slate-400">
                      <span>IN PROGRESS (2)</span>
                      <span className="h-2 w-2 rounded-full bg-purple-500" />
                    </div>
                    <div className="rounded-lg bg-slate-800/90 p-3 shadow-sm border border-slate-700/60 text-xs space-y-2">
                      <div className="font-medium text-slate-200">WebSocket Live Kanban Sync</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="text-indigo-400 font-semibold">HIGH</span>
                        <span>Active Now</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                    <div className="flex items-center justify-between mb-3 text-xs font-semibold text-slate-400">
                      <span>IN REVIEW (1)</span>
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                    </div>
                    <div className="rounded-lg bg-slate-800/90 p-3 shadow-sm border border-slate-700/60 text-xs space-y-2">
                      <div className="font-medium text-slate-200">Dark/Light Design System</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="text-blue-400 font-semibold">MEDIUM</span>
                        <span>Sarah Chen</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                    <div className="flex items-center justify-between mb-3 text-xs font-semibold text-slate-400">
                      <span>COMPLETED (4)</span>
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    </div>
                    <div className="rounded-lg bg-slate-800/90 p-3 shadow-sm border border-slate-700/60 text-xs space-y-2 opacity-80">
                      <div className="font-medium text-slate-200 line-through">PostgreSQL Prisma Schema</div>
                      <div className="flex items-center justify-between text-[11px] text-emerald-400 font-semibold">
                        <span>VERIFIED</span>
                        <span>Done</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CORE PILLARS SECTION */}
        <section className="py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Architectural Superiority
              </h2>
              <p className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100">
                Engineered for Modern Engineering & Product Teams
              </p>
              <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
                Eliminate fragmented tools. NEXORA unifies your task pipeline, document repositories, team workload telemetry, and automation bots.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-indigo-500/50 transition-all">
                <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6">
                  <KanbanSquare className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Fluid Kanban Boards</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">
                  Drag-and-drop task manipulation broadcasted instantaneously across connected team members via real-time WebSockets.
                </p>
                <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2" /> Subtask tracking and checklist progress</li>
                  <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2" /> Multi-assignee support with avatar stacking</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-indigo-500/50 transition-all">
                <div className="h-12 w-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-6">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Workflow Automation</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">
                  Configure Trigger → Condition → Action pipelines. Automatically promote tasks, notify leads, and escalate urgent blockers.
                </p>
                <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2" /> Idempotent background job processing</li>
                  <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2" /> Complete execution audit logs & telemetry</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-indigo-500/50 transition-all">
                <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Security-First Architecture</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">
                  Argon2id password hashing, rotating refresh tokens, granular RBAC, and multi-tenant workspace data isolation.
                </p>
                <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2" /> Strict tenant isolation on every SQL query</li>
                  <li className="flex items-center"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2" /> Immutable security audit trail logging</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="py-20 bg-gradient-to-b from-indigo-950 to-slate-950 text-white text-center">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Ready to Upgrade Your Entire Team's Workflow?
            </h2>
            <p className="mt-4 text-indigo-200 text-base max-w-xl mx-auto">
              Get started with NEXORA in under 60 seconds. Create your first workspace, invite collaborators, and experience unified control.
            </p>
            <div className="mt-8 flex justify-center space-x-4">
              <Link href="/register">
                <Button variant="gradient" size="lg" className="h-12 px-8">
                  Get Started For Free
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

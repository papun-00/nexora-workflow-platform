import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  KanbanSquare,
  Zap,
  ShieldCheck,
  BarChart3,
  Files,
  Calendar,
  Users,
  Cpu,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: KanbanSquare,
      title: 'Real-Time Interactive Kanban Boards',
      badge: 'Real-time WebSocket',
      desc: 'Drag-and-drop workflow state changes with real-time WebSocket synchronization across all connected workspace peers. Optimistic UI updating guarantees instant responsiveness without lag.',
      highlights: [
        '5 Standardized Workflow Columns: Backlog, To Do, In Progress, In Review, Completed',
        'Subtask checklists with auto-calculated percentage progress',
        'Multi-assignee support with deterministic color-coded avatars',
        'Priority scoring: Low, Medium, High, and Urgent',
      ],
    },
    {
      icon: Zap,
      title: 'Trigger-Condition-Action Automation Engine',
      badge: 'BullMQ + Redis',
      desc: 'Configure autonomous background rules that listen to platform domain events, evaluate conditional criteria, and execute automated actions with zero manual friction.',
      highlights: [
        'Domain triggers: TASK_CREATED, STATUS_CHANGED, PRIORITY_CHANGED',
        'Conditional operators: EQUALS, CONTAINS, GREATER_THAN',
        'Automated actions: Auto-assign lead, dispatch notification, change status',
        'Asynchronous BullMQ worker queue processing with retry mechanics',
      ],
    },
    {
      icon: ShieldCheck,
      title: 'Zero-Trust Cryptographic Security',
      badge: 'Argon2id + JWT',
      desc: 'Defensive engineering at every layer: memory-hard password hashing, sliding refresh token rotation, strict multi-tenant workspace isolation, and tamper-evident audit trails.',
      highlights: [
        'Argon2id hashing (64MB memory, 3 iterations, 4 parallel threads)',
        '15-minute short-lived access tokens with rotating refresh tokens',
        'Automatic token reuse detection and instant session revocation',
        'Workspace ID scoped queries in Prisma ORM blocking cross-tenant leaks',
      ],
    },
    {
      icon: BarChart3,
      title: 'Dynamic PostgreSQL Analytics & Reporting',
      badge: 'Live SQL Aggregate',
      desc: 'Productivity metrics calculated dynamically from live database rows. Monitor sprint completion velocity, task distribution, team member workload, and export CSV reports.',
      highlights: [
        'Real-time task velocity calculations (created vs. completed)',
        'Status and priority distribution bar charts with interactive Recharts tooltips',
        'Team member workload and capacity allocation meters',
        'One-click CSV report export with streaming headers',
      ],
    },
    {
      icon: Files,
      title: 'Secure Document Vault & Repository',
      badge: 'MIME-Sanitized',
      desc: 'Centralized document repository with folder organization, version tracking, strict MIME validation, filename traversal sanitization, and authenticated file downloads.',
      highlights: [
        'Multi-format file upload support (PDF, DOCX, PNG, JPG, ZIP)',
        'Storage quota telemetry and folder hierarchy management',
        'Authenticated stream downloads preventing public URL exposure',
        'Complete upload audit logging with file hash verification',
      ],
    },
    {
      icon: Calendar,
      title: 'Sprint Milestones & Delivery Calendar',
      badge: 'Visual Roadmap',
      desc: 'Interactive monthly and weekly roadmap view tracking project milestones and individual task deadlines to proactively identify scheduling crunches.',
      highlights: [
        'Visual monthly calendar grid with month-by-month navigation',
        'Task deadline badges color-coded by priority level',
        'Project milestone tracking with progress bar completion states',
        'Overdue alerts highlighting tasks past designated due date',
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200/80 dark:border-white/[0.12] bg-white/70 dark:bg-slate-900/60 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 backdrop-blur-md mb-4 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Full-Spectrum Capabilities</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Complete Feature Matrix
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            Every module in NEXORA is engineered to work together natively — no clunky third-party plugins or fragmented browser extensions required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <Card key={i} className="hover:border-indigo-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-11 w-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="default" className="text-[10px] font-mono">
                      {f.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg leading-snug">{f.title}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 pt-0">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {f.desc}
                  </p>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    {f.highlights.map((h, hIdx) => (
                      <div key={hIdx} className="flex items-start text-xs text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link href="/register">
            <Button variant="gradient" size="lg" className="h-12 px-8 shadow-xl shadow-indigo-500/25">
              Experience the Full Platform <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

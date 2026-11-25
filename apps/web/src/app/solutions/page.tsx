import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  Rocket,
  Code2,
  Users2,
  Briefcase,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function SolutionsPage() {
  const personas = [
    {
      icon: Rocket,
      title: 'Fast-Moving Startups',
      subtitle: 'From Idea to Scaled Production',
      desc: 'Move fast without losing project context. Consolidate your sprint backlog, pitch decks, team deliverables, and automated notifications in one central hub.',
      benefits: [
        'Single source of truth for engineering & product',
        'Automated status updates reduce daily standup overhead',
        'Role-based access protects sensitive strategic documents',
      ],
    },
    {
      icon: Code2,
      title: 'Software Engineering Teams',
      subtitle: 'Sprint Velocity with Precision',
      desc: 'Built specifically with developer ergonomics in mind. Live WebSocket Kanban updates, task subtask checklists, and zero distraction.',
      benefits: [
        'Real-time multi-peer Kanban sync with optimistic updates',
        'Event-driven automation hooks for task escalations',
        'PostgreSQL-backed velocity charts and CSV export',
      ],
    },
    {
      icon: Briefcase,
      title: 'Project & Product Managers',
      subtitle: 'Complete Visibility and Control',
      desc: 'Track high-level milestone progress across cross-functional teams. Prevent slipped deadlines with intuitive delivery calendars and overdue alerts.',
      benefits: [
        'Multi-project progress tracking with health indicators',
        'Team workload distribution charts to avoid burnout',
        'Full audit logging for accountability and governance',
      ],
    },
    {
      icon: GraduationCap,
      title: 'Academic & Capstone Teams',
      subtitle: 'Research & Major Project Execution',
      desc: 'The gold standard for B.Tech CSE major projects. Clean modular monolithic architecture, industry-grade security, and comprehensive technical documentation.',
      benefits: [
        'Zero-trust cryptographic password security (Argon2id)',
        'Redis & BullMQ background job processing',
        'Swagger OpenAPI documentation for technical defense',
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
            <span>Tailored Workflows</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Solutions Built for High-Performance Teams
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            Whether you are building a startup, managing engineering sprints, or presenting an enterprise-grade major project, NEXORA adapts to your workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {personas.map((p, idx) => {
            const Icon = p.icon;
            return (
              <Card key={idx} className="hover:border-indigo-500/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center space-x-4 mb-3">
                    <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{p.title}</CardTitle>
                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 block mt-0.5">
                        {p.subtitle}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {p.desc}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    {p.benefits.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center text-xs text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-2 shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <Link href="/register">
            <Button variant="gradient" size="lg" className="h-12 px-8 shadow-xl shadow-indigo-500/25">
              Launch Your Workspace Today <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

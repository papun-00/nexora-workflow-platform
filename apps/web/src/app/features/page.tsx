import React from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { KanbanSquare, Zap, ShieldCheck, BarChart3, Files, Calendar, Users, Cpu } from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: KanbanSquare,
      title: 'Interactive Kanban Boards',
      desc: 'Drag-and-drop workflow state changes with real-time WebSocket synchronization across workspace members.',
    },
    {
      icon: Zap,
      title: 'Trigger-Condition-Action Automation',
      desc: 'Create intelligent workflow rules that auto-assign, escalate priorities, and post notifications without human delay.',
    },
    {
      icon: ShieldCheck,
      title: 'Cryptographic Security',
      desc: 'Argon2id hashing, secure refresh token rotation, strict workspace isolation, and immutable audit logging.',
    },
    {
      icon: BarChart3,
      title: 'Dynamic Analytics',
      desc: 'Computed in real-time from active PostgreSQL records: project completion rates, member workloads, and CSV exports.',
    },
    {
      icon: Files,
      title: 'Secure Document Repository',
      desc: 'MIME-validated, permission-scoped document storage with file versioning and protected access streaming.',
    },
    {
      icon: Calendar,
      title: 'Timeline & Milestone Calendar',
      desc: 'Visual monthly and weekly schedules mapping deadlines, sprint targets, and overdue alerts.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight">Enterprise Productivity Features</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            A complete suite of unified tools built to accelerate engineering velocity and project transparency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}

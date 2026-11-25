import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Layers, GraduationCap, Award, Code2, Server, Database, ShieldCheck, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200/80 dark:border-white/[0.12] bg-white/70 dark:bg-slate-900/60 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-4 shadow-sm">
            <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
            <span>Academic Capstone major project</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            About the NEXORA Platform
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Final-Year B.Tech Computer Science and Engineering Major Project — Designed, engineered, and hardened as an industry-standard production SaaS application.
          </p>
        </div>

        <div className="space-y-8">
          <Card className="p-6 sm:p-8">
            <h2 className="text-xl font-bold mb-4 flex items-center text-slate-900 dark:text-slate-100">
              <Code2 className="h-6 w-6 mr-3 text-indigo-600 dark:text-indigo-400" />
              Project Objective & Problem Statement
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-4">
              Modern engineering teams, startups, and academic labs frequently suffer from tool fragmentation. Task managers, spreadsheets, notification bots, and document repositories exist in isolated silos, causing context switching, lost deliverables, and zero visibility into project velocity.
            </p>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              NEXORA solves this by combining real-time drag-and-drop Kanban boards, event-driven workflow automation pipelines, milestone delivery calendars, and team workload analytics into one unified, multi-tenant web platform with zero-trust security.
            </p>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center text-slate-900 dark:text-slate-100">
              <Award className="h-6 w-6 mr-3 text-indigo-600 dark:text-indigo-400" />
              Key Technical Innovations & Engineering Stack
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-1.5">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 block">Frontend Architecture</span>
                <p className="text-slate-600 dark:text-slate-400">Next.js 15 App Router, React 19, TypeScript strict mode, Tailwind CSS, Lucide icons, Framer Motion, Recharts.</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-1.5">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 block">Backend Architecture</span>
                <p className="text-slate-600 dark:text-slate-400">NestJS 11 modular monolith, REST API, Socket.IO WebSockets, BullMQ background queues, Argon2id hashing.</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-1.5">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 block">Database Architecture</span>
                <p className="text-slate-600 dark:text-slate-400">PostgreSQL 16, Prisma ORM, 24 relational models, indexes, cascades, transactional integrity.</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-1.5">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 block">DevOps & Cloud</span>
                <p className="text-slate-600 dark:text-slate-400">Docker, Docker Compose, automated health checks, rate limiting, and OpenAPI Swagger documentation.</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Link href="/register">
            <Button variant="gradient" size="lg" className="h-12 px-8 shadow-xl shadow-indigo-500/25">
              Launch Live Workspace <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

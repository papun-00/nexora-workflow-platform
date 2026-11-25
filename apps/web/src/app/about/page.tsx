import React from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Layers, GraduationCap, Award, Code2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-4">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Academic Capstone Project</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">About NEXORA</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            B.Tech Computer Science and Engineering Final-Year Major Project — Designed, engineered, and hardened as an industry-standard production SaaS platform.
          </p>
        </div>

        <div className="space-y-8">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <Code2 className="h-6 w-6 mr-3 text-indigo-600" /> Project Objective & Scope
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              Modern engineering teams struggle with fragmented tools: task trackers, spreadsheets, automation scripts, and file storage are separated across disparate SaaS platforms.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              NEXORA combines real-time drag-and-drop Kanban boards, event-driven automation triggers, milestone tracking, team workload analytics, and secure document versioning into one cohesive, multi-tenant modular monolith.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <Award className="h-6 w-6 mr-3 text-indigo-600" /> Engineering Highlights
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">Frontend Engineering</span>
                Next.js 15 App Router, React 19, TypeScript strict mode, Tailwind CSS, Lucide icons, Framer Motion, Recharts.
              </div>
              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">Backend Engineering</span>
                NestJS 11 modular monolith, REST API, Socket.IO WebSockets, BullMQ background queues, Argon2id hashing.
              </div>
              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">Database Architecture</span>
                PostgreSQL, Prisma ORM, 24 relational models, indexes, cascades, transactional integrity.
              </div>
              <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">DevOps & Cloud</span>
                Docker, Docker Compose, automated health checks, rate limiting, and OpenAPI Swagger documentation.
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

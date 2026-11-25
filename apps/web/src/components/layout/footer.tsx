import React from 'react';
import Link from 'next/link';
import { Layers, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200/90 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-950 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
                <Layers className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                NEXORA
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Smart Workflow & Productivity Management Platform.
              One Platform. Every Workflow. Complete Control.
            </p>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Platform Modules
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Interactive Kanban</Link></li>
              <li><Link href="/features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Event-Driven Automation</Link></li>
              <li><Link href="/security" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Zero-Trust Security</Link></li>
              <li><Link href="/solutions" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Team Solutions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Documentation & Trust
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">About Major Project</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Evaluation Support</Link></li>
              <li><a href="http://localhost:4000/api/docs" target="_blank" rel="noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">OpenAPI / Swagger</a></li>
              <li><Link href="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Major Project Architecture
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Individual B.Tech Computer Science and Engineering Capstone major project.
            </p>
            <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] p-3 bg-white dark:bg-slate-900/60 text-[11px] text-slate-500 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-slate-200">Production SaaS Stack</div>
              <div className="text-slate-400">Next.js 15 • NestJS 11 • PostgreSQL • Redis • BullMQ • Argon2id</div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <div>© {new Date().getFullYear()} NEXORA Platform. Smart Workflow Management System.</div>
          <div className="flex items-center space-x-1 mt-2 sm:mt-0 font-medium">
            <span>Designed for peak engineering and organizational productivity</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

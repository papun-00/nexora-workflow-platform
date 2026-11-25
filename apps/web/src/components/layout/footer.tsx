import React from 'react';
import Link from 'next/link';
import { Layers, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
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
            <div className="flex items-center space-x-2 text-xs text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All systems fully operational</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/features" className="hover:text-indigo-600">Features</Link></li>
              <li><Link href="/solutions" className="hover:text-indigo-600">Kanban Board</Link></li>
              <li><Link href="/features" className="hover:text-indigo-600">Automation Engine</Link></li>
              <li><Link href="/security" className="hover:text-indigo-600">Security Architecture</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Resources
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-indigo-600">About NEXORA</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600">Support & Contact</Link></li>
              <li><a href="http://localhost:4000/api/docs" target="_blank" rel="noreferrer" className="hover:text-indigo-600">OpenAPI Documentation</a></li>
              <li><Link href="/terms" className="hover:text-indigo-600">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-indigo-600">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Academic major project
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              Final-Year B.Tech Computer Science and Engineering Major Capstone Project.
            </p>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-900 text-xs text-slate-500">
              <div className="font-medium text-slate-900 dark:text-slate-200">Production Stack</div>
              <div>Next.js 15 • NestJS 11 • PostgreSQL • Prisma • Redis • BullMQ • Argon2id</div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <div>© {new Date().getFullYear()} NEXORA Platform. All rights reserved.</div>
          <div className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Engineered with precision for peak productivity</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

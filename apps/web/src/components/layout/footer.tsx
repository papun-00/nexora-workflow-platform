import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Activity, Terminal, ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand & Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl overflow-hidden shadow-sm shadow-indigo-500/30">
                <Image src="/logo.png" alt="NEXORA Logo" width={32} height={32} className="h-full w-full object-cover" />
              </div>
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                NEXORA
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Smart Workflow & Productivity Management Platform.
              One Platform. Every Workflow. Complete Control.
            </p>
            {/* Live Operational Status Pill */}
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational</span>
              <span className="text-slate-400 font-normal">• 99.99%</span>
            </div>
          </div>

          {/* Module Links */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Platform Modules
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center group">
                  <span>Interactive Kanban</span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-slate-400" />
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center group">
                  <span>Event-Driven Automation</span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-slate-400" />
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center group">
                  <span>Zero-Trust Security</span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-slate-400" />
                </Link>
              </li>
              <li>
                <Link href="/solutions" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center group">
                  <span>Multi-Tenant Workspaces</span>
                  <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-slate-400" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Trust */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Documentation & Trust
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Capstone Architecture</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Evaluation Support</Link></li>
              <li><a href="http://localhost:4000/api/docs" target="_blank" rel="noreferrer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center">OpenAPI / Swagger <ArrowUpRight className="h-3 w-3 ml-1 text-slate-400" /></a></li>
              <li><Link href="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Doppelrand Architecture Badge */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              Major Project Architecture
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              Individual B.Tech Computer Science and Engineering Capstone major project.
            </p>
            <div className="doppelrand-shell p-1.5">
              <div className="doppelrand-core p-3 space-y-1.5 text-[11px] text-slate-500">
                <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-200">
                  <span>Stack Compliance</span>
                  <span className="text-[10px] font-mono text-emerald-500">100% PASS</span>
                </div>
                <div className="text-slate-400 leading-snug">
                  Next.js 15 • NestJS 11 • PostgreSQL • Redis • BullMQ • Argon2id
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Credits & Legal */}
        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <div>© {new Date().getFullYear()} NEXORA Platform. Smart Workflow Management System.</div>
          <div className="flex items-center space-x-1 mt-2 sm:mt-0 font-medium">
            <span>Precision engineered for individual and multi-tenant team productivity</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

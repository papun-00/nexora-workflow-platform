import React from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { ShieldCheck, FileText } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-16 sm:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200/80 dark:border-white/[0.12] bg-white/70 dark:bg-slate-900/60 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-4 shadow-sm">
            <FileText className="h-3.5 w-3.5 text-indigo-500" />
            <span>Legal Governance</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Terms of Service</h1>
          <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: November 2026 • NEXORA Smart Workflow Management Platform
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-sm card-bezel space-y-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using the NEXORA Smart Workflow & Productivity Management Platform, you agree to be bound by these Terms of Service. If you do not agree to all provisions, you may not access or use the application services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Workspace Tenancy & Data Privacy
            </h2>
            <p>
              NEXORA employs strict multi-tenant workspace architecture. Users are responsible for maintaining the confidentiality of their login credentials and are strictly prohibited from attempting to bypass workspace permission guards, tamper with foreign workspace IDs, or conduct unauthorized penetration testing.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Acceptable Use Policy
            </h2>
            <p>
              Users agree not to upload malicious executable files, scripts designed for directory traversal, or content that violates intellectual property laws. All uploaded documents undergo automated MIME validation and file extension filtering.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Service Availability & Audit Logging
            </h2>
            <p>
              All mutating API actions, authentication events, and administrative actions are logged with immutable security timestamps, IP addresses, and user agent identifiers to preserve data integrity and system auditability.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

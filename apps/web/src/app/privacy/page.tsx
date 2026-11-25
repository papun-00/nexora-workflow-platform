import React from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { ShieldCheck, Lock } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-16 sm:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 rounded-full border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-4 shadow-sm">
            <Lock className="h-3.5 w-3.5 text-emerald-500" />
            <span>Zero-Trust Privacy</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
          <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: November 2026 • NEXORA Smart Workflow Management Platform
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-sm card-bezel space-y-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Information We Collect
            </h2>
            <p>
              When you create an account on NEXORA, we collect your email address, full name, professional job title, and cryptographic password hash. We never store plain-text passwords. All credentials are encrypted using memory-hard Argon2id with 64MB memory cost.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Data Isolation & Tenant Boundaries
            </h2>
            <p>
              Your projects, tasks, Kanban boards, uploaded documents, and automation rules are strictly scoped to your authorized workspace ID. No third-party workspace or unauthorized user can view or query your organization data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Session Tokens & Cookies
            </h2>
            <p>
              NEXORA utilizes short-lived 15-minute JSON Web Tokens (JWT) for API authorization and cryptographically hashed sliding refresh tokens stored in memory. Session cookies are configured with HttpOnly, Secure, and SameSite attributes in production environments.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Data Export & Deletion
            </h2>
            <p>
              Workspace administrators may export their productivity data as standard CSV records or request complete deletion of workspace repositories, projects, and member associations at any time through workspace settings.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import React from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Shield, Key, Lock, Eye, FileCheck, RefreshCw } from 'lucide-react';

export default function SecurityPage() {
  const securityFeatures = [
    {
      icon: Key,
      title: 'Argon2id Cryptographic Hashing',
      desc: 'All user passwords are encrypted using memory-hard Argon2id (64MB memory cost, 3 iterations, 4 parallelism threads), rendering rainbow table and GPU brute-force attacks infeasible.',
    },
    {
      icon: RefreshCw,
      title: 'Sliding JWT Refresh Token Rotation',
      desc: 'Short-lived access tokens (15-minute expiration) coupled with cryptographically hashed single-use refresh tokens with automatic reuse detection and immediate session revocation.',
    },
    {
      icon: Lock,
      title: 'Multi-Tenant Workspace Isolation',
      desc: 'Workspace IDs are enforced at the database query level on every operation. Cross-workspace ID tampering is blocked by server-side guards and returns 403 Forbidden.',
    },
    {
      icon: Eye,
      title: 'Immutable Security Audit Logs',
      desc: 'Every mutating API call, login event, role change, and file upload is logged with timestamp, user ID, IP address, and user agent into a tamper-evident audit repository.',
    },
    {
      icon: FileCheck,
      title: 'Protected File Storage Pipeline',
      desc: 'Strict MIME-type validation, filename sanitization preventing directory traversal, and authenticated stream endpoints ensuring private documents are never exposed publicly.',
    },
    {
      icon: Shield,
      title: 'API Rate Limiting & Defense-in-Depth',
      desc: 'Throttling guards restrict brute-force login attempts and flood requests. Class-validator sanitizes all inputs against SQL injection and XSS payloads.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-4">
            <Shield className="h-3.5 w-3.5" />
            <span>Zero-Trust Architecture</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Security & Governance Specification</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Engineered from the ground up to satisfy enterprise compliance, data isolation, and defense-in-depth principles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {securityFeatures.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
                <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-6">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}

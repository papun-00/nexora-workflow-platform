import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Key, Lock, Eye, FileCheck, RefreshCw, Server, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SecurityPage() {
  const securityFeatures = [
    {
      icon: Key,
      title: 'Argon2id Cryptographic Password Hashing',
      tag: 'RFC 9106 Standard',
      desc: 'All user passwords undergo memory-hard Argon2id hashing configured with 64MB memory cost, 3 iterations, and 4 parallelism threads. This eliminates GPU-accelerated dictionary and rainbow table cracking attacks.',
    },
    {
      icon: RefreshCw,
      title: 'Sliding JWT Refresh Token Rotation',
      tag: 'Zero Session Tampering',
      desc: 'NEXORA issues short-lived 15-minute access tokens alongside cryptographically salted refresh tokens. Every token refresh generates a new refresh token and invalidates the previous one, automatically revoking sessions upon reuse detection.',
    },
    {
      icon: Lock,
      title: 'Strict Multi-Tenant Workspace Isolation',
      tag: 'Database-Level Scoping',
      desc: 'All database queries enforce workspace ID parameters via Prisma ORM. Cross-tenant tampering is blocked by NestJS interceptors and server-side RBAC guards, immediately returning 403 Forbidden with security audit logging.',
    },
    {
      icon: Eye,
      title: 'Immutable Security Audit Logs',
      tag: 'Non-Repudiation Trail',
      desc: 'Mutating actions, login attempts, user suspensions, role elevations, and file deletions are written to an append-only audit repository with timestamp, user ID, IP address, and user-agent metadata.',
    },
    {
      icon: FileCheck,
      title: 'Protected File Storage Pipeline',
      tag: 'Traversal-Resistant',
      desc: 'Strict MIME-type validation and filename sanitization prevent path traversal attacks. Uploaded assets are streamed through authenticated endpoints ensuring zero unauthenticated public exposure.',
    },
    {
      icon: Shield,
      title: 'Defense-in-Depth & Rate Limiting',
      tag: 'Brute-Force Shield',
      desc: 'Throttler guards restrict rapid authentication attempts. NestJS global ValidationPipes sanitize all incoming request bodies against SQL injection and cross-site scripting (XSS) payloads.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 rounded-full border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-4 shadow-sm">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            <span>Zero-Trust Architecture</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Security & Governance Architecture
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            Engineered from first principles to satisfy enterprise multi-tenancy requirements, strict data isolation, and cryptographic auditability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {securityFeatures.map((s, i) => {
            const Icon = s.icon;
            return (
              <Card key={i} className="hover:border-emerald-500/40 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Icon className="h-6 w-6" />
                    </div>
                    <Badge variant="success" className="text-[10px] font-mono">
                      {s.tag}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{s.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Audit Guarantee Card */}
        <div className="mt-16 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-8 shadow-sm card-bezel text-center max-w-3xl mx-auto space-y-4">
          <Server className="h-10 w-10 text-indigo-500 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Automated Security Verification & Test Suite
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Our backend includes automated Jest unit and integration tests verifying authorization guards, RBAC rules, task tenancy isolation, and automation trigger evaluation with 100% test pass rates.
          </p>
          <div className="pt-2">
            <Link href="/register">
              <Button variant="gradient" size="sm">
                Launch Secure Workspace <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

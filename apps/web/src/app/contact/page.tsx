'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, MessageSquare, Send, CheckCircle2, Sparkles, Building, Phone } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-16 sm:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200/80 dark:border-white/[0.12] bg-white/70 dark:bg-slate-900/60 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-4 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Evaluator & Support Desk</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Get in Touch</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
            Have questions regarding NEXORA architecture, deployment configuration, or major project presentation defense?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Details Card */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-6 shadow-sm card-bezel space-y-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Mail className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Direct Contact</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Reach out to the lead project architect for technical documentation or defense schedules.
              </p>
              <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                admin@nexora.io
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-6 shadow-sm card-bezel space-y-3">
              <div className="h-10 w-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Building className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Academic major project</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Department of Computer Science and Engineering, Final-Year Major Capstone.
              </p>
            </div>
          </div>

          {/* Form Card */}
          <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-slate-900 p-8 shadow-sm card-bezel">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Message Delivered Successfully!</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Thank you for reaching out. The project development team will review your inquiry shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      Your Name
                    </label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Evaluator / Reviewer Name"
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="reviewer@university.edu"
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Message / Inquiries
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className="mt-1 flex w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 p-3 text-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 transition-all"
                    placeholder="Inquire about system deployment, project defense, or capabilities..."
                    required
                  />
                </div>

                <Button type="submit" variant="gradient" className="w-full sm:w-auto h-10 px-7">
                  <Send className="mr-2 h-4 w-4" /> Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { User, Shield, CheckCircle2, Sparkles, KeyRound } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUserData } = useAuth();
  const [fullName, setFullName] = useState(user?.profile?.fullName || '');
  const [jobTitle, setJobTitle] = useState(user?.profile?.jobTitle || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [timezone, setTimezone] = useState(user?.profile?.timezone || 'UTC');
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (user?.profile) {
      setFullName(user.profile.fullName || '');
      setJobTitle(user.profile.jobTitle || '');
      setBio(user.profile.bio || '');
      setTimezone(user.profile.timezone || 'UTC');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);

    try {
      await api.patch('/users/profile', {
        fullName,
        jobTitle,
        bio,
        timezone,
      });
      await refreshUserData();
      setSavedSuccess(true);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      <div className="border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
          <Sparkles className="h-3.5 w-3.5" />
          <span>User Identity</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
          <User className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> User Profile & Identity
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your personal details, professional role, and regional timezone preferences.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center space-x-4 pb-4">
          <Avatar
            name={user?.profile?.fullName || user?.email || 'User'}
            size="lg"
            showStatus
            statusOnline
          />
          <div>
            <CardTitle className="text-base font-bold">
              {user?.profile?.fullName || 'User Profile'}
            </CardTitle>
            <span className="text-xs text-slate-400 font-mono">{user?.email}</span>
          </div>
        </CardHeader>

        <CardContent>
          {savedSuccess && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Profile changes saved successfully.</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Email Address (Immutable)
              </label>
              <Input
                value={user?.email || ''}
                disabled
                className="mt-1 bg-slate-50 dark:bg-slate-950 cursor-not-allowed opacity-75 font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Job Title
                </label>
                <Input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Lead Software Architect"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Professional Biography
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="mt-1 flex w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 p-2.5 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Brief summary of your responsibilities..."
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Timezone
              </label>
              <Input
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="flex justify-end pt-3">
              <Button variant="gradient" type="submit" isLoading={isSaving}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

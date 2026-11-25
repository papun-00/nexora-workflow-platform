'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { User, Shield, CheckCircle2 } from 'lucide-react';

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
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
          <User className="mr-2 h-6 w-6 text-indigo-600" /> User Profile & Identity
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your personal details, professional role and regional timezone preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          {savedSuccess && (
            <div className="mb-4 flex items-center space-x-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Profile changes saved successfully.</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Email Address (Immutable)
              </label>
              <Input value={user?.email || ''} disabled className="mt-1 bg-slate-50 dark:bg-slate-950 cursor-not-allowed opacity-75" />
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
                  placeholder="e.g. Lead Architect"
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
                className="mt-1 flex w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-sm"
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
              <Button variant="default" type="submit" isLoading={isSaving}>
                Save Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

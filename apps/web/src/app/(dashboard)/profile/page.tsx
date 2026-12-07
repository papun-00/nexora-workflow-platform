'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Shield,
  CheckCircle2,
  Sparkles,
  KeyRound,
  LogOut,
  AlertTriangle,
  Eye,
  EyeOff,
  Laptop,
  Lock,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUserData, logout } = useAuth();
  const [fullName, setFullName] = useState(user?.profile?.fullName || '');
  const [jobTitle, setJobTitle] = useState(user?.profile?.jobTitle || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [timezone, setTimezone] = useState(user?.profile?.timezone || 'UTC');
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Password Security state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState('');

  // Active Session Families state
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [revokingFamilyId, setRevokingFamilyId] = useState<string | null>(null);

  // Danger zone state
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const loadSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const list = await api.get<any[]>('/auth/sessions');
      setSessions(Array.isArray(list) ? list : []);
    } catch {
      setSessions([]);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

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
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess(false);

    if (newPassword.length < 8) {
      setPassError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError('New passwords do not match.');
      return;
    }

    setIsChangingPass(true);
    try {
      await api.patch('/users/password', {
        currentPassword,
        newPassword,
      });
      setPassSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPassSuccess(false), 5000);
    } catch (err: any) {
      setPassError(err.message || 'Failed to change password. Please check your current password.');
    } finally {
      setIsChangingPass(false);
    }
  };

  const handleDeactivate = async () => {
    setIsDeactivating(true);
    try {
      await api.post('/users/deactivate');
      logout();
    } catch (err: any) {
      alert(err.message || 'Failed to deactivate account.');
      setIsDeactivating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in pb-16">
      <div className="border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Account Settings</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
          <User className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> User Profile & Account
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your personal details, password security, active sessions, and account preferences.
        </p>
      </div>

      {/* 1. Profile Information */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="flex items-center space-x-4">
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
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-slate-400 font-mono">{user?.email}</span>
                <Badge variant={user?.systemRole === 'SUPER_ADMIN' ? 'destructive' : 'secondary'}>
                  {user?.systemRole || 'MEMBER'}
                </Badge>
              </div>
            </div>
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

      {/* 2. Password & Security */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-white/[0.05]">
          <div className="flex items-center space-x-2">
            <KeyRound className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <CardTitle className="text-base font-bold">Password & Authentication</CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Secure your account with Argon2id cryptographic hashing.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {passSuccess && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Password updated successfully. Other active sessions have been invalidated.</span>
            </div>
          )}

          {passError && (
            <div className="mb-4 flex items-center space-x-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{passError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Current Password
              </label>
              <div className="relative mt-1">
                <Input
                  type={showCurrentPass ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showCurrentPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  New Password
                </label>
                <div className="relative mt-1">
                  <Input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Confirm New Password
                </label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="mt-1"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="default" type="submit" isLoading={isChangingPass}>
                <Lock className="mr-2 h-4 w-4" /> Update Password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 3. Active Token-Family Sessions & Sign Out Management */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-white/[0.05]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Laptop className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <CardTitle className="text-base font-bold">Active Sessions & Token Families</CardTitle>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sliding refresh token rotation with automatic family-level replay protection.
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">
              {sessions.length} Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          {isLoadingSessions ? (
            <div className="py-4 text-xs text-slate-400 text-center">Loading active session families...</div>
          ) : sessions.length === 0 ? (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02]">
              <div className="flex items-center space-x-3">
                <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Laptop className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Current Web Session
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">{user?.email}</div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/40"
              >
                <LogOut className="h-3.5 w-3.5 mr-1.5" /> Sign Out
              </Button>
            </div>
          ) : (
            sessions.map((sess) => (
              <div
                key={sess.familyId}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02]"
              >
                <div className="flex items-center space-x-3 truncate">
                  <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                    <Laptop className="h-5 w-5" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{sess.deviceLabel || 'Web Session'}</span>
                      {sess.isCurrent && (
                        <Badge variant="success" className="text-[10px]">
                          Current
                        </Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      Family {sess.familyId.slice(0, 8)} • {sess.ipAddress} • Last active{' '}
                      {new Date(sess.lastUsedAt || sess.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={revokingFamilyId === sess.familyId}
                  onClick={async () => {
                    setRevokingFamilyId(sess.familyId);
                    try {
                      await api.delete(`/auth/sessions/${sess.familyId}`);
                      if (sess.isCurrent) {
                        await logout();
                      } else {
                        await loadSessions();
                      }
                    } catch (err: any) {
                      alert(err?.message || 'Failed to revoke session');
                    } finally {
                      setRevokingFamilyId(null);
                    }
                  }}
                  className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-rose-200 dark:border-rose-900/40 shrink-0 ml-2"
                >
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  {sess.isCurrent ? 'Sign Out' : 'Revoke'}
                </Button>
              </div>
            ))
          )}

          <div className="pt-2 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-white/[0.05]">
            <span>Need to exit everywhere? Revoke all token families across all devices.</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                try {
                  await api.delete('/auth/sessions');
                } catch {}
                await logout();
              }}
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-600"
            >
              Sign Out All Devices
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 4. Danger Zone */}
      <Card className="border-rose-200/80 dark:border-rose-900/40">
        <CardHeader className="pb-3 border-b border-rose-100 dark:border-rose-950/40 bg-rose-50/30 dark:bg-rose-950/10">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            <div>
              <CardTitle className="text-base font-bold text-rose-600 dark:text-rose-400">
                Danger Zone
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Permanent actions affecting your account access and workspace memberships.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Deactivate NEXORA Account
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-0.5">
                Revokes all active authentication tokens, removes workspace access, and disables login until re-enabled by an administrator.
              </p>
            </div>

            {showDeactivateConfirm ? (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeactivateConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeactivate}
                  isLoading={isDeactivating}
                >
                  Confirm Deactivate
                </Button>
              </div>
            ) : (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowDeactivateConfirm(true)}
              >
                Deactivate Account
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

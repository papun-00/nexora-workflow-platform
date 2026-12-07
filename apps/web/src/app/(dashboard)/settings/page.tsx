'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Settings, Users, UserPlus, Trash2, Shield, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const { currentWorkspace, refreshWorkspaces } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [isInviting, setIsInviting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadMembers();
  }, [currentWorkspace]);

  const loadMembers = async () => {
    try {
      const [workspace, logs] = await Promise.all([
        api.get(`/workspaces/${currentWorkspace?.id}`),
        api.get<any[]>(`/workspaces/${currentWorkspace?.id}/audit-logs`).catch(() => []),
      ]);
      setMembers(workspace.members || []);
      setAuditLogs(Array.isArray(logs) ? logs : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !currentWorkspace) return;

    setIsInviting(true);
    setActionSuccess(null);
    try {
      await api.post(`/workspaces/${currentWorkspace.id}/members`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setIsInviteModalOpen(false);
      setInviteEmail('');
      loadMembers();
      setActionSuccess('Workspace member successfully invited.');
    } catch (err: any) {
      alert(err.message || 'Invitation failed');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      await api.patch(`/workspaces/${currentWorkspace?.id}/members/${memberId}`, {
        role: newRole,
      });
      loadMembers();
      setActionSuccess('Member role updated.');
    } catch (err: any) {
      alert(err.message || 'Failed to update role');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member from the workspace?')) return;
    try {
      await api.delete(`/workspaces/${currentWorkspace?.id}/members/${memberId}`);
      setMembers(members.filter((m) => m.id !== memberId));
      setActionSuccess('Member removed from workspace.');
    } catch (err: any) {
      alert(err.message || 'Failed to remove member');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Governance & Access</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
          <Settings className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> Workspace Settings & Governance
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage member permissions, role-based access control, and workspace tenant isolation for {currentWorkspace?.name}.
        </p>
      </div>

      {actionSuccess && (
        <div className="flex items-center space-x-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Member Management Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-base font-bold flex items-center">
              <Users className="h-4 w-4 mr-2 text-indigo-500" /> Workspace Members ({members.length})
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">Control role-based access for workspace members.</p>
          </div>
          <Button variant="gradient" size="sm" onClick={() => setIsInviteModalOpen(true)}>
            <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Invite Member
          </Button>
        </CardHeader>

        <CardContent>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {members.map((m) => (
              <div key={m.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <Avatar name={m.user?.profile?.fullName || m.user?.email || 'User'} size="sm" showStatus statusOnline />
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-slate-100">
                      {m.user?.profile?.fullName || 'User'}
                    </div>
                    <div className="text-[11px] text-slate-400">{m.user?.email}</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <select
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.id, e.target.value)}
                    disabled={m.role === 'OWNER'}
                    className="h-8 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-2.5 text-xs text-slate-700 dark:text-slate-300 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="OWNER">Owner</option>
                    <option value="ADMIN">Admin</option>
                    <option value="MEMBER">Member</option>
                    <option value="VIEWER">Viewer</option>
                  </select>

                  {m.role !== 'OWNER' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMember(m.id)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Remove member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workspace Security Audit Log Viewer (RLS Enforced) */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-emerald-500" />
              <CardTitle className="text-base font-bold">Workspace Security Audit Trail</CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">
              PostgreSQL RLS Enforced
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Tenant-scoped immutable audit records restricted strictly to this workspace.
          </p>
        </CardHeader>
        <CardContent>
          {auditLogs.length === 0 ? (
            <div className="text-xs text-slate-400 italic py-4 text-center">
              No workspace audit events logged yet (Owner/Admin privilege required).
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-64 overflow-y-auto">
              {auditLogs.slice(0, 15).map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="truncate">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mr-2">
                      {log.action}
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {log.resource}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {log.user?.profile?.fullName || log.user?.email || 'System'} • {log.ipAddress || 'Internal'}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-900/40">
        <CardHeader>
          <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-4 w-4" />
            <CardTitle className="text-sm font-bold text-red-600 dark:text-red-400">Danger Zone</CardTitle>
          </div>
          <p className="text-xs text-slate-500">Irreversible actions regarding this workspace environment.</p>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-semibold block text-slate-800 dark:text-slate-200">Delete Workspace</span>
              Permanently delete all projects, Kanban cards, files, and automation triggers.
            </div>
            <Button variant="destructive" size="sm" onClick={() => alert('Only root Super Admin can permanently drop multi-tenant workspace schemas.')}>
              Delete Workspace
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invite Member Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite Member to Workspace"
        description="Add a collaborator with role-based permissions."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Member Email
            </label>
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@acme.com"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Assigned Role
            </label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ADMIN">Admin (Full Project Management)</option>
              <option value="MEMBER">Member (Task Authoring & Moves)</option>
              <option value="VIEWER">Viewer (Read-Only Telemetry)</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit" isLoading={isInviting}>
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

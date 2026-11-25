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
import { Settings, Users, UserPlus, Trash2, Shield } from 'lucide-react';

export default function SettingsPage() {
  const { currentWorkspace, refreshWorkspaces } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadMembers();
  }, [currentWorkspace]);

  const loadMembers = async () => {
    try {
      const workspace = await api.get(`/workspaces/${currentWorkspace?.id}`);
      setMembers(workspace.members || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !currentWorkspace) return;

    setIsInviting(true);
    try {
      await api.post(`/workspaces/${currentWorkspace.id}/members`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setIsInviteModalOpen(false);
      setInviteEmail('');
      loadMembers();
      alert('Member successfully added to workspace.');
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
    } catch (err: any) {
      alert(err.message || 'Failed to update role');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member from the workspace?')) return;
    try {
      await api.delete(`/workspaces/${currentWorkspace?.id}/members/${memberId}`);
      setMembers(members.filter((m) => m.id !== memberId));
    } catch (err: any) {
      alert(err.message || 'Failed to remove member');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
          <Settings className="mr-2 h-6 w-6 text-indigo-600" /> Workspace Settings & Access Control
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage member permissions, team roles, and administrative governance for {currentWorkspace?.name}.
        </p>
      </div>

      {/* Member Management Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-base font-bold flex items-center">
              <Users className="h-5 w-5 mr-2 text-indigo-500" /> Workspace Members ({members.length})
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">Control role-based access for workspace members.</p>
          </div>
          <Button variant="default" size="sm" onClick={() => setIsInviteModalOpen(true)}>
            <UserPlus className="mr-1.5 h-4 w-4" /> Invite Member
          </Button>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {members.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <Avatar name={m.user?.profile?.fullName || m.user?.email || 'User'} size="sm" />
                  <div>
                    <div className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                      {m.user?.profile?.fullName || 'User'}
                    </div>
                    <div className="text-[11px] text-slate-500">{m.user?.email}</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <select
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.id, e.target.value)}
                    disabled={m.role === 'OWNER'}
                    className="h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-xs text-slate-700 dark:text-slate-300 disabled:opacity-50"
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
                      className="h-8 text-red-500 hover:text-red-700"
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

      {/* Invite Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite Member to Workspace"
        description="Invited members will receive access to projects, kanban boards, and documents."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email Address</label>
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Workspace Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="ADMIN">Admin (Manage projects & members)</option>
              <option value="MEMBER">Member (Create and update tasks)</option>
              <option value="VIEWER">Viewer (Read-only access)</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="default" type="submit" isLoading={isInviting}>
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

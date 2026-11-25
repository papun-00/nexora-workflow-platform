'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ShieldAlert,
  Users,
  Building,
  Activity,
  UserCheck,
  UserX,
  FileText,
  Sparkles,
} from 'lucide-react';

export default function AdminPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.systemRole !== 'SUPER_ADMIN') return;
    loadAdminData();
  }, [user]);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [overviewData, usersData, logsData] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs'),
      ]);
      setOverview(overviewData);
      setUsersList(usersData);
      setAuditLogs(logsData.logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { isActive: !currentStatus });
      setUsersList(usersList.map((u) => (u.id === userId ? { ...u, isActive: !currentStatus } : u)));
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (user?.systemRole !== 'SUPER_ADMIN') {
    return (
      <div className="text-center py-20 animate-fade-in">
        <ShieldAlert className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Super Admin Access Required</h2>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Elevated platform administrator permissions are required to access root audit logs and user governance.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div className="inline-flex items-center space-x-2 text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Platform Root Administration</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
          <ShieldAlert className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-amber-500" /> Super Admin Control Center
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Platform-wide monitoring, user governance, and tamper-evident security audit log inspection.
        </p>
      </div>

      {/* Global Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 hover:border-indigo-500/40 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Registered Users</span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{overview?.totalUsers ?? 0}</div>
          <span className="text-xs text-emerald-500 font-semibold mt-1 block">{overview?.activeUsers ?? 0} active accounts</span>
        </Card>

        <Card className="p-4 hover:border-indigo-500/40 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Workspaces</span>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{overview?.totalWorkspaces ?? 0}</div>
          <span className="text-xs text-slate-400 mt-1 block">Multi-tenant domains</span>
        </Card>

        <Card className="p-4 hover:border-violet-500/40 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Projects</span>
          <div className="text-2xl font-extrabold text-violet-600 dark:text-violet-400 mt-1">{overview?.totalProjects ?? 0}</div>
          <span className="text-xs text-slate-400 mt-1 block">{overview?.totalTasks ?? 0} total tasks</span>
        </Card>

        <Card className="p-4 hover:border-amber-500/40 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Audit Trail Records</span>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{overview?.totalAuditLogs ?? 0}</div>
          <span className="text-xs text-slate-400 mt-1 block">Security events captured</span>
        </Card>
      </div>

      {/* Users Governance Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center">
            <Users className="h-4 w-4 mr-2 text-indigo-500" /> Platform User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-white/[0.08] text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">User</th>
                  <th className="py-2.5 px-3">System Role</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Registered</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                      <div>{u.profile?.fullName || 'User'}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{u.email}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant={u.systemRole === 'SUPER_ADMIN' ? 'destructive' : 'default'} className="text-[10px]">
                        {u.systemRole}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant={u.isActive ? 'success' : 'secondary'} className="text-[10px]">
                        {u.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {u.systemRole !== 'SUPER_ADMIN' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleStatus(u.id, u.isActive)}
                          className="h-7 text-xs"
                        >
                          {u.isActive ? 'Suspend' : 'Activate'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Security Audit Log Stream */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center">
            <FileText className="h-4 w-4 mr-2 text-amber-500" /> Real-Time Security Audit Stream
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-white/[0.08] text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Entity</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {auditLogs.slice(0, 10).map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{log.action}</td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{log.entityType} ({log.entityId?.slice(0, 8)}...)</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{log.ipAddress || '127.0.0.1'}</td>
                    <td className="py-2.5 px-3 text-slate-400 text-[11px]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

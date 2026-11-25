'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Zap, Plus, Play, CheckCircle2, AlertCircle, Trash2, ArrowRight } from 'lucide-react';

export default function AutomationPage() {
  const { currentWorkspace } = useAuth();
  const [rules, setRules] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New Rule Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [trigger, setTrigger] = useState('TASK_CREATED');
  const [conditionField, setConditionField] = useState('PRIORITY');
  const [conditionOperator, setConditionOperator] = useState('EQUALS');
  const [conditionValue, setConditionValue] = useState('URGENT');
  const [actionType, setActionType] = useState('SEND_NOTIFICATION');
  const [actionMessage, setActionMessage] = useState('Urgent task detected and prioritized.');

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadRules();
  }, [currentWorkspace]);

  const loadRules = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/workspaces/${currentWorkspace?.id}/automation/rules`);
      setRules(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async (ruleId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/workspaces/${currentWorkspace?.id}/automation/rules/${ruleId}`, {
        isActive: !currentStatus,
      });
      loadRules();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this automation rule?')) return;
    try {
      await api.delete(`/workspaces/${currentWorkspace?.id}/automation/rules/${ruleId}`);
      setRules(rules.filter((r) => r.id !== ruleId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !currentWorkspace) return;

    try {
      const created = await api.post(`/workspaces/${currentWorkspace.id}/automation/rules`, {
        name: name.trim(),
        description: description.trim() || undefined,
        trigger,
        conditions: [
          {
            field: conditionField,
            operator: conditionOperator,
            value: conditionValue,
          },
        ],
        actions: [
          {
            type: actionType,
            payload: {
              title: 'Automated Rule Execution',
              message: actionMessage,
            },
          },
        ],
      });

      setRules([created, ...rules]);
      setIsModalOpen(false);
      setName('');
      setDescription('');
    } catch (err: any) {
      alert(err.message || 'Failed to create automation rule');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
            <Zap className="mr-2 h-6 w-6 text-violet-600" /> Workflow Automation Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Construct Trigger → Condition → Action autonomous pipelines with BullMQ and event streams.
          </p>
        </div>

        <Button variant="default" size="sm" onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-1.5 h-4 w-4" /> Create Rule
        </Button>
      </div>

      {/* Rules List */}
      {isLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading automation rules...</div>
      ) : rules.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center bg-white dark:bg-slate-900/40">
          <Zap className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No automation rules configured</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Build your first autonomous bot to auto-assign tasks or send notifications.</p>
          <Button variant="gradient" size="sm" onClick={() => setIsModalOpen(true)}>
            Create Automation Rule
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <Card key={rule.id} className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-slate-900 dark:text-white text-base">{rule.name}</span>
                    <Badge variant={rule.isActive ? 'success' : 'secondary'} className="text-[10px]">
                      {rule.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      Executed {rule.executionCount ?? 0} times
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{rule.description || 'Custom event trigger rule'}</p>

                  {/* Flow Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                    <span className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-md font-mono">
                      WHEN {rule.trigger}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-md font-mono">
                      IF conditions match
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-md font-mono">
                      THEN execute action
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 sm:shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggle(rule.id, rule.isActive)}
                  >
                    {rule.isActive ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(rule.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Rule Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Trigger → Condition → Action Rule"
        description="Autonomous workflow execution engine with real-time idempotency."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Rule Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Auto-escalate Urgent Tasks"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">1. Trigger Event (WHEN)</label>
            <select
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="TASK_CREATED">Task Created</option>
              <option value="TASK_COMPLETED">Task Completed</option>
              <option value="TASK_STATUS_CHANGED">Task Status Changed</option>
              <option value="TASK_ASSIGNED">Task Assigned</option>
              <option value="PROJECT_CREATED">Project Created</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">2. Field</label>
              <select
                value={conditionField}
                onChange={(e) => setConditionField(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-2 text-xs"
              >
                <option value="PRIORITY">Priority</option>
                <option value="STATUS">Status</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Operator</label>
              <select
                value={conditionOperator}
                onChange={(e) => setConditionOperator(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-2 text-xs"
              >
                <option value="EQUALS">EQUALS</option>
                <option value="NOT_EQUALS">NOT EQUALS</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Value</label>
              <Input
                value={conditionValue}
                onChange={(e) => setConditionValue(e.target.value)}
                className="mt-1 text-xs"
                placeholder="URGENT"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">3. Action Type (THEN)</label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="SEND_NOTIFICATION">Send Instant Notification</option>
              <option value="UPDATE_PRIORITY">Set Priority to URGENT</option>
              <option value="ADD_COMMENT">Post Automated Comment</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Action Message Payload</label>
            <Input
              value={actionMessage}
              onChange={(e) => setActionMessage(e.target.value)}
              placeholder="Custom notification message..."
              className="mt-1"
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit">
              Save Automation Rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

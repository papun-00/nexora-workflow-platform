'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Zap, Plus, Play, CheckCircle2, AlertCircle, Trash2, ArrowRight, Sparkles, RefreshCw, Activity, Clock, ShieldCheck } from 'lucide-react';

export default function AutomationPage() {
  const { currentWorkspace } = useAuth();
  const [activeTab, setActiveTab] = useState<'rules' | 'executions'>('rules');
  const [rules, setRules] = useState<any[]>([]);
  const [executions, setExecutions] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadRules();
  }, [currentWorkspace]);

  const loadRules = async () => {
    setIsLoading(true);
    try {
      const [rulesData, execData, metricsData] = await Promise.all([
        api.get(`/workspaces/${currentWorkspace?.id}/automation/rules`),
        api.get(`/workspaces/${currentWorkspace?.id}/automation/executions`).catch(() => ({ items: [] })),
        api.get(`/workspaces/${currentWorkspace?.id}/automation/metrics`).catch(() => null),
      ]);
      setRules(Array.isArray(rulesData) ? rulesData : []);
      setExecutions(Array.isArray(execData?.items) ? execData.items : []);
      setMetrics(metricsData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualTrigger = async (ruleId: string) => {
    if (!currentWorkspace?.id) return;
    try {
      await api.post(`/workspaces/${currentWorkspace.id}/automation/rules/${ruleId}/trigger`, {});
      await loadRules();
      setActiveTab('executions');
    } catch (err: any) {
      alert(err?.message || 'Failed to trigger automation rule');
    }
  };

  const handleRetryExecution = async (executionId: string) => {
    if (!currentWorkspace?.id) return;
    try {
      await api.post(`/workspaces/${currentWorkspace.id}/automation/executions/${executionId}/retry`, {});
      await loadRules();
    } catch (err: any) {
      alert(err?.message || 'Failed to retry execution');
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

    setIsSubmitting(true);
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
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-violet-600 dark:text-violet-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Autonomous Orchestration</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
            <Zap className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-violet-600 dark:text-violet-400" /> Workflow Automation Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Construct Trigger → Condition → Action autonomous pipelines with BullMQ and event streams in {currentWorkspace?.name}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadRules}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="gradient" size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Rule
          </Button>
        </div>
      </div>

      {/* Queue Metrics Telemetry Strip */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <Card className="p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Queue Driver</div>
            <div className="font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-1 truncate">
              {metrics.driver}
            </div>
          </Card>
          <Card className="p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Runs</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {metrics.totalExecutions}
            </div>
          </Card>
          <Card className="p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Succeeded</div>
            <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {metrics.successCount}
            </div>
          </Card>
          <Card className="p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dead Letter</div>
            <div className="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
              {metrics.deadLetterCount}
            </div>
          </Card>
          <Card className="p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Latency</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {metrics.avgExecutionTimeMs}ms
            </div>
          </Card>
        </div>
      )}

      {/* Rules / Executions Tab Switcher */}
      <div className="flex items-center space-x-2 border-b border-slate-200/80 dark:border-white/[0.08] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'rules'
              ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800/60'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Workflow Rules ({rules.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('executions')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'executions'
              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Execution Monitor & Idempotency ({executions.length})
        </button>
      </div>

      {/* Rules List vs Execution Monitor */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-slate-500">
          <div className="h-6 w-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          Loading automation rules...
        </div>
      ) : activeTab === 'executions' ? (
        <div className="space-y-3">
          {executions.length === 0 ? (
            <Card className="p-10 text-center text-xs text-slate-500 border-dashed">
              <Activity className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              No durable job executions recorded yet. Click &ldquo;Test Run&rdquo; on any rule to verify idempotent execution.
            </Card>
          ) : (
            executions.map((exec) => (
              <Card key={exec.id} className="p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {exec.rule?.name || 'Workflow Execution'}
                      </span>
                      <Badge
                        variant={
                          exec.status === 'SUCCESS'
                            ? 'success'
                            : exec.deadLettered || exec.status === 'FAILED'
                              ? 'destructive'
                              : 'warning'
                        }
                        className="text-[10px]"
                      >
                        {exec.status}
                      </Badge>
                      <span className="text-[11px] font-mono text-slate-400">
                        Attempts {exec.attemptCount}/{exec.maxAttempts} • {exec.executionTimeMs}ms
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Job ID: {exec.bullJobId || exec.id} • {new Date(exec.createdAt).toLocaleString()}
                    </div>
                    {exec.error && (
                      <div className="text-xs text-rose-500 font-medium mt-1">
                        Error: {exec.error}
                      </div>
                    )}
                  </div>

                  {exec.status !== 'SUCCESS' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRetryExecution(exec.id)}
                      className="h-8 text-xs shrink-0"
                    >
                      <RefreshCw className="h-3 w-3 mr-1.5" /> Idempotent Retry
                    </Button>
                  )}
                </div>

                {exec.actionExecutions && exec.actionExecutions.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
                    {exec.actionExecutions.map((act: any) => (
                      <div
                        key={act.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-white/[0.05]"
                      >
                        <div className="flex items-center space-x-2">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            Action #{act.actionIndex + 1}: {act.actionType}
                          </span>
                          <Badge variant={act.status === 'SUCCESS' ? 'success' : 'destructive'} className="text-[9px]">
                            {act.status}
                          </Badge>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400">
                          Idempotency: {act.idempotencyKey.slice(0, 16)}…
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      ) : rules.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <Zap className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No automation rules configured</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Build your first autonomous bot to auto-assign tasks or send notifications.</p>
          <Button variant="gradient" size="sm" onClick={() => setIsModalOpen(true)}>
            Create Automation Rule
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <Card key={rule.id} className="p-5 hover:border-violet-500/40 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-slate-900 dark:text-white text-base">{rule.name}</span>
                    <Badge variant={rule.isActive ? 'success' : 'secondary'} className="text-[10px]">
                      {rule.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                    <span className="text-xs text-slate-400 font-mono">
                      Executed {rule.executionCount ?? 0} times
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{rule.description || 'Custom event trigger rule'}</p>

                  {/* Flow Diagram Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 font-mono font-medium">
                      Trigger: {rule.trigger}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 font-mono font-medium">
                      If: {rule.conditions?.[0]?.field || 'PRIORITY'} {rule.conditions?.[0]?.operator || 'EQUALS'} {rule.conditions?.[0]?.value || 'URGENT'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 font-mono font-medium">
                      Then: {rule.actions?.[0]?.type || 'SEND_NOTIFICATION'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleManualTrigger(rule.id)}
                    className="h-8 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                    title="Execute rule immediately with durable idempotency key"
                  >
                    <Play className="h-3 w-3 mr-1" /> Test Run
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggle(rule.id, rule.isActive)}
                    className="h-8 text-xs font-semibold"
                  >
                    {rule.isActive ? 'Pause Rule' : 'Activate'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(rule.id)}
                    className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* New Rule Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Construct Workflow Automation Rule"
        description="Autonomous execution engine powered by BullMQ background event workers."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Rule Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Escalate Urgent Tasks"
              className="mt-1"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Trigger Event
            </label>
            <select
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="TASK_CREATED">When Task is Created</option>
              <option value="STATUS_CHANGED">When Status is Changed</option>
              <option value="PRIORITY_CHANGED">When Priority is Changed</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Condition Field
              </label>
              <select
                value={conditionField}
                onChange={(e) => setConditionField(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-2 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="PRIORITY">Priority</option>
                <option value="STATUS">Status</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Operator
              </label>
              <select
                value={conditionOperator}
                onChange={(e) => setConditionOperator(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-slate-900 px-2 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="EQUALS">Equals</option>
                <option value="NOT_EQUALS">Does Not Equal</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Value
              </label>
              <Input
                value={conditionValue}
                onChange={(e) => setConditionValue(e.target.value)}
                className="mt-1 h-10 text-xs"
                placeholder="URGENT"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Notification Payload
            </label>
            <Input
              value={actionMessage}
              onChange={(e) => setActionMessage(e.target.value)}
              className="mt-1"
              placeholder="Message to post to team leads..."
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit" isLoading={isSubmitting}>
              Deploy Rule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

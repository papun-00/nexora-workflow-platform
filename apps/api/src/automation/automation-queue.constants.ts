import * as crypto from 'crypto';

export const AUTOMATION_QUEUE = 'nexora-automation';
export const AUTOMATION_JOB_NAME = 'execute-rule';

/**
 * BullMQ v5 prohibits colons `:` in custom jobIds; underscores keep job IDs deterministic & valid.
 */
export function buildDeterministicJobId(
  workspaceId: string,
  ruleId: string,
  executionId: string,
): string {
  return `ws_${workspaceId}_rule_${ruleId}_exec_${executionId}`;
}

/**
 * Generates a collision-resistant SHA-256 idempotency key per workspace, workflow rule,
 * execution run, action index, and action type so retries/concurrent workers never double-apply side effects.
 */
export function buildActionIdempotencyKey(
  workspaceId: string,
  ruleId: string,
  executionId: string,
  actionIndex: number,
  actionType: string,
): string {
  const raw = `${workspaceId}:${ruleId}:${executionId}:${actionIndex}:${actionType}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

import { AsyncLocalStorage } from 'async_hooks';

export interface TenantExecutionContext {
  workspaceId?: string;
  userId?: string;
  correlationId?: string;
  isSuperAdmin?: boolean;
}

export const tenantContextStorage = new AsyncLocalStorage<TenantExecutionContext>();

export function getCurrentTenantContext(): TenantExecutionContext | undefined {
  return tenantContextStorage.getStore();
}

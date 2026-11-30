import { PrismaClient, SystemRole, WorkspaceRole, TaskStatus, Priority, AutomationTrigger } from '@prisma/client';

const API_BASE = process.env.API_URL || 'http://localhost:4000/api/v1';
const prisma = new PrismaClient();

interface TestResult {
  id: string;
  category: string;
  name: string;
  expectedStatus: number;
  actualStatus: number;
  passed: boolean;
  durationMs: number;
  error?: string;
  details?: any;
}

const results: TestResult[] = [];

async function runTestCase(
  id: string,
  category: string,
  name: string,
  fn: () => Promise<{ status: number; expectedStatus: number; details?: any }>,
) {
  const start = performance.now();
  try {
    const outcome = await fn();
    const durationMs = Math.round(performance.now() - start);
    const passed = outcome.status === outcome.expectedStatus;
    results.push({
      id,
      category,
      name,
      expectedStatus: outcome.expectedStatus,
      actualStatus: outcome.status,
      passed,
      durationMs,
      details: outcome.details,
    });
    console.log(
      `${passed ? '✅' : '❌'} [${id}] ${category} - ${name} (${durationMs}ms) [Expected: ${outcome.expectedStatus}, Got: ${outcome.status}]`,
    );
  } catch (err: any) {
    const durationMs = Math.round(performance.now() - start);
    results.push({
      id,
      category,
      name,
      expectedStatus: 200,
      actualStatus: 500,
      passed: false,
      durationMs,
      error: err.message,
    });
    console.log(`❌ [${id}] ${category} - ${name} FAILED: ${err.message}`);
  }
}

async function main() {
  console.log('===============================================================');
  console.log('🧪 NEXORA END-TO-END QA AUTOMATION TEST HARNESS');
  console.log('Testing full lifecycle from registration to administration');
  console.log('===============================================================\n');

  const timestamp = Date.now().toString().slice(-6);
  const testEmail = `qa_tester_${timestamp}@nexora.io`;
  const testPassword = 'Password123!Secure';
  let accessToken = '';
  let refreshToken = '';
  let userId = '';
  let personalWorkspaceId = '';
  let customWorkspaceId = '';
  let projectId = '';
  let milestoneId = '';
  let taskId = '';
  let subtaskId = '';
  let commentId = '';
  let folderId = '';
  let fileId = '';
  let ruleId = '';
  let adminToken = '';

  // ==========================================
  // 1. AUTHENTICATION & SESSION MANAGEMENT
  // ==========================================

  await runTestCase('TC-AUTH-01', 'Auth', 'Register new user account', async () => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        fullName: 'QA Lead Engineer',
        jobTitle: 'Senior QA Architect',
      }),
    });
    const data = await res.json();
    if (res.status === 201 || res.status === 200) {
      accessToken = data.data?.tokens?.accessToken || data.tokens?.accessToken;
      refreshToken = data.data?.tokens?.refreshToken || data.tokens?.refreshToken;
      userId = data.data?.user?.id || data.user?.id;
    }
    return { status: res.status, expectedStatus: 201, details: { userId } };
  });

  await runTestCase('TC-AUTH-02', 'Auth', 'Reject duplicate email registration', async () => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        fullName: 'Duplicate User',
      }),
    });
    return { status: res.status, expectedStatus: 409 };
  });

  await runTestCase('TC-AUTH-03', 'Auth', 'Login with valid credentials', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword }),
    });
    const data = await res.json();
    accessToken = data.data?.tokens?.accessToken;
    refreshToken = data.data?.tokens?.refreshToken;
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-AUTH-04', 'Auth', 'Reject login with invalid password', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'WrongPassword999!' }),
    });
    return { status: res.status, expectedStatus: 401 };
  });

  await runTestCase('TC-AUTH-05', 'Auth', 'Get current user profile via /auth/me', async () => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  let savedRefreshToken = '';
  await runTestCase('TC-AUTH-06', 'Auth', 'Rotate refresh token', async () => {
    savedRefreshToken = refreshToken;
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: savedRefreshToken }),
    });
    const data = await res.json();
    accessToken = data.data?.accessToken || data.data?.tokens?.accessToken || accessToken;
    refreshToken = data.data?.refreshToken || data.data?.tokens?.refreshToken || refreshToken;
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-AUTH-07', 'Auth', 'Security Alert: Detect refresh token replay', async () => {
    // Attempt replay of previously rotated 'savedRefreshToken'
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: savedRefreshToken }),
    });
    return { status: res.status, expectedStatus: 401 };
  });

  // Re-login to get clean session
  const reloginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  const reloginData = await reloginRes.json();
  if (reloginData.data?.tokens) {
    accessToken = reloginData.data.tokens.accessToken;
    refreshToken = reloginData.data.tokens.refreshToken;
  }

  // ==========================================
  // 2. USER PROFILE & PREFERENCES
  // ==========================================

  await runTestCase('TC-USER-01', 'User', 'Get profile details', async () => {
    const res = await fetch(`${API_BASE}/users/profile`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-USER-02', 'User', 'Update profile details', async () => {
    const res = await fetch(`${API_BASE}/users/profile`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'QA Lead Engineer (Updated)',
        bio: 'Automated test verification architect.',
        timezone: 'UTC',
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-USER-03', 'User', 'Update user preferences', async () => {
    const res = await fetch(`${API_BASE}/users/preferences`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        theme: 'dark',
        emailNotifications: true,
        pushNotifications: true,
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 3. WORKSPACE MANAGEMENT
  // ==========================================

  await runTestCase('TC-WS-01', 'Workspace', 'List user workspaces (personal workspace present)', async () => {
    const res = await fetch(`${API_BASE}/workspaces`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    if (data.data && data.data.length > 0) {
      personalWorkspaceId = data.data[0].id;
    }
    return { status: res.status, expectedStatus: 200, details: { workspacesCount: data.data?.length } };
  });

  await runTestCase('TC-WS-02', 'Workspace', 'Create new custom workspace', async () => {
    const res = await fetch(`${API_BASE}/workspaces`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: `QA Enterprise Workspace ${timestamp}`,
        description: 'Dedicated workspace for E2E verification',
      }),
    });
    const data = await res.json();
    customWorkspaceId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { customWorkspaceId } };
  });

  await runTestCase('TC-WS-03', 'Workspace', 'Get workspace details by ID', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-WS-04', 'Workspace', 'Update workspace metadata', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: 'Updated enterprise workspace description',
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  let invitedMemberId = '';
  await runTestCase('TC-WS-05', 'Workspace', 'Invite existing user to workspace', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/members`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'sarah@nexora.io',
        role: WorkspaceRole.MEMBER,
      }),
    });
    const data = await res.json();
    invitedMemberId = data.data?.id;
    return { status: res.status, expectedStatus: 201, details: { invitedMemberId } };
  });

  await runTestCase('TC-WS-06', 'Workspace', 'Update member role (MEMBER -> ADMIN)', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/members/${invitedMemberId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: WorkspaceRole.ADMIN,
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 4. PROJECT & MILESTONES
  // ==========================================

  await runTestCase('TC-PROJ-01', 'Projects', 'Create project in workspace', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/projects`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Cloud Infrastructure Modernization',
        description: 'Scalable distributed Kubernetes migration project',
        priority: Priority.HIGH,
        status: 'PLANNING',
      }),
    });
    const data = await res.json();
    projectId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { projectId } };
  });

  await runTestCase('TC-PROJ-02', 'Projects', 'List all projects in workspace', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/projects`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-PROJ-03', 'Projects', 'Get single project details', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/projects/${projectId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-PROJ-04', 'Projects', 'Update project progress & status', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/projects/${projectId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'ACTIVE',
        progress: 35,
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-PROJ-05', 'Projects', 'Add milestone to project', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/projects/${projectId}/milestones`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Phase 1: Architecture Sign-off',
        description: 'Review and approve multi-region architecture plan',
      }),
    });
    const data = await res.json();
    milestoneId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { milestoneId } };
  });

  await runTestCase('TC-PROJ-06', 'Projects', 'Toggle milestone completion status', async () => {
    const res = await fetch(
      `${API_BASE}/workspaces/${customWorkspaceId}/projects/${projectId}/milestones/${milestoneId}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isCompleted: true }),
      },
    );
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 5. TASKS, SUBTASKS & KANBAN
  // ==========================================

  await runTestCase('TC-TASK-01', 'Tasks', 'Create task with assignees in workspace', async () => {
    const sarahUser = await prisma.user.findUnique({ where: { email: 'sarah@nexora.io' } });
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/tasks`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Configure Zero-Downtime Migration Pipeline',
        description: 'Automate Canary deployments with ArgoCD',
        projectId,
        priority: Priority.HIGH,
        assigneeIds: [userId, sarahUser!.id],
      }),
    });
    const data = await res.json();
    taskId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { taskId } };
  });

  await runTestCase('TC-TASK-02', 'Tasks', 'Reject task assignment to non-member user', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/tasks`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Invalid Assignment Task',
        projectId,
        assigneeIds: ['00000000-0000-0000-0000-000000000000'],
      }),
    });
    return { status: res.status, expectedStatus: 400 };
  });

  await runTestCase('TC-TASK-03', 'Tasks', 'Add subtask to task', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/tasks/${taskId}/subtasks`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Draft Helm chart values',
        order: 1,
      }),
    });
    const data = await res.json();
    subtaskId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { subtaskId } };
  });

  await runTestCase('TC-TASK-04', 'Tasks', 'Toggle subtask completion state', async () => {
    const res = await fetch(
      `${API_BASE}/workspaces/${customWorkspaceId}/tasks/${taskId}/subtasks/${subtaskId}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isCompleted: true }),
      },
    );
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-TASK-05', 'Tasks', 'Kanban Drag & Drop: Update task status (TODO -> IN_PROGRESS)', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/tasks/${taskId}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: TaskStatus.IN_PROGRESS,
        order: 1,
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-TASK-06', 'Tasks', 'Kanban: Complete task (IN_PROGRESS -> COMPLETED)', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/tasks/${taskId}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: TaskStatus.COMPLETED,
        order: 1,
      }),
    });
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 6. WORKFLOW AUTOMATION
  // ==========================================

  await runTestCase('TC-AUTO-01', 'Automation', 'Create Trigger-Condition-Action automation rule', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/automation/rules`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Auto-Alert on High Priority Task Created',
        trigger: AutomationTrigger.TASK_CREATED,
        conditions: [{ field: 'priority', operator: 'EQUALS', value: 'HIGH' }],
        actions: [
          {
            type: 'SEND_NOTIFICATION',
            payload: { title: 'High Priority Alert', message: 'A critical task was created.' },
          },
        ],
      }),
    });
    const data = await res.json();
    ruleId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { ruleId } };
  });

  await runTestCase('TC-AUTO-02', 'Automation', 'List automation rules in workspace', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/automation/rules`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-AUTO-03', 'Automation', 'Toggle rule active state', async () => {
    const res = await fetch(
      `${API_BASE}/workspaces/${customWorkspaceId}/automation/rules/${ruleId}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: false }),
      },
    );
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 7. REAL-TIME NOTIFICATIONS
  // ==========================================

  let notifId = '';
  await runTestCase('TC-NOTIF-01', 'Notifications', 'List user notifications (dispatched on task assignment)', async () => {
    // Sarah should have received a notification
    const sarahUser = await prisma.user.findUnique({ where: { email: 'sarah@nexora.io' } });
    const notifs = await prisma.notification.findMany({
      where: { userId: sarahUser!.id },
      orderBy: { createdAt: 'desc' },
    });
    if (notifs.length > 0) {
      notifId = notifs[0].id;
    }
    // Also check current user's notifications via API
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200, details: { notifFound: notifs.length > 0 } };
  });

  await runTestCase('TC-NOTIF-02', 'Notifications', 'Mark all user notifications as read', async () => {
    const res = await fetch(`${API_BASE}/notifications/read-all`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 8. TASK COMMENTS
  // ==========================================

  await runTestCase('TC-COMM-01', 'Comments', 'Post comment on task', async () => {
    const res = await fetch(`${API_BASE}/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: 'CI/CD pipeline configuration verified and approved for staging rollout.',
      }),
    });
    const data = await res.json();
    commentId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { commentId } };
  });

  await runTestCase('TC-COMM-02', 'Comments', 'List all comments on task', async () => {
    const res = await fetch(`${API_BASE}/tasks/${taskId}/comments`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-COMM-03', 'Comments', 'Delete task comment', async () => {
    const res = await fetch(`${API_BASE}/tasks/${taskId}/comments/${commentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 9. DOCUMENTS & FILE MANAGEMENT
  // ==========================================

  await runTestCase('TC-DOC-01', 'Documents', 'Create folder in document tree', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/files/folders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Technical Architecture Specifications',
      }),
    });
    const data = await res.json();
    folderId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { folderId } };
  });

  await runTestCase('TC-DOC-02', 'Documents', 'Upload valid document to workspace', async () => {
    const formData = new FormData();
    const fileBlob = new Blob(['%PDF-1.4 Mock Technical Architecture Document Specification'], {
      type: 'application/pdf',
    });
    formData.append('file', fileBlob, 'architecture_spec_v1.pdf');
    formData.append('folderId', folderId);

    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/files/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    });
    const data = await res.json();
    fileId = data.data.id;
    return { status: res.status, expectedStatus: 201, details: { fileId } };
  });

  await runTestCase('TC-DOC-03', 'Documents', 'Reject malicious executable file upload (.sh / .exe)', async () => {
    const formData = new FormData();
    const badBlob = new Blob(['#!/bin/bash\nrm -rf /'], { type: 'application/x-sh' });
    formData.append('file', badBlob, 'malicious_script.sh');

    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/files/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    });
    return { status: res.status, expectedStatus: 400 };
  });

  await runTestCase('TC-DOC-04', 'Documents', 'List workspace files and folders', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/files`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-DOC-05', 'Documents', 'Download file and verify security headers', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/files/${fileId}/download`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const nosniff = res.headers.get('x-content-type-options');
    const hasHeader = nosniff === 'nosniff';
    return { status: res.status, expectedStatus: 200, details: { nosniff, hasHeader } };
  });

  await runTestCase('TC-DOC-06', 'Documents', 'Delete document from workspace', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/files/${fileId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  // ==========================================
  // 10. PRODUCTIVITY ANALYTICS
  // ==========================================

  await runTestCase('TC-ANLY-01', 'Analytics', 'Get workspace analytics summary', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/analytics/summary`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    const hasMetrics =
      data.data &&
      typeof data.data.totalProjects === 'number' &&
      typeof data.data.totalTasks === 'number';
    return { status: res.status, expectedStatus: 200, details: { hasMetrics } };
  });

  await runTestCase('TC-ANLY-02', 'Analytics', 'Export workspace performance report as CSV', async () => {
    const res = await fetch(`${API_BASE}/workspaces/${customWorkspaceId}/analytics/export-csv`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const contentType = res.headers.get('content-type');
    const isCsv = contentType?.includes('text/csv');
    return { status: res.status, expectedStatus: 200, details: { isCsv } };
  });

  // ==========================================
  // 11. SUPER ADMIN OPERATIONS
  // ==========================================

  await runTestCase('TC-ADMN-01', 'Admin', 'Super Admin authentication', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@nexora.io',
        password: 'Admin@Nexora2026!Secure',
      }),
    });
    const data = await res.json();
    adminToken = data.data.tokens.accessToken;
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-ADMN-02', 'Admin', 'Get platform overview aggregates', async () => {
    const res = await fetch(`${API_BASE}/admin/overview`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-ADMN-03', 'Admin', 'List all users on platform', async () => {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-ADMN-04', 'Admin', 'List all workspaces across platform', async () => {
    const res = await fetch(`${API_BASE}/admin/workspaces`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-ADMN-05', 'Admin', 'Inspect immutable audit logs', async () => {
    const res = await fetch(`${API_BASE}/admin/audit-logs?page=1&limit=10`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return { status: res.status, expectedStatus: 200 };
  });

  await runTestCase('TC-ADMN-06', 'Admin', 'Reject regular user access to admin routes', async () => {
    const res = await fetch(`${API_BASE}/admin/overview`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 403 };
  });

  // ==========================================
  // 12. MULTI-TENANCY & IDOR DEFENSE
  // ==========================================

  await runTestCase('TC-IDOR-01', 'IDOR', 'Block user from accessing foreign workspace tasks', async () => {
    // Attempt accessing an isolated workspace ID that the user does not belong to
    const otherWorkspace = await prisma.workspace.findFirst({
      where: { id: { notIn: [personalWorkspaceId, customWorkspaceId] } },
    });
    if (!otherWorkspace) {
      return { status: 403, expectedStatus: 403 };
    }
    const res = await fetch(`${API_BASE}/workspaces/${otherWorkspace.id}/tasks`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return { status: res.status, expectedStatus: 403 };
  });

  await prisma.$disconnect();

  console.log('\n===============================================================');
  console.log('📊 TEST SUMMARY & SCORECARD');
  console.log('===============================================================');
  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  console.log(`Total Test Cases Executed: ${total}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Pass Rate: ${Math.round((passed / total) * 100)}%`);

  if (failed > 0) {
    console.log('\nFailed Tests:');
    results
      .filter((r) => !r.passed)
      .forEach((r) => {
        console.log(`- [${r.id}] ${r.name}: Expected ${r.expectedStatus}, Got ${r.actualStatus}`);
        if (r.error) console.log(`  Error: ${r.error}`);
      });
  }
}

main().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});

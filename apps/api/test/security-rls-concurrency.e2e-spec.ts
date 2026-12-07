import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/common/prisma/prisma.service';
import { AutomationService } from '../src/automation/automation.service';

describe('Security: PostgreSQL RLS, Token Family Concurrency & Idempotent Automation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let automationService: AutomationService;
  let rlsClient: PrismaClient;

  const uniqueSuffix = Date.now();
  const userAEmail = `rls_user_a_${uniqueSuffix}@nexora.io`;
  const userBEmail = `rls_user_b_${uniqueSuffix}@nexora.io`;
  const password = 'Password123!Secure';

  let tokenA = '';
  let tokenB = '';
  let userAId = '';
  let wsAId = '';
  let wsBId = '';
  let projectAId = '';
  let projectBId = '';
  let taskAId = '';
  let taskBId = '';
  let ruleAId = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();

    prisma = app.get(PrismaService);
    automationService = app.get(AutomationService);

    // Connect a dedicated least-privilege PostgreSQL client using the NOBYPASSRLS role
    const baseDbUrl =
      process.env.DATABASE_URL ||
      'postgresql://localhost:5432/nexora_db?schema=public';
    const parsedUrl = new URL(baseDbUrl);
    parsedUrl.username = 'nexora_app';
    parsedUrl.password = 'NexoraApp_RlsSecure_2026!';

    rlsClient = new PrismaClient({
      datasources: {
        db: { url: parsedUrl.toString() },
      },
    });
    await rlsClient.$connect();

    // Register User A & User B and create isolated workspaces A & B
    const regA = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: userAEmail,
        password,
        fullName: 'Tenant A User',
      })
      .expect(201);
    tokenA = regA.body.data.tokens.accessToken;
    userAId = regA.body.data.user.id;

    const regB = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: userBEmail,
        password,
        fullName: 'Tenant B User',
      })
      .expect(201);
    tokenB = regB.body.data.tokens.accessToken;

    const wsARes = await request(app.getHttpServer())
      .post('/api/v1/workspaces')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: `Tenant Alpha ${uniqueSuffix}` })
      .expect(201);
    wsAId = wsARes.body.data.id;

    const wsBRes = await request(app.getHttpServer())
      .post('/api/v1/workspaces')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ name: `Tenant Beta ${uniqueSuffix}` })
      .expect(201);
    wsBId = wsBRes.body.data.id;

    const projARes = await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${wsAId}/projects`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Alpha Secret Project', description: 'Isolated A' })
      .expect(201);
    projectAId = projARes.body.data.id;

    const projBRes = await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${wsBId}/projects`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ name: 'Beta Secret Project', description: 'Isolated B' })
      .expect(201);
    projectBId = projBRes.body.data.id;

    const taskARes = await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${wsAId}/tasks`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Alpha Confidential Task',
        projectId: projectAId,
        priority: 'HIGH',
      })
      .expect(201);
    taskAId = taskARes.body.data.id;

    const taskBRes = await request(app.getHttpServer())
      .post(`/api/v1/workspaces/${wsBId}/tasks`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        title: 'Beta Confidential Task',
        projectId: projectBId,
        priority: 'URGENT',
      })
      .expect(201);
    taskBId = taskBRes.body.data.id;
  });

  afterAll(async () => {
    try {
      const users = await prisma.user.findMany({
        where: { email: { in: [userAEmail, userBEmail] } },
        select: { id: true },
      });
      const userIds = users.map((u) => u.id);
      await prisma.workspace.deleteMany({
        where: {
          OR: [
            { id: { in: [wsAId, wsBId].filter(Boolean) } },
            { ownerId: { in: userIds } },
          ],
        },
      });
      await prisma.user.deleteMany({
        where: { id: { in: userIds } },
      });
    } finally {
      await rlsClient.$disconnect();
      await app.close();
    }
  });

  describe('1. PostgreSQL Row-Level Security (RLS) Tenant Isolation', () => {
    it('denies all reads via NOBYPASSRLS role when app.current_workspace_id is unset', async () => {
      const projects = await rlsClient.project.findMany({
        where: { id: { in: [projectAId, projectBId] } },
      });
      const tasks = await rlsClient.task.findMany({
        where: { id: { in: [taskAId, taskBId] } },
      });

      expect(projects).toHaveLength(0);
      expect(tasks).toHaveLength(0);
    });

    it('restricts SELECT, UPDATE, DELETE, and INSERT strictly to the transaction-scoped workspace', async () => {
      await rlsClient.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.current_workspace_id', ${wsAId}, true)`;

        // SELECT returns only Workspace A records
        const visibleProjects = await tx.project.findMany({
          where: { id: { in: [projectAId, projectBId] } },
        });
        expect(visibleProjects.map((p) => p.id)).toEqual([projectAId]);

        const visibleTasks = await tx.task.findMany({
          where: { id: { in: [taskAId, taskBId] } },
        });
        expect(visibleTasks.map((t) => t.id)).toEqual([taskAId]);

        // Cross-tenant UPDATE affects 0 rows
        const updatedCrossTenant = await tx.task.updateMany({
          where: { id: taskBId },
          data: { title: 'Tampered By Tenant A' },
        });
        expect(updatedCrossTenant.count).toBe(0);

        // Cross-tenant DELETE affects 0 rows
        const deletedCrossTenant = await tx.task.deleteMany({
          where: { id: taskBId },
        });
        expect(deletedCrossTenant.count).toBe(0);

        // Cross-tenant INSERT triggers PostgreSQL RLS policy error
        await expect(
          tx.project.create({
            data: {
              name: 'Spoofed Cross-Tenant Project',
              workspaceId: wsBId,
            },
          }),
        ).rejects.toThrow();
      });

      // Pooled connection leak check: context MUST NOT persist after transaction commit
      const postTxProjects = await rlsClient.project.findMany({
        where: { id: projectAId },
      });
      expect(postTxProjects).toHaveLength(0);

      // Verify Beta task remained completely untouched
      const betaTask = await prisma.task.findUnique({ where: { id: taskBId } });
      expect(betaTask?.title).toBe('Beta Confidential Task');
    });

    it('blocks cross-workspace IDOR requests at the HTTP API layer', async () => {
      await request(app.getHttpServer())
        .get(`/api/v1/workspaces/${wsBId}/automation/rules`)
        .set('Authorization', `Bearer ${tokenA}`)
        .expect(403);

      await request(app.getHttpServer())
        .get(`/api/v1/workspaces/${wsBId}/audit-logs`)
        .set('Authorization', `Bearer ${tokenA}`)
        .expect(403);
    });
  });

  describe('2. Auth Refresh Token Family Rotation, Replay & Concurrency', () => {
    it('detects refresh token replay and revokes the entire token family', async () => {
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: userAEmail, password })
        .expect(200);

      const rawCookies = loginRes.headers['set-cookie'] as unknown as
        | string
        | string[];
      const cookies = Array.isArray(rawCookies)
        ? rawCookies
        : rawCookies
          ? [rawCookies]
          : [];
      expect(
        cookies.some(
          (c: string) =>
            c.includes('nexora_refresh_token=') && c.includes('HttpOnly'),
        ),
      ).toBe(true);

      const rt1 = loginRes.body.data.tokens.refreshToken;
      expect(rt1).toBeTruthy();

      // Rotate rt1 -> rt2
      const refreshRes = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: rt1 })
        .expect(200);
      const rt2 = refreshRes.body.data.refreshToken;
      expect(rt2).toBeTruthy();
      expect(rt2).not.toBe(rt1);

      // Replay already-rotated rt1 -> 401 and kills the whole family
      await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: rt1 })
        .expect(401);

      // Even legitimate descendant rt2 is now revoked!
      await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: rt2 })
        .expect(401);
    });

    it('handles concurrent refresh requests atomically and revokes compromised family', async () => {
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: userAEmail, password })
        .expect(200);

      const sharedToken = loginRes.body.data.tokens.refreshToken;

      const [res1, res2] = await Promise.all([
        request(app.getHttpServer())
          .post('/api/v1/auth/refresh')
          .send({ refreshToken: sharedToken }),
        request(app.getHttpServer())
          .post('/api/v1/auth/refresh')
          .send({ refreshToken: sharedToken }),
      ]);

      const statuses = [res1.status, res2.status].sort((a, b) => a - b);
      // Either [200, 401] (atomic CAS won by one request, replay detected by second)
      // or [401, 401] if both raced against revocation
      expect(statuses[0]).toBe(200);
      expect(statuses[1]).toBe(401);

      const winnerTokens =
        res1.status === 200 ? res1.body.data : res2.body.data;
      // Because concurrent reuse triggered family revocation, the winner child token is also revoked
      await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: winnerTokens.refreshToken })
        .expect(401);
    });

    it('lists active sessions safely without tokenHash and allows family revocation', async () => {
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: userBEmail, password })
        .expect(200);

      const accessB = loginRes.body.data.tokens.accessToken;
      const refreshB = loginRes.body.data.tokens.refreshToken;

      const sessionsRes = await request(app.getHttpServer())
        .get('/api/v1/auth/sessions')
        .set('Authorization', `Bearer ${accessB}`)
        .expect(200);

      const sessions = sessionsRes.body.data;
      expect(Array.isArray(sessions)).toBe(true);
      expect(sessions.length).toBeGreaterThan(0);
      expect(sessions[0]).toHaveProperty('familyId');
      expect(sessions[0]).not.toHaveProperty('tokenHash');

      const familyId = sessions[0].familyId;
      await request(app.getHttpServer())
        .delete(`/api/v1/auth/sessions/${familyId}`)
        .set('Authorization', `Bearer ${accessB}`)
        .expect(200);

      await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: refreshB })
        .expect(401);
    });
  });

  describe('3. Automation Idempotency & Retry Safety', () => {
    it('guarantees effectively-once action execution even across retries/replays', async () => {
      const ruleRes = await request(app.getHttpServer())
        .post(`/api/v1/workspaces/${wsAId}/automation/rules`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          name: `Idempotency Test Rule ${uniqueSuffix}`,
          trigger: 'TASK_CREATED',
          conditions: [],
          actions: [
            {
              type: 'SEND_NOTIFICATION',
              payload: {
                title: 'Idempotent Notice',
                message: 'Should only appear once per execution',
              },
            },
          ],
        })
        .expect(201);

      ruleAId = ruleRes.body.data.id;

      const notifCountBefore = await prisma.notification.count({
        where: { workspaceId: wsAId, title: 'Idempotent Notice' },
      });

      const triggerRes = await request(app.getHttpServer())
        .post(`/api/v1/workspaces/${wsAId}/automation/rules/${ruleAId}/trigger`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ data: { priority: 'URGENT', userId: userAId } })
        .expect(201);

      const executionId = triggerRes.body.data.id;
      expect(executionId).toBeTruthy();

      // Wait briefly for local durable async execution fallback (or execute synchronously if still PENDING)
      await new Promise((r) => setTimeout(r, 350));
      let execRecord = await prisma.automationExecution.findUnique({
        where: { id: executionId },
        include: { actionExecutions: true },
      });
      if (execRecord && execRecord.status !== 'SUCCESS') {
        await automationService.executeDurableRun(executionId);
        execRecord = await prisma.automationExecution.findUnique({
          where: { id: executionId },
          include: { actionExecutions: true },
        });
      }

      expect(execRecord?.status).toBe('SUCCESS');
      expect(execRecord?.actionExecutions).toHaveLength(1);
      expect(execRecord?.actionExecutions[0].status).toBe('SUCCESS');
      expect(execRecord?.actionExecutions[0].idempotencyKey).toHaveLength(64);

      const notifCountAfterFirstRun = await prisma.notification.count({
        where: { workspaceId: wsAId, title: 'Idempotent Notice' },
      });
      expect(notifCountAfterFirstRun).toBe(notifCountBefore + 1);

      // Simulate worker crash recovery / duplicate delivery by resetting execution status to FAILED
      // while the action execution record remains persisted with status SUCCESS, then retry via HTTP API
      await prisma.automationExecution.update({
        where: { id: executionId },
        data: { status: 'FAILED', error: 'Simulated mid-flight worker crash' },
      });

      await request(app.getHttpServer())
        .post(`/api/v1/workspaces/${wsAId}/automation/executions/${executionId}/retry`)
        .set('Authorization', `Bearer ${tokenA}`)
        .expect(201);

      await new Promise((r) => setTimeout(r, 350));

      const execAfterRetry = await prisma.automationExecution.findUnique({
        where: { id: executionId },
        include: { actionExecutions: true },
      });
      expect(execAfterRetry?.status).toBe('SUCCESS');
      expect(execAfterRetry?.actionExecutions).toHaveLength(1);

      // Side effect count MUST NOT increment on retry!
      const notifCountAfterRetry = await prisma.notification.count({
        where: { workspaceId: wsAId, title: 'Idempotent Notice' },
      });
      expect(notifCountAfterRetry).toBe(notifCountBefore + 1);
    });
  });
});

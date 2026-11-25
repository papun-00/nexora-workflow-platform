import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';

describe('NEXORA API (e2e)', () => {
  let app: INestApplication;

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
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Full System Lifecycle', () => {
    const uniqueEmail = `e2e_user_${Date.now()}@nexora.io`;
    const password = 'Password123!Secure';
    let accessToken = '';
    let customWorkspaceId = '';
    let projectId = '';
    let taskId = '';
    let adminToken = '';

    it('/api/v1/auth/register (POST) - should register user and return tokens', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: uniqueEmail,
          password,
          fullName: 'E2E Test User',
        })
        .expect(201);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.user.email).toBe(uniqueEmail);
      expect(response.body.data.tokens).toHaveProperty('accessToken');
    });

    it('/api/v1/auth/login (POST) - should authenticate with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: uniqueEmail,
          password,
        })
        .expect(200);

      expect(response.body.data.tokens).toHaveProperty('accessToken');
      accessToken = response.body.data.tokens.accessToken;
    });

    it('/api/v1/auth/me (GET) - should retrieve profile for authenticated user', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data.email).toBe(uniqueEmail);
    });

    it('/api/v1/workspaces (POST) - should create new enterprise workspace', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/workspaces')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'E2E Automated Workspace',
          description: 'Created during Jest E2E verification',
        })
        .expect(201);

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe('E2E Automated Workspace');
      customWorkspaceId = response.body.data.id;
    });

    it('/api/v1/workspaces/:workspaceId/projects (POST) - should create project', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/v1/workspaces/${customWorkspaceId}/projects`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'E2E Core Platform Upgrade',
          priority: 'HIGH',
          status: 'PLANNING',
        })
        .expect(201);

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe('E2E Core Platform Upgrade');
      projectId = response.body.data.id;
    });

    it('/api/v1/workspaces/:workspaceId/tasks (POST) - should create task with project link', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/v1/workspaces/${customWorkspaceId}/tasks`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Implement End-to-End Test Suite',
          projectId,
          priority: 'HIGH',
        })
        .expect(201);

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.title).toBe('Implement End-to-End Test Suite');
      taskId = response.body.data.id;
    });

    it('/api/v1/workspaces/:workspaceId/tasks/:id/status (PATCH) - should update Kanban status to COMPLETED', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/workspaces/${customWorkspaceId}/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          status: 'COMPLETED',
          order: 1,
        })
        .expect(200);

      expect(response.body.data.status).toBe('COMPLETED');
    });

    it('/api/v1/workspaces/:workspaceId/analytics/summary (GET) - should calculate workspace metrics', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/workspaces/${customWorkspaceId}/analytics/summary`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data).toHaveProperty('totalProjects');
      expect(response.body.data).toHaveProperty('totalTasks');
      expect(response.body.data.completedTasks).toBeGreaterThanOrEqual(1);
    });

    it('/api/v1/admin/overview (GET) - should reject regular user access with 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/admin/overview')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
    });

    it('/api/v1/admin/overview (GET) - should grant Super Admin access with 200 OK', async () => {
      // Login as Super Admin
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@nexora.io',
          password: 'Admin@Nexora2026!Secure',
        })
        .expect(200);

      adminToken = loginRes.body.data.tokens.accessToken;

      const overviewRes = await request(app.getHttpServer())
        .get('/api/v1/admin/overview')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(overviewRes.body.data).toHaveProperty('totalUsers');
      expect(overviewRes.body.data).toHaveProperty('totalWorkspaces');
    });
  });
});

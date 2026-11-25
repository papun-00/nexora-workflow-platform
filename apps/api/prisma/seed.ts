import { PrismaClient, SystemRole, WorkspaceRole, ProjectStatus, Priority, TaskStatus, AutomationTrigger, NotificationType, AuditAction } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting NEXORA Database Seed...');

  // 1. Create Super Admin
  const adminPasswordHash = await argon2.hash('Admin@Nexora2026!Secure', {
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4
  });

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@nexora.io' },
    update: {},
    create: {
      email: 'admin@nexora.io',
      passwordHash: adminPasswordHash,
      systemRole: SystemRole.SUPER_ADMIN,
      isActive: true,
      isEmailVerified: true,
      profile: {
        create: {
          fullName: 'System Administrator',
          jobTitle: 'Head of Infrastructure',
          bio: 'Root system administrator for NEXORA platform.',
          timezone: 'UTC'
        }
      },
      preferences: {
        create: {
          theme: 'dark',
          emailNotifications: true,
          pushNotifications: true
        }
      }
    }
  });
  console.log(`✅ Super Admin created: ${superAdmin.email}`);

  // 2. Create Regular Demo Users
  const userPasswordHash = await argon2.hash('User@Nexora2026!Secure', {
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'alex@nexora.io' },
    update: {},
    create: {
      email: 'alex@nexora.io',
      passwordHash: userPasswordHash,
      systemRole: SystemRole.USER,
      isActive: true,
      isEmailVerified: true,
      profile: {
        create: {
          fullName: 'Alex Vance',
          jobTitle: 'Lead Product Architect',
          bio: 'Building next-generation distributed productivity tools.',
          timezone: 'America/New_York'
        }
      },
      preferences: {
        create: {
          theme: 'dark',
          emailNotifications: true,
          pushNotifications: true
        }
      }
    }
  });

  const demoMember = await prisma.user.upsert({
    where: { email: 'sarah@nexora.io' },
    update: {},
    create: {
      email: 'sarah@nexora.io',
      passwordHash: userPasswordHash,
      systemRole: SystemRole.USER,
      isActive: true,
      isEmailVerified: true,
      profile: {
        create: {
          fullName: 'Sarah Chen',
          jobTitle: 'Senior Frontend Engineer',
          bio: 'Passionate about delightful interactions and accessible interfaces.',
          timezone: 'America/Los_Angeles'
        }
      },
      preferences: {
        create: {
          theme: 'light',
          emailNotifications: true
        }
      }
    }
  });
  console.log(`✅ Demo users created: ${demoUser.email}, ${demoMember.email}`);

  // 3. Create Primary Workspace
  let workspace = await prisma.workspace.findUnique({
    where: { slug: 'acme-innovations' }
  });

  if (!workspace) {
    workspace = await prisma.workspace.create({
      data: {
        name: 'Acme Innovations',
        slug: 'acme-innovations',
        description: 'Primary engineering and product development workspace.',
        ownerId: demoUser.id,
        members: {
          create: [
            { userId: demoUser.id, role: WorkspaceRole.OWNER },
            { userId: demoMember.id, role: WorkspaceRole.ADMIN },
            { userId: superAdmin.id, role: WorkspaceRole.MEMBER }
          ]
        }
      }
    });
    console.log(`✅ Workspace created: ${workspace.name}`);
  }

  // 4. Create Task Labels
  const labelsData = [
    { name: 'Feature', color: '#8B5CF6' },
    { name: 'Bug', color: '#EF4444' },
    { name: 'Security', color: '#F59E0B' },
    { name: 'UI/UX', color: '#3B82F6' },
    { name: 'DevOps', color: '#10B981' }
  ];

  for (const label of labelsData) {
    await prisma.taskLabel.upsert({
      where: {
        workspaceId_name: {
          workspaceId: workspace.id,
          name: label.name
        }
      },
      update: {},
      create: {
        workspaceId: workspace.id,
        name: label.name,
        color: label.color
      }
    });
  }

  // 5. Create Demo Project
  let project = await prisma.project.findFirst({
    where: { workspaceId: workspace.id, name: 'NEXORA Core Engine' }
  });

  if (!project) {
    project = await prisma.project.create({
      data: {
        workspaceId: workspace.id,
        name: 'NEXORA Core Engine',
        description: 'Next-generation workflow automation engine, real-time collaboration pipeline and high-performance microservices.',
        status: ProjectStatus.ACTIVE,
        priority: Priority.HIGH,
        managerId: demoUser.id,
        startDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        progress: 68,
        members: {
          create: [
            { userId: demoUser.id, role: 'LEAD' },
            { userId: demoMember.id, role: 'CONTRIBUTOR' }
          ]
        },
        milestones: {
          create: [
            { title: 'Phase 1: Architecture & Auth Pipeline', isCompleted: true },
            { title: 'Phase 2: Real-time Collaboration Engine', isCompleted: true },
            { title: 'Phase 3: Production Security Hardening', isCompleted: false, dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) }
          ]
        }
      }
    });
    console.log(`✅ Project created: ${project.name}`);

    // Create tasks
    const tasks = [
      {
        title: 'Architect JWT Refresh Token Rotation with Argon2id',
        description: 'Implement secure cryptographic session handling with sliding refresh token rotation and revoke tracking.',
        status: TaskStatus.COMPLETED,
        priority: Priority.URGENT,
        order: 0,
        creatorId: demoUser.id,
        assigneeId: demoUser.id,
        subtasks: ['Setup Argon2 params', 'Implement redis blacklist', 'Unit test token reuse']
      },
      {
        title: 'Develop Real-Time WebSocket Presence and Live Kanban Updates',
        description: 'Broadcast task drag-and-drop state diffs and member active typing indicators across workspace rooms.',
        status: TaskStatus.IN_PROGRESS,
        priority: Priority.HIGH,
        order: 1,
        creatorId: demoUser.id,
        assigneeId: demoMember.id,
        subtasks: ['Setup Socket.io gateway', 'Implement room auth guard', 'Test re-ordering latency']
      },
      {
        title: 'Construct Visual Workflow Automation Trigger Engine',
        description: 'Create event-driven pipeline processing conditions and executing automated actions with idempotency.',
        status: TaskStatus.TODO,
        priority: Priority.HIGH,
        order: 2,
        creatorId: demoUser.id,
        assigneeId: demoUser.id,
        subtasks: ['Define schema for triggers', 'BullMQ queue worker', 'Action executor with audit trail']
      },
      {
        title: 'Design Dark Mode / Light Mode High-End SaaS Interface',
        description: 'Build polished Linear/Stripe inspired component system using Tailwind CSS and Framer Motion.',
        status: TaskStatus.IN_REVIEW,
        priority: Priority.MEDIUM,
        order: 3,
        creatorId: demoUser.id,
        assigneeId: demoMember.id,
        subtasks: ['Color tokens and theme provider', 'Sidebar collapsible state', 'Fluid animations']
      },
      {
        title: 'Implement Multi-tenant Document Upload and Versioning',
        description: 'Safe MIME type validation, SHA-256 integrity verification, and scoped workspace access control.',
        status: TaskStatus.BACKLOG,
        priority: Priority.LOW,
        order: 4,
        creatorId: demoUser.id,
        assigneeId: demoUser.id,
        subtasks: ['File upload endpoint', 'Metadata indexing', 'Secure download streaming']
      }
    ];

    for (const t of tasks) {
      const task = await prisma.task.create({
        data: {
          projectId: project.id,
          workspaceId: workspace.id,
          title: t.title,
          description: t.description,
          status: t.status,
          priority: t.priority,
          order: t.order,
          creatorId: t.creatorId,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          assignees: {
            create: [{ userId: t.assigneeId }]
          },
          subtasks: {
            create: t.subtasks.map((st, idx) => ({
              title: st,
              order: idx,
              isCompleted: t.status === TaskStatus.COMPLETED
            }))
          },
          comments: {
            create: [
              {
                userId: t.creatorId,
                content: `Initial requirements defined and milestone linked.`
              }
            ]
          }
        }
      });
    }
  }

  // 6. Create Automation Rule
  const existingRule = await prisma.automationRule.findFirst({
    where: { workspaceId: workspace.id }
  });

  if (!existingRule) {
    await prisma.automationRule.create({
      data: {
        workspaceId: workspace.id,
        name: 'Auto-Notify on Urgent Task Assignment',
        description: 'When an urgent task is assigned, send immediate notification to project manager.',
        trigger: AutomationTrigger.TASK_ASSIGNED,
        conditions: [
          { field: 'PRIORITY', operator: 'EQUALS', value: 'URGENT' }
        ],
        actions: [
          { type: 'SEND_NOTIFICATION', payload: { title: 'Urgent Task Alert', message: 'An urgent task has been assigned in your workspace.' } }
        ],
        isActive: true,
        executionCount: 12
      }
    });
    console.log(`✅ Automation Rule created.`);
  }

  // 7. Create Global Announcement
  await prisma.announcement.create({
    data: {
      title: 'Welcome to NEXORA 1.0 Enterprise Release',
      content: 'All workflows, real-time sync, and security logging are active and monitored.',
      authorId: superAdmin.id,
      targetRole: SystemRole.USER,
      isActive: true
    }
  });

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

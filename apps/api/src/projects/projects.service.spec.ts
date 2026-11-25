import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { EventsGateway } from '../common/events/events.gateway';
import { AutomationService } from '../automation/automation.service';
import { NotFoundException } from '@nestjs/common';
import { ProjectStatus, Priority } from '@nexora/shared';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let prisma: any;
  let eventsGateway: any;
  let automationService: any;

  beforeEach(async () => {
    prisma = {
      project: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      projectMilestone: {
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };

    eventsGateway = {
      broadcastToWorkspace: jest.fn(),
    };

    automationService = {
      processEvent: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: PrismaService, useValue: prisma },
        { provide: EventsGateway, useValue: eventsGateway },
        { provide: AutomationService, useValue: automationService },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
  });

  it('should create project, broadcast event and trigger automation', async () => {
    const mockProject = {
      id: 'proj-1',
      workspaceId: 'ws-1',
      name: 'NEXORA Mobile App',
      status: ProjectStatus.PLANNING,
      priority: Priority.HIGH,
    };
    prisma.project.create.mockResolvedValue(mockProject);

    const result = await service.create(
      'ws-1',
      { name: 'NEXORA Mobile App', priority: Priority.HIGH },
      'user-1',
    );

    expect(result.id).toBe('proj-1');
    expect(eventsGateway.broadcastToWorkspace).toHaveBeenCalledWith(
      'ws-1',
      'project:created',
      mockProject,
    );
    expect(automationService.processEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        trigger: 'PROJECT_CREATED',
        workspaceId: 'ws-1',
        projectId: 'proj-1',
      }),
    );
  });

  it('should prevent cross-tenant IDOR when updating project not in workspace', async () => {
    prisma.project.findFirst.mockResolvedValue(null);

    await expect(
      service.update('ws-attacker', 'proj-victim', { name: 'Renamed' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should prevent cross-tenant IDOR when deleting project not in workspace', async () => {
    prisma.project.findFirst.mockResolvedValue(null);

    await expect(
      service.delete('ws-attacker', 'proj-victim'),
    ).rejects.toThrow(NotFoundException);
  });
});

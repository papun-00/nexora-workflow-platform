import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { WORKSPACE_ROLES_KEY } from '../decorators/workspace-role.decorator';
import { WorkspaceRole, SystemRole } from '@nexora/shared';

@Injectable()
export class WorkspaceGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(
      WORKSPACE_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('User is not authenticated');
    }

    // Super Admin has global read/write override
    if (user.systemRole === SystemRole.SUPER_ADMIN) {
      return true;
    }

    const workspaceId =
      request.params.workspaceId ||
      request.params.id ||
      request.body.workspaceId ||
      request.query.workspaceId;

    if (!workspaceId) {
      return true;
    }

    const membership = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: user.id,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this workspace');
    }

    request.workspaceMember = membership;

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const roleHierarchy: Record<WorkspaceRole, number> = {
      [WorkspaceRole.VIEWER]: 1,
      [WorkspaceRole.MEMBER]: 2,
      [WorkspaceRole.ADMIN]: 3,
      [WorkspaceRole.OWNER]: 4,
    };

    const userLevel = roleHierarchy[membership.role];
    const isAllowed = requiredRoles.some(
      (role) => userLevel >= roleHierarchy[role],
    );

    if (!isAllowed) {
      throw new ForbiddenException('Insufficient workspace permissions');
    }

    return true;
  }
}

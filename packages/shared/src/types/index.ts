import {
  SystemRole,
  WorkspaceRole,
  ProjectStatus,
  Priority,
  TaskStatus,
  NotificationType,
  AutomationTrigger,
  AutomationActionType,
  AuditAction
} from '../enums';

export interface UserDto {
  id: string;
  email: string;
  systemRole: SystemRole;
  isActive: boolean;
  isEmailVerified: boolean;
  profile?: UserProfileDto;
  preferences?: UserPreferenceDto;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileDto {
  id: string;
  userId: string;
  fullName: string;
  jobTitle?: string;
  bio?: string;
  avatarUrl?: string;
  phoneNumber?: string;
  timezone?: string;
}

export interface UserPreferenceDto {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'system';
  emailNotifications: boolean;
  pushNotifications: boolean;
  taskAssignmentNotifications: boolean;
  deadlineReminderHours: number;
}

export interface WorkspaceDto {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  ownerId: string;
  role?: WorkspaceRole;
  userRole?: WorkspaceRole | string;
  membersCount?: number;
  projectsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMemberDto {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  user: {
    id: string;
    email: string;
    profile?: {
      fullName: string;
      avatarUrl?: string;
      jobTitle?: string;
    };
  };
  createdAt: string;
}

export interface ProjectDto {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  coverImage?: string;
  startDate?: string;
  dueDate?: string;
  managerId?: string;
  manager?: {
    id: string;
    email: string;
    profile?: {
      fullName: string;
      avatarUrl?: string;
    };
  };
  progress: number;
  tasksCount?: number;
  completedTasksCount?: number;
  members?: ProjectMemberDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMemberDto {
  id: string;
  projectId: string;
  userId: string;
  user?: {
    id: string;
    email: string;
    profile?: {
      fullName: string;
      avatarUrl?: string;
    };
  };
}

export interface TaskDto {
  id: string;
  projectId: string;
  workspaceId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  order: number;
  dueDate?: string;
  creatorId: string;
  assignees?: {
    id: string;
    userId: string;
    user: {
      id: string;
      email: string;
      profile?: {
        fullName: string;
        avatarUrl?: string;
      };
    };
  }[];
  subtasks?: SubtaskDto[];
  labels?: TaskLabelDto[];
  commentsCount?: number;
  attachmentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubtaskDto {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  order: number;
  createdAt: string;
}

export interface TaskLabelDto {
  id: string;
  name: string;
  color: string;
  workspaceId: string;
}

export interface TaskCommentDto {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  user?: {
    id: string;
    email: string;
    profile?: {
      fullName: string;
      avatarUrl?: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface DocumentDto {
  id: string;
  workspaceId: string;
  folderId?: string;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  version: number;
  filePath: string;
  uploadedById: string;
  uploader?: {
    id: string;
    email: string;
    profile?: {
      fullName: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface FolderDto {
  id: string;
  workspaceId: string;
  name: string;
  parentId?: string;
  createdAt: string;
}

export interface AutomationRuleDto {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  trigger: AutomationTrigger;
  conditions: any[];
  actions: any[];
  isActive: boolean;
  executionCount: number;
  lastExecutedAt?: string;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  userId: string;
  workspaceId?: string;
  type: NotificationType;
  title: string;
  message: string;
  entityId?: string;
  entityType?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AnalyticsPeriodComparisonDto {
  windowDays: number;
  currentCreated: number;
  previousCreated: number;
  createdDeltaPct: number;
  currentCompleted: number;
  previousCompleted: number;
  completedDeltaPct: number;
}

export interface AnalyticsSummaryDto {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
  statusDistribution: { status: string; count: number }[];
  priorityDistribution: { priority: string; count: number }[];
  weeklyActivity: { day: string; date?: string; created: number; completed: number }[];
  teamWorkload: { memberId?: string; memberName: string; assignedTasks: number; completedTasks: number }[];
  periodComparison?: AnalyticsPeriodComparisonDto;
  activeAutomationRules?: number;
  totalAutomationExecutions?: number;
  totalDocuments?: number;
  totalStorageBytes?: number;
}

export interface ActivityLogDto {
  id: string;
  workspaceId: string;
  userId: string;
  taskId?: string | null;
  projectId?: string | null;
  action: string;
  details?: Record<string, any> | null;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    profile?: {
      fullName?: string;
      avatarUrl?: string;
    };
  };
  task?: {
    id: string;
    title: string;
    status: string;
    priority: string;
  } | null;
  project?: {
    id: string;
    name: string;
  } | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

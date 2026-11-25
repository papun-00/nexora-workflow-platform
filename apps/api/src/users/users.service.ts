import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        preferences: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }

  async updateProfile(
    userId: string,
    data: {
      fullName?: string;
      jobTitle?: string;
      bio?: string;
      avatarUrl?: string;
      phoneNumber?: string;
      timezone?: string;
    },
  ) {
    const profile = await this.prisma.userProfile.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        fullName: data.fullName || 'User',
        ...data,
      },
    });
    return profile;
  }

  async updatePreferences(
    userId: string,
    data: {
      theme?: string;
      emailNotifications?: boolean;
      pushNotifications?: boolean;
      taskAssignmentNotifications?: boolean;
    },
  ) {
    return this.prisma.userPreference.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        ...data,
      },
    });
  }
}

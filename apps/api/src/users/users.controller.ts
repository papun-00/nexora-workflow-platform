import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('User Profile & Preferences')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile and preferences' })
  async getProfile(@CurrentUser('id') userId: string) {
    return this.usersService.getProfile(userId);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update personal profile details' })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() body: {
      fullName?: string;
      jobTitle?: string;
      bio?: string;
      avatarUrl?: string;
      phoneNumber?: string;
      timezone?: string;
    },
  ) {
    return this.usersService.updateProfile(userId, body);
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update user settings and theme preferences' })
  async updatePreferences(
    @CurrentUser('id') userId: string,
    @Body() body: {
      theme?: string;
      emailNotifications?: boolean;
      pushNotifications?: boolean;
      taskAssignmentNotifications?: boolean;
    },
  ) {
    return this.usersService.updatePreferences(userId, body);
  }
}

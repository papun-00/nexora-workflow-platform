import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../common/prisma/prisma.service';

@ApiTags('Health & Operations')
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Liveness & readiness check for API and database' })
  async check() {
    let database = 'down';
    let dbLatencyMs = -1;

    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'up';
      dbLatencyMs = Date.now() - start;
    } catch {
      database = 'down';
    }

    const redisConfigured = Boolean(process.env.REDIS_HOST && process.env.REDIS_ENABLED === 'true');

    return {
      status: database === 'up' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      services: {
        database: { status: database, latencyMs: dbLatencyMs },
        queue: {
          driver: redisConfigured ? 'bullmq-redis' : 'durable-db-async-fallback',
          status: 'ok',
        },
      },
    };
  }
}

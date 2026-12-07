import { Module, DynamicModule } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AutomationService } from './automation.service';
import { AutomationController } from './automation.controller';
import { AutomationProcessor } from './automation.processor';
import { AUTOMATION_QUEUE } from './automation-queue.constants';

const isRedisQueueEnabled = process.env.REDIS_ENABLED === 'true';

const bullImports: DynamicModule[] = isRedisQueueEnabled
  ? [
      BullModule.forRoot({
        connection: {
          host: process.env.REDIS_HOST || 'localhost',
          port: Number(process.env.REDIS_PORT) || 6379,
          password: process.env.REDIS_PASSWORD || undefined,
          maxRetriesPerRequest: null,
        },
      }),
      BullModule.registerQueue({
        name: AUTOMATION_QUEUE,
      }),
    ]
  : [];

@Module({
  imports: [...bullImports],
  controllers: [AutomationController],
  providers: [
    AutomationService,
    ...(isRedisQueueEnabled ? [AutomationProcessor] : []),
  ],
  exports: [AutomationService],
})
export class AutomationModule {}

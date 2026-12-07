import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { Job } from 'bullmq';
import { AUTOMATION_QUEUE } from './automation-queue.constants';
import { AutomationService } from './automation.service';

@Processor(AUTOMATION_QUEUE, { concurrency: 5 })
export class AutomationProcessor extends WorkerHost implements OnModuleDestroy {
  private readonly logger = new Logger(AutomationProcessor.name);

  constructor(private readonly automationService: AutomationService) {
    super();
  }

  async process(job: Job<{ executionId: string }>): Promise<any> {
    const { executionId } = job.data;
    this.logger.log(
      `Processing BullMQ job id=${job.id} execution=${executionId} attempt=${job.attemptsMade + 1}`,
    );
    return this.automationService.executeDurableRun(executionId);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<{ executionId: string }> | undefined, err: Error) {
    this.logger.error(
      `BullMQ job failed id=${job?.id} execution=${job?.data?.executionId}: ${err.message}`,
    );
  }

  async onModuleDestroy() {
    if (this.worker) {
      this.logger.log('Gracefully draining BullMQ automation worker...');
      await this.worker.close();
    }
  }
}

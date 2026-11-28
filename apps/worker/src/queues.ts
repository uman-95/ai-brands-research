import { Queue, type ConnectionOptions, type JobsOptions } from 'bullmq';
import {
  EXTRACTION_QUEUE_NAME,
  providerQueueName,
  providerSlugs,
  type ExtractionJobData,
  type ProviderJobData,
  type ProviderSlug,
} from '@ai-brands/shared';

export {
  EXTRACTION_QUEUE_NAME,
  providerQueueName,
  providerJobId,
  extractionJobId,
  type ExtractionJobData,
  type ProviderJobData,
} from '@ai-brands/shared';

const defaultJobOptions: JobsOptions = {
  attempts: 5,
  backoff: { type: 'exponential', delay: 2000 },
  removeOnComplete: 200,
  removeOnFail: 500,
};

export function createQueues(connection: ConnectionOptions) {
  const providerQueues = new Map<ProviderSlug, Queue<ProviderJobData>>();
  for (const slug of providerSlugs) {
    providerQueues.set(
      slug,
      new Queue<ProviderJobData>(providerQueueName(slug), { connection, defaultJobOptions }),
    );
  }
  const extractionQueue = new Queue<ExtractionJobData>(EXTRACTION_QUEUE_NAME, {
    connection,
    defaultJobOptions,
  });
  return { providerQueues, extractionQueue };
}

export type AppQueues = ReturnType<typeof createQueues>;

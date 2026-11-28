import { Queue, type ConnectionOptions, type JobsOptions } from 'bullmq';
import {
  providerQueueName,
  providerSlugs,
  type ProviderJobData,
  type ProviderSlug,
} from '@ai-brands/shared';

const defaultJobOptions: JobsOptions = {
  attempts: 5,
  backoff: { type: 'exponential', delay: 2000 },
  removeOnComplete: 200,
  removeOnFail: 500,
};

export function createProviderQueues(connection: ConnectionOptions) {
  const queues = new Map<ProviderSlug, Queue<ProviderJobData>>();
  for (const slug of providerSlugs) {
    queues.set(slug, new Queue<ProviderJobData>(providerQueueName(slug), { connection, defaultJobOptions }));
  }
  return queues;
}

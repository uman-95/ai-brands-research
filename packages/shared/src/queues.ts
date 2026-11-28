import type { ProviderSlug } from './providers/types.js';

export const PROVIDER_QUEUE_PREFIX = 'provider';
export const EXTRACTION_QUEUE_NAME = 'mention-extraction';

export type ProviderJobData = {
  runId: number;
  questionId: number;
  provider: ProviderSlug;
};

export type ExtractionJobData = {
  answerId: number;
};

export function providerQueueName(slug: ProviderSlug): string {
  return `${PROVIDER_QUEUE_PREFIX}-${slug}`;
}

export function providerJobId(data: ProviderJobData): string {
  return `${data.runId}-${data.questionId}-${data.provider}`;
}

export function extractionJobId(answerId: number): string {
  return `extract-${answerId}`;
}

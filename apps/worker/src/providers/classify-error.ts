import { PermanentError, RateLimitError, TransientError } from '@ai-brands/shared';

export function classifyProviderError(error: unknown): never {
  if (error instanceof RateLimitError || error instanceof TransientError || error instanceof PermanentError) {
    throw error;
  }
  const status = extractStatus(error);
  const message = error instanceof Error ? error.message : 'Unknown provider error';
  if (status === 429) {
    throw new RateLimitError(message);
  }
  if (status !== undefined && status >= 500) {
    throw new TransientError(message);
  }
  if (status !== undefined && status >= 400) {
    throw new PermanentError(message);
  }
  throw new TransientError(message);
}

function extractStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  if ('status' in error && typeof error.status === 'number') {
    return error.status;
  }
  if ('statusCode' in error && typeof error.statusCode === 'number') {
    return error.statusCode;
  }
  return undefined;
}

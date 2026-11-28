export class ProviderError extends Error {
  readonly retryable: boolean;

  constructor(message: string, retryable: boolean) {
    super(message);
    this.name = new.target.name;
    this.retryable = retryable;
  }
}

export class RateLimitError extends ProviderError {
  constructor(message = 'Provider rate limited') {
    super(message, true);
  }
}

export class TransientError extends ProviderError {
  constructor(message = 'Provider transient error') {
    super(message, true);
  }
}

export class PermanentError extends ProviderError {
  constructor(message = 'Provider permanent error') {
    super(message, false);
  }
}

import * as Sentry from '@sentry/node';

export function initSentry(dsn: string | undefined): void {
  if (!dsn) {
    return;
  }
  Sentry.init({ dsn, tracesSampleRate: 0.1 });
}

export function captureFailureRate(runId: number, provider: string, rate: number): void {
  Sentry.captureMessage(`Provider ${provider} failure rate ${rate.toFixed(2)} on run ${runId}`, {
    level: 'warning',
    tags: { provider, runId: String(runId) },
  });
}

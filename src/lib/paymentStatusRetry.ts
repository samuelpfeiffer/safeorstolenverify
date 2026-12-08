export const MAX_PAYMENT_STATUS_RETRIES = 5;

/** Retry temporary read failures. A rejected or missing session needs no retry. */
export function shouldRetryPaymentStatusError(error: unknown, attempt: number) {
  if (attempt >= MAX_PAYMENT_STATUS_RETRIES || !(error instanceof Error)) return false;

  if (error.name === 'FunctionsFetchError' || error.name === 'FunctionsRelayError') {
    return true;
  }

  if (error.name !== 'FunctionsHttpError' || !('context' in error)) return false;

  const response = error.context;
  if (!(response instanceof Response)) return false;
  return response.status === 408 || (response.status >= 500 && response.status < 600);
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_PAYMENT_STATUS_RETRIES, shouldRetryPaymentStatusError } from './paymentStatusRetry.ts';

function functionsError(name: string, status?: number) {
  return Object.assign(new Error(name), {
    name,
    context: status === undefined ? undefined : new Response(null, { status }),
  });
}

test('temporary payment status failures remain eligible for the existing retry budget', () => {
  const errors = [
    functionsError('FunctionsFetchError'),
    functionsError('FunctionsRelayError'),
    functionsError('FunctionsHttpError', 408),
    functionsError('FunctionsHttpError', 500),
    functionsError('FunctionsHttpError', 503),
  ];
  for (const error of errors) {
    assert.equal(shouldRetryPaymentStatusError(error, MAX_PAYMENT_STATUS_RETRIES - 1), true);
    assert.equal(shouldRetryPaymentStatusError(error, MAX_PAYMENT_STATUS_RETRIES), false);
  }
});

test('invalid, unauthorized, unknown and rate-limited payment status errors stop', () => {
  for (const status of [400, 401, 403, 404, 429]) {
    assert.equal(shouldRetryPaymentStatusError(functionsError('FunctionsHttpError', status), 0), false);
  }
  assert.equal(shouldRetryPaymentStatusError(new Error('Unexpected error'), 0), false);
  assert.equal(shouldRetryPaymentStatusError(null, 0), false);
});

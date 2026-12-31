import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import test from 'node:test';
import { socialRouter } from './social-routes.js';
import { router } from './auth-routes.js';
import { bankRestriction, positiveMoneyAmount } from './game-data.js';

test('bank amount validation accepts only positive whole-number amounts', () => {
  assert.equal(positiveMoneyAmount(1), 1);
  assert.equal(positiveMoneyAmount('2500'), 2500);
  for (const invalid of [0, -1, '1.5', 1.1, 'abc', Number.MAX_SAFE_INTEGER + 1, null]) {
    assert.equal(positiveMoneyAmount(invalid), null);
  }
});

test('bank restrictions match accepted-character and service-state rules', () => {
  assert.equal(bankRestriction({ id: { accepted: true } }), null);
  assert.equal(bankRestriction({ id: { accepted: false } }), 'character_not_accepted');
  assert.equal(bankRestriction({ id: { accepted: true }, prison: { status: true } }), 'bank_unavailable_in_prison');
  assert.equal(bankRestriction({ id: { accepted: true }, clamped: true }), 'bank_unavailable_while_clamped');
  assert.equal(bankRestriction({ id: { accepted: true }, serviceBlocked: { status: true } }), 'bank_service_blocked');
});

test('social feeds require authentication and do not access persistent storage anonymously', async t => {
  const app = express();
  app.use(express.json());
  app.use(router);
  app.use(socialRouter);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;

  const response = await fetch(`${origin}/api/social/x`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: 'authentication_required' });
});

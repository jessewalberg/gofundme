/* Unit tests for the pure interaction logic shared by app.js + analytics.js.
 * Zero dependencies — run with `node --test`. The browser loads the same
 * assets/core.js as a classic script (window.BloomCore); node requires it here. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const C = require('../assets/core.js');

test('fmtMoney groups thousands and rounds', () => {
  assert.equal(C.fmtMoney(112340), '$112,340');
  assert.equal(C.fmtMoney(112340.6), '$112,341');
  assert.equal(C.fmtMoney(0), '$0');
});

test('impactFor maps known tiers to their impact', () => {
  assert.match(C.impactFor(100), /sensor node/);
  assert.match(C.impactFor(25), /alert subscription/);
});

test('impactFor handles large gifts and small fallbacks', () => {
  assert.match(C.impactFor(2000), /season of coverage/);
  assert.match(C.impactFor(7), /grows the garden/);
});

test('shareIntent builds encoded channel URLs', () => {
  const u = C.shareIntent('x', 'https://e.com/f', 'minutes matter');
  assert.ok(u.includes('twitter.com/intent/tweet'));
  assert.ok(u.includes('minutes%20matter'));
  assert.ok(u.includes('https%3A%2F%2Fe.com%2Ff'));
  assert.ok(C.shareIntent('email', 'https://e.com', 'hi').startsWith('mailto:'));
});

test('shareIntent returns null for unknown channels', () => {
  assert.equal(C.shareIntent('carrier-pigeon', 'u', 't'), null);
});

test('nextVisitState: first visit is not a return', () => {
  const r = C.nextVisitState(null, 1000);
  assert.equal(r.count, 1);
  assert.equal(r.isReturn, false);
  assert.equal(r.firstSeen, 1000);
  assert.equal(r.lastSeen, 1000);
});

test('nextVisitState: a later visit is a return with day delta', () => {
  const prior = { count: 1, firstSeen: 0, lastSeen: 0 };
  const r = C.nextVisitState(prior, 2 * 86400000);
  assert.equal(r.count, 2);
  assert.equal(r.isReturn, true);
  assert.equal(r.daysSince, 2);
  assert.equal(r.firstSeen, 0, 'firstSeen is preserved');
});

test('donationProgress adds the gift and caps percent at 100', () => {
  const p = C.donationProgress(112340, 100, 150000);
  assert.equal(p.raised, 112440);
  assert.equal(p.pctRounded, 75);
  const capped = C.donationProgress(140000, 20000, 150000);
  assert.equal(capped.pctRounded, 100);
});

test('escapeHtml neutralizes markup', () => {
  assert.equal(C.escapeHtml('<b>&"'), '&lt;b&gt;&amp;&quot;');
});

'use strict';
// 64_MonthlyAutoPrep.gs pure helpers: which period a run targets, and the summary text it e-mails/Telegrams.
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeEnv } = require('./fakes');
const { plain } = require('./load');

test('autoPrepTargetPeriod_: the calendar month before the run date, including the year rollover', () => {
  const { c } = makeEnv();
  assert.equal(c.autoPrepTargetPeriod_(new Date(2026, 10, 2)), '2026-10', '2 Nov -> October');
  assert.equal(c.autoPrepTargetPeriod_(new Date(2026, 0, 2)), '2025-12', '2 Jan -> December of the prior year');
  assert.equal(c.autoPrepTargetPeriod_(new Date(2026, 2, 31)), '2026-02', '31 Mar -> February');
});

test('autoPrep_summaryText_: lists each step OK/FAIL, the readiness breakdown, and never claims anything was approved', () => {
  const { c } = makeEnv();
  const readinessStep = { step: 'CHECK_READINESS', ok: true, result: { ready: 3, warn: 1, hold: 2, blocked: 0,
    byPopulation: { STAFF: { ready: 3, warn: 1, hold: 0, blocked: 0 }, PUNE_STAFF: { ready: 0, warn: 0, hold: 2, blocked: 0 } } } };
  const steps = [
    { step: 'PREPARE_MONTH', ok: true, result: { periodRowsAdded: 4 } },
    { step: 'GENERATE_ATTENDANCE', ok: false, error: 'No ATTENDANCE_DAILY rows for 2026-11' },
    readinessStep,
  ];
  const text = c.autoPrep_summaryText_('2026-11', steps, readinessStep);
  assert.match(text, /Monthly auto-prep for 2026-11:/);
  assert.match(text, /OK\s+PREPARE_MONTH/);
  assert.match(text, /FAIL GENERATE_ATTENDANCE: No ATTENDANCE_DAILY rows for 2026-11/);
  assert.match(text, /READINESS: 3 ready, 1 warn, 2 hold, 0 blocked/);
  assert.match(text, /STAFF: ready 3, warn 1, hold 0, blocked 0/);
  assert.match(text, /PUNE_STAFF: ready 0, warn 0, hold 2, blocked 0/);
  assert.match(text, /Nothing was approved, calculated, or locked\./);
  assert.doesNotMatch(text, /CHECK_READINESS/, 'the readiness step is reported as READINESS:, not listed again as a plain step');
});

test('autoPrep_summaryText_: a failed readiness check is reported, not silently dropped', () => {
  const { c } = makeEnv();
  const readinessStep = { step: 'CHECK_READINESS', ok: false, error: 'boom' };
  const text = c.autoPrep_summaryText_('2026-11', [readinessStep], readinessStep);
  assert.match(text, /READINESS: could not run - boom/);
});

test('monthlyAutoPrepRun and the three menu wrappers exist as plain functions (callable by a time-driven trigger or the menu)', () => {
  const { c } = makeEnv();
  ['monthlyAutoPrepRun', 'installMonthlyAutoPrepTrigger', 'removeMonthlyAutoPrepTrigger',
    'menuInstallMonthlyAutoPrep', 'menuRemoveMonthlyAutoPrep', 'menuRunMonthlyAutoPrepNow'].forEach((name) => {
    assert.equal(typeof c[name], 'function', name);
  });
});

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

test('autoPrep_summaryText_: lists each step OK/FAIL, the readiness + calculate breakdown, and never claims anything was approved or locked', () => {
  const { c } = makeEnv();
  const readinessStep = { step: 'CHECK_READINESS', ok: true, result: { ready: 3, warn: 1, hold: 2, blocked: 0,
    byPopulation: { STAFF: { ready: 3, warn: 1, hold: 0, blocked: 0 }, PUNE_STAFF: { ready: 0, warn: 0, hold: 2, blocked: 0 } } } };
  const calcStep = { step: 'CALCULATE_DRAFT', ok: true, result: { calculated: ['STAFF', 'PUNE_STAFF'],
    skipped: [{ pop: 'CONSULTANT', status: 'HR_APPROVED' }] } };
  const steps = [
    { step: 'PREPARE_MONTH', ok: true, result: { periodRowsAdded: 4 } },
    { step: 'GENERATE_ATTENDANCE', ok: false, error: 'No ATTENDANCE_DAILY rows for 2026-11' },
    readinessStep, calcStep,
  ];
  const text = c.autoPrep_summaryText_('2026-11', steps, readinessStep, calcStep);
  assert.match(text, /Monthly auto-prep for 2026-11:/);
  assert.match(text, /OK\s+PREPARE_MONTH/);
  assert.match(text, /FAIL GENERATE_ATTENDANCE: No ATTENDANCE_DAILY rows for 2026-11/);
  assert.match(text, /READINESS: 3 ready, 1 warn, 2 hold, 0 blocked/);
  assert.match(text, /STAFF: ready 3, warn 1, hold 0, blocked 0/);
  assert.match(text, /PUNE_STAFF: ready 0, warn 0, hold 2, blocked 0/);
  assert.match(text, /CALCULATE_DRAFT: calculated STAFF, PUNE_STAFF/);
  assert.match(text, /skipped \(already past draft, left untouched\): CONSULTANT \(HR_APPROVED\)/);
  assert.match(text, /Nothing was approved or locked\./);
  assert.doesNotMatch(text, /^CHECK_READINESS/m, 'the readiness step is reported as READINESS:, not listed again as a plain step');
});

test('autoPrep_summaryText_: a failed readiness check and a failed calculate step are both reported, not silently dropped', () => {
  const { c } = makeEnv();
  const readinessStep = { step: 'CHECK_READINESS', ok: false, error: 'boom' };
  const calcStep = { step: 'CALCULATE_DRAFT', ok: false, error: 'bang' };
  const text = c.autoPrep_summaryText_('2026-11', [readinessStep, calcStep], readinessStep, calcStep);
  assert.match(text, /READINESS: could not run - boom/);
  assert.match(text, /CALCULATE_DRAFT: could not run - bang/);
});

test('autoPrep_csvCell_: quotes a value only when it contains a comma, quote, or newline', () => {
  const { c } = makeEnv();
  assert.equal(c.autoPrep_csvCell_('STAFF'), 'STAFF');
  assert.equal(c.autoPrep_csvCell_(1234), '1234');
  assert.equal(c.autoPrep_csvCell_(null), '');
  assert.equal(c.autoPrep_csvCell_('Smith, John'), '"Smith, John"');
  assert.equal(c.autoPrep_csvCell_('Say "hi"'), '"Say ""hi"""');
  assert.equal(c.autoPrep_csvCell_('line1\nline2'), '"line1\nline2"');
});

test('autoPrep_calculateSafePopulations_: calculates PENDING/DRAFT/blank populations, skips HR_APPROVED/ACCOUNTS_APPROVED/LOCKED without recalculating them', () => {
  const { c, put } = makeEnv();
  const period = '2026-11';
  put('PAYROLL_PERIOD_CATEGORY', ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'STATUS'], [
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'STAFF', WORKING_DAYS: 26, STATUS: 'PENDING' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'PERMANENT_WORKER', WORKING_DAYS: 26, STATUS: '' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'CONSULTANT', WORKING_DAYS: 26, STATUS: 'HR_APPROVED' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'PUNE_STAFF', WORKING_DAYS: 26, STATUS: 'LOCKED' },
  ]);
  const calculated = [];
  c.calculateDraft = (p, pop) => { calculated.push(pop); };
  c.populationList = () => ['STAFF', 'PERMANENT_WORKER', 'CONSULTANT', 'PUNE_STAFF'];
  const res = plain(c.autoPrep_calculateSafePopulations_(period));
  assert.deepEqual(calculated.sort(), ['PERMANENT_WORKER', 'STAFF']);
  assert.deepEqual(res.calculated.sort(), ['PERMANENT_WORKER', 'STAFF']);
  assert.deepEqual(res.skipped.sort((a, b) => a.pop.localeCompare(b.pop)),
    [{ pop: 'CONSULTANT', status: 'HR_APPROVED' }, { pop: 'PUNE_STAFF', status: 'LOCKED' }]);
});

test('autoPrep_ensureWorkingDays_: auto-computes WORKING_DAYS from weekly-off and unpaid holidays; leaves already-set values alone', () => {
  const { c, put } = makeEnv();
  const period = '2026-11'; // 30 days; Sundays = 1,8,15,22,29 (5 total)
  put('PAYROLL_PERIOD_CATEGORY', ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'STATUS'], [
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'STAFF',            WORKING_DAYS: '',  STATUS: 'PENDING' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'PERMANENT_WORKER', WORKING_DAYS: 24,  STATUS: 'PENDING' }, // already set
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'CONSULTANT',       WORKING_DAYS: '',  STATUS: 'PENDING' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'PUNE_STAFF',       WORKING_DAYS: '',  STATUS: 'PENDING' },
  ]);
  // VFL weekly off = SUN, PUNE weekly off = SUN (same for simplicity)
  put('PAYROLL_CONTROL', ['KEY', 'VALUE'], [
    { KEY: 'VFL_WEEKLY_OFF',  VALUE: 'SUN' },
    { KEY: 'PUNE_WEEKLY_OFF', VALUE: 'SUN' },
  ]);
  // One UNPAID holiday for VFL on 2026-11-10 (Mon); one PAID holiday on 2026-11-05 (Thu) - paid should NOT reduce WD
  put('HOLIDAY_CALENDAR', ['DATE', 'SITE', 'HOLIDAY_NAME', 'PAID'], [
    { DATE: '2026-11-10', SITE: 'VFL',  HOLIDAY_NAME: 'Factory Day',   PAID: 'N' },
    { DATE: '2026-11-05', SITE: 'VFL',  HOLIDAY_NAME: 'Company Hol',   PAID: 'Y' },
    { DATE: '2026-11-14', SITE: 'ALL',  HOLIDAY_NAME: 'Govt Holiday',  PAID: 'N' }, // ALL-site, should affect VFL+PUNE
  ]);
  put('PAYROLL_CATEGORY_CONFIG', ['CATEGORY_CODE', 'SITE', 'ACTIVE'], [
    { CATEGORY_CODE: 'STAFF',            SITE: 'VFL',  ACTIVE: 'Y' },
    { CATEGORY_CODE: 'PERMANENT_WORKER', SITE: 'VFL',  ACTIVE: 'Y' },
    { CATEGORY_CODE: 'CONSULTANT',       SITE: 'VFL',  ACTIVE: 'Y' },
    { CATEGORY_CODE: 'PUNE_STAFF',       SITE: 'PUNE', ACTIVE: 'Y' },
  ]);

  const written = c.autoPrep_ensureWorkingDays_(period);
  assert.equal(written, 3, 'should write 3 rows (PERMANENT_WORKER already had 24)');

  const rows = plain(c.readObjects('PAYROLL_PERIOD_CATEGORY')).filter(r => r.PAYROLL_MONTH === period);
  const wd = Object.fromEntries(rows.map(r => [r.PAYROLL_CATEGORY, r.WORKING_DAYS]));

  // Nov 2026: 30 days - 5 Sundays = 25; - 1 unpaid VFL holiday (Nov 10) - 1 ALL-site unpaid (Nov 14) = 23
  assert.equal(Number(wd.STAFF), 23, 'STAFF: 25 days - 2 unpaid holidays');
  assert.equal(Number(wd.PERMANENT_WORKER), 24, 'PERMANENT_WORKER: untouched (already set)');
  assert.equal(Number(wd.CONSULTANT), 23, 'CONSULTANT: same as STAFF (VFL site)');
  // PUNE: 25 - 1 ALL-site unpaid (Nov 14; VFL-specific Nov 10 excluded) = 24
  assert.equal(Number(wd.PUNE_STAFF), 24, 'PUNE_STAFF: 25 days - 1 ALL-site unpaid holiday');
});

test('autoPrep_ensureWorkingDays_: returns 0 and writes nothing when all populations already have positive WORKING_DAYS', () => {
  const { c, put } = makeEnv();
  const period = '2026-11';
  put('PAYROLL_PERIOD_CATEGORY', ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'STATUS'], [
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'STAFF', WORKING_DAYS: 25, STATUS: 'PENDING' },
  ]);
  put('PAYROLL_CONTROL', ['KEY', 'VALUE'], [{ KEY: 'VFL_WEEKLY_OFF', VALUE: 'SUN' }]);
  assert.equal(c.autoPrep_ensureWorkingDays_(period), 0);
});

test('monthlyAutoPrepRun and the three menu wrappers exist as plain functions (callable by a time-driven trigger or the menu)', () => {
  const { c } = makeEnv();
  ['monthlyAutoPrepRun', 'installMonthlyAutoPrepTrigger', 'removeMonthlyAutoPrepTrigger',
    'menuInstallMonthlyAutoPrep', 'menuRemoveMonthlyAutoPrep', 'menuRunMonthlyAutoPrepNow'].forEach((name) => {
    assert.equal(typeof c[name], 'function', name);
  });
});

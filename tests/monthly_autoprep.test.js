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

test('autoPrep_summaryText_: null readinessStep (Phase 2 calc-only run) emits a "ran in Phase 1" line instead of crashing', () => {
  const { c } = makeEnv();
  const calcStep = { step: 'CALCULATE_DRAFT', ok: true, result: { calculated: ['STAFF'], skipped: [] } };
  const text = c.autoPrep_summaryText_('2026-11', [calcStep], null, calcStep);
  assert.match(text, /READINESS: ran in Phase 1/);
  assert.match(text, /CALCULATE_DRAFT: calculated STAFF/);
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

test('autoPrep_ensureWorkingDays_: counts distinct ATTENDANCE_DAILY dates for the period; leaves already-set values alone', () => {
  const { c, put } = makeEnv();
  const period = '2026-11';
  // HR submitted attendance for 23 distinct days in Nov 2026 (factory working days)
  const attendanceDates = [
    '2026-11-02','2026-11-03','2026-11-04','2026-11-05','2026-11-06','2026-11-07',
    '2026-11-09','2026-11-10','2026-11-11','2026-11-12','2026-11-13','2026-11-14',
    '2026-11-16','2026-11-17','2026-11-18','2026-11-19','2026-11-20','2026-11-21',
    '2026-11-23','2026-11-24','2026-11-25','2026-11-26','2026-11-27',
  ];
  const dailyRows = attendanceDates.flatMap(d => [
    { DATE: d, EMP_ID: 'EMP01', CODE: 'P', STATUS: 'VALID' },
    { DATE: d, EMP_ID: 'EMP02', CODE: 'P', STATUS: 'VALID' },
  ]);
  put('ATTENDANCE_DAILY', ['DATE', 'EMP_ID', 'CODE', 'STATUS'], dailyRows);
  put('PAYROLL_PERIOD_CATEGORY', ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'STATUS'], [
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'STAFF',            WORKING_DAYS: '',  STATUS: 'PENDING' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'PERMANENT_WORKER', WORKING_DAYS: 24,  STATUS: 'PENDING' }, // already set
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'CONSULTANT',       WORKING_DAYS: '',  STATUS: 'PENDING' },
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'PUNE_STAFF',       WORKING_DAYS: '',  STATUS: 'PENDING' },
  ]);

  const written = c.autoPrep_ensureWorkingDays_(period);
  assert.equal(written, 3, 'should write 3 rows (PERMANENT_WORKER already had 24)');

  const rows = plain(c.readObjects('PAYROLL_PERIOD_CATEGORY')).filter(r => r.PAYROLL_MONTH === period);
  const wd = Object.fromEntries(rows.map(r => [r.PAYROLL_CATEGORY, r.WORKING_DAYS]));

  // 23 distinct dates in ATTENDANCE_DAILY = 23 working days (what HR actually entered)
  assert.equal(Number(wd.STAFF),            23, 'STAFF: 23 days from form data');
  assert.equal(Number(wd.PERMANENT_WORKER), 24, 'PERMANENT_WORKER: untouched (already set)');
  assert.equal(Number(wd.CONSULTANT),       23, 'CONSULTANT: 23 days from form data');
  assert.equal(Number(wd.PUNE_STAFF),       23, 'PUNE_STAFF: 23 days from form data');
});

test('autoPrep_ensureWorkingDays_: returns 0 and writes nothing when all populations already have positive WORKING_DAYS', () => {
  const { c, put } = makeEnv();
  const period = '2026-11';
  put('ATTENDANCE_DAILY', ['DATE', 'EMP_ID', 'CODE', 'STATUS'], [
    { DATE: '2026-11-03', EMP_ID: 'EMP01', CODE: 'P', STATUS: 'VALID' },
    { DATE: '2026-11-04', EMP_ID: 'EMP01', CODE: 'P', STATUS: 'VALID' },
  ]);
  put('PAYROLL_PERIOD_CATEGORY', ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'STATUS'], [
    { PAYROLL_MONTH: period, PAYROLL_CATEGORY: 'STAFF', WORKING_DAYS: 25, STATUS: 'PENDING' },
  ]);
  assert.equal(c.autoPrep_ensureWorkingDays_(period), 0);
});

test('monthlyAutoPrepRun, monthlyAutoPrepCalcRun and the menu wrappers exist as plain functions (callable by a time-driven trigger or the menu)', () => {
  const { c } = makeEnv();
  ['monthlyAutoPrepRun', 'monthlyAutoPrepCalcRun',
    'installMonthlyAutoPrepTrigger', 'removeMonthlyAutoPrepTrigger',
    'menuInstallMonthlyAutoPrep', 'menuRemoveMonthlyAutoPrep',
    'menuRunMonthlyAutoPrepNow', 'menuRunMonthlyAutoPrepCalcNow'].forEach((name) => {
    assert.equal(typeof c[name], 'function', name);
  });
});

/**
 * 63_MonthlyAutoPrep.gs - unattended monthly data prep + draft calculation.
 *
 * Runs the mechanical, non-approval steps for the month that just ended: prepares the period, rolls the already
 * -collected daily attendance into the monthly register, and syncs OT / canteen / efficiency / leave from their
 * sources. Then checks readiness, calculates a draft for every population that isn't already HR/Accounts-approved
 * or locked, e-mails the draft (as a CSV) to HR + the owner, and sends a plain-text summary.
 *
 * It NEVER approves attendance, never HR/Accounts-approves, never locks a population, and never recalculates a
 * population that is already HR_APPROVED/ACCOUNTS_APPROVED (that would silently reset the approval - see
 * calculateDraft's own doc comment). Those stay a human action from the HR OS menu - this file only removes the
 * clicking that has no judgement call in it, matching Setup > Install triggers already in this project.
 */
var MONTHLY_AUTOPREP_HANDLER = 'monthlyAutoPrepRun';
var MONTHLY_AUTOPREP_DAY = 3;   // day of month the trigger fires on (the month just ended needs a couple of days
                                 // for the last daily-attendance submissions and OT/canteen/efficiency form answers)
var MONTHLY_AUTOPREP_HOUR = 6;  // hour, in HROS_TZ, the trigger fires at

/** Pure: the period (YYYY-MM) auto-prep targets when run on date `now` - the calendar month before it. */
function autoPrepTargetPeriod_(now) {
  var y = now.getFullYear(), m = now.getMonth(); // 0-based; previous calendar month
  var py = m === 0 ? y - 1 : y, pm = m === 0 ? 12 : m;
  return py + '-' + pad2_(pm);
}

/** Runs fn(), catching its error so one failed step never stops the rest of the monthly run. */
function autoPrep_step_(label, fn) {
  try { return { step: label, ok: true, result: fn() }; }
  catch (e) { return { step: label, ok: false, error: String(e && e.message ? e.message : e) }; }
}

/**
 * The scheduled entry point (also runnable by hand: HR OS > Setup > Run monthly auto-prep now). Prepares the
 * month, generates attendance from the daily data, syncs the OT/canteen/efficiency/leave feeds, checks readiness,
 * calculates a draft for every population that is safe to (re)calculate, e-mails the draft as a CSV to HR + the
 * owner, and sends a plain-text summary. Approves and locks nothing, ever.
 */
function monthlyAutoPrepRun() {
  var period = autoPrepTargetPeriod_(new Date());
  autoPrep_ensureWorkingDays_(period); // fill blanks before any step runs
  var steps = [];
  steps.push(autoPrep_step_('PREPARE_MONTH', function () { return prepareMonth(period); }));
  steps.push(autoPrep_step_('GENERATE_ATTENDANCE', function () { return generateMonthlyAttendance(period); }));
  steps.push(autoPrep_step_('SYNC_OT', function () { return syncOtFromForm(period); }));
  steps.push(autoPrep_step_('SYNC_CANTEEN', function () { return syncCanteenFromForm(period); }));
  steps.push(autoPrep_step_('SYNC_EFFICIENCY', function () { return syncEfficiencyFromForm(period); }));
  steps.push(autoPrep_step_('SYNC_LEAVE', function () { return syncLeaveFromSource(period); }));
  var readinessStep = autoPrep_step_('CHECK_READINESS', function () { return checkReadiness(period, null); });
  steps.push(readinessStep);
  var calcStep = autoPrep_step_('CALCULATE_DRAFT', function () { return autoPrep_calculateSafePopulations_(period); });
  steps.push(calcStep);

  audit('AUTOPREP_RUN', period, '', { ok: steps.filter(function (s) { return s.ok; }).length,
    failed: steps.filter(function (s) { return !s.ok; }).length });

  var text = autoPrep_summaryText_(period, steps, readinessStep, calcStep);
  var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  text = text + '\n\nOpen HR OS sheet to review: ' + sheetUrl;
  var hr = notifyEmailList(getControl('HR_APPROVER_EMAIL', ''));
  var owner = notifyEmailList(getOwnerApproverEmail());
  var to = [];
  hr.concat(owner).forEach(function (e) { if (to.indexOf(e) < 0) to.push(e); });
  notify_(to, 'HR OS: ' + period + ' monthly prep done - review before HR approve', text);
  if (calcStep.ok && calcStep.result.calculated.length) autoPrep_emailDraftCsv_(period, to);

  return { period: period, steps: steps };
}

/**
 * Calculates a draft for every population that is PENDING/DRAFT/blank for `period` (never for one already
 * HR_APPROVED, ACCOUNTS_APPROVED, or LOCKED - calculateDraft would silently reset an existing approval, which an
 * unattended run must never do). Returns { calculated: [pop...], skipped: [{pop, status}...] }.
 */
function autoPrep_calculateSafePopulations_(period) {
  var rows = readObjects(TABS.PAYROLL_PERIOD_CATEGORY).filter(function (r) { return normalizePeriod(r.PAYROLL_MONTH) === period; });
  var statusOf = {};
  rows.forEach(function (r) { statusOf[String(r.PAYROLL_CATEGORY).trim()] = String(r.STATUS || '').trim().toUpperCase(); });
  var unsafe = [PERIOD_STATUS.HR_APPROVED, PERIOD_STATUS.ACCOUNTS_APPROVED, PERIOD_STATUS.LOCKED];
  var calculated = [], skipped = [];
  populationList().forEach(function (pop) {
    var st = statusOf[pop] || '';
    if (st === LEGACY_WORKING_DAYS_APPROVED) st = PERIOD_STATUS.PENDING;
    if (unsafe.indexOf(st) >= 0) { skipped.push({ pop: pop, status: st || 'NONE' }); return; }
    calculateDraft(period, pop);
    calculated.push(pop);
  });
  return { calculated: calculated, skipped: skipped };
}

/**
 * Fills blank/zero WORKING_DAYS in PAYROLL_PERIOD_CATEGORY for `period`.
 * Working days = count of distinct dates HR submitted attendance for (via form → ATTENDANCE_DAILY).
 * No attendance data yet → returns 0 and writes nothing (HR fills manually).
 * Already-set positive values are left untouched.
 */
function autoPrep_ensureWorkingDays_(period) {
  var dates = {};
  readObjects(TABS.ATTENDANCE_DAILY).forEach(function (r) {
    var d = toIsoDate(r.DATE);
    if (d.slice(0, 7) === period) dates[d] = true;
  });
  var defaultWd = Object.keys(dates).length;
  if (!defaultWd) return 0; // no attendance data entered yet
  var updates = [];
  readObjects(TABS.PAYROLL_PERIOD_CATEGORY).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    var wd = Number(r.WORKING_DAYS);
    if (wd > 0) return;
    updates.push({ row: r._row, values: { WORKING_DAYS: defaultWd } });
  });
  if (updates.length) updateRows(TABS.PAYROLL_PERIOD_CATEGORY, updates);
  return updates.length;
}

/** Builds a CSV of every PAYROLL_DRAFT row for `period` and e-mails it to `to`, clearly marked as a draft. */
function autoPrep_emailDraftCsv_(period, to) {
  var rows = readObjects(TABS.PAYROLL_DRAFT).filter(function (r) { return normalizePeriod(r.PERIOD) === period; });
  var csv = [OUTPUT_COLUMNS.join(',')].concat(rows.map(function (r) {
    return OUTPUT_COLUMNS.map(function (c) { return autoPrep_csvCell_(r[c]); }).join(',');
  })).join('\n');
  var blob = Utilities.newBlob(csv, 'text/csv', 'Payroll_Draft_' + period + '.csv');
  var draftSheet = getSheet(TABS.PAYROLL_DRAFT);
  var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl() +
    (draftSheet ? '#gid=' + draftSheet.getSheetId() : '');
  notify_requireEmailQuota_();
  MailApp.sendEmail({ to: to.join(','), subject: 'HR OS: ' + period + ' payroll DRAFT calculated - ' +
    'review before HR approve', name: 'Varsha Forgings HR OS', attachments: [blob],
    body: 'Attached is the calculated DRAFT for ' + period + ' (' + rows.length + ' row(s)).\n\n' +
      'Review in the HR OS sheet (PAYROLL_DRAFT tab): ' + sheetUrl + '\n\n' +
      'THIS IS A DRAFT, NOT A FINAL PAYROLL. Nothing has been HR-approved, Accounts-approved, or locked. ' +
      'Review the numbers, make corrections if needed, then from the HR OS menu: HR approve -> Accounts approve -> Lock period.' });
  audit('AUTOPREP_DRAFT_EMAILED', period, '', { to: to, rows: rows.length });
}

function autoPrep_csvCell_(v) {
  var s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/** Fail-closed: skip the quota check only when the quota function is unavailable (older Apps Script shim in tests). */
function notify_requireEmailQuota_() {
  if (typeof MailApp === 'undefined' || !MailApp.getRemainingDailyQuota) return;
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('No e-mail quota left today - draft CSV not sent');
}

/** Pure: builds the plain-text status message sent after a run. */
function autoPrep_summaryText_(period, steps, readinessStep, calcStep) {
  var lines = ['Monthly auto-prep for ' + period + ':'];
  steps.forEach(function (s) {
    if (s === readinessStep || s === calcStep) return; // reported separately below, with their own breakdown
    lines.push((s.ok ? 'OK  ' : 'FAIL') + ' ' + s.step + (s.ok ? '' : ': ' + s.error));
  });
  if (readinessStep.ok) {
    var r = readinessStep.result;
    lines.push('READINESS: ' + r.ready + ' ready, ' + r.warn + ' warn, ' + r.hold + ' hold, ' + r.blocked + ' blocked');
    Object.keys(r.byPopulation || {}).forEach(function (pop) {
      var p = r.byPopulation[pop];
      lines.push('  ' + pop + ': ready ' + p.ready + ', warn ' + p.warn + ', hold ' + p.hold + ', blocked ' + p.blocked);
    });
  } else {
    lines.push('READINESS: could not run - ' + readinessStep.error);
  }
  if (calcStep.ok) {
    var c = calcStep.result;
    lines.push('CALCULATE_DRAFT: calculated ' + (c.calculated.length ? c.calculated.join(', ') : 'none'));
    if (c.skipped.length) {
      lines.push('  skipped (already past draft, left untouched): ' +
        c.skipped.map(function (s) { return s.pop + ' (' + s.status + ')'; }).join(', '));
    }
  } else {
    lines.push('CALCULATE_DRAFT: could not run - ' + calcStep.error);
  }
  lines.push('Nothing was approved or locked. Still needed from the HR OS menu: Approve attendance, ' +
    'Mark feed complete (per feed), Check readiness (after any fix), HR approve, Accounts approve, Lock period.');
  return lines.join('\n');
}

// ---------------------------------------------------------------- install / remove (owner only, explicit menu action)

/** Installs the monthly time-driven trigger. Owner only, matching installReminderTriggers. Idempotent. */
function installMonthlyAutoPrepTrigger() {
  notify_requireOwner_();
  var already = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === MONTHLY_AUTOPREP_HANDLER; });
  if (already) return { created: false, message: 'Already installed.' };
  ScriptApp.newTrigger(MONTHLY_AUTOPREP_HANDLER).timeBased().onMonthDay(MONTHLY_AUTOPREP_DAY)
    .atHour(MONTHLY_AUTOPREP_HOUR).inTimezone(HROS_TZ).create();
  var res = { created: true, day: MONTHLY_AUTOPREP_DAY, hour: MONTHLY_AUTOPREP_HOUR, timezone: HROS_TZ };
  audit('AUTOPREP_TRIGGER_INSTALL', '', '', res);
  return res;
}

function removeMonthlyAutoPrepTrigger() {
  notify_requireOwner_();
  var removed = false;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() !== MONTHLY_AUTOPREP_HANDLER) return;
    ScriptApp.deleteTrigger(t);
    removed = true;
  });
  audit('AUTOPREP_TRIGGER_REMOVE', '', '', { removed: removed });
  return { removed: removed };
}

function menuInstallMonthlyAutoPrep() { run_('Install monthly auto-prep trigger', installMonthlyAutoPrepTrigger); }
function menuRemoveMonthlyAutoPrep() { run_('Remove monthly auto-prep trigger', removeMonthlyAutoPrepTrigger); }
function menuRunMonthlyAutoPrepNow() { run_('Run monthly auto-prep now', monthlyAutoPrepRun); }

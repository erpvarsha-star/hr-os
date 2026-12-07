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
var MONTHLY_AUTOPREP_CALC_HANDLER = 'monthlyAutoPrepCalcRun';
var MONTHLY_AUTOPREP_DAY = 3;   // day of month the trigger fires on (the month just ended needs a couple of days
                                 // for the last daily-attendance submissions and OT/canteen/efficiency form answers)
var MONTHLY_AUTOPREP_HOUR = 6;  // hour the PREP trigger fires at (steps 1-7: prepare, attendance, syncs, readiness)
var MONTHLY_AUTOPREP_CALC_HOUR = 7; // hour the CALC trigger fires at (step 8: calculate draft + email)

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
 * Phase-1 trigger entry point (Day 3, 6am): prepares the period, rolls attendance, syncs all feeds, checks
 * readiness. Does NOT calculate the draft - that runs 1 hour later in monthlyAutoPrepCalcRun to stay within
 * Apps Script's 6-minute execution limit. Approves and locks nothing, ever.
 */
function monthlyAutoPrepRun() {
  var period = autoPrepTargetPeriod_(new Date());
  autoPrep_ensureWorkingDays_(period); // fill blanks before any step runs
  SpreadsheetApp.flush();              // commit working-days write so CHECK_READINESS reads the new value
  var steps = [];
  steps.push(autoPrep_step_('PREPARE_MONTH', function () { return prepareMonth(period); }));
  steps.push(autoPrep_step_('GENERATE_ATTENDANCE', function () { return generateMonthlyAttendance(period); }));
  steps.push(autoPrep_step_('SYNC_OT', function () { return syncOtFromForm(period); }));
  steps.push(autoPrep_step_('SYNC_CANTEEN', function () { return syncCanteenFromForm(period); }));
  steps.push(autoPrep_step_('SYNC_EFFICIENCY', function () { return syncEfficiencyFromForm(period); }));
  steps.push(autoPrep_step_('SYNC_LEAVE', function () { return syncLeaveFromSource(period); }));
  var readinessStep = autoPrep_step_('CHECK_READINESS', function () { return checkReadiness(period, null); });
  steps.push(readinessStep);

  audit('AUTOPREP_RUN', period, '', { ok: steps.filter(function (s) { return s.ok; }).length,
    failed: steps.filter(function (s) { return !s.ok; }).length });

  var text = autoPrep_summaryText_(period, steps, readinessStep, null);
  var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  text = text + '\n\nDraft calculation will follow in ~1 hour. Open HR OS sheet to review: ' + sheetUrl;
  var hr = notifyEmailList(getControl('HR_APPROVER_EMAIL', ''));
  var owner = notifyEmailList(getOwnerApproverEmail());
  var to = [];
  hr.concat(owner).forEach(function (e) { if (to.indexOf(e) < 0) to.push(e); });
  notify_(to, 'HR OS: ' + period + ' monthly prep done - draft calculation running next', text);

  return { period: period, steps: steps };
}

/**
 * Phase-2 trigger entry point (Day 3, 7am): calculates the payroll draft for all safe populations, generates the
 * monthly ATT_SUMMARY tab, and e-mails the draft CSV to HR + owner. Runs 1 hour after monthlyAutoPrepRun to stay
 * within Apps Script's execution limit.
 */
function monthlyAutoPrepCalcRun() {
  var period = autoPrepTargetPeriod_(new Date());
  autoPrep_ensureWorkingDays_(period); // safety net: fill any blanks PREPARE_MONTH may have created
  SpreadsheetApp.flush();
  var snapStep = autoPrep_step_('CREATE_PERIOD_SNAPSHOT_TABS', function () { return autoPrep_createPeriodSnapshot_(period); });
  var calcStep = autoPrep_step_('CALCULATE_DRAFT', function () { return autoPrep_calculateSafePopulations_(period); });
  var attStep = autoPrep_step_('GENERATE_ATT_SUMMARY', function () { return autoPrep_generateAttSummary_(period); });
  // CHECK_READINESS already ran in Phase 1 (monthlyAutoPrepRun); skipping here to stay within the 6-minute limit.

  audit('AUTOPREP_CALC_RUN', period, '', { snapOk: snapStep.ok, calcOk: calcStep.ok, attSummaryOk: attStep.ok });

  var text = autoPrep_summaryText_(period, [attStep], null, calcStep);
  var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  text = text + '\n\nOpen HR OS sheet to review: ' + sheetUrl;
  var hr = notifyEmailList(getControl('HR_APPROVER_EMAIL', ''));
  var owner = notifyEmailList(getOwnerApproverEmail());
  var to = [];
  hr.concat(owner).forEach(function (e) { if (to.indexOf(e) < 0) to.push(e); });
  notify_(to, 'HR OS: ' + period + ' payroll DRAFT calculated - review before HR approve', text);
  if (calcStep.ok && calcStep.result.calculated.length) autoPrep_emailDraftCsv_(period, to);

  return { period: period, calcStep: calcStep, attStep: attStep };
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
  if (!readinessStep) {
    lines.push('READINESS: ran in Phase 1 (prep phase) - see earlier notification');
  } else if (readinessStep.ok) {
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

/** Installs both monthly triggers (prep at 6am, calc at 7am). Owner only. Idempotent. */
function installMonthlyAutoPrepTrigger() {
  notify_requireOwner_();
  var existing = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  var createdPrep = false, createdCalc = false;
  if (existing.indexOf(MONTHLY_AUTOPREP_HANDLER) < 0) {
    ScriptApp.newTrigger(MONTHLY_AUTOPREP_HANDLER).timeBased().onMonthDay(MONTHLY_AUTOPREP_DAY)
      .atHour(MONTHLY_AUTOPREP_HOUR).inTimezone(HROS_TZ).create();
    createdPrep = true;
  }
  if (existing.indexOf(MONTHLY_AUTOPREP_CALC_HANDLER) < 0) {
    ScriptApp.newTrigger(MONTHLY_AUTOPREP_CALC_HANDLER).timeBased().onMonthDay(MONTHLY_AUTOPREP_DAY)
      .atHour(MONTHLY_AUTOPREP_CALC_HOUR).inTimezone(HROS_TZ).create();
    createdCalc = true;
  }
  var res = { createdPrep: createdPrep, createdCalc: createdCalc,
    day: MONTHLY_AUTOPREP_DAY, prepHour: MONTHLY_AUTOPREP_HOUR, calcHour: MONTHLY_AUTOPREP_CALC_HOUR, timezone: HROS_TZ };
  audit('AUTOPREP_TRIGGER_INSTALL', '', '', res);
  return res;
}

function removeMonthlyAutoPrepTrigger() {
  notify_requireOwner_();
  var removed = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var h = t.getHandlerFunction();
    if (h !== MONTHLY_AUTOPREP_HANDLER && h !== MONTHLY_AUTOPREP_CALC_HANDLER) return;
    ScriptApp.deleteTrigger(t);
    removed++;
  });
  audit('AUTOPREP_TRIGGER_REMOVE', '', '', { removed: removed });
  return { removed: removed };
}

function menuInstallMonthlyAutoPrep() { run_('Install monthly auto-prep trigger', installMonthlyAutoPrepTrigger); }
function menuRemoveMonthlyAutoPrep() { run_('Remove monthly auto-prep trigger', removeMonthlyAutoPrepTrigger); }
function menuRunMonthlyAutoPrepNow() { run_('Run monthly auto-prep now', monthlyAutoPrepRun); }
function menuRunMonthlyAutoPrepCalcNow() { run_('Run monthly auto-prep: calculate draft now', monthlyAutoPrepCalcRun); }

// ---------------------------------------------------------------- ATT_SUMMARY generation

/**
 * Creates (or clears) the "{period} ATT_SUMMARY" tab and writes one row per employee showing attendance code
 * counts deduced from ATTENDANCE_DAILY. Duplicate form submissions are resolved by taking the last code per
 * (EMP_ID, DATE) pair (last row in sheet order wins, matching the HR form-override policy).
 * Returns { employees: N, tab: tabName } or { employees: 0 } when no data exists yet.
 */
function autoPrep_generateAttSummary_(period) {
  var HEADER = ['EMP_ID', 'SITE', 'PRESENT(P)', 'HALF_DAY(HD)', 'PAID_HOLIDAY(PH)',
                'ABSENT(A)', 'WEEKLY_OFF(WO)', 'OT', 'OTHER', 'TOTAL_DATES'];

  // Last code per (EMP_ID, DATE) wins
  var last = {};
  readObjects(TABS.ATTENDANCE_DAILY).forEach(function (r) {
    var date = toIsoDate(r.DATE).slice(0, 10);
    if (!date || date.slice(0, 7) !== period) return;
    var empId = String(r.EMP_ID || '').trim();
    if (!empId) return;
    last[empId + '|' + date] = {
      empId: empId,
      site: String(r.SITE || '').trim(),
      code: String(r.CODE || '').trim().toUpperCase()
    };
  });

  // Aggregate per employee
  var empMap = {};
  Object.keys(last).forEach(function (key) {
    var v = last[key];
    if (!empMap[v.empId]) empMap[v.empId] = { site: v.site, counts: {}, total: 0 };
    var e = empMap[v.empId];
    e.counts[v.code] = (e.counts[v.code] || 0) + 1;
    e.total++;
  });

  var empIds = Object.keys(empMap).sort();
  if (!empIds.length) return { employees: 0 };

  var rows = [HEADER];
  empIds.forEach(function (id) {
    var e = empMap[id];
    var c = e.counts;
    var known = (c['P'] || 0) + (c['HD'] || 0) + (c['PH'] || 0) + (c['A'] || 0) + (c['WO'] || 0) + (c['OT'] || 0);
    rows.push([id, e.site, c['P'] || 0, c['HD'] || 0, c['PH'] || 0,
               c['A'] || 0, c['WO'] || 0, c['OT'] || 0, e.total - known, e.total]);
  });

  var tabName = period + ' ATT_SUMMARY';
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    var attInsertAt = autoPrep_periodSnapshotInsertIndex_(ss, period) + populationList().length;
    sheet = ss.insertSheet(tabName, attInsertAt);
    sheet.setTabColor('#00bcd4');
  } else {
    sheet.clearContents();
  }
  sheet.getRange(1, 1, rows.length, HEADER.length).setValues(rows);
  sheet.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  SpreadsheetApp.flush();

  return { employees: rows.length - 1, tab: tabName };
}

/**
 * Returns the 0-based index at which period snapshot tabs should be inserted —
 * the position immediately after PAYROLL_DRAFT (or 33 as a safe fallback).
 */
function autoPrep_periodSnapshotInsertIndex_(ss, period) {
  // Check if any snapshot tab for this period already exists; insert after the last one found.
  var pops = populationList();
  for (var i = pops.length - 1; i >= 0; i--) {
    var existing = ss.getSheetByName(period + ' PAYROLL_' + pops[i]);
    if (existing) return existing.getIndex(); // getIndex() is 1-based; inserting there puts new tab right after it
  }
  // No snapshot tab yet — insert right after PAYROLL_DRAFT.
  var draft = ss.getSheetByName('PAYROLL_DRAFT');
  return draft ? draft.getIndex() : 33; // getIndex() 1-based = 0-based insertSheet index after PAYROLL_DRAFT
}

/**
 * Creates {period} PAYROLL_{POP} snapshot tabs right after PAYROLL_DRAFT (orange).
 * Tabs that already exist are left untouched. Called before calculateDraft so the
 * engine can write data into them when it copies rows to the working PAYROLL_* tabs.
 * Note: the engine writes to permanent PAYROLL_STAFF etc., not to these snapshot tabs.
 * These are created as named views HR can open directly; data is copied into them by
 * the SNAPSHOT step that runs after HR-approval (if implemented), or manually by HR.
 */
function autoPrep_createPeriodSnapshot_(period) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var pops = populationList();
  var created = [];

  // Insert in reverse order so the final order after insertions is STAFF→WORKER→CONSULTANT→...
  // Each insert at the same index pushes the previously inserted tab one position right.
  var insertAt = autoPrep_periodSnapshotInsertIndex_(ss, period);
  for (var i = pops.length - 1; i >= 0; i--) {
    var tabName = period + ' PAYROLL_' + pops[i];
    if (!ss.getSheetByName(tabName)) {
      var sheet = ss.insertSheet(tabName, insertAt);
      sheet.setTabColor('#ff9900');
      created.push(tabName);
    }
  }

  SpreadsheetApp.flush();
  return { created: created };
}

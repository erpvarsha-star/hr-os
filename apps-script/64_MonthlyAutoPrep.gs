/**
 * 63_MonthlyAutoPrep.gs - unattended monthly data prep.
 *
 * Runs the mechanical, non-approval steps for the month that just ended: prepares the period, rolls the already
 * -collected daily attendance into the monthly register, and syncs OT / canteen / efficiency / leave from their
 * sources. Then checks readiness and e-mails/Telegrams HR + the owner a plain summary.
 *
 * It NEVER approves attendance, never calculates a draft, never HR/Accounts-approves, never locks a population.
 * Those stay a human action from the HR OS menu once someone has looked at the numbers - this file only removes
 * the clicking that has no judgement call in it (Month > Prepare month / Generate monthly attendance / the four
 * Sync... items), matching Setup > Install triggers / Install reminder triggers already in this project.
 */
var MONTHLY_AUTOPREP_HANDLER = 'monthlyAutoPrepRun';
var MONTHLY_AUTOPREP_DAY = 2;   // day of month the trigger fires on (the month just ended needs a couple of days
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
 * and sends one summary message to HR + the owner. Approves and locks nothing.
 */
function monthlyAutoPrepRun() {
  var period = autoPrepTargetPeriod_(new Date());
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

  var text = autoPrep_summaryText_(period, steps, readinessStep);
  var hr = notifyEmailList(getControl('HR_APPROVER_EMAIL', ''));
  var owner = notifyEmailList(getOwnerApproverEmail());
  var to = [];
  hr.concat(owner).forEach(function (e) { if (to.indexOf(e) < 0) to.push(e); });
  notify_(to, 'HR OS: ' + period + ' monthly prep done - review before Calculate draft', text);

  return { period: period, steps: steps };
}

/** Pure: builds the plain-text status message sent after a run. */
function autoPrep_summaryText_(period, steps, readinessStep) {
  var lines = ['Monthly auto-prep for ' + period + ':'];
  steps.forEach(function (s) {
    if (s === readinessStep) return; // reported separately below, with its own breakdown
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
  lines.push('Nothing was approved, calculated, or locked. Still needed from the HR OS menu: Approve attendance, ' +
    'Mark feed complete (per feed), Check readiness, Calculate draft, HR approve, Accounts approve, Lock period.');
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

var HROS_VERSION = '2026-12-04 reconciled-live+autocalc';
// VFL HR OS — combined Apps Script (generated from apps-script/*.gs; do not edit here)
// ===== 00_Config.gs =====
/**
 * 00_Config.gs - constants, period helpers, PAYROLL_CONTROL readers.
 * Constants use `var` so they are visible as properties of the Node vm context in tests.
 */
var HROS_SPREADSHEET_ID = '10-OpV86Gvi_TlBPQ6zKQC6y7MLWqietELGU3G06exIM';
var HROS_TZ = 'Asia/Kolkata';
/** Hard floor. PAYROLL_CONTROL.MIN_PERIOD may raise it, never lower it. */
var HROS_MIN_PERIOD_FLOOR = '2026-09';
var TABS = {
  PAYROLL_CONTROL: 'PAYROLL_CONTROL',
  RUN_PAYROLL: 'RUN_PAYROLL',
  PAYROLL_PERIOD_CATEGORY: 'PAYROLL_PERIOD_CATEGORY',
  STATUTORY_CONFIG: 'STATUTORY_CONFIG',
  PT_EXEMPTIONS: 'PT_EXEMPTIONS',
  EFFICIENCY_CONFIG: 'EFFICIENCY_CONFIG',
  HOLIDAY_CALENDAR: 'HOLIDAY_CALENDAR',
  FEED_STATUS: 'FEED_STATUS',
  EMPLOYEE_MASTER: 'EMPLOYEE_MASTER',
  ATTENDANCE_DAILY: 'ATTENDANCE_DAILY',
  INPUT_ATTENDANCE: 'INPUT_ATTENDANCE',
  INPUT_OT: 'INPUT_OT',
  INPUT_LEAVE: 'INPUT_LEAVE',
  ATTENDANCE_COMPARISON: 'ATTENDANCE_COMPARISON',
  INPUT_CANTEEN: 'INPUT_CANTEEN',
  INPUT_EFFICIENCY: 'INPUT_EFFICIENCY',
  INPUT_ADVANCE: 'INPUT_ADVANCE',
  INPUT_SOCIETY: 'INPUT_SOCIETY',
  INPUT_ADJUSTMENTS: 'INPUT_ADJUSTMENTS',
  PAYROLL_DRAFT: 'PAYROLL_DRAFT',
  PAYROLL_STAFF: 'PAYROLL_STAFF',
  PAYROLL_WORKER: 'PAYROLL_WORKER',
  PAYROLL_CONSULTANT: 'PAYROLL_CONSULTANT',
  PAYROLL_PUNE_STAFF: 'PAYROLL_PUNE_STAFF',
  PAYROLL_EXCEPTIONS: 'PAYROLL_EXCEPTIONS',
  PAYROLL_RECON: 'PAYROLL_RECON',
  PAYROLL_READINESS: 'PAYROLL_READINESS',
  PAYROLL_CLARIFICATIONS: 'PAYROLL_CLARIFICATIONS',
  PAYROLL_LOCKED: 'PAYROLL_LOCKED',
  PAYSLIP_REGISTER: 'PAYSLIP_REGISTER',
  PAYSLIP_EMAIL_LOG: 'PAYSLIP_EMAIL_LOG',
  AUDIT_LOG: 'AUDIT_LOG',
  ATT_FORM_VFL_RAW: 'ATT_FORM_VFL_RAW',
  ATT_FORM_PUNE_RAW: 'ATT_FORM_PUNE_RAW',
  ATT_MONTHLY_VFL_RAW: 'ATT_MONTHLY_VFL_RAW',
  ATT_MONTHLY_PUNE_RAW: 'ATT_MONTHLY_PUNE_RAW',
  PAYROLL_CATEGORY_CONFIG: 'PAYROLL_CATEGORY_CONFIG',
  PAYROLL_SUPPLEMENTARY: 'PAYROLL_SUPPLEMENTARY',
  EMPLOYEE_STATUTORY_IDS: 'EMPLOYEE_STATUTORY_IDS',
  SALARY_STRUCTURE: 'SALARY_STRUCTURE',
  PAYROLL_RATE_PROFILE: 'PAYROLL_RATE_PROFILE',
  TELEGRAM_CHATS: 'TELEGRAM_CHATS',
  ADVANCE_LEDGER: 'ADVANCE_LEDGER',
  CORRECTIONS_LOG: 'CORRECTIONS_LOG'
};
var POP = {
  STAFF: 'STAFF',
  PERMANENT_WORKER: 'PERMANENT_WORKER',
  CONSULTANT: 'CONSULTANT',
  PUNE_STAFF: 'PUNE_STAFF'
};
/** Defaults used when the PAYROLL_CATEGORY_CONFIG tab is absent (or empty). With the tab, the configured ACTIVE rows rule. */
var POPULATION_LIST = ['STAFF', 'PERMANENT_WORKER', 'CONSULTANT', 'PUNE_STAFF'];
var SITE_VFL = 'VFL';
var SITE_PUNE = 'PUNE';
var DAILY_CODES = ['P', 'HD', 'A', 'WO', 'PH', 'EL', 'CL', 'SL', 'OD', 'COFF', 'LWP'];
var WEEKDAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
var FEED_LIST = ['ATTENDANCE', 'CANTEEN', 'OT', 'EFFICIENCY', 'ADVANCE', 'SOCIETY', 'ADJUSTMENTS', 'HOLIDAYS', 'LEAVE'];
var LEAVE_TYPES = ['EL', 'CL', 'SL', 'OD', 'COFF', 'LWP'];
/**
 * Exception codes that block a WHOLE population (global problems: working days, statutory / calculation config).
 * Every other calculation / feed problem is employee-level: severity HOLD (that employee is excluded from NET, the
 * approval hash and the lock, and the rest of the population continues).
 */
var GLOBAL_BLOCKER_CODES = ['INVALID_WORKING_DAYS', 'MISSING_STATUTORY_KEY', 'UNKNOWN_POPULATION',
  'MISSING_EFFICIENCY_CONFIG', 'MISSING_COMPONENT_PCT', 'UNKNOWN_PF_COMPONENT', 'LEAVE_SOURCE_UNREACHABLE'];
var ADJUSTMENT_TYPES = ['ARREARS', 'DISPATCH_INCENTIVE', 'OTHER_ALLOWANCE', 'LEAVE_ENCASHMENT', 'OT_EXTRA_WORK',
  'PRODUCTION_INCENTIVE', 'TDS', 'OTHER_DEDUCTION', 'PENALTY', 'CANTEEN_EXTRA'];
var APPROVAL_STATUSES = ['PENDING', 'APPROVED'];
/** Legacy PAYROLL_PERIOD_CATEGORY.STATUS value HR sets after entering + approving the working days (sheet note). */
var LEGACY_WORKING_DAYS_APPROVED = 'APPROVED';
var PERIOD_STATUS = { PENDING: 'PENDING', DRAFT: 'DRAFT', HR_APPROVED: 'HR_APPROVED',
  ACCOUNTS_APPROVED: 'ACCOUNTS_APPROVED', LOCKED: 'LOCKED' };
/** DESIGN section 6 unified output columns. */
var HROS_OUTPUT_COLUMNS = ['RUN_ID', 'PERIOD', 'POPULATION', 'EMP_ID', 'EMPLOYEE_NAME', 'DEPARTMENT', 'DESIGNATION',
  'WORKING_DAYS', 'PRESENT_DAYS', 'PHYSICAL_PRESENT_DAYS', 'WO_DAYS', 'PH_DAYS', 'EL', 'CL', 'SL', 'PAID_LEAVE_OTHER',
  'ABSENT_LWP_DAYS', 'WORKED_PAYABLE_DAYS', 'FIXED_GROSS', 'PAY_BASIS', 'RATE', 'BASIC', 'HRA', 'CONVEYANCE',
  'EDUCATION', 'MEDICAL', 'PRO_DEV', 'COMMUNICATION', 'UNIFORM', 'WASHING', 'HEAT', 'VDA', 'PRODUCTION_ALLOWANCE',
  'GROSS_EARNINGS', 'OT_HOURS', 'OT_AMOUNT', 'ARREARS', 'DISPATCH_INCENTIVE', 'OTHER_ALLOWANCE', 'LEAVE_ENCASHMENT',
  'PRODUCTION_INCENTIVE', 'OT_EXTRA_WORK', 'TOTAL_EARNINGS', 'PF_EMPLOYEE', 'ESI_EMPLOYEE', 'PT', 'MLWF', 'CANTEEN',
  'SOCIETY', 'ADVANCE', 'TDS', 'EFFICIENCY_PCT', 'EFFICIENCY_ELIGIBLE_AMOUNT', 'EFFICIENCY_DEDUCTION',
  'OTHER_DEDUCTION', 'TOTAL_DEDUCTIONS', 'NET_PAY', 'EMPLOYER_PF', 'EMPLOYER_ESI', 'BONUS_PROVISION',
  'GRATUITY_PROVISION', 'FLAGS', 'CALC_VERSION', 'CALCULATED_AT'];
/** PAYROLL_CLARIFICATIONS columns: held employees awaiting HR / owner clarification (non-blocking run). */
var HROS_CLARIFICATIONS_HEADERS = ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'EMP_ID', 'EMPLOYEE_NAME', 'ISSUE_CODE',
  'ISSUE_DETAIL', 'OWNER_ACTION_REQUIRED', 'ASSIGNED_TO', 'RESOLUTION_STATUS', 'RESOLUTION_NOTE', 'RESOLVED_BY',
  'RESOLVED_AT', 'RUN_ID'];
// ---------------------------------------------------------------- period helpers
function parsePeriod(period) {
  var m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(period == null ? '' : period).trim());
  if (!m) throw new Error('Invalid PERIOD "' + period + '" (expected YYYY-MM)');
  return { year: parseInt(m[1], 10), month: parseInt(m[2], 10) };
}
function pad2_(n) { return (n < 10 ? '0' : '') + n; }
function daysInMonth(period) {
  var p = parsePeriod(period);
  return new Date(Date.UTC(p.year, p.month, 0)).getUTCDate();
}
/** First day of period as 'YYYY-MM-DD'. */
function periodStart(period) {
  var p = parsePeriod(period);
  return p.year + '-' + pad2_(p.month) + '-01';
}
/** Last day of period as 'YYYY-MM-DD'. */
function periodEnd(period) {
  var p = parsePeriod(period);
  return p.year + '-' + pad2_(p.month) + '-' + pad2_(daysInMonth(period));
}
function monthName(period) {
  var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  return names[parsePeriod(period).month - 1];
}
/** All ISO dates of the period. */
function enumerateDates(period) {
  var out = [], n = daysInMonth(period), s = periodStart(period).slice(0, 8);
  for (var d = 1; d <= n; d++) out.push(s + pad2_(d));
  return out;
}
/** Weekday code (SUN..SAT) of an ISO date. */
function weekdayOf(isoDate) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) throw new Error('Invalid date "' + isoDate + '"');
  return WEEKDAY_CODES[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()];
}
/** Date | 'YYYY-MM-DD...' | 'YYYY-MM' -> 'YYYY-MM' or ''. */
function normalizePeriod(v) {
  if (v == null || v === '') return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    if (isNaN(v.getTime())) return '';
    return v.getFullYear() + '-' + pad2_(v.getMonth() + 1);
  }
  var m = /^(\d{4})-(0[1-9]|1[0-2])(?:$|[-T\s])/.exec(String(v).trim());
  return m ? m[1] + '-' + m[2] : '';
}
/**
 * Pure. True when daily forms are live for the period: period >= month of DAILY_REMINDER_FROM.
 * A blank / unparseable go-live value keeps the daily checks on.
 */
function dailyFormsLive_(period, fromRaw) {
  var from = toIsoDate(fromRaw);
  return !from || String(period) >= from.slice(0, 7);
}
function dailyFormsLiveForPeriod_(period) {
  return dailyFormsLive_(period, getControl('DAILY_REMINDER_FROM', ''));
}
function dailyFormsNotLiveMessage_(period) {
  var from = toIsoDate(getControl('DAILY_REMINDER_FROM', ''));
  return 'Daily forms went live ' + from.slice(0, 7) + '; no daily comparison for ' + period;
}
/** Date | 'YYYY-MM-DD...' -> 'YYYY-MM-DD' or ''. */
function toIsoDate(v) {
  if (v == null || v === '') return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    if (isNaN(v.getTime())) return '';
    return v.getFullYear() + '-' + pad2_(v.getMonth() + 1) + '-' + pad2_(v.getDate());
  }
  var m = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(String(v).trim());
  return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
}
var DOJ_MONTHS_ = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/**
 * 'd-Mon-yy' / 'd-Mon-yyyy' / 'd Mon yyyy' text (e.g. 5-Jun-05, 05-Jun-2005) -> ISO date, or '' when not that shape / not a
 * real date. Unambiguous (the month is a name). 2-digit years: > the current 2-digit year -> 19yy, else 20yy.
 */
function parseDojMonthText_(v) {
  var m = /^(\d{1,2})[\s\-\/.]+([A-Za-z]{3,9})\.?[\s\-\/.,]+(\d{2}|\d{4})$/.exec(String(v == null ? '' : v).trim());
  if (!m) return '';
  var mo = DOJ_MONTHS_.indexOf(m[2].slice(0, 3).toLowerCase()) + 1;
  if (mo < 1) return '';
  var d = +m[1], y = +m[3];
  if (m[3].length === 2) y = y > (new Date().getFullYear() % 100) ? 1900 + y : 2000 + y;
  if (d < 1 || d > 31) return '';
  var dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCMonth() === mo - 1 ? y + '-' + pad2_(mo) + '-' + pad2_(d) : '';
}
/** DOJ cell -> ISO, DAY-FIRST for numeric text (dd/mm/yyyy); Date, ISO and d-Mon-yy(yy) exact. Unparseable -> ''. */
function parseDojDayFirst_(v) {
  if (v == null || v === '') return '';
  var iso = toIsoDate(v);
  if (iso) return iso;
  var s = String(v).trim();
  var mon = parseDojMonthText_(s);
  if (mon) return mon;
  var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(s);
  if (!m) return '';
  var d = +m[1], mo = +m[2], y = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  var dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCMonth() === mo - 1 ? y + '-' + pad2_(mo) + '-' + pad2_(d) : '';
}
/** Throws if period is malformed or earlier than the minimum. Pure when minPeriod is passed/defaulted. */
function assertPeriodAllowed(period, minPeriod) {
  parsePeriod(period);
  var min = minPeriod || HROS_MIN_PERIOD_FLOOR;
  parsePeriod(min);
  if (String(period).trim() < min) {
    throw new Error('Period ' + period + ' is earlier than MIN_PERIOD ' + min + ' - refused');
  }
  return true;
}
// ---------------------------------------------------------------- payroll categories (PAYROLL_CATEGORY_CONFIG)
// Adding a category = adding a row to PAYROLL_CATEGORY_CONFIG. Everything that used to iterate the four hard-coded
// populations (period rows, feeds, readiness, engine, approvals, lock, payslips, register, daily forms) iterates the
// configured ACTIVE categories. CALC_METHOD picks which of the four calculation functions is used.
var CATEGORY_CONFIG_HEADERS = ['CATEGORY_CODE', 'DISPLAY_NAME', 'CALC_METHOD', 'SITE', 'PAYSLIP', 'PAYSLIP_TEMPLATE_KEY',
  'RATE_SOURCE', 'ACTIVE', 'APPROVED_BY', 'APPROVED_AT'];
var CALC_METHODS = ['STAFF', 'PERMANENT_WORKER', 'CONSULTANT', 'PUNE_STAFF'];
var RATE_SOURCES = ['SALARY_STRUCTURE', 'RATE_PROFILE'];
var PAYSLIP_TEMPLATE_KEYS = ['STAFF', 'WORKER', 'CONSULTANT', 'PUNE'];
/** Seed rows of PAYROLL_CATEGORY_CONFIG = the built-in defaults (APPROVED_BY blank: the owner signs them off once). */
var CATEGORY_DEFAULTS = [
  { CATEGORY_CODE: 'STAFF', DISPLAY_NAME: 'Staff', CALC_METHOD: 'STAFF', SITE: 'VFL', PAYSLIP: 'Y',
    PAYSLIP_TEMPLATE_KEY: 'STAFF', RATE_SOURCE: 'SALARY_STRUCTURE', ACTIVE: 'Y' },
  { CATEGORY_CODE: 'PERMANENT_WORKER', DISPLAY_NAME: 'Permanent worker', CALC_METHOD: 'PERMANENT_WORKER', SITE: 'VFL',
    PAYSLIP: 'Y', PAYSLIP_TEMPLATE_KEY: 'WORKER', RATE_SOURCE: 'SALARY_STRUCTURE', ACTIVE: 'Y' },
  { CATEGORY_CODE: 'CONSULTANT', DISPLAY_NAME: 'Consultant', CALC_METHOD: 'CONSULTANT', SITE: 'VFL', PAYSLIP: 'N',
    PAYSLIP_TEMPLATE_KEY: '', RATE_SOURCE: 'RATE_PROFILE', ACTIVE: 'Y' },
  { CATEGORY_CODE: 'PUNE_STAFF', DISPLAY_NAME: 'Pune staff', CALC_METHOD: 'PUNE_STAFF', SITE: 'PUNE', PAYSLIP: 'N',
    PAYSLIP_TEMPLATE_KEY: '', RATE_SOURCE: 'RATE_PROFILE', ACTIVE: 'Y' }
];
/** Population tab names of the four built-in categories; any other category writes to PAYROLL_<CODE>. */
var CATEGORY_TABS_DEFAULT = { STAFF: 'PAYROLL_STAFF', PERMANENT_WORKER: 'PAYROLL_WORKER', CONSULTANT: 'PAYROLL_CONSULTANT',
  PUNE_STAFF: 'PAYROLL_PUNE_STAFF' };
var HROS_CATEGORY_CACHE_ = null;
/** Forget the per-execution category cache (Apps Script runs each execution in a fresh scope; tests call this after editing the tab). */
function categoryConfigReset_() { HROS_CATEGORY_CACHE_ = null; }
function cat_yn_(v) { return String(v == null ? '' : v).trim().toUpperCase() === 'Y'; }
/** Normalised SITE cell; the pre-rename code of the VFL Waluj plant is still accepted until the sheet is migrated. */
function legacySite_(v) {
  var s = String(v == null ? '' : v).trim().toUpperCase();
  return s === 'NASHIK' ? SITE_VFL : s; // legacy-alias
}
/** Pure: one PAYROLL_CATEGORY_CONFIG row object -> normalized entry (or null when the code is blank). */
function categoryEntryFromRow(r) {
  var code = String(r.CATEGORY_CODE == null ? '' : r.CATEGORY_CODE).trim();
  if (!code) return null;
  var site = legacySite_(r.SITE);
  return { code: code, displayName: String(r.DISPLAY_NAME == null ? '' : r.DISPLAY_NAME).trim() || code,
    method: String(r.CALC_METHOD == null ? '' : r.CALC_METHOD).trim().toUpperCase(),
    site: site,
    payslip: cat_yn_(r.PAYSLIP), templateKey: String(r.PAYSLIP_TEMPLATE_KEY == null ? '' : r.PAYSLIP_TEMPLATE_KEY).trim().toUpperCase(),
    rateSource: String(r.RATE_SOURCE == null ? '' : r.RATE_SOURCE).trim().toUpperCase() || 'SALARY_STRUCTURE',
    active: cat_yn_(r.ACTIVE), approvedBy: String(r.APPROVED_BY == null ? '' : r.APPROVED_BY).trim(), fromSheet: true };
}
/** Pure: problems in a category entry (used by the setup / approval and by tests). */
function categoryEntryProblems(e) {
  var out = [];
  if (CALC_METHODS.indexOf(e.method) < 0) out.push(e.code + ': CALC_METHOD must be one of ' + CALC_METHODS.join(', '));
  if (e.site !== SITE_VFL && e.site !== SITE_PUNE) out.push(e.code + ': SITE must be VFL or PUNE');
  if (RATE_SOURCES.indexOf(e.rateSource) < 0) out.push(e.code + ': RATE_SOURCE must be SALARY_STRUCTURE or RATE_PROFILE');
  if (e.payslip && PAYSLIP_TEMPLATE_KEYS.indexOf(e.templateKey) < 0) out.push(e.code + ': PAYSLIP=Y needs PAYSLIP_TEMPLATE_KEY one of ' + PAYSLIP_TEMPLATE_KEYS.join(', '));
  return out;
}
function categoryDefaults_() {
  return CATEGORY_DEFAULTS.map(function (r) { var e = categoryEntryFromRow(r); e.fromSheet = false; return e; });
}
/**
 * All configured categories (active or not). Tab absent / empty / unreadable -> the built-in defaults (approved = true).
 * A first row with a blank CATEGORY_CODE is skipped; a duplicate code keeps the first row.
 */
function categoryConfigAll_() {
  if (HROS_CATEGORY_CACHE_) return HROS_CATEGORY_CACHE_;
  var list = null;
  try {
    var sheet = getSheet(TABS.PAYROLL_CATEGORY_CONFIG);
    if (sheet) {
      var rows = readObjects(sheet), seen = {};
      list = [];
      rows.forEach(function (r) {
        var e = categoryEntryFromRow(r);
        if (!e || seen[e.code]) return;
        seen[e.code] = true;
        list.push(e);
      });
      if (!list.length) list = null;
    }
  } catch (err) { list = null; }
  HROS_CATEGORY_CACHE_ = list || categoryDefaults_();
  return HROS_CATEGORY_CACHE_;
}
/** ACTIVE configured categories in configured order. */
function categoryList() { return categoryConfigAll_().filter(function (e) { return e.active; }); }
/** Codes of the ACTIVE categories (replaces the former hard-coded POPULATION_LIST). */
function populationList() { return categoryList().map(function (e) { return e.code; }); }
/** Config entry (active or not) of a category code, or null. */
function categoryEntry(code) {
  var all = categoryConfigAll_(), c = String(code == null ? '' : code).trim();
  for (var i = 0; i < all.length; i++) if (all[i].code === c) return all[i];
  return null;
}
/** True when the code is a configured category, active or not (an unconfigured one is UNKNOWN_CATEGORY). */
function isConfiguredCategory(code) { return !!categoryEntry(code); }
/** CALC_METHOD of a category ('' when the category is not configured). */
function categoryMethod(code) {
  var e = categoryEntry(code);
  return e ? e.method : '';
}
function isKnownPopulation(pop) { var e = categoryEntry(pop); return !!e && e.active; }
function siteForPopulation(pop) {
  var e = categoryEntry(pop);
  if (e && e.active && (e.site === SITE_VFL || e.site === SITE_PUNE)) return e.site;
  throw new Error('Unknown population "' + pop + '"');
}
/** Name of the population output tab (PAYROLL_STAFF ...; PAYROLL_<CODE> for a new category, max 100 chars). */
function populationTab(code) {
  var c = String(code == null ? '' : code).trim();
  return CATEGORY_TABS_DEFAULT[c] || ('PAYROLL_' + c).slice(0, 100);
}
/** Active categories that get a payslip (PAYSLIP = Y). */
function payslipPopulations() { return categoryList().filter(function (e) { return e.payslip; }).map(function (e) { return e.code; }); }
/** Codes of the ACTIVE categories of a site. */
function populationsOfSite(site) { return categoryList().filter(function (e) { return e.site === site; }).map(function (e) { return e.code; }); }
function nowIso_() { return Utilities.formatDate(new Date(), HROS_TZ, "yyyy-MM-dd'T'HH:mm:ss"); }
// ---------------------------------------------------------------- PAYROLL_CONTROL readers
/** KEY -> VALUE (raw cell values) from PAYROLL_CONTROL. */
function readControlMap() {
  var map = {};
  var rows = readObjects(TABS.PAYROLL_CONTROL);
  for (var i = 0; i < rows.length; i++) {
    var k = String(rows[i].KEY == null ? '' : rows[i].KEY).trim();
    if (k && !(k in map)) map[k] = rows[i].VALUE;
  }
  return map;
}
function getControl(key, defaultValue) {
  var map = readControlMap();
  if (key in map && map[key] !== '' && map[key] != null) return map[key];
  return defaultValue === undefined ? '' : defaultValue;
}
/** Update existing key or append. VALUE is always stored as text to stop Sheets reformatting. */
function setControl(key, value, note) {
  var sheet = ensureSheet(TABS.PAYROLL_CONTROL);
  ensureHeaders(sheet, ['KEY', 'VALUE', 'NOTE', 'UPDATED_AT']);
  var rows = readObjects(sheet);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].KEY).trim() === key) {
      var vals = { VALUE: value, UPDATED_AT: nowIso_() };
      if (note !== undefined) vals.NOTE = note;
      updateRows(sheet, [{ row: rows[i]._row, values: vals }], { textHeaders: ['VALUE'] });
      return;
    }
  }
  appendObjects(sheet, [{ KEY: key, VALUE: value, NOTE: note || '', UPDATED_AT: nowIso_() }], { textHeaders: ['VALUE'] });
}
/** Effective minimum period: max(floor, PAYROLL_CONTROL.MIN_PERIOD). Control can raise but never lower it. */
function getMinPeriod() {
  var v = normalizePeriod(getControl('MIN_PERIOD', ''));
  return (v && v > HROS_MIN_PERIOD_FLOOR) ? v : HROS_MIN_PERIOD_FLOOR;
}
function getWeeklyOff(site) {
  var key = site === SITE_PUNE ? 'PUNE_WEEKLY_OFF' : 'VFL_WEEKLY_OFF';
  var v = String(getControl(key, 'SUN')).trim().toUpperCase();
  if (WEEKDAY_CODES.indexOf(v) < 0) throw new Error(key + ' must be one of ' + WEEKDAY_CODES.join(',') + ' (got "' + v + '")');
  return v;
}
/** Pure. "VFL1001, VFL1002;VFL1003" -> {VFL1001: true, ...} (comma / semicolon / whitespace separated, upper-cased). */
function parseIdSet_(v) {
  var out = {};
  String(v == null ? '' : v).split(/[\s,;]+/).forEach(function (x) { x = x.trim().toUpperCase(); if (x) out[x] = true; });
  return out;
}
/** PAYROLL_CONTROL key holding a list of EMP_IDs -> {EMP_ID: true} (empty when the key is absent or blank). */
function controlIdSet_(key) { return getSheet(TABS.PAYROLL_CONTROL) ? parseIdSet_(getControl(key, '')) : {}; }
/** Employees marked present for every working day without any register / form entry (PAYROLL_CONTROL AUTO_FULL_ATTENDANCE_EMP_IDS). */
function autoFullAttendanceIdSet_() { return controlIdSet_('AUTO_FULL_ATTENDANCE_EMP_IDS'); }
/** Pure. Drops the auto-attendance employees from a roster (they need no register / monthly-form entry). */
function withoutAutoAttendance_(roster, autoIds) {
  var out = (roster || []).filter(function (e) { return !(autoIds && autoIds[String(e.EMP_ID).trim().toUpperCase()]); });
  ['duplicates', 'joinersExcluded', 'dojWarnings'].forEach(function (k) { if (roster && roster[k] !== undefined) out[k] = roster[k]; });
  return out;
}
/** Employees whose zero salary is intentional: no ZERO_SALARY_STRUCTURE hold (PAYROLL_CONTROL ZERO_PAY_ALLOWED_EMP_IDS). */
function zeroPayAllowedIdSet_() { return controlIdSet_('ZERO_PAY_ALLOWED_EMP_IDS'); }
/** Owner approver (approves attendance disputes). PAYROLL_CONTROL OWNER_APPROVER_EMAIL, seeded by setup. */
function getOwnerApproverEmail() { return String(getControl('OWNER_APPROVER_EMAIL', '')).trim(); }
/** Two-step guard: static floor first (no sheet access), then configured minimum. */
function guardPeriod_(period) {
  assertPeriodAllowed(period);
  assertPeriodAllowed(period, getMinPeriod());
}
/** { population: STATUS } for period from PAYROLL_PERIOD_CATEGORY. */
function getPeriodStatusMap(period) {
  var map = {};
  var rows = readObjects(TABS.PAYROLL_PERIOD_CATEGORY);
  rows.forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) === period) map[String(r.PAYROLL_CATEGORY).trim()] = String(r.STATUS || '').trim();
  });
  return map;
}
/**
 * Which employees does a lock freeze? A LOCKED period x population freezes its employees EXCEPT the ones that were held in
 * the locked run and are not in PAYROLL_LOCKED yet: they can still be fixed (register, attendance approval, feeds) and paid
 * by a supplementary run. Returns {pops:{pop:true}, open:{EMP_ID_UPPERCASE:true}, isLocked(pop, empId)}.
 */
function lockScope_(period) {
  var st = getPeriodStatusMap(period), pops = {}, any = false;
  populationList().forEach(function (p) { if (st[p] === PERIOD_STATUS.LOCKED) { pops[p] = true; any = true; } });
  var open = {};
  if (any && getSheet(TABS.PAYROLL_DRAFT)) {
    var lockedIds = {};
    if (getSheet(TABS.PAYROLL_LOCKED)) {
      readObjects(TABS.PAYROLL_LOCKED).forEach(function (r) {
        if (normalizePeriod(r.PERIOD) === period) lockedIds[String(r.POPULATION).trim() + '|' + String(r.EMP_ID).trim().toUpperCase()] = true;
      });
    }
    readObjects(TABS.PAYROLL_DRAFT).forEach(function (r) {
      var pop = String(r.POPULATION == null ? '' : r.POPULATION).trim();
      if (normalizePeriod(r.PERIOD) !== period || !pops[pop]) return;
      if (String(r.RUN_ID == null ? '' : r.RUN_ID).indexOf('SUPP-') === 0) return;
      if (String(r.FLAGS == null ? '' : r.FLAGS).split(';').indexOf('HOLD') < 0) return;
      var id = String(r.EMP_ID).trim().toUpperCase();
      if (!lockedIds[pop + '|' + id]) open[id] = true;
    });
  }
  return { pops: pops, open: open, isLocked: function (pop, empId) {
    return !!pops[pop] && !open[String(empId == null ? '' : empId).trim().toUpperCase()];
  } };
}
function isLocked(period, population) {
  return getPeriodStatusMap(period)[population] === PERIOD_STATUS.LOCKED;
}
function assertNotLocked(period, population) {
  if (isLocked(period, population)) throw new Error('Period ' + period + ' x ' + population + ' is LOCKED - refused');
}
// ===== 01_SheetUtil.gs =====
/**
 * 01_SheetUtil.gs - header-mapped sheet access. Never clears or deletes anything.
 * Row 1 is always the header row. Sheet objects are passed in so tests can mock them.
 */
var HROS_TEXT_HEADERS = ['PAYROLL_MONTH', 'PERIOD', 'DATE', 'EMP_ID', 'KEY', 'ROW_KEY', 'SOURCE_REF', 'EFFECTIVE_FROM',
  'EFFECTIVE_TO', 'LOCK_ID'];
function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(HROS_SPREADSHEET_ID);
}
function getSheet(name) { return getSpreadsheet_().getSheetByName(name); }
function resolveSheet_(sheetOrName) {
  if (typeof sheetOrName === 'string') {
    var s = getSheet(sheetOrName);
    if (!s) throw new Error('Missing tab ' + sheetOrName + ' (run HR OS > Setup first)');
    return s;
  }
  return sheetOrName;
}
/** Create the tab if missing; never touches an existing one. */
function ensureSheet(name) {
  var ss = getSpreadsheet_();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function getHeaders(sheet) {
  var lc = sheet.getLastColumn();
  if (lc < 1) return [];
  return sheet.getRange(1, 1, 1, lc).getValues()[0].map(function (h) { return String(h == null ? '' : h).trim(); });
}
/** Array of objects keyed by header, plus _row (1-based sheet row). Blank rows skipped. */
function readObjects(sheetOrName) {
  var sheet = resolveSheet_(sheetOrName);
  var lc = sheet.getLastColumn(), lr = sheet.getLastRow();
  if (lc < 1 || lr < 2) return [];
  var values = sheet.getRange(1, 1, lr, lc).getValues();
  var headers = values[0].map(function (h) { return String(h == null ? '' : h).trim(); });
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r], blank = true, obj = { _row: r + 1 };
    for (var c = 0; c < headers.length; c++) {
      if (row[c] !== '' && row[c] != null) blank = false;
      if (headers[c] && !(headers[c] in obj)) obj[headers[c]] = row[c];
    }
    if (!blank) out.push(obj);
  }
  return out;
}
function textHeaderSet_(opts) {
  var set = {};
  HROS_TEXT_HEADERS.concat((opts && opts.textHeaders) || []).forEach(function (h) { set[h] = true; });
  return set;
}
/** Append objects as rows mapped by header. Unknown keys throw (fail closed). Returns first row written. */
function appendObjects(sheetOrName, objs, opts) {
  if (!objs || !objs.length) return 0;
  var sheet = resolveSheet_(sheetOrName);
  var headers = getHeaders(sheet);
  var idx = {};
  headers.forEach(function (h, i) { if (h && !(h in idx)) idx[h] = i; });
  var rows = objs.map(function (o) {
    var arr = new Array(headers.length);
    for (var i = 0; i < arr.length; i++) arr[i] = '';
    Object.keys(o).forEach(function (k) {
      if (k === '_row') return;
      if (!(k in idx)) throw new Error('Unknown column "' + k + '" for tab ' + sheet.getName());
      arr[idx[k]] = o[k] == null ? '' : o[k];
    });
    return arr;
  });
  var start = sheet.getLastRow() + 1;
  var text = textHeaderSet_(opts);
  headers.forEach(function (h, i) {
    if (h && text[h]) sheet.getRange(start, i + 1, rows.length, 1).setNumberFormat('@');
  });
  sheet.getRange(start, 1, rows.length, headers.length).setValues(rows);
  return start;
}
/** updates = [{row, values:{HEADER: value}}]. Writes only the named cells (contiguous groups). */
function updateRows(sheetOrName, updates, opts) {
  if (!updates || !updates.length) return;
  var sheet = resolveSheet_(sheetOrName);
  var headers = getHeaders(sheet);
  var idx = {};
  headers.forEach(function (h, i) { if (h && !(h in idx)) idx[h] = i; });
  var text = textHeaderSet_(opts);
  updates.forEach(function (u) {
    if (!(u.row >= 2)) throw new Error('Refusing to update row ' + u.row + ' (header row or invalid)');
    var cols = Object.keys(u.values).map(function (k) {
      if (!(k in idx)) throw new Error('Unknown column "' + k + '" for tab ' + sheet.getName());
      return idx[k];
    }).sort(function (a, b) { return a - b; });
    var byCol = {};
    Object.keys(u.values).forEach(function (k) { byCol[idx[k]] = u.values[k] == null ? '' : u.values[k]; });
    cols.forEach(function (c) { if (text[headers[c]]) sheet.getRange(u.row, c + 1).setNumberFormat('@'); });
    var i = 0;
    while (i < cols.length) {
      var j = i;
      while (j + 1 < cols.length && cols[j + 1] === cols[j] + 1) j++;
      var vals = [];
      for (var k = i; k <= j; k++) vals.push(byCol[cols[k]]);
      sheet.getRange(u.row, cols[i] + 1, 1, vals.length).setValues([vals]);
      i = j + 1;
    }
  });
}
/** Update the cells of one row by header name. */
function updateCells(sheetOrName, rowNum, values, opts) {
  updateRows(sheetOrName, [{ row: rowNum, values: values }], opts);
}
/**
 * Append missing header names to the right of the last non-blank header. Existing columns are never
 * removed, renamed or reordered. If row 1 is entirely blank the full header is written.
 * Returns {written:[...]} for a fresh header or {added:[...]} for appended columns.
 */
function ensureHeaders(sheet, wanted) {
  var lastCol = sheet.getLastColumn();
  var existing = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h == null ? '' : h).trim(); })
    : [];
  var lastNonBlank = -1;
  existing.forEach(function (h, i) { if (h !== '') lastNonBlank = i; });
  if (lastNonBlank < 0) {
    sheet.getRange(1, 1, 1, wanted.length).setValues([wanted.slice()]);
    return { written: wanted.slice(), added: [] };
  }
  var have = {};
  existing.forEach(function (h) { if (h) have[h] = true; });
  var missing = wanted.filter(function (h) { return !have[h]; });
  if (missing.length) sheet.getRange(1, lastNonBlank + 2, 1, missing.length).setValues([missing]);
  return { written: [], added: missing };
}
/**
 * Protection that only the script owner (effective user) can edit through, plus the optional extra editors (approver
 * emails: a script run by a non-editor cannot write a protected tab). Never removes existing protections.
 */
function protectSheet(sheet, description, extraEditorEmails) {
  var protection = sheet.protect().setDescription(description || 'HR OS protected');
  try {
    var me = Session.getEffectiveUser();
    protection.addEditor(me);
    var keep = {};
    keep[String(me.getEmail()).toLowerCase()] = true;
    (extraEditorEmails || []).forEach(function (e) {
      var em = String(e == null ? '' : e).trim();
      if (!em) return;
      try { protection.addEditor(em); keep[em.toLowerCase()] = true; } catch (e1) { /* not a valid Google account: skip */ }
    });
    var editors = protection.getEditors();
    for (var i = 0; i < editors.length; i++) {
      if (!keep[String(editors[i].getEmail()).toLowerCase()]) protection.removeEditor(editors[i]);
    }
    if (protection.canDomainEdit()) protection.setDomainEdit(false);
  } catch (e) {
    protection.setWarningOnly(true);
  }
  return protection;
}
function isSheetProtected(sheet) {
  return sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET).length > 0;
}
function setListValidation(sheet, headerName, list, rows) {
  var headers = getHeaders(sheet);
  var col = headers.indexOf(headerName);
  if (col < 0) throw new Error('Column ' + headerName + ' not found on ' + sheet.getName());
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(false).build();
  sheet.getRange(2, col + 1, rows || 1000, 1).setDataValidation(rule);
}
// ===== 02_Setup.gs =====
/**
 * 02_Setup.gs - idempotent setup (DESIGN section 2). Builds EVERY tab the code uses (exact headers, validations, hidden /
 * protected state, tab order) on a spreadsheet that holds only the Google-Form response tabs plus the imported tabs.
 * Adds only: missing tabs, missing headers (to the right), missing config keys, seed rows, data validation. Never deletes,
 * clears or renames a tab or a row; the only thing it does to existing tabs is to move them into the standard order.
 */
var HROS_DEFAULT_EFFECTIVE_FROM = '2026-09';
var HROS_PERIOD_CATEGORY_HEADERS = ['PAYROLL_MONTH', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'STATUS', 'APPROVED_BY', 'APPROVED_AT', 'NOTE',
  'DRAFT_RUN_ID', 'DRAFT_HASH', 'HR_APPROVED_BY', 'HR_APPROVED_AT', 'ACCOUNTS_APPROVED_BY', 'ACCOUNTS_APPROVED_AT', 'LOCKED_AT', 'LOCK_ID'];
var HROS_STATUTORY_HEADERS = ['KEY', 'VALUE', 'NOTE', 'EFFECTIVE_FROM', 'EFFECTIVE_TO', 'VERSION', 'APPROVED_BY', 'APPROVED_AT'];
var HROS_EFFICIENCY_HEADERS = ['EFFICIENCY_PERCENT_EXACT', 'INCENTIVE_SLAB_INR', 'BASIS', 'SOURCE', 'IMPLEMENTATION_STATE', 'NOTE'];
var HROS_EMPLOYEE_MASTER_HEADERS = ['EMP_ID', 'EMPLOYEE_NAME', 'EMAIL_ID', 'DOJ_AS_SOURCE', 'PAYROLL_CATEGORY', 'STATUS_AS_SOURCE',
  'DEPARTMENT', 'DESIGNATION', 'PLANT_TO_VERIFY', 'MANAGER_EMAIL_TO_VERIFY', 'STATUTORY_PROFILE_TO_VERIFY', 'SOURCE_RECORD_KEY',
  'SOURCE_TAB', 'SOURCE_ROW', 'DUPLICATE_FLAG', 'VALIDATION_STATE', 'SOURCE_SNAPSHOT_DATE', 'HR_SIGNOFF_BY', 'HR_SIGNOFF_AT',
  'REVIEW_NOTE', 'LAST_WORKING_DAY', 'GENDER'];
var HROS_SALARY_STRUCTURE_HEADERS = ['EMP_ID', 'PAYROLL_CATEGORY', 'SOURCE_PAYROLL_MONTH', 'EFFECTIVE_FROM', 'EFFECTIVE_TO',
  'EMPLOYMENT_STATUS_AT_SOURCE', 'BASIC_PM_INR', 'HRA_PM_INR', 'CONVEYANCE_PM_INR', 'EDUCATION_PM_INR', 'MEDICAL_PM_INR',
  'PRO_DEV_PM_INR', 'COMMUNICATION_PM_INR', 'UNIFORM_PM_INR', 'WASHING_PM_INR', 'HEAT_MASTER_INR', 'VDA_MASTER_INR',
  'PRODUCTION_MASTER_INR', 'FIXED_GROSS_PM_AS_SOURCE_INR', 'CTC_PA_AS_SOURCE_INR', 'CTC_PM_AS_SOURCE_INR', 'SOURCE_TAB',
  'SOURCE_ROW', 'SOURCE_ROW_KEY', 'VERSION_STATE', 'HR_APPROVED_BY', 'HR_APPROVED_AT', 'VALIDATION_NOTE'];
var HROS_RATE_PROFILE_HEADERS = ['EMP_ID', 'PAYROLL_CATEGORY', 'PAY_BASIS', 'RATE_AMOUNT_INR', 'MONTHLY_GROSS_INR',
  'ATTENDANCE_REQUIRED', 'WORKING_DAYS_REQUIRED', 'PRESENT_DAYS_REQUIRED', 'WORKED_DAYS_REQUIRED', 'OT_METHOD', 'BASELINE_MONTH',
  'SOURCE_MONTH', 'SOURCE_USAGE', 'SOURCE_SPREADSHEET_ID', 'SOURCE_SHEET', 'SOURCE_ROW', 'VERSION_STATE', 'NOTE',
  'EFFECTIVE_FROM', 'EFFECTIVE_TO', 'HR_APPROVED_BY', 'HR_APPROVED_AT'];
/** The ONLY place sensitive identity values live: hidden + protected (HR / owner edit). */
var HROS_STATUTORY_ID_HEADERS = ['EMP_ID', 'UAN', 'ESI_NO', 'PAN', 'BANK_NAME', 'BANK_ACCOUNT', 'IFSC'];
var HROS_INPUT_OT_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'OT_HOURS', 'SOURCE_REF', 'APPROVAL_STATUS', 'ENTERED_AT', 'SOURCE_CASE_NOS',
  'SOURCE_EVENT_COUNT', 'DATE_RANGE', 'OT_KEY', 'OT_DATE', 'SOURCE_ROW', 'NORMALIZER_VERSION', 'ELIGIBILITY', 'EXCEPTION_REASON'];
var HROS_INPUT_CANTEEN_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'AMOUNT_INR', 'SOURCE', 'SOURCE_REF', 'KEY', 'STATUS', 'ENTERED_AT', 'REMARKS'];
var HROS_INPUT_EFFICIENCY_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'EFFICIENCY_PCT', 'PHYSICAL_PRESENT_DAYS_OVERRIDE', 'SOURCE',
  'SOURCE_REF', 'KEY', 'STATUS', 'ENTERED_AT', 'REMARKS'];
var HROS_INPUT_ADVANCE_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'EMPLOYEE_NAME_DISPLAY', 'ADVANCE_TYPE', 'ADVANCE_DATE',
  'ORIGINAL_ADVANCE_INR', 'OPENING_BALANCE_INR', 'RECOVERY_THIS_MONTH_INR', 'CLOSING_BALANCE_INR', 'ACCOUNTS_LEDGER_REFERENCE',
  'SOURCE_BATCH_ID', 'APPROVAL_STATUS', 'APPROVED_BY', 'ENTERED_AT', 'REMARKS'];
var HROS_INPUT_SOCIETY_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'EMPLOYEE_NAME_DISPLAY', 'SOCIETY_NAME', 'LOAN_REFERENCE',
  'GENERAL_EMI_INR', 'EMERGENCY_EMI_INR', 'EDUCATION_EMI_INR', 'SHARES_OTHER_INR', 'TOTAL_RECOVERY_INR', 'OUTSTANDING_BALANCE_INR',
  'APPROVAL_STATUS', 'SOURCE_BATCH_ID', 'REMARKS'];
var HROS_INPUT_ADJUSTMENTS_HEADERS = ['ENTRY_ID', 'PAYROLL_MONTH', 'EMP_ID', 'EMPLOYEE_NAME_DISPLAY', 'ADJUSTMENT_TYPE',
  'SIGNED_AMOUNT_INR', 'REASON', 'SOURCE_REFERENCE', 'APPROVAL_STATUS', 'APPROVED_BY', 'APPROVED_AT', 'REVERSAL_OF_ENTRY_ID',
  'ENTERED_BY', 'ENTERED_AT'];
var HROS_INPUT_LEAVE_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'LEAVE_TYPE', 'DAYS', 'FROM_DATE', 'TO_DATE', 'SOURCE_REF', 'CASE_NO',
  'KEY', 'STATUS', 'EXCEPTION_REASON', 'NORMALIZER_VERSION', 'ENTERED_AT'];
var HROS_INPUT_ATTENDANCE_HEADERS = ['PAYROLL_MONTH', 'EMP_ID', 'PAYROLL_CATEGORY', 'WORKING_DAYS', 'PRESENT_DAYS', 'WEEK_OFF', 'PH',
  'EL_AVAILED', 'CL_AVAILED', 'SL_AVAILED', 'PAID_LEAVE_OTHER', 'WORKED_DAYS', 'PAYABLE_DAYS', 'APPROVAL_STATUS', 'APPROVED_BY',
  'SOURCE_REF', 'ENTERED_AT', 'REMARKS', 'PHYSICAL_PRESENT_DAYS', 'ABSENT_LWP_DAYS', 'GENERATED_VALUES_JSON', 'HR_OVERRIDE',
  'OVERRIDE_REASON', 'ROW_KEY', 'REGISTER_DAYS_PRESENT', 'REGISTER_INCLUDES_WO', 'ENTERED_BY'];
/**
 * OT_START / OT_END / OT_HOURS_INFO are informational only (from Kajal's redesigned Pune daily form's optional OT
 * Start/End Time columns): daily attendance forms do not feed INPUT_OT - OT is only ever paid through the separate
 * Overtime_Form / syncOtFromForm (20_Feeds.gs). Blank for every VFL row and for Pune rows with no OT entered.
 */
var HROS_ATTENDANCE_DAILY_HEADERS = ['PERIOD', 'DATE', 'SITE', 'EMP_ID', 'CODE', 'SOURCE', 'SOURCE_REF', 'KEY', 'STATUS',
  'REJECT_REASON', 'ENTERED_AT', 'OT_START', 'OT_END', 'OT_HOURS_INFO'];
var HROS_COMPARISON_HEADERS = ['PERIOD', 'EMP_ID', 'NAME', 'POPULATION', 'DAILY_PRESENT', 'REGISTER_PRESENT', 'DIFF', 'STATUS',
  'HR_DECIDED_DAYS', 'HR_REASON', 'HR_BY', 'HR_AT', 'OWNER_DECISION', 'OWNER_BY', 'OWNER_AT', 'HR_STAMPED_DAYS'];
var HROS_READINESS_HEADERS = ['PERIOD', 'POPULATION', 'CHECK', 'STATUS', 'DETAIL', 'CHECKED_AT'];
var HROS_EXCEPTION_HEADERS = ['RUN_ID', 'PERIOD', 'POPULATION', 'EMP_ID', 'SEVERITY', 'CODE', 'MESSAGE'];
var HROS_RECON_HEADERS = ['PERIOD', 'POPULATION', 'HEADCOUNT', 'TOTAL_GROSS', 'TOTAL_DEDUCTIONS', 'TOTAL_NET', 'PREV_PERIOD_NET',
  'DELTA_PCT', 'RUN_ID'];
/** Supplementary (top-up) run of released employees: one row per SUPP_ID (42_Supplementary.gs). */
var HROS_SUPPLEMENTARY_HEADERS = ['PERIOD', 'POPULATION', 'SUPP_ID', 'EMP_IDS', 'HASH', 'STATUS', 'CREATED_BY', 'CREATED_AT',
  'HR_APPROVED_BY', 'HR_APPROVED_AT', 'ACCOUNTS_APPROVED_BY', 'ACCOUNTS_APPROVED_AT', 'LOCK_ID', 'LOCKED_AT'];
var HROS_SUPP_STATUSES = ['DRAFT', 'HR_APPROVED', 'ACCOUNTS_APPROVED', 'LOCKED', 'SUPERSEDED'];
var HROS_PAYSLIP_REGISTER_HEADERS = ['LOCK_ID', 'PERIOD', 'EMP_ID', 'POPULATION', 'DOC_ID', 'PDF_ID', 'PDF_URL', 'GENERATED_AT', 'STATUS'];
var HROS_EMAIL_LOG_HEADERS = ['LOCK_ID', 'PERIOD', 'EMP_ID', 'TO_EMAIL', 'PDF_ID', 'STATUS', 'ATTEMPTED_AT', 'ERROR'];
var HROS_AUDIT_HEADERS = ['Timestamp', 'Module', 'Status', 'User', 'Message'];
/** Telegram chats that pressed Start; the owner types EMAIL to link a chat to a person (61_Notify.gs). */
var TELEGRAM_CHAT_HEADERS = ['CHAT_ID', 'NAME', 'USERNAME', 'FIRST_SEEN', 'EMAIL', 'ACTIVE'];
/** Running advance/loan ledger (22_Advance.gs): one row per loan, OUTSTANDING_BALANCE_INR decremented at lock time. */
var HROS_ADVANCE_LEDGER_HEADERS = ['EMP_ID', 'LOAN_ID', 'OPENING_AMOUNT_INR', 'MONTHLY_INSTALMENT_INR', 'OPENING_DATE',
  'SOURCE', 'SOURCE_REF', 'OUTSTANDING_BALANCE_INR', 'STATUS', 'CLOSED_AT', 'NOTE'];
var HROS_ADVANCE_SOURCES = ['FORM', 'ONE_TIME_IMPORT', 'HR_MANUAL'];
var HROS_ADVANCE_STATUSES = ['OPEN', 'CLOSED'];
/** "Who overrode what" trail: every edit Sheets lets through on a protected system tab (63_CorrectionsLog.gs). */
var CORRECTIONS_LOG_HEADERS = ['TIMESTAMP', 'SHEET', 'CELL', 'OLD_VALUE', 'NEW_VALUE', 'USER_EMAIL'];
/** The three people allowed to edit a protected system-only tab (protectSheet unions these with whoever runs setup). */
var HROS_PROTECT_SYSTEM_TABS = ['HR_APPROVER_EMAIL', 'OWNER_APPROVER_EMAIL', 'ACCOUNTS_APPROVER_EMAIL'];
/** Form-response tabs created by Google Forms / code: never created here, only placed in the tab order when present. */
var HROS_FORM_TABS_INPUT = ['OT_FORM_RESPONSES', 'CANTEEN_FORM_RESPONSES', 'EFFICIENCY_FORM_RESPONSES'];
var HROS_FORM_TABS_ATTENDANCE = ['ATT_FORM_VFL_RAW', 'ATT_FORM_PUNE_RAW', 'ATT_MONTHLY_VFL_RAW', 'ATT_MONTHLY_PUNE_RAW'];
/**
 * The tab registry, in tab order: Control -> Config -> Masters -> Monthly inputs -> Attendance -> Readiness / Payroll ->
 * Payslips -> Audit. {name, group, headers, hidden, protect: [control keys of the extra editors], validations: [[column, list]]}.
 * A function (not a var) so it can read constants of files that load later.
 */
function hrosTabSpecs_() {
  var yn = ['Y', 'N'];
  var specs = [
    { name: TABS.PAYROLL_CONTROL, group: 'Control', headers: ['KEY', 'VALUE', 'NOTE', 'UPDATED_AT'] },
    { name: TABS.PAYROLL_PERIOD_CATEGORY, group: 'Control', headers: HROS_PERIOD_CATEGORY_HEADERS },
    { name: TABS.FEED_STATUS, group: 'Control', headers: ['PERIOD', 'FEED', 'STATUS', 'MARKED_BY', 'MARKED_AT', 'NOTE'],
      validations: [['STATUS', ['OPEN', 'COMPLETE']]] },
    { name: TABS.PAYROLL_CATEGORY_CONFIG, group: 'Config', headers: CATEGORY_CONFIG_HEADERS,
      validations: [['CALC_METHOD', CALC_METHODS], ['SITE', [SITE_VFL, SITE_PUNE]], ['PAYSLIP', yn],
        ['PAYSLIP_TEMPLATE_KEY', PAYSLIP_TEMPLATE_KEYS], ['RATE_SOURCE', RATE_SOURCES], ['ACTIVE', yn]] },
    { name: TABS.STATUTORY_CONFIG, group: 'Config', headers: HROS_STATUTORY_HEADERS },
    { name: TABS.EFFICIENCY_CONFIG, group: 'Config', headers: HROS_EFFICIENCY_HEADERS },
    { name: TABS.PT_EXEMPTIONS, group: 'Config', headers: ['EMP_ID', 'REASON', 'EFFECTIVE_FROM', 'EFFECTIVE_TO', 'APPROVED_BY'] },
    { name: TABS.HOLIDAY_CALENDAR, group: 'Config', headers: ['DATE', 'SITE', 'HOLIDAY_NAME', 'PAID'],
      validations: [['SITE', ['VFL', 'PUNE', 'ALL']], ['PAID', yn]] },
    { name: TABS.EMPLOYEE_MASTER, group: 'Masters', headers: HROS_EMPLOYEE_MASTER_HEADERS,
      validations: [['GENDER', ['M', 'F']]] },
    { name: TABS.SALARY_STRUCTURE, group: 'Masters', headers: HROS_SALARY_STRUCTURE_HEADERS },
    { name: TABS.PAYROLL_RATE_PROFILE, group: 'Masters', headers: HROS_RATE_PROFILE_HEADERS },
    { name: TABS.EMPLOYEE_STATUTORY_IDS, group: 'Masters', headers: HROS_STATUTORY_ID_HEADERS, hidden: true,
      protect: HROS_PROTECT_SYSTEM_TABS },
    { name: TABS.INPUT_OT, group: 'Monthly inputs', headers: HROS_INPUT_OT_HEADERS },
    { name: TABS.INPUT_CANTEEN, group: 'Monthly inputs', headers: HROS_INPUT_CANTEEN_HEADERS },
    { name: TABS.INPUT_EFFICIENCY, group: 'Monthly inputs', headers: HROS_INPUT_EFFICIENCY_HEADERS },
    { name: TABS.INPUT_ADVANCE, group: 'Monthly inputs', headers: HROS_INPUT_ADVANCE_HEADERS,
      validations: [['APPROVAL_STATUS', APPROVAL_STATUSES]] },
    { name: TABS.INPUT_SOCIETY, group: 'Monthly inputs', headers: HROS_INPUT_SOCIETY_HEADERS,
      validations: [['APPROVAL_STATUS', APPROVAL_STATUSES]] },
    { name: TABS.INPUT_ADJUSTMENTS, group: 'Monthly inputs', headers: HROS_INPUT_ADJUSTMENTS_HEADERS,
      validations: [['ADJUSTMENT_TYPE', ADJUSTMENT_TYPES], ['APPROVAL_STATUS', APPROVAL_STATUSES]] },
    { name: TABS.INPUT_LEAVE, group: 'Monthly inputs', headers: HROS_INPUT_LEAVE_HEADERS },
    { name: TABS.ADVANCE_LEDGER, group: 'Ledgers', headers: HROS_ADVANCE_LEDGER_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS,
      validations: [['SOURCE', HROS_ADVANCE_SOURCES], ['STATUS', HROS_ADVANCE_STATUSES]] },
    { name: TABS.ATTENDANCE_DAILY, group: 'Attendance', headers: HROS_ATTENDANCE_DAILY_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS },
    { name: TABS.INPUT_ATTENDANCE, group: 'Attendance', headers: HROS_INPUT_ATTENDANCE_HEADERS,
      validations: [['APPROVAL_STATUS', APPROVAL_STATUSES]] },
    { name: TABS.ATTENDANCE_COMPARISON, group: 'Attendance', headers: HROS_COMPARISON_HEADERS,
      validations: [['OWNER_DECISION', ['APPROVED', 'REJECTED']]] },
    { name: TABS.PAYROLL_READINESS, group: 'Payroll', headers: HROS_READINESS_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS },
    { name: TABS.PAYROLL_CLARIFICATIONS, group: 'Payroll', headers: HROS_CLARIFICATIONS_HEADERS,
      protect: HROS_PROTECT_SYSTEM_TABS,
      validations: [['ISSUE_CODE', ['MISSING_SALARY_STRUCTURE', 'UNAPPROVED_ATTENDANCE', 'ATTENDANCE_DISPUTE', 'MISSING_RATE_PROFILE', 'UNCONFIRMED_ZERO_PAY', 'OTHER_HOLD']],
        ['ASSIGNED_TO', ['HR', 'ACCOUNTS', 'OWNER', 'EMPLOYEE']],
        ['RESOLUTION_STATUS', ['OPEN', 'READY_TO_RECALC', 'RESOLVED_NEXT_CYCLE', 'HELD']]] },
    { name: TABS.PAYROLL_DRAFT, group: 'Payroll', headers: HROS_OUTPUT_COLUMNS, protect: HROS_PROTECT_SYSTEM_TABS }
  ];
  var seen = {};
  populationList().forEach(function (code) {
    var tab = populationTab(code);
    if (seen[tab]) return;
    seen[tab] = true;
    specs.push({ name: tab, group: 'Payroll', headers: HROS_OUTPUT_COLUMNS, protect: HROS_PROTECT_SYSTEM_TABS });
  });
  specs.push({ name: TABS.PAYROLL_EXCEPTIONS, group: 'Payroll', headers: HROS_EXCEPTION_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS });
  specs.push({ name: TABS.PAYROLL_RECON, group: 'Payroll', headers: HROS_RECON_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS });
  specs.push({ name: TABS.PAYROLL_SUPPLEMENTARY, group: 'Payroll', headers: HROS_SUPPLEMENTARY_HEADERS,
    validations: [['STATUS', HROS_SUPP_STATUSES]], protect: HROS_PROTECT_SYSTEM_TABS });
  specs.push({ name: TABS.PAYROLL_LOCKED, group: 'Payroll', headers: ['LOCK_ID'].concat(HROS_OUTPUT_COLUMNS), hidden: true,
    protect: HROS_PROTECT_SYSTEM_TABS });
  specs.push({ name: TABS.PAYSLIP_REGISTER, group: 'Payslips', headers: HROS_PAYSLIP_REGISTER_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS });
  specs.push({ name: TABS.PAYSLIP_EMAIL_LOG, group: 'Payslips', headers: HROS_EMAIL_LOG_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS });
  specs.push({ name: TABS.AUDIT_LOG, group: 'Audit', headers: HROS_AUDIT_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS });
  // Telegram chat registry (chat ids mapped to people by the owner): only the owner edits it
  specs.push({ name: TABS.TELEGRAM_CHATS, group: 'Audit', headers: TELEGRAM_CHAT_HEADERS, protect: ['OWNER_APPROVER_EMAIL'],
    validations: [['ACTIVE', yn]] });
  // corrections trail for protected system tabs (63_CorrectionsLog.gs); never itself on the onEdit watch-list
  specs.push({ name: TABS.CORRECTIONS_LOG, group: 'Audit', headers: CORRECTIONS_LOG_HEADERS, protect: HROS_PROTECT_SYSTEM_TABS });
  return specs;
}
/** Tab names in the standard order, with the form-response tabs that exist slotted next to what they feed. */
function hrosTabOrder_(existingNames, otTab) {
  var have = {};
  existingNames.forEach(function (n) { have[n] = true; });
  var out = [];
  hrosTabSpecs_().forEach(function (sp) {
    if (sp.name === TABS.ATTENDANCE_DAILY) {
      HROS_FORM_TABS_ATTENDANCE.forEach(function (n) { if (have[n] && out.indexOf(n) < 0) out.push(n); });
    }
    if (sp.name === TABS.INPUT_ATTENDANCE) {
      var forms = HROS_FORM_TABS_INPUT.concat(otTab ? [otTab] : []);
      forms.forEach(function (n) { if (have[n] && out.indexOf(n) < 0) out.push(n); });
    }
    out.push(sp.name);
    if (sp.name === TABS.PAYROLL_CONTROL) out.push(TABS.RUN_PAYROLL);
  });
  return out;
}
var HROS_CONTROL_DEFAULTS = [
  ['HR_APPROVER_EMAIL', 'hr@varshaforgings.com', 'HR approver (state machine)'],
  ['ACCOUNTS_APPROVER_EMAIL', 'accounts@varshaforgings.com', 'Accounts approver (state machine)'],
  ['MIN_PERIOD', '2026-09', 'Earliest period any write path accepts'],
  ['PAYSLIP_TEMPLATE_STAFF_ID', '1T7kwVNmOczXk4_-4OstofWOPSWGuEQxg7hKFo-Jci_w', 'Staff payslip template Doc'],
  ['PAYSLIP_TEMPLATE_WORKER_ID', '1MSmi8qVRL8SI8-svVihasYbLFGNo8Xkzko4VUaIX8SU', 'Worker payslip template Doc'],
  ['PAYSLIP_TEMPLATE_CONSULTANT_ID', '', 'Consultant payslip template Doc (blank = create via HR OS > Payslips > Create consultant & Pune payslip templates)'],
  ['PAYSLIP_TEMPLATE_PUNE_ID', '', 'Pune staff payslip template Doc (blank = create via HR OS > Payslips > Create consultant & Pune payslip templates)'],
  ['PAYSLIP_FOLDER_ID', '', 'Blank = payslip step blocked'],
  ['EMAIL_RELEASE_ENABLED', 'FALSE', 'Payslip email release switch'],
  ['EMAIL_QUOTA_RESERVE', '10', 'Daily mail recipients kept free for alerts; payslip sending stops at this many remaining and resumes next day 09:00 IST'],
  ['VFL_WEEKLY_OFF', 'SUN', 'Weekly off used to default blank attendance'],
  ['PUNE_WEEKLY_OFF', 'SUN', 'Weekly off used to default blank attendance'],
  ['OT_SOURCE_SPREADSHEET_ID', '', 'Blank = read the OT form responses from a local tab of this spreadsheet; set only to read an external response spreadsheet'],
  ['OT_SOURCE_TAB', 'OT_FORM_RESPONSES', 'OT form-response tab (local; falls back to Overtime_Form if absent). With an external ID: the tab there (default Form Responses 1)'],
  ['OT_WINDOW_START_2026-09', '2026-08-26', 'one-time catch-up: Aug salary paid OT to 25-Aug'],
  ['LEAVE_WINDOW_START_2026-09', '2026-08-26', 'one-time catch-up: Aug payroll counted leave to 25-Aug; default leave window = calendar month'],
  ['OT_WINDOW_START_2026-10', '2026-09-26', 'transition: Sep was paid outside HR OS on 26-Aug..25-Sep, so Oct OT starts 26-Sep (this also ends the Sep OT window at 25-Sep)'],
  ['LEAVE_WINDOW_START_2026-10', '2026-09-26', 'transition: Sep paid outside HR OS to 25-Sep, so Oct leave starts 26-Sep (this also ends the Sep leave window at 25-Sep)'],
  ['OWNER_APPROVER_EMAIL', 'yash.munot@gmail.com', 'confirm owner email (owner approval of attendance disputes)'],
  ['REGISTER_ENTRY_EMAILS', '', 'Extra people (comma separated) who may submit the monthly attendance register; HR_APPROVER_EMAIL and OWNER_APPROVER_EMAIL always may'],
  ['REGISTER_ENTRY_EMAILS_VFL', 'hrmanager@varshaforgings.com', 'People (comma/space/semicolon separated) who may enter monthly days present for VFL employees only'],
  ['REGISTER_ENTRY_EMAILS_PUNE', 'ea.varshaforgings@gmail.com', 'People (comma/space/semicolon separated) who may enter monthly days present for Pune employees only'],
  ['LEAVE_SOURCE_SPREADSHEET_ID', '1pwVE0XKqAhAKHbyqtlF9GzfuGnidnZuw2zKbtMjUz9Q', 'Leave application spreadsheet (read-only; give the script runner view access). Blank = read a local tab of this spreadsheet'],
  ['LEAVE_SOURCE_TAB', 'Leave_Applications', 'Leave form-response tab in the leave spreadsheet (or the local tab when the ID is blank)'],
  ['AUTO_FULL_ATTENDANCE_EMP_IDS', 'VFL1001', 'Employees marked present for every working day automatically - no register/form entry needed (comma separated EMP_IDs; a row entered by HR wins)'],
  ['ZERO_PAY_ALLOWED_EMP_IDS', 'VFL1001', 'Zero salary is intentional; do not hold (comma separated EMP_IDs; no payslip is generated for a zero row)'],
  ['DAILY_REMINDER_FROM', '2026-10-01', 'Daily attendance reminders (11:00) and escalation (14:00) are active from this date (YYYY-MM-DD)'],
  ['STAGE_NOTIFICATIONS', 'Y', 'Y = tell HR / Accounts / owner after calculate, approve and lock; N = off'],
  ['ADVANCE_FORM_SOURCE_TAB', 'Advance Loan Form Responses', 'VFPL Advance\\Loan Form response tab (local; owner links the form here). Used only to record NEW loans - HR OS tracks the running balance itself (22_Advance.gs)']
];
var HROS_STATUTORY_DEFAULTS = [
  ['PT_FEB_AMOUNT', '300', 'February PT amount'],
  ['PT_WOMEN_EXEMPT_UPTO', '25000', 'Maharashtra PT: women (EMPLOYEE_MASTER GENDER = F) whose PT basis is up to this monthly amount pay no PT; above it the normal slabs apply'],
  ['MLWF_MONTHS', '6,12', 'Months MLWF is deducted'],
  ['STAFF_OT_MULTIPLIER', '2', ''],
  ['WORKER_OT_MULTIPLIER', '2', ''],
  ['STAFF_PF_WAGE_COMPONENTS', 'BASIC,CONVEYANCE,EDUCATION,MEDICAL', ''],
  ['STAFF_COMPONENT_PCTS', '{"BASIC":0.40,"HRA":0.24,"CONVEYANCE":0.06,"MEDICAL":0.06,"EDUCATION":0.06,"PRO_DEV":0.03,"COMMUNICATION":0.02,"UNIFORM":0.04,"WASHING":0.09}', ''],
  ['EMPLOYER_PF_RATE_STAFF', '0.1301', ''],
  ['EMPLOYER_PF_RATE_WORKER', '0.1301', ''],
  ['BONUS_RATE_STAFF', '0.0833', ''],
  ['GRATUITY_RATE_STAFF', '0.0483', ''],
  ['BONUS_RATE_WORKER', '0.18', ''],
  ['GRATUITY_RATE_WORKER', '0.0481', '']
];
var HROS_PT_EXEMPTION_SEED = ['VFL4021', 'VFL4014', 'VFL4063'];
function isNumericString_(s) { return /^-?\d+(\.\d+)?$/.test(String(s)); }
/** Add KEY/VALUE rows whose KEY is missing. Non-numeric values are written as text. */
function addMissingKeys_(tabName, defs, extraFn) {
  var sheet = ensureSheet(tabName);
  var have = {};
  readObjects(sheet).forEach(function (r) { have[String(r.KEY).trim()] = true; });
  var numeric = [], text = [], added = [];
  defs.forEach(function (d) {
    if (have[d[0]]) return;
    var obj = { KEY: d[0], VALUE: d[1], NOTE: d[2] };
    if (extraFn) extraFn(obj);
    added.push(d[0]);
    (isNumericString_(d[1]) ? numeric : text).push(obj);
    if (isNumericString_(d[1])) obj.VALUE = Number(d[1]);
  });
  appendObjects(sheet, text, { textHeaders: ['VALUE'] });
  appendObjects(sheet, numeric);
  return added;
}
/** Move the tabs that exist into the standard order (moves only; nothing is deleted, cleared or renamed). Returns notes. */
function hrosOrderTabs_(ss, order) {
  var notes = [];
  try {
    if (typeof ss.setActiveSheet !== 'function' || typeof ss.moveActiveSheet !== 'function') return ['tab order not supported'];
    var current = ss.getSheets().map(function (s) { return s.getName(); });
    var want = order.filter(function (n) { return current.indexOf(n) >= 0; });
    for (var i = 0; i < want.length; i++) {
      if (current[i] === want[i]) continue;
      ss.setActiveSheet(ss.getSheetByName(want[i]));
      ss.moveActiveSheet(i + 1);
      current.splice(current.indexOf(want[i]), 1);
      current.splice(i, 0, want[i]);
    }
  } catch (e) { notes.push('tab order: ' + String(e && e.message ? e.message : e)); }
  return notes;
}
/**
 * One-time, idempotent relabel of the plant site to VFL (Waluj); safe to run when nothing needs migrating. Called first by hrosSetup.
 * Returns the list of changes made ([] when there was nothing to do). Never deletes response data.
 */
function hrosMigrateSiteToVfl() {
  var changes = [];
  var ss = getSpreadsheet_();
  var OLD_SITE = 'NASHIK', OLD_WEEKLY_OFF_KEY = 'NASHIK_WEEKLY_OFF', OLD_FORM_ID_KEY = 'ATT_FORM_NASHIK_ID';
  var OLD_RAW_TAB = 'ATT_FORM_NASHIK_RAW', OLD_KEPT_TAB = 'ATT_FORM_NASHIK_OLD';
  // 1. SITE cells (a pure relabel: APPROVED_BY / APPROVED_AT are untouched, so the category approval stays valid)
  [TABS.PAYROLL_CATEGORY_CONFIG, TABS.HOLIDAY_CALENDAR].forEach(function (tab) {
    var sh = ss.getSheetByName(tab);
    if (!sh) return;
    var ups = [];
    readObjects(sh).forEach(function (r) {
      if (String(r.SITE == null ? '' : r.SITE).trim().toUpperCase() === OLD_SITE) ups.push({ row: r._row, values: { SITE: SITE_VFL } });
    });
    if (ups.length) {
      // the live SITE column still carries the old reject-invalid list (no VFL); clear it, hrosSetup re-applies the new one
      var siteCol = getHeaders(sh).indexOf('SITE');
      if (siteCol >= 0) sh.getRange(2, siteCol + 1, Math.max(sh.getMaxRows() - 1, 1), 1).clearDataValidations();
      updateRows(sh, ups);
      changes.push(tab + ': SITE ' + OLD_SITE + ' -> ' + SITE_VFL + ' on ' + ups.length + ' row(s)');
    }
  });
  categoryConfigReset_();
  // 2. control keys
  var ctl = ss.getSheetByName(TABS.PAYROLL_CONTROL);
  if (ctl) {
    var rows = readObjects(ctl);
    var keyOf = function (r) { return String(r.KEY == null ? '' : r.KEY).trim(); };
    var hasNew = rows.some(function (r) { return keyOf(r) === 'VFL_WEEKLY_OFF'; });
    var toDelete = [];
    rows.forEach(function (r) {
      var k = keyOf(r);
      if (k === OLD_WEEKLY_OFF_KEY) {
        if (hasNew) { toDelete.push(r._row); changes.push('PAYROLL_CONTROL: removed ' + OLD_WEEKLY_OFF_KEY + ' (VFL_WEEKLY_OFF already present)'); }
        else {
          updateRows(ctl, [{ row: r._row, values: { KEY: 'VFL_WEEKLY_OFF' } }]);
          hasNew = true;
          changes.push('PAYROLL_CONTROL: renamed ' + OLD_WEEKLY_OFF_KEY + ' -> VFL_WEEKLY_OFF (value kept)');
        }
      } else if (k === OLD_FORM_ID_KEY) {
        toDelete.push(r._row);
        changes.push('PAYROLL_CONTROL: removed ' + OLD_FORM_ID_KEY + ' (the old form is retired; the new one gets ATT_FORM_VFL_ID)');
      }
    });
    toDelete.sort(function (a, b) { return b - a; }).forEach(function (n) { ctl.deleteRow(n); });
  }
  // 3. the old form-response tab: unlink the form, delete when it holds no responses, otherwise keep it under a new name
  var raw = ss.getSheetByName(OLD_RAW_TAB);
  if (raw) {
    try {
      var url = raw.getFormUrl();
      if (url) {
        FormApp.openByUrl(url).removeDestination();
        changes.push(OLD_RAW_TAB + ': form unlinked');
      }
    } catch (e) { changes.push(OLD_RAW_TAB + ': could not unlink form (' + String(e && e.message ? e.message : e) + ')'); }
    if (raw.getLastRow() <= 1) {
      ss.deleteSheet(raw);
      changes.push(OLD_RAW_TAB + ': empty tab deleted');
    } else if (ss.getSheetByName(OLD_KEPT_TAB)) {
      changes.push(OLD_RAW_TAB + ': has responses but ' + OLD_KEPT_TAB + ' already exists; left as is, rename it by hand');
    } else {
      raw.setName(OLD_KEPT_TAB);
      changes.push(OLD_RAW_TAB + ': has responses, renamed to ' + OLD_KEPT_TAB + ' (kept)');
    }
  }
  return changes;
}
function hrosSetup() {
  var log = { createdTabs: [], headersWritten: [], columnsAdded: {}, keysAdded: {}, ptSeeded: [], categoriesSeeded: [], validations: [],
    hidden: [], protectedTabs: [], notes: [], siteMigration: [],
    version: typeof HROS_VERSION === 'undefined' ? 'dev' : HROS_VERSION };
  var ss = getSpreadsheet_();
  log.siteMigration = hrosMigrateSiteToVfl();
  var specs = hrosTabSpecs_();
  // 1. every tab of the registry: create when missing, write / complete the header (columns are only appended on the right)
  specs.forEach(function (sp) {
    var existed = !!ss.getSheetByName(sp.name);
    var sheet = ensureSheet(sp.name);
    if (!existed) log.createdTabs.push(sp.name);
    var r = ensureHeaders(sheet, sp.headers);
    if (r.written.length) log.headersWritten.push(sp.name);
    if (r.added.length) log.columnsAdded[sp.name] = r.added;
  });
  // 2. control keys
  log.keysAdded.PAYROLL_CONTROL = addMissingKeys_(TABS.PAYROLL_CONTROL, HROS_CONTROL_DEFAULTS, function (o) {
    o.UPDATED_AT = nowIso_();
  });
  // 3. statutory config: version existing rows, then add missing keys
  var stat = ensureSheet(TABS.STATUTORY_CONFIG);
  var fill = [];
  readObjects(stat).forEach(function (r) {
    var v = {};
    if (r.EFFECTIVE_FROM === '' || r.EFFECTIVE_FROM == null) v.EFFECTIVE_FROM = HROS_DEFAULT_EFFECTIVE_FROM;
    if (r.VERSION === '' || r.VERSION == null) v.VERSION = 1;
    if (Object.keys(v).length) fill.push({ row: r._row, values: v });
  });
  updateRows(stat, fill);
  log.keysAdded.STATUTORY_CONFIG = addMissingKeys_(TABS.STATUTORY_CONFIG, HROS_STATUTORY_DEFAULTS, function (o) {
    o.EFFECTIVE_FROM = HROS_DEFAULT_EFFECTIVE_FROM;
    o.VERSION = 1;
  });
  log.statutoryRowsVersioned = fill.length;
  // 4. PT exemptions seed
  var pt = ensureSheet(TABS.PT_EXEMPTIONS);
  var haveEmp = {};
  readObjects(pt).forEach(function (r) { haveEmp[String(r.EMP_ID).trim()] = true; });
  var seed = HROS_PT_EXEMPTION_SEED.filter(function (id) { return !haveEmp[id]; }).map(function (id) {
    return { EMP_ID: id, REASON: 'carried from Aug worker template R17', EFFECTIVE_FROM: HROS_DEFAULT_EFFECTIVE_FROM,
      EFFECTIVE_TO: '', APPROVED_BY: 'SETUP_SEED' };
  });
  appendObjects(pt, seed);
  log.ptSeeded = seed.map(function (s) { return s.EMP_ID; });
  // 5. category config: seed the four built-in categories when the tab has no rows (APPROVED_BY blank: the owner signs off)
  var cc = ensureSheet(TABS.PAYROLL_CATEGORY_CONFIG);
  if (!readObjects(cc).length) {
    appendObjects(cc, CATEGORY_DEFAULTS.map(function (r) { return Object.assign({}, r); }));
    log.categoriesSeeded = CATEGORY_DEFAULTS.map(function (r) { return r.CATEGORY_CODE; });
  }
  categoryConfigReset_();
  // 6. data validation
  specs.forEach(function (sp) {
    (sp.validations || []).forEach(function (v) {
      setListValidation(ensureSheet(sp.name), v[0], v[1]);
      log.validations.push(sp.name + '.' + v[0]);
    });
  });
  // 7. protect the append-only ledger and the statutory-ID tab (idempotent); the extra editors are the approvers who write
  //    through the menu (a script run by a non-editor cannot write a protected tab)
  var ctl = readControlMap();
  specs.forEach(function (sp) {
    if (!sp.protect) return;
    var sheet = ensureSheet(sp.name);
    if (!isSheetProtected(sheet)) {
      var emails = sp.protect.map(function (k) { return String(ctl[k] == null ? '' : ctl[k]).trim(); }).filter(function (e) { return e; });
      protectSheet(sheet, sp.name + ' (HR OS: append-only / restricted)', emails);
      log.protectedTabs.push(sp.name);
    }
  });
  // 7a. protect the dynamic form-response tabs too (created by Google Forms, never by hrosSetup, so they are not in
  //     the registry above): the daily/monthly attendance raw tabs, OT / canteen / efficiency / advance-loan responses.
  //     Google Forms writes responses as a system process, not subject to sheet edit protection, so this is safe.
  (function protectFormTabs() {
    var dyn = HROS_FORM_TABS_INPUT.concat(HROS_FORM_TABS_ATTENDANCE).concat([FEEDS_OT_TAB]);
    var advTab = String(ctl.ADVANCE_FORM_SOURCE_TAB || '').trim();
    if (advTab && dyn.indexOf(advTab) < 0) dyn.push(advTab);
    dyn.forEach(function (name) {
      var sheet = ss.getSheetByName(name);
      if (!sheet || isSheetProtected(sheet)) return;
      var emails = HROS_PROTECT_SYSTEM_TABS.map(function (k) { return String(ctl[k] == null ? '' : ctl[k]).trim(); }).filter(function (e) { return e; });
      protectSheet(sheet, name + ' (HR OS: form response tab, restricted)', emails);
      log.protectedTabs.push(name);
    });
  })();
  // 7aa. RUN_PAYROLL control tab (dropdowns, checklist, image buttons, protection except the two input cells); idempotent
  try {
    log.runPayroll = runPayroll_setup_(ctl);
    if (log.runPayroll.created) log.createdTabs.push(TABS.RUN_PAYROLL);
    log.runPayroll.notes.forEach(function (n) { log.notes.push(n); });
  } catch (eRun) { log.notes.push('RUN_PAYROLL: ' + String(eRun && eRun.message ? eRun.message : eRun)); }
  // 7b. remove the placeholder tab left by the clean-up script (only if it exists, is empty and is not the last tab)
  try {
    var tmp = ss.getSheetByName('_TEMP');
    if (tmp && ss.getSheets().length > 1 && tmp.getLastRow() <= 1 && tmp.getLastColumn() <= 1 && typeof ss.deleteSheet === 'function') {
      ss.deleteSheet(tmp);
      log.notes.push('removed empty _TEMP tab');
    }
  } catch (e3) { log.notes.push('could not remove _TEMP: ' + String(e3 && e3.message ? e3.message : e3)); }
  // 8. tab order, then hide the sensitive tabs (the first tab is activated so no hidden tab is the active one)
  var otTab = String(ctl.OT_SOURCE_TAB || '').trim();
  log.notes = log.notes.concat(hrosOrderTabs_(ss, hrosTabOrder_(ss.getSheets().map(function (s) { return s.getName(); }), otTab)));
  try {
    if (typeof ss.setActiveSheet === 'function') ss.setActiveSheet(ss.getSheetByName(TABS.PAYROLL_CONTROL));
  } catch (e) { /* ignore */ }
  specs.forEach(function (sp) {
    if (!sp.hidden) return;
    var sheet = ensureSheet(sp.name);
    try {
      if (typeof sheet.hideSheet === 'function') { sheet.hideSheet(); log.hidden.push(sp.name); }
    } catch (e2) { log.notes.push('could not hide ' + sp.name + ': ' + String(e2 && e2.message ? e2.message : e2)); }
  });
  audit('SETUP', '', '', log);
  return log;
}
/** Insert one PAYROLL_PERIOD_CATEGORY row per ACTIVE category and the FEED_STATUS rows for a period if absent. */
function prepareMonth(period) {
  guardPeriod_(period);
  var ppc = ensureSheet(TABS.PAYROLL_PERIOD_CATEGORY);
  var haveP = {};
  readObjects(ppc).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) === period) haveP[String(r.PAYROLL_CATEGORY).trim()] = true;
  });
  var newP = populationList().filter(function (p) { return !haveP[p]; }).map(function (p) {
    return { PAYROLL_MONTH: period, PAYROLL_CATEGORY: p, WORKING_DAYS: '', STATUS: PERIOD_STATUS.PENDING,
      NOTE: 'HR enters WORKING_DAYS for ' + period + '.' };
  });
  appendObjects(ppc, newP);
  var fs = ensureSheet(TABS.FEED_STATUS);
  var haveF = {};
  readObjects(fs).forEach(function (r) { haveF[normalizePeriod(r.PERIOD) + '|' + String(r.FEED).trim()] = true; });
  var newF = FEED_LIST.filter(function (f) { return !haveF[period + '|' + f]; }).map(function (f) {
    return { PERIOD: period, FEED: f, STATUS: 'OPEN' };
  });
  appendObjects(fs, newF);
  var res = { period: period, periodRowsAdded: newP.length, feedRowsAdded: newF.length };
  audit('PREPARE_MONTH', period, '', res);
  return res;
}
/** Mark a feed COMPLETE (or OPEN) for a period. Updates the FEED_STATUS row, creating it if absent. */
function markFeedComplete(period, feed, note, status) {
  guardPeriod_(period);
  feed = String(feed || '').trim().toUpperCase();
  status = status || 'COMPLETE';
  if (FEED_LIST.indexOf(feed) < 0) throw new Error('Unknown feed "' + feed + '"; expected ' + FEED_LIST.join(', '));
  if (status !== 'COMPLETE' && status !== 'OPEN') throw new Error('Invalid status ' + status);
  var sheet = ensureSheet(TABS.FEED_STATUS);
  var user = auditUser_();
  var vals = { STATUS: status, MARKED_BY: user, MARKED_AT: nowIso_() };
  if (note !== undefined) vals.NOTE = note;
  var hit = readObjects(sheet).filter(function (r) {
    return normalizePeriod(r.PERIOD) === period && String(r.FEED).trim() === feed;
  })[0];
  if (hit) updateRows(sheet, [{ row: hit._row, values: vals }]);
  else { vals.PERIOD = period; vals.FEED = feed; appendObjects(sheet, [vals]); }
  audit('FEED_' + status, period, '', feed + (note ? ' - ' + note : ''));
  return { period: period, feed: feed, status: status, by: user };
}
// ===== 10_Attendance.gs =====
/**
 * 10_Attendance.gs - attendance logic. Pure functions first (Node-testable), sheet-touching entry points after.
 * Dates are ISO strings 'YYYY-MM-DD'. Roster entries: {EMP_ID, PAYROLL_CATEGORY, SITE, DOJ ('' or ISO)}.
 */
var ATT_NUM_FIELDS = ['PRESENT_DAYS', 'PHYSICAL_PRESENT_DAYS', 'WEEK_OFF', 'PH', 'EL_AVAILED', 'CL_AVAILED',
  'SL_AVAILED', 'PAID_LEAVE_OTHER', 'ABSENT_LWP_DAYS'];
// ================================================================ pure
function attNum_(v) {
  if (v === '' || v == null) return 0;
  var n = Number(v);
  return isNaN(n) ? NaN : n;
}
function attEntryTime_(v) {
  if (v == null || v === '') return 0;
  if (Object.prototype.toString.call(v) === '[object Date]') return v.getTime();
  var t = Date.parse(String(v));
  return isNaN(t) ? 0 : t;
}
/** Parse DOJ. Date/ISO and d-Mon-yy(yy) exact; numeric slash/dash/dot dates are DD/MM/YYYY (day-first). Unparseable -> ''. */
function parseDoj(v) {
  return parseDojDayFirst_(v);
}
/**
 * Roster rule for joiners: is an employee with this DOJ_AS_SOURCE on the roster of a period ending at endIso?
 * Date / ISO are exact. dd/mm/yyyy is read as day-first; when the day-first and month-first readings would give
 * DIFFERENT answers (e.g. 03/10/2026 for a September run) the employee is INCLUDED with warn = 'AMBIGUOUS'.
 * Blank -> included, no warning. Non-blank but unparseable -> included, warn = 'UNPARSEABLE'.
 * @returns {{include:boolean, warn:string}}
 */
function dojRosterDecision(v, endIso) {
  if (v == null || v === '') return { include: true, warn: '' };
  var iso = toIsoDate(v);
  if (iso) return { include: iso <= endIso, warn: '' };
  var mon = parseDojMonthText_(v);
  if (mon) return { include: mon <= endIso, warn: '' };
  var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(String(v).trim());
  if (!m) return { include: true, warn: 'UNPARSEABLE' };
  var a = +m[1], b = +m[2], y = +m[3];
  var real = function (yy, mo, d) {
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    var dt = new Date(Date.UTC(yy, mo - 1, d));
    return dt.getUTCMonth() === mo - 1 ? yy + '-' + pad2_(mo) + '-' + pad2_(d) : '';
  };
  var cands = [];
  [real(y, b, a), real(y, a, b)].forEach(function (c) { if (c && cands.indexOf(c) < 0) cands.push(c); });
  if (!cands.length) return { include: true, warn: 'UNPARSEABLE' };
  var inc = cands.map(function (c) { return c <= endIso; });
  var same = inc.every(function (x) { return x === inc[0]; });
  return same ? { include: inc[0], warn: '' } : { include: true, warn: 'AMBIGUOUS' };
}
/** EMPLOYEE_MASTER columns (first non-blank wins) that may hold a leaver's last working day. Absent column = no leavers. */
var ATT_LWD_HEADERS = ['LAST_WORKING_DAY', 'LAST_WORKING_DATE', 'LWD_AS_SOURCE', 'DOL_AS_SOURCE', 'DATE_OF_LEAVING',
  'RELIEVING_DATE'];
/** Raw last-working-day cell of an EMPLOYEE_MASTER row ('' when no such column / blank). */
function masterLastWorkingDay_(r) {
  for (var i = 0; i < ATT_LWD_HEADERS.length; i++) {
    var v = r[ATT_LWD_HEADERS[i]];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return '';
}
/**
 * Roster rule for LEAVERS (non-Active employees): included when the last working day is on or after the period start
 * (they were paid for part of the month). Date / ISO exact; dd/mm/yyyy day-first, and when the two readings disagree the
 * employee is INCLUDED with warn 'AMBIGUOUS' (fail towards paying attention). Blank / unparseable -> not included.
 * @returns {{include:boolean, warn:string, lwd:string}}
 */
function leaverRosterDecision(v, startIso) {
  if (v == null || v === '') return { include: false, warn: '', lwd: '' };
  var iso = toIsoDate(v);
  if (iso) return { include: iso >= startIso, warn: '', lwd: iso };
  var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(String(v).trim());
  if (!m) return { include: false, warn: '', lwd: '' };
  var a = +m[1], b = +m[2], y = +m[3];
  var real = function (yy, mo, d) {
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    var dt = new Date(Date.UTC(yy, mo - 1, d));
    return dt.getUTCMonth() === mo - 1 ? yy + '-' + pad2_(mo) + '-' + pad2_(d) : '';
  };
  var cands = [];
  [real(y, b, a), real(y, a, b)].forEach(function (c) { if (c && cands.indexOf(c) < 0) cands.push(c); });
  if (!cands.length) return { include: false, warn: '', lwd: '' };
  var inc = cands.map(function (c) { return c >= startIso; });
  var any = inc.some(function (x) { return x; }), all = inc.every(function (x) { return x; });
  return { include: any, warn: any && !all ? 'AMBIGUOUS' : '', lwd: cands[0] };
}
/** Latest VALID row per KEY (EMP_ID|DATE) within period. Later ENTERED_AT wins; ties -> later array position. */
function pickLatestValid(dailyRows, period) {
  var best = {};
  (dailyRows || []).forEach(function (r, i) {
    if (String(r.STATUS || '').trim().toUpperCase() !== 'VALID') return;
    var date = toIsoDate(r.DATE);
    if (!date || date.slice(0, 7) !== period) return;
    var emp = String(r.EMP_ID || '').trim();
    var key = r.KEY ? String(r.KEY) : emp + '|' + date;
    var t = attEntryTime_(r.ENTERED_AT);
    var cur = best[key];
    if (!cur || t >= cur.t) best[key] = { t: t, i: i, row: r, emp: emp, date: date };
  });
  return best;
}
/** Given existing daily rows and new VALID rows, list existing VALID rows to mark SUPERSEDED. */
function findSuperseded(existingRows, newRows) {
  var keys = {};
  (newRows || []).forEach(function (r) {
    if (String(r.STATUS).toUpperCase() === 'VALID') keys[r.KEY || (r.EMP_ID + '|' + toIsoDate(r.DATE))] = true;
  });
  var out = [];
  (existingRows || []).forEach(function (r) {
    var key = r.KEY || (String(r.EMP_ID).trim() + '|' + toIsoDate(r.DATE));
    if (String(r.STATUS).toUpperCase() === 'VALID' && keys[key]) out.push(r);
  });
  return out;
}
/**
 * Aggregate daily rows into one monthly record per roster employee.
 * Days with no VALID record (on/after DOJ) are MISSING, never assumed present.
 * `holidays` and `weeklyOff` are accepted for interface symmetry but deliberately not used to fill gaps
 * (defaulting happens only in normalizeAttendanceResponse at entry time).
 */
function aggregateDaily(dailyRows, period, roster, holidays, weeklyOff) {
  parsePeriod(period);
  var latest = pickLatestValid(dailyRows, period);
  var dates = enumerateDates(period);
  return (roster || []).map(function (emp) {
    var id = String(emp.EMP_ID).trim();
    var doj = emp.DOJ ? parseDoj(emp.DOJ) : '';
    var c = {};
    DAILY_CODES.forEach(function (k) { c[k] = 0; });
    var missing = [], recorded = 0, invalid = [];
    dates.forEach(function (d) {
      if (doj && d < doj) return;
      var hit = latest[id + '|' + d];
      var code = hit ? String(hit.row.CODE || '').trim().toUpperCase() : '';
      if (!hit) { missing.push(d); return; }
      if (DAILY_CODES.indexOf(code) < 0) { missing.push(d); invalid.push(d); return; }
      c[code]++;
      recorded++;
    });
    return {
      EMP_ID: id, PAYROLL_CATEGORY: emp.PAYROLL_CATEGORY, PERIOD: period,
      counts: c,
      PRESENT_DAYS: c.P + c.OD + 0.5 * c.HD,
      PHYSICAL_PRESENT_DAYS: c.P + 0.5 * c.HD,
      WEEK_OFF: c.WO,
      PH: c.PH,
      EL_AVAILED: c.EL, CL_AVAILED: c.CL, SL_AVAILED: c.SL,
      PAID_LEAVE_OTHER: c.COFF,
      ABSENT_LWP_DAYS: c.A + c.LWP + 0.5 * c.HD,
      recordedDays: recorded, missingDates: missing, invalidCodeDates: invalid
    };
  });
}
/** True when the category's CALC_METHOD is PERMANENT_WORKER (no week-off component, worked <= working days ...). */
function att_isWorker_(population) { return (categoryMethod(population) || population) === POP.PERMANENT_WORKER; }
/** WORKED_DAYS. Workers exclude WEEK_OFF (matches Aug worker template); everyone else includes it. */
function computeWorkedDays(record, population) {
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  var n = function (k) { return attNum_(record[k]); };
  var sum = n('PRESENT_DAYS') + n('EL_AVAILED') + n('CL_AVAILED') + n('SL_AVAILED') + n('PH') + n('PAID_LEAVE_OTHER');
  if (!att_isWorker_(population)) sum += n('WEEK_OFF');
  return sum;
}
function generatedValuesFromRecord(record) {
  var o = {};
  ATT_NUM_FIELDS.forEach(function (k) { o[k] = record[k]; });
  return o;
}
function attValuesEqual_(a, b) {
  return Math.abs(attNum_(a) - attNum_(b)) < 1e-9;
}
/**
 * Merge freshly generated values into an existing INPUT_ATTENDANCE row.
 * existing: row object or null. generated: {ATT_NUM_FIELDS...}.
 * Returns {action, values, HR_OVERRIDE, OVERRIDE_REASON, needsReason, GENERATED_VALUES_JSON}
 *  action: CREATE | REGENERATE | KEEP_APPROVED | UNCHANGED | OVERRIDE
 * Rules: APPROVED rows are never touched. A PENDING row whose numbers are all blank or still equal to the
 * previously generated snapshot is regenerated. Otherwise HR typed something: if it differs from the new
 * generated numbers the HR values are kept, HR_OVERRIDE=Y and OVERRIDE_REASON is required.
 */
function mergeGeneratedWithExisting(existing, generated) {
  var json = JSON.stringify(generated);
  if (!existing) {
    return { action: 'CREATE', values: generated, HR_OVERRIDE: 'N', OVERRIDE_REASON: '', needsReason: false,
      GENERATED_VALUES_JSON: json };
  }
  if (String(existing.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED') {
    return { action: 'KEEP_APPROVED', values: null, HR_OVERRIDE: existing.HR_OVERRIDE || 'N',
      OVERRIDE_REASON: existing.OVERRIDE_REASON || '', needsReason: false,
      GENERATED_VALUES_JSON: existing.GENERATED_VALUES_JSON || '' };
  }
  var prev = null;
  try { prev = existing.GENERATED_VALUES_JSON ? JSON.parse(existing.GENERATED_VALUES_JSON) : null; } catch (e) { prev = null; }
  var allBlank = ATT_NUM_FIELDS.every(function (k) { return existing[k] === '' || existing[k] == null; });
  var equalsNew = ATT_NUM_FIELDS.every(function (k) { return attValuesEqual_(existing[k], generated[k]); });
  var equalsPrev = !!prev && ATT_NUM_FIELDS.every(function (k) { return attValuesEqual_(existing[k], prev[k]); });
  var reason = String(existing.OVERRIDE_REASON || '').trim();
  if (allBlank || equalsPrev) {
    return { action: 'REGENERATE', values: generated, HR_OVERRIDE: 'N', OVERRIDE_REASON: '', needsReason: false,
      GENERATED_VALUES_JSON: json };
  }
  if (equalsNew) {
    return { action: 'UNCHANGED', values: generated, HR_OVERRIDE: 'N', OVERRIDE_REASON: '', needsReason: false,
      GENERATED_VALUES_JSON: json };
  }
  var kept = {};
  ATT_NUM_FIELDS.forEach(function (k) { kept[k] = existing[k]; });
  return { action: 'OVERRIDE', values: kept, HR_OVERRIDE: 'Y', OVERRIDE_REASON: reason, needsReason: reason === '',
    GENERATED_VALUES_JSON: json };
}
/** Is there a paid holiday for the date at site? */
function isPaidHoliday_(holidays, date, site) {
  return (holidays || []).some(function (h) {
    var s = legacySite_(h.SITE || 'ALL');
    return toIsoDate(h.DATE) === date && (s === site || s === 'ALL') && String(h.PAID).trim().toUpperCase() === 'Y';
  });
}
function isUnpaidHoliday_(holidays, date, site) {
  return (holidays || []).some(function (h) {
    var s = legacySite_(h.SITE || 'ALL');
    return toIsoDate(h.DATE) === date && (s === site || s === 'ALL') && String(h.PAID).trim().toUpperCase() !== 'Y';
  });
}
/**
 * Turn one parsed form response into ATTENDANCE_DAILY rows.
 * response: {date:'YYYY-MM-DD', marks:{EMP_ID: CODE}, ack:boolean, timestamp, sourceRef}
 * Blank -> WO if weekday == weeklyOff, else PH if paid holiday, else P. Blank on an UNPAID holiday is
 * not defaulted (employee stays missing). Invalid code / unknown EMP_ID -> REJECTED row, employee not defaulted.
 * Response-level failure (bad date, ack missing) -> single REJECTED row with EMP_ID '*'.
 */
function normalizeAttendanceResponse(response, roster, holidays, site, weeklyOff) {
  var source = site === SITE_PUNE ? 'FORM_PUNE' : 'FORM_VFL';
  var entered = response.timestamp || '';
  var date = toIsoDate(response.date);
  function row(emp, code, status, reason) {
    return { PERIOD: date ? date.slice(0, 7) : '', DATE: date, SITE: site, EMP_ID: emp, CODE: code, SOURCE: source,
      SOURCE_REF: response.sourceRef || '', KEY: emp + '|' + date, STATUS: status, REJECT_REASON: reason || '',
      ENTERED_AT: entered };
  }
  if (!date) return [row('*', '', 'REJECTED', 'BAD_DATE')];
  if (!response.ack) return [row('*', '', 'REJECTED', 'ACK_NOT_CHECKED')];
  if (WEEKDAY_CODES.indexOf(weeklyOff) < 0) throw new Error('Invalid weekly off "' + weeklyOff + '"');
  var marks = response.marks || {};
  var inSite = {};
  var out = [];
  (roster || []).forEach(function (e) {
    if (e.SITE !== site) return;
    var id = String(e.EMP_ID).trim();
    inSite[id] = true;
    var doj = e.DOJ ? parseDoj(e.DOJ) : '';
    var raw = marks[id];
    var code = raw == null ? '' : String(raw).trim().toUpperCase();
    if (code) {
      if (DAILY_CODES.indexOf(code) < 0) out.push(row(id, code, 'REJECTED', 'INVALID_CODE'));
      else out.push(row(id, code, 'VALID'));
      return;
    }
    if (doj && date < doj) return; // not yet joined
    if (weekdayOf(date) === weeklyOff) out.push(row(id, 'WO', 'VALID'));
    else if (isPaidHoliday_(holidays, date, site)) out.push(row(id, 'PH', 'VALID'));
    else if (isUnpaidHoliday_(holidays, date, site)) return; // do not guess: stays missing
    else out.push(row(id, 'P', 'VALID'));
  });
  Object.keys(marks).forEach(function (id) {
    if (!inSite[id] && String(marks[id] || '').trim() !== '') out.push(row(id, String(marks[id]).toUpperCase(), 'REJECTED', 'UNKNOWN_EMP_ID'));
  });
  return out;
}
/** Fail-closed pre-approval check for one INPUT_ATTENDANCE row. Returns list of problems (empty = ok). */
function validateAttendanceRowForApproval(row) {
  var problems = [];
  ATT_NUM_FIELDS.forEach(function (k) {
    if (row[k] === '' || row[k] == null) { if (k === 'PRESENT_DAYS') problems.push('PRESENT_DAYS blank'); return; }
    var n = Number(row[k]);
    if (isNaN(n) || n < 0) problems.push(k + ' not a non-negative number');
  });
  if (String(row.HR_OVERRIDE || '').toUpperCase() === 'Y' && String(row.OVERRIDE_REASON || '').trim() === '') {
    problems.push('HR_OVERRIDE=Y needs OVERRIDE_REASON');
  }
  if (/^MISSING_DATES/.test(String(row.REMARKS || ''))) problems.push('daily attendance has missing dates');
  return problems;
}
/**
 * Employee-level problems of one INPUT_ATTENDANCE row (shared by the readiness check and the engine so both hold the
 * same employees): [{code, message}]. Codes: ATTENDANCE_NOT_APPROVED, ATTENDANCE_INVALID_VALUE (blank PRESENT_DAYS,
 * non-numeric or negative fields), ATTENDANCE_OVER_MONTH (worked days > days in the month), HR_OVERRIDE_WITHOUT_REASON.
 */
function attendanceRowProblems(row, population, period) {
  var out = [];
  if (!row) return out;
  if (String(row.APPROVAL_STATUS == null ? '' : row.APPROVAL_STATUS).trim().toUpperCase() !== 'APPROVED') {
    out.push({ code: 'ATTENDANCE_NOT_APPROVED', message: 'Attendance row is not APPROVED' });
  }
  var bad = [];
  ATT_NUM_FIELDS.forEach(function (k) {
    if (k === 'PRESENT_DAYS' && (row[k] === '' || row[k] == null)) { bad.push(k + ' blank'); return; }
    var n = attNum_(row[k]);
    if (isNaN(n) || n < 0) bad.push(k);
  });
  if (bad.length) {
    out.push({ code: 'ATTENDANCE_INVALID_VALUE', message: 'Blank / non-numeric / negative day fields: ' + bad.join(', ') });
  } else {
    var w = computeWorkedDays(row, population), dim = daysInMonth(period);
    if (w > dim + 1e-9) {
      out.push({ code: 'ATTENDANCE_OVER_MONTH', message: 'Worked days ' + w + ' exceed days in month ' + dim });
    }
  }
  if (String(row.HR_OVERRIDE || '').trim().toUpperCase() === 'Y' && String(row.OVERRIDE_REASON || '').trim() === '') {
    out.push({ code: 'HR_OVERRIDE_WITHOUT_REASON', message: 'HR_OVERRIDE=Y needs OVERRIDE_REASON' });
  }
  return out;
}
/** True when the INPUT_ATTENDANCE row comes from the monthly register (the pay source, DESIGN section 2). */
function isRegisterRow_(row) {
  return !!row && String(row.SOURCE_REF == null ? '' : row.SOURCE_REF).trim().toUpperCase() === 'REGISTER';
}
// ================================================================ sheet-touching entry points
function periodPopulationsOpen_(period) {
  var st = getPeriodStatusMap(period);
  var open = [], locked = [];
  populationList().forEach(function (p) { (st[p] === PERIOD_STATUS.LOCKED ? locked : open).push(p); });
  var scope = lockScope_(period);
  // isLocked(pop, empId): the population is LOCKED and the employee is not a held-and-unlocked one (see lockScope_)
  return { open: open, locked: locked, status: st, scope: scope, isLocked: scope.isLocked };
}
/**
 * Active roster from EMPLOYEE_MASTER (STATUS_AS_SOURCE = Active). Duplicate EMP_IDs kept once and reported.
 * With a period, employees whose DOJ is after the period end are left out (roster.joinersExcluded); an ambiguous or
 * unparseable DOJ keeps the employee in with DOJ_WARN set (roster.dojWarnings).
 */
function buildRoster(period, opts) {
  var rows = readObjects(TABS.EMPLOYEE_MASTER), seen = {}, roster = [], duplicates = [], excluded = [], warnings = [];
  var end = period ? periodEnd(period) : '';
  // without a period, opts.asOf (ISO date, e.g. today or the date of a daily response) keeps leavers whose last working day
  // is on / after it (still working their notice); without either, only Active employees are listed
  var start = period ? periodStart(period) : String((opts && opts.asOf) || '');
  rows.forEach(function (r) {
    var active = String(r.STATUS_AS_SOURCE || '').trim().toLowerCase() === 'active';
    var pop = String(r.PAYROLL_CATEGORY || '').trim();
    var id = String(r.EMP_ID || '').trim();
    if (!id || !isKnownPopulation(pop)) return;
    var lv = { include: false, warn: '', lwd: '' };
    if (!active) {
      // leaver: a non-Active employee whose last working day is on/after the period start stays on the roster
      if (!start) return;
      lv = leaverRosterDecision(masterLastWorkingDay_(r), start);
      if (!lv.include) return;
    }
    var dec = end ? dojRosterDecision(r.DOJ_AS_SOURCE, end) : { include: true, warn: '' };
    if (!dec.include) { if (excluded.indexOf(id) < 0) excluded.push(id); return; }
    if (seen[id]) { duplicates.push(id); return; }
    seen[id] = true;
    if (dec.warn) warnings.push(id);
    var entry = { EMP_ID: id, PAYROLL_CATEGORY: pop, SITE: siteForPopulation(pop), NAME: String(r.EMPLOYEE_NAME || ''),
      DEPARTMENT: String(r.DEPARTMENT || '').trim(), DOJ: parseDoj(r.DOJ_AS_SOURCE), DOJ_WARN: dec.warn };
    if (!active) { entry.LEAVER = true; entry.LWD = lv.lwd; entry.LWD_WARN = lv.warn; }
    roster.push(entry);
  });
  roster.duplicates = duplicates;
  roster.joinersExcluded = excluded;
  roster.dojWarnings = warnings;
  return roster;
}
function workingDaysFor_(period) {
  var map = {};
  readObjects(TABS.PAYROLL_PERIOD_CATEGORY).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) === period) map[String(r.PAYROLL_CATEGORY).trim()] = r.WORKING_DAYS;
  });
  return map;
}
function existingAttendanceByEmp_(period) {
  var map = {}, dup = [];
  readObjects(TABS.INPUT_ATTENDANCE).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    var id = String(r.EMP_ID).trim();
    if (map[id]) dup.push(id); else map[id] = r;
  });
  map.__dups = dup;
  return map;
}
/**
 * Keeps INPUT_ATTENDANCE.WORKING_DAYS equal to PAYROLL_PERIOD_CATEGORY.WORKING_DAYS (the value the engine really uses)
 * for the period's PENDING rows. APPROVED rows and LOCKED populations are never touched; a blank category value is
 * not copied. Returns the number of rows updated.
 */
function refreshAttendanceWorkingDays_(period) {
  var pp = periodPopulationsOpen_(period), wd = workingDaysFor_(period), updates = [];
  readObjects(TABS.INPUT_ATTENDANCE).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    if (String(r.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED') return;
    var cat = String(r.PAYROLL_CATEGORY || '').trim();
    if (pp.isLocked(cat, r.EMP_ID)) return;
    var want = wd[cat];
    if (want === undefined || want === null || want === '') return;
    var have = r.WORKING_DAYS;
    if (have !== '' && have != null && Number(have) === Number(want)) return;
    updates.push({ row: r._row, values: { WORKING_DAYS: want } });
  });
  updateRows(TABS.INPUT_ATTENDANCE, updates);
  return updates.length;
}
/** Sept-style: pre-fill one PENDING row per active employee for HR to type counts into. Existing rows untouched. */
function prepareMonthlyAttendance(period) {
  guardPeriod_(period);
  var pp = periodPopulationsOpen_(period);
  var roster = withoutAutoAttendance_(buildRoster(period), autoFullAttendanceIdSet_()), wd = workingDaysFor_(period), existing = existingAttendanceByEmp_(period);
  var rows = [], skipped = 0;
  roster.forEach(function (e) {
    if (pp.isLocked(e.PAYROLL_CATEGORY, e.EMP_ID)) { skipped++; return; }
    if (existing[e.EMP_ID]) return;
    rows.push({ PAYROLL_MONTH: period, EMP_ID: e.EMP_ID, PAYROLL_CATEGORY: e.PAYROLL_CATEGORY,
      WORKING_DAYS: wd[e.PAYROLL_CATEGORY] === undefined ? '' : wd[e.PAYROLL_CATEGORY],
      APPROVAL_STATUS: 'PENDING', SOURCE_REF: 'HR_MONTHLY_ENTRY', ENTERED_AT: nowIso_(), HR_OVERRIDE: 'N',
      ROW_KEY: period + '|' + e.EMP_ID });
  });
  appendObjects(TABS.INPUT_ATTENDANCE, rows);
  var refreshed = refreshAttendanceWorkingDays_(period);
  var res = { period: period, rowsAdded: rows.length, workingDaysRefreshed: refreshed, skippedLocked: skipped,
    lockedPopulations: pp.locked, duplicateMasterIds: roster.duplicates, joinersExcluded: roster.joinersExcluded,
    dojWarnings: roster.dojWarnings };
  audit('ATT_PREPARE', period, '', res);
  return res;
}
/** Oct-onward: aggregate ATTENDANCE_DAILY into INPUT_ATTENDANCE. APPROVED rows never touched. */
function generateMonthlyAttendance(period) {
  guardPeriod_(period);
  if (!dailyFormsLiveForPeriod_(period)) throw new Error('Daily forms went live ' + toIsoDate(getControl('DAILY_REMINDER_FROM', '')).slice(0, 7) +
    '; ' + period + ' is not generated from daily data - use prepareMonthlyAttendance / the monthly register');
  var pp = periodPopulationsOpen_(period);
  var daily = readObjects(TABS.ATTENDANCE_DAILY).filter(function (r) {
    return toIsoDate(r.DATE).slice(0, 7) === period;
  });
  if (!daily.length) throw new Error('No ATTENDANCE_DAILY rows for ' + period + ' - use prepareMonthlyAttendance for monthly entry');
  var roster = withoutAutoAttendance_(buildRoster(period), autoFullAttendanceIdSet_()).filter(function (e) { return !pp.isLocked(e.PAYROLL_CATEGORY, e.EMP_ID); });
  var holidays = readObjects(TABS.HOLIDAY_CALENDAR);
  var records = aggregateDaily(daily, period, roster, holidays, getWeeklyOff(SITE_VFL));
  var wd = workingDaysFor_(period), existing = existingAttendanceByEmp_(period);
  var creates = [], updates = [], counts = { CREATE: 0, REGENERATE: 0, UNCHANGED: 0, OVERRIDE: 0, KEEP_APPROVED: 0 };
  var registerKept = [];
  var needsReason = [], withMissing = [];
  records.forEach(function (rec) {
    var pop = rec.PAYROLL_CATEGORY;
    var gen = generatedValuesFromRecord(rec);
    var ex = existing[rec.EMP_ID] || null;
    // the monthly register is the pay source: its rows are compared with the daily data (ATTENDANCE_COMPARISON), never regenerated
    if (ex && isRegisterRow_(ex)) { registerKept.push(rec.EMP_ID); return; }
    var m = mergeGeneratedWithExisting(ex, gen);
    counts[m.action]++;
    if (m.action === 'KEEP_APPROVED') return;
    if (m.needsReason) needsReason.push(rec.EMP_ID);
    var remarks = rec.missingDates.length ? 'MISSING_DATES: ' + rec.missingDates.join(',') : '';
    if (rec.missingDates.length) withMissing.push(rec.EMP_ID);
    var vals = {};
    ATT_NUM_FIELDS.forEach(function (k) { vals[k] = m.values[k]; });
    vals.WORKED_DAYS = computeWorkedDays(vals, pop);
    vals.PAYABLE_DAYS = vals.WORKED_DAYS;
    vals.HR_OVERRIDE = m.HR_OVERRIDE;
    vals.GENERATED_VALUES_JSON = m.GENERATED_VALUES_JSON;
    if (!ex) {
      vals.PAYROLL_MONTH = period; vals.EMP_ID = rec.EMP_ID; vals.PAYROLL_CATEGORY = pop;
      vals.WORKING_DAYS = wd[pop] === undefined ? '' : wd[pop];
      vals.APPROVAL_STATUS = 'PENDING'; vals.SOURCE_REF = 'DAILY_GENERATED'; vals.ENTERED_AT = nowIso_();
      vals.OVERRIDE_REASON = ''; vals.ROW_KEY = period + '|' + rec.EMP_ID; vals.REMARKS = remarks;
      creates.push(vals);
    } else {
      if (m.action !== 'OVERRIDE') vals.OVERRIDE_REASON = '';
      var oldRem = String(ex.REMARKS || '');
      if (oldRem === '' || /^MISSING_DATES/.test(oldRem)) vals.REMARKS = remarks;
      if (m.action === 'REGENERATE') vals.SOURCE_REF = 'DAILY_GENERATED';
      updates.push({ row: ex._row, values: vals });
    }
  });
  updateRows(TABS.INPUT_ATTENDANCE, updates);
  appendObjects(TABS.INPUT_ATTENDANCE, creates);
  var refreshed = refreshAttendanceWorkingDays_(period);
  var res = { period: period, counts: counts, employeesWithMissingDates: withMissing, overridesNeedingReason: needsReason,
    workingDaysRefreshed: refreshed, skippedLockedPopulations: pp.locked, registerRowsKept: registerKept.length };
  audit('ATT_GENERATE', period, '', res);
  return res;
}
/** Bulk-approve PENDING rows of one population. Records the active user; refuses if identity unknown. */
function approveAttendance(period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  // a LOCKED population refuses attendance approval, except for employees that were held in the locked run and are not
  // locked yet (they are approved so that a supplementary run can pay them)
  var scope = lockScope_(period), lockedPop = !!scope.pops[population];
  if (lockedPop && !Object.keys(scope.open).length) assertNotLocked(period, population);
  var user = '';
  try { user = Session.getActiveUser().getEmail(); } catch (e) { user = ''; }
  if (!user) throw new Error('Cannot determine active user email - approval refused');
  var approved = [], blocked = [], updates = [];
  // an employee with an open daily-vs-register dispute stays PENDING until the owner approved HR's decision AND the
  // decided days are in the attendance row (same rule the engine uses for the hold)
  var openDispute = {};
  if (typeof cmp_storedRows_ === 'function' && getSheet(TABS.ATTENDANCE_COMPARISON)) {
    var attBy = {};
    readObjects(TABS.INPUT_ATTENDANCE).forEach(function (a) {
      var id = String(a.EMP_ID).trim();
      if (normalizePeriod(a.PAYROLL_MONTH) === period && !(id in attBy)) attBy[id] = a;
    });
    attendanceDisputeStages(cmp_storedRows_(period), attBy, getOwnerApproverEmail(), period).forEach(function (d) {
      openDispute[String(d.EMP_ID).trim()] = true;
    });
  }
  readObjects(TABS.INPUT_ATTENDANCE).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period || String(r.PAYROLL_CATEGORY).trim() !== population) return;
    if (scope.isLocked(population, r.EMP_ID)) return;
    if (String(r.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED') return;
    var problems = validateAttendanceRowForApproval(r);
    if (openDispute[String(r.EMP_ID).trim()]) problems.push('attendance dispute open (daily vs register): see ATTENDANCE_COMPARISON');
    if (problems.length) { blocked.push({ EMP_ID: r.EMP_ID, problems: problems }); return; }
    updates.push({ row: r._row, values: { APPROVAL_STATUS: 'APPROVED', APPROVED_BY: user } });
    approved.push(r.EMP_ID);
  });
  updateRows(TABS.INPUT_ATTENDANCE, updates);
  var res = { period: period, population: population, approvedBy: user, approved: approved.length, blocked: blocked };
  audit('ATT_APPROVE', period, population, res);
  return res;
}
/**
 * Pure: one row of an attendance form-response tab (ATT_FORM_VFL_RAW) -> the parsed response {date, marks, ack,
 * timestamp, sourceRef} that normalizeAttendanceResponse expects. Column headers of a linked response sheet are
 * the question titles: "Timestamp", "Date", "Attendance – <Dept> [EMP_ID – Name]" (one per grid row, the cell
 * holds the chosen code) and the acknowledgement checkbox title.
 *
 * The live VFL form has accumulated several near-duplicate blocks of the same grid questions from repeated form
 * edits (Google Forms appends a newly re-added item to the end and leaves the stale old one in place). For every
 * repeated header (grid row label, Timestamp, Date, the ack checkbox) only the LAST (rightmost) column is read;
 * earlier occurrences are ignored outright, even when they hold a non-blank leftover value, so a stale "Absent"
 * typed into an old abandoned column can never survive over a genuine blank (= present) in the column the
 * supervisor is actually answering in today.
 */
function parseAttendanceRawRow(headers, values, sheetName, rowNum) {
  var out = { date: '', marks: {}, ack: false, timestamp: '', sourceRef: sheetName + '!' + rowNum };
  var tsCol = -1, dateCol = -1, ackCol = -1, gridCol = {};
  (headers || []).forEach(function (h, i) {
    var title = String(h == null ? '' : h).trim();
    if (/^timestamp$/i.test(title)) tsCol = i;
    else if (/^date$/i.test(title)) dateCol = i;
    else if (title.indexOf(ATT_GRID_TITLE_PREFIX) === 0) {
      var m = /\[(.+)\]\s*$/.exec(title);
      var lbl = m ? parseRowLabel(m[1]) : null;
      if (lbl) gridCol[lbl.empId] = i; // last (rightmost) matching column for this employee wins
    } else if (title === ATT_ACK_TEXT) ackCol = i;
  });
  if (tsCol >= 0) {
    var tv = values[tsCol];
    out.timestamp = Object.prototype.toString.call(tv) === '[object Date]'
      ? Utilities.formatDate(tv, HROS_TZ, "yyyy-MM-dd'T'HH:mm:ss") : String(tv == null ? '' : tv);
  }
  if (dateCol >= 0) out.date = feeds_parseDate_(values[dateCol]);
  if (ackCol >= 0) out.ack = String(values[ackCol] == null ? '' : values[ackCol]).trim() !== '';
  Object.keys(gridCol).forEach(function (empId) {
    var code = String(values[gridCol[empId]] == null ? '' : values[gridCol[empId]]).trim();
    if (code) out.marks[empId] = code.toUpperCase();
  });
  return out;
}
/** Normalise one parsed response and write it (rejects < MIN_PERIOD and LOCKED populations). */
function ingestAttendanceResponse_(parsed, site) {
  var date = toIsoDate(parsed.date);
  if (!date) throw new Error('Response has no valid date');
  var period = date.slice(0, 7);
  guardPeriod_(period);
  var roster = buildRoster(undefined, { asOf: date });
  var holidays = readObjects(TABS.HOLIDAY_CALENDAR);
  var rows = normalizeAttendanceResponse(parsed, roster, holidays, site, getWeeklyOff(site));
  var scope = lockScope_(period);
  var popOf = {};
  roster.forEach(function (e) { popOf[e.EMP_ID] = e.PAYROLL_CATEGORY; });
  rows = rows.map(function (r) {
    if (r.STATUS === 'VALID' && scope.isLocked(popOf[r.EMP_ID], r.EMP_ID)) {
      r.STATUS = 'REJECTED'; r.REJECT_REASON = 'PERIOD_LOCKED';
    }
    return r;
  });
  var existing = readObjects(TABS.ATTENDANCE_DAILY).filter(function (r) { return toIsoDate(r.DATE) === date; });
  var sup = findSuperseded(existing, rows);
  updateRows(TABS.ATTENDANCE_DAILY, sup.map(function (r) { return { row: r._row, values: { STATUS: 'SUPERSEDED' } }; }));
  appendObjects(TABS.ATTENDANCE_DAILY, rows);
  return { valid: rows.filter(function (r) { return r.STATUS === 'VALID'; }).length,
    rejected: rows.filter(function (r) { return r.STATUS !== 'VALID'; }).length, superseded: sup.length };
}
// ================================================================ Pune daily form (one employee per response)
/**
 * Pure: minutes-since-midnight of a time-of-day value (a Sheets Date cell carrying only a time, or text like
 * "8:00:00 AM" / "20:00"). null when unparseable.
 */
function puneTimeMinutes_(v) {
  if (v == null || v === '') return null;
  if (Object.prototype.toString.call(v) === '[object Date]') {
    if (isNaN(v.getTime())) return null;
    return v.getHours() * 60 + v.getMinutes() + v.getSeconds() / 60;
  }
  var m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/.exec(String(v).trim());
  if (!m) return null;
  var h = +m[1], mi = +m[2], se = m[3] ? +m[3] : 0, ap = m[4] ? m[4].toUpperCase() : '';
  if (mi > 59 || se > 59) return null;
  if (ap) { if (h < 1 || h > 12) return null; if (ap === 'AM') { if (h === 12) h = 0; } else if (h !== 12) h += 12; }
  else if (h > 23) return null;
  return h * 60 + mi + se / 60;
}
/** Pure: readable "HH:mm" label for an informational OT_START/OT_END cell, or '' when blank/unparseable. */
function puneOtTimeLabel_(v) {
  if (v == null || v === '') return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, HROS_TZ, 'HH:mm');
  }
  return String(v).trim();
}
/**
 * Pure: OT hours between two time-of-day values, wrapping past midnight (the shift day runs 07:00 -> 07:00 the
 * next calendar day, so an OT End earlier than OT Start is an overnight span, not an error). '' when either side
 * is missing or unparseable.
 */
function puneOtHoursInfo_(startVal, endVal) {
  var s = puneTimeMinutes_(startVal), e = puneTimeMinutes_(endVal);
  if (s == null || e == null) return '';
  var diff = e - s;
  if (diff <= 0) diff += 24 * 60;
  return Math.round((diff / 60) * 100) / 100;
}
/**
 * Pure: one response row of the redesigned Pune daily form (ATT_FORM_PUNE_RAW, one employee per response) ->
 * {date, empId, code, ack, otStart, otEnd, timestamp, sourceRef}. Header text is matched tolerantly (trimmed,
 * case/space-insensitive, the feeds_* convention of 20_Feeds.gs - see feeds_headerIndex_) because the live form's
 * headers carry stray leading/trailing spaces (e.g. "  Employee  "). Column headers: Timestamp, Date,
 * Department / Section, Employee ("EMP_ID – Name", the same label format as the VFL grid), Attendance Status,
 * Check-in Time, Check-Out Time, the acknowledgement checkbox, OT Start Time, OT End Time.
 */
function parsePuneAttendanceRawRow(headers, values, sheetName, rowNum) {
  var idx = feeds_headerIndex_(headers || []);
  function cell(names) { var i = feeds_col_(idx, names); return i >= 0 ? values[i] : ''; }
  var tsCell = cell(['timestamp']);
  var timestamp = feeds_isDate_(tsCell) ? Utilities.formatDate(tsCell, HROS_TZ, "yyyy-MM-dd'T'HH:mm:ss") : feeds_str_(tsCell);
  var lbl = parseRowLabel(cell(['employee']));
  var ackIdx = -1;
  (headers || []).forEach(function (h, i) { if (feeds_norm_(h) === feeds_norm_(ATT_ACK_TEXT)) ackIdx = i; });
  return {
    date: feeds_parseDate_(cell(['date'])),
    empId: lbl ? lbl.empId : '',
    code: feeds_str_(cell(['attendancestatus', 'attendance'])).toUpperCase(),
    ack: ackIdx >= 0 ? feeds_str_(values[ackIdx]) !== '' : false,
    otStart: cell(['otstarttime', 'otstart']),
    otEnd: cell(['otendtime', 'otend']),
    timestamp: timestamp,
    sourceRef: sheetName + '!' + rowNum
  };
}
/**
 * Pure: one parsed Pune response -> exactly one ATTENDANCE_DAILY row (REJECTED or VALID) for its EMP_ID + date.
 * One response is one employee's attendance for the shift-day in the Date column, so (unlike the VFL grid) the
 * rest of the roster is never defaulted here. Blank Attendance Status defaults to Present, same as the VFL grid's
 * "leave blank = present" rule; any other code not in DAILY_CODES is an EXCEPTION (REJECTED/INVALID_CODE) needing
 * review rather than a silent guess. OT Start/End (if both given) are stored as informational columns only - see
 * HROS_ATTENDANCE_DAILY_HEADERS.
 */
function normalizePuneAttendanceResponse(parsed, roster) {
  var date = toIsoDate(parsed.date);
  var entered = parsed.timestamp || '';
  var otExtra = { OT_START: puneOtTimeLabel_(parsed.otStart), OT_END: puneOtTimeLabel_(parsed.otEnd),
    OT_HOURS_INFO: puneOtHoursInfo_(parsed.otStart, parsed.otEnd) };
  function row(emp, code, status, reason, extra) {
    var o = { PERIOD: date ? date.slice(0, 7) : '', DATE: date, SITE: SITE_PUNE, EMP_ID: emp, CODE: code, SOURCE: 'FORM_PUNE',
      SOURCE_REF: parsed.sourceRef || '', KEY: emp + '|' + date, STATUS: status, REJECT_REASON: reason || '', ENTERED_AT: entered };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  if (!date) return [row('*', '', 'REJECTED', 'BAD_DATE')];
  if (!parsed.ack) return [row('*', '', 'REJECTED', 'ACK_NOT_CHECKED', otExtra)];
  var empId = String(parsed.empId || '').trim();
  if (!empId) return [row('*', '', 'REJECTED', 'MISSING_EMP_ID', otExtra)];
  var inRoster = (roster || []).some(function (e) { return e.SITE === SITE_PUNE && String(e.EMP_ID).trim() === empId; });
  if (!inRoster) return [row(empId, parsed.code, 'REJECTED', 'UNKNOWN_EMP_ID', otExtra)];
  var code = String(parsed.code || '').trim().toUpperCase();
  if (!code) code = 'P'; // blank Attendance Status = present, same convention as the VFL grid
  if (DAILY_CODES.indexOf(code) < 0) return [row(empId, code, 'REJECTED', 'INVALID_CODE', otExtra)];
  return [row(empId, code, 'VALID', '', otExtra)];
}
/** Normalise + write one Pune response (rejects < MIN_PERIOD and LOCKED populations). Same "latest write for the
 * same EMP_ID + date wins" convention as the VFL grid (findSuperseded keys on EMP_ID|DATE) and as canteen/efficiency
 * (20_Feeds.gs feeds_latestPerKey_): a supervisor's correcting resubmission supersedes the earlier VALID row. */
function ingestPuneAttendanceResponse_(parsed) {
  var date = toIsoDate(parsed.date);
  if (!date) throw new Error('Response has no valid date');
  var period = date.slice(0, 7);
  guardPeriod_(period);
  var roster = buildRoster(undefined, { asOf: date });
  var rows = normalizePuneAttendanceResponse(parsed, roster);
  var scope = lockScope_(period);
  var popOf = {};
  roster.forEach(function (e) { popOf[e.EMP_ID] = e.PAYROLL_CATEGORY; });
  rows = rows.map(function (r) {
    if (r.STATUS === 'VALID' && scope.isLocked(popOf[r.EMP_ID], r.EMP_ID)) {
      r.STATUS = 'REJECTED'; r.REJECT_REASON = 'PERIOD_LOCKED';
    }
    return r;
  });
  var existing = readObjects(TABS.ATTENDANCE_DAILY).filter(function (r) { return toIsoDate(r.DATE) === date; });
  var sup = findSuperseded(existing, rows);
  updateRows(TABS.ATTENDANCE_DAILY, sup.map(function (r) { return { row: r._row, values: { STATUS: 'SUPERSEDED' } }; }));
  appendObjects(TABS.ATTENDANCE_DAILY, rows);
  return { valid: rows.filter(function (r) { return r.STATUS === 'VALID'; }).length,
    rejected: rows.filter(function (r) { return r.STATUS !== 'VALID'; }).length, superseded: sup.length };
}
// ===== 11_AttendanceForms.gs =====
/**
 * 11_AttendanceForms.gs - daily attendance Google Forms (VFL Waluj plant, Pune office), roster refresh, trigger install.
 */
var ATT_ROW_SEPARATOR = ' – '; // "EMP_ID – Name" (en dash with spaces)
var ATT_GRID_TITLE_PREFIX = 'Attendance – ';
var ATT_ACK_TEXT = 'All employees left blank were present (or on weekly off / holiday as per calendar)';
var ATT_MAX_TRIGGERS = 5;
/**
 * One daily form per SITE. `populations` are the built-in defaults; the forms use attFormPopulations_(site), the ACTIVE
 * categories of that site in PAYROLL_CATEGORY_CONFIG (so a new category shows up in the form of its site).
 */
var ATT_FORM_DEFS = {
  VFL: { site: 'VFL', title: 'Daily Attendance – VFL Waluj', populations: ['STAFF', 'PERMANENT_WORKER', 'CONSULTANT'],
    idKey: 'ATT_FORM_VFL_ID', rawTab: 'ATT_FORM_VFL_RAW' },
  PUNE: { site: 'PUNE', title: 'Daily Attendance – Pune', populations: ['PUNE_STAFF'],
    idKey: 'ATT_FORM_PUNE_ID', rawTab: 'ATT_FORM_PUNE_RAW' }
};
function attFormPopulations_(def) { return populationsOfSite(def.site); }
/** Pure. */
function formRowLabel(empId, name) { return String(empId).trim() + ATT_ROW_SEPARATOR + String(name || '').trim(); }
/** Pure. Extracts EMP_ID before " – ". Returns null if the separator is absent. */
function parseRowLabel(label) {
  var s = String(label == null ? '' : label);
  var i = s.indexOf(ATT_ROW_SEPARATOR);
  if (i <= 0) return null;
  return { empId: s.slice(0, i).trim(), name: s.slice(i + ATT_ROW_SEPARATOR.length).trim() };
}
/** Pure. {DEPARTMENT: [rowLabel,...]} for the populations; duplicate EMP_IDs dropped; blank dept -> 'Unassigned'. */
function groupRosterByDepartment(roster, populations) {
  var groups = {}, seen = {};
  roster.forEach(function (e) {
    if (populations.indexOf(e.PAYROLL_CATEGORY) < 0 || seen[e.EMP_ID]) return;
    seen[e.EMP_ID] = true;
    var d = e.DEPARTMENT || 'Unassigned';
    (groups[d] = groups[d] || []).push(formRowLabel(e.EMP_ID, e.NAME));
  });
  Object.keys(groups).forEach(function (d) { groups[d].sort(); });
  return groups;
}
function addGridForDepartment_(form, dept, labels) {
  return form.addGridItem().setTitle(ATT_GRID_TITLE_PREFIX + dept).setRows(labels).setColumns(DAILY_CODES).setRequired(false);
}
function buildAttendanceForm_(def, roster) {
  var form = FormApp.create(def.title);
  form.setDescription('Mark only exceptions (absent, half day, leave, OD etc.). Leave everyone else blank.');
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.addDateItem().setTitle('Date').setRequired(true);
  var groups = groupRosterByDepartment(roster, attFormPopulations_(def));
  Object.keys(groups).sort().forEach(function (d) { addGridForDepartment_(form, d, groups[d]); });
  form.addCheckboxItem().setTitle(ATT_ACK_TEXT).setChoiceValues(['Confirmed']).setRequired(true);
  return form;
}
function sheetNames_(ss) { return ss.getSheets().map(function (s) { return s.getName(); }); }
/**
 * Pure. Purely informational scan of a raw response header row: which non-blank header text appears more than
 * once, how many times, and at which 1-based columns. Never modifies anything - a repeated form edit/refresh can
 * leave stale duplicate question columns behind (see parseAttendanceRawRow), and the owner/HR must clean those up
 * by hand in the Google Form itself. Sorted by first appearance.
 */
function attFormDuplicateHeaders(headerRow) {
  var cols = {}, order = [];
  (headerRow || []).forEach(function (h, i) {
    var title = String(h == null ? '' : h).trim();
    if (!title) return;
    if (!cols[title]) { cols[title] = []; order.push(title); }
    cols[title].push(i + 1);
  });
  return order.filter(function (t) { return cols[t].length > 1; })
    .map(function (t) { return { header: t, count: cols[t].length, columns: cols[t] }; });
}
/** Owner/HR only. Reads row 1 of the named raw tab and reports its duplicate headers; touches nothing else. */
function checkAttFormDuplicateColumns_(tabName) {
  emp_requireUser_();
  var name = String(tabName == null ? '' : tabName).trim();
  var sheet = getSheet(name);
  if (!sheet) throw new Error('No such tab "' + name + '"');
  var lc = sheet.getLastColumn();
  var headers = lc > 0 ? sheet.getRange(1, 1, 1, lc).getValues()[0] : [];
  return { tab: name, duplicates: attFormDuplicateHeaders(headers) };
}
/** Every form the create / refresh menu actions manage: the two daily forms and the two monthly days-present forms. */
function attAllFormJobs_() {
  var jobs = [];
  Object.keys(ATT_FORM_DEFS).forEach(function (k) { jobs.push({ key: k, def: ATT_FORM_DEFS[k], monthly: false }); });
  Object.keys(ATT_MONTHLY_FORM_DEFS).forEach(function (k) { jobs.push({ key: 'MONTHLY_' + k, def: ATT_MONTHLY_FORM_DEFS[k], monthly: true }); });
  return jobs;
}
function createAttendanceForms() {
  var ss = getSpreadsheet_();
  var roster = buildRoster(undefined, { asOf: nowIso_().slice(0, 10) });
  var res = { created: [], skipped: [], notes: [] };
  attAllFormJobs_().forEach(function (job) {
    var k = job.key, def = job.def;
    if (String(getControl(def.idKey, '')).trim()) { res.skipped.push(k + ' (form id already in PAYROLL_CONTROL)'); return; }
    var before = sheetNames_(ss);
    var form = job.monthly ? buildMonthlyAttendanceForm_(def, withoutAutoAttendance_(roster, autoFullAttendanceIdSet_())) : buildAttendanceForm_(def, roster);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    SpreadsheetApp.flush();
    var created = ss.getSheets().filter(function (s) { return before.indexOf(s.getName()) < 0; });
    var dest = created[0];
    if (!dest) { // fall back: tab linked to this form
      dest = ss.getSheets().filter(function (s) {
        try { return s.getFormUrl() === form.getEditUrl() || s.getFormUrl() === form.getPublishedUrl(); } catch (e) { return false; }
      })[0];
    }
    if (dest && !ss.getSheetByName(def.rawTab)) dest.setName(def.rawTab);
    else res.notes.push('Could not rename response tab for ' + k + '; rename manually to ' + def.rawTab);
    setControl(def.idKey, form.getId(), def.title + ' form id');
    res.created.push({ form: k, id: form.getId(), editUrl: form.getEditUrl(), liveUrl: form.getPublishedUrl() });
  });
  audit('ATT_FORMS_CREATE', '', '', res);
  return res;
}
/** Rebuild grid rows per department from the active master. Existing grids updated in place, new depts added
 * (before the checkbox), grids for departments with no active employees deleted. Never touches responses. */
function refreshAttendanceFormRosters() {
  var roster = buildRoster(undefined, { asOf: nowIso_().slice(0, 10) });
  var res = { updated: [], added: [], removed: [], skipped: [] };
  attAllFormJobs_().forEach(function (job) {
    var k = job.key, def = job.def;
    var id = String(getControl(def.idKey, '')).trim();
    if (!id) { res.skipped.push(k + ' (no form id)'); return; }
    var form = FormApp.openById(id);
    if (job.monthly) { refreshMonthlyForm_(k, def, form, withoutAutoAttendance_(roster, autoFullAttendanceIdSet_()), res); return; }
    var groups = groupRosterByDepartment(roster, attFormPopulations_(def));
    var seen = {};
    form.getItems(FormApp.ItemType.GRID).forEach(function (item) {
      var title = item.getTitle();
      if (title.indexOf(ATT_GRID_TITLE_PREFIX) !== 0) return;
      var dept = title.slice(ATT_GRID_TITLE_PREFIX.length);
      if (groups[dept]) { item.asGridItem().setRows(groups[dept]); seen[dept] = true; res.updated.push(k + ':' + dept); }
      else { form.deleteItem(item); res.removed.push(k + ':' + dept); }
    });
    Object.keys(groups).sort().forEach(function (d) {
      if (seen[d]) return;
      var item = addGridForDepartment_(form, d, groups[d]);
      var items = form.getItems();
      var ackIdx = -1;
      items.forEach(function (it, i) { if (it.getTitle() === ATT_ACK_TEXT) ackIdx = i; });
      if (ackIdx >= 0) form.moveItem(item.getIndex(), ackIdx);
      res.added.push(k + ':' + d);
    });
  });
  audit('ATT_FORMS_REFRESH', '', '', res);
  return res;
}
// ================================================================ one spreadsheet-level form-submit trigger
var HROS_SUBMIT_HANDLER = 'hrosOnFormSubmit';
/** Response tab -> handler key. Tabs not listed are ignored. The OT source tab is resolved dynamically (see routeFormSubmit). */
var HROS_FORM_ROUTES = {
  ATT_FORM_VFL_RAW: 'ATT_VFL',
  ATT_FORM_PUNE_RAW: 'ATT_PUNE',
  ATT_MONTHLY_VFL_RAW: 'ATT_MONTHLY_VFL',
  ATT_MONTHLY_PUNE_RAW: 'ATT_MONTHLY_PUNE',
  CANTEEN_FORM_RESPONSES: 'CANTEEN',
  EFFICIENCY_FORM_RESPONSES: 'EFFICIENCY',
  OT_FORM_RESPONSES: 'OT'
};
/**
 * Pure. otTabName = the local OT source tab currently in use (e.g. a renamed response tab), or '' when none.
 * advTabName = the local Advance/Loan source tab currently in use (22_Advance.gs), or '' when none.
 */
function routeFormSubmit(sheetName, otTabName, advTabName) {
  var n = String(sheetName == null ? '' : sheetName).trim();
  if (Object.prototype.hasOwnProperty.call(HROS_FORM_ROUTES, n)) return HROS_FORM_ROUTES[n];
  if (n && otTabName && n === String(otTabName).trim()) return 'OT';
  if (n && advTabName && n === String(advTabName).trim()) return 'ADVANCE_LOAN';
  return null;
}
/**
 * The ONE installable onFormSubmit trigger (spreadsheet level, no form IDs needed). Routes by the name of the sheet
 * the response landed in: daily attendance (VFL / Pune raw tabs), the OT source tab (syncOtFromForm for the
 * period of the OT date), canteen, efficiency. Every other tab is ignored.
 */
function hrosOnFormSubmit(e) {
  var sheet = e && e.range && e.range.getSheet ? e.range.getSheet() : null;
  var name = sheet ? sheet.getName() : '';
  var route = routeFormSubmit(name, feeds_localOtTabName_(), advance_sourceTabName_());
  if (!route) return null;
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (route === 'ATT_VFL') {
      var rowNum = e.range.getRow(), lc = sheet.getLastColumn();
      var headers = sheet.getRange(1, 1, 1, lc).getValues()[0];
      var values = sheet.getRange(rowNum, 1, 1, lc).getValues()[0];
      var parsed = parseAttendanceRawRow(headers, values, name, rowNum);
      var out = ingestAttendanceResponse_(parsed, SITE_VFL);
      audit('ATT_FORM_SUBMIT', parsed.date || '', '', { site: SITE_VFL, source: parsed.sourceRef, valid: out.valid,
        rejected: out.rejected, superseded: out.superseded });
      return out;
    }
    if (route === 'ATT_PUNE') {
      // Kajal's redesign: one response = one employee's attendance for the shift-day (not a whole-site grid)
      var prowNum = e.range.getRow(), plc = sheet.getLastColumn();
      var pheaders = sheet.getRange(1, 1, 1, plc).getValues()[0];
      var pvalues = sheet.getRange(prowNum, 1, 1, plc).getValues()[0];
      var pparsed = parsePuneAttendanceRawRow(pheaders, pvalues, name, prowNum);
      var pout = ingestPuneAttendanceResponse_(pparsed);
      audit('ATT_FORM_SUBMIT', pparsed.date || '', '', { site: SITE_PUNE, source: pparsed.sourceRef, valid: pout.valid,
        rejected: pout.rejected, superseded: pout.superseded });
      return pout;
    }
    if (route === 'ATT_MONTHLY_VFL' || route === 'ATT_MONTHLY_PUNE') {
      var mrow = e.range.getRow(), mlc = sheet.getLastColumn();
      var mh = sheet.getRange(1, 1, 1, mlc).getValues()[0];
      var mv = sheet.getRange(mrow, 1, 1, mlc).getValues()[0];
      return processMonthlyAttendanceSubmit_(parseMonthlyAttendanceRow(mh, mv), e, name + '!' + mrow, route === 'ATT_MONTHLY_PUNE' ? SITE_PUNE : SITE_VFL);
    }
    if (route === 'OT') {
      var otPeriod = feeds_otPeriodOfRow_(sheet, e.range.getRow());
      if (!otPeriod) { audit('OT_SUBMIT_SKIPPED', '', '', 'OT date not found or outside the payroll periods'); return null; }
      return syncOtFromForm(otPeriod);
    }
    if (route === 'ADVANCE_LOAN') return syncAdvanceLoans();
    var period = feeds_periodFromNamedValues(e.namedValues);
    if (!period) { audit(route + '_SUBMIT_SKIPPED', '', '', 'Payroll Month not found in response'); return null; }
    if (route === 'CANTEEN') return syncCanteenFromForm(period);
    return syncEfficiencyFromForm(period);
  } catch (err) {
    try { audit(route + '_SUBMIT_ERROR', '', '', String(err && err.message ? err.message : err)); } catch (e2) { /* ignore */ }
    throw err;
  } finally {
    lock.releaseLock();
  }
}
/**
 * Pure: is the single trigger needed? existing = [{handler}]. Foreign triggers are only counted, never touched.
 * Throws if creating it would exceed maxTriggers.
 */
function planFormSubmitTrigger(existing, maxTriggers) {
  var max = maxTriggers || ATT_MAX_TRIGGERS;
  var present = (existing || []).filter(function (t) { return t.handler === HROS_SUBMIT_HANDLER; }).length;
  if (present) return { create: false, present: present, total: existing.length };
  if (existing.length + 1 > max) throw new Error('Trigger limit: ' + existing.length + ' existing + 1 new exceeds ' + max);
  return { create: true, present: 0, total: existing.length + 1 };
}
/** Idempotent. Creates the single spreadsheet onFormSubmit trigger if missing; never deletes or edits other triggers. */
function installTriggers() {
  var all = ScriptApp.getProjectTriggers().map(function (t) { return { handler: t.getHandlerFunction() }; });
  // the optional alert triggers (62_Reminders.gs) are checked against the platform limit of 20, not this cap of 5
  var alertNames = typeof REMINDER_HANDLERS === 'undefined' ? [] : Object.keys(REMINDER_HANDLERS);
  var existing = all.filter(function (t) { return alertNames.indexOf(t.handler) < 0; });
  var plan = planFormSubmitTrigger(existing, ATT_MAX_TRIGGERS);
  if (plan.create) {
    ScriptApp.newTrigger(HROS_SUBMIT_HANDLER).forSpreadsheet(getSpreadsheet_()).onFormSubmit().create();
  }
  var res = { created: plan.create ? 1 : 0, alreadyPresent: plan.present, totalTriggers: all.length + (plan.create ? 1 : 0),
    note: plan.present > 1 ? 'more than one ' + HROS_SUBMIT_HANDLER + ' trigger exists - ask the owner to remove the extra ones' : '' };
  audit('TRIGGERS_INSTALL', '', '', res);
  return res;
}
// ================================================================ monthly days-present forms (feed registerApply_)
var ATT_MONTHLY_FORM_DEFS = {
  VFL: { site: 'VFL', title: 'Monthly Attendance – VFL Waluj', idKey: 'ATT_MONTHLY_VFL_ID', rawTab: 'ATT_MONTHLY_VFL_RAW' },
  PUNE: { site: 'PUNE', title: 'Monthly Attendance – Pune', idKey: 'ATT_MONTHLY_PUNE_ID', rawTab: 'ATT_MONTHLY_PUNE_RAW' }
};
var ATT_MONTHLY_DESCRIPTION = 'Enter DAYS PRESENT for the month per employee (0 to days in month, halves like 25.5 allowed). ' +
  'Leave, weekly offs and holidays are added automatically. Leave a box blank if not ready; you can submit again later - only filled boxes are saved.';
var ATT_MONTHLY_PERIOD_TITLE = 'Payroll month';
var ATT_MONTHLY_MODE_PREFIX = 'Days present for ';
var ATT_MONTHLY_MODE_SUFFIX = ' counted';
var ATT_MONTHLY_EXCL = 'Excluding weekly offs';
var ATT_MONTHLY_INCL = 'Including weekly offs';
var ATT_MONTHLY_SECTION_PREFIX = 'Department – ';
var ATT_MONTHLY_REMARKS_TITLE = 'Remarks';
function monthlyPopulations_(def) { return populationsOfSite(def.site); }
function monthlyModeTitle_(pop) {
  var e = categoryEntry(pop);
  return ATT_MONTHLY_MODE_PREFIX + (e ? e.displayName : pop) + ATT_MONTHLY_MODE_SUFFIX;
}
/** Periods HR can still enter: >= the minimum period with at least one population not LOCKED (latest first). Fallback: this and last month. */
function monthlyOpenPeriods_() {
  var min = getMinPeriod(), open = {};
  try {
    if (getSheet(TABS.PAYROLL_PERIOD_CATEGORY)) {
      readObjects(TABS.PAYROLL_PERIOD_CATEGORY).forEach(function (r) {
        var p = normalizePeriod(r.PAYROLL_MONTH);
        if (!p || p < min) return;
        if (String(r.STATUS == null ? '' : r.STATUS).trim().toUpperCase() !== PERIOD_STATUS.LOCKED) open[p] = true;
      });
    }
  } catch (err) { open = {}; }
  var list = Object.keys(open);
  if (!list.length) {
    var now = new Date(), cur = normalizePeriod(new Date(now.getFullYear(), now.getMonth(), 1));
    var prev = normalizePeriod(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    list = [cur, prev].filter(function (p) { return p && p >= min; });
    if (!list.length) list = [min];
  }
  return list.sort().reverse();
}
function attMonthlyTextItem_(form, label) {
  var v = FormApp.createTextValidation().requireNumberBetween(0, 31).setHelpText('0 to 31, halves allowed').build();
  return form.addTextItem().setTitle(label).setRequired(false).setValidation(v);
}
function attMonthlySection_(form, dept, labels) {
  form.addPageBreakItem().setTitle(ATT_MONTHLY_SECTION_PREFIX + dept);
  labels.forEach(function (l) { attMonthlyTextItem_(form, l); });
}
function attMonthlyModeItem_(form, pop) {
  return form.addMultipleChoiceItem().setTitle(monthlyModeTitle_(pop)).setChoiceValues([ATT_MONTHLY_EXCL, ATT_MONTHLY_INCL]).setRequired(true);
}
function buildMonthlyAttendanceForm_(def, roster) {
  var form = FormApp.create(def.title);
  // VERIFIED = signed-in Google account; a typed-in email would let anyone pose as HR.
  if (typeof form.setEmailCollectionType === 'function' && typeof FormApp.EmailCollectionType !== 'undefined') {
    form.setEmailCollectionType(FormApp.EmailCollectionType.VERIFIED);
  } else {
    form.setCollectEmail(true);
  }
  form.setDescription(ATT_MONTHLY_DESCRIPTION);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.addListItem().setTitle(ATT_MONTHLY_PERIOD_TITLE).setChoiceValues(monthlyOpenPeriods_()).setRequired(true);
  var pops = monthlyPopulations_(def);
  pops.forEach(function (pop) { attMonthlyModeItem_(form, pop); });
  var groups = groupRosterByDepartment(roster, pops);
  Object.keys(groups).sort().forEach(function (d) { attMonthlySection_(form, d, groups[d]); });
  form.addParagraphTextItem().setTitle(ATT_MONTHLY_REMARKS_TITLE).setRequired(false);
  return form;
}
/** Reads the layout of a monthly form: section page breaks, employee items, the Remarks item. */
function attMonthlyLayout_(form) {
  var items = form.getItems(), L = { sections: {}, emps: [], remarksIdx: items.length, firstBreak: items.length, modeTitles: {}, count: items.length };
  var cur = null;
  items.forEach(function (it, i) {
    var t = it.getType(), title = it.getTitle();
    if (t === FormApp.ItemType.PAGE_BREAK) {
      if (L.firstBreak === items.length) L.firstBreak = i;
      if (title.indexOf(ATT_MONTHLY_SECTION_PREFIX) === 0) {
        cur = title.slice(ATT_MONTHLY_SECTION_PREFIX.length);
        L.sections[cur] = { breakItem: it, breakIdx: i, endIdx: items.length, count: 0 };
      }
    } else if (t === FormApp.ItemType.PARAGRAPH_TEXT && title === ATT_MONTHLY_REMARKS_TITLE) {
      L.remarksIdx = i;
    } else if (t === FormApp.ItemType.TEXT) {
      var pr = parseRowLabel(title);
      if (pr) { L.emps.push({ item: it, empId: pr.empId, dept: cur }); if (cur && L.sections[cur]) L.sections[cur].count++; }
    } else if (t === FormApp.ItemType.MULTIPLE_CHOICE) L.modeTitles[title] = true;
  });
  var names = Object.keys(L.sections).sort(function (a, b) { return L.sections[a].breakIdx - L.sections[b].breakIdx; });
  names.forEach(function (n, j) { L.sections[n].endIdx = j + 1 < names.length ? L.sections[names[j + 1]].breakIdx : L.remarksIdx; });
  return L;
}
/** Month choices rebuilt; new roster employees added to their department section (created if needed); employees no longer on the roster removed. */
function refreshMonthlyForm_(k, def, form, roster, res) {
  var pops = monthlyPopulations_(def), groups = groupRosterByDepartment(roster, pops);
  var want = {};
  Object.keys(groups).forEach(function (d) { groups[d].forEach(function (l) { want[parseRowLabel(l).empId] = d; }); });
  form.getItems(FormApp.ItemType.LIST).forEach(function (it) {
    if (it.getTitle() === ATT_MONTHLY_PERIOD_TITLE) it.asListItem().setChoiceValues(monthlyOpenPeriods_());
  });
  var L = attMonthlyLayout_(form);
  pops.forEach(function (pop) {
    if (L.modeTitles[monthlyModeTitle_(pop)]) return;
    var it = attMonthlyModeItem_(form, pop);
    if (L.firstBreak < form.getItems().length - 1) form.moveItem(it.getIndex(), L.firstBreak);
    L = attMonthlyLayout_(form);
  });
  var have = {};
  L.emps.forEach(function (x) {
    if (want[x.empId] === undefined) { form.deleteItem(x.item); res.removed.push(k + ':' + x.empId); } else have[x.empId] = true;
  });
  Object.keys(groups).sort().forEach(function (d) {
    groups[d].forEach(function (label) {
      var id = parseRowLabel(label).empId;
      if (have[id]) return;
      have[id] = true;
      var lay = attMonthlyLayout_(form);
      if (lay.sections[d]) {
        var item = attMonthlyTextItem_(form, label);
        if (lay.sections[d].endIdx < lay.count) form.moveItem(item.getIndex(), lay.sections[d].endIdx);
      } else {
        attMonthlySection_(form, d, [label]);
        var after = attMonthlyLayout_(form);
        if (after.remarksIdx < after.count - 1) {
          var rem = form.getItems()[after.remarksIdx];
          form.moveItem(rem.getIndex(), after.count - 1);
        }
      }
      res.added.push(k + ':' + id);
    });
  });
  // sections left without employees are dropped (their page break only)
  var fin = attMonthlyLayout_(form);
  Object.keys(fin.sections).forEach(function (d) { if (!fin.sections[d].count) form.deleteItem(fin.sections[d].breakItem); });
  res.updated.push(k);
}
/**
 * Pure. One row of a monthly response tab -> {email, period, includesWO:{POP:'Y'|'N'}, entries:[{empId, days}], remarks, errors:[]}.
 * Only non-blank number cells whose header parses as "EMP_ID – Name" become entries.
 */
function parseMonthlyAttendanceRow(headers, values) {
  var out = { email: '', period: '', includesWO: {}, entries: [], remarks: '', errors: [] };
  var cats = categoryList();
  var modeSeen = {}; // code -> 'Y' | 'N' | '' (blank); duplicate headers must not let a blank cell overwrite an answer
  (headers || []).forEach(function (h, i) {
    var title = String(h == null ? '' : h).trim(), v = values[i];
    var sv = v == null ? '' : (typeof v === 'string' ? v.trim() : v);
    var low = title.toLowerCase();
    if (low === 'email address' || low === 'email') { out.email = String(sv).trim(); return; }
    if (title === ATT_MONTHLY_PERIOD_TITLE) { out.period = normalizePeriod(sv); return; }
    if (title === ATT_MONTHLY_REMARKS_TITLE) { out.remarks = String(sv); return; }
    if (title.indexOf(ATT_MONTHLY_MODE_PREFIX) === 0 && title.slice(-ATT_MONTHLY_MODE_SUFFIX.length) === ATT_MONTHLY_MODE_SUFFIX) {
      var nm = title.slice(ATT_MONTHLY_MODE_PREFIX.length, title.length - ATT_MONTHLY_MODE_SUFFIX.length).trim().toLowerCase();
      cats.forEach(function (c) {
        if (c.displayName.toLowerCase() === nm || c.code.toLowerCase() === nm) {
          var mode = String(sv).trim() === '' ? '' : (String(sv).trim().toLowerCase() === ATT_MONTHLY_INCL.toLowerCase() ? 'Y' : 'N');
          if (!(c.code in modeSeen) || modeSeen[c.code] === '') modeSeen[c.code] = mode;
          else if (mode !== '' && mode !== modeSeen[c.code]) {
            out.errors.push('Conflicting answers to "' + title + '" for ' + c.displayName + ' - answer it once, or give the same answer both times');
          }
        }
      });
      return;
    }
    var pr = parseRowLabel(title);
    if (pr && sv !== '') out.entries.push({ empId: pr.empId, days: sv });
  });
  Object.keys(modeSeen).forEach(function (code) { out.includesWO[code] = modeSeen[code] === 'Y' ? 'Y' : 'N'; });
  if (!out.period) out.errors.push('Payroll month is missing or not recognised');
  return out;
}
/** Pure. Plain-text result mail. out = {ok, period, reason, res}. */
function monthlyResultEmail_(out) {
  var lines = [], r = out.res || {};
  function ids(a) { a = a || []; return a.length + (a.length ? ' (' + a.slice(0, 30).join(', ') + (a.length > 30 ? ', ...' : '') + ')' : ''); }
  if (out.ok) {
    lines.push('Monthly attendance for ' + out.period + ' was saved (as PENDING attendance rows; HR still approves them per group).');
    lines.push('Created: ' + r.created + ', updated: ' + r.updated);
    lines.push('Not entered (blank): ' + ids(r.notEntered));
    lines.push('Skipped, already APPROVED: ' + ids(r.skippedApproved));
    lines.push('Skipped, period LOCKED: ' + ids(r.skippedLocked));
    if ((r.skippedDuplicateRows || []).length) lines.push('Skipped, duplicate attendance rows: ' + ids(r.skippedDuplicateRows));
    if ((r.exceptions || []).length) {
      lines.push('', 'Exceptions:');
      r.exceptions.forEach(function (x) { lines.push('  ' + x.EMP_ID + ': ' + x.code + ' - ' + x.message); });
    }
    if ((r.warnings || []).length) {
      lines.push('', 'Warnings:');
      r.warnings.forEach(function (x) { lines.push('  ' + x.EMP_ID + ': ' + x.code + ' - ' + x.message); });
    }
  } else {
    lines.push('Monthly attendance' + (out.period ? ' for ' + out.period : '') + ' was NOT saved. Nothing was written.', '', 'Reason: ' + out.reason);
    lines.push('', 'Fix the entries and submit the form again.');
  }
  return { subject: 'HR OS – monthly attendance ' + (out.period || '') + ' – ' + (out.ok ? 'saved' : 'NOT saved'), body: lines.join('\n') };
}
/** Authorises the respondent, applies the entries through registerApply_ (all-or-nothing), audits and mails the result. Never throws for a bad submission. */
function processMonthlyAttendanceSubmit_(parsed, e, sourceRef, formSite) {
  var email = String(parsed.email || '').trim();
  if (!email) { try { email = String(e.response.getRespondentEmail() || '').trim(); } catch (x) { email = ''; } }
  var out = { ok: false, period: parsed.period, reason: '', res: null, email: email };
  if (!email) out.reason = 'Respondent email not available (form must collect verified email addresses)';
  else {
    var ctl = readControlMap();
    var mine = registerAllowedSites(email, ctl);
    var sites = mine === 'ALL' ? [formSite] : mine.filter(function (s) { return s === formSite; });
    if (!sites.length) {
      out.reason = 'Not allowed: ' + email + ' may not enter attendance for site ' + formSite +
        ' (needs HR_APPROVER_EMAIL, OWNER_APPROVER_EMAIL, REGISTER_ENTRY_EMAILS or REGISTER_ENTRY_EMAILS_' + formSite + ')';
    } else if (parsed.errors.length) out.reason = parsed.errors.join('; ');
    else {
      try {
        out.res = registerApply_(parsed.period, parsed.includesWO, parsed.entries, email, sites);
        out.ok = true;
      } catch (err) { out.reason = String(err && err.message ? err.message : err); }
    }
  }
  var r = out.res || {};
  var detail = { by: email, source: sourceRef, ok: out.ok, reason: out.reason, remarks: parsed.remarks };
  if (out.ok) {
    detail.created = r.created; detail.updated = r.updated; detail.notEntered = (r.notEntered || []).length;
    detail.skippedApproved = (r.skippedApproved || []).length; detail.skippedLocked = (r.skippedLocked || []).length;
    detail.exceptions = (r.exceptions || []).map(function (x) { return x.EMP_ID + ':' + x.code; });
  }
  try { audit('ATT_MONTHLY_FORM_SUBMIT', parsed.period || '', '', detail); } catch (x2) { /* ignore */ }
  if (!email) { try { audit('ATT_MONTHLY_MAIL_SKIPPED', parsed.period || '', '', 'no respondent email'); } catch (x3) { /* ignore */ } }
  else {
    try {
      var m = monthlyResultEmail_(out);
      MailApp.sendEmail({ to: email, subject: m.subject, body: m.body });
    } catch (mailErr) {
      try { audit('ATT_MONTHLY_MAIL_FAILED', parsed.period || '', '', String(mailErr && mailErr.message ? mailErr.message : mailErr)); } catch (x4) { /* ignore */ }
    }
  }
  return out;
}
// ===== 12_Register.gs =====
/**
 * 12_Register.gs - monthly attendance register (DESIGN section 2, "Monthly attendance register").
 * One number per employee ("days present") plus one toggle per population ("INCLUDES / EXCLUDES weekly offs");
 * everything else (WEEK_OFF, PH, EL/CL/SL, C/Off, OD, LWP) is derived from the calendar and the approved leave.
 * Pure: deriveMonthlyAttendance, applyPhysicalOverride, registerValuesFromDerived, pickDefaultRegisterPeriod,
 * registerUserAllowed, validateRegisterEntries. Sheet-touching: registerLoad, registerSubmit,
 * refreshRegisterAttendance_ (the HTML page and its entry points are in 13_RegisterPage.gs).
 * Helpers are prefixed register_ / reg_.
 */
var REGISTER_SOURCE_REF = 'REGISTER';
var REGISTER_COLUMNS = ['REGISTER_DAYS_PRESENT', 'REGISTER_INCLUDES_WO', 'ENTERED_BY', 'GENERATED_VALUES_JSON', 'HR_OVERRIDE',
  'OVERRIDE_REASON', 'ROW_KEY', 'PHYSICAL_PRESENT_DAYS', 'ABSENT_LWP_DAYS'];
// ================================================================ pure
function reg_r2_(x) { return Math.round(x * 100) / 100; }
/** ISO dates of the period that fall on the weekly-off weekday. */
function weeklyOffDatesInMonth(period, weeklyOffDay) {
  return enumerateDates(period).filter(function (d) { return weekdayOf(d) === weeklyOffDay; });
}
/** ISO dates of the period that are PAID holidays for the site (HOLIDAY_CALENDAR PAID=Y, SITE = site or ALL). */
function paidHolidayDatesInMonth(period, holidays, site) {
  return enumerateDates(period).filter(function (d) { return isPaidHoliday_(holidays, d, site); });
}
function reg_leaveNum_(v) {
  if (v === '' || v == null) return 0;
  var n = Number(v);
  return isNaN(n) ? NaN : n;
}
/**
 * Pure. Turns the ONE number HR enters per employee into every INPUT_ATTENDANCE component.
 *  WEEK_OFF = weekly-off weekdays of the month for the site, minus dates that are paid holidays (workers: 0, the worker
 *  template has no week-off); PH = paid holidays of the month (site or ALL) that do not fall on the weekly off.
 *  includesWO = true (not for PERMANENT_WORKER): PRESENT_DAYS = registerDays - WEEK_OFF (min 0, WARN when negative);
 *  otherwise PRESENT_DAYS = registerDays. PHYSICAL_PRESENT_DAYS = that figure. Approved leave adds EL/CL/SL
 *  (EL_AVAILED / CL_AVAILED / SL_AVAILED), C/Off -> PAID_LEAVE_OTHER, LWP -> ABSENT_LWP_DAYS; OD days are ADDED to
 *  PRESENT_DAYS (worked, but not physical). Employee-level exception ATTENDANCE_OVER_MONTH (BLOCKER for that employee,
 *  the engine turns it into a HOLD) when PRESENT + WEEK_OFF + PH + EL + CL + SL + PAID_LEAVE_OTHER exceeds the days in
 *  the month.
 * @param {number} registerDays 0..days in month, step 0.5
 * @param {boolean|string} includesWO true / 'Y' when the entered days INCLUDE weekly offs
 * @param {string} population an active category code (PAYROLL_CATEGORY_CONFIG)
 * @param {string} period 'YYYY-MM'
 * @param {string} site 'VFL' | 'PUNE'
 * @param {Array} holidays HOLIDAY_CALENDAR rows {DATE, SITE, PAID}
 * @param {string} weeklyOffDay 'SUN'..'SAT'
 * @param {Object} approvedLeaveDays {EL, CL, SL, OD, COFF, LWP} days inside the period (missing = 0)
 * @returns {{ok:boolean, PRESENT_DAYS:number, PHYSICAL_PRESENT_DAYS:number, WEEK_OFF:number, PH:number, EL_AVAILED:number,
 *   CL_AVAILED:number, SL_AVAILED:number, PAID_LEAVE_OTHER:number, ABSENT_LWP_DAYS:number, OD_DAYS:number,
 *   WORKED_DAYS:number, REGISTER_DAYS_PRESENT:number, REGISTER_INCLUDES_WO:string, exceptions:Array, warnings:Array}}
 */
function deriveMonthlyAttendance(registerDays, includesWO, population, period, site, holidays, weeklyOffDay, approvedLeaveDays) {
  parsePeriod(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  if (WEEKDAY_CODES.indexOf(weeklyOffDay) < 0) throw new Error('Invalid weekly off "' + weeklyOffDay + '"');
  var dim = daysInMonth(period);
  var inc = includesWO === true || String(includesWO == null ? '' : includesWO).trim().toUpperCase() === 'Y';
  var out = { ok: false, PRESENT_DAYS: 0, PHYSICAL_PRESENT_DAYS: 0, WEEK_OFF: 0, PH: 0, EL_AVAILED: 0, CL_AVAILED: 0,
    SL_AVAILED: 0, PAID_LEAVE_OTHER: 0, ABSENT_LWP_DAYS: 0, OD_DAYS: 0, WORKED_DAYS: 0,
    REGISTER_DAYS_PRESENT: registerDays, REGISTER_INCLUDES_WO: inc ? 'Y' : 'N', exceptions: [], warnings: [] };
  var reg = (registerDays === '' || registerDays == null || typeof registerDays === 'boolean') ? NaN : Number(registerDays);
  if (isNaN(reg) || reg < 0 || reg > dim || Math.abs(reg * 2 - Math.round(reg * 2)) > 1e-9) {
    out.exceptions.push({ severity: 'BLOCKER', code: 'REGISTER_DAYS_INVALID',
      message: 'Days present must be 0..' + dim + ' in steps of 0.5 (got "' + registerDays + '")' });
    return out;
  }
  var leave = approvedLeaveDays || {};
  var lv = {};
  var badLeave = false;
  LEAVE_TYPES.forEach(function (t) {
    var n = reg_leaveNum_(leave[t]);
    if (isNaN(n) || n < 0) { badLeave = true; n = 0; }
    lv[t] = n;
  });
  if (badLeave) {
    out.exceptions.push({ severity: 'BLOCKER', code: 'LEAVE_DAYS_INVALID', message: 'Approved leave days are not non-negative numbers' });
    return out;
  }
  var isWorker = att_isWorker_(population);
  var dates = enumerateDates(period);
  var phSet = {};
  dates.forEach(function (d) { if (isPaidHoliday_(holidays, d, site)) phSet[d] = true; });
  var wo = 0, ph = 0;
  dates.forEach(function (d) {
    var isWo = weekdayOf(d) === weeklyOffDay;
    if (phSet[d]) { if (!isWo) ph++; } else if (isWo) wo++;
  });
  out.WEEK_OFF = isWorker ? 0 : wo;
  out.PH = ph;
  var present = reg;
  if (inc) {
    if (isWorker) {
      out.warnings.push({ code: 'REGISTER_WO_IGNORED_FOR_WORKER',
        message: 'PERMANENT_WORKER has no week-off component: the entered days are used as they are' });
    } else {
      present = reg - out.WEEK_OFF;
      if (present < 0) {
        out.warnings.push({ code: 'REGISTER_LESS_THAN_WEEK_OFF',
          message: 'Days present ' + reg + ' (incl. week-off) is less than the ' + out.WEEK_OFF + ' week-off day(s); PRESENT_DAYS set to 0' });
        present = 0;
      }
    }
  }
  out.PHYSICAL_PRESENT_DAYS = reg_r2_(present);
  out.OD_DAYS = reg_r2_(lv.OD);
  out.PRESENT_DAYS = reg_r2_(present + lv.OD);
  out.EL_AVAILED = reg_r2_(lv.EL);
  out.CL_AVAILED = reg_r2_(lv.CL);
  out.SL_AVAILED = reg_r2_(lv.SL);
  out.PAID_LEAVE_OTHER = reg_r2_(lv.COFF);
  out.ABSENT_LWP_DAYS = reg_r2_(lv.LWP);
  out.WORKED_DAYS = reg_r2_(out.PRESENT_DAYS + out.WEEK_OFF + out.PH + out.EL_AVAILED + out.CL_AVAILED + out.SL_AVAILED +
    out.PAID_LEAVE_OTHER);
  if (out.WORKED_DAYS > dim + 1e-9) {
    out.exceptions.push({ severity: 'BLOCKER', code: 'ATTENDANCE_OVER_MONTH',
      message: 'Present ' + out.PRESENT_DAYS + ' + week-off ' + out.WEEK_OFF + ' + PH ' + out.PH + ' + EL/CL/SL ' +
        (out.EL_AVAILED + out.CL_AVAILED + out.SL_AVAILED) + ' + other paid leave ' + out.PAID_LEAVE_OTHER + ' = ' +
        out.WORKED_DAYS + ' exceeds the ' + dim + ' days of ' + period });
  }
  out.ok = true;
  return out;
}
/**
 * Pure. Replaces the physical days of a derived record with HR's owner-approved dispute decision (OD days stay
 * additive to PRESENT_DAYS) and re-checks the month total. Returns a new object.
 */
function applyPhysicalOverride(derived, decidedDays, population, period) {
  var d = JSON.parse(JSON.stringify(derived));
  var n = Number(decidedDays);
  if (isNaN(n) || n < 0 || n > daysInMonth(period)) throw new Error('Decided days must be 0..' + daysInMonth(period));
  d.PHYSICAL_PRESENT_DAYS = reg_r2_(n);
  d.PRESENT_DAYS = reg_r2_(n + (d.OD_DAYS || 0));
  d.WORKED_DAYS = reg_r2_(d.PRESENT_DAYS + d.WEEK_OFF + d.PH + d.EL_AVAILED + d.CL_AVAILED + d.SL_AVAILED + d.PAID_LEAVE_OTHER);
  d.exceptions = (d.exceptions || []).filter(function (e) { return e.code !== 'ATTENDANCE_OVER_MONTH'; });
  if (d.WORKED_DAYS > daysInMonth(period) + 1e-9) {
    d.exceptions.push({ severity: 'BLOCKER', code: 'ATTENDANCE_OVER_MONTH',
      message: 'Worked days ' + d.WORKED_DAYS + ' exceed the ' + daysInMonth(period) + ' days of ' + period });
  }
  return d;
}
/** Pure. The INPUT_ATTENDANCE cells for a derived record ({field: value}); snapshot goes to GENERATED_VALUES_JSON. */
function registerValuesFromDerived(d, enteredBy, enteredAt) {
  var snap = {};
  ATT_NUM_FIELDS.forEach(function (k) { snap[k] = d[k]; });
  snap.OD_DAYS = d.OD_DAYS;
  snap.REGISTER_DAYS_PRESENT = d.REGISTER_DAYS_PRESENT;
  snap.REGISTER_INCLUDES_WO = d.REGISTER_INCLUDES_WO;
  var v = {};
  ATT_NUM_FIELDS.forEach(function (k) { v[k] = d[k]; });
  v.WORKED_DAYS = d.WORKED_DAYS;
  v.PAYABLE_DAYS = d.WORKED_DAYS;
  v.REGISTER_DAYS_PRESENT = d.REGISTER_DAYS_PRESENT;
  v.REGISTER_INCLUDES_WO = d.REGISTER_INCLUDES_WO;
  v.SOURCE_REF = REGISTER_SOURCE_REF;
  v.ENTERED_BY = enteredBy || '';
  v.ENTERED_AT = enteredAt || '';
  v.GENERATED_VALUES_JSON = JSON.stringify(snap);
  v.HR_OVERRIDE = 'N';
  v.OVERRIDE_REASON = '';
  return v;
}
var AUTO_ATTENDANCE_REF = 'AUTO_FULL_ATTENDANCE';
/** True for the in-memory row made by autoFullAttendanceRows (never written to the sheet). */
function isAutoAttendanceRow_(row) {
  return !!row && String(row.SOURCE_REF == null ? '' : row.SOURCE_REF).trim() === AUTO_ATTENDANCE_REF;
}
/**
 * Pure. One APPROVED attendance row (as if typed in the register) for each roster employee in autoIds that has NO
 * INPUT_ATTENDANCE row for the period; HR's own row always wins. The values come from deriveMonthlyAttendance with
 * the days of the month counted INCLUDING weekly offs: registerDays = days in month - paid holidays - approved leave
 * (EL/CL/SL/C-Off/LWP/OD), so week-off, PH and leave are handled exactly as for a register entry and the worked days
 * equal the days of the month. A derive that fails (e.g. invalid leave) produces no row -> MISSING_ATTENDANCE hold.
 * @param {Object} autoIds {EMP_ID: true}
 * @param {Array} roster engine roster entries {EMP_ID, PAYROLL_CATEGORY, SITE}
 * @param {Array} existingRows INPUT_ATTENDANCE rows of the period
 * @param {Object} weeklyOff {VFL: 'SUN', PUNE: 'SUN'}
 * @param {Object} leaveMap leaveByEmp(...) result
 */
function autoFullAttendanceRows(period, roster, existingRows, autoIds, holidays, weeklyOff, leaveMap, enteredAt) {
  var have = {}, out = [], seen = {};
  (existingRows || []).forEach(function (r) { have[String(r.EMP_ID == null ? '' : r.EMP_ID).trim().toUpperCase()] = true; });
  var dim = daysInMonth(period);
  (roster || []).forEach(function (e) {
    var id = String(e.EMP_ID).trim(), key = id.toUpperCase();
    if (!autoIds || !autoIds[key] || have[key] || seen[key]) return;
    seen[key] = true;
    var site = e.SITE || siteForPopulation(e.PAYROLL_CATEGORY), wo = (weeklyOff || {})[site] || 'SUN';
    var lv = (leaveMap || {})[id] || {};
    var d0 = deriveMonthlyAttendance(0, 'Y', e.PAYROLL_CATEGORY, period, site, holidays, wo, lv);
    if (!d0.ok) return;
    var reg = dim - d0.PH - d0.EL_AVAILED - d0.CL_AVAILED - d0.SL_AVAILED - d0.PAID_LEAVE_OTHER - d0.ABSENT_LWP_DAYS - d0.OD_DAYS;
    if (reg < 0) reg = 0;
    var d = deriveMonthlyAttendance(reg, 'Y', e.PAYROLL_CATEGORY, period, site, holidays, wo, lv);
    if (!d.ok || d.exceptions.length) return;
    var vals = registerValuesFromDerived(d, AUTO_ATTENDANCE_REF, enteredAt || '');
    vals.SOURCE_REF = AUTO_ATTENDANCE_REF;
    vals.PAYROLL_MONTH = period; vals.EMP_ID = id; vals.PAYROLL_CATEGORY = e.PAYROLL_CATEGORY;
    vals.WORKING_DAYS = '';
    vals.APPROVAL_STATUS = 'APPROVED'; vals.APPROVED_BY = AUTO_ATTENDANCE_REF;
    vals.REMARKS = AUTO_ATTENDANCE_REF; vals.ROW_KEY = period + '|' + id;
    out.push(vals);
  });
  return out;
}
/** Pure. Latest period >= minPeriod with a population that is not LOCKED; else todayPeriod (if >= min); else minPeriod. */
function pickDefaultRegisterPeriod(periodCatRows, minPeriod, todayPeriod) {
  var open = {};
  (periodCatRows || []).forEach(function (r) {
    var p = normalizePeriod(r.PAYROLL_MONTH);
    if (!p || p < minPeriod) return;
    if (String(r.STATUS == null ? '' : r.STATUS).trim().toUpperCase() !== PERIOD_STATUS.LOCKED) open[p] = true;
  });
  var ps = Object.keys(open).sort();
  if (ps.length) return ps[ps.length - 1];
  return todayPeriod && todayPeriod >= minPeriod ? todayPeriod : minPeriod;
}
/** Pure. Who may submit the register: HR approver, owner, or REGISTER_ENTRY_EMAILS (comma separated). Unknown user: never. */
function registerUserAllowed(user, hrEmail, ownerEmail, extraCsv) {
  var u = String(user == null ? '' : user).trim().toLowerCase();
  if (!u) return false;
  var list = [hrEmail, ownerEmail].concat(String(extraCsv == null ? '' : extraCsv).split(/[,;\s]+/));
  return list.some(function (e) { return String(e == null ? '' : e).trim().toLowerCase() === u; });
}
/**
 * Pure. Sites the user may enter days present for: 'ALL' (HR approver, owner, REGISTER_ENTRY_EMAILS) or an array of site codes
 * (union of the sites whose REGISTER_ENTRY_EMAILS_<SITE> lists the user; [] = not allowed). ctl = the PAYROLL_CONTROL map.
 */
function registerAllowedSites(user, ctl) {
  ctl = ctl || {};
  if (registerUserAllowed(user, ctl.HR_APPROVER_EMAIL, ctl.OWNER_APPROVER_EMAIL, ctl.REGISTER_ENTRY_EMAILS)) return 'ALL';
  var sites = [];
  categoryList().forEach(function (c) {
    if (!c.site || sites.indexOf(c.site) >= 0) return;
    if (registerUserAllowed(user, '', '', ctl['REGISTER_ENTRY_EMAILS_' + c.site])) sites.push(c.site);
  });
  return sites;
}
/**
 * Pure. Validates submitted entries against the roster: each {empId, days}. Blank days = not entered (skipped).
 * Returns {entries:[{empId, days}], notEntered:[ids], errors:[text]}; any error means nothing may be written.
 */
function validateRegisterEntries(rawEntries, rosterMap, period) {
  var dim = daysInMonth(period), seen = {}, out = { entries: [], notEntered: [], errors: [] };
  (rawEntries || []).forEach(function (e) {
    var id = String(e && e.empId != null ? e.empId : '').trim();
    if (!id) return;
    if (seen[id]) { out.errors.push(id + ': entered twice'); return; }
    seen[id] = true;
    if (!rosterMap[id]) { out.errors.push(id + ': not on the roster of ' + period); return; }
    var raw = e.days;
    if (raw === '' || raw == null) { out.notEntered.push(id); return; }
    var n = typeof raw === 'boolean' ? NaN : Number(raw);
    if (isNaN(n) || n < 0 || n > dim || Math.abs(n * 2 - Math.round(n * 2)) > 1e-9) {
      out.errors.push(id + ': days present must be 0..' + dim + ' in steps of 0.5 (got "' + raw + '")');
      return;
    }
    out.entries.push({ empId: id, days: n });
  });
  return out;
}
// ================================================================ sheet-touching
/** Throws unless the active user may run the register (HR approver / owner / REGISTER_ENTRY_EMAILS[_<SITE>]). Returns {email, sites}. */
function register_requireUser_() {
  var user = approval_userEmail_();
  if (!user) throw new Error('Cannot determine your Google account email - the register was not opened / saved');
  var ctl = readControlMap();
  var sites = registerAllowedSites(user, ctl);
  if (sites !== 'ALL' && !sites.length) {
    throw new Error('Not allowed: ' + user + ' is not HR_APPROVER_EMAIL, OWNER_APPROVER_EMAIL or listed in REGISTER_ENTRY_EMAILS / REGISTER_ENTRY_EMAILS_<SITE>');
  }
  return { email: user, sites: sites };
}
function register_requireColumns_() {
  var headers = getHeaders(resolveSheet_(TABS.INPUT_ATTENDANCE));
  var missing = REGISTER_COLUMNS.filter(function (c) { return headers.indexOf(c) < 0; });
  if (missing.length) throw new Error('INPUT_ATTENDANCE lacks column(s) ' + missing.join(', ') + ' (run HR OS > Setup)');
}
/** Everything the register needs for a period, read once. */
function register_ctx_(period) {
  var roster = withoutAutoAttendance_(buildRoster(period), autoFullAttendanceIdSet_()), rosterMap = {};
  roster.forEach(function (e) { rosterMap[e.EMP_ID] = e; });
  var leaveRows = getSheet(TABS.INPUT_LEAVE) ? readObjects(TABS.INPUT_LEAVE) : [];
  var pp = periodPopulationsOpen_(period);
  return { period: period, roster: roster, rosterMap: rosterMap,
    holidays: getSheet(TABS.HOLIDAY_CALENDAR) ? readObjects(TABS.HOLIDAY_CALENDAR) : [],
    weeklyOff: { VFL: getWeeklyOff(SITE_VFL), PUNE: getWeeklyOff(SITE_PUNE) },
    leaveByEmp: leaveByEmp(leaveRows, period), workingDays: workingDaysFor_(period),
    lockedPops: pp.locked, isLocked: pp.isLocked, existing: existingAttendanceByEmp_(period) };
}
function register_derive_(ctx, emp, registerDays, includesWO) {
  return deriveMonthlyAttendance(registerDays, includesWO, emp.PAYROLL_CATEGORY, ctx.period, emp.SITE, ctx.holidays,
    ctx.weeklyOff[emp.SITE], ctx.leaveByEmp[emp.EMP_ID] || {});
}
function register_remarks_(existingRemarks, d) {
  var old = String(existingRemarks == null ? '' : existingRemarks);
  if (old !== '' && !/^(MISSING_DATES|REGISTER)/.test(old)) return null; // keep HR's own note
  var codes = d.warnings.map(function (w) { return w.code; }).concat(d.exceptions.map(function (e) { return e.code; }));
  return codes.length ? 'REGISTER: ' + codes.join(',') : 'REGISTER';
}
/**
 * Data for the page: {period, daysInMonth, defaultPeriod, populations:[{population, includesWO:'Y'|'N'}],
 * employees:[{empId, name, department, population, days, state:'OPEN'|'APPROVED'|'LOCKED'}]}.
 */
function registerLoad(period) {
  var who = register_requireUser_();
  var min = getMinPeriod();
  var pcRows = readObjects(TABS.PAYROLL_PERIOD_CATEGORY);
  var today = normalizePeriod(new Date());
  var def = pickDefaultRegisterPeriod(pcRows, min, today);
  var p = String(period == null ? '' : period).trim() || def;
  guardPeriod_(p);
  var ctx = register_ctx_(p);
  var incBy = {};
  var popList = populationList();
  popList.forEach(function (pop) { incBy[pop] = { Y: 0, N: 0 }; });
  var employees = ctx.roster.filter(function (e) { return who.sites === 'ALL' || who.sites.indexOf(e.SITE) >= 0; }).map(function (e) {
    var row = ctx.existing[e.EMP_ID];
    var days = '';
    if (row && row.REGISTER_DAYS_PRESENT !== '' && row.REGISTER_DAYS_PRESENT != null && isFinite(Number(row.REGISTER_DAYS_PRESENT))) {
      days = Number(row.REGISTER_DAYS_PRESENT);
      incBy[e.PAYROLL_CATEGORY][String(row.REGISTER_INCLUDES_WO).trim().toUpperCase() === 'Y' ? 'Y' : 'N']++;
    } // rows typed directly are not prefilled: the register value is the pay source
    var state = ctx.isLocked(e.PAYROLL_CATEGORY, e.EMP_ID) ? 'LOCKED'
      : (row && String(row.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED' ? 'APPROVED' : 'OPEN');
    return { empId: e.EMP_ID, name: e.NAME, department: e.DEPARTMENT, population: e.PAYROLL_CATEGORY, days: days, state: state };
  });
  employees.sort(function (a, b) {
    var pa = popList.indexOf(a.population), pb = popList.indexOf(b.population);
    return pa - pb || (a.empId < b.empId ? -1 : (a.empId > b.empId ? 1 : 0));
  });
  var pops = popList.filter(function (pop) { return employees.some(function (e) { return e.population === pop; }); })
    .map(function (pop) { return { population: pop, includesWO: (incBy[pop].Y > 0 && incBy[pop].N === 0) ? 'Y' : 'N' }; });
  return { period: p, daysInMonth: daysInMonth(p), defaultPeriod: def, populations: pops, employees: employees };
}
/**
 * Writes INPUT_ATTENDANCE for PENDING rows only (APPROVED rows and LOCKED populations are reported, never written).
 * payload = {period, includesWO:{POPULATION:'Y'|'N'}, entries:[{empId, days}]}. Nothing is written when any entry is invalid.
 */
function registerSubmit(payload) {
  payload = payload || {};
  var period = String(payload.period == null ? '' : payload.period).trim();
  guardPeriod_(period);
  var who = register_requireUser_();
  return registerApply_(period, payload.includesWO || {}, payload.entries, who.email, who.sites);
}
/**
 * Shared core of the register dialog and the monthly Google Forms: no user lookup (the caller has already authorised `user`).
 * Throws (nothing written) on a bad period, missing columns or any invalid entry.
 */
function registerApply_(period, includesWOMap, entries, user, allowedSites) {
  period = String(period == null ? '' : period).trim();
  guardPeriod_(period);
  register_requireColumns_();
  var ctx = register_ctx_(period);
  var val = validateRegisterEntries(entries, ctx.rosterMap, period);
  if (val.errors.length) throw new Error('Register not saved - fix these first: ' + val.errors.slice(0, 20).join('; ') +
    (val.errors.length > 20 ? '; +' + (val.errors.length - 20) + ' more' : ''));
  if (allowedSites !== 'ALL') { // fail closed: a missing site list allows nothing
    var allowed = allowedSites || [], bad = [];
    val.entries.concat(val.notEntered.map(function (id) { return { empId: id }; })).forEach(function (en) {
      var emp = ctx.rosterMap[en.empId];
      if (emp && allowed.indexOf(emp.SITE) < 0) bad.push(en.empId + ' belongs to site ' + emp.SITE + '; ' + user + ' may enter only ' + (allowed.join(', ') || 'no site'));
    });
    if (bad.length) throw new Error('Register not saved - ' + bad.slice(0, 20).join('; ') + (bad.length > 20 ? '; +' + (bad.length - 20) + ' more' : ''));
  }
  var incMap = includesWOMap || {};
  var now = nowIso_();
  var creates = [], updates = [], res = { period: period, written: 0, created: 0, updated: 0, notEntered: val.notEntered,
    skippedApproved: [], skippedLocked: [], skippedDuplicateRows: [], exceptions: [], warnings: [] };
  val.entries.forEach(function (en) {
    var emp = ctx.rosterMap[en.empId], pop = emp.PAYROLL_CATEGORY;
    if (ctx.isLocked(pop, en.empId)) { res.skippedLocked.push(en.empId); return; }
    var row = ctx.existing[en.empId];
    if (ctx.existing.__dups.indexOf(en.empId) >= 0) { res.skippedDuplicateRows.push(en.empId); return; }
    if (row && String(row.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED') { res.skippedApproved.push(en.empId); return; }
    var inc = incMap[pop];
    var d = register_derive_(ctx, emp, en.days, inc === true || String(inc == null ? 'N' : inc).trim().toUpperCase() === 'Y');
    d.exceptions.forEach(function (x) { res.exceptions.push({ EMP_ID: en.empId, code: x.code, message: x.message }); });
    d.warnings.forEach(function (x) { res.warnings.push({ EMP_ID: en.empId, code: x.code, message: x.message }); });
    var vals = registerValuesFromDerived(d, user, now);
    var rem = register_remarks_(row ? row.REMARKS : '', d);
    if (rem !== null) vals.REMARKS = rem;
    if (row) { updates.push({ row: row._row, values: vals }); res.updated++; }
    else {
      vals.PAYROLL_MONTH = period; vals.EMP_ID = en.empId; vals.PAYROLL_CATEGORY = pop;
      vals.WORKING_DAYS = ctx.workingDays[pop] === undefined ? '' : ctx.workingDays[pop];
      vals.APPROVAL_STATUS = 'PENDING'; vals.ROW_KEY = period + '|' + en.empId;
      creates.push(vals); res.created++;
    }
  });
  updateRows(TABS.INPUT_ATTENDANCE, updates);
  appendObjects(TABS.INPUT_ATTENDANCE, creates);
  res.written = res.created + res.updated;
  audit('REGISTER_SUBMIT', period, '', { by: user, written: res.written, created: res.created, updated: res.updated,
    skippedApproved: res.skippedApproved.length, skippedLocked: res.skippedLocked.length, notEntered: res.notEntered.length,
    exceptions: res.exceptions.map(function (x) { return x.EMP_ID + ':' + x.code; }), includesWO: incMap });
  return res;
}
/**
 * Re-derives the register rows of a period from their stored REGISTER_DAYS_PRESENT / REGISTER_INCLUDES_WO with the CURRENT
 * approved leave (called after every leave sync). PENDING rows are rewritten when a component changed; a row whose
 * dispute decision was applied (HR_OVERRIDE=Y, reason ATTENDANCE_DISPUTE...) keeps its decided physical days.
 * APPROVED rows are never touched: those whose leave-derived numbers are now different are listed as staleApproved.
 */
function refreshRegisterAttendance_(period) {
  register_requireColumns_();
  var ctx = register_ctx_(period), updates = [], stale = [], unchanged = 0;
  readObjects(TABS.INPUT_ATTENDANCE).forEach(function (row) {
    if (normalizePeriod(row.PAYROLL_MONTH) !== period || !isRegisterRow_(row)) return;
    var id = String(row.EMP_ID).trim(), emp = ctx.rosterMap[id];
    if (!emp || ctx.isLocked(emp.PAYROLL_CATEGORY, id)) return;
    var reg = row.REGISTER_DAYS_PRESENT;
    if (reg === '' || reg == null || isNaN(Number(reg))) return;
    var d = register_derive_(ctx, emp, Number(reg), String(row.REGISTER_INCLUDES_WO).trim().toUpperCase() === 'Y');
    if (!d.ok) return;
    var overridden = String(row.HR_OVERRIDE).trim().toUpperCase() === 'Y' && /^ATTENDANCE_DISPUTE/.test(String(row.OVERRIDE_REASON));
    var eff = overridden ? applyPhysicalOverride(d, row.PHYSICAL_PRESENT_DAYS, emp.PAYROLL_CATEGORY, period) : d;
    var same = ATT_NUM_FIELDS.every(function (k) { return attValuesEqual_(row[k], eff[k]); });
    var approved = String(row.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED';
    if (same) { unchanged++; return; }
    if (approved) { stale.push(id); return; }
    var vals = {};
    ATT_NUM_FIELDS.forEach(function (k) { vals[k] = eff[k]; });
    vals.WORKED_DAYS = eff.WORKED_DAYS; vals.PAYABLE_DAYS = eff.WORKED_DAYS;
    vals.GENERATED_VALUES_JSON = registerValuesFromDerived(d, '', '').GENERATED_VALUES_JSON;
    var rem = register_remarks_(row.REMARKS, eff);
    if (rem !== null) vals.REMARKS = rem;
    updates.push({ row: row._row, values: vals });
  });
  updateRows(TABS.INPUT_ATTENDANCE, updates);
  var res = { period: period, refreshed: updates.length, unchanged: unchanged, staleApproved: stale };
  if (updates.length || stale.length) audit('REGISTER_REFRESH', period, '', res);
  return res;
}
// ===== 13_RegisterPage.gs =====
/**
 * 13_RegisterPage.gs - the HTML page of the monthly attendance register and its entry points.
 *  - menu "HR OS > Month > Open monthly attendance register" opens it as a modal dialog (no deployment needed);
 *  - doGet serves the same page when the script is also deployed as a web app (deploy "Execute as: User accessing the
 *    web app" so the runner's email is known; every server call checks it, see register_requireUser_).
 * The page never reads or shows anything but employee code, name and the days figure.
 */
function registerPageHtml_() {
  return [
    '<!DOCTYPE html><html><head><base target="_top"><meta charset="utf-8">',
    '<title>Monthly attendance register</title>',
    '<style>',
    'body{font-family:Arial,Helvetica,sans-serif;margin:16px;color:#202124}',
    'h2{margin:0 0 8px}fieldset{margin:10px 0;border:1px solid #c9ced6;border-radius:4px}',
    'legend{font-weight:bold}label{margin-right:16px}',
    'table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #d5d9e0;padding:4px 8px;text-align:left}',
    'th{background:#f1f3f4;position:sticky;top:0}td.num{width:140px}input.days{width:100px}',
    '.pop td{background:#e8eefc;font-weight:bold}.note{color:#5f6368;font-size:12px}',
    '#msg{margin-top:12px;white-space:pre-wrap}.err{color:#b00020}.ok{color:#1b7f3b}',
    'button{padding:6px 14px;margin-right:8px}',
    '</style></head><body>',
    '<h2>Monthly attendance register</h2>',
    '<div>Period <input id="period" type="month"> <button id="load">Load</button>',
    ' <span class="note">One number per employee. Weekly offs, holidays and approved leave are added automatically.</span></div>',
    '<div id="cats"></div>',
    '<table id="tbl"><thead><tr><th>Employee</th><th>Days present</th><th>Status</th></tr></thead><tbody id="rows"></tbody></table>',
    '<p><button id="submit" disabled>Submit register</button><span class="note">Only PENDING attendance rows are written; approved or locked rows are skipped.</span></p>',
    '<div id="msg"></div>',
    '<script>',
    'var state=null;',
    'function el(t,a,txt){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e;}',
    'function say(t,c){var m=document.getElementById("msg");m.className=c||"";m.textContent=t;}',
    'function fail(e){say(String(e&&e.message?e.message:e),"err");document.getElementById("submit").disabled=false;}',
    'function render(d){',
    ' state=d;say("");document.getElementById("period").value=d.period;',
    ' var cats=document.getElementById("cats");cats.textContent="";',
    ' d.populations.forEach(function(p){',
    '  var f=el("fieldset");f.appendChild(el("legend",null,p.population));',
    '  [["N","Days present EXCLUDES weekly offs"],["Y","Days present INCLUDES weekly offs"]].forEach(function(o){',
    '   var l=el("label");var r=el("input",{type:"radio",name:"inc_"+p.population,value:o[0]});if(p.includesWO===o[0])r.checked=true;',
    '   l.appendChild(r);l.appendChild(document.createTextNode(" "+o[1]));f.appendChild(l);});',
    '  cats.appendChild(f);});',
    ' var body=document.getElementById("rows");body.textContent="";var last="";',
    ' d.employees.forEach(function(e){',
    '  if(e.population!==last){last=e.population;var h=el("tr",{"class":"pop"});var c=el("td",{colspan:"3"},e.population);h.appendChild(c);body.appendChild(h);}',
    '  var tr=el("tr");tr.appendChild(el("td",null,e.empId+" \\u2013 "+e.name));',
    '  var td=el("td",{"class":"num"});var i=el("input",{type:"number","class":"days","data-emp":e.empId,min:"0",max:String(d.daysInMonth),step:"0.5"});',
    '  if(e.days!=="")i.value=e.days;if(e.state!=="OPEN")i.disabled=true;td.appendChild(i);tr.appendChild(td);',
    '  tr.appendChild(el("td",null,e.state==="OPEN"?"":e.state));body.appendChild(tr);});',
    ' document.getElementById("submit").disabled=false;}',
    'document.getElementById("load").onclick=function(){say("Loading...");',
    ' google.script.run.withSuccessHandler(render).withFailureHandler(fail).registerApiLoad(document.getElementById("period").value||"");};',
    'document.getElementById("submit").onclick=function(){',
    ' if(!state)return;var inc={};state.populations.forEach(function(p){var r=document.querySelector("input[name=inc_"+p.population+"]:checked");inc[p.population]=r?r.value:"N";});',
    ' var entries=[];Array.prototype.forEach.call(document.querySelectorAll("input.days"),function(i){if(i.disabled)return;entries.push({empId:i.getAttribute("data-emp"),days:i.value});});',
    ' document.getElementById("submit").disabled=true;say("Saving...");',
    ' google.script.run.withSuccessHandler(function(r){document.getElementById("submit").disabled=false;',
    '  var t="Saved "+r.written+" row(s) ("+r.created+" new, "+r.updated+" updated).";',
    '  if(r.notEntered.length)t+="\\nNot entered: "+r.notEntered.length;',
    '  if(r.skippedApproved.length)t+="\\nSkipped (already APPROVED): "+r.skippedApproved.join(", ");',
    '  if(r.skippedLocked.length)t+="\\nSkipped (LOCKED): "+r.skippedLocked.join(", ");',
    '  if(r.exceptions.length)t+="\\nEXCEPTIONS (employee will be on HOLD): "+r.exceptions.map(function(x){return x.EMP_ID+" "+x.code;}).join("; ");',
    '  if(r.warnings.length)t+="\\nWarnings: "+r.warnings.map(function(x){return x.EMP_ID+" "+x.code;}).join("; ");',
    '  say(t,r.exceptions.length?"err":"ok");}).withFailureHandler(fail).registerApiSubmit({period:state.period,includesWO:inc,entries:entries});};',
    'document.getElementById("load").click();',
    '</script></body></html>'
  ].join('\n');
}
/** Web-app entry (only used when the script is deployed as a web app). */
function doGet(e) {
  return HtmlService.createHtmlOutput(registerPageHtml_()).setTitle('HR OS - Monthly attendance register');
}
/** Menu entry: the register as a modal dialog of the spreadsheet (no deployment needed). */
function registerOpenDialog() {
  var out = HtmlService.createHtmlOutput(registerPageHtml_()).setWidth(980).setHeight(720);
  SpreadsheetApp.getUi().showModalDialog(out, 'Monthly attendance register');
  return null;
}
/** google.script.run: page data. */
function registerApiLoad(period) { return JSON.parse(JSON.stringify(registerLoad(period))); }
/** google.script.run: submit. Serialised with the script lock so two submissions cannot interleave. */
function registerApiSubmit(payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return JSON.parse(JSON.stringify(registerSubmit(payload)));
  } finally {
    lock.releaseLock();
  }
}
// ===== 14_Employees.gs =====
/**
 * 14_Employees.gs - HR-only "Add or update employee" and "Mark employee exit" (modal dialog, no Google Form, so the
 * sensitive statutory IDs never land in a form-response tab). Pure validation / row building first (Node-testable),
 * sheet-touching server functions after. Runner must be HR_APPROVER_EMAIL or OWNER_APPROVER_EMAIL.
 *
 * Add / update writes EMPLOYEE_MASTER (STATUS_AS_SOURCE Active, VALIDATION_STATE PENDING_HR_APPROVAL), a NEW
 * effective-dated SALARY_STRUCTURE / PAYROLL_RATE_PROFILE row (VERSION_STATE PENDING, HR_APPROVED_BY blank; older rows are
 * never touched, a salary revision is just a later row) and, when given, the statutory IDs into the hidden protected
 * EMPLOYEE_STATUTORY_IDS tab only. Until HR approves the new row (Payroll > Approve salary structure) the employee is on
 * HOLD (SALARY_NOT_APPROVED), the rest of the population is not blocked.
 */
var EMP_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-]{1,24}$/;
/** SALARY_STRUCTURE components (input key -> column) per calc method; every other component is written as 0. */
var EMP_SALARY_COLUMNS = { BASIC: 'BASIC_PM_INR', HRA: 'HRA_PM_INR', CONVEYANCE: 'CONVEYANCE_PM_INR', EDUCATION: 'EDUCATION_PM_INR',
  MEDICAL: 'MEDICAL_PM_INR', PRO_DEV: 'PRO_DEV_PM_INR', COMMUNICATION: 'COMMUNICATION_PM_INR', UNIFORM: 'UNIFORM_PM_INR',
  WASHING: 'WASHING_PM_INR' };
var EMP_COMPONENTS_STAFF = ['BASIC', 'HRA', 'CONVEYANCE', 'EDUCATION', 'MEDICAL', 'PRO_DEV', 'COMMUNICATION', 'UNIFORM', 'WASHING'];
var EMP_COMPONENTS_WORKER = ['BASIC', 'HRA', 'CONVEYANCE', 'EDUCATION', 'WASHING'];
var EMP_OT_METHODS = ['DAILY_RATE_DIV_8_X_OT_HOURS', 'MONTHLY_GROSS_DIV_WORKING_DAYS_DIV_8_X_OT_HOURS',
  'BLOCK_NONZERO_OT_UNTIL_ACCOUNTS_CONFIRM'];
var EMP_PAY_BASES = ['DAILY_RATE', 'MONTHLY_GROSS_PRORATED'];
var EMP_DIALOG_SOURCE = 'HR_OS_DIALOG';
// ================================================================ pure
function emp_str_(v) { return String(v == null ? '' : v).trim(); }
/** Number of a form field: blank -> 0; anything not a finite number -> NaN. */
function emp_num_(v) {
  if (v === '' || v == null) return 0;
  if (typeof v === 'boolean') return NaN;
  var n = Number(String(v).replace(/,/g, '').trim());
  return isFinite(n) ? n : NaN;
}
/** 'YYYY-MM-DD' (date input) or 'dd/mm/yyyy' -> ISO date, '' when it is not a real date. */
function emp_isoDate_(v) {
  var s = emp_str_(v), y, m, d;
  var a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s), b = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (a) { y = +a[1]; m = +a[2]; d = +a[3]; } else if (b) { d = +b[1]; m = +b[2]; y = +b[3]; } else return '';
  var dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return '';
  return y + '-' + pad2_(m) + '-' + pad2_(d);
}
/** ISO date -> 'dd/mm/yyyy' (the text format DOJ_AS_SOURCE uses, read day-first by the roster rule). */
function emp_dojText_(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); }
function emp_components_(method) { return method === 'PERMANENT_WORKER' ? EMP_COMPONENTS_WORKER : EMP_COMPONENTS_STAFF; }
/**
 * Pure. SALARY_STRUCTURE values from the dialog's salary section.
 * salary = {BASIC, HRA, CONVEYANCE, EDUCATION, MEDICAL, PRO_DEV, COMMUNICATION, UNIFORM, WASHING, heat (150|0|true|false),
 * vda, production}. STAFF: the nine components; PERMANENT_WORKER: BASIC, HRA, CONVEYANCE, EDUCATION, WASHING + heat flag
 * (150 or 0), VDA master, production master. FIXED_GROSS_PM_AS_SOURCE_INR is the auto-sum of everything entered
 * (worker: the five components + the heat amount 150 + VDA master + production master).
 * Returns {errors, values:{column: number}, fixedGross}.
 */
function emp_salaryValues(method, salary) {
  var errors = [], values = {}, sal = salary || {}, sum = 0;
  Object.keys(EMP_SALARY_COLUMNS).forEach(function (k) { values[EMP_SALARY_COLUMNS[k]] = 0; });
  values.HEAT_MASTER_INR = 0; values.VDA_MASTER_INR = 0; values.PRODUCTION_MASTER_INR = 0;
  emp_components_(method).forEach(function (k) {
    var n = emp_num_(sal[k]);
    if (isNaN(n) || n < 0) { errors.push(k + ' must be a number >= 0'); return; }
    values[EMP_SALARY_COLUMNS[k]] = n;
    sum += n;
  });
  if (method === 'PERMANENT_WORKER') {
    var heat = sal.heat === true || sal.heat === 'true' ? 150 : (sal.heat === false || sal.heat === 'false' ? 0 : emp_num_(sal.heat));
    if (heat !== 0 && heat !== 150) errors.push('Heat must be 150 (heat allowance) or 0');
    else { values.HEAT_MASTER_INR = heat; sum += heat; }
    var vda = emp_num_(sal.vda), prod = emp_num_(sal.production);
    if (isNaN(vda) || vda < 0) errors.push('VDA master must be a number >= 0'); else { values.VDA_MASTER_INR = vda; sum += vda; }
    if (isNaN(prod) || prod < 0) errors.push('Production master must be a number >= 0'); else { values.PRODUCTION_MASTER_INR = prod; sum += prod; }
  }
  if (!errors.length && !(values.BASIC_PM_INR > 0)) errors.push('BASIC must be greater than 0');
  var fg = Math.round(sum * 100) / 100;
  if (!errors.length && !(fg > 0)) errors.push('Fixed gross must be greater than 0');
  values.FIXED_GROSS_PM_AS_SOURCE_INR = fg;
  return { errors: errors, values: values, fixedGross: fg };
}
/** Pure. PAYROLL_RATE_PROFILE values from the dialog's rate section {payBasis, rate, monthlyGross, otMethod}. */
function emp_rateValues(method, rate) {
  var errors = [], r = rate || {}, values = {};
  var basis = emp_str_(r.payBasis).toUpperCase();
  if (EMP_PAY_BASES.indexOf(basis) < 0) errors.push('PAY_BASIS must be DAILY_RATE or MONTHLY_GROSS_PRORATED');
  if (method === 'PUNE_STAFF' && basis && basis !== 'MONTHLY_GROSS_PRORATED') errors.push('This category requires MONTHLY_GROSS_PRORATED');
  var rateAmt = emp_num_(r.rate), gross = emp_num_(r.monthlyGross);
  if (basis === 'DAILY_RATE') {
    if (isNaN(rateAmt) || !(rateAmt > 0)) errors.push('Daily rate must be a number greater than 0');
    values.RATE_AMOUNT_INR = rateAmt; values.MONTHLY_GROSS_INR = '';
  } else if (basis === 'MONTHLY_GROSS_PRORATED') {
    if (isNaN(gross) || !(gross > 0)) errors.push('Monthly gross must be a number greater than 0');
    values.MONTHLY_GROSS_INR = gross; values.RATE_AMOUNT_INR = '';
  }
  var ot = emp_str_(r.otMethod).toUpperCase();
  if (!ot) ot = basis === 'DAILY_RATE' ? EMP_OT_METHODS[0] : (method === 'PUNE_STAFF' ? EMP_OT_METHODS[1] : EMP_OT_METHODS[2]);
  if (EMP_OT_METHODS.indexOf(ot) < 0) errors.push('OT_METHOD must be one of ' + EMP_OT_METHODS.join(', '));
  values.PAY_BASIS = basis; values.OT_METHOD = ot;
  return { errors: errors, values: values };
}
/** Pure. Statutory IDs from the dialog: {fields:{UAN,ESI_NO,PAN,BANK_NAME,BANK_ACCOUNT,IFSC}} of the non-blank ones, errors, warnings. */
function emp_idValues(ids) {
  var i = ids || {}, out = { fields: {}, errors: [], warnings: [] };
  var map = { UAN: 'uan', ESI_NO: 'esiNo', PAN: 'pan', BANK_NAME: 'bankName', BANK_ACCOUNT: 'bankAccount', IFSC: 'ifsc' };
  Object.keys(map).forEach(function (f) {
    var v = emp_str_(i[map[f]]);
    if (v) out.fields[f] = (f === 'PAN' || f === 'IFSC') ? v.toUpperCase() : v;
  });
  if (out.fields.PAN && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(out.fields.PAN)) out.errors.push('PAN looks wrong (expected 5 letters, 4 digits, 1 letter)');
  if (out.fields.IFSC && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(out.fields.IFSC)) out.errors.push('IFSC looks wrong (expected 4 letters, 0, 6 characters)');
  if (out.fields.UAN && !/^\d{12}$/.test(out.fields.UAN)) out.warnings.push('UAN is normally 12 digits');
  if (out.fields.ESI_NO && !/^\d{10}$|^\d{17}$/.test(out.fields.ESI_NO)) out.warnings.push('ESI number is normally 10 or 17 digits');
  if (out.fields.BANK_ACCOUNT && !/^\d{6,20}$/.test(out.fields.BANK_ACCOUNT)) out.warnings.push('Bank account is normally 6-20 digits');
  return out;
}
/**
 * Pure. Validates the whole dialog payload. ctx = {mode:'ADD'|'UPDATE', category: config entry of the chosen category (or
 * null), master: existing EMPLOYEE_MASTER rows of the EMP_ID, latestPay: the latest existing row of the pay tab for the
 * EMP_ID (or null), payRows: all rows of the EMP_ID in the pay tab, minPeriod}. Returns
 * {errors, warnings, mode, empId, master:{...}, pay:null|{kind:'SALARY'|'RATE', values, effectiveFrom, unchanged}, ids:{fields}}.
 */
function empValidateInput(input, ctx) {
  var errors = [], warnings = [], inp = input || {};
  var mode = emp_str_(inp.mode).toUpperCase() === 'UPDATE' ? 'UPDATE' : 'ADD';
  var empId = emp_str_(inp.empId);
  if (!EMP_ID_PATTERN.test(empId)) errors.push('EMP_ID must be 2-25 letters / digits / . _ - (got "' + empId + '")');
  var existing = ctx.master || [];
  if (mode === 'ADD' && existing.length) errors.push('EMP_ID ' + empId + ' already exists in EMPLOYEE_MASTER (use Update; a re-hire needs a new EMP_ID)');
  if (mode === 'UPDATE' && !existing.length) errors.push('EMP_ID ' + empId + ' is not in EMPLOYEE_MASTER (use Add)');
  var name = emp_str_(inp.name), email = emp_str_(inp.email);
  if (!name) errors.push('Name is required');
  if (name.length > 120) errors.push('Name is too long');
  if (email && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) errors.push('Email address is not valid');
  var cat = ctx.category;
  if (!cat || !cat.active) errors.push('Category "' + emp_str_(inp.category) + '" is not an active category of PAYROLL_CATEGORY_CONFIG');
  var doj = emp_isoDate_(inp.doj);
  if (mode === 'ADD' && !doj) errors.push('Date of joining is required (a real date)');
  if (mode === 'UPDATE' && emp_str_(inp.doj) && !doj) errors.push('Date of joining is not a real date');
  var master = { EMP_ID: empId, EMPLOYEE_NAME: name, EMAIL_ID: email, PAYROLL_CATEGORY: cat ? cat.code : emp_str_(inp.category),
    DEPARTMENT: emp_str_(inp.department), DESIGNATION: emp_str_(inp.designation), DOJ_ISO: doj, GENDER: '' };
  // optional GENDER (M / F / Male / Female, any case); blank = unknown (normal PT slabs, never guessed from the name)
  if (emp_str_(inp.gender)) {
    master.GENDER = normalizeGender(inp.gender);
    if (!master.GENDER) errors.push('Gender must be M or F (or left blank)');
  }
  var site = emp_str_(inp.site).toUpperCase();
  if (cat && site && site !== cat.site) warnings.push('Site ' + site + ' differs from the category site ' + cat.site + ' (the category site is used)');
  // pay section
  var pay = null;
  var oldCat = existing.length ? emp_str_(existing[0].PAYROLL_CATEGORY) : '';
  var catChanged = mode === 'UPDATE' && cat && oldCat && oldCat !== cat.code;
  var wantsPay = mode === 'ADD' || !!inp.salary || !!inp.rate || catChanged;
  if (cat && cat.active && wantsPay) {
    var salaryKind = cat.rateSource !== 'RATE_PROFILE';
    var block = salaryKind ? inp.salary : inp.rate;
    if (!block) {
      errors.push((salaryKind ? 'The salary structure' : 'The rate profile') + ' section is required' + (catChanged ? ' when the category changes' : ' for a new employee'));
    } else {
      var res = salaryKind ? emp_salaryValues(cat.method, block) : emp_rateValues(cat.method, block);
      res.errors.forEach(function (e) { errors.push(e); });
      var em = emp_str_(inp.effectiveMonth);
      if (em && !/^\d{4}-(0[1-9]|1[0-2])$/.test(em)) errors.push('Effective month must be YYYY-MM');
      var month = em || (mode === 'ADD' && doj ? doj.slice(0, 7) : '');
      if (mode === 'UPDATE' && !em) errors.push('Choose the effective month of the salary revision');
      if (mode === 'ADD' && !month) errors.push('Effective month cannot be derived (date of joining missing)');
      if (mode === 'UPDATE' && em && ctx.minPeriod && em < ctx.minPeriod) errors.push('Effective month ' + em + ' is earlier than MIN_PERIOD ' + ctx.minPeriod);
      var effectiveFrom = month ? month + '-01' : '';
      if (effectiveFrom && (ctx.payRows || []).some(function (r) { return engine_dateLo_(r.EFFECTIVE_FROM) === effectiveFrom; })) {
        errors.push('A row effective from ' + effectiveFrom + ' already exists for ' + empId + ' - choose a later effective month');
      }
      if (!res.errors.length) {
        pay = { kind: salaryKind ? 'SALARY' : 'RATE', values: res.values, effectiveFrom: effectiveFrom, unchanged: false };
        // an update whose numbers equal the latest row is not a revision
        if (mode === 'UPDATE' && !catChanged && ctx.latestPay) {
          var same = Object.keys(res.values).every(function (col) {
            var a = ctx.latestPay[col], b = res.values[col];
            if (b === '' || b == null) return a === '' || a == null || Number(a) === 0;
            return String(a).trim().toUpperCase() === String(b).trim().toUpperCase() || (isFinite(Number(a)) && Number(a) === Number(b));
          });
          if (same) pay.unchanged = true;
        }
      }
    }
  }
  var ids = emp_idValues(inp.ids);
  ids.errors.forEach(function (e) { errors.push(e); });
  ids.warnings.forEach(function (w) { warnings.push(w); });
  return { errors: errors, warnings: warnings, mode: mode, empId: empId, master: master, pay: pay, ids: ids.fields, catChanged: !!catChanged };
}
/**
 * Pure. Validates an exit. ctx = {master: rows of the EMP_ID}. Returns {errors, lwd (ISO), row (the master row to update)}.
 * The last working day cannot be before the date of joining; an already-exited employee may have the date corrected.
 */
function empValidateExit(empId, lastWorkingDay, ctx) {
  var errors = [], rows = (ctx && ctx.master) || [], id = emp_str_(empId);
  var lwd = emp_isoDate_(lastWorkingDay);
  if (!id) errors.push('EMP_ID is required');
  if (!lwd) errors.push('Last working day must be a real date');
  var target = null;
  if (id) {
    if (!rows.length) errors.push('EMP_ID ' + id + ' is not in EMPLOYEE_MASTER');
    else {
      var active = rows.filter(function (r) { return emp_str_(r.STATUS_AS_SOURCE).toLowerCase() === 'active'; });
      if (active.length > 1) errors.push('EMP_ID ' + id + ' has more than one Active row in EMPLOYEE_MASTER - resolve the duplicate first');
      else if (active.length === 1) target = active[0];
      else {
        var leaver = rows.filter(function (r) { return emp_str_(masterLastWorkingDay_(r)) !== ''; });
        target = leaver[0] || null;
        if (!target) errors.push('EMP_ID ' + id + ' is not Active (nothing to exit)');
      }
    }
  }
  if (target && lwd) {
    var doj = typeof parseDoj === 'function' ? parseDoj(target.DOJ_AS_SOURCE) : '';
    if (doj && lwd < doj) errors.push('Last working day ' + lwd + ' is before the date of joining ' + doj);
  }
  return { errors: errors, lwd: lwd, row: target };
}
// ================================================================ sheet-touching
/** Throws unless the runner is HR_APPROVER_EMAIL or OWNER_APPROVER_EMAIL. Returns the email. */
function emp_requireUser_() {
  var user = approval_userEmail_();
  if (!user) throw new Error('Cannot determine your Google account email - nothing was saved');
  var ctl = readControlMap();
  if (!registerUserAllowed(user, ctl.HR_APPROVER_EMAIL, ctl.OWNER_APPROVER_EMAIL, '')) {
    throw new Error('Not allowed: ' + user + ' is not HR_APPROVER_EMAIL or OWNER_APPROVER_EMAIL');
  }
  return user;
}
function emp_masterRows_(empId) {
  var want = emp_str_(empId).toLowerCase();
  return readObjects(TABS.EMPLOYEE_MASTER).filter(function (r) { return emp_str_(r.EMP_ID).toLowerCase() === want; });
}
function emp_requireColumns_(tab, cols) {
  var headers = getHeaders(resolveSheet_(tab));
  var missing = cols.filter(function (c) { return headers.indexOf(c) < 0; });
  if (missing.length) throw new Error(tab + ' lacks column(s) ' + missing.join(', ') + ' (run HR OS > Setup > Run setup)');
  return headers;
}
/** Latest row of an EMP_ID in a pay tab by EFFECTIVE_FROM (blank = oldest), ties later row. */
function emp_latestPay_(rows) {
  var best = null;
  (rows || []).forEach(function (r, i) {
    var from = engine_dateLo_(r.EFFECTIVE_FROM) || '0000-00-00';
    if (!best || from > best.from || (from === best.from && i >= best.i)) best = { from: from, i: i, row: r };
  });
  return best ? best.row : null;
}
function emp_payRowsOf_(tab, empId) {
  var want = emp_str_(empId).toLowerCase();
  if (!getSheet(tab)) return [];
  return readObjects(tab).filter(function (r) { return emp_str_(r.EMP_ID).toLowerCase() === want; });
}
/** Refresh the daily-form rosters after a joiner / leaver; never fails the save. Returns a short note. */
function emp_refreshRosters_() {
  try {
    var r = refreshAttendanceFormRosters();
    return { ok: true, updated: (r.updated || []).length, added: (r.added || []).length, removed: (r.removed || []).length };
  } catch (e) {
    return { ok: false, note: 'form rosters not refreshed (run HR OS > Setup > Refresh form rosters): ' + String(e && e.message ? e.message : e) };
  }
}
/** Upserts the statutory IDs of one employee into EMPLOYEE_STATUTORY_IDS (the only tab that holds them). Returns fields written. */
function emp_writeStatutoryIds_(empId, fields) {
  var names = Object.keys(fields);
  if (!names.length) return 0;
  var sheet = resolveSheet_(TABS.EMPLOYEE_STATUTORY_IDS);
  emp_requireColumns_(TABS.EMPLOYEE_STATUTORY_IDS, HROS_STATUTORY_ID_HEADERS);
  var text = HROS_STATUTORY_ID_HEADERS;
  var hit = readObjects(sheet).filter(function (r) { return emp_str_(r.EMP_ID).toLowerCase() === emp_str_(empId).toLowerCase(); })[0];
  if (hit) updateRows(sheet, [{ row: hit._row, values: fields }], { textHeaders: text });
  else { var o = { EMP_ID: empId }; names.forEach(function (n) { o[n] = fields[n]; }); appendObjects(sheet, [o], { textHeaders: text }); }
  return names.length;
}
/**
 * Save the dialog: Add (new EMP_ID) or Update. Nothing is written when validation fails. payload: see empValidateInput
 * (mode, empId, name, email, doj, category, department, designation, site, effectiveMonth, salary | rate, ids).
 */
function empSave(payload) {
  var user = emp_requireUser_();
  var inp = payload || {};
  var mode = emp_str_(inp.mode).toUpperCase() === 'UPDATE' ? 'UPDATE' : 'ADD';
  var empId = emp_str_(inp.empId);
  var cat = categoryEntry(inp.category);
  var masterRows = emp_masterRows_(empId);
  var payTab = cat && cat.rateSource === 'RATE_PROFILE' ? TABS.PAYROLL_RATE_PROFILE : TABS.SALARY_STRUCTURE;
  var payRows = emp_payRowsOf_(payTab, empId);
  var v = empValidateInput(inp, { mode: mode, category: cat, master: masterRows, payRows: payRows, latestPay: emp_latestPay_(payRows),
    minPeriod: getMinPeriod() });
  if (v.errors.length) throw new Error('Employee not saved - fix these first: ' + v.errors.join('; '));
  // a salary revision must not start in a LOCKED period of the category
  if (v.pay && !v.pay.unchanged && mode === 'UPDATE' && isLocked(v.pay.effectiveFrom.slice(0, 7), cat.code)) {
    throw new Error('Employee not saved - ' + v.pay.effectiveFrom.slice(0, 7) + ' x ' + cat.code + ' is LOCKED; choose a later effective month');
  }
  var masterHeaders = emp_requireColumns_(TABS.EMPLOYEE_MASTER, ['EMP_ID', 'EMPLOYEE_NAME', 'PAYROLL_CATEGORY', 'STATUS_AS_SOURCE']);
  if (Object.keys(v.ids).length) {
    if (!getSheet(TABS.EMPLOYEE_STATUTORY_IDS)) throw new Error('Tab EMPLOYEE_STATUTORY_IDS is missing (run HR OS > Setup > Run setup); nothing was saved');
    emp_requireColumns_(TABS.EMPLOYEE_STATUTORY_IDS, HROS_STATUTORY_ID_HEADERS);
  }
  if (v.pay && !v.pay.unchanged) emp_requireColumns_(payTab, ['EMP_ID', 'EFFECTIVE_FROM', 'VERSION_STATE', 'HR_APPROVED_BY']);
  var has = function (h) { return masterHeaders.indexOf(h) >= 0; };
  var today = nowIso_().slice(0, 10);
  var res = { ok: true, mode: mode, empId: empId, category: cat.code, changed: [], salary: null, statutoryFieldsWritten: 0,
    warnings: v.warnings, pendingHrApproval: false };
  // 1. EMPLOYEE_MASTER
  if (mode === 'ADD') {
    var row = { EMP_ID: empId, EMPLOYEE_NAME: v.master.EMPLOYEE_NAME, PAYROLL_CATEGORY: cat.code, STATUS_AS_SOURCE: 'Active' };
    var opt = { EMAIL_ID: v.master.EMAIL_ID, DOJ_AS_SOURCE: emp_dojText_(v.master.DOJ_ISO), DEPARTMENT: v.master.DEPARTMENT,
      DESIGNATION: v.master.DESIGNATION, PLANT_TO_VERIFY: cat.site, DUPLICATE_FLAG: 'NONE', VALIDATION_STATE: 'PENDING_HR_APPROVAL',
      SOURCE_TAB: EMP_DIALOG_SOURCE, SOURCE_SNAPSHOT_DATE: today, REVIEW_NOTE: 'added by ' + user, GENDER: v.master.GENDER };
    Object.keys(opt).forEach(function (k) { if (has(k)) row[k] = opt[k]; });
    appendObjects(TABS.EMPLOYEE_MASTER, [row], { textHeaders: ['EMP_ID', 'DOJ_AS_SOURCE', 'LAST_WORKING_DAY', 'SOURCE_SNAPSHOT_DATE'] });
    res.changed = ['NEW_EMPLOYEE'];
    res.pendingHrApproval = true;
  } else {
    var cur = masterRows.filter(function (r) { return emp_str_(r.STATUS_AS_SOURCE).toLowerCase() === 'active'; })[0] || masterRows[0];
    var vals = {};
    var set = function (col, val, old) { if (has(col) && emp_str_(val) !== '' && emp_str_(val) !== emp_str_(old)) { vals[col] = val; res.changed.push(col); } };
    set('EMPLOYEE_NAME', v.master.EMPLOYEE_NAME, cur.EMPLOYEE_NAME);
    set('EMAIL_ID', v.master.EMAIL_ID, cur.EMAIL_ID);
    set('DEPARTMENT', v.master.DEPARTMENT, cur.DEPARTMENT);
    set('DESIGNATION', v.master.DESIGNATION, cur.DESIGNATION);
    set('GENDER', v.master.GENDER, normalizeGender(cur.GENDER));
    set('PAYROLL_CATEGORY', cat.code, cur.PAYROLL_CATEGORY);
    if (v.master.DOJ_ISO) set('DOJ_AS_SOURCE', emp_dojText_(v.master.DOJ_ISO), cur.DOJ_AS_SOURCE);
    if (v.pay && !v.pay.unchanged && has('VALIDATION_STATE')) { vals.VALIDATION_STATE = 'PENDING_HR_APPROVAL'; res.pendingHrApproval = true; }
    if (Object.keys(vals).length) updateRows(TABS.EMPLOYEE_MASTER, [{ row: cur._row, values: vals }], { textHeaders: ['DOJ_AS_SOURCE'] });
  }
  // 2. new effective-dated pay row (older rows are never touched)
  if (v.pay && v.pay.unchanged) res.salary = { added: false, note: 'numbers equal the latest row - no new row' };
  else if (v.pay) {
    var pr = Object.assign({ EMP_ID: empId, PAYROLL_CATEGORY: cat.code, EFFECTIVE_FROM: v.pay.effectiveFrom, EFFECTIVE_TO: '',
      VERSION_STATE: 'PENDING', HR_APPROVED_BY: '', HR_APPROVED_AT: '' }, v.pay.values);
    var ph = getHeaders(resolveSheet_(payTab));
    if (v.pay.kind === 'SALARY') {
      pr.SOURCE_TAB = EMP_DIALOG_SOURCE; pr.SOURCE_PAYROLL_MONTH = ''; pr.EMPLOYMENT_STATUS_AT_SOURCE = 'Active';
      pr.VALIDATION_NOTE = 'added by ' + user + ' via the employee dialog; HR must approve';
    } else {
      pr.ATTENDANCE_REQUIRED = 'YES'; pr.WORKING_DAYS_REQUIRED = 'YES'; pr.PRESENT_DAYS_REQUIRED = 'YES'; pr.WORKED_DAYS_REQUIRED = 'YES';
      pr.NOTE = 'added by ' + user + ' via the employee dialog; HR must approve';
    }
    var clean = {};
    Object.keys(pr).forEach(function (k) { if (ph.indexOf(k) >= 0) clean[k] = pr[k]; });
    appendObjects(payTab, [clean], { textHeaders: ['EFFECTIVE_FROM', 'EFFECTIVE_TO'] });
    res.salary = { added: true, tab: payTab, effectiveFrom: v.pay.effectiveFrom, versionState: 'PENDING' };
    res.pendingHrApproval = true;
  }
  // 3. statutory IDs: only ever into EMPLOYEE_STATUTORY_IDS (values are never returned, logged or audited)
  res.statutoryFieldsWritten = emp_writeStatutoryIds_(empId, v.ids);
  res.rosterRefresh = emp_refreshRosters_();
  audit(mode === 'ADD' ? 'EMPLOYEE_ADD' : 'EMPLOYEE_UPDATE', '', cat.code, { by: user, empId: empId, changed: res.changed,
    salaryRow: res.salary && res.salary.added ? 'PENDING effective ' + res.salary.effectiveFrom : 'none',
    statutoryFields: res.statutoryFieldsWritten, pendingHrApproval: res.pendingHrApproval });
  return res;
}
/**
 * Mark an employee's exit: LAST_WORKING_DAY is set and STATUS_AS_SOURCE becomes Non-Active. The roster keeps the employee
 * for every period up to the month of the last working day (leaver rule), then drops him; there is no automatic
 * proration - HR enters the days worked in the register.
 */
function empMarkExit(empId, lastWorkingDay) {
  var user = emp_requireUser_();
  var v = empValidateExit(empId, lastWorkingDay, { master: emp_masterRows_(empId) });
  if (v.errors.length) throw new Error('Exit not saved - ' + v.errors.join('; '));
  emp_requireColumns_(TABS.EMPLOYEE_MASTER, ['STATUS_AS_SOURCE', 'LAST_WORKING_DAY']);
  var prev = emp_str_(masterLastWorkingDay_(v.row));
  updateRows(TABS.EMPLOYEE_MASTER, [{ row: v.row._row, values: { STATUS_AS_SOURCE: 'Non-Active', LAST_WORKING_DAY: v.lwd } }],
    { textHeaders: ['LAST_WORKING_DAY'] });
  var res = { ok: true, empId: emp_str_(empId), lastWorkingDay: v.lwd, status: 'Non-Active', onRosterThrough: v.lwd.slice(0, 7),
    previousLastWorkingDay: prev, note: 'The employee stays on the roster for periods up to ' + v.lwd.slice(0, 7) +
      '; days worked are entered in the register (no automatic proration).' };
  res.rosterRefresh = emp_refreshRosters_();
  audit('EMPLOYEE_EXIT', '', emp_str_(v.row.PAYROLL_CATEGORY), { by: user, empId: res.empId, lastWorkingDay: v.lwd, previous: prev });
  return res;
}
var EMP_MONTHS_ = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/**
 * Pure. Parses pasted bulk-exit lines: 'EMP_ID, DD-MM-YYYY' (also '/' separators, DD-Mon-YYYY, tab / comma / spaces between
 * the fields). Blank lines are ignored. Returns {rows:[{empId, lastWorkingDay (ISO)}], errors:[{line, text, reason}]}.
 */
function empParseBulkExits(text) {
  var rows = [], errors = [], seen = {};
  String(text == null ? '' : text).replace(/\r/g, '').split('\n').forEach(function (raw, i) {
    var t = raw.trim();
    if (!t) return;
    var err = function (reason) { errors.push({ line: i + 1, text: t, reason: reason }); };
    var parts = t.split(/[\t,;]+|\s+/).filter(function (x) { return x !== ''; });
    if (parts.length !== 2) return err('expected EMP_ID and a date, e.g. E101, 31-07-2026');
    var id = parts[0], d = parts[1], iso = '';
    var m = /^(\d{1,2})[-\/.]([A-Za-z]{3})[A-Za-z]*[-\/.](\d{4})$/.exec(d);
    if (m) {
      var mi = EMP_MONTHS_.indexOf(m[2].toLowerCase());
      if (mi >= 0) iso = emp_isoDate_(m[1] + '/' + (mi + 1) + '/' + m[3]);
    } else {
      m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(d);
      if (m) iso = emp_isoDate_(m[1] + '/' + m[2] + '/' + m[3]);
      else iso = emp_isoDate_(d);
    }
    if (!iso) return err('"' + d + '" is not a real date (use DD-MM-YYYY)');
    var key = id.toLowerCase();
    if (seen[key]) return err('duplicate EMP_ID ' + id + ' (first on line ' + seen[key] + ')');
    seen[key] = i + 1;
    rows.push({ empId: id, lastWorkingDay: iso });
  });
  return { rows: rows, errors: errors };
}
/**
 * Bulk exit. apply=false: preview only (nothing written). apply=true: empMarkExit for every valid row under the script lock.
 * Returns {applied, done:[], skipped:[], errors:[]}; each entry {empId, lastWorkingDay, line?, note|reason}.
 * An employee who is already Non-Active is skipped, not an error.
 */
function empBulkExit(text, apply) {
  emp_requireUser_();
  var parsed = empParseBulkExits(text);
  var out = { applied: !!apply, done: [], skipped: [], errors: parsed.errors.slice() };
  var valid = [];
  parsed.rows.forEach(function (r) {
    var rows = emp_masterRows_(r.empId);
    var anyActive = rows.some(function (x) { return emp_str_(x.STATUS_AS_SOURCE).toLowerCase() === 'active'; });
    if (rows.length && !anyActive) {
      out.skipped.push({ empId: r.empId, lastWorkingDay: r.lastWorkingDay, reason: 'skipped (already Non-Active)' });
      return;
    }
    var v = empValidateExit(r.empId, r.lastWorkingDay, { master: rows });
    if (v.errors.length) out.errors.push({ empId: r.empId, text: r.empId + ', ' + r.lastWorkingDay, reason: v.errors.join('; ') });
    else valid.push(r);
  });
  if (!apply) {
    out.done = valid.map(function (r) { return { empId: r.empId, lastWorkingDay: r.lastWorkingDay, note: 'will be marked Non-Active' }; });
    return out;
  }
  emp_locked_(function () {
    valid.forEach(function (r) {
      try {
        var res = empMarkExit(r.empId, r.lastWorkingDay);
        out.done.push({ empId: r.empId, lastWorkingDay: res.lastWorkingDay, note: 'marked Non-Active' });
      } catch (e) {
        out.errors.push({ empId: r.empId, text: r.empId + ', ' + r.lastWorkingDay, reason: e && e.message ? e.message : String(e) });
      }
    });
    return null;
  });
  return out;
}
/** Page data: active categories, departments already in use, the runner. No employee data. */
function empLoad() {
  var user = emp_requireUser_();
  var depts = {};
  readObjects(TABS.EMPLOYEE_MASTER).forEach(function (r) { var d = emp_str_(r.DEPARTMENT); if (d) depts[d] = true; });
  return { user: user, minPeriod: getMinPeriod(), today: nowIso_().slice(0, 10), otMethods: EMP_OT_METHODS, payBases: EMP_PAY_BASES,
    departments: Object.keys(depts).sort().slice(0, 200),
    categories: categoryList().map(function (e) {
      return { code: e.code, name: e.displayName, site: e.site, method: e.method, rateSource: e.rateSource };
    }) };
}
/**
 * Lookup for the dialog (update / exit): master fields, latest pay row values and, for the statutory IDs, only whether a
 * value is on file (never the value itself).
 */
function empLookup(empId) {
  emp_requireUser_();
  var rows = emp_masterRows_(empId);
  if (!rows.length) return { exists: false };
  var cur = rows.filter(function (r) { return emp_str_(r.STATUS_AS_SOURCE).toLowerCase() === 'active'; })[0] || rows[0];
  var cat = categoryEntry(cur.PAYROLL_CATEGORY);
  var out = { exists: true, name: emp_str_(cur.EMPLOYEE_NAME), email: emp_str_(cur.EMAIL_ID), category: emp_str_(cur.PAYROLL_CATEGORY),
    status: emp_str_(cur.STATUS_AS_SOURCE), department: emp_str_(cur.DEPARTMENT), designation: emp_str_(cur.DESIGNATION), gender: normalizeGender(cur.GENDER),
    doj: typeof parseDoj === 'function' ? parseDoj(cur.DOJ_AS_SOURCE) : '', lastWorkingDay: toIsoDate(masterLastWorkingDay_(cur)),
    duplicates: rows.length > 1, idsOnFile: {} };
  var payTab = cat && cat.rateSource === 'RATE_PROFILE' ? TABS.PAYROLL_RATE_PROFILE : TABS.SALARY_STRUCTURE;
  var latest = emp_latestPay_(emp_payRowsOf_(payTab, empId));
  if (latest) {
    out.pay = { kind: payTab === TABS.SALARY_STRUCTURE ? 'SALARY' : 'RATE', effectiveFrom: engine_dateLo_(latest.EFFECTIVE_FROM),
      versionState: emp_str_(latest.VERSION_STATE), approved: payTab === TABS.SALARY_STRUCTURE ? emp_str_(latest.HR_APPROVED_BY) !== '' : calc_isRateApproved(latest), values: {} };
    var cols = payTab === TABS.SALARY_STRUCTURE
      ? Object.keys(EMP_SALARY_COLUMNS).map(function (k) { return [k, EMP_SALARY_COLUMNS[k]]; }).concat([['heat', 'HEAT_MASTER_INR'], ['vda', 'VDA_MASTER_INR'], ['production', 'PRODUCTION_MASTER_INR']])
      : [['payBasis', 'PAY_BASIS'], ['rate', 'RATE_AMOUNT_INR'], ['monthlyGross', 'MONTHLY_GROSS_INR'], ['otMethod', 'OT_METHOD']];
    cols.forEach(function (c) { out.pay.values[c[0]] = latest[c[1]] === undefined ? '' : latest[c[1]]; });
  }
  if (getSheet(TABS.EMPLOYEE_STATUTORY_IDS)) {
    var hit = readObjects(TABS.EMPLOYEE_STATUTORY_IDS).filter(function (r) { return emp_str_(r.EMP_ID).toLowerCase() === emp_str_(empId).toLowerCase(); })[0];
    if (hit) HROS_STATUTORY_ID_HEADERS.slice(1).forEach(function (f) { out.idsOnFile[f] = emp_str_(hit[f]) !== ''; });
  }
  return out;
}
// ================================================================ dialog page
function empPageHtml_() {
  return [
    '<!DOCTYPE html><html><head><base target="_top"><meta charset="utf-8"><title>Employees</title>',
    '<style>',
    'body{font-family:Arial,Helvetica,sans-serif;margin:16px;color:#202124;font-size:13px}h2{margin:0 0 8px}',
    'fieldset{margin:10px 0;border:1px solid #c9ced6;border-radius:4px}legend{font-weight:bold}',
    'label{display:inline-block;min-width:150px;margin:3px 0}input,select{padding:3px;margin:2px 8px 2px 0}',
    'input.w{width:230px}input.n{width:110px}.note{color:#5f6368;font-size:12px}.hidden{display:none}',
    '#msg{margin-top:12px;white-space:pre-wrap}.err{color:#b00020}.ok{color:#1b7f3b}button{padding:6px 14px;margin-right:8px}',
    '</style></head><body>',
    '<h2>Employees</h2>',
    '<div><label><input type="radio" name="mode" value="ADD" checked> Add employee</label>',
    '<label><input type="radio" name="mode" value="UPDATE"> Update employee / salary revision</label>',
    '<label><input type="radio" name="mode" value="EXIT"> Mark employee exit</label></div>',
    '<div>Employee code <input id="empId" class="n" autocomplete="off"> <button id="lookup" type="button">Load</button>',
    ' <span class="note" id="loaded"></span></div>',
    '<div id="exitBox" class="hidden"><fieldset><legend>Exit</legend><label>Last working day</label><input id="lwd" type="date">',
    '<div class="note">Status becomes Non-Active; the employee stays on the roster for periods up to that month. Days worked are entered in the register (no automatic proration).</div></fieldset></div>',
    '<div id="mainBox">',
    '<fieldset><legend>Employee</legend>',
    '<label>Name</label><input id="name" class="w"><label>Email</label><input id="email" class="w"><br>',
    '<label>Date of joining</label><input id="doj" type="date"><label>Category</label><select id="category"></select> <span class="note" id="siteNote"></span><br>',
    '<label>Department</label><input id="department" class="w" list="depts"><datalist id="depts"></datalist>',
    '<label>Designation</label><input id="designation" class="w">',
    '<label>Gender (optional)</label><select id="gender"><option value="">-</option><option value="M">M</option><option value="F">F</option></select></fieldset>',
    '<fieldset id="salBox"><legend>Salary structure (per month, INR)</legend><div id="salFields"></div>',
    '<div id="workerFields"><label>Heat allowance</label><select id="heat"><option value="0">No</option><option value="150">Yes (150)</option></select>',
    '<label>VDA master</label><input id="vda" class="n" type="number" min="0" step="any">',
    '<label>Production master</label><input id="production" class="n" type="number" min="0" step="any"></div>',
    '<div><b>Fixed gross (auto sum): <span id="fg">0</span></b></div></fieldset>',
    '<fieldset id="rateBox"><legend>Rate profile</legend>',
    '<label>Pay basis</label><select id="payBasis"><option value="DAILY_RATE">DAILY_RATE</option><option value="MONTHLY_GROSS_PRORATED">MONTHLY_GROSS_PRORATED</option></select>',
    '<label>Daily rate</label><input id="rate" class="n" type="number" min="0" step="any">',
    '<label>Monthly gross</label><input id="monthlyGross" class="n" type="number" min="0" step="any"><br>',
    '<label>OT method</label><select id="otMethod"><option value="">(default for the basis)</option></select></fieldset>',
    '<div><label>Effective from month</label><input id="effectiveMonth" type="month"> <span class="note">Add: blank = month of joining. Revision: required; older rows are kept.</span></div>',
    '<fieldset><legend>Statutory IDs (optional; stored only in the hidden EMPLOYEE_STATUTORY_IDS tab; blank = unchanged)</legend>',
    '<label>UAN</label><input id="uan" class="w" autocomplete="off"><label>ESI number</label><input id="esiNo" class="w" autocomplete="off"><br>',
    '<label>PAN</label><input id="pan" class="w" autocomplete="off"><label>Bank name</label><input id="bankName" class="w" autocomplete="off"><br>',
    '<label>Bank account</label><input id="bankAccount" class="w" autocomplete="off"><label>IFSC</label><input id="ifsc" class="w" autocomplete="off">',
    '<div class="note" id="idsNote"></div></fieldset></div>',
    '<p><button id="save" type="button">Save</button><span class="note">New pay rows stay PENDING (employee on HOLD) until HR runs Payroll > Approve salary structure.</span></p>',
    '<div id="msg"></div>',
    '<script>',
    'var LOADED_CAT="",CFG=null,STAFF=["BASIC","HRA","CONVEYANCE","EDUCATION","MEDICAL","PRO_DEV","COMMUNICATION","UNIFORM","WASHING"],WORKER=["BASIC","HRA","CONVEYANCE","EDUCATION","WASHING"];',
    'function $(i){return document.getElementById(i);}',
    'function say(t,c){var m=$("msg");m.className=c||"";m.textContent=t;}',
    'function fail(e){say(String(e&&e.message?e.message:e),"err");$("save").disabled=false;}',
    'function mode(){return document.querySelector("input[name=mode]:checked").value;}',
    'function cat(){var c=$("category").value;for(var i=0;i<CFG.categories.length;i++)if(CFG.categories[i].code===c)return CFG.categories[i];return null;}',
    'function buildSal(){var c=cat(),w=c&&c.method==="PERMANENT_WORKER",keys=w?WORKER:STAFF,h="";keys.forEach(function(k){h+="<label>"+k+"</label><input class=\\"n sal\\" id=\\"s_"+k+"\\" data-k=\\""+k+"\\" type=\\"number\\" min=\\"0\\" step=\\"any\\"> ";});',
    ' $("salFields").innerHTML=h;$("workerFields").className=w?"":"hidden";Array.prototype.forEach.call(document.querySelectorAll(".sal,#vda,#production,#heat"),function(i){i.oninput=sum;i.onchange=sum;});sum();}',
    'function sum(){var t=0;Array.prototype.forEach.call(document.querySelectorAll(".sal"),function(i){t+=Number(i.value)||0;});',
    ' var c=cat();if(c&&c.method==="PERMANENT_WORKER"){t+=(Number($("heat").value)||0)+(Number($("vda").value)||0)+(Number($("production").value)||0);}$("fg").textContent=Math.round(t*100)/100;}',
    'function layout(){var m=mode(),ex=m==="EXIT";$("exitBox").className=ex?"":"hidden";$("mainBox").className=ex?"hidden":"";var c=cat();',
    ' $("salBox").className=c&&c.rateSource==="RATE_PROFILE"?"hidden":"";$("rateBox").className=c&&c.rateSource==="RATE_PROFILE"?"":"hidden";',
    ' $("siteNote").textContent=c?("Site: "+c.site+" | calc: "+c.method):"";$("empId").readOnly=false;}',
    'function fill(d){$("loaded").textContent=d.exists?("Found: "+d.status+(d.duplicates?" (duplicate rows!)":"")):"Not found";if(!d.exists)return;',
    ' LOADED_CAT=d.category;$("name").value=d.name;$("email").value=d.email;$("category").value=d.category;$("department").value=d.department;$("designation").value=d.designation;$("gender").value=d.gender||"";$("doj").value=d.doj||"";$("lwd").value=d.lastWorkingDay||"";',
    ' layout();buildSal();if(d.pay){var v=d.pay.values;for(var k in v){var e=$("s_"+k)||$(k);if(e)e.value=v[k];}sum();$("loaded").textContent+=" | latest pay row from "+d.pay.effectiveFrom+" ("+(d.pay.approved?"approved":"PENDING")+")";}',
    ' var on=[];for(var f in d.idsOnFile)if(d.idsOnFile[f])on.push(f);$("idsNote").textContent=on.length?("On file: "+on.join(", ")+" (leave blank to keep)"):"";}',
    'function payload(){var p={mode:mode(),empId:$("empId").value,name:$("name").value,email:$("email").value,doj:$("doj").value,category:$("category").value,department:$("department").value,designation:$("designation").value,gender:$("gender").value,site:cat()?cat().site:"",effectiveMonth:$("effectiveMonth").value,',
    ' ids:{uan:$("uan").value,esiNo:$("esiNo").value,pan:$("pan").value,bankName:$("bankName").value,bankAccount:$("bankAccount").value,ifsc:$("ifsc").value}};',
    ' var c=cat(),sendPay=p.mode==="ADD"||!!$("effectiveMonth").value||(LOADED_CAT!==""&&$("category").value!==LOADED_CAT);',
    ' if(sendPay){if(c&&c.rateSource==="RATE_PROFILE"){p.rate={payBasis:$("payBasis").value,rate:$("rate").value,monthlyGross:$("monthlyGross").value,otMethod:$("otMethod").value};}',
    ' else{var s={};Array.prototype.forEach.call(document.querySelectorAll(".sal"),function(i){s[i.getAttribute("data-k")]=i.value;});s.heat=$("heat").value;s.vda=$("vda").value;s.production=$("production").value;p.salary=s;}}return p;}',
    'Array.prototype.forEach.call(document.querySelectorAll("input[name=mode]"),function(r){r.onchange=layout;});',
    '$("category").onchange=function(){layout();buildSal();};',
    '$("lookup").onclick=function(){say("Loading...");google.script.run.withSuccessHandler(function(d){say("");fill(d);}).withFailureHandler(fail).empApiLookup($("empId").value);};',
    '$("save").onclick=function(){$("save").disabled=true;say("Saving...");',
    ' if(mode()==="EXIT"){google.script.run.withSuccessHandler(function(r){$("save").disabled=false;say("Exit saved for "+r.empId+": last working day "+r.lastWorkingDay+" ("+r.status+").\\n"+r.note+(r.rosterRefresh&&!r.rosterRefresh.ok?"\\n"+r.rosterRefresh.note:""),"ok");}).withFailureHandler(fail).empApiExit({empId:$("empId").value,lastWorkingDay:$("lwd").value});return;}',
    ' google.script.run.withSuccessHandler(function(r){$("save").disabled=false;var t=(r.mode==="ADD"?"Added ":"Updated ")+r.empId+" ("+r.category+").";',
    '  if(r.salary)t+="\\nPay row: "+(r.salary.added?"added, effective "+r.salary.effectiveFrom+", PENDING HR approval":r.salary.note);',
    '  if(r.statutoryFieldsWritten)t+="\\nStatutory IDs saved ("+r.statutoryFieldsWritten+" field(s)) in the hidden tab.";',
    '  if(r.pendingHrApproval)t+="\\nThe employee is on HOLD until HR approves the salary structure (Payroll > Approve salary structure).";',
    '  if(r.warnings&&r.warnings.length)t+="\\nWarnings: "+r.warnings.join("; ");',
    '  if(r.rosterRefresh&&!r.rosterRefresh.ok)t+="\\n"+r.rosterRefresh.note;say(t,"ok");}).withFailureHandler(fail).empApiSave(payload());};',
    'google.script.run.withSuccessHandler(function(d){CFG=d;var s=$("category");d.categories.forEach(function(c){var o=document.createElement("option");o.value=c.code;o.textContent=c.name+" ("+c.code+")";s.appendChild(o);});',
    ' var dl=$("depts");d.departments.forEach(function(x){var o=document.createElement("option");o.value=x;dl.appendChild(o);});',
    ' var ot=$("otMethod");d.otMethods.forEach(function(x){var o=document.createElement("option");o.value=x;o.textContent=x;ot.appendChild(o);});layout();buildSal();',
    ' if(window.EMP_START_MODE){var r=document.querySelector("input[name=mode][value="+window.EMP_START_MODE+"]");if(r){r.checked=true;layout();}}}).withFailureHandler(fail).empApiLoad();',
    '</script></body></html>'
  ].join('\n');
}
/** Menu entry: the employee dialog (mode ADD, UPDATE or EXIT preselected). */
function empOpenDialog(startMode) {
  emp_requireUser_();
  var html = empPageHtml_();
  var mode = /^(ADD|UPDATE|EXIT)$/.test(String(startMode)) ? startMode : 'ADD';
  html = html.replace('<script>', '<script>window.EMP_START_MODE=' + JSON.stringify(mode) + ';');
  var out = HtmlService.createHtmlOutput(html).setWidth(900).setHeight(720);
  SpreadsheetApp.getUi().showModalDialog(out, mode === 'EXIT' ? 'Mark employee exit' : 'Add or update employee');
  return null;
}
/** google.script.run: page data (categories, departments). */
function empApiLoad() { return JSON.parse(JSON.stringify(empLoad())); }
/** google.script.run: lookup (never returns statutory ID values). */
function empApiLookup(empId) { return JSON.parse(JSON.stringify(empLookup(empId))); }
function emp_locked_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { return JSON.parse(JSON.stringify(fn())); } finally { lock.releaseLock(); }
}
/** google.script.run: save, serialised with the script lock. The result never contains statutory ID values. */
function empApiSave(payload) { return emp_locked_(function () { return empSave(payload); }); }
/** google.script.run: exit. */
function empApiExit(payload) { return emp_locked_(function () { return empMarkExit((payload || {}).empId, (payload || {}).lastWorkingDay); }); }
// ===== 20_Feeds.gs =====
/**
 * 20_Feeds.gs - Stage 2/3 feeds: OT, canteen, efficiency normalizers (pure mappers + thin entry points)
 * and pure engine-facing readers (OT, canteen, efficiency, advance, society).
 *
 * Privacy: Overtime_Form is read header-first, only needed columns by name; password columns are never read. Only the columns matched by header name
 * (submission type, emp id, OT date, hours, decision, case no, timestamp) are ever used; approval-password
 * columns are never mapped, copied, logged or written.
 */
var FEEDS_OT_TAB = 'Overtime_Form';
var FEEDS_OT_COLS = 21;               // legacy cap on header lookup
var FEEDS_OT_MAX_HOURS = 16;
var FEEDS_NORMALIZER_VERSION = 'OT-1.0';
var FEEDS_CANTEEN_TAB = 'CANTEEN_FORM_RESPONSES';
var FEEDS_EFFICIENCY_TAB = 'EFFICIENCY_FORM_RESPONSES';
var FEEDS_OT_LOCAL_TAB = 'OT_FORM_RESPONSES';      // default local OT source (the OT form is linked into this spreadsheet)
var FEEDS_OT_EXTERNAL_TAB = 'Form Responses 1';    // default tab name when an external source spreadsheet is configured
// ================================================================ small pure helpers
function feeds_norm_(h) { return String(h == null ? '' : h).toLowerCase().replace(/[^a-z0-9]/g, ''); }
/**
 * Header row -> {normalizedHeader: lastIndex}. The LAST matching column wins when a header name repeats (a form
 * edited/refreshed more than once can leave stale earlier columns behind; Google Forms always appends the
 * current item to the end, so the rightmost occurrence is the one respondents are actually answering in).
 */
function feeds_headerIndex_(headerRow, limit) {
  var idx = {};
  for (var i = 0; i < headerRow.length && (limit == null || i < limit); i++) {
    var k = feeds_norm_(headerRow[i]);
    if (k) idx[k] = i;
  }
  return idx;
}
/** Find column by list of accepted normalized names; optional contains-fallback tokens. */
function feeds_col_(idx, names, contains) {
  for (var i = 0; i < names.length; i++) if (names[i] in idx) return idx[names[i]];
  if (contains) {
    var keys = Object.keys(idx);
    for (var j = 0; j < keys.length; j++) {
      for (var c = 0; c < contains.length; c++) if (keys[j].indexOf(contains[c]) >= 0) return idx[keys[j]];
    }
  }
  return -1;
}
function feeds_cell_(row, i) { return (i >= 0 && i < row.length) ? row[i] : ''; }
function feeds_str_(v) { return v == null ? '' : String(v).trim(); }
function feeds_isDate_(v) { return Object.prototype.toString.call(v) === '[object Date]'; }
function feeds_num_(v) {
  if (v === '' || v == null || typeof v === 'boolean' || feeds_isDate_(v)) return NaN;
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  var s = String(v).trim().replace(/,/g, '');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return parseFloat(s);
}
function feeds_ts_(v) {
  if (v == null || v === '') return 0;
  if (feeds_isDate_(v)) return isNaN(v.getTime()) ? 0 : v.getTime();
  var t = Date.parse(String(v));
  return isNaN(t) ? 0 : t;
}
function feeds_empId_(v) { return feeds_str_(v).toUpperCase(); }
/** Efficiency EMP_ID key (per employee only; hyphens/spaces inside real EMP_IDs are kept). */
function feeds_effKey_(v) { return feeds_empId_(v); }
/** True for the retired blanket sentinel ALL_WORKERS / ALL WORKERS (sheet rule: per employee, no blanket). */
function feeds_isBlanketKey_(v) { return /^ALL[\s\-_]+WORKERS$/.test(feeds_empId_(v)); }
/** Date | ISO | dd-mm-yyyy | dd/mm/yyyy (optional time) -> 'YYYY-MM-DD' or ''. */
function feeds_parseDate_(v) {
  if (v == null || v === '') return '';
  if (feeds_isDate_(v)) return toIsoDate(v);
  var s = String(v).trim();
  var iso = toIsoDate(s);
  if (iso) return iso;
  var m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})(?:$|[T\s])/.exec(s);
  if (m) {
    var d = +m[1], mo = +m[2], y = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCMonth() !== mo - 1) return '';
    return y + '-' + pad2_(mo) + '-' + pad2_(d);
  }
  return '';
}
var FEEDS_MONTHS_ = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** Loose period parser: Date, 'YYYY-MM', 'YYYY-MM-01', 'Sep 2026', 'September-2026' -> 'YYYY-MM' or ''. */
function feeds_parsePeriodLoose_(v) {
  var p = normalizePeriod(v);
  if (p) return p;
  var m = /^([A-Za-z]{3,9})[\s\-\/,.]+(\d{4})$/.exec(feeds_str_(v));
  if (m) {
    var i = FEEDS_MONTHS_.indexOf(m[1].toLowerCase().slice(0, 3));
    if (i >= 0) return m[2] + '-' + pad2_(i + 1);
  }
  return '';
}
function feeds_keySet_(keys) {
  var set = {};
  if (!keys) return set;
  if (Array.isArray(keys)) { keys.forEach(function (k) { set[String(k)] = true; }); return set; }
  Object.keys(keys).forEach(function (k) { if (keys[k]) set[k] = true; });
  return set;
}
function feeds_rosterMap_(roster) {
  var map = {};
  (roster || []).forEach(function (r) { map[feeds_empId_(r.EMP_ID)] = r; });
  return map;
}
// ================================================================ OT mapping (pure)
/**
 * Event-log semantics of Overtime_Form (headers: Timestamp, Submission Type, EMP ID, Date Of OT, OT Hours,
 * Approval Decision, Case No ...): an employee/supervisor "Apply For OT" row carries no decision; the manager's
 * final decision arrives as a separate "Approval Of Manager" row that repeats EMP ID / Date / Hours and carries
 * Approval Decision = Approved | Rejected. Only "Approval Of Manager" + exactly "Approved" is counted.
 *
 * @param {Array} headerRow  selected header cells (needed columns only)
 * @param {Array<Array>} rows data rows zipped from the selected columns
 * @param {string} period 'YYYY-MM'
 * @param {Array} roster active roster [{EMP_ID, PAYROLL_CATEGORY}]
 * @param {Array|Object} existingKeys OT_KEYs already in INPUT_OT
 * @param {Object} [opts] {firstRow: sheet row number of rows[0], default 2, enteredAt, windowStart, windowEnd
 *   (ISO dates; default = the calendar month of period, see feeds_otWindow)}
 * Reversals: events are grouped by Case No + EMP + date (case blank -> EMP + date). The LATEST decisive row
 * (Approved or Rejected, by timestamp then row) of a group wins: Rejected excludes the group, a corrected approval
 * takes the latest hours. Exception rows carry OT_HOURS = 0 and the original hours in EXCEPTION_REASON so the
 * sheet's Monthly OT Report SUMIFS is never inflated.
 * @returns {{valid:Array, exceptions:Array, pendingCount:number, pendingEmpIds:Array, duplicateSkipped:number, revokedCount:number, correctedCount:number, missingColumns:Array}}
 *   pendingEmpIds holds one (upper-case) EMP_ID per pending event so callers can split the count by population.
 */
function mapOtRows(headerRow, rows, period, roster, existingKeys, opts) {
  parsePeriod(period);
  opts = opts || {};
  var firstRow = opts.firstRow || 2;
  var enteredAt = opts.enteredAt || '';
  var idx = feeds_headerIndex_(headerRow, FEEDS_OT_COLS);
  var c = {
    ts: feeds_col_(idx, ['timestamp']),
    type: feeds_col_(idx, ['submissiontype']),
    emp: feeds_col_(idx, ['empid', 'employeeid', 'employeecode']),
    date: feeds_col_(idx, ['dateofot', 'otdate']),
    hours: feeds_col_(idx, ['othours', 'overtimehours']),
    decision: feeds_col_(idx, ['approvaldecision', 'decision']),
    kase: feeds_col_(idx, ['caseno', 'caseid', 'casenumber'])
  };
  var missing = [];
  ['type', 'emp', 'date', 'hours', 'decision'].forEach(function (k) { if (c[k] < 0) missing.push(k); });
  var out = { valid: [], exceptions: [], pendingCount: 0, pendingEmpIds: [], duplicateSkipped: 0, revokedCount: 0,
    correctedCount: 0, missingColumns: missing };
  if (missing.length) return out; // fail closed: nothing counted without required headers
  var pStart = opts.windowStart || periodStart(period), pEnd = opts.windowEnd || periodEnd(period);
  var have = feeds_keySet_(existingKeys);
  var rosterMap = feeds_rosterMap_(roster);
  // pass 1: in-memory filter of rows whose OT date is in the period (or unparseable on decisive rows)
  var events = [];
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var date = feeds_parseDate_(feeds_cell_(row, c.date));
    var decRaw = feeds_str_(feeds_cell_(row, c.decision));
    if (!date) {
      if (decRaw) events.push({ i: i, date: '', decRaw: decRaw, row: row, bad: true });
      continue;
    }
    if (date < pStart || date > pEnd) continue;
    events.push({ i: i, date: date, decRaw: decRaw, row: row });
  }
  var emps = {};        // EMP|DATE -> has an approval-type row (approved or rejected) for pending logic
  var groups = {};      // EMP|DATE|CASE -> {approved:[], rejected:[]}
  var applies = [];
  var decisive = [];
  events.forEach(function (ev) {
    var row = ev.row;
    ev.emp = feeds_empId_(feeds_cell_(row, c.emp));
    ev.type = feeds_norm_(feeds_cell_(row, c.type));
    ev.kase = feeds_str_(feeds_cell_(row, c.kase));
    ev.ts = feeds_ts_(feeds_cell_(row, c.ts));
    ev.dec = ev.decRaw.toLowerCase();
    ev.srcRow = firstRow + ev.i;
    var isApprovalType = ev.type.indexOf('approval') >= 0;
    var isApplyType = ev.type.indexOf('apply') >= 0;
    if (ev.bad) { decisive.push(ev); return; }
    var dayKey = ev.emp + '|' + ev.date;
    if (isApprovalType) {
      emps[dayKey] = true;
      if (ev.dec === 'approved' || ev.dec === 'rejected') {
        var gk = dayKey + '|' + ev.kase.toUpperCase();
        var g = groups[gk] || (groups[gk] = { approved: [], rejected: [] });
        (ev.dec === 'approved' ? g.approved : g.rejected).push(ev);
      } else if (!ev.dec) {
        out.pendingCount++;               // approval row without decision = still pending
        out.pendingEmpIds.push(ev.emp);
      } else {
        decisive.push(ev);                // unrecognised decision text
      }
    } else if (ev.dec === 'approved') {
      decisive.push(ev);                  // Approved on a non-approval row = ambiguous
    } else if (isApplyType || !ev.type) {
      if (!ev.dec) applies.push(ev);
    }
  });
  applies.forEach(function (ev) { if (!emps[ev.emp + '|' + ev.date]) { out.pendingCount++; out.pendingEmpIds.push(ev.emp); } });
  function baseRow(ev, extra) {
    var o = {
      PAYROLL_MONTH: period, EMP_ID: ev.emp, OT_HOURS: '', SOURCE_REF: 'OVERTIME_FORM', APPROVAL_STATUS: 'APPROVED',
      ENTERED_AT: enteredAt, SOURCE_CASE_NOS: ev.kase ? "'" + ev.kase : '', SOURCE_EVENT_COUNT: 1,
      DATE_RANGE: ev.date ? ev.date + '..' + ev.date : '', OT_KEY: '', OT_DATE: ev.date || '', SOURCE_ROW: ev.srcRow,
      NORMALIZER_VERSION: FEEDS_NORMALIZER_VERSION, ELIGIBILITY: 'VALID', EXCEPTION_REASON: ''
    };
    o.OT_KEY = ev.emp + '|' + (ev.date || 'NODATE') + '|' + ev.srcRow;
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  function pushException(ev, reason) {
    var key = ev.emp + '|' + (ev.date || 'NODATE') + '|' + ev.srcRow;
    if (have[key]) { out.duplicateSkipped++; return; }
    have[key] = true;
    var rawH = feeds_str_(feeds_cell_(ev.row, c.hours));
    out.exceptions.push(baseRow(ev, { ELIGIBILITY: 'EXCEPTION',
      EXCEPTION_REASON: reason + (rawH ? ' | ORIGINAL_OT_HOURS=' + rawH : ''), OT_HOURS: 0, APPROVAL_STATUS: 'EXCEPTION' }));
  }
  function acceptApproved(ev) {
    var hours = feeds_num_(feeds_cell_(ev.row, c.hours));
    if (!ev.emp) return pushException(ev, 'MISSING_EMP_ID');
    if (!rosterMap[ev.emp]) return pushException(ev, 'UNKNOWN_OR_INACTIVE_EMP_ID');
    if (isNaN(hours)) return pushException(ev, 'HOURS_NOT_NUMERIC');
    if (hours <= 0) return pushException(ev, 'HOURS_NOT_POSITIVE');
    if (hours > FEEDS_OT_MAX_HOURS) return pushException(ev, 'HOURS_OVER_' + FEEDS_OT_MAX_HOURS);
    var key = ev.emp + '|' + ev.date + '|' + ev.srcRow;
    if (have[key]) { out.duplicateSkipped++; return; }
    have[key] = true;
    out.valid.push(baseRow(ev, { OT_HOURS: hours }));
  }
  decisive.forEach(function (ev) {
    pushException(ev, ev.bad ? 'OT_DATE_UNPARSEABLE' : (ev.dec === 'approved' ? 'APPROVED_ON_NON_APPROVAL_ROW' : 'UNRECOGNISED_DECISION'));
  });
  Object.keys(groups).forEach(function (gk) {
    var g = groups[gk];
    if (!g.approved.length) return;
    var order = function (a, b) { return (a.ts - b.ts) || (a.i - b.i); };
    g.approved.sort(order);
    g.rejected.sort(order);
    var latestApproved = g.approved[g.approved.length - 1];
    var latestRejected = g.rejected.length ? g.rejected[g.rejected.length - 1] : null;
    if (latestRejected && order(latestRejected, latestApproved) > 0) {
      out.revokedCount++;                 // latest decision is a rejection: nothing payable, no exception
      return;
    }
    if (g.approved.length > 1) {
      var hrs = g.approved.map(function (ev) { return feeds_num_(feeds_cell_(ev.row, c.hours)); });
      var same = hrs.every(function (h) { return h === hrs[0]; });
      if (!same) out.correctedCount++;    // corrected approval: the latest hours win
      g.approved.slice(0, -1).forEach(function () { out.duplicateSkipped++; });
    }
    acceptApproved(latestApproved);
  });
  return out;
}
/**
 * OT window for a period (pure). Default = the calendar month of the OT date. PAYROLL_CONTROL key
 * OT_WINDOW_START_<YYYY-MM> (ISO date) moves the window start for that period only, e.g. the one-time
 * catch-up OT_WINDOW_START_2026-09 = 2026-08-26 (August salary paid OT only up to 25-Aug).
 * The window END is the calendar month end, or the day before OT_WINDOW_START_<next period> when that key starts inside
 * this period (OT_WINDOW_START_2026-10 = 2026-09-26 ends September at 25-Sep, so 26..30-Sep is paid once, in October).
 * controlMap: {KEY: VALUE} (raw cell values; Date cells accepted). Throws on a malformed / out-of-range override.
 * @returns {{start:string, end:string, overridden:boolean}}
 */
function feeds_otWindow(period, controlMap) {
  parsePeriod(period);
  var start = periodStart(period), end = periodEnd(period), overridden = false;
  var key = 'OT_WINDOW_START_' + period;
  var raw = controlMap ? controlMap[key] : '';
  if (raw !== '' && raw != null) {
    var iso = feeds_parseDate_(raw);
    if (!iso) throw new Error(key + ' must be a date (YYYY-MM-DD), got "' + raw + '"');
    if (iso > end) throw new Error(key + ' (' + iso + ') is after the end of the period ' + end);
    if (iso !== start) { start = iso; overridden = true; }
  }
  var cut = feeds_nextWindowCut_('OT_WINDOW_START_', period, controlMap);
  if (cut && cut >= start && cut < end) { end = cut; overridden = true; }
  return { start: start, end: end, overridden: overridden };
}
/** Pure: the day before <prefix><next period> when that key starts inside `period` (else ''); malformed values are ignored here (the next period's own window throws). */
function feeds_nextWindowCut_(prefix, period, controlMap) {
  var p = parsePeriod(period);
  var next = p.month === 12 ? (p.year + 1) + '-01' : p.year + '-' + pad2_(p.month + 1);
  var raw = controlMap ? controlMap[prefix + next] : '';
  if (raw === '' || raw == null) return '';
  var iso = feeds_parseDate_(raw);
  if (!iso || iso.slice(0, 7) !== period) return '';
  var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) - 1));
  return d.getUTCFullYear() + '-' + pad2_(d.getUTCMonth() + 1) + '-' + pad2_(d.getUTCDate());
}
function feeds_otSame_(fresh, live) {
  var a = feeds_num_(fresh.OT_HOURS), b = feeds_num_(live.OT_HOURS);
  return feeds_str_(fresh.ELIGIBILITY).toUpperCase() === feeds_str_(live.ELIGIBILITY).toUpperCase() &&
    (isNaN(a) ? 0 : a) === (isNaN(b) ? 0 : b) &&
    feeds_str_(fresh.EXCEPTION_REASON) === feeds_str_(live.EXCEPTION_REASON);
}
/**
 * Re-sync planner (pure). existing = INPUT_OT row objects ({_row, ...}); fresh = rows produced by mapOtRows for the
 * period. Only rows written by the normalizer (NORMALIZER_VERSION set, OT_KEY set, not HR_MANUAL, not already
 * SUPERSEDED) can be superseded; legacy Apr-Aug rows and manual HR rows are never touched.
 * A live row whose OT_KEY is in fresh with identical hours/eligibility/reason is kept (idempotent re-run);
 * every other live row is superseded and every unmatched fresh row is appended.
 * @returns {{supersede:Array, append:Array, unchanged:number}}
 */
function feeds_planOtResync(existing, fresh, period) {
  var freshByKey = {};
  (fresh || []).forEach(function (f) { freshByKey[f.OT_KEY] = f; });
  var matched = {}, supersede = [], unchanged = 0;
  (existing || []).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    if (!feeds_str_(r.NORMALIZER_VERSION) || !feeds_str_(r.OT_KEY)) return;
    if (feeds_str_(r.SOURCE_REF).toUpperCase() === 'HR_MANUAL') return;
    if (feeds_str_(r.ELIGIBILITY).toUpperCase() === 'SUPERSEDED') return;
    var f = freshByKey[feeds_str_(r.OT_KEY)];
    if (f && !matched[f.OT_KEY] && feeds_otSame_(f, r)) { matched[f.OT_KEY] = true; unchanged++; return; }
    supersede.push(r);
  });
  var append = (fresh || []).filter(function (f) { return !matched[f.OT_KEY]; });
  return { supersede: supersede, append: append, unchanged: unchanged };
}
/** Cell updates that mark a live INPUT_OT row SUPERSEDED. Hours are zeroed (Monthly OT Report SUMIFS ignores ELIGIBILITY) and preserved in the reason. */
function feeds_supersedeValues(row, stamp) {
  var h = feeds_str_(row.OT_HOURS);
  return { ELIGIBILITY: 'SUPERSEDED', OT_HOURS: 0,
    EXCEPTION_REASON: 'SUPERSEDED_BY_RESYNC ' + (stamp || '') + ' | WAS=' + (feeds_str_(row.ELIGIBILITY) || 'VALID') +
      (h ? ' | ORIGINAL_OT_HOURS=' + h : '') };
}
// ================================================================ canteen / efficiency mapping (pure)
function feeds_latestPerKey_(items) {
  var best = {};
  items.forEach(function (it) {
    var cur = best[it.key];
    if (!cur || it.ts > cur.ts || (it.ts === cur.ts && it.i > cur.i)) best[it.key] = it;
  });
  return best;
}
function feeds_commonCols_(idx) {
  return {
    ts: feeds_col_(idx, ['timestamp']),
    month: feeds_col_(idx, ['payrollmonth', 'period', 'month']),
    emp: feeds_col_(idx, ['employeeid', 'empid']),
    subType: feeds_col_(idx, ['submissiontype', 'correctiontype']),
    prevRef: feeds_col_(idx, ['previoussubmissionreference', 'priorresponsereference', 'previousreference'], ['previous', 'prior']),
    reason: feeds_col_(idx, ['correctionreason'], ['correctionreason'])
  };
}
/**
 * Canteen form responses -> INPUT_CANTEEN rows. Latest response per PERIOD|EMP_ID wins; a latest response that
 * fails validation yields an exception (no fallback to an older one). Manual HR rows are never touched here.
 * @returns {{valid:Array, exceptions:Array, skippedExisting:number, missingColumns:Array}}
 */
function mapCanteenRows(headerRow, rows, period, roster, existingRefs, opts) {
  parsePeriod(period);
  opts = opts || {};
  var firstRow = opts.firstRow || 2;
  var idx = feeds_headerIndex_(headerRow);
  var c = feeds_commonCols_(idx);
  c.amount = feeds_col_(idx, ['deductionamountinr', 'deductionamount', 'amountinr', 'amount'], ['amount']);
  var out = { valid: [], exceptions: [], skippedExisting: 0, missingColumns: [] };
  ['month', 'emp', 'amount'].forEach(function (k) { if (c[k] < 0) out.missingColumns.push(k); });
  if (out.missingColumns.length) return out;
  var have = feeds_keySet_(existingRefs), rosterMap = feeds_rosterMap_(roster);
  var items = [];
  rows.forEach(function (row, i) {
    if (feeds_parsePeriodLoose_(feeds_cell_(row, c.month)) !== period) return;
    var emp = feeds_empId_(feeds_cell_(row, c.emp));
    if (!emp) return;
    items.push({ i: i, row: row, emp: emp, key: period + '|' + emp, ts: feeds_ts_(feeds_cell_(row, c.ts)) });
  });
  var best = feeds_latestPerKey_(items);
  Object.keys(best).sort().forEach(function (k) {
    var it = best[k], row = it.row;
    var ref = FEEDS_CANTEEN_TAB + '!' + (firstRow + it.i);
    if (have[ref]) { out.skippedExisting++; return; }
    var amount = feeds_num_(feeds_cell_(row, c.amount));
    var reason = '';
    if (!rosterMap[it.emp]) reason = 'UNKNOWN_OR_INACTIVE_EMP_ID';
    else if (isNaN(amount)) reason = 'AMOUNT_NOT_NUMERIC';
    else if (amount < 0) reason = 'AMOUNT_NEGATIVE';
    else if (/correction/i.test(feeds_str_(feeds_cell_(row, c.subType))) && !feeds_str_(feeds_cell_(row, c.prevRef))) {
      reason = 'CORRECTION_WITHOUT_REFERENCE';
    }
    var o = { PAYROLL_MONTH: period, EMP_ID: it.emp, AMOUNT_INR: reason ? '' : amount, SOURCE: 'FORM_CANTEEN',
      SOURCE_REF: ref, KEY: k, STATUS: reason ? 'EXCEPTION' : 'VALID', ENTERED_AT: opts.enteredAt || '',
      REMARKS: reason || feeds_str_(feeds_cell_(row, c.reason)) };
    (reason ? out.exceptions : out.valid).push(o);
  });
  return out;
}
/**
 * Efficiency form responses -> INPUT_EFFICIENCY rows, per employee (the ALL_WORKERS blanket convention is retired:
 * such a row becomes an ALL_WORKERS_NOT_SUPPORTED exception).
 * @returns {{valid:Array, exceptions:Array, skippedExisting:number, missingColumns:Array}}
 */
function mapEfficiencyRows(headerRow, rows, period, roster, existingRefs, opts) {
  parsePeriod(period);
  opts = opts || {};
  var firstRow = opts.firstRow || 2;
  var idx = feeds_headerIndex_(headerRow);
  var c = feeds_commonCols_(idx);
  c.pct = feeds_col_(idx, ['productionefficiencypercent', 'efficiencyachieved', 'efficiencypct', 'efficiency'], ['efficiency']);
  c.days = feeds_col_(idx, ['physicalpresentdaysoptional', 'physicalpresentdays', 'applicabledays', 'eligibledays'],
    ['physicalpresent', 'applicabledays']);
  var out = { valid: [], exceptions: [], skippedExisting: 0, missingColumns: [] };
  ['month', 'emp', 'pct'].forEach(function (k) { if (c[k] < 0) out.missingColumns.push(k); });
  if (out.missingColumns.length) return out;
  var have = feeds_keySet_(existingRefs), rosterMap = feeds_rosterMap_(roster);
  var items = [];
  rows.forEach(function (row, i) {
    if (feeds_parsePeriodLoose_(feeds_cell_(row, c.month)) !== period) return;
    var emp = feeds_effKey_(feeds_cell_(row, c.emp));
    if (!emp) return;
    items.push({ i: i, row: row, emp: emp, key: period + '|' + emp, ts: feeds_ts_(feeds_cell_(row, c.ts)) });
  });
  var best = feeds_latestPerKey_(items);
  Object.keys(best).sort().forEach(function (k) {
    var it = best[k], row = it.row;
    var ref = FEEDS_EFFICIENCY_TAB + '!' + (firstRow + it.i);
    if (have[ref]) { out.skippedExisting++; return; }
    var pct = feeds_num_(feeds_cell_(row, c.pct));
    var daysRaw = feeds_cell_(row, c.days);
    var days = (daysRaw === '' || daysRaw == null) ? '' : feeds_num_(daysRaw);
    var reason = '';
    var r = rosterMap[it.emp];
    if (feeds_isBlanketKey_(it.emp)) reason = 'ALL_WORKERS_NOT_SUPPORTED';
    else if (!r) reason = 'UNKNOWN_OR_INACTIVE_EMP_ID';
    else if (r.PAYROLL_CATEGORY && (categoryMethod(r.PAYROLL_CATEGORY) || r.PAYROLL_CATEGORY) !== POP.PERMANENT_WORKER) reason = 'NOT_A_PERMANENT_WORKER';
    if (!reason) {
      if (isNaN(pct)) reason = 'EFFICIENCY_NOT_NUMERIC';
      else if (pct < 0 || pct > 100) reason = 'EFFICIENCY_OUT_OF_RANGE';
      else if (days !== '' && (isNaN(days) || days < 0 || days > 31)) reason = 'PHYSICAL_DAYS_INVALID';
      else if (/correction/i.test(feeds_str_(feeds_cell_(row, c.subType))) && !feeds_str_(feeds_cell_(row, c.prevRef))) {
        reason = 'CORRECTION_WITHOUT_REFERENCE';
      }
    }
    var o = { PAYROLL_MONTH: period, EMP_ID: it.emp, EFFICIENCY_PCT: reason ? '' : pct,
      PHYSICAL_PRESENT_DAYS_OVERRIDE: reason ? '' : days, SOURCE: 'FORM_EFFICIENCY', SOURCE_REF: ref, KEY: k,
      STATUS: reason ? 'EXCEPTION' : 'VALID', ENTERED_AT: opts.enteredAt || '',
      REMARKS: reason || feeds_str_(feeds_cell_(row, c.reason)) };
    (reason ? out.exceptions : out.valid).push(o);
  });
  return out;
}
// ================================================================ engine-facing readers (pure)
function feeds_add_(map, id, n) { map[id] = (map[id] || 0) + n; }
/**
 * Payable OT hours per EMP_ID for the period, from two kinds of INPUT_OT rows:
 *  1. rows written by syncOtFromForm: NORMALIZER_VERSION set, ELIGIBILITY = VALID (SUPERSEDED / EXCEPTION never count);
 *  2. manual HR rows (e.g. CON##/BUNG## employees who are not on the OT form): SOURCE_REF (column D) = HR_MANUAL,
 *     APPROVAL_STATUS = APPROVED, period >= MIN_PERIOD, not EXCEPTION/SUPERSEDED.
 * Legacy Apr-Aug rows (no NORMALIZER_VERSION, not HR_MANUAL) are never counted.
 */
function sumOtHours(rows, period) {
  var out = {};
  (rows || []).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    var elig = feeds_str_(r.ELIGIBILITY).toUpperCase();
    var st = feeds_str_(r.APPROVAL_STATUS).toUpperCase();
    if (feeds_str_(r.SOURCE_REF).toUpperCase() === 'HR_MANUAL') {
      if (period < HROS_MIN_PERIOD_FLOOR) return;
      if (st !== 'APPROVED') return;
      if (elig === 'EXCEPTION' || elig === 'SUPERSEDED') return;
    } else {
      if (elig !== 'VALID') return;
      if (!feeds_str_(r.NORMALIZER_VERSION)) return;
      if (st && st !== 'APPROVED') return;
    }
    var h = feeds_num_(r.OT_HOURS);
    if (isNaN(h) || h <= 0) return;
    feeds_add_(out, feeds_empId_(r.EMP_ID), h);
  });
  return out;
}
/**
 * Latest row per key (ENTERED_AT, then position) of the period. EXCEPTION rows take part: when the latest response
 * for an employee is invalid there is NO fallback to an older valid one (the caller sees best[k].invalid).
 */
function feeds_latestRows_(rows, period, keyFn) {
  var best = {};
  (rows || []).forEach(function (r, i) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    var st = feeds_str_(r.STATUS).toUpperCase();
    var k = keyFn(r);
    if (!k) return;
    var it = { r: r, ts: feeds_ts_(r.ENTERED_AT), i: i, invalid: !!st && st !== 'VALID' };
    var cur = best[k];
    if (!cur || it.ts > cur.ts || (it.ts === cur.ts && it.i > cur.i)) best[k] = it;
  });
  return best;
}
/** [{EMP_ID, reason, sourceRef}] for keys whose LATEST row of the period is an EXCEPTION (canteen / efficiency). */
function feeds_currentExceptions(rows, period, keyFn) {
  var best = feeds_latestRows_(rows, period, keyFn || function (r) { return feeds_empId_(r.EMP_ID); });
  return Object.keys(best).filter(function (k) { return best[k].invalid; }).sort().map(function (k) {
    var r = best[k].r;
    return { EMP_ID: feeds_empId_(r.EMP_ID), reason: feeds_str_(r.REMARKS), sourceRef: feeds_str_(r.SOURCE_REF) };
  });
}
function canteenExceptions(rows, period) { return feeds_currentExceptions(rows, period); }
function efficiencyExceptions(rows, period) { return feeds_currentExceptions(rows, period, function (r) { return feeds_effKey_(r.EMP_ID); }); }
/** {EMP_ID: amount} - latest row per PERIOD|EMP_ID wins (form or HR_MANUAL); an invalid latest row yields nothing. */
function canteenByEmp(rows, period) {
  var best = feeds_latestRows_(rows, period, function (r) { return feeds_empId_(r.EMP_ID); });
  var out = {};
  Object.keys(best).forEach(function (id) {
    if (best[id].invalid) return;
    var a = feeds_num_(best[id].r.AMOUNT_INR);
    if (!isNaN(a) && a >= 0) out[id] = a;
  });
  return out;
}
/**
 * {EMP_ID: {pct, physicalDaysOverride, source}} for workerIds, per employee only (no blanket row). An employee with no
 * usable latest row is simply absent (the calculation then pays no production allowance and warns).
 */
function efficiencyByEmp(rows, period, workerIds) {
  var best = feeds_latestRows_(rows, period, function (r) { return feeds_effKey_(r.EMP_ID); });
  var out = {};
  (workerIds || []).forEach(function (raw) {
    var id = feeds_empId_(raw);
    var it = best[id];
    if (!it || it.invalid) return;
    var pct = feeds_num_(it.r.EFFICIENCY_PCT);
    if (isNaN(pct)) return;
    var d = feeds_num_(it.r.PHYSICAL_PRESENT_DAYS_OVERRIDE);
    out[id] = { pct: pct, physicalDaysOverride: isNaN(d) ? null : d, source: 'EMP' };
  });
  return out;
}
function feeds_approvedRows_(rows, period) {
  return (rows || []).filter(function (r) {
    return normalizePeriod(r.PAYROLL_MONTH) === period && feeds_str_(r.APPROVAL_STATUS).toUpperCase() === 'APPROVED';
  });
}
function feeds_sumApproved_(rows, period, col) {
  var out = {};
  feeds_approvedRows_(rows, period).forEach(function (r) {
    var n = feeds_num_(r[col]);
    if (isNaN(n)) return;
    feeds_add_(out, feeds_empId_(r.EMP_ID), n);
  });
  return out;
}
/** {EMP_ID: RECOVERY_THIS_MONTH_INR} from APPROVED INPUT_ADVANCE rows (multiple advances sum). */
function advanceByEmp(rows, period) { return feeds_sumApproved_(rows, period, 'RECOVERY_THIS_MONTH_INR'); }
/**
 * Advance checks on APPROVED rows of the period: [{EMP_ID, severity, code, message}].
 *  - WARN  ADVANCE_RECOVERY_EXCEEDS_BALANCE: RECOVERY_THIS_MONTH_INR > OPENING_BALANCE_INR (when both numbers exist)
 *  - BLOCKER ADVANCE_DUPLICATE_LEDGER_REFERENCE: the same ACCOUNTS_LEDGER_REFERENCE twice for one EMP_ID and period
 */
function advanceIssues(rows, period) {
  var out = [], seen = {}, dupDone = {};
  feeds_approvedRows_(rows, period).forEach(function (r) {
    var id = feeds_empId_(r.EMP_ID);
    var rec = feeds_num_(r.RECOVERY_THIS_MONTH_INR), open = feeds_num_(r.OPENING_BALANCE_INR);
    if (!isNaN(rec) && !isNaN(open) && rec > open) {
      out.push({ EMP_ID: id, severity: 'WARN', code: 'ADVANCE_RECOVERY_EXCEEDS_BALANCE',
        message: 'Advance recovery ' + rec + ' exceeds opening balance ' + open });
    }
    var ref = feeds_str_(r.ACCOUNTS_LEDGER_REFERENCE).toUpperCase();
    if (!ref) return;
    var k = id + '|' + ref;
    if (seen[k] && !dupDone[k]) {
      dupDone[k] = true;
      out.push({ EMP_ID: id, severity: 'BLOCKER', code: 'ADVANCE_DUPLICATE_LEDGER_REFERENCE',
        message: 'ACCOUNTS_LEDGER_REFERENCE ' + ref + ' appears more than once for ' + id + ' in ' + period });
    }
    seen[k] = true;
  });
  return out;
}
var FEEDS_SOCIETY_COMPONENTS = ['GENERAL_EMI_INR', 'EMERGENCY_EMI_INR', 'EDUCATION_EMI_INR', 'SHARES_OTHER_INR'];
/**
 * One APPROVED INPUT_SOCIETY row -> {total, mismatch, components}. total = TOTAL_RECOVERY_INR when present, else the
 * sum of the four component columns (blank = 0; NaN when nothing usable). Both present and different -> mismatch.
 */
function feeds_societyRowTotal_(r) {
  var comp = 0, anyComp = false;
  FEEDS_SOCIETY_COMPONENTS.forEach(function (c) {
    var n = feeds_num_(r[c]);
    if (!isNaN(n)) { comp += n; anyComp = true; }
  });
  var tot = feeds_num_(r.TOTAL_RECOVERY_INR);
  if (!isNaN(tot)) return { total: tot, components: anyComp ? comp : null, mismatch: anyComp && Math.abs(tot - comp) > 0.005 };
  return { total: anyComp ? comp : NaN, components: anyComp ? comp : null, mismatch: false };
}
/** {EMP_ID: recovery} from APPROVED INPUT_SOCIETY rows: TOTAL_RECOVERY_INR, or the component sum when the total is blank. */
function societyByEmp(rows, period) {
  var out = {};
  feeds_approvedRows_(rows, period).forEach(function (r) {
    var t = feeds_societyRowTotal_(r).total;
    if (isNaN(t)) return;
    feeds_add_(out, feeds_empId_(r.EMP_ID), t);
  });
  return out;
}
/** WARN SOCIETY_TOTAL_MISMATCH where TOTAL_RECOVERY_INR and the component sum are both present and differ. */
function societyIssues(rows, period) {
  var out = [];
  feeds_approvedRows_(rows, period).forEach(function (r) {
    var t = feeds_societyRowTotal_(r);
    if (t.mismatch) {
      out.push({ EMP_ID: feeds_empId_(r.EMP_ID), severity: 'WARN', code: 'SOCIETY_TOTAL_MISMATCH',
        message: 'TOTAL_RECOVERY_INR ' + t.total + ' differs from the component sum ' + t.components + ' (total is used)' });
    }
  });
  return out;
}
/** Pure: form-response event namedValues ({header: [value]}) -> 'YYYY-MM' of the "Payroll Month" answer, or ''. */
function feeds_periodFromNamedValues(namedValues) {
  var nv = namedValues || {};
  var k = Object.keys(nv).filter(function (n) { return /payroll\s*month|^period$/i.test(String(n).trim()); })[0];
  if (k === undefined) return '';
  var v = nv[k];
  if (Array.isArray(v)) v = v[0];
  return feeds_parsePeriodLoose_(v);
}
// ================================================================ sheet-touching entry points
function feeds_isPasswordHeader_(h) { return feeds_norm_(h).indexOf('password') >= 0; }
/** Throws if any selected header is a password column. */
function feeds_assertNoPassword_(headers, cols) {
  cols.forEach(function (c) {
    if (feeds_isPasswordHeader_(headers[c])) throw new Error('Refusing to read password column ' + (c + 1));
  });
}
/**
 * Pure: pick columns by header name. defs=[{key, names, required}]. Password headers are never eligible. When a
 * header name repeats (stale duplicate columns from a re-edited form) the LAST occurrence wins - see
 * feeds_headerIndex_.
 * Returns {cols:[0-based indexes, unique], missing:[keys]}.
 */
function feeds_selectColumns_(headers, defs) {
  var idx = {};
  headers.forEach(function (h, i) {
    var k = feeds_norm_(h);
    if (k && !feeds_isPasswordHeader_(h)) idx[k] = i;
  });
  var cols = [], missing = [];
  defs.forEach(function (d) {
    var at = feeds_col_(idx, d.names);
    if (at < 0) { if (d.required) missing.push(d.key); return; }
    if (cols.indexOf(at) < 0) cols.push(at);
  });
  cols.sort(function (a, b) { return a - b; });
  feeds_assertNoPassword_(headers, cols);
  return { cols: cols, missing: missing };
}
/** Reads row 1 only, then each selected column individually; zips into {header, rows} (selected columns only). */
function feeds_readColumns_(sheet, defs) {
  var lc = sheet.getLastColumn(), lr = sheet.getLastRow();
  if (lc < 1) return { header: [], rows: [], missing: defs.filter(function (d) { return d.required; }).map(function (d) { return d.key; }) };
  var headers = sheet.getRange(1, 1, 1, lc).getValues()[0];
  var sel = feeds_selectColumns_(headers, defs);
  var header = sel.cols.map(function (c) { return headers[c]; });
  var rows = [];
  if (!sel.missing.length && lr >= 2) {
    var data = sel.cols.map(function (c) { return sheet.getRange(2, c + 1, lr - 1, 1).getValues(); });
    for (var r = 0; r < lr - 1; r++) rows.push(data.map(function (col) { return col[r][0]; }));
  }
  return { header: header, rows: rows, missing: sel.missing };
}
var FEEDS_OT_DEFS = [
  { key: 'Timestamp', names: ['timestamp'] },
  { key: 'Submission Type', names: ['submissiontype'], required: true },
  { key: 'EMP ID', names: ['empid', 'employeeid', 'employeecode'], required: true },
  { key: 'Date Of OT', names: ['dateofot', 'otdate'], required: true },
  { key: 'OT Hours', names: ['othours', 'overtimehours'], required: true },
  { key: 'Approval Decision', names: ['approvaldecision', 'decision'], required: true },
  { key: 'Case No', names: ['caseno', 'caseid', 'casenumber'] }
];
/** Whole non-password columns of a form-response tab, read column by column. */
function feeds_readFormColumns_(sheet) {
  var lc = sheet.getLastColumn();
  if (lc < 1) return { header: [], rows: [], missing: [] };
  var headers = sheet.getRange(1, 1, 1, lc).getValues()[0];
  var defs = [];
  headers.forEach(function (h, i) {
    if (feeds_norm_(h) && !feeds_isPasswordHeader_(h)) defs.push({ key: 'c' + i, names: [feeds_norm_(h)] });
  });
  return feeds_readColumns_(sheet, defs);
}
function feeds_lockedPops_(period) {
  var st = getPeriodStatusMap(period), locked = {};
  populationList().forEach(function (p) { if (st[p] === PERIOD_STATUS.LOCKED) locked[p] = true; });
  return locked;
}
/** (population, empId) -> true when that employee is frozen by a lock (held-and-unlocked employees of a locked run stay open). */
function feeds_lockedFn_(period) { return lockScope_(period).isLocked; }
function feeds_toast_(msg) {
  try { SpreadsheetApp.getActiveSpreadsheet().toast(msg, 'HR OS', 5); } catch (e) { /* not in UI context */ }
}
function feeds_existingValues_(tab, col) {
  var set = {};
  readObjects(tab).forEach(function (r) { var v = feeds_str_(r[col]); if (v) set[v] = true; });
  return set;
}
/** Pure: pending OT events -> {population: count}. Events of unknown/inactive EMP_IDs go under UNKNOWN (only when > 0). */
function feeds_pendingByPopulation(pendingEmpIds, popOf) {
  var out = {};
  populationList().forEach(function (p) { out[p] = 0; });
  var unknown = 0;
  (pendingEmpIds || []).forEach(function (id) {
    var p = popOf[feeds_empId_(id)];
    if (p && p in out) out[p]++; else unknown++;
  });
  if (unknown > 0) out.UNKNOWN = unknown;
  return out;
}
/** Pure: JSON text of OT_PENDING_<period> -> {population: count}; blank/invalid -> {}. */
function feeds_parsePendingOt(raw) {
  try {
    var o = JSON.parse(String(raw == null ? '' : raw));
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  } catch (e) { return {}; }
}
/**
 * Name of the LOCAL tab syncOtFromForm reads when no external spreadsheet is configured: PAYROLL_CONTROL OT_SOURCE_TAB
 * (seeded OT_FORM_RESPONSES) when that tab exists, else the legacy Overtime_Form tab, else ''.
 */
function feeds_localOtTabName_() {
  try {
    if (String(getControl('OT_SOURCE_SPREADSHEET_ID', '')).trim()) return '';
    var want = String(getControl('OT_SOURCE_TAB', '')).trim() || FEEDS_OT_LOCAL_TAB;
    if (getSheet(want)) return want;
    return getSheet(FEEDS_OT_TAB) ? FEEDS_OT_TAB : '';
  } catch (e) { return ''; }
}
/**
 * Opens the OT source. Default: a LOCAL tab of this spreadsheet (the OT form is linked into it) named by
 * PAYROLL_CONTROL OT_SOURCE_TAB (seeded OT_FORM_RESPONSES); if that tab is absent the legacy Overtime_Form tab is used.
 * Only when OT_SOURCE_SPREADSHEET_ID is set (seeded blank) is an external response spreadsheet opened
 * (SpreadsheetApp.openById) and OT_SOURCE_TAB (default "Form Responses 1") read there.
 */
function feeds_openOtSource_() {
  var id = String(getControl('OT_SOURCE_SPREADSHEET_ID', '')).trim();
  var tab = String(getControl('OT_SOURCE_TAB', '')).trim();
  if (!id) {
    var local = tab || FEEDS_OT_LOCAL_TAB;
    var sheet = getSheet(local) || getSheet(FEEDS_OT_TAB);
    if (!sheet) throw new Error('OT source tab not found: neither "' + local + '" nor "' + FEEDS_OT_TAB + '" exists (PAYROLL_CONTROL OT_SOURCE_TAB)');
    return { sheet: sheet, label: sheet.getName() };
  }
  tab = tab || FEEDS_OT_EXTERNAL_TAB;
  var ss;
  try { ss = SpreadsheetApp.openById(id); } catch (e) {
    throw new Error('Cannot open the OT source spreadsheet (OT_SOURCE_SPREADSHEET_ID): ' + (e && e.message ? e.message : e));
  }
  var ext = ss.getSheetByName(tab);
  if (!ext) throw new Error('OT source spreadsheet has no tab "' + tab + '" (OT_SOURCE_TAB)');
  return { sheet: ext, label: 'external:' + tab };
}
/**
 * Pure: the payroll period an OT date belongs to. Default = its calendar month; when the NEXT month has an
 * OT_WINDOW_START_<next> override that starts on or before the date (the September catch-up from 26-Aug) the date belongs
 * to that next period. '' when the date is not a valid date.
 */
function feeds_otPeriodForDate(dateIso, controlMap) {
  var iso = feeds_parseDate_(dateIso);
  if (!iso) return '';
  var cal = iso.slice(0, 7), p = parsePeriod(cal);
  var next = p.month === 12 ? (p.year + 1) + '-01' : p.year + '-' + pad2_(p.month + 1);
  var raw = controlMap ? controlMap['OT_WINDOW_START_' + next] : '';
  if (raw !== '' && raw != null) {
    var start = feeds_parseDate_(raw);
    if (start && start <= iso) return next;
  }
  return cal;
}
/** Period of the OT event in one row of the OT source tab (reads the header row and the single Date Of OT cell); '' if unusable or before MIN_PERIOD. */
function feeds_otPeriodOfRow_(sheet, rowNum) {
  var lc = sheet.getLastColumn();
  if (lc < 1) return '';
  var headers = sheet.getRange(1, 1, 1, lc).getValues()[0];
  var col = -1;
  headers.forEach(function (h, i) { if (['dateofot', 'otdate'].indexOf(feeds_norm_(h)) >= 0) col = i; }); // last match wins
  if (col < 0) return '';
  var period = feeds_otPeriodForDate(sheet.getRange(rowNum, col + 1, 1, 1).getValues()[0][0], readControlMap());
  if (!period) return '';
  try { guardPeriod_(period); } catch (e) { return ''; }
  return period;
}
/**
 * Sync approved OT events for the period from the OT source (needed columns only, never password columns) into
 * INPUT_OT. Re-sync reflects the latest decision: previously written normalizer rows of the period that no longer
 * match are marked ELIGIBILITY=SUPERSEDED (cell updates) and the fresh set is appended; identical rows are kept.
 * The window is the calendar month of the OT date unless OT_WINDOW_START_<period> moves its start.
 */
function syncOtFromForm(period) {
  guardPeriod_(period);
  var src = feeds_openOtSource_();
  var sheet = src.sheet;
  if (sheet.getLastRow() < 2) {
    setControl('OT_PENDING_' + period, JSON.stringify(feeds_pendingByPopulation([], {})), 'pending OT events per population; written by OT sync');
    return { period: period, written: 0, message: 'OT source is empty' };
  }
  var block = feeds_readColumns_(sheet, FEEDS_OT_DEFS); // header row, then only the needed columns
  if (block.missing.length) throw new Error('OT source is missing required column(s): ' + block.missing.join(', '));
  var header = block.header, rows = block.rows;
  var roster = buildRoster(period);
  var popOf = {};
  roster.forEach(function (r) { popOf[r.EMP_ID.toUpperCase()] = r.PAYROLL_CATEGORY; });
  var win = feeds_otWindow(period, readControlMap());
  var res = mapOtRows(header, rows, period, roster, {}, { firstRow: 2, enteredAt: nowIso_(),
    windowStart: win.start, windowEnd: win.end });
  if (res.missingColumns.length) throw new Error('OT source is missing required column(s): ' + res.missingColumns.join(', '));
  var isLockedEmp = feeds_lockedFn_(period);
  var lockedSkipped = 0;
  function open(o) {
    var pop = popOf[String(o.EMP_ID).toUpperCase()];
    if (pop && isLockedEmp(pop, o.EMP_ID)) { lockedSkipped++; return false; }
    return true;
  }
  var fresh = res.valid.concat(res.exceptions).filter(open);
  var existing = readObjects(TABS.INPUT_OT).filter(function (r) {
    var pop = popOf[String(r.EMP_ID).toUpperCase()];
    return !(pop && isLockedEmp(pop, r.EMP_ID));
  });
  var plan = feeds_planOtResync(existing, fresh, period);
  var stamp = nowIso_();
  // supersede first: if the append fails the sheet under-pays (visible, re-run fixes) rather than double counts
  updateRows(TABS.INPUT_OT, plan.supersede.map(function (r) { return { row: r._row, values: feeds_supersedeValues(r, stamp) }; }));
  if (plan.append.length) appendObjects(TABS.INPUT_OT, plan.append, { textHeaders: ['OT_KEY', 'OT_DATE', 'DATE_RANGE'] });
  var newValid = plan.append.filter(function (o) { return o.ELIGIBILITY === 'VALID'; });
  var summary = { period: period, source: src.label, window: win.start + '..' + win.end, windowOverridden: win.overridden,
    validWritten: newValid.length,
    exceptionsWritten: plan.append.length - newValid.length, superseded: plan.supersede.length, unchanged: plan.unchanged,
    revokedByRejection: res.revokedCount, correctedApprovals: res.correctedCount,
    pending: res.pendingCount, duplicatesSkipped: res.duplicateSkipped, lockedSkipped: lockedSkipped,
    validHours: newValid.reduce(function (t, o) { return t + o.OT_HOURS; }, 0) };
  // remember pending (not yet approved/rejected) OT events per population so readiness can WARN
  summary.pendingByPopulation = feeds_pendingByPopulation(res.pendingEmpIds, popOf);
  setControl('OT_PENDING_' + period, JSON.stringify(summary.pendingByPopulation), 'pending OT events per population; written by OT sync');
  audit('OT_SYNC', period, '', summary);
  feeds_toast_('OT sync: ' + summary.validWritten + ' new valid, ' + summary.superseded + ' superseded, ' +
    summary.exceptionsWritten + ' exception(s), ' + res.pendingCount + ' pending');
  return summary;
}
function feeds_syncForm_(period, tab, target, mapper, name, action) {
  guardPeriod_(period);
  var sheet = getSheet(tab);
  if (!sheet) throw new Error('Missing tab ' + tab);
  var block = feeds_readFormColumns_(sheet);
  var roster = buildRoster(period);
  // only VALID rows make a response "already imported"; an EXCEPTION is re-evaluated on every sync (so fixing the
  // cause, e.g. the master, clears it) and only re-written when it is a new problem
  var refs = {}, excKeys = {};
  readObjects(target).forEach(function (r) {
    var ref = feeds_str_(r.SOURCE_REF), st = feeds_str_(r.STATUS).toUpperCase();
    if (!ref) return;
    if (st === 'EXCEPTION') excKeys[ref + '|' + feeds_str_(r.REMARKS)] = true; else refs[ref] = true;
  });
  var res = mapper(block.header, block.rows, period, roster, refs, { firstRow: 2, enteredAt: nowIso_() });
  if (res.missingColumns.length) throw new Error(tab + ' is missing required column(s): ' + res.missingColumns.join(', '));
  res.exceptions = res.exceptions.filter(function (o) {
    if (excKeys[o.SOURCE_REF + '|' + o.REMARKS]) { res.skippedExisting++; return false; }
    return true;
  });
  var isLockedEmp = feeds_lockedFn_(period), popOf = {};
  roster.forEach(function (r) { popOf[r.EMP_ID.toUpperCase()] = r.PAYROLL_CATEGORY; });
  var lockedSkipped = 0;
  function open(o) {
    var pop = popOf[o.EMP_ID];
    if (pop && isLockedEmp(pop, o.EMP_ID)) { lockedSkipped++; return false; }
    return true;
  }
  var toWrite = res.valid.concat(res.exceptions).filter(open);
  if (toWrite.length) appendObjects(target, toWrite, { textHeaders: ['KEY', 'SOURCE_REF'] });
  var summary = { period: period, feed: name, written: toWrite.length - res.exceptions.filter(open).length,
    exceptions: res.exceptions.filter(open).length, skippedExisting: res.skippedExisting, lockedSkipped: lockedSkipped };
  audit(action, period, '', summary);
  feeds_toast_(name + ' sync: ' + summary.written + ' written, ' + summary.exceptions + ' exception(s)');
  return summary;
}
function syncCanteenFromForm(period) {
  return feeds_syncForm_(period, FEEDS_CANTEEN_TAB, TABS.INPUT_CANTEEN, mapCanteenRows, 'CANTEEN', 'CANTEEN_SYNC');
}
function syncEfficiencyFromForm(period) {
  return feeds_syncForm_(period, FEEDS_EFFICIENCY_TAB, TABS.INPUT_EFFICIENCY, mapEfficiencyRows, 'EFFICIENCY', 'EFFICIENCY_SYNC');
}
// ===== 21_Leave.gs =====
/**
 * 21_Leave.gs - leave sync (DESIGN section 2, "Leave").
 * The leave application form lives in its OWN spreadsheet (its own approval process and yearly balances). It is read
 * READ-ONLY (SpreadsheetApp.openById, header-selective reads, password columns never selected) and normalised into the
 * controlled INPUT_LEAVE tab; the register derivation (12_Register.gs) then turns approved leave into EL / CL / SL /
 * C-Off / OD / LWP days. The same spreadsheet also holds the yearly leave balances printed on the payslip.
 *
 * Source layout (Leave_Applications): an event log. Employees add "Apply ..." rows; the approver later adds separate
 * "Approval (for admin use only)" rows (a new row, not an update) that repeat the employee / dates / type and carry the
 * decision. Most approvals have no Apply row in the log, so an approval is self-contained; an Apply row only links, by
 * EMP_ID + start + end + type (never by Case No, which is shared by different leaves).
 * Pure: mapLeaveRows, leave_window, leave_normalizeType, leave_planResync, leaveByEmp, leaveExceptions, leave_balanceColumns_.
 * Sheet-touching: syncLeaveFromSource, leaveAutoSync_, leave_readBalances_.
 */
var LEAVE_NORMALIZER_VERSION = 'LEAVE-1.0';
var LEAVE_MAX_SPAN_DAYS = 92;
var LEAVE_DEFAULT_TAB = 'Leave_Applications';
var LEAVE_DEFS = [
  { key: 'Timestamp', names: ['timestamp'] },
  { key: 'Submission Type', names: ['submissiontype'], required: true },
  { key: 'Employee ID', names: ['employeeid', 'empid', 'employeecode'], required: true },
  { key: 'Leave Start Date', names: ['leavestartdate', 'startdate', 'fromdate'], required: true },
  { key: 'Leave Start Date Half', names: ['leavestartdatehalf', 'startdatehalf'] },
  { key: 'Leave End Date', names: ['leaveenddate', 'enddate', 'todate'], required: true },
  { key: 'Leave End Date Half', names: ['leaveenddatehalf', 'enddatehalf'] },
  { key: 'Leave Type', names: ['leavetype'], required: true },
  { key: 'Approval Decision', names: ['approvaldecision', 'decision'], required: true },
  { key: 'Approved Number of days', names: ['approvednumberofdays', 'approveddays'] },
  { key: 'Case No', names: ['caseno', 'caseid', 'casenumber'] }
];
var LEAVE_BALANCE_TABS = { STAFF: 'Leave Databse Staff', PERMANENT_WORKER: 'Leave Dadabase PW', CONSULTANT: 'Leave Dadabase CON' };
var LEAVE_BALANCE_ALIASES = {
  EL: ['elavailable', 'elbalance', 'elavailablebalance', 'availableel', 'elavail'],
  CL: ['clavailable', 'clbalance', 'clavailablebalance', 'availablecl', 'clavail'],
  SL: ['slavailable', 'slbalance', 'slavailablebalance', 'availablesl', 'slavail']
};
var LEAVE_BALANCE_EMP_ALIASES = ['employeeid', 'empid', 'empcode', 'employeecode'];
var LEAVE_BALANCE_HEADER_SCAN_ROWS = 6;
// ================================================================ pure helpers
/**
 * 'Earned Leave (EL)', 'casual Leave (CL)', 'MEdical Leave (SL)', 'Outdoor Duty (OD)', 'Compensatory Off- C/Off',
 * 'Leave Without Pay (LWP)' -> EL | CL | SL | OD | COFF | LWP (case / spacing insensitive). Anything that does not
 * match exactly one type -> null (the caller raises an exception row).
 */
function leave_normalizeType(raw) {
  var s = String(raw == null ? '' : raw).toLowerCase().replace(/\s+/g, ' ').trim();
  if (!s) return null;
  var hits = [];
  if (/\bel\b|earned/.test(s)) hits.push('EL');
  if (/\bcl\b|casual/.test(s)) hits.push('CL');
  if (/\bsl\b|medical|sick/.test(s)) hits.push('SL');
  if (/\bod\b|outdoor/.test(s)) hits.push('OD');
  if (/c\s*\/\s*off|compensat/.test(s)) hits.push('COFF');
  if (/\blwp\b|without pay|loss of pay/.test(s)) hits.push('LWP');
  return hits.length === 1 ? hits[0] : null;
}
/**
 * Half-day flag cell -> 'FULL' | 'HALF' | 'UNKNOWN'. Blank = full day. SIDE-AWARE (side = 'START' | 'END'): the leave form's
 * flags are "First Half" / "Second Half" on both sides, meaning "leave begins at the start of the day (full first day)" /
 * "begins after lunch (half first day)" for the start date, and "runs to the end of the day (full last day)" / "ends at
 * lunch (half last day)" for the end date. So START "Second Half" = half, START "First Half" = full,
 * END "First Half" = half, END "Second Half" = full. Generic words (Half, Half Day, Yes, 0.5) mean half on either side.
 */
function leave_halfFlag_(v, side) {
  if (v == null || v === '') return 'FULL';
  if (v === true) return 'HALF';
  if (v === false) return 'FULL';
  if (typeof v === 'number') return v === 0 ? 'FULL' : (v === 0.5 ? 'HALF' : 'UNKNOWN');
  var s = String(v).toLowerCase().replace(/\s+/g, ' ').trim();
  if (!s) return 'FULL';
  if (/\bno\b|\bnot\b|^n$|^false$|^0$|^none$|^-$|full/.test(s)) return 'FULL';
  if (/^(second|2nd)\b/.test(s)) return side === 'END' ? 'FULL' : 'HALF';
  if (/^(first|1st)\b/.test(s)) return side === 'END' ? 'HALF' : 'FULL';
  if (/half|^yes$|^y$|^true$|^1$|^0\.5$/.test(s)) return 'HALF';
  return 'UNKNOWN';
}
/**
 * Leave window of a period (pure). Default = the CALENDAR month of the period (the leave sheet's own 26th-25th "Month" column
 * is never used). PAYROLL_CONTROL key LEAVE_WINDOW_START_<YYYY-MM> (ISO date) moves the start for that period only, e.g. the
 * one-time catch-up LEAVE_WINDOW_START_2026-09 = 2026-08-26 (August payroll counted leave only up to 25-Aug).
 * The window END is the month end, or the day before LEAVE_WINDOW_START_<next period> when that key starts inside this period
 * (LEAVE_WINDOW_START_2026-10 = 2026-09-26 ends September at 25-Sep so 26..30-Sep leave is counted once, in October).
 * @returns {{start:string, end:string, overridden:boolean}}
 */
function leave_window(period, controlMap) {
  parsePeriod(period);
  var start = periodStart(period), end = periodEnd(period), overridden = false;
  var key = 'LEAVE_WINDOW_START_' + period;
  var raw = controlMap ? controlMap[key] : '';
  if (raw !== '' && raw != null) {
    var iso = feeds_parseDate_(raw);
    if (!iso) throw new Error(key + ' must be a date (YYYY-MM-DD), got "' + raw + '"');
    if (iso > end) throw new Error(key + ' (' + iso + ') is after the end of the period ' + end);
    if (iso !== start) { start = iso; overridden = true; }
  }
  var cut = feeds_nextWindowCut_('LEAVE_WINDOW_START_', period, controlMap);
  if (cut && cut >= start && cut < end) { end = cut; overridden = true; }
  return { start: start, end: end, overridden: overridden };
}
function leave_addDays_(iso, n) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n));
  return d.getUTCFullYear() + '-' + pad2_(d.getUTCMonth() + 1) + '-' + pad2_(d.getUTCDate());
}
/** Inclusive ISO dates start..end (start <= end, span already checked by the caller). */
function leave_range_(start, end) {
  var out = [], d = start;
  while (d <= end) { out.push(d); d = leave_addDays_(d, 1); }
  return out;
}
function leave_r2_(x) { return Math.round(x * 100) / 100; }
/** Timestamp cell -> 'YYYY-MM' ('' if unusable). */
function leave_tsPeriod_(v) {
  var iso = feeds_parseDate_(v);
  return iso ? iso.slice(0, 7) : '';
}
/**
 * Pure. Leave source rows -> INPUT_LEAVE rows for ONE period.
 *  - Window: the calendar month of the period unless opts.window {start, end} moves it (LEAVE_WINDOW_START_<period>, see
 *    leave_window). The sheet's 26th-25th cycle / Month column is not used.
 *  - Groups: an approval is linked to an application ONLY by EMP_ID + start date + end date + normalized leave type. Case No is
 *    informational (kept in CASE_NO); it is shared by different leaves of one employee and is never a grouping key. The
 *    LATEST decisive row (Approved / Rejected, by timestamp then row) of a group wins; only Approved counts; a later Rejected
 *    revokes (counted, no exception). An Apply row that itself carries Approval Decision = Approved counts as approved.
 *  - Days: 'Approved Number of days' when present (it wins; the half-day flags are then ignored), otherwise computed from the
 *    dates with the side-aware half-day flags. Approved days are CALENDAR days including weekly offs (as the leave sheet
 *    deducts them); they are never rescaled and spread evenly over ALL dates of the range (no weekly-off / holiday exclusion);
 *    only the dates inside the window are counted. Multi-month leave is therefore split per date.
 *  - Exceptions (never counted): unknown employee, unknown leave type, unparseable / implausible dates, end before start,
 *    invalid or over-range approved days, unrecognised half-day flag (only when the days are computed from flags) or
 *    decision, and a date claimed by two DIFFERENT approved leaves of one employee for more than one day. Only groups that
 *    touch the window can raise exceptions.
 * @param {Array} headers selected header cells; @param {Array<Array>} rows zipped rows; @param {string} period
 * @param {Array} roster [{EMP_ID, PAYROLL_CATEGORY, SITE}]
 * @param {Object} [opts] {firstRow, enteredAt, sourceLabel, window {start, end}}
 * @returns {{valid:Array, exceptions:Array, pendingCount:number, revokedCount:number, missingColumns:Array}}
 */
function mapLeaveRows(headers, rows, period, roster, opts) {
  parsePeriod(period);
  opts = opts || {};
  var firstRow = opts.firstRow || 2, enteredAt = opts.enteredAt || '', label = opts.sourceLabel || 'LEAVE';
  var idx = feeds_headerIndex_(headers);
  var c = {};
  LEAVE_DEFS.forEach(function (d) { c[d.key] = feeds_col_(idx, d.names); });
  var out = { valid: [], exceptions: [], pendingCount: 0, revokedCount: 0, missingColumns: [] };
  LEAVE_DEFS.forEach(function (d) { if (d.required && c[d.key] < 0) out.missingColumns.push(d.key); });
  if (out.missingColumns.length) return out; // fail closed: nothing counted without the required headers
  var pStart = opts.window ? opts.window.start : periodStart(period), pEnd = opts.window ? opts.window.end : periodEnd(period);
  var rosterMap = feeds_rosterMap_(roster);
  var cell = function (row, key) { return feeds_cell_(row, c[key]); };
  var parsed = [];
  rows.forEach(function (row, i) {
    var emp = feeds_empId_(cell(row, 'Employee ID')), typeRaw = feeds_str_(cell(row, 'Submission Type'));
    if (!emp && !typeRaw) return; // empty template row
    var tn = feeds_norm_(typeRaw);
    var p = {
      i: i, srcRow: firstRow + i, emp: emp, typeRaw: typeRaw,
      kind: tn.indexOf('approval') >= 0 ? 'APPROVAL' : (tn.indexOf('apply') >= 0 ? 'APPLY' : 'OTHER'),
      ts: feeds_ts_(cell(row, 'Timestamp')), tsRaw: cell(row, 'Timestamp'),
      ltRaw: feeds_str_(cell(row, 'Leave Type')),
      start: feeds_parseDate_(cell(row, 'Leave Start Date')), end: feeds_parseDate_(cell(row, 'Leave End Date')),
      startRaw: feeds_str_(cell(row, 'Leave Start Date')), endRaw: feeds_str_(cell(row, 'Leave End Date')),
      startHalf: leave_halfFlag_(cell(row, 'Leave Start Date Half'), 'START'), endHalf: leave_halfFlag_(cell(row, 'Leave End Date Half'), 'END'),
      dec: feeds_str_(cell(row, 'Approval Decision')).toLowerCase(),
      decRaw: feeds_str_(cell(row, 'Approval Decision')),
      appDaysRaw: cell(row, 'Approved Number of days'),
      kase: feeds_str_(cell(row, 'Case No'))
    };
    p.type = leave_normalizeType(p.ltRaw);
    p.fb = p.emp + '|' + p.start + '|' + p.end + '|' + (p.type || p.ltRaw.toLowerCase());
    parsed.push(p);
  });
  function relevant(p) {
    var s = p.start, e = p.end;
    if (!s && !e) { var tp = leave_tsPeriod_(p.tsRaw); return !tp || tp === period; }
    if (s && e && e < s) return (s >= pStart && s <= pEnd) || (e >= pStart && e <= pEnd);
    var lo = s || e, hi = e || s;
    return lo <= pEnd && hi >= pStart;
  }
  var order = function (a, b) { return (a.ts - b.ts) || (a.i - b.i); };
  var problems = [];  // {p, reason, detail}
  function problem(p, reason, detail) { problems.push({ p: p, reason: reason, detail: detail || '' }); }
  // groups: ONLY EMP_ID + start + end + type (Case No never groups)
  var groups = {}, groupOrder = [];
  parsed.forEach(function (p) {
    if (p.kind === 'OTHER') return;
    var gid = p.fb;
    if (!groups[gid]) { groups[gid] = []; groupOrder.push(gid); }
    groups[gid].push(p);
  });
  var winners = [];
  groupOrder.forEach(function (gid) {
    var g = groups[gid].slice().sort(order);
    // a decisive row: Approved / Rejected on an approval row, or Approved / Rejected written on the application row itself
    var decisive = g.filter(function (p) { return p.dec === 'approved' || p.dec === 'rejected'; });
    var odd = g.filter(function (p) { return p.kind === 'APPROVAL' && p.dec && p.dec !== 'approved' && p.dec !== 'rejected'; });
    var lastD = decisive.length ? decisive[decisive.length - 1] : null;
    var lastOdd = odd.length ? odd[odd.length - 1] : null;
    if (lastOdd && (!lastD || order(lastOdd, lastD) > 0)) {
      if (relevant(lastOdd)) problem(lastOdd, 'UNRECOGNISED_DECISION', '"' + lastOdd.decRaw + '"');
      return;
    }
    if (!lastD) { if (relevant(g[g.length - 1])) out.pendingCount++; return; }
    if (!relevant(lastD)) return;
    if (lastD.dec === 'rejected') { out.revokedCount++; return; }
    winners.push(lastD);
  });
  winners.sort(function (a, b) {
    return a.emp < b.emp ? -1 : (a.emp > b.emp ? 1 : ((a.start < b.start ? -1 : (a.start > b.start ? 1 : 0)) || order(a, b)));
  });
  var used = {};
  winners.forEach(function (w) {
    var fail = function (reason, detail) { problem(w, reason, detail); };
    if (!w.emp) return fail('MISSING_EMP_ID');
    if (!rosterMap[w.emp]) return fail('UNKNOWN_OR_INACTIVE_EMP_ID');
    if (!w.type) return fail('UNKNOWN_LEAVE_TYPE', '"' + w.ltRaw + '"');
    if (!w.start) return fail('START_DATE_UNPARSEABLE', '"' + w.startRaw + '"');
    if (!w.end) return fail('END_DATE_UNPARSEABLE', '"' + w.endRaw + '"');
    if (w.end < w.start) return fail('END_BEFORE_START', w.start + '..' + w.end);
    if (w.start < '2020-01-01' || w.end > '2100-12-31') return fail('DATE_IMPLAUSIBLE', w.start + '..' + w.end);
    var spanCap = leave_addDays_(w.start, LEAVE_MAX_SPAN_DAYS + 1); // never enumerate a runaway range
    var dates = leave_range_(w.start, w.end < spanCap ? w.end : spanCap);
    if (dates.length > LEAVE_MAX_SPAN_DAYS) return fail('LEAVE_SPAN_TOO_LONG', dates.length + ' day(s) from ' + w.start);
    var approved = null;
    if (w.appDaysRaw !== '' && w.appDaysRaw != null) {
      approved = feeds_num_(w.appDaysRaw);
      if (isNaN(approved) || approved <= 0) return fail('APPROVED_DAYS_INVALID', '"' + w.appDaysRaw + '"');
      if (approved > dates.length) return fail('APPROVED_DAYS_EXCEED_RANGE', approved + ' > ' + dates.length + ' date(s)');
    } else if (w.startHalf === 'UNKNOWN' || w.endHalf === 'UNKNOWN') {
      return fail('HALF_DAY_FLAG_UNRECOGNISED');
    }
    // per-date share: approved days spread evenly over ALL calendar dates of the range; otherwise the flag weights
    var share = dates.map(function (d) {
      if (approved !== null) return approved / dates.length;
      var x = 1;
      if (d === w.start && w.startHalf === 'HALF') x = 0.5;
      if (d === w.end && w.endHalf === 'HALF') x = 0.5;
      return x;
    });
    var days = 0, clash = '';
    dates.forEach(function (d, k) {
      if (d < pStart || d > pEnd) return;
      var a = share[k];
      if (a <= 0) return;
      var u = used[w.emp + '|' + d] || 0;
      if (u + a > 1 + 1e-9 && !clash) clash = d;
      days += a;
    });
    if (clash) return fail('OVERLAPS_OTHER_LEAVE', 'on ' + clash);
    days = leave_r2_(days);
    if (days <= 0) return;
    dates.forEach(function (d, k) {
      if (d >= pStart && d <= pEnd) used[w.emp + '|' + d] = (used[w.emp + '|' + d] || 0) + share[k];
    });
    out.valid.push({ PAYROLL_MONTH: period, EMP_ID: w.emp, LEAVE_TYPE: w.type, DAYS: days, FROM_DATE: w.start, TO_DATE: w.end,
      SOURCE_REF: label + '!' + w.srcRow, CASE_NO: w.kase, KEY: w.emp + '|' + w.type + '|' + w.start + '|' + w.end, STATUS: 'VALID',
      EXCEPTION_REASON: '', NORMALIZER_VERSION: LEAVE_NORMALIZER_VERSION, ENTERED_AT: enteredAt });
  });
  problems.forEach(function (x) {
    var p = x.p;
    out.exceptions.push({ PAYROLL_MONTH: period, EMP_ID: p.emp, LEAVE_TYPE: p.type || p.ltRaw, DAYS: 0,
      FROM_DATE: p.start, TO_DATE: p.end, SOURCE_REF: label + '!' + p.srcRow, CASE_NO: p.kase,
      KEY: p.emp + '|' + (p.type || 'RAW') + '|' + (p.start || 'NODATE') + '|' + (p.end || 'NODATE') + '|R' + p.srcRow,
      STATUS: 'EXCEPTION', EXCEPTION_REASON: x.reason + (x.detail ? ' | ' + x.detail : '') +
        (p.appDaysRaw !== '' && p.appDaysRaw != null ? ' | APPROVED_DAYS=' + p.appDaysRaw : ''),
      NORMALIZER_VERSION: LEAVE_NORMALIZER_VERSION, ENTERED_AT: enteredAt });
  });
  return out;
}
function leave_isNormalizerRow_(r) {
  return !!feeds_str_(r.NORMALIZER_VERSION) && !!feeds_str_(r.KEY);
}
/** {EMP_ID: {EL, CL, SL, OD, COFF, LWP}} in-period days of the VALID normalizer rows of the period. */
function leaveByEmp(rows, period) {
  var out = {};
  (rows || []).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    if (feeds_str_(r.STATUS).toUpperCase() !== 'VALID' || !leave_isNormalizerRow_(r)) return;
    var t = feeds_str_(r.LEAVE_TYPE).toUpperCase();
    if (LEAVE_TYPES.indexOf(t) < 0) return;
    var n = feeds_num_(r.DAYS);
    if (isNaN(n) || n <= 0) return;
    var id = feeds_empId_(r.EMP_ID);
    var e = out[id] || (out[id] = {});
    e[t] = leave_r2_((e[t] || 0) + n);
  });
  return out;
}
/** [{EMP_ID, reason, sourceRef}] for the current (not superseded) EXCEPTION rows of the period. */
function leaveExceptions(rows, period) {
  var out = [];
  (rows || []).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    if (feeds_str_(r.STATUS).toUpperCase() !== 'EXCEPTION' || !leave_isNormalizerRow_(r)) return;
    out.push({ EMP_ID: feeds_empId_(r.EMP_ID), reason: feeds_str_(r.EXCEPTION_REASON), sourceRef: feeds_str_(r.SOURCE_REF) });
  });
  return out;
}
function leave_same_(fresh, live) {
  var a = feeds_num_(fresh.DAYS), b = feeds_num_(live.DAYS);
  return feeds_str_(fresh.STATUS).toUpperCase() === feeds_str_(live.STATUS).toUpperCase() &&
    (isNaN(a) ? 0 : a) === (isNaN(b) ? 0 : b) && feeds_str_(fresh.EXCEPTION_REASON) === feeds_str_(live.EXCEPTION_REASON) &&
    feeds_str_(fresh.LEAVE_TYPE) === feeds_str_(live.LEAVE_TYPE);
}
/**
 * Re-sync planner (pure), same pattern as OT: normalizer rows of the period that are not SUPERSEDED and identical to a
 * fresh row (same KEY, status, type, days, reason) are kept; every other live normalizer row is superseded and every
 * unmatched fresh row is appended. existing = INPUT_LEAVE row objects ({_row, ...}).
 * @returns {{supersede:Array, append:Array, unchanged:number}}
 */
function leave_planResync(existing, fresh, period) {
  var freshByKey = {};
  (fresh || []).forEach(function (f) { freshByKey[f.KEY] = f; });
  var matched = {}, supersede = [], unchanged = 0;
  (existing || []).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period || !leave_isNormalizerRow_(r)) return;
    if (feeds_str_(r.STATUS).toUpperCase() === 'SUPERSEDED') return;
    var f = freshByKey[feeds_str_(r.KEY)];
    if (f && !matched[f.KEY] && leave_same_(f, r)) { matched[f.KEY] = true; unchanged++; return; }
    supersede.push(r);
  });
  return { supersede: supersede, append: (fresh || []).filter(function (f) { return !matched[f.KEY]; }), unchanged: unchanged };
}
/** Cell updates marking a live INPUT_LEAVE row SUPERSEDED (days zeroed, original kept in the reason). */
function leave_supersedeValues(row, stamp) {
  var d = feeds_str_(row.DAYS);
  return { STATUS: 'SUPERSEDED', DAYS: 0,
    EXCEPTION_REASON: 'SUPERSEDED_BY_RESYNC ' + (stamp || '') + ' | WAS=' + (feeds_str_(row.STATUS) || 'VALID') +
      (d ? ' | ORIGINAL_DAYS=' + d : '') };
}
// ================================================================ leave balances for the payslip (pure part)
/**
 * Pure. Locates the employee-code column and each EL / CL / SL "available" column INDEPENDENTLY across the header rows
 * (the real tabs keep "EMP CODE" in row 1 and "EL/CL/SL Available" in row 3). Each must match exactly once over all the
 * scanned rows (alias match on the normalized header; password headers are never eligible); anything else = not found
 * (-1) with a note. A column that is not found leaves only its own token blank.
 * @param {Array<Array>} headerRows the first rows of the tab (a plain 1-D header row is accepted too)
 * @returns {{emp:number, EL:number, CL:number, SL:number, headerRow:number, firstDataOffset:number, ok:boolean, notes:Array}}
 *   headerRow = 1-based number of the last header row that held a found column; first data row is searched below it.
 */
function leave_balanceColumns_(headerRows) {
  var rows = headerRows || [];
  if (rows.length && !Array.isArray(rows[0])) rows = [rows];
  var hits = {};   // normalized header -> [{c, r}]
  rows.forEach(function (row, r) {
    (row || []).forEach(function (h, i) {
      var k = feeds_norm_(h);
      if (!k || feeds_isPasswordHeader_(h)) return;
      (hits[k] || (hits[k] = [])).push({ c: i, r: r + 1 });
    });
  });
  var notes = [], lastRow = 0;
  var pick = function (label, aliases) {
    var found = [];
    aliases.forEach(function (a) { (hits[a] || []).forEach(function (x) { found.push(x); }); });
    if (found.length !== 1) { notes.push(label + (found.length ? ' matches ' + found.length + ' columns' : ' column not found')); return -1; }
    lastRow = Math.max(lastRow, found[0].r);
    return found[0].c;
  };
  var cols = { emp: pick('EMP CODE', LEAVE_BALANCE_EMP_ALIASES), EL: pick('EL Available', LEAVE_BALANCE_ALIASES.EL),
    CL: pick('CL Available', LEAVE_BALANCE_ALIASES.CL), SL: pick('SL Available', LEAVE_BALANCE_ALIASES.SL), notes: notes };
  cols.headerRow = lastRow;
  cols.ok = cols.emp >= 0 && (cols.EL >= 0 || cols.CL >= 0 || cols.SL >= 0);
  return cols;
}
/** Employee-code shaped cell (VFL1234, CON01, S1 ...): letters then digits. Header words such as "EMP CODE" do not match. */
function leave_isEmpCode_(v) {
  var s = feeds_str_(v);
  return /^[A-Za-z][A-Za-z\-]*\d+$/.test(s);
}
/**
 * Pure. Rows below the identified header -> {byEmp:{EMP_ID:{EL,CL,SL}}, ambiguous:[ids]}. An employee that appears in more
 * than one row is AMBIGUOUS and gets no balance (never guessed). Non-numeric cell or a column that was not found (-1) ->
 * that balance is left out.
 */
function leave_balancesFromRows(cols, rows) {
  var byEmp = {}, count = {};
  (rows || []).forEach(function (r) {
    var id = feeds_empId_(feeds_cell_(r, cols.emp));
    if (!id) return;
    count[id] = (count[id] || 0) + 1;
    if (count[id] > 1) return;
    var b = {};
    ['EL', 'CL', 'SL'].forEach(function (t) {
      if (cols[t] < 0) return;
      var n = feeds_num_(feeds_cell_(r, cols[t]));
      if (!isNaN(n)) b[t] = n;
    });
    byEmp[id] = b;
  });
  var ambiguous = Object.keys(count).filter(function (id) { return count[id] > 1; });
  ambiguous.forEach(function (id) { delete byEmp[id]; });
  return { byEmp: byEmp, ambiguous: ambiguous };
}
// ================================================================ sheet-touching
/**
 * Opens the leave source READ-ONLY. LEAVE_SOURCE_SPREADSHEET_ID (seeded) -> that spreadsheet's LEAVE_SOURCE_TAB
 * (default Leave_Applications); blank -> a local tab of this spreadsheet with that name.
 */
function leave_openSource_(tabOverride) {
  var id = String(getControl('LEAVE_SOURCE_SPREADSHEET_ID', '')).trim();
  var tab = String(tabOverride || getControl('LEAVE_SOURCE_TAB', '') || LEAVE_DEFAULT_TAB).trim();
  if (!id) {
    var local = getSheet(tab);
    if (!local) throw new Error('Leave source tab "' + tab + '" not found in this spreadsheet (PAYROLL_CONTROL LEAVE_SOURCE_TAB / LEAVE_SOURCE_SPREADSHEET_ID)');
    return { sheet: local, label: tab, ss: null };
  }
  var ss;
  try { ss = SpreadsheetApp.openById(id); } catch (e) {
    throw new Error('Cannot open the leave spreadsheet (LEAVE_SOURCE_SPREADSHEET_ID ' + id + '): ' + (e && e.message ? e.message : e) +
      '. Give the Google account that runs HR OS (the script runner) at least VIEW access to the leave spreadsheet, then run Sync leave again.');
  }
  var sheet = ss.getSheetByName(tab);
  if (!sheet) throw new Error('The leave spreadsheet has no tab "' + tab + '" (PAYROLL_CONTROL LEAVE_SOURCE_TAB)');
  return { sheet: sheet, label: 'leave:' + tab, ss: ss };
}
function leave_clearError_(period) {
  var key = 'LEAVE_SYNC_ERROR_' + period;
  var map = readControlMap();
  if (map[key] !== undefined && String(map[key]) !== '') setControl(key, '', 'Leave sync failed; cleared by the next successful sync');
}
/**
 * Sync approved leave of the period from the leave spreadsheet into INPUT_LEAVE (read-only source; needed columns only,
 * never a password column). Re-sync supersedes changed rows and appends fresh ones; LOCKED populations are never
 * touched. Afterwards the PENDING register rows of the period are re-derived with the new leave.
 */
function syncLeaveFromSource(period) {
  guardPeriod_(period);
  var src = leave_openSource_();
  var block = feeds_readColumns_(src.sheet, LEAVE_DEFS);
  if (block.missing.length) throw new Error('Leave source is missing required column(s): ' + block.missing.join(', '));
  var roster = buildRoster(period);
  var popOf = {};
  roster.forEach(function (r) { popOf[r.EMP_ID.toUpperCase()] = r.PAYROLL_CATEGORY; });
  var win = leave_window(period, readControlMap());
  var res = mapLeaveRows(block.header, block.rows, period, roster, { firstRow: 2, enteredAt: nowIso_(), sourceLabel: src.label,
    window: { start: win.start, end: win.end } });
  if (res.missingColumns.length) throw new Error('Leave source is missing required column(s): ' + res.missingColumns.join(', '));
  var isLockedEmp = feeds_lockedFn_(period), lockedSkipped = 0;
  var open = function (o) {
    var pop = popOf[String(o.EMP_ID).toUpperCase()];
    if (pop && isLockedEmp(pop, o.EMP_ID)) { lockedSkipped++; return false; }
    return true;
  };
  var fresh = res.valid.concat(res.exceptions).filter(open);
  var existing = readObjects(TABS.INPUT_LEAVE).filter(function (r) {
    var pop = popOf[String(r.EMP_ID).toUpperCase()];
    return !(pop && isLockedEmp(pop, r.EMP_ID));
  });
  var plan = leave_planResync(existing, fresh, period);
  var stamp = nowIso_();
  updateRows(TABS.INPUT_LEAVE, plan.supersede.map(function (r) { return { row: r._row, values: leave_supersedeValues(r, stamp) }; }));
  if (plan.append.length) {
    appendObjects(TABS.INPUT_LEAVE, plan.append, { textHeaders: ['KEY', 'SOURCE_REF', 'CASE_NO', 'FROM_DATE', 'TO_DATE', 'EMP_ID'] });
  }
  var newValid = plan.append.filter(function (o) { return o.STATUS === 'VALID'; });
  var refresh = null, refreshNote = '';
  try { refresh = refreshRegisterAttendance_(period); } catch (e) { refreshNote = String(e && e.message ? e.message : e); }
  var summary = { period: period, window: win.start + '..' + win.end, source: src.label, validWritten: newValid.length,
    validDays: leave_r2_(newValid.reduce(function (t, o) { return t + o.DAYS; }, 0)),
    exceptionsWritten: plan.append.length - newValid.length, superseded: plan.supersede.length, unchanged: plan.unchanged,
    pending: res.pendingCount, revokedByRejection: res.revokedCount, lockedSkipped: lockedSkipped,
    registerRowsRefreshed: refresh ? refresh.refreshed : 0, registerStaleApproved: refresh ? refresh.staleApproved : [],
    registerRefreshNote: refreshNote };
  leave_clearError_(period);
  audit('LEAVE_SYNC', period, '', summary);
  feeds_toast_('Leave sync: ' + summary.validWritten + ' new valid, ' + summary.superseded + ' superseded, ' +
    summary.exceptionsWritten + ' exception(s)');
  return summary;
}
/**
 * Called at the start of calculateDraft: never throws. On failure the error is stored in PAYROLL_CONTROL
 * LEAVE_SYNC_ERROR_<period> (readiness then shows the population-level BLOCKER LEAVE_SOURCE_UNREACHABLE) and the LEAVE
 * feed is set back to OPEN. Returns {ok, summary | error}.
 */
function leaveAutoSync_(period) {
  try {
    return { ok: true, summary: syncLeaveFromSource(period) };
  } catch (e) {
    var msg = String(e && e.message ? e.message : e);
    try { setControl('LEAVE_SYNC_ERROR_' + period, msg, 'Leave sync failed; cleared by the next successful sync'); } catch (e1) { /* ignore */ }
    try { markFeedComplete(period, 'LEAVE', 'leave sync failed: ' + msg, 'OPEN'); } catch (e2) { /* ignore */ }
    try { audit('LEAVE_SYNC_FAILED', period, '', msg); } catch (e3) { /* ignore */ }
    return { ok: false, error: msg };
  }
}
/**
 * EL / CL / SL available balances for the payslip: {byEmp:{EMP_ID:{EL,CL,SL}}, matched, note}. Read-only, header-mapped,
 * generation time only. When the tab / columns cannot be identified confidently, or an employee has several rows, the
 * balance is left out (blank token) and the note says why - nothing is guessed.
 */
function leave_readBalances_(population, empIds) {
  var out = { byEmp: {}, matched: 0, note: '' };
  var tab = LEAVE_BALANCE_TABS[population];
  if (!tab) { out.note = 'no leave-balance tab for ' + population; return out; }
  var src;
  try { src = leave_openSource_(tab); } catch (e) { out.note = String(e && e.message ? e.message : e); return out; }
  var sheet = src.sheet, lc = sheet.getLastColumn(), lr = sheet.getLastRow();
  if (lc < 1 || lr < 2) { out.note = 'balance tab ' + tab + ' is empty'; return out; }
  var hdrRows = sheet.getRange(1, 1, Math.min(LEAVE_BALANCE_HEADER_SCAN_ROWS, lr), lc).getValues();
  var cols = leave_balanceColumns_(hdrRows);
  if (!cols.ok) { out.note = 'could not identify the employee and EL/CL/SL available columns in ' + tab + ' (' + cols.notes.join('; ') + ') - balances left blank'; return out; }
  var used = [cols.emp, cols.EL, cols.CL, cols.SL].filter(function (k) { return k >= 0; });
  hdrRows.forEach(function (h) { feeds_assertNoPassword_(h, used); });
  var missing = ['EL', 'CL', 'SL'].filter(function (t) { return cols[t] < 0; });
  // data starts at the first row below the header rows whose employee cell looks like an employee code
  var from = cols.headerRow + 1, n = lr - cols.headerRow;
  if (n < 1) { out.note = 'balance tab ' + tab + ' has no data rows'; return out; }
  var empVals = sheet.getRange(from, cols.emp + 1, n, 1).getValues();
  var first = -1;
  for (var i = 0; i < n; i++) { if (leave_isEmpCode_(empVals[i][0])) { first = i; break; } }
  if (first < 0) { out.note = 'no employee-code rows found in ' + tab + ' - balances left blank'; return out; }
  var m = n - first, base = from + first;
  var colVals = { emp: sheet.getRange(base, cols.emp + 1, m, 1).getValues() };
  ['EL', 'CL', 'SL'].forEach(function (t) { if (cols[t] >= 0) colVals[t] = sheet.getRange(base, cols[t] + 1, m, 1).getValues(); });
  var rows = [];
  for (var j = 0; j < m; j++) {
    var row = [];
    row[cols.emp] = colVals.emp[j][0];
    ['EL', 'CL', 'SL'].forEach(function (t) { if (cols[t] >= 0) row[cols[t]] = colVals[t][j][0]; });
    rows.push(row);
  }
  var parsedBal = leave_balancesFromRows(cols, rows);
  var want = {};
  (empIds || []).forEach(function (id) { want[feeds_empId_(id)] = true; });
  Object.keys(parsedBal.byEmp).forEach(function (id) {
    if (want[id]) { out.byEmp[id] = parsedBal.byEmp[id]; out.matched++; }
  });
  var notes = [];
  if (missing.length) notes.push(missing.join('/') + ' available column not found in ' + tab + ' (token left blank)');
  var amb = parsedBal.ambiguous.filter(function (id) { return want[id]; });
  if (amb.length) notes.push(amb.length + ' employee(s) appear in several rows of ' + tab + ' (balances left blank, not guessed)');
  out.note = notes.join('; ');
  return out;
}
// ===== 22_Advance.gs =====
/**
 * 22_Advance.gs - advance/loan ledger (ADVANCE_LEDGER) and society carry-forward (owner decisions 1 and 2).
 *
 * Advance: Accounts' "VFPL Advance\Loan Form" records only a NEW loan (opening amount + instalment); HR OS tracks
 * the running OUTSTANDING_BALANCE_INR itself and stops recovering once it reaches zero. advanceGenerateRecoveries
 * only PROPOSES a PENDING INPUT_ADVANCE row per period (still needs normal approval); the ledger balance is only
 * decremented once that row is used by a LOCKED payroll run (hook from 41_Lock.gs, wrapped so it can never fail the lock).
 *
 * Society: the same per-employee EMI repeats every month until changed, so societyGenerateCarryforward copies the
 * latest APPROVED INPUT_SOCIETY row of the previous period into a new PENDING row of the current period.
 *
 * Both generators skip a row that is already APPROVED, and skip a row that looks hand-edited: they only touch a row
 * whose REMARKS still exactly equals the marker they themselves last wrote (ADVANCE_AUTO_MARKER / SOCIETY_AUTO_MARKER).
 */
var ADVANCE_FORM_SOURCE_TAB_KEY = 'ADVANCE_FORM_SOURCE_TAB';
var ADVANCE_FORM_SOURCE_TAB_DEFAULT = 'Advance Loan Form Responses';
var ADVANCE_AUTO_MARKER = 'AUTO_RECOVERY';
var SOCIETY_AUTO_MARKER = 'AUTO_CARRYFORWARD';
/**
 * Tolerant column mapping for the Advance/Loan Google Form (actual headers not seen; accepts the common variants).
 * Only EMP_ID and the loan amount are required; a missing instalment defaults to the full opening amount (closes in
 * one recovery).
 */
var FEEDS_ADVANCE_LOAN_COLS = [
  { key: 'Timestamp', names: ['timestamp'] },
  { key: 'EMP_ID', names: ['empid', 'employeecode', 'employeeid'], required: true },
  { key: 'Loan Amount', names: ['loanamount', 'advanceamount', 'amount', 'openingamount'], required: true },
  { key: 'Monthly Instalment', names: ['monthlyinstalment', 'emi', 'monthlyemi', 'instalment', 'installment'] },
  { key: 'Loan Date', names: ['loandate', 'date', 'advancedate'] },
  { key: 'Reason', names: ['reason', 'purpose'] }
];
// ================================================================ small pure helpers (reuse feeds_* from 20_Feeds.gs)
/** Name of the local Advance/Loan form-response tab currently in use (PAYROLL_CONTROL ADVANCE_FORM_SOURCE_TAB), or '' when absent. */
function advance_sourceTabName_() {
  try {
    var want = String(getControl(ADVANCE_FORM_SOURCE_TAB_KEY, '')).trim() || ADVANCE_FORM_SOURCE_TAB_DEFAULT;
    return getSheet(want) ? want : '';
  } catch (e) { return ''; }
}
function advance_openEmpSet_(ledgerRows) {
  var out = {};
  (ledgerRows || []).forEach(function (r) { if (feeds_str_(r.STATUS).toUpperCase() === 'OPEN') out[feeds_empId_(r.EMP_ID)] = true; });
  return out;
}
function advance_activeLedger_(ledgerRows) {
  return (ledgerRows || []).filter(function (r) { return feeds_str_(r.STATUS).toUpperCase() === 'OPEN'; });
}
function advance_groupByEmp_(rows) {
  var map = {};
  (rows || []).forEach(function (r) { var id = feeds_empId_(r.EMP_ID); (map[id] = map[id] || []).push(r); });
  return map;
}
/** Next 1-based loan sequence for an employee from the CURRENT ledger (count of rows already on file + 1). */
function advance_nextSeq_(empId, ledgerRows) {
  var n = 0;
  (ledgerRows || []).forEach(function (r) { if (feeds_empId_(r.EMP_ID) === empId) n++; });
  return n + 1;
}
function advance_loanId_(empId, seq) { return 'ADV-' + empId + '-' + seq; }
// ================================================================ pure: form ingestion mapping
/**
 * Pure. Advance/Loan form responses -> new ADVANCE_LEDGER row objects (no LOAN_ID yet; the caller assigns it so the
 * sequence reflects the real ledger). existingRefs = {SOURCE_REF: true} already imported (never duplicated).
 * @returns {{valid:Array, skipped:Array, missingColumns:Array}}
 */
function mapAdvanceLoanRows(headerRow, rows, existingRefs, opts) {
  opts = opts || {};
  var firstRow = opts.firstRow || 2;
  var label = opts.sourceLabel || 'ADVANCE_LOAN_FORM';
  var idx = feeds_headerIndex_(headerRow);
  var c = {
    emp: feeds_col_(idx, ['empid', 'employeecode', 'employeeid']),
    amount: feeds_col_(idx, ['loanamount', 'advanceamount', 'amount', 'openingamount'], ['amount']),
    inst: feeds_col_(idx, ['monthlyinstalment', 'emi', 'monthlyemi', 'instalment', 'installment'], ['instalment', 'installment', 'emi']),
    date: feeds_col_(idx, ['loandate', 'date', 'advancedate']),
    reason: feeds_col_(idx, ['reason', 'purpose'])
  };
  var out = { valid: [], skipped: [], missingColumns: [] };
  if (c.emp < 0) out.missingColumns.push('emp');
  if (c.amount < 0) out.missingColumns.push('amount');
  if (out.missingColumns.length) return out;
  var have = feeds_keySet_(existingRefs);
  (rows || []).forEach(function (row, i) {
    var ref = label + '!' + (firstRow + i);
    if (have[ref]) return;
    var empId = feeds_empId_(feeds_cell_(row, c.emp));
    var amount = feeds_num_(feeds_cell_(row, c.amount));
    if (!empId || isNaN(amount) || amount <= 0) {
      out.skipped.push({ row: firstRow + i, reason: !empId ? 'MISSING_EMP_ID' : 'AMOUNT_INVALID' });
      return;
    }
    var inst = feeds_num_(feeds_cell_(row, c.inst));
    if (isNaN(inst) || inst <= 0) inst = amount;
    out.valid.push({ EMP_ID: empId, OPENING_AMOUNT_INR: amount, MONTHLY_INSTALMENT_INR: inst,
      OPENING_DATE: feeds_parseDate_(feeds_cell_(row, c.date)) || '', SOURCE: 'FORM', SOURCE_REF: ref,
      OUTSTANDING_BALANCE_INR: amount, STATUS: 'OPEN', CLOSED_AT: '', NOTE: feeds_str_(feeds_cell_(row, c.reason)) });
  });
  return out;
}
// ================================================================ sheet-touching: form sync
/** Re-reads the whole Advance/Loan source tab and appends any ADVANCE_LEDGER rows missing (matched by SOURCE_REF; never duplicated). */
function syncAdvanceLoans() {
  var tab = advance_sourceTabName_();
  if (!tab) {
    var skipped = { written: 0, skipped: 0, message: 'Advance loan source tab not found (PAYROLL_CONTROL ' + ADVANCE_FORM_SOURCE_TAB_KEY + ')' };
    audit('ADVANCE_SYNC_SKIPPED', '', '', skipped.message);
    return skipped;
  }
  var sheet = getSheet(tab);
  var block = feeds_readColumns_(sheet, FEEDS_ADVANCE_LOAN_COLS);
  var ledgerRows = readObjects(TABS.ADVANCE_LEDGER);
  var existingRefs = {};
  ledgerRows.forEach(function (r) { var ref = feeds_str_(r.SOURCE_REF); if (ref) existingRefs[ref] = true; });
  var mapped = mapAdvanceLoanRows(block.header, block.rows, existingRefs, { firstRow: 2, sourceLabel: tab });
  if (mapped.missingColumns.length) throw new Error('Advance loan source "' + tab + '" is missing required column(s): ' + mapped.missingColumns.join(', '));
  var seqByEmp = {};
  var toWrite = mapped.valid.map(function (v) {
    var seq = seqByEmp[v.EMP_ID] || advance_nextSeq_(v.EMP_ID, ledgerRows);
    seqByEmp[v.EMP_ID] = seq + 1;
    v.LOAN_ID = advance_loanId_(v.EMP_ID, seq);
    return v;
  });
  if (toWrite.length) appendObjects(TABS.ADVANCE_LEDGER, toWrite, { textHeaders: ['LOAN_ID'] });
  var summary = { tab: tab, written: toWrite.length, skipped: mapped.skipped.length };
  audit('ADVANCE_SYNC', '', '', summary);
  return summary;
}
// ================================================================ one-time opening-balance import
/** Pure. Validates/normalizes one import row ({empId, outstanding, monthlyInstalment, note}). */
function advance_validateImportRow_(r) {
  r = r || {};
  var errors = [];
  var empId = feeds_empId_(r.empId);
  if (!empId) errors.push('EMP_ID is required');
  var outstanding = feeds_num_(r.outstanding);
  if (isNaN(outstanding) || outstanding < 0) errors.push('outstanding amount must be a non-negative number');
  var hasInst = !(r.monthlyInstalment === '' || r.monthlyInstalment == null);
  var instalment = hasInst ? feeds_num_(r.monthlyInstalment) : outstanding;
  if (isNaN(instalment) || instalment <= 0) errors.push('monthly instalment must be a positive number');
  return { empId: empId, outstanding: isNaN(outstanding) ? 0 : outstanding, instalment: isNaN(instalment) ? 0 : instalment,
    note: feeds_str_(r.note), errors: errors };
}
/**
 * Pure. rows = [{empId, outstanding, monthlyInstalment, note}]. existingOpenEmpIds = {EMP_ID: true} (an EMP_ID with
 * an OPEN ledger row already). Refuses (ok:false, toAppend:[]) on ANY error unless opts.force - avoids double-counting
 * a loan that is already on the ledger.
 * @returns {{ok:boolean, errors:Array, toAppend:Array}}
 */
function planAdvanceImport(rows, existingOpenEmpIds, opts) {
  opts = opts || {};
  var force = !!opts.force;
  var existing = existingOpenEmpIds || {};
  var result = { ok: true, errors: [], toAppend: [] };
  var seenInBatch = {};
  (rows || []).forEach(function (raw, i) {
    var v = advance_validateImportRow_(raw);
    if (v.errors.length) { result.errors.push({ line: i + 1, empId: v.empId, reason: v.errors.join('; ') }); return; }
    if (!force && existing[v.empId]) { result.errors.push({ line: i + 1, empId: v.empId, reason: 'already has an OPEN advance loan (pass force to import anyway)' }); return; }
    if (!force && seenInBatch[v.empId]) { result.errors.push({ line: i + 1, empId: v.empId, reason: 'duplicate EMP_ID in this import' }); return; }
    seenInBatch[v.empId] = true;
    result.toAppend.push(v);
  });
  if (result.errors.length) { result.ok = false; result.toAppend = []; }
  return result;
}
/**
 * One-time opening-balance import -> appends ADVANCE_LEDGER rows (SOURCE=ONE_TIME_IMPORT). Refuses (writes nothing)
 * if any row is invalid, or an EMP_ID already has an OPEN ledger row, unless opts.force.
 */
function advanceImportOpeningBalances(rows, opts) {
  opts = opts || {};
  var ledgerRows = readObjects(TABS.ADVANCE_LEDGER);
  var plan = planAdvanceImport(rows, advance_openEmpSet_(ledgerRows), opts);
  if (!plan.ok) { audit('ADVANCE_IMPORT_REFUSED', '', '', { errors: plan.errors }); return plan; }
  var now = nowIso_();
  var seqByEmp = {};
  var toWrite = plan.toAppend.map(function (v) {
    var seq = seqByEmp[v.empId] || advance_nextSeq_(v.empId, ledgerRows);
    seqByEmp[v.empId] = seq + 1;
    return { EMP_ID: v.empId, LOAN_ID: advance_loanId_(v.empId, seq), OPENING_AMOUNT_INR: v.outstanding,
      MONTHLY_INSTALMENT_INR: v.instalment, OPENING_DATE: now.slice(0, 10), SOURCE: 'ONE_TIME_IMPORT', SOURCE_REF: '',
      OUTSTANDING_BALANCE_INR: v.outstanding, STATUS: 'OPEN', CLOSED_AT: '', NOTE: v.note };
  });
  if (toWrite.length) appendObjects(TABS.ADVANCE_LEDGER, toWrite, { textHeaders: ['LOAN_ID'] });
  var res = { ok: true, errors: [], written: toWrite.length, rows: toWrite };
  audit('ADVANCE_IMPORT', '', '', { written: toWrite.length, empIds: toWrite.map(function (r) { return r.EMP_ID; }) });
  return res;
}
/** Pure. Paste text "EMP_ID, outstanding[, instalment]" per line -> {rows:[{empId,outstanding,monthlyInstalment,note}], errors}. */
function advance_parseImportText(text) {
  var lines = String(text == null ? '' : text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l; });
  var rows = [], errors = [];
  lines.forEach(function (line, i) {
    var parts = line.split(/[,\t]+/).map(function (p) { return p.trim(); });
    if (parts.length < 2) { errors.push('line ' + (i + 1) + ': expected EMP_ID, amount[, instalment]'); return; }
    rows.push({ empId: parts[0], outstanding: parts[1], monthlyInstalment: parts[2] || '', note: '' });
  });
  return { rows: rows, errors: errors };
}
// ================================================================ monthly recovery proposal
/** Pure. One employee's open loans -> {recovery, loanIds}. recovery = sum of min(instalment, balance) per loan, capped at the combined outstanding. */
function advance_recoveryForEmp_(loans) {
  var total = 0, loanIds = [], combined = 0;
  (loans || []).forEach(function (l) {
    var bal = feeds_num_(l.OUTSTANDING_BALANCE_INR); if (isNaN(bal) || bal < 0) bal = 0;
    combined += bal;
    var inst = feeds_num_(l.MONTHLY_INSTALMENT_INR); if (isNaN(inst) || inst < 0) inst = 0;
    var rec = Math.min(inst, bal);
    if (rec > 0) { total += rec; loanIds.push(feeds_str_(l.LOAN_ID)); }
  });
  if (total > combined) total = combined; // never recover more than is owed, across all loans
  return { recovery: Math.round(total * 100) / 100, loanIds: loanIds };
}
/**
 * Pure. ledgerRows = ADVANCE_LEDGER objects, inputRows = INPUT_ADVANCE objects of any period (filtered here).
 * An existing row is updated only when APPROVAL_STATUS is not APPROVED and REMARKS still equals ADVANCE_AUTO_MARKER
 * exactly (anything else = hand-edited, skipped and listed).
 */
function planAdvanceRecoveries(period, ledgerRows, inputRows) {
  var byEmp = advance_groupByEmp_(advance_activeLedger_(ledgerRows));
  var existingByEmp = {};
  (inputRows || []).forEach(function (r) { if (normalizePeriod(r.PAYROLL_MONTH) === period) existingByEmp[feeds_empId_(r.EMP_ID)] = r; });
  var res = { created: [], updated: [], skippedHandEdited: [], skippedApproved: [] };
  Object.keys(byEmp).sort().forEach(function (empId) {
    var plan = advance_recoveryForEmp_(byEmp[empId]);
    if (plan.recovery <= 0) return;
    var sourceRef = plan.loanIds.join(',');
    var existing = existingByEmp[empId];
    if (!existing) { res.created.push({ empId: empId, recovery: plan.recovery, sourceRef: sourceRef }); return; }
    if (feeds_str_(existing.APPROVAL_STATUS).toUpperCase() === 'APPROVED') { res.skippedApproved.push(empId); return; }
    if (feeds_str_(existing.REMARKS) !== ADVANCE_AUTO_MARKER) { res.skippedHandEdited.push(empId); return; }
    res.updated.push({ row: existing._row, empId: empId, recovery: plan.recovery, sourceRef: sourceRef });
  });
  return res;
}
/** Proposes PENDING INPUT_ADVANCE recoveries for the period from the ADVANCE_LEDGER (still needs normal approval). */
function advanceGenerateRecoveries(period) {
  guardPeriod_(period);
  var ledgerRows = readObjects(TABS.ADVANCE_LEDGER);
  var inputRows = readObjects(TABS.INPUT_ADVANCE);
  var plan = planAdvanceRecoveries(period, ledgerRows, inputRows);
  var now = nowIso_();
  var updates = plan.updated.map(function (u) {
    return { row: u.row, values: { RECOVERY_THIS_MONTH_INR: u.recovery, APPROVAL_STATUS: 'PENDING',
      SOURCE_BATCH_ID: u.sourceRef, REMARKS: ADVANCE_AUTO_MARKER, ENTERED_AT: now } };
  });
  var creates = plan.created.map(function (c) {
    return { PAYROLL_MONTH: period, EMP_ID: c.empId, EMPLOYEE_NAME_DISPLAY: '', ADVANCE_TYPE: '', ADVANCE_DATE: '',
      ORIGINAL_ADVANCE_INR: '', OPENING_BALANCE_INR: '', RECOVERY_THIS_MONTH_INR: c.recovery, CLOSING_BALANCE_INR: '',
      ACCOUNTS_LEDGER_REFERENCE: '', SOURCE_BATCH_ID: c.sourceRef, APPROVAL_STATUS: 'PENDING', APPROVED_BY: '',
      ENTERED_AT: now, REMARKS: ADVANCE_AUTO_MARKER };
  });
  updateRows(TABS.INPUT_ADVANCE, updates);
  if (creates.length) appendObjects(TABS.INPUT_ADVANCE, creates);
  var summary = { period: period, created: creates.length, updated: updates.length,
    skippedHandEdited: plan.skippedHandEdited, skippedApproved: plan.skippedApproved };
  audit('ADVANCE_RECOVERY_GENERATE', period, '', summary);
  return summary;
}
// ================================================================ lock-time ledger decrement (hooked from 41_Lock.gs)
/** Pure. loans = OPEN ADVANCE_LEDGER rows of one employee, oldest first; amount = the recovered total. Never negative. */
function advance_decrementPlan_(loans, amount) {
  var remaining = amount, updates = [];
  (loans || []).forEach(function (l) {
    if (remaining <= 0) return;
    var bal = feeds_num_(l.OUTSTANDING_BALANCE_INR); if (isNaN(bal) || bal < 0) bal = 0;
    var take = Math.min(remaining, bal);
    if (take <= 0) return;
    var newBal = Math.round((bal - take) * 100) / 100;
    remaining = Math.round((remaining - take) * 100) / 100;
    updates.push({ row: l._row, newBalance: newBal < 0 ? 0 : newBal, closed: newBal <= 1e-9 });
  });
  return updates;
}
/**
 * Called once a lock succeeds (41_Lock.gs), for the employees just locked. Decrements ADVANCE_LEDGER
 * OUTSTANDING_BALANCE_INR by the APPROVED, AUTO_RECOVERY-sourced INPUT_ADVANCE recovery of the period (oldest loan
 * first), closing a loan that hits zero. Wrapped so it can never fail or slow the lock.
 */
function advanceApplyLockRecoveries_(period, population, lockedEmpIds) {
  try {
    var byEmp = {};
    readObjects(TABS.INPUT_ADVANCE).forEach(function (r) {
      if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
      if (feeds_str_(r.APPROVAL_STATUS).toUpperCase() !== 'APPROVED') return;
      if (feeds_str_(r.REMARKS) !== ADVANCE_AUTO_MARKER) return;
      byEmp[feeds_empId_(r.EMP_ID)] = r;
    });
    var ledgerByEmp = advance_groupByEmp_(advance_activeLedger_(readObjects(TABS.ADVANCE_LEDGER)));
    var cellUpdates = [], closedCount = 0, touchedEmps = 0;
    (lockedEmpIds || []).forEach(function (rawId) {
      var id = feeds_empId_(rawId);
      var row = byEmp[id];
      if (!row) return;
      var amount = feeds_num_(row.RECOVERY_THIS_MONTH_INR);
      if (isNaN(amount) || amount <= 0) return;
      var loans = (ledgerByEmp[id] || []).slice().sort(function (a, b) {
        return feeds_str_(a.OPENING_DATE).localeCompare(feeds_str_(b.OPENING_DATE)) || feeds_str_(a.LOAN_ID).localeCompare(feeds_str_(b.LOAN_ID));
      });
      var plan = advance_decrementPlan_(loans, amount);
      if (!plan.length) return;
      touchedEmps++;
      plan.forEach(function (p) {
        var vals = { OUTSTANDING_BALANCE_INR: p.newBalance };
        if (p.closed) { vals.STATUS = 'CLOSED'; vals.CLOSED_AT = nowIso_(); closedCount++; }
        cellUpdates.push({ row: p.row, values: vals });
      });
    });
    if (cellUpdates.length) updateRows(TABS.ADVANCE_LEDGER, cellUpdates);
    var summary = { period: period, population: population, employeesTouched: touchedEmps, loansUpdated: cellUpdates.length, closed: closedCount };
    if (cellUpdates.length) audit('ADVANCE_LOCK_DECREMENT', period, population, summary);
    return summary;
  } catch (e) {
    try { audit('ADVANCE_LOCK_DECREMENT_ERROR', period, population, String(e && e.message ? e.message : e)); } catch (e2) { /* never fail the lock */ }
    return null;
  }
}
// ================================================================ society carry-forward (owner decision 2)
function society_prevPeriod_(period) {
  var p = parsePeriod(period);
  var y = p.month === 1 ? p.year - 1 : p.year, m = p.month === 1 ? 12 : p.month - 1;
  return y + '-' + pad2_(m);
}
var SOCIETY_CARRYFORWARD_FIELDS = ['SOCIETY_NAME', 'LOAN_REFERENCE', 'GENERAL_EMI_INR', 'EMERGENCY_EMI_INR',
  'EDUCATION_EMI_INR', 'SHARES_OTHER_INR', 'TOTAL_RECOVERY_INR'];
/**
 * Pure. rows = INPUT_SOCIETY objects (any period). activeEmpIds = {EMP_ID: true} (roster of the CURRENT period).
 * For each EMP_ID, the LATEST APPROVED row of the previous period (by _row) is carried forward as a PENDING row of
 * `period` with the same component/total columns; same hand-edited/approved skip rule as advance.
 */
function planSocietyCarryforward(period, rows, activeEmpIds) {
  var prev = society_prevPeriod_(period);
  var latestByEmp = {};
  (rows || []).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== prev) return;
    if (feeds_str_(r.APPROVAL_STATUS).toUpperCase() !== 'APPROVED') return;
    var id = feeds_empId_(r.EMP_ID);
    var cur = latestByEmp[id];
    if (!cur || r._row > cur._row) latestByEmp[id] = r;
  });
  var existingByEmp = {};
  (rows || []).forEach(function (r) { if (normalizePeriod(r.PAYROLL_MONTH) === period) existingByEmp[feeds_empId_(r.EMP_ID)] = r; });
  var res = { created: [], updated: [], skippedHandEdited: [], skippedApproved: [], skippedInactive: [] };
  Object.keys(latestByEmp).sort().forEach(function (empId) {
    if (activeEmpIds && !activeEmpIds[empId]) { res.skippedInactive.push(empId); return; }
    var src = latestByEmp[empId];
    var fields = {};
    SOCIETY_CARRYFORWARD_FIELDS.forEach(function (k) { fields[k] = src[k]; });
    var existing = existingByEmp[empId];
    if (!existing) { res.created.push(Object.assign({ empId: empId }, fields)); return; }
    if (feeds_str_(existing.APPROVAL_STATUS).toUpperCase() === 'APPROVED') { res.skippedApproved.push(empId); return; }
    if (feeds_str_(existing.REMARKS) !== SOCIETY_AUTO_MARKER) { res.skippedHandEdited.push(empId); return; }
    res.updated.push(Object.assign({ row: existing._row, empId: empId }, fields));
  });
  return res;
}
/** Carries forward last period's APPROVED society EMI as a PENDING row of `period`, active roster employees only. */
function societyGenerateCarryforward(period) {
  guardPeriod_(period);
  var rows = readObjects(TABS.INPUT_SOCIETY);
  var activeSet = {};
  buildRoster(period).forEach(function (r) { activeSet[feeds_empId_(r.EMP_ID)] = true; });
  var plan = planSocietyCarryforward(period, rows, activeSet);
  var updates = plan.updated.map(function (u) {
    var v = { REMARKS: SOCIETY_AUTO_MARKER, APPROVAL_STATUS: 'PENDING' };
    SOCIETY_CARRYFORWARD_FIELDS.forEach(function (k) { v[k] = u[k]; });
    return { row: u.row, values: v };
  });
  var creates = plan.created.map(function (c) {
    var v = { PAYROLL_MONTH: period, EMP_ID: c.empId, EMPLOYEE_NAME_DISPLAY: '', APPROVAL_STATUS: 'PENDING',
      OUTSTANDING_BALANCE_INR: '', SOURCE_BATCH_ID: '', REMARKS: SOCIETY_AUTO_MARKER };
    SOCIETY_CARRYFORWARD_FIELDS.forEach(function (k) { v[k] = c[k]; });
    return v;
  });
  updateRows(TABS.INPUT_SOCIETY, updates);
  if (creates.length) appendObjects(TABS.INPUT_SOCIETY, creates);
  var summary = { period: period, created: creates.length, updated: updates.length,
    skippedHandEdited: plan.skippedHandEdited, skippedApproved: plan.skippedApproved, skippedInactive: plan.skippedInactive };
  audit('SOCIETY_CARRYFORWARD', period, '', summary);
  return summary;
}
// ===== 30_Calc.gs =====
/**
 * 30_Calc.gs - pure payroll calculation (DESIGN.md section 5 and 6).
 * No SpreadsheetApp / Utilities usage. Global scope, Apps Script V8 style.
 * Internal helpers are prefixed calc_ to avoid collisions with other files.
 */
var CALC_VERSION = 'CALC-1.0';
var OUTPUT_COLUMNS = [
  'RUN_ID', 'PERIOD', 'POPULATION', 'EMP_ID', 'EMPLOYEE_NAME', 'DEPARTMENT', 'DESIGNATION',
  'WORKING_DAYS', 'PRESENT_DAYS', 'PHYSICAL_PRESENT_DAYS', 'WO_DAYS', 'PH_DAYS', 'EL', 'CL', 'SL',
  'PAID_LEAVE_OTHER', 'ABSENT_LWP_DAYS', 'WORKED_PAYABLE_DAYS', 'FIXED_GROSS', 'PAY_BASIS', 'RATE',
  'BASIC', 'HRA', 'CONVEYANCE', 'EDUCATION', 'MEDICAL', 'PRO_DEV', 'COMMUNICATION', 'UNIFORM', 'WASHING',
  'HEAT', 'VDA', 'PRODUCTION_ALLOWANCE', 'GROSS_EARNINGS', 'OT_HOURS', 'OT_AMOUNT', 'ARREARS',
  'DISPATCH_INCENTIVE', 'OTHER_ALLOWANCE', 'LEAVE_ENCASHMENT', 'PRODUCTION_INCENTIVE', 'OT_EXTRA_WORK',
  'TOTAL_EARNINGS', 'PF_EMPLOYEE', 'ESI_EMPLOYEE', 'PT', 'MLWF', 'CANTEEN', 'SOCIETY', 'ADVANCE', 'TDS',
  'EFFICIENCY_PCT', 'EFFICIENCY_ELIGIBLE_AMOUNT', 'EFFICIENCY_DEDUCTION', 'OTHER_DEDUCTION',
  'TOTAL_DEDUCTIONS', 'NET_PAY', 'EMPLOYER_PF', 'EMPLOYER_ESI', 'BONUS_PROVISION', 'GRATUITY_PROVISION',
  'FLAGS', 'CALC_VERSION', 'CALCULATED_AT'
];
var CALC_EARNING_TYPES = ['ARREARS', 'DISPATCH_INCENTIVE', 'OTHER_ALLOWANCE', 'LEAVE_ENCASHMENT', 'OT_EXTRA_WORK', 'PRODUCTION_INCENTIVE'];
var CALC_DEDUCTION_TYPES = ['TDS', 'OTHER_DEDUCTION', 'PENALTY', 'CANTEEN_EXTRA'];
var CALC_STAFF_COMPONENTS = ['BASIC', 'HRA', 'CONVEYANCE', 'MEDICAL', 'EDUCATION', 'PRO_DEV', 'COMMUNICATION', 'UNIFORM', 'WASHING'];
var CALC_COMMON_STATUTORY = ['PF_WAGE_CEILING', 'PF_EMPLOYEE_RATE', 'PF_MAX_EMPLOYEE', 'ESI_EMPLOYEE_RATE',
  'ESI_EXEMPT_ABOVE', 'ESI_EMPLOYER_RATE', 'PT_SLABS', 'PT_FEB_AMOUNT', 'MLWF_MONTHS', 'MLWF_EMPLOYEE_RATE'];
/* ------------------------------------------------------------------ */
/* Generic helpers                                                     */
/* ------------------------------------------------------------------ */
function calc_isBlank(v) {
  return v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
}
/** blank -> 0 ; numeric (number or numeric string) -> number ; anything else -> NaN */
function calc_num(v) {
  if (calc_isBlank(v)) return 0;
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  if (typeof v === 'string') {
    var s = v.replace(/,/g, '').trim();
    if (s === '' || isNaN(Number(s))) return NaN;
    return Number(s);
  }
  return NaN;
}
function calc_monthNames_() {
  return ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
}
/** 'Feb' | 'February' | 'YYYY-MM' | 2 -> month number 1..12 (0 if unknown) */
function calc_monthNum(m) {
  if (typeof m === 'number') return (m >= 1 && m <= 12) ? m : 0;
  var s = String(m === null || m === undefined ? '' : m).trim();
  var mm = /^\d{4}-(\d{1,2})/.exec(s);
  if (mm) return Number(mm[1]);
  var idx = calc_monthNames_().indexOf(s.substring(0, 3).toLowerCase());
  return idx >= 0 ? idx + 1 : 0;
}
function calc_monthNameFromPeriod(period) {
  var n = calc_monthNum(period);
  if (!n) return '';
  var nm = calc_monthNames_()[n - 1];
  return nm.charAt(0).toUpperCase() + nm.substring(1);
}
/** Date | 'YYYY-MM' | 'YYYY-MM-DD' -> 'YYYY-MM' ('' if blank/unparseable) */
function calc_periodKey(v) {
  if (calc_isBlank(v)) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    if (isNaN(v.getTime())) return '';
    var mo = v.getMonth() + 1;
    return v.getFullYear() + '-' + (mo < 10 ? '0' + mo : '' + mo);
  }
  var m = /^(\d{4})-(\d{1,2})/.exec(String(v).trim());
  if (!m) return '';
  return m[1] + '-' + (Number(m[2]) < 10 ? '0' + Number(m[2]) : m[2]);
}
function calc_ex_(list, severity, code, message) {
  list.push({ severity: severity, code: code, message: message });
}
function calc_hasBlocker_(list) {
  for (var i = 0; i < list.length; i++) if (list[i].severity === 'BLOCKER') return true;
  return false;
}
function calc_setHas_(set, id) {
  if (!set) return false;
  if (typeof set.has === 'function') return set.has(id);
  if (Array.isArray(set)) return set.indexOf(id) >= 0;
  if (typeof set === 'object') return set[id] === true || set[id] === 1;
  return false;
}
/** Google Sheets ROUND semantics (half away from zero) with float-noise guard. */
function roundSheets(x, digits) {
  if (typeof x !== 'number' || !isFinite(x)) return x;
  var d = digits || 0;
  var p = Math.pow(10, d);
  var a = Math.abs(x) * p;
  var r = Math.floor(a + 0.5 + 1e-9) / p;
  if (r === 0) return 0;
  return x < 0 ? -r : r;
}
function calc_r2_(x) { return roundSheets(x, 2); }
/* ------------------------------------------------------------------ */
/* Statutory configuration                                             */
/* ------------------------------------------------------------------ */
function requiredStatutoryKeys(population) {
  var common = CALC_COMMON_STATUTORY.slice();
  if (population === 'STAFF') {
    return common.concat(['STAFF_OT_MULTIPLIER', 'STAFF_PF_WAGE_COMPONENTS', 'STAFF_COMPONENT_PCTS',
      'EMPLOYER_PF_RATE_STAFF', 'BONUS_RATE_STAFF', 'GRATUITY_RATE_STAFF']);
  }
  if (population === 'PERMANENT_WORKER') {
    return common.concat(['WORKER_VDA_RATE', 'WORKER_HEAT_RATE', 'WORKER_OT_MULTIPLIER',
      'EMPLOYER_PF_RATE_WORKER', 'BONUS_RATE_WORKER', 'GRATUITY_RATE_WORKER']);
  }
  return [];
}
function calc_parseStatutoryValue_(key, raw) {
  if (key === 'PT_SLABS' || key === 'STAFF_COMPONENT_PCTS') {
    if (typeof raw === 'object' && raw !== null) return raw;
    return JSON.parse(String(raw));
  }
  if (key === 'MLWF_MONTHS') {
    if (typeof raw === 'number') return [raw];
    return String(raw).split(',').map(function (s) { return s.trim(); })
      .filter(function (s) { return s !== ''; }).map(Number);
  }
  if (key === 'STAFF_PF_WAGE_COMPONENTS') {
    return String(raw).split(',').map(function (s) { return s.trim().toUpperCase(); })
      .filter(function (s) { return s !== ''; });
  }
  if (typeof raw === 'number') return raw;
  var s2 = String(raw).trim();
  if (s2 !== '' && !isNaN(Number(s2))) return Number(s2);
  return s2;
}
/**
 * Per key, the STATUTORY_CONFIG row that applies to the period: effective (EFFECTIVE_FROM <= period, EFFECTIVE_TO
 * blank or >= period), non-blank KEY and VALUE, highest VERSION (first row among equals).
 * Returns {KEY: {ver, raw, row, approved}}; approved = APPROVED_BY is not blank.
 */
function calc_statutoryWinners_(configRows, period) {
  var p = calc_periodKey(period);
  var best = {};
  (configRows || []).forEach(function (r) {
    if (!r || calc_isBlank(r.KEY) || calc_isBlank(r.VALUE)) return;
    var from = calc_periodKey(r.EFFECTIVE_FROM);
    var to = calc_periodKey(r.EFFECTIVE_TO);
    if (from && p < from) return;
    if (to && p > to) return;
    var ver = calc_isBlank(r.VERSION) ? 0 : Number(r.VERSION);
    if (isNaN(ver)) ver = 0;
    var key = String(r.KEY).trim();
    if (!best[key] || ver > best[key].ver) best[key] = { ver: ver, raw: r.VALUE, row: r, approved: !calc_isBlank(r.APPROVED_BY) };
  });
  return best;
}
/**
 * configRows: [{KEY, VALUE, EFFECTIVE_FROM, EFFECTIVE_TO, VERSION, APPROVED_BY}]
 * Returns {values, missing, invalid, unapproved}. `missing` / `unapproved` are computed for `population` when given,
 * else for the union of STAFF and PERMANENT_WORKER keys. unapproved = required keys whose applicable row has a blank
 * APPROVED_BY (sheet rules R11 / R27: no statutory value is used before Accounts signs it).
 */
function resolveStatutory(configRows, period, population) {
  var best = calc_statutoryWinners_(configRows, period);
  var values = {};
  var invalid = [];
  Object.keys(best).forEach(function (k) {
    try {
      values[k] = calc_parseStatutoryValue_(k, best[k].raw);
    } catch (e) {
      invalid.push(k);
    }
  });
  var req = population ? requiredStatutoryKeys(population)
    : requiredStatutoryKeys('STAFF').concat(requiredStatutoryKeys('PERMANENT_WORKER'));
  var seen = {};
  var missing = [], unapproved = [];
  req.forEach(function (k) {
    if (seen[k]) return;
    seen[k] = true;
    if (values[k] === undefined) missing.push(k);
    else if (!best[k].approved) unapproved.push(k);
  });
  return { values: values, missing: missing, invalid: invalid, unapproved: unapproved };
}
/** PAYROLL_RATE_PROFILE row approved by the user as the July 2026 proxy (VERSION_STATE USER_APPROVED_JULY_PROXY) - R28. */
function calc_isProxyRate(rateRow) {
  return !!rateRow && /PROXY/i.test(String(rateRow.VERSION_STATE == null ? '' : rateRow.VERSION_STATE));
}
/** Rate profile approval: blank VERSION_STATE = no gate; any state containing APPROVED (not UNAPPROVED) counts as approved. */
function calc_isRateApproved(rateRow) {
  var st = String(rateRow && rateRow.VERSION_STATE != null ? rateRow.VERSION_STATE : '').trim().toUpperCase();
  if (!st) return true;
  return /(^|[^A-Z])APPROVED/.test(st);
}
/* ------------------------------------------------------------------ */
/* PT, efficiency                                                      */
/* ------------------------------------------------------------------ */
/** GENDER cell (M / F / Male / Female, any case) -> 'M' | 'F' | '' (blank or unrecognised: never guessed). */
function normalizeGender(v) {
  var t = String(v == null ? '' : v).trim().toUpperCase();
  if (t === 'F' || t === 'FEMALE') return 'F';
  if (t === 'M' || t === 'MALE') return 'M';
  return '';
}
/** True when the Maharashtra women's PT exemption applies: GENDER F, PT_WOMEN_EXEMPT_UPTO configured, basis 0 < amount <= limit. */
function ptWomenExempt(grossForPt, gender, cfg) {
  var g = Number(grossForPt), lim = cfg ? Number(cfg.PT_WOMEN_EXEMPT_UPTO) : NaN;
  if (cfg == null || cfg.PT_WOMEN_EXEMPT_UPTO === undefined || cfg.PT_WOMEN_EXEMPT_UPTO === null || cfg.PT_WOMEN_EXEMPT_UPTO === '') return false;
  return normalizeGender(gender) === 'F' && isFinite(lim) && isFinite(g) && g > 0 && g <= lim;
}
/** PT per DESIGN 5.1: 0 if gross 0, exempt (PT_EXEMPTIONS) or a woman up to PT_WOMEN_EXEMPT_UPTO; Feb flat; else slab on the given gross. */
function ptAmount(grossForPt, monthName, empId, cfg, ptExemptSet, gender) {
  var g = Number(grossForPt);
  if (!isFinite(g) || g <= 0) return 0;
  if (calc_setHas_(ptExemptSet, empId)) return 0;
  if (ptWomenExempt(g, gender, cfg)) return 0;
  if (calc_monthNum(monthName) === 2) return Number(cfg.PT_FEB_AMOUNT);
  var slabs = (cfg.PT_SLABS || []).slice().sort(function (a, b) { return a.min - b.min; });
  for (var i = 0; i < slabs.length; i++) {
    if (slabs[i].max === null || slabs[i].max === undefined || g <= slabs[i].max) return Number(slabs[i].pt);
  }
  return slabs.length ? Number(slabs[slabs.length - 1].pt) : 0;
}
/** INFO exception when PT is 0 only because of the women's exemption (not when a PT_EXEMPTIONS row already exempts the employee). */
function calc_ptInfo_(ex, ctx, basis, empId, cfg) {
  if (calc_setHas_(ctx.ptExemptSet, empId)) return;
  if (ptWomenExempt(basis, (ctx.emp || {}).GENDER, cfg)) {
    calc_ex_(ex, 'INFO', 'PT_WOMEN_EXEMPT', 'PT 0: female employee, PT basis ' + calc_r2_(Number(basis)) + ' <= ' + cfg.PT_WOMEN_EXEMPT_UPTO);
  }
}
/** Slab amount for floor(pct): highest configured percent <= floor(pct); none -> 0 (<81), >85 -> the 85 slab. It is the amount PAID (no deduction, no proration). */
function efficiencySlab(pct, efficiencyConfigRows) {
  var p = Number(pct);
  if (calc_isBlank(pct) || !isFinite(p)) return null;
  var f = Math.floor(p + 1e-9);
  var rows = (efficiencyConfigRows || []).map(function (r) {
    return { pct: Number(r.EFFICIENCY_PERCENT_EXACT), amt: Number(r.INCENTIVE_SLAB_INR) };
  }).filter(function (r) { return isFinite(r.pct) && isFinite(r.amt); })
    .sort(function (a, b) { return a.pct - b.pct; });
  var amount = 0;
  for (var i = 0; i < rows.length; i++) if (rows[i].pct <= f) amount = rows[i].amt;
  return amount;
}
/* ------------------------------------------------------------------ */
/* Adjustments aggregation                                             */
/* ------------------------------------------------------------------ */
/**
 * rows: INPUT_ADJUSTMENTS rows {PAYROLL_MONTH, EMP_ID, ADJUSTMENT_TYPE, SIGNED_AMOUNT_INR, APPROVAL_STATUS}.
 * Returns {ARREARS..CANTEEN_EXTRA (numbers), exceptions: [...]}.
 */
function aggregateAdjustments(rows, period, empId) {
  var out = {};
  CALC_EARNING_TYPES.concat(CALC_DEDUCTION_TYPES).forEach(function (t) { out[t] = 0; });
  var exceptions = [];
  var p = calc_periodKey(period);
  (rows || []).forEach(function (r) {
    if (!r || String(r.EMP_ID).trim() !== String(empId).trim()) return;
    if (calc_periodKey(r.PAYROLL_MONTH) !== p) return;
    if (String(r.APPROVAL_STATUS || '').trim().toUpperCase() !== 'APPROVED') return;
    var type = String(r.ADJUSTMENT_TYPE || '').trim().toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(out, type)) {
      calc_ex_(exceptions, 'WARN', 'UNKNOWN_ADJUSTMENT_TYPE',
        'Approved adjustment with unknown type "' + r.ADJUSTMENT_TYPE + '" ignored for ' + empId);
      return;
    }
    var amt = calc_num(r.SIGNED_AMOUNT_INR);
    if (isNaN(amt) || calc_isBlank(r.SIGNED_AMOUNT_INR)) {
      calc_ex_(exceptions, 'BLOCKER', 'INVALID_ADJUSTMENT_AMOUNT',
        'Approved adjustment ' + type + ' for ' + empId + ' has a non-numeric amount');
      return;
    }
    out[type] += amt;
  });
  out.exceptions = exceptions;
  return out;
}
/* ------------------------------------------------------------------ */
/* Words / hash                                                        */
/* ------------------------------------------------------------------ */
var CALC_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven',
  'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
var CALC_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
function calc_below100_(n) {
  if (n < 20) return CALC_ONES[n];
  return CALC_TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + CALC_ONES[n % 10] : '');
}
function calc_wordsIndian_(n) {
  var parts = [];
  var crore = Math.floor(n / 10000000); n = n % 10000000;
  var lakh = Math.floor(n / 100000); n = n % 100000;
  var thousand = Math.floor(n / 1000); n = n % 1000;
  var hundred = Math.floor(n / 100); n = n % 100;
  if (crore) parts.push(calc_wordsIndian_(crore) + ' Crore');
  if (lakh) parts.push(calc_below100_(lakh) + ' Lakh');
  if (thousand) parts.push(calc_below100_(thousand) + ' Thousand');
  if (hundred) parts.push(CALC_ONES[hundred] + ' Hundred');
  if (n) parts.push(calc_below100_(n));
  return parts.join(' ');
}
function amountToIndianWords(n) {
  if (typeof n !== 'number' || !isFinite(n)) return '';
  var neg = n < 0;
  var v = roundSheets(Math.abs(n));
  if (v === 0) return 'Zero Rupees Only';
  return (neg ? 'Minus ' : '') + calc_wordsIndian_(v) + ' Rupees Only';
}
/** Canonical string of rows sorted by EMP_ID, excluding RUN_ID and CALCULATED_AT; hashed via injected sha256Fn. */
function hashRows(rows, columns, sha256Fn) {
  var cols = (columns || OUTPUT_COLUMNS).filter(function (c) { return c !== 'RUN_ID' && c !== 'CALCULATED_AT'; });
  var sorted = (rows || []).slice().sort(function (a, b) {
    var x = String(a.EMP_ID), y = String(b.EMP_ID);
    if (x < y) return -1;
    if (x > y) return 1;
    var px = String(a.POPULATION || ''), py = String(b.POPULATION || '');
    return px < py ? -1 : (px > py ? 1 : 0);
  });
  var lines = [cols.join('|')];
  sorted.forEach(function (r) {
    lines.push(cols.map(function (c) {
      var v = r[c];
      if (v === null || v === undefined) return '';
      if (typeof v === 'number') return String(roundSheets(v, 6));
      return String(v).replace(/[\r\n|]/g, ' ');
    }).join('|'));
  });
  return sha256Fn(lines.join('\n'));
}
/* ------------------------------------------------------------------ */
/* Shared calc plumbing                                                */
/* ------------------------------------------------------------------ */
/** Built-in category code -> calc method, used when the caller (a test, or the engine before config) gives no ctx.method. */
var CALC_DEFAULT_METHODS = { STAFF: 'STAFF', PERMANENT_WORKER: 'PERMANENT_WORKER', CONSULTANT: 'CONSULTANT', PUNE_STAFF: 'PUNE_STAFF' };
/** ctx.method (the CALC_METHOD of the category, set by the engine) or the built-in method of the population code. */
function calc_methodOf_(ctx) {
  if (ctx && ctx.method) return String(ctx.method).trim().toUpperCase();
  var p = ctx && ctx.population ? String(ctx.population).trim() : '';
  return Object.prototype.hasOwnProperty.call(CALC_DEFAULT_METHODS, p) ? CALC_DEFAULT_METHODS[p] : '';
}
/** The output ROW's POPULATION is the category code (ctx.population); falls back to the method name. */
function calc_newRow_(ctx, method) {
  var row = {};
  OUTPUT_COLUMNS.forEach(function (c) { row[c] = null; });
  var emp = ctx.emp || {};
  row.PERIOD = ctx.period;
  row.POPULATION = ctx.population || method;
  row.EMP_ID = emp.EMP_ID === undefined ? null : emp.EMP_ID;
  row.EMPLOYEE_NAME = emp.EMPLOYEE_NAME === undefined ? null : emp.EMPLOYEE_NAME;
  row.DEPARTMENT = emp.DEPARTMENT === undefined ? null : emp.DEPARTMENT;
  row.DESIGNATION = emp.DESIGNATION === undefined ? null : emp.DESIGNATION;
  row.CALC_VERSION = CALC_VERSION;
  return row;
}
/**
 * Reads and validates attendance/feeds/adjustments. Writes attendance columns onto row.
 * Returns plain numbers (0 for blank), pp = null if blank.
 */
function calc_readInputs_(ctx, method, row, ex) {
  var population = ctx.population || method;
  var att = ctx.attendance || {};
  var adj = ctx.adjustments || {};
  var inp = {};
  function read(label, v, allowNegative) {
    var n = calc_num(v);
    if (isNaN(n)) {
      calc_ex_(ex, 'BLOCKER', 'INVALID_NUMBER', label + ' is not a number');
      return 0;
    }
    if (n < 0 && !allowNegative) {
      calc_ex_(ex, 'BLOCKER', 'NEGATIVE_INPUT', label + ' is negative');
      return 0;
    }
    return n;
  }
  var wd = calc_num(ctx.workingDays);
  if (calc_isBlank(ctx.workingDays) || isNaN(wd) || wd <= 0) {
    calc_ex_(ex, 'BLOCKER', 'INVALID_WORKING_DAYS', 'WORKING_DAYS must be a positive number for ' + population);
    wd = 0;
  }
  inp.wd = wd;
  inp.present = read('PRESENT_DAYS', att.PRESENT_DAYS);
  inp.pp = calc_isBlank(att.PHYSICAL_PRESENT_DAYS) ? null : read('PHYSICAL_PRESENT_DAYS', att.PHYSICAL_PRESENT_DAYS);
  inp.wo = read('WEEK_OFF', att.WEEK_OFF);
  inp.ph = read('PH', att.PH);
  inp.el = read('EL_AVAILED', att.EL_AVAILED);
  inp.cl = read('CL_AVAILED', att.CL_AVAILED);
  inp.sl = read('SL_AVAILED', att.SL_AVAILED);
  inp.plo = read('PAID_LEAVE_OTHER', att.PAID_LEAVE_OTHER);
  inp.lwp = read('ABSENT_LWP_DAYS', att.ABSENT_LWP_DAYS);
  inp.ot = read('OT_HOURS', ctx.otHours);
  inp.canteen = read('CANTEEN', ctx.canteen);
  inp.society = read('SOCIETY', ctx.society);
  inp.advance = read('ADVANCE', ctx.advance);
  var types = CALC_EARNING_TYPES.concat(CALC_DEDUCTION_TYPES);
  types.forEach(function (t) { inp[t] = read('ADJUSTMENT ' + t, adj[t], true); });
  inp.w = inp.present + inp.ph + inp.el + inp.cl + inp.sl + inp.plo + (method === 'PERMANENT_WORKER' ? 0 : inp.wo);
  row.WORKING_DAYS = wd || null;
  row.PRESENT_DAYS = inp.present;
  row.PHYSICAL_PRESENT_DAYS = inp.pp;
  row.WO_DAYS = inp.wo;
  row.PH_DAYS = inp.ph;
  row.EL = inp.el;
  row.CL = inp.cl;
  row.SL = inp.sl;
  row.PAID_LEAVE_OTHER = inp.plo;
  row.ABSENT_LWP_DAYS = inp.lwp;
  row.WORKED_PAYABLE_DAYS = inp.w;
  if (wd > 0 && inp.w > wd) {
    if (method === 'PERMANENT_WORKER') {
      calc_ex_(ex, 'BLOCKER', 'WORKED_EXCEEDS_WORKING_DAYS', 'Worked days ' + inp.w + ' exceed working days ' + wd);
    } else {
      calc_ex_(ex, 'WARN', 'WORKED_EXCEEDS_WORKING_DAYS', 'Worked days ' + inp.w + ' exceed working days ' + wd);
    }
  }
  return inp;
}
function calc_checkCfg_(method, cfg, ex) {
  var missing = requiredStatutoryKeys(method).filter(function (k) {
    return !cfg || cfg[k] === undefined || cfg[k] === null;
  });
  if (missing.length) {
    calc_ex_(ex, 'BLOCKER', 'MISSING_STATUTORY_KEY', 'Missing statutory keys: ' + missing.join(', '));
  }
}
function calc_writeAdjustments_(row, inp) {
  row.OT_HOURS = inp.ot;
  row.ARREARS = inp.ARREARS;
  row.DISPATCH_INCENTIVE = inp.DISPATCH_INCENTIVE;
  row.OTHER_ALLOWANCE = inp.OTHER_ALLOWANCE;
  row.LEAVE_ENCASHMENT = inp.LEAVE_ENCASHMENT;
  row.PRODUCTION_INCENTIVE = inp.PRODUCTION_INCENTIVE;
  row.OT_EXTRA_WORK = inp.OT_EXTRA_WORK;
  row.CANTEEN = inp.canteen;
  row.SOCIETY = inp.society;
  row.ADVANCE = inp.advance;
  row.TDS = inp.TDS;
  row.OTHER_DEDUCTION = inp.OTHER_DEDUCTION + inp.PENALTY + inp.CANTEEN_EXTRA;
}
function calc_finalize_(row, ex) {
  var bad = [];
  OUTPUT_COLUMNS.forEach(function (c) {
    if (typeof row[c] === 'number' && !isFinite(row[c])) { row[c] = null; bad.push(c); }
  });
  if (bad.length) calc_ex_(ex, 'BLOCKER', 'NON_FINITE_VALUE', 'Non-finite values in: ' + bad.join(', '));
  if (typeof row.NET_PAY === 'number' && row.NET_PAY < 0) {
    calc_ex_(ex, 'BLOCKER', 'NEGATIVE_NET_PAY', 'Net pay is negative (' + row.NET_PAY + ')');
  }
  var otherBlocker = ex.some(function (e) { return e.severity === 'BLOCKER' && e.code !== 'NEGATIVE_NET_PAY'; });
  if (otherBlocker) row.NET_PAY = null;
  var seen = {};
  var codes = [];
  ex.forEach(function (e) { if (!seen[e.code]) { seen[e.code] = true; codes.push(e.code); } });
  row.FLAGS = codes.join(';');
  return { row: row, exceptions: ex };
}
/* Shared PF / statutory pieces */
function calc_pf_(wage, cfg, rate) {
  return wage <= cfg.PF_WAGE_CEILING ? wage * rate : cfg.PF_MAX_EMPLOYEE;
}
function calc_mlwf_(period, cfg) {
  var m = calc_monthNum(period);
  return (cfg.MLWF_MONTHS || []).indexOf(m) >= 0 ? Number(cfg.MLWF_EMPLOYEE_RATE) : 0;
}
/* ------------------------------------------------------------------ */
/* STAFF                                                               */
/* ------------------------------------------------------------------ */
function calcStaff(ctx) {
  var ex = [];
  var row = calc_newRow_(ctx, 'STAFF');
  var cfg = ctx.cfg || {};
  var inp = calc_readInputs_(ctx, 'STAFF', row, ex);
  calc_checkCfg_('STAFF', cfg, ex);
  var s = ctx.salary;
  var fg = 0, basicPm = 0, zeroPay = false;
  if (!s) {
    calc_ex_(ex, 'BLOCKER', 'MISSING_SALARY_STRUCTURE', 'No SALARY_STRUCTURE row');
  } else {
    fg = calc_num(s.FIXED_GROSS_PM_AS_SOURCE_INR);
    basicPm = calc_num(s.BASIC_PM_INR);
    if (!isNaN(fg) && fg === 0 && ctx.zeroPayAllowed) {
      zeroPay = true; // ZERO_PAY_ALLOWED_EMP_IDS: zero salary is intentional, a normal all-zero row
    } else if (isNaN(fg) || fg <= 0) {
      calc_ex_(ex, 'BLOCKER', 'ZERO_SALARY_STRUCTURE', 'Fixed gross is zero or invalid');
      fg = 0;
    }
    if (isNaN(basicPm)) { calc_ex_(ex, 'BLOCKER', 'INVALID_NUMBER', 'BASIC_PM_INR is not a number'); basicPm = 0; }
    if (inp.ot > 0 && basicPm <= 0) calc_ex_(ex, 'BLOCKER', 'MISSING_BASIC_FOR_OT', 'OT hours present but BASIC_PM_INR is zero');
  }
  var pcts = cfg.STAFF_COMPONENT_PCTS || {};
  if (cfg.STAFF_COMPONENT_PCTS) {
    CALC_STAFF_COMPONENTS.forEach(function (c) {
      if (typeof pcts[c] !== 'number' || !isFinite(pcts[c])) {
        calc_ex_(ex, 'BLOCKER', 'MISSING_COMPONENT_PCT', 'STAFF_COMPONENT_PCTS lacks ' + c);
      }
    });
  }
  if (calc_hasBlocker_(ex)) return calc_finalize_(row, ex);
  var wd = inp.wd, w = inp.w;
  var gross = fg * w / wd;
  var earned = {};
  CALC_STAFF_COMPONENTS.forEach(function (c) { earned[c] = roundSheets(gross * pcts[c]); row[c] = earned[c]; });
  var pfWage = 0;
  (cfg.STAFF_PF_WAGE_COMPONENTS || []).forEach(function (c) {
    if (earned[c] === undefined) calc_ex_(ex, 'BLOCKER', 'UNKNOWN_PF_COMPONENT', 'Unknown PF wage component ' + c);
    else pfWage += earned[c];
  });
  if (calc_hasBlocker_(ex)) return calc_finalize_(row, ex);
  var ot = (basicPm / wd / 8) * Number(cfg.STAFF_OT_MULTIPLIER) * inp.ot;
  var pf = calc_pf_(pfWage, cfg, Number(cfg.PF_EMPLOYEE_RATE));
  var esi = fg <= cfg.ESI_EXEMPT_ABOVE ? roundSheets(fg * cfg.ESI_EMPLOYEE_RATE / wd * w) : 0;
  var pt = ptAmount(gross, calc_monthNameFromPeriod(ctx.period), row.EMP_ID, cfg, ctx.ptExemptSet, (ctx.emp || {}).GENDER);
  calc_ptInfo_(ex, ctx, gross, row.EMP_ID, cfg);
  var mlwf = zeroPay ? 0 : calc_mlwf_(ctx.period, cfg);
  var otherDed = inp.OTHER_DEDUCTION + inp.PENALTY + inp.CANTEEN_EXTRA;
  var ded = pf + esi + pt + inp.canteen + inp.society + inp.advance + inp.TDS + mlwf + otherDed;
  var extras = inp.ARREARS + inp.DISPATCH_INCENTIVE + inp.OTHER_ALLOWANCE + inp.LEAVE_ENCASHMENT +
    inp.PRODUCTION_INCENTIVE + inp.OT_EXTRA_WORK;
  var totalEarn = gross + ot + extras;
  calc_writeAdjustments_(row, inp);
  row.FIXED_GROSS = fg;
  row.GROSS_EARNINGS = calc_r2_(gross);
  row.OT_AMOUNT = calc_r2_(ot);
  row.TOTAL_EARNINGS = calc_r2_(totalEarn);
  row.PF_EMPLOYEE = calc_r2_(pf);
  row.ESI_EMPLOYEE = esi;
  row.PT = pt;
  row.MLWF = mlwf;
  row.TOTAL_DEDUCTIONS = calc_r2_(ded);
  row.NET_PAY = roundSheets(gross - ded + ot + extras);
  row.EMPLOYER_PF = roundSheets(calc_pf_(pfWage, cfg, Number(cfg.EMPLOYER_PF_RATE_STAFF)));
  row.EMPLOYER_ESI = fg <= cfg.ESI_EXEMPT_ABOVE ? roundSheets(fg * cfg.ESI_EMPLOYER_RATE / wd * w) : 0;
  row.BONUS_PROVISION = roundSheets(earned.BASIC * cfg.BONUS_RATE_STAFF);
  row.GRATUITY_PROVISION = roundSheets(earned.BASIC * cfg.GRATUITY_RATE_STAFF);
  return calc_finalize_(row, ex);
}
/* ------------------------------------------------------------------ */
/* PERMANENT_WORKER                                                    */
/* ------------------------------------------------------------------ */
function calcWorker(ctx) {
  var ex = [];
  var row = calc_newRow_(ctx, 'PERMANENT_WORKER');
  var cfg = ctx.cfg || {};
  var inp = calc_readInputs_(ctx, 'PERMANENT_WORKER', row, ex);
  calc_checkCfg_('PERMANENT_WORKER', cfg, ex);
  var s = ctx.salary;
  var m = {};
  var fg = 0;
  if (!s) {
    calc_ex_(ex, 'BLOCKER', 'MISSING_SALARY_STRUCTURE', 'No SALARY_STRUCTURE row');
  } else {
    var keys = { BASIC: 'BASIC_PM_INR', HRA: 'HRA_PM_INR', CONVEYANCE: 'CONVEYANCE_PM_INR', WASHING: 'WASHING_PM_INR',
      EDUCATION: 'EDUCATION_PM_INR', HEAT: 'HEAT_MASTER_INR', VDA: 'VDA_MASTER_INR', PRODUCTION: 'PRODUCTION_MASTER_INR' };
    Object.keys(keys).forEach(function (k) {
      var n = calc_num(s[keys[k]]);
      if (isNaN(n) || n < 0) { calc_ex_(ex, 'BLOCKER', 'INVALID_NUMBER', keys[k] + ' is invalid'); n = 0; }
      m[k] = n;
    });
    fg = calc_num(s.FIXED_GROSS_PM_AS_SOURCE_INR);
    if (isNaN(fg) || fg < 0) { calc_ex_(ex, 'BLOCKER', 'INVALID_NUMBER', 'FIXED_GROSS_PM_AS_SOURCE_INR is invalid'); fg = 0; }
    if (!ex.length && m.BASIC + m.HRA + m.CONVEYANCE + m.WASHING + m.EDUCATION <= 0) {
      calc_ex_(ex, 'BLOCKER', 'ZERO_SALARY_STRUCTURE', 'All worker master components are zero');
    }
  }
  if (inp.pp === null) calc_ex_(ex, 'BLOCKER', 'MISSING_PHYSICAL_PRESENT_DAYS', 'PHYSICAL_PRESENT_DAYS is required for VDA');
  // Production (efficiency) pay = the slab amount for floor(pct) from EFFICIENCY_CONFIG: <81 -> 0, 81..85 -> slab,
  // >85 -> the 85 slab. It is an earning, prorated by PHYSICAL present days / WORKING_DAYS (capped at the slab; leave, PH
  // and week-off do not count), as the old salary sheet pays it. No deduction line. No % submitted -> 0 + WARN.
  var pct = ctx.efficiencyPct;
  var pctNum = calc_isBlank(pct) ? NaN : calc_num(pct);
  var pctMissing = calc_isBlank(pct);
  if (pctMissing) {
    calc_ex_(ex, 'WARN', 'EFFICIENCY_NOT_SUBMITTED', 'No efficiency % submitted: production allowance is 0');
  } else {
    if (isNaN(pctNum) || pctNum < 0 || pctNum > 100) {
      calc_ex_(ex, 'BLOCKER', 'INVALID_EFFICIENCY_PCT', 'Efficiency % must be between 0 and 100');
    }
    if (!ctx.efficiencyConfig || !ctx.efficiencyConfig.length) {
      calc_ex_(ex, 'BLOCKER', 'MISSING_EFFICIENCY_CONFIG', 'EFFICIENCY_CONFIG is empty');
    }
  }
  if (ctx.physicalDaysSource === 'EFFICIENCY_OVERRIDE') {
    calc_ex_(ex, 'WARN', 'PHYSICAL_DAYS_FROM_EFFICIENCY_FORM', 'PHYSICAL_PRESENT_DAYS taken from the efficiency form override');
  }
  if (calc_hasBlocker_(ex)) return calc_finalize_(row, ex);
  var wd = inp.wd, w = inp.w, pp = inp.pp;
  var basic = roundSheets(m.BASIC / wd * w);
  var hra = roundSheets(m.HRA / wd * w);
  var conv = roundSheets(m.CONVEYANCE / wd * w);
  var wash = roundSheets(m.WASHING / wd * w);
  var edu = roundSheets(m.EDUCATION / wd * w);
  var heat = m.HEAT === 150 ? roundSheets(w * cfg.WORKER_HEAT_RATE) : 0;
  var vda = roundSheets(cfg.WORKER_VDA_RATE * pp);
  var eligible = pctMissing ? 0 : efficiencySlab(pctNum, ctx.efficiencyConfig);
  var prod = wd > 0 ? Math.min(eligible, roundSheets(eligible * pp / wd)) : 0;
  var ap = basic + hra + conv + wash + edu;
  // OT rate uses the CURRENT VDA rate (WORKER_VDA_RATE per day) x working days, not the master's monthly VDA
  var ot = ((m.BASIC + Number(cfg.WORKER_VDA_RATE) * wd) / wd / 8) * Number(cfg.WORKER_OT_MULTIPLIER) * inp.ot;
  var extras = inp.DISPATCH_INCENTIVE + inp.OTHER_ALLOWANCE + inp.LEAVE_ENCASHMENT + inp.ARREARS +
    inp.PRODUCTION_INCENTIVE + inp.OT_EXTRA_WORK;
  var totalEarn = roundSheets(ap + heat + vda + prod + ot + extras);
  var pfWage = basic + vda;
  var pf = roundSheets(calc_pf_(pfWage, cfg, Number(cfg.PF_EMPLOYEE_RATE)));
  var esiApplies = fg <= cfg.ESI_EXEMPT_ABOVE;
  var esi = esiApplies ? roundSheets(fg * cfg.ESI_EMPLOYEE_RATE / wd * w) : 0;
  if (esi > 0) calc_ex_(ex, 'WARN', 'WORKER_ESI_BASIS_UNCONFIRMED', 'Worker ESI basis (fixed gross) is unconfirmed');
  var pt = ptAmount(totalEarn, calc_monthNameFromPeriod(ctx.period), row.EMP_ID, cfg, ctx.ptExemptSet, (ctx.emp || {}).GENDER);
  calc_ptInfo_(ex, ctx, totalEarn, row.EMP_ID, cfg);
  var mlwf = calc_mlwf_(ctx.period, cfg);
  var otherDed = inp.OTHER_DEDUCTION + inp.PENALTY + inp.CANTEEN_EXTRA;
  var ded = pf + esi + pt + inp.canteen + inp.society + inp.advance + mlwf + inp.TDS + otherDed;
  calc_writeAdjustments_(row, inp);
  row.FIXED_GROSS = fg;
  row.BASIC = basic; row.HRA = hra; row.CONVEYANCE = conv; row.WASHING = wash; row.EDUCATION = edu;
  row.MEDICAL = 0; row.PRO_DEV = 0; row.COMMUNICATION = 0; row.UNIFORM = 0;
  row.HEAT = heat; row.VDA = vda; row.PRODUCTION_ALLOWANCE = prod;
  row.GROSS_EARNINGS = ap;
  row.OT_AMOUNT = calc_r2_(ot);
  row.TOTAL_EARNINGS = totalEarn;
  row.PF_EMPLOYEE = pf;
  row.ESI_EMPLOYEE = esi;
  row.PT = pt;
  row.MLWF = mlwf;
  row.EFFICIENCY_PCT = pctMissing ? null : pctNum;
  row.EFFICIENCY_ELIGIBLE_AMOUNT = eligible;
  row.EFFICIENCY_DEDUCTION = 0;
  row.TOTAL_DEDUCTIONS = calc_r2_(ded);
  row.NET_PAY = roundSheets(totalEarn - ded);
  row.EMPLOYER_PF = roundSheets(calc_pf_(pfWage, cfg, Number(cfg.EMPLOYER_PF_RATE_WORKER)));
  row.EMPLOYER_ESI = esiApplies ? roundSheets(fg * cfg.ESI_EMPLOYER_RATE / wd * w) : 0;
  row.BONUS_PROVISION = roundSheets(pfWage * cfg.BONUS_RATE_WORKER);
  row.GRATUITY_PROVISION = roundSheets(pfWage * cfg.GRATUITY_RATE_WORKER);
  return calc_finalize_(row, ex);
}
/* ------------------------------------------------------------------ */
/* CONSULTANT / PUNE_STAFF                                             */
/* ------------------------------------------------------------------ */
function calc_simple_(ctx, method) {
  var ex = [];
  var population = ctx.population || method;
  var row = calc_newRow_(ctx, method);
  var inp = calc_readInputs_(ctx, method, row, ex);
  var r = ctx.rate;
  var basis = null, rate = 0, mg = 0;
  if (!r) {
    calc_ex_(ex, 'BLOCKER', 'MISSING_RATE_PROFILE', 'No PAYROLL_RATE_PROFILE row');
  } else {
    basis = String(r.PAY_BASIS || '').trim().toUpperCase();
    rate = calc_num(r.RATE_AMOUNT_INR);
    mg = calc_num(r.MONTHLY_GROSS_INR);
    if (method === 'PUNE_STAFF') {
      if (basis !== 'MONTHLY_GROSS_PRORATED') {
        calc_ex_(ex, 'BLOCKER', 'INVALID_PAY_BASIS', population + ' requires MONTHLY_GROSS_PRORATED, got "' + basis + '"');
      }
    } else if (basis !== 'DAILY_RATE' && basis !== 'MONTHLY_GROSS_PRORATED') {
      calc_ex_(ex, 'BLOCKER', 'INVALID_PAY_BASIS', 'Unknown PAY_BASIS "' + basis + '"');
    }
    if (basis === 'DAILY_RATE' && (isNaN(rate) || rate <= 0)) {
      calc_ex_(ex, 'BLOCKER', 'ZERO_RATE', 'RATE_AMOUNT_INR is zero or invalid');
    }
    if (basis === 'MONTHLY_GROSS_PRORATED' && (isNaN(mg) || mg <= 0)) {
      calc_ex_(ex, 'BLOCKER', 'ZERO_RATE', 'MONTHLY_GROSS_INR is zero or invalid');
    }
    if (basis === 'MONTHLY_GROSS_PRORATED' && method === 'CONSULTANT' && inp.ot > 0) {
      calc_ex_(ex, 'BLOCKER', 'BLOCK_NONZERO_OT_UNTIL_ACCOUNTS_CONFIRM', 'Monthly-gross consultant has OT hours');
    }
    if (calc_isProxyRate(r)) {
      calc_ex_(ex, 'WARN', 'PROXY_RATE_JUL2026', 'Rate is the approved July 2026 proxy (VERSION_STATE ' + r.VERSION_STATE + ')');
    }
  }
  if (inp.DISPATCH_INCENTIVE !== 0 || inp.LEAVE_ENCASHMENT !== 0) {
    calc_ex_(ex, 'BLOCKER', 'ADJUSTMENT_NOT_APPLICABLE',
      'DISPATCH_INCENTIVE / LEAVE_ENCASHMENT are not payable for ' + population);
  }
  if (calc_hasBlocker_(ex)) return calc_finalize_(row, ex);
  var wd = inp.wd, w = inp.w;
  var gross, ot;
  if (basis === 'DAILY_RATE') {
    gross = rate * w;
    ot = rate / 8 * inp.ot;
    row.RATE = rate;
  } else {
    gross = mg * w / wd;
    ot = method === 'PUNE_STAFF' ? mg / wd / 8 * inp.ot : 0;
    row.FIXED_GROSS = mg;
  }
  var otherDed = inp.OTHER_DEDUCTION + inp.PENALTY + inp.CANTEEN_EXTRA + inp.TDS;
  var ded = inp.canteen + inp.society + inp.advance + otherDed;
  var extras = inp.OTHER_ALLOWANCE + inp.PRODUCTION_INCENTIVE + inp.OT_EXTRA_WORK + inp.ARREARS;
  calc_writeAdjustments_(row, inp);
  row.PAY_BASIS = basis;
  row.GROSS_EARNINGS = calc_r2_(gross);
  row.OT_AMOUNT = calc_r2_(ot);
  row.TOTAL_EARNINGS = calc_r2_(gross + ot + extras);
  row.PF_EMPLOYEE = 0; row.ESI_EMPLOYEE = 0; row.PT = 0; row.MLWF = 0;
  row.TOTAL_DEDUCTIONS = calc_r2_(ded);
  row.NET_PAY = roundSheets(gross - ded + ot + extras);
  row.EMPLOYER_PF = 0; row.EMPLOYER_ESI = 0; row.BONUS_PROVISION = 0; row.GRATUITY_PROVISION = 0;
  return calc_finalize_(row, ex);
}
function calcConsultant(ctx) { return calc_simple_(ctx, 'CONSULTANT'); }
function calcPune(ctx) { return calc_simple_(ctx, 'PUNE_STAFF'); }
function calcEmployee(ctx) {
  switch (calc_methodOf_(ctx)) {
    case 'STAFF': return calcStaff(ctx);
    case 'PERMANENT_WORKER': return calcWorker(ctx);
    case 'CONSULTANT': return calcConsultant(ctx);
    case 'PUNE_STAFF': return calcPune(ctx);
    default:
      var ex = [];
      var row = calc_newRow_(ctx || {}, ctx && ctx.population ? ctx.population : null);
      calc_ex_(ex, 'BLOCKER', 'UNKNOWN_POPULATION', 'Unknown population "' + (ctx && ctx.population) + '"');
      return calc_finalize_(row, ex);
  }
}
// ===== 31_Readiness.gs =====
/**
 * 31_Readiness.gs - payroll readiness (DESIGN section 3). buildReadiness is pure; checkReadiness gathers inputs
 * from the sheets (via engine_readSources_ in 32_Engine.gs), runs the checks and rewrites PAYROLL_READINESS
 * rows for the period (other periods are never touched). Only STATUS = BLOCKED (global problems) blocks approval;
 * STATUS = HOLD lists employee-level problems: those employees are excluded from NET / hash / lock and the rest of
 * the population continues. Helpers are prefixed rdy_.
 */
var RDY_MAX_IDS = 20;
var RDY_UNASSIGNED = '(UNASSIGNED)';
var RDY_REQUIRED_FEEDS = ['CANTEEN', 'OT', 'ADVANCE', 'SOCIETY', 'ADJUSTMENTS', 'LEAVE'];
var RDY_ATT_FIELDS = ['PRESENT_DAYS', 'PHYSICAL_PRESENT_DAYS', 'WEEK_OFF', 'PH', 'EL_AVAILED', 'CL_AVAILED',
  'SL_AVAILED', 'PAID_LEAVE_OTHER', 'ABSENT_LWP_DAYS'];
var RDY_CHECK_NAMES = ['PERIOD_WORKING_DAYS', 'ATTENDANCE_COVERAGE', 'ATTENDANCE_APPROVED_VALID',
  'DAILY_ATTENDANCE_COMPLETE', 'SALARY_PRESENT_NONZERO', 'FEEDS_COMPLETE', 'OT_EXCEPTIONS', 'STATUTORY_CONFIG',
  'DUPLICATE_MASTER_IDS', 'CONSULTANT_MONTHLY_OT', 'EFFICIENCY_CONFIG_CONFIRMED', 'NEGATIVE_NET_PAY',
  'PAY_STRUCTURE_APPROVED', 'CANTEEN_EFFICIENCY_EXCEPTIONS', 'LEAVE_EXCEPTIONS', 'ATTENDANCE_DISPUTES'];
/** Engine HOLD codes that already have their own readiness check (CALC_BLOCKERS lists only the others). */
var RDY_COVERED_CODES = ['SALARY_NOT_APPROVED', 'NEGATIVE_NET_PAY', 'MISSING_ATTENDANCE', 'DUPLICATE_ATTENDANCE_ROWS', 'ATTENDANCE_NOT_APPROVED',
  'ATTENDANCE_INVALID_VALUE', 'ATTENDANCE_OVER_MONTH', 'HR_OVERRIDE_WITHOUT_REASON', 'DAILY_ATTENDANCE_MISSING',
  'DUPLICATE_MASTER_ID', 'OT_EXCEPTION', 'CANTEEN_EXCEPTION', 'EFFICIENCY_EXCEPTION', 'LEAVE_EXCEPTION',
  'ATTENDANCE_DISPUTE', 'MISSING_SALARY_STRUCTURE', 'ZERO_SALARY_STRUCTURE', 'MISSING_RATE_PROFILE', 'ZERO_RATE',
  'BLOCK_NONZERO_OT_UNTIL_ACCOUNTS_CONFIRM'];
// ---------------------------------------------------------------- pure helpers
function rdy_id_(v) { return String(v == null ? '' : v).trim(); }
/** blank -> 0; numeric -> number; anything else -> NaN. */
function rdy_num_(v) {
  if (v === '' || v == null) return 0;
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  var s = String(v).replace(/,/g, '').trim();
  if (s === '' || isNaN(Number(s))) return NaN;
  return Number(s);
}
function rdy_uniq_(arr) {
  var seen = {}, out = [];
  arr.forEach(function (x) { if (!seen[x]) { seen[x] = true; out.push(x); } });
  return out;
}
/** Up to 20 items then ", +N more". */
function rdy_list_(items) {
  var a = items || [];
  var head = a.slice(0, RDY_MAX_IDS).join(', ');
  return a.length > RDY_MAX_IDS ? head + ', +' + (a.length - RDY_MAX_IDS) + ' more' : head;
}
/** blockers = global (BLOCKED), holds = employee-level (HOLD), warns (WARN). Precedence BLOCKED > HOLD > WARN > READY. */
function rdy_res_(blockers, warns, okDetail, holds) {
  holds = holds || [];
  var parts = [];
  if (blockers.length) parts.push(blockers.join('; '));
  if (holds.length) parts.push('employee HOLD (excluded from NET and lock): ' + holds.join('; '));
  if (warns.length) parts.push(warns.join('; '));
  if (blockers.length) return { status: 'BLOCKED', detail: parts.join(' | ') };
  if (holds.length) return { status: 'HOLD', detail: parts.join(' | ') };
  if (warns.length) return { status: 'WARN', detail: parts.join(' | ') };
  return { status: 'READY', detail: okDetail || 'OK' };
}
function rdy_set_(list) {
  var s = {};
  if (Array.isArray(list)) list.forEach(function (x) { s[rdy_id_(x)] = true; });
  else if (list && typeof list === 'object') Object.keys(list).forEach(function (k) { if (list[k]) s[k] = true; });
  return s;
}
function rdy_worked_(row, method) {
  var n = function (k) { return rdy_num_(row[k]); };
  var w = n('PRESENT_DAYS') + n('EL_AVAILED') + n('CL_AVAILED') + n('SL_AVAILED') + n('PH') + n('PAID_LEAVE_OTHER');
  if (method !== 'PERMANENT_WORKER') w += n('WEEK_OFF');
  return w;
}
/** CALC_METHOD of the population under check (inputs.method, else the configured / built-in method of the category). */
function rdy_method_(inputs) {
  if (inputs.method) return String(inputs.method).trim().toUpperCase();
  return typeof categoryMethod === 'function' ? (categoryMethod(inputs.population) || inputs.population) : inputs.population;
}
/**
 * Pay-structure approval gate shared by the readiness check and the engine. ids = the population's employee ids;
 * pay = {id: SALARY_STRUCTURE row or PAYROLL_RATE_PROFILE row}; salaryBased = the method reads SALARY_STRUCTURE
 * (STAFF / PERMANENT_WORKER), otherwise PAYROLL_RATE_PROFILE. A row counts as approved when HR_APPROVED_BY is set
 * (salary structure) or VERSION_STATE is an approved state (rate profile; blank = no gate).
 * Returns {unapproved:[ids], approvedCount, mode}: mode BLOCK = NO row of the population is approved (population-level
 * blocker, the initial sign-off has not happened), HOLD = some are approved so the unapproved ones (added later, e.g.
 * new joiners or salary revisions) are per-employee holds SALARY_NOT_APPROVED, OK = nothing unapproved.
 */
function rdy_payGate_(ids, pay, salaryBased) {
  var unapproved = [], approved = 0;
  (ids || []).forEach(function (id) {
    var r = (pay || {})[id];
    if (!r) return;
    var ok = salaryBased ? rdy_id_(r.HR_APPROVED_BY) !== '' : calc_isRateApproved(r);
    if (ok) approved++; else unapproved.push(id);
  });
  var mode = !unapproved.length ? 'OK' : (approved === 0 ? 'BLOCK' : 'HOLD');
  return { unapproved: unapproved, approvedCount: approved, mode: mode };
}
function rdy_salaryBased_(method) { return method === 'STAFF' || method === 'PERMANENT_WORKER'; }
/** Attendance rows relevant to this population (its category, or unknown category and not active elsewhere). */
function rdy_popAttendance_(inputs, rosterSet) {
  var pop = inputs.population;
  var all = inputs.allActiveIds ? rdy_set_(inputs.allActiveIds) : null;
  return (inputs.attendanceRows || []).filter(function (r) {
    var id = rdy_id_(r.EMP_ID);
    var cat = rdy_id_(r.PAYROLL_CATEGORY);
    if (cat === pop) return true;
    if (rosterSet[id]) return true;
    if (cat === '' || !isKnownPopulation(cat)) return !(all && all[id]);
    return false;
  });
}
// ---------------------------------------------------------------- the 12 checks
function rdy_check1_(inputs) {
  var row = inputs.periodCategoryRow;
  if (!row) return { status: 'BLOCKED', detail: 'No PAYROLL_PERIOD_CATEGORY row for ' + inputs.period + ' x ' + inputs.population };
  var wd = rdy_num_(row.WORKING_DAYS);
  var dim = daysInMonth(inputs.period);
  if (row.WORKING_DAYS === '' || row.WORKING_DAYS == null || isNaN(wd) || wd <= 0) {
    return { status: 'BLOCKED', detail: 'WORKING_DAYS must be a positive number (got "' + (row.WORKING_DAYS == null ? '' : row.WORKING_DAYS) + '")' };
  }
  if (wd > dim) return { status: 'BLOCKED', detail: 'WORKING_DAYS ' + wd + ' exceeds days in month ' + dim };
  return { status: 'READY', detail: 'WORKING_DAYS=' + wd };
}
function rdy_check2_(inputs, ctx) {
  var counts = {};
  ctx.attRows.forEach(function (r) { var id = rdy_id_(r.EMP_ID); counts[id] = (counts[id] || 0) + 1; });
  var missing = ctx.rosterIds.filter(function (id) { return !counts[id]; });
  var dups = Object.keys(counts).filter(function (id) { return counts[id] > 1; });
  var unknown = Object.keys(counts).filter(function (id) { return !ctx.rosterSet[id]; });
  var b = [], h = [];
  if (missing.length) h.push('no attendance row: ' + rdy_list_(missing));
  if (dups.length) h.push('duplicate attendance rows: ' + rdy_list_(dups));
  if (unknown.length) b.push('unknown/inactive EMP_ID in attendance: ' + rdy_list_(unknown));
  return rdy_res_(b, [], ctx.rosterIds.length + ' employees covered', h);
}
function rdy_check3_(inputs, ctx) {
  var pop = inputs.population, method = rdy_method_(inputs), dim = daysInMonth(inputs.period);
  var wd = inputs.periodCategoryRow ? rdy_num_(inputs.periodCategoryRow.WORKING_DAYS) : NaN;
  var notApproved = [], badNum = [], overDim = [], overWd = [], noReason = [];
  ctx.attRows.forEach(function (r) {
    var id = rdy_id_(r.EMP_ID);
    if (rdy_id_(r.APPROVAL_STATUS).toUpperCase() !== 'APPROVED') notApproved.push(id);
    var bad = false;
    RDY_ATT_FIELDS.forEach(function (k) {
      if (k === 'PRESENT_DAYS' && (r[k] === '' || r[k] == null)) { bad = true; return; }
      var n = rdy_num_(r[k]);
      if (isNaN(n) || n < 0) bad = true;
    });
    if (bad) { badNum.push(id); return; }
    var w = rdy_worked_(r, method);
    if (w > dim) overDim.push(id + '(' + w + ')');
    else if (isFinite(wd) && wd > 0 && w > wd) overWd.push(id + '(' + w + ')');
    if (rdy_id_(r.HR_OVERRIDE).toUpperCase() === 'Y' && rdy_id_(r.OVERRIDE_REASON) === '') noReason.push(id);
  });
  var h = [], w = [];
  if (notApproved.length) h.push('attendance not APPROVED: ' + rdy_list_(notApproved));
  if (badNum.length) h.push('blank/non-numeric/negative day fields: ' + rdy_list_(badNum));
  if (overDim.length) h.push('ATTENDANCE_OVER_MONTH (worked days exceed days in month): ' + rdy_list_(overDim));
  if (noReason.length) h.push('HR_OVERRIDE=Y without OVERRIDE_REASON: ' + rdy_list_(noReason));
  if (overWd.length) {
    var msg = 'worked days exceed WORKING_DAYS: ' + rdy_list_(overWd);
    if (method === 'PERMANENT_WORKER') h.push(msg); else w.push(msg);
  }
  return rdy_res_([], w, ctx.attRows.length + ' rows approved and valid', h);
}
function rdy_check4_(inputs, ctx) {
  var m = inputs.dailyMissingByEmp;
  if (m == null) return { status: 'READY', detail: 'No daily attendance data for period (monthly entry)' };
  var bad = ctx.rosterIds.filter(function (id) { return m[id] && m[id].length; })
    .map(function (id) { return id + '(' + m[id].length + ' dates, from ' + m[id][0] + ')'; });
  return rdy_res_([], [], 'Daily attendance complete', bad.length ? ['missing daily dates: ' + rdy_list_(bad)] : []);
}
function rdy_check5_(inputs, ctx) {
  var method = rdy_method_(inputs);
  var missing = [], zero = [];
  ctx.rosterIds.forEach(function (id) {
    if (rdy_salaryBased_(method)) {
      var s = (inputs.salaryByEmp || {})[id];
      if (!s) { missing.push(id); return; }
      var fg = rdy_num_(s.FIXED_GROSS_PM_AS_SOURCE_INR), basic = rdy_num_(s.BASIC_PM_INR);
      if (!(fg > 0) && !(basic > 0) && !(inputs.zeroPayIds && inputs.zeroPayIds[id.toUpperCase()])) zero.push(id);
    } else {
      var r = (inputs.rateByEmp || {})[id];
      if (!r) { missing.push(id); return; }
      var basis = rdy_id_(r.PAY_BASIS).toUpperCase();
      var amt = basis === 'DAILY_RATE' ? rdy_num_(r.RATE_AMOUNT_INR) : rdy_num_(r.MONTHLY_GROSS_INR);
      if (!(amt > 0)) zero.push(id);
    }
  });
  var h = [];
  if (missing.length) h.push('no salary structure / rate profile: ' + rdy_list_(missing));
  if (zero.length) h.push('zero pay structure: ' + rdy_list_(zero));
  return rdy_res_([], [], 'Pay structure present for all', h);
}
function rdy_check6_(inputs) {
  var feeds = RDY_REQUIRED_FEEDS.slice();
  if (rdy_method_(inputs) === 'PERMANENT_WORKER') feeds.push('EFFICIENCY');
  var fs = inputs.feedStatus || {};
  var open = feeds.filter(function (f) {
    var v = fs[f];
    if (v && typeof v === 'object') v = v.STATUS;
    return String(v == null ? '' : v).trim().toUpperCase() !== 'COMPLETE';
  });
  return rdy_res_(open.length ? ['feeds not COMPLETE: ' + open.join(', ')] : [], [], 'All required feeds COMPLETE');
}
function rdy_check7_(inputs, ctx) {
  var all = inputs.allActiveIds ? rdy_set_(inputs.allActiveIds) : null;
  var own = [], unknown = [];
  (inputs.otExceptionRows || []).forEach(function (r) {
    if (rdy_id_(r.ELIGIBILITY).toUpperCase() !== 'EXCEPTION') return;
    var p = normalizePeriod(r.PAYROLL_MONTH);
    if (p && p !== inputs.period) return;
    var id = rdy_id_(r.EMP_ID);
    if (ctx.rosterSet[id]) own.push(id);
    // unattributable (unknown EMP_ID) exceptions block every population - fail closed
    else if (all ? !all[id] : false) unknown.push(id === '' ? '(blank EMP_ID)' : id);
  });
  var b = unknown.length ? ['OT exceptions for unknown EMP_ID (' + unknown.length + '): ' + rdy_list_(rdy_uniq_(unknown))] : [];
  var h = own.length ? ['OT exceptions (' + own.length + '): ' + rdy_list_(rdy_uniq_(own))] : [];
  var w = inputs.pendingOtCount > 0 ? ['pending OT events: ' + inputs.pendingOtCount] : [];
  return rdy_res_(b, w, 'No OT exceptions', h);
}
function rdy_check8_(inputs) {
  var pop = inputs.population;
  var required = requiredStatutoryKeys(rdy_method_(inputs));
  if (!required.length) return { status: 'READY', detail: 'No statutory keys required for ' + pop };
  var st = inputs.statutoryResolved;
  if (!st) return { status: 'BLOCKED', detail: 'Statutory config not resolved for ' + inputs.period };
  var b = [];
  if (st.missing && st.missing.length) b.push('missing keys: ' + st.missing.join(', '));
  if (st.invalid && st.invalid.length) b.push('invalid values: ' + st.invalid.join(', '));
  if (st.unapproved && st.unapproved.length) {
    b.push('not approved by Accounts (APPROVED_BY blank; use HR OS > Payroll > Approve statutory config): ' + st.unapproved.join(', '));
  }
  return rdy_res_(b, [], 'All statutory keys present and approved');
}
function rdy_check9_(inputs, ctx) {
  var counts = {};
  (inputs.roster || []).forEach(function (e) { var id = rdy_id_(e.EMP_ID); counts[id] = (counts[id] || 0) + 1; });
  var dups = Object.keys(counts).filter(function (id) { return counts[id] > 1; });
  (inputs.masterDuplicateIds || []).forEach(function (x) {
    var id = rdy_id_(x);
    if (ctx.rosterSet[id] && dups.indexOf(id) < 0) dups.push(id);
  });
  return rdy_res_([], [], 'No duplicates', dups.length ? ['duplicate active EMP_ID in EMPLOYEE_MASTER: ' + rdy_list_(dups)] : []);
}
function rdy_check10_(inputs, ctx) {
  if (rdy_method_(inputs) !== 'CONSULTANT') return { status: 'READY', detail: 'Not applicable' };
  var ot = inputs.otHoursByEmp || {};
  var bad = ctx.rosterIds.filter(function (id) {
    var r = (inputs.rateByEmp || {})[id];
    if (!r) return false;
    var basis = rdy_id_(r.PAY_BASIS).toUpperCase();
    return basis === 'MONTHLY_GROSS_PRORATED' && rdy_num_(ot[id]) > 0;
  });
  return rdy_res_([], [], 'No monthly consultant OT',
    bad.length ? ['monthly consultant with OT hours (BLOCK_NONZERO_OT_UNTIL_ACCOUNTS_CONFIRM): ' + rdy_list_(bad)] : []);
}
function rdy_check11_(inputs) {
  if (rdy_method_(inputs) !== 'PERMANENT_WORKER') return { status: 'READY', detail: 'Not applicable' };
  var rows = inputs.efficiencyConfigRows || [];
  var unconfirmed = rows.filter(function (r) { return rdy_id_(r.IMPLEMENTATION_STATE).toUpperCase() !== 'CONFIRMED'; });
  if (!rows.length) return { status: 'WARN', detail: 'EFFICIENCY_CONFIG has no rows' };
  if (unconfirmed.length) {
    return { status: 'WARN', detail: unconfirmed.length + ' of ' + rows.length + ' EFFICIENCY_CONFIG rows not CONFIRMED (state: ' +
      rdy_uniq_(unconfirmed.map(function (r) { return rdy_id_(r.IMPLEMENTATION_STATE) || '(blank)'; })).join(', ') + ')' };
  }
  return { status: 'READY', detail: 'EFFICIENCY_CONFIG CONFIRMED' };
}
function rdy_check12_(inputs) {
  if (!inputs.calcResults) return { status: 'READY', detail: 'No draft calculated yet' };
  var neg = [];
  inputs.calcResults.forEach(function (res) {
    var row = res.row || {};
    var flagged = (res.exceptions || []).some(function (e) { return e.code === 'NEGATIVE_NET_PAY'; });
    if (flagged || (typeof row.NET_PAY === 'number' && row.NET_PAY < 0)) neg.push(rdy_id_(row.EMP_ID));
  });
  return rdy_res_([], [], 'No negative net pay', neg.length ? ['negative net pay: ' + rdy_list_(neg)] : []);
}
/**
 * Sheet rules R11 / R27 / PROCESS_FLOW 1.0: pay structures must be approved before they are used.
 * SALARY_STRUCTURE categories: the effective row needs HR_APPROVED_BY. PAYROLL_RATE_PROFILE categories: VERSION_STATE
 * must be an approved state (blank = no gate); USER_APPROVED_JULY_PROXY counts as approved but raises a WARN
 * (PROXY_RATE_JUL2026, R28). Population-level BLOCKER only when NO row of the population is approved (the initial HR
 * sign-off is missing); rows added after that sign-off (new joiners, salary revisions) are per-employee HOLDs
 * (SALARY_NOT_APPROVED) - the rest of the population is not blocked.
 */
function rdy_check13_(inputs, ctx) {
  var method = rdy_method_(inputs), b = [], w = [], h = [];
  var salaryBased = rdy_salaryBased_(method);
  var gate = rdy_payGate_(ctx.rosterIds, salaryBased ? inputs.salaryByEmp : inputs.rateByEmp, salaryBased);
  if (gate.mode === 'BLOCK') {
    b.push(salaryBased
      ? 'SALARY_STRUCTURE not HR-approved for this population (HR_APPROVED_BY blank; use HR OS > Payroll > Approve salary structure): ' + rdy_list_(gate.unapproved)
      : 'PAYROLL_RATE_PROFILE not approved for this population (VERSION_STATE): ' + rdy_list_(gate.unapproved));
  } else if (gate.mode === 'HOLD') {
    h.push('SALARY_NOT_APPROVED (' + (salaryBased ? 'HR_APPROVED_BY blank' : 'VERSION_STATE not approved') + '; HR OS > Payroll > Approve salary structure): ' + rdy_list_(gate.unapproved));
  }
  if (!salaryBased) {
    var rates = inputs.rateByEmp || {};
    var proxy = ctx.rosterIds.filter(function (id) { return rates[id] && calc_isRateApproved(rates[id]) && calc_isProxyRate(rates[id]); });
    if (proxy.length) w.push('PROXY_RATE_JUL2026: ' + proxy.length + ' employee(s) paid on the approved July 2026 proxy rates');
  }
  return rdy_res_(b, w, 'Pay structure approved', h);
}
/** Splits exception rows into employees of this population (known) and unattributable ones (unknown). */
function rdy_exceptionList_(rows, ctx, allowUnknown) {
  var known = [], unknown = [];
  (rows || []).forEach(function (r) {
    var id = rdy_id_(r.EMP_ID);
    var text = (id || '(blank EMP_ID)') + (r.reason ? ': ' + r.reason : '');
    if (ctx.rosterSet[id]) known.push(text);
    else if (allowUnknown(id)) unknown.push(text);
  });
  return { known: known, unknown: unknown };
}
/**
 * Canteen / efficiency: when the LATEST response of an employee is invalid (EXCEPTION row) there is no fallback to an
 * older valid one. The exception holds the employee (HOLD); unknown / inactive EMP_IDs cannot be attributed and block
 * every population for canteen, and the worker population for efficiency.
 */
function rdy_check14_(inputs, ctx) {
  var pop = inputs.population, all = inputs.allActiveIds ? rdy_set_(inputs.allActiveIds) : null;
  var unknownAll = function (id) { return all ? !all[id] : false; };
  var canteen = rdy_exceptionList_(inputs.canteenExceptions, ctx, unknownAll);
  var eff = rdy_exceptionList_(inputs.efficiencyExceptions, ctx, function (id) { return rdy_method_(inputs) === 'PERMANENT_WORKER' && unknownAll(id); });
  var b = [], h = [];
  if (canteen.unknown.length) b.push('canteen EXCEPTION rows for unknown EMP_ID (' + canteen.unknown.length + '): ' + rdy_list_(canteen.unknown));
  if (eff.unknown.length) b.push('efficiency EXCEPTION rows for unknown EMP_ID (' + eff.unknown.length + '): ' + rdy_list_(eff.unknown));
  if (canteen.known.length) h.push('canteen EXCEPTION rows (' + canteen.known.length + '): ' + rdy_list_(canteen.known));
  if (eff.known.length) h.push('efficiency EXCEPTION rows (' + eff.known.length + '): ' + rdy_list_(eff.known));
  return rdy_res_(b, [], 'No canteen / efficiency exceptions', h);
}
/** Leave sync: current EXCEPTION rows in INPUT_LEAVE hold the employee; an unreachable leave source blocks the population. */
function rdy_check15_(inputs, ctx) {
  var all = inputs.allActiveIds ? rdy_set_(inputs.allActiveIds) : null;
  var lv = rdy_exceptionList_(inputs.leaveExceptions, ctx, function (id) { return all ? !all[id] : false; });
  var b = [], h = [];
  if (rdy_id_(inputs.leaveSyncError)) b.push('LEAVE_SOURCE_UNREACHABLE: ' + rdy_id_(inputs.leaveSyncError));
  if (lv.unknown.length) b.push('leave EXCEPTION rows for unknown EMP_ID (' + lv.unknown.length + '): ' + rdy_list_(lv.unknown));
  if (lv.known.length) h.push('leave EXCEPTION rows (' + lv.known.length + '): ' + rdy_list_(lv.known));
  return rdy_res_(b, [], 'No leave exceptions', h);
}
/** Daily-vs-register attendance disputes (October onward): each unresolved dispute holds that employee. */
function rdy_check16_(inputs, ctx) {
  var h = [];
  (inputs.attendanceDisputes || []).forEach(function (d) {
    var id = rdy_id_(d.EMP_ID);
    if (ctx.rosterSet[id]) h.push(id + ' (' + (d.stage || 'DISPUTE') + ')');
  });
  return rdy_res_([], [], 'No open attendance disputes', h.length ? ['attendance disputes (' + h.length + '): ' + rdy_list_(h)] : []);
}
/**
 * Extra row (only when calcResults supplied): BLOCKED for global calculation problems (GLOBAL_BLOCKER_CODES), HOLD for
 * the other employee-level problems that have no dedicated check.
 */
function rdy_calcBlockers_(inputs) {
  var blockers = [], holds = [];
  inputs.calcResults.forEach(function (res) {
    var id = rdy_id_((res.row || {}).EMP_ID);
    var g = false, hd = false;
    (res.exceptions || []).forEach(function (e) {
      if (e.severity !== 'BLOCKER' && e.severity !== 'HOLD') return;
      if (GLOBAL_BLOCKER_CODES.indexOf(e.code) >= 0) g = true;
      else if (RDY_COVERED_CODES.indexOf(e.code) < 0) hd = true;
    });
    if (g) blockers.push(id); else if (hd) holds.push(id);
  });
  return rdy_res_(blockers.length ? ['calculation blockers: ' + rdy_list_(blockers)] : [], [], 'No calculation blockers',
    holds.length ? ['calculation holds: ' + rdy_list_(holds)] : []);
}
/**
 * inputs = {period, population, roster, allActiveIds?, masterDuplicateIds?, periodCategoryRow, attendanceRows,
 *   dailyMissingByEmp (null = no daily data), salaryByEmp, rateByEmp, feedStatus, otExceptionRows, otHoursByEmp,
 *   pendingOtCount?, statutoryResolved, efficiencyConfigRows, canteenExceptions?, efficiencyExceptions?,
 *   leaveExceptions?, leaveSyncError?, attendanceDisputes?, calcResults?}
 * Returns [{PERIOD, POPULATION, CHECK, STATUS, DETAIL}].
 */
function buildReadiness(inputs) {
  var pop = inputs.population;
  var roster = (inputs.roster || []).filter(function (e) {
    return !e.PAYROLL_CATEGORY || rdy_id_(e.PAYROLL_CATEGORY) === pop;
  });
  var rosterIds = rdy_uniq_(roster.map(function (e) { return rdy_id_(e.EMP_ID); }).filter(function (x) { return x; }));
  var rosterSet = rdy_set_(rosterIds);
  var ctx = { rosterIds: rosterIds, rosterSet: rosterSet };
  ctx.attRows = rdy_popAttendance_(inputs, rosterSet);
  var scoped = {};
  Object.keys(inputs).forEach(function (k) { scoped[k] = inputs[k]; });
  scoped.roster = roster;
  var results = [
    rdy_check1_(scoped), rdy_check2_(scoped, ctx), rdy_check3_(scoped, ctx), rdy_check4_(scoped, ctx),
    rdy_check5_(scoped, ctx), rdy_check6_(scoped), rdy_check7_(scoped, ctx), rdy_check8_(scoped),
    rdy_check9_(scoped, ctx), rdy_check10_(scoped, ctx), rdy_check11_(scoped), rdy_check12_(scoped),
    rdy_check13_(scoped, ctx), rdy_check14_(scoped, ctx), rdy_check15_(scoped, ctx), rdy_check16_(scoped, ctx)
  ];
  var out = results.map(function (r, i) {
    return { PERIOD: inputs.period, POPULATION: pop, CHECK: RDY_CHECK_NAMES[i], STATUS: r.status, DETAIL: r.detail };
  });
  if (inputs.categoryUnapproved) {
    out.push({ PERIOD: inputs.period, POPULATION: pop, CHECK: 'CATEGORY_CONFIG', STATUS: 'BLOCKED',
      DETAIL: 'PAYROLL_CATEGORY_CONFIG row of ' + pop + ' is not approved (APPROVED_BY blank; owner: HR OS > Payroll > Approve category config)' });
  }
  if (inputs.calcResults) {
    var cb = rdy_calcBlockers_(inputs);
    out.push({ PERIOD: inputs.period, POPULATION: pop, CHECK: 'CALC_BLOCKERS', STATUS: cb.status, DETAIL: cb.detail });
  }
  return out;
}
/** Summary of readiness rows: {blocked, hold, warn, ready, byPopulation:{pop:{blocked,hold,warn,ready}}}. */
function rdy_summarize_(rows) {
  var s = { blocked: 0, hold: 0, warn: 0, ready: 0, byPopulation: {} };
  rows.forEach(function (r) {
    var p = s.byPopulation[r.POPULATION] || (s.byPopulation[r.POPULATION] = { blocked: 0, hold: 0, warn: 0, ready: 0 });
    var k = r.STATUS === 'BLOCKED' ? 'blocked' : (r.STATUS === 'HOLD' ? 'hold' : (r.STATUS === 'WARN' ? 'warn' : 'ready'));
    p[k]++; s[k]++;
  });
  return s;
}
// ---------------------------------------------------------------- sheet-touching entry point
/**
 * checkReadiness(period, population?) - runs the checks for one or all populations, rewrites the PAYROLL_READINESS
 * rows of that period (and those populations only), returns {period, blocked, warn, ready, byPopulation, rows}.
 * opts (internal, used by calculateDraft): {sources, calcResultsByPop}.
 */
function checkReadiness(period, population, opts) {
  guardPeriod_(period);
  opts = opts || {};
  var pops = population ? [population] : populationList();
  pops.forEach(function (p) { if (!isKnownPopulation(p)) throw new Error('Unknown population "' + p + '"'); });
  var src = opts.sources || engine_readSources_(period);
  var checkedAt = nowIso_();
  var rows = [], done = [], skippedLocked = [];
  pops.forEach(function (pop) {
    var pc = engine_periodCatRow_(src, pop);
    if (pc && rdy_id_(pc.STATUS) === PERIOD_STATUS.LOCKED) { skippedLocked.push(pop); return; }
    var calcResults = opts.calcResultsByPop && opts.calcResultsByPop[pop];
    if (!calcResults) {
      try { calcResults = engine_calcPopulation(src, pop, '', checkedAt).results; } catch (e) { calcResults = null; }
    }
    var inputs = engine_readinessInputs_(src, pop, calcResults);
    buildReadiness(inputs).forEach(function (r) { r.CHECKED_AT = checkedAt; rows.push(r); });
    done.push(pop);
  });
  // employees whose category is not in PAYROLL_CATEGORY_CONFIG: HOLD (not population-blocking), listed under UNASSIGNED
  var unk = (src.roster && src.roster.unknownCategory) || [];
  if (!population && unk.length) {
    rows.push({ PERIOD: period, POPULATION: RDY_UNASSIGNED, CHECK: 'UNKNOWN_CATEGORY', STATUS: 'HOLD', CHECKED_AT: checkedAt,
      DETAIL: 'employee HOLD (excluded from every run): category not in PAYROLL_CATEGORY_CONFIG: ' +
        rdy_list_(unk.map(function (u) { return u.EMP_ID + ' (' + (u.PAYROLL_CATEGORY || 'blank') + ')'; })) });
  }
  engine_replaceRows_(TABS.PAYROLL_READINESS, ['PERIOD', 'POPULATION', 'CHECK', 'STATUS', 'DETAIL', 'CHECKED_AT'], rows,
    function (o) { return normalizePeriod(o.PERIOD) === period && (done.indexOf(rdy_id_(o.POPULATION)) >= 0 || (!population && rdy_id_(o.POPULATION) === RDY_UNASSIGNED)); });
  var sum = rdy_summarize_(rows);
  var res = { period: period, populations: done, skippedLocked: skippedLocked, blocked: sum.blocked, hold: sum.hold,
    warn: sum.warn, ready: sum.ready, byPopulation: sum.byPopulation, rows: rows };
  audit('READINESS', period, population || '', { blocked: sum.blocked, hold: sum.hold, warn: sum.warn, ready: sum.ready });
  return res;
}
// ===== 32_Engine.gs =====
/**
 * 32_Engine.gs - payroll engine orchestration (DESIGN sections 5-7). Pure joiners first (buildEngineContexts,
 * engine_pickSalary, engine_calcPopulation, engine_recon), sheet-touching code after.
 * Exception severities: BLOCKER = global (population) problem, HOLD = employee-level problem (that employee's row is
 * written with FLAGS containing HOLD and NET_PAY null and is excluded from recon totals, the approval hash and the
 * lock), WARN = informational.
 * Feed readers come from 20_Feeds.gs: sumOtHours, canteenByEmp, efficiencyByEmp, advanceByEmp, societyByEmp.
 * Helpers are prefixed engine_.
 */
/** Output tab per category: built-in names for the four defaults, PAYROLL_<CODE> for a configured new category. */
function engine_popTab_(pop) { return populationTab(pop); }
/** RUN_ID prefix of supplementary (top-up) runs written to PAYROLL_DRAFT (42_Supplementary.gs). */
var ENGINE_SUPP_PREFIX = 'SUPP-';
/** RUN type of a PAYROLL_DRAFT row from its RUN_ID: SUPPLEMENTARY for top-up runs, else NORMAL. */
function engine_runType_(runId) { return String(runId == null ? '' : runId).indexOf(ENGINE_SUPP_PREFIX) === 0 ? 'SUPPLEMENTARY' : 'NORMAL'; }
var ENGINE_EXCEPTION_COLUMNS = ['RUN_ID', 'PERIOD', 'POPULATION', 'EMP_ID', 'SEVERITY', 'CODE', 'MESSAGE'];
var ENGINE_RECON_COLUMNS = ['PERIOD', 'POPULATION', 'HEADCOUNT', 'TOTAL_GROSS', 'TOTAL_DEDUCTIONS', 'TOTAL_NET',
  'PREV_PERIOD_NET', 'DELTA_PCT', 'RUN_ID'];
var ENGINE_ATT_FIELDS = ['PRESENT_DAYS', 'PHYSICAL_PRESENT_DAYS', 'WEEK_OFF', 'PH', 'EL_AVAILED', 'CL_AVAILED',
  'SL_AVAILED', 'PAID_LEAVE_OTHER', 'ABSENT_LWP_DAYS'];
var ENGINE_PERIOD_CAT_COLUMNS = ['DRAFT_RUN_ID', 'DRAFT_HASH', 'HR_APPROVED_BY', 'HR_APPROVED_AT',
  'ACCOUNTS_APPROVED_BY', 'ACCOUNTS_APPROVED_AT'];
// ---------------------------------------------------------------- pure
function engine_id_(v) { return String(v == null ? '' : v).trim(); }
function engine_dateLo_(v) {
  var d = toIsoDate(v);
  if (d) return d;
  var p = normalizePeriod(v);
  return p ? p + '-01' : '';
}
function engine_dateHi_(v) {
  var d = toIsoDate(v);
  if (d) return d;
  var p = normalizePeriod(v);
  return p ? periodEnd(p) : '';
}
/**
 * Effective-dated pick (DESIGN section 1): per EMP_ID the row with the latest EFFECTIVE_FROM <= period end and
 * (EFFECTIVE_TO blank or >= period start). Rows with blank/unparseable EFFECTIVE_FROM are ignored. Ties: later row.
 * Returns {EMP_ID: row}.
 */
function engine_pickSalary(rows, period) {
  var start = periodStart(period), end = periodEnd(period), best = {};
  (rows || []).forEach(function (r, i) {
    var id = engine_id_(r.EMP_ID);
    if (!id) return;
    var from = engine_dateLo_(r.EFFECTIVE_FROM), to = engine_dateHi_(r.EFFECTIVE_TO);
    if (!from || from > end) return;
    if (to && to < start) return;
    var cur = best[id];
    if (!cur || from > cur.from || (from === cur.from && i >= cur.i)) best[id] = { from: from, i: i, row: r };
  });
  var out = {};
  Object.keys(best).forEach(function (k) { out[k] = best[k].row; });
  return out;
}
/**
 * Rate profile. Without a period: single current row per EMP_ID (last row wins). With a period the rows are effective-
 * dated like SALARY_STRUCTURE: per EMP_ID the row with the latest EFFECTIVE_FROM <= period end (a blank EFFECTIVE_FROM is a
 * legacy row that is always effective, oldest) and EFFECTIVE_TO blank or >= period start; ties: the later row. A salary
 * revision is therefore a new row, older rows stay untouched.
 */
function engine_pickRate(rows, period) {
  var out = {};
  if (!period) {
    (rows || []).forEach(function (r) { var id = engine_id_(r.EMP_ID); if (id) out[id] = r; });
    return out;
  }
  var start = periodStart(period), end = periodEnd(period), best = {};
  (rows || []).forEach(function (r, i) {
    var id = engine_id_(r.EMP_ID);
    if (!id) return;
    var from = engine_dateLo_(r.EFFECTIVE_FROM) || '0000-00-00', to = engine_dateHi_(r.EFFECTIVE_TO);
    if (from > end) return;
    if (to && to < start) return;
    var cur = best[id];
    if (!cur || from > cur.from || (from === cur.from && i >= cur.i)) best[id] = { from: from, i: i, row: r };
  });
  Object.keys(best).forEach(function (k) { out[k] = best[k].row; });
  return out;
}
/** PT_EXEMPTIONS rows active in the period -> {EMP_ID: true}. */
function engine_ptExemptSet(rows, period) {
  var start = periodStart(period), end = periodEnd(period), out = {};
  (rows || []).forEach(function (r) {
    var id = engine_id_(r.EMP_ID);
    if (!id) return;
    var from = engine_dateLo_(r.EFFECTIVE_FROM), to = engine_dateHi_(r.EFFECTIVE_TO);
    if (from && from > end) return;
    if (to && to < start) return;
    out[id] = true;
  });
  return out;
}
/**
 * EMPLOYEE_MASTER rows -> {all: active entries in known populations (duplicates kept), duplicateIds, allActiveIds,
 * joinersExcluded, dojWarnings}. With a period, employees whose DOJ is after the period end are excluded; an
 * ambiguous / unparseable DOJ keeps the employee in with DOJ_WARN set (DOJ_AMBIGUOUS / DOJ_UNPARSEABLE warning).
 */
function engine_rosterFromMaster(rows, period) {
  var all = [], counts = {}, excluded = [], warnings = [], unknownCategory = [], unkSeen = {};
  var end = period ? periodEnd(period) : '';
  var start = period ? periodStart(period) : '';
  (rows || []).forEach(function (r) {
    var active = String(r.STATUS_AS_SOURCE || '').trim().toLowerCase() === 'active';
    var pop = engine_id_(r.PAYROLL_CATEGORY), id = engine_id_(r.EMP_ID);
    if (!id) return;
    if (!isKnownPopulation(pop)) {
      // a category that is not in PAYROLL_CATEGORY_CONFIG at all (typo, new category not configured yet) -> employee HOLD
      // UNKNOWN_CATEGORY; a configured but INACTIVE category is simply not paid
      if (start && !isConfiguredCategory(pop) && !unkSeen[id]) {
        var okRoster = active;
        if (!active) okRoster = leaverRosterDecision(masterLastWorkingDay_(r), start).include;
        if (okRoster && (!end || dojRosterDecision(r.DOJ_AS_SOURCE, end).include)) {
          unkSeen[id] = true;
          unknownCategory.push({ EMP_ID: id, PAYROLL_CATEGORY: pop, EMPLOYEE_NAME: String(r.EMPLOYEE_NAME || '') });
        }
      }
      return;
    }
    var lv = { include: false, warn: '', lwd: '' };
    if (!active) { // leaver with a last working day on/after the period start (same rule as buildRoster)
      if (!start) return;
      lv = leaverRosterDecision(masterLastWorkingDay_(r), start);
      if (!lv.include) return;
    }
    var dec = end ? dojRosterDecision(r.DOJ_AS_SOURCE, end) : { include: true, warn: '' };
    if (!dec.include) { if (excluded.indexOf(id) < 0) excluded.push(id); return; }
    counts[id] = (counts[id] || 0) + 1;
    if (dec.warn) warnings.push(id);
    var doj = '';
    if (typeof parseDoj === 'function') { try { doj = parseDoj(r.DOJ_AS_SOURCE) || ''; } catch (e) { doj = ''; } }
    var entry = { EMP_ID: id, PAYROLL_CATEGORY: pop, SITE: siteForPopulation(pop), EMPLOYEE_NAME: String(r.EMPLOYEE_NAME || ''),
      DEPARTMENT: String(r.DEPARTMENT || '').trim(), DESIGNATION: String(r.DESIGNATION || '').trim(), DOJ: doj,
      GENDER: normalizeGender(r.GENDER), DOJ_WARN: dec.warn };
    if (!active) { entry.LEAVER = true; entry.LWD = lv.lwd; entry.LWD_WARN = lv.warn; }
    all.push(entry);
  });
  return { all: all, duplicateIds: Object.keys(counts).filter(function (k) { return counts[k] > 1; }),
    allActiveIds: Object.keys(counts), joinersExcluded: excluded, dojWarnings: warnings, unknownCategory: unknownCategory };
}
/**
 * Joins everything into calcEmployee ctx objects (field names as 30_Calc.gs reads them).
 * args = {period, population, workingDays, employees[{EMP_ID,EMPLOYEE_NAME,DEPARTMENT,DESIGNATION}],
 *   attendanceByEmp, salaryByEmp, rateByEmp, otByEmp, canteenByEmp, societyByEmp, advanceByEmp, efficiencyByEmp,
 *   adjustmentRows, cfg, ptExemptSet, efficiencyConfig}
 */
function buildEngineContexts(args) {
  var pop = args.population, period = args.period;
  var method = args.method || (typeof categoryMethod === 'function' ? categoryMethod(pop) : '') || pop;
  var num = function (map, id) { var v = map ? map[id] : undefined; return v === undefined || v === null || v === '' ? 0 : v; };
  return (args.employees || []).map(function (e) {
    var id = engine_id_(e.EMP_ID);
    var attRow = (args.attendanceByEmp || {})[id];
    var att = {};
    if (attRow) ENGINE_ATT_FIELDS.forEach(function (k) { att[k] = attRow[k]; });
    var ctx = {
      period: period,
      population: pop,
      method: method,
      emp: { EMP_ID: id, EMPLOYEE_NAME: e.EMPLOYEE_NAME !== undefined ? e.EMPLOYEE_NAME : (e.NAME || ''),
        DEPARTMENT: e.DEPARTMENT || '', DESIGNATION: e.DESIGNATION || '', GENDER: normalizeGender(e.GENDER) },
      zeroPayAllowed: !!(args.zeroPayIds && args.zeroPayIds[id.toUpperCase()]),
      workingDays: args.workingDays,
      attendance: att,
      otHours: num(args.otByEmp, id),
      canteen: num(args.canteenByEmp, id),
      society: num(args.societyByEmp, id),
      advance: num(args.advanceByEmp, id),
      adjustments: aggregateAdjustments(args.adjustmentRows || [], period, id),
      cfg: args.cfg || {},
      ptExemptSet: args.ptExemptSet || {},
      hasAttendance: !!attRow,
      attendanceApproved: !!attRow && engine_id_(attRow.APPROVAL_STATUS).toUpperCase() === 'APPROVED'
    };
    if (method === 'STAFF' || method === 'PERMANENT_WORKER') ctx.salary = (args.salaryByEmp || {})[id] || null;
    else ctx.rate = (args.rateByEmp || {})[id] || null;
    if (method === 'PERMANENT_WORKER') {
      var pct = args.efficiencyByEmp ? args.efficiencyByEmp[id] : undefined;
      var override = null;
      // real efficiencyByEmp (20_Feeds.gs) returns {pct, physicalDaysOverride, source}; calcWorker wants the number
      if (pct !== null && typeof pct === 'object') { override = pct.physicalDaysOverride; pct = pct.pct; }
      ctx.efficiencyPct = pct === undefined ? null : pct;
      ctx.efficiencyConfig = args.efficiencyConfig || [];
      // PHYSICAL_PRESENT_DAYS (VDA basis): HR's value, else the efficiency-form override, else PRESENT_DAYS
      // (the August VDA used the Present column). Never a blocker.
      if (attRow && (att.PHYSICAL_PRESENT_DAYS === '' || att.PHYSICAL_PRESENT_DAYS == null)) {
        if (override !== null && override !== undefined && override !== '' && isFinite(Number(override))) {
          att.PHYSICAL_PRESENT_DAYS = Number(override);
          ctx.physicalDaysSource = 'EFFICIENCY_OVERRIDE';
        } else if (att.PRESENT_DAYS !== '' && att.PRESENT_DAYS != null) {
          att.PHYSICAL_PRESENT_DAYS = att.PRESENT_DAYS;
          ctx.physicalDaysSource = 'PRESENT_DAYS';
        }
      }
    }
    return ctx;
  });
}
function engine_prevPeriod(period) {
  var p = parsePeriod(period);
  var y = p.month === 1 ? p.year - 1 : p.year, m = p.month === 1 ? 12 : p.month - 1;
  return y + '-' + pad2_(m);
}
function engine_feedStatusMap(rows, period) {
  var map = {};
  (rows || []).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) !== period) return;
    var f = engine_id_(r.FEED).toUpperCase();
    if (f) map[f] = engine_id_(r.STATUS).toUpperCase();
  });
  return map;
}
function engine_call_(name, args) {
  var fn = (typeof globalThis !== 'undefined' ? globalThis : this)[name];
  if (typeof fn !== 'function') throw new Error('Feed reader ' + name + ' (20_Feeds.gs) is not loaded');
  return fn.apply(null, args);
}
/** Like engine_call_ but returns dflt when the (optional) reader is not loaded. */
function engine_callOpt_(name, args, dflt) {
  var fn = (typeof globalThis !== 'undefined' ? globalThis : this)[name];
  return typeof fn === 'function' ? fn.apply(null, args) : dflt;
}
/** Everything derived from the raw sheet bundle for one population. */
function engine_derive_(src, pop) {
  var period = src.period;
  var method = categoryMethod(pop) || pop;
  var roster = src.roster.all.filter(function (e) { return e.PAYROLL_CATEGORY === pop; });
  var seen = {}, employees = [];
  roster.forEach(function (e) { if (!seen[e.EMP_ID]) { seen[e.EMP_ID] = true; employees.push(e); } });
  var workerIds = method === 'PERMANENT_WORKER' ? employees.map(function (e) { return e.EMP_ID; }) : [];
  var attendanceRows = src.attendance.filter(function (r) {
    return engine_id_(r.PAYROLL_CATEGORY) === pop || seen[engine_id_(r.EMP_ID)];
  });
  var attendanceByEmp = {};
  attendanceRows.forEach(function (r) { var id = engine_id_(r.EMP_ID); if (!attendanceByEmp[id]) attendanceByEmp[id] = r; });
  var attCount = {};
  attendanceRows.forEach(function (r) { var id = engine_id_(r.EMP_ID); attCount[id] = (attCount[id] || 0) + 1; });
  var exBy = function (list, valueKey) {
    var m = {};
    (list || []).forEach(function (x) {
      var id = engine_id_(x.EMP_ID);
      if (!id || !seen[id]) return;
      (m[id] = m[id] || []).push(x[valueKey || 'reason'] || '');
    });
    return m;
  };
  var otExRows = (src.otRows || []).filter(function (r) {
    return engine_id_(r.ELIGIBILITY).toUpperCase() === 'EXCEPTION' && normalizePeriod(r.PAYROLL_MONTH) === period;
  }).map(function (r) { return { EMP_ID: r.EMP_ID, reason: engine_id_(r.EXCEPTION_REASON) }; });
  var d = {
    attendanceCount: attCount,
    otExByEmp: exBy(otExRows),
    canteenExByEmp: exBy(engine_callOpt_('canteenExceptions', [src.canteenRows || [], period], [])),
    efficiencyExByEmp: method === 'PERMANENT_WORKER'
      ? exBy(engine_callOpt_('efficiencyExceptions', [src.efficiencyRows || [], period], [])) : {},
    leaveExByEmp: exBy(engine_callOpt_('leaveExceptions', [src.leaveRows || [], period], [])),
    roster: roster, employees: employees, attendanceRows: attendanceRows, attendanceByEmp: attendanceByEmp,
    otByEmp: engine_call_('sumOtHours', [src.otRows, period]),
    canteenByEmp: engine_call_('canteenByEmp', [src.canteenRows, period]),
    societyByEmp: engine_call_('societyByEmp', [src.societyRows, period]),
    advanceByEmp: engine_call_('advanceByEmp', [src.advanceRows, period]),
    efficiencyByEmp: method === 'PERMANENT_WORKER' ? engine_call_('efficiencyByEmp', [src.efficiencyRows, period, workerIds]) : {},
    statutory: resolveStatutory(src.statutoryRows, period, method),
    salaryByEmp: engine_pickSalary(src.salaryRows, period),
    rateByEmp: engine_pickRate(src.rateRows, period),
    ptExemptSet: engine_ptExemptSet(src.ptExemptRows, period),
    feedIssues: engine_callOpt_('advanceIssues', [src.advanceRows || [], period], [])
      .concat(engine_callOpt_('societyIssues', [src.societyRows || [], period], [])),
    dailyMissingByEmp: null
  };
  d.method = method;
  d.disputes = [];
  if (src.dailyRows && src.dailyRows.length) {
    var missing = {};
    // employees paid from the monthly register are checked by the daily-vs-register comparison instead
    var dailyRoster = roster.filter(function (e) { return !isRegisterRow_(attendanceByEmp[e.EMP_ID]) && !isAutoAttendanceRow_(attendanceByEmp[e.EMP_ID]); });
    aggregateDaily(src.dailyRows, period, dailyRoster, src.holidayRows || [], '').forEach(function (rec) {
      if (rec.missingDates.length) missing[rec.EMP_ID] = rec.missingDates;
    });
    d.dailyMissingByEmp = missing;
    d.disputes = engine_callOpt_('attendanceDisputesLive', [src, pop, roster, attendanceByEmp], []);
  }
  return d;
}
function engine_periodCatRow_(src, pop) {
  var rows = src.periodCat || [];
  for (var i = 0; i < rows.length; i++) if (engine_id_(rows[i].PAYROLL_CATEGORY) === pop) return rows[i];
  return null;
}
/** True when the category row comes from PAYROLL_CATEGORY_CONFIG and its APPROVED_BY is blank (owner sign-off missing). */
function engine_categoryUnapproved_(pop) {
  var e = categoryEntry(pop);
  return !!e && e.fromSheet === true && !e.approvedBy;
}
/** Pending OT events for pop (+ unattributable ones) from the OT_PENDING_<period> control value written by syncOtFromForm. */
function engine_pendingOt_(src, pop) {
  var o = {};
  try { o = JSON.parse(String(src.otPendingRaw == null ? '' : src.otPendingRaw)) || {}; } catch (e) { o = {}; }
  if (typeof o !== 'object' || Array.isArray(o)) o = {};
  var n = Number(o[pop]) + Number(o.UNKNOWN || 0);
  return isFinite(n) && n > 0 ? n : 0;
}
/** Inputs for buildReadiness (31_Readiness.gs) for one population. */
function engine_readinessInputs_(src, pop, calcResults) {
  var d = engine_derive_(src, pop);
  var otEx = src.otRows.filter(function (r) {
    return engine_id_(r.ELIGIBILITY).toUpperCase() === 'EXCEPTION' && normalizePeriod(r.PAYROLL_MONTH) === src.period;
  });
  return {
    period: src.period, population: pop, method: d.method, roster: d.roster,
    categoryUnapproved: engine_categoryUnapproved_(pop), allActiveIds: src.roster.allActiveIds,
    masterDuplicateIds: src.roster.duplicateIds, periodCategoryRow: engine_periodCatRow_(src, pop),
    attendanceRows: src.attendance, dailyMissingByEmp: d.dailyMissingByEmp, salaryByEmp: d.salaryByEmp,
    rateByEmp: d.rateByEmp, feedStatus: src.feedStatus, otExceptionRows: otEx, otHoursByEmp: d.otByEmp,
    zeroPayIds: src.zeroPayIds, statutoryResolved: d.statutory, efficiencyConfigRows: src.efficiencyConfig, calcResults: calcResults || null,
    pendingOtCount: engine_pendingOt_(src, pop),
    canteenExceptions: engine_callOpt_('canteenExceptions', [src.canteenRows || [], src.period], []),
    efficiencyExceptions: engine_callOpt_('efficiencyExceptions', [src.efficiencyRows || [], src.period], []),
    leaveExceptions: engine_callOpt_('leaveExceptions', [src.leaveRows || [], src.period], []),
    leaveSyncError: src.leaveSyncError || '',
    attendanceDisputes: d.disputes
  };
}
/**
 * Calculates one population. Returns {rows (OUTPUT_COLUMNS objects), exceptions (PAYROLL_EXCEPTIONS objects),
 * results ([{row, exceptions}]), ctxs}. Engine-level checks (missing attendance, duplicate master id,
 * unapproved attendance, adjustment problems) are merged into the calc exceptions.
 */
function engine_calcPopulation(src, pop, runId, calcAt, forceInclude) {
  var d = engine_derive_(src, pop);
  var pc = engine_periodCatRow_(src, pop);
  var dupSet = {}, dojWarn = {};
  (src.roster.duplicateIds || []).forEach(function (x) { dupSet[x] = true; });
  d.employees.forEach(function (e) { if (e.DOJ_WARN) dojWarn[e.EMP_ID] = e.DOJ_WARN; });
  var forceSet = null;
  if (forceInclude && forceInclude.length) {
    forceSet = {};
    forceInclude.forEach(function (id) { forceSet[engine_id_(id).toUpperCase()] = true; });
  }
  var ctxs = buildEngineContexts({
    period: src.period, population: pop, method: d.method, workingDays: pc ? pc.WORKING_DAYS : '', employees: d.employees,
    attendanceByEmp: d.attendanceByEmp, salaryByEmp: d.salaryByEmp, rateByEmp: d.rateByEmp, otByEmp: d.otByEmp,
    canteenByEmp: d.canteenByEmp, societyByEmp: d.societyByEmp, advanceByEmp: d.advanceByEmp,
    efficiencyByEmp: d.efficiencyByEmp, adjustmentRows: src.adjustmentRows, cfg: d.statutory.values,
    ptExemptSet: d.ptExemptSet, efficiencyConfig: src.efficiencyConfig, zeroPayIds: src.zeroPayIds
  });
  var rows = [], exceptions = [], results = [], held = [];
  var leaverBy = {};
  d.employees.forEach(function (e) { if (e.LEAVER) leaverBy[e.EMP_ID] = e; });
  var disputeBy = {};
  (d.disputes || []).forEach(function (x) { disputeBy[engine_id_(x.EMP_ID)] = x; });
  // pay-structure approval: once part of the population is approved, an unapproved row (new joiner / salary revision)
  // holds only that employee; when NOTHING is approved the readiness check blocks the population instead
  var salaryBased = rdy_salaryBased_(d.method);
  var payGate = rdy_payGate_(d.employees.map(function (e) { return e.EMP_ID; }), salaryBased ? d.salaryByEmp : d.rateByEmp, salaryBased);
  var payHold = {};
  if (payGate.mode === 'HOLD') payGate.unapproved.forEach(function (x) { payHold[x] = true; });
  ctxs.forEach(function (ctx) {
    var res = calcEmployee(ctx);
    var id = ctx.emp.EMP_ID;
    var force = !!(forceSet && forceSet[engine_id_(id).toUpperCase()]);
    var extra = [];
    var hold = function (code, message) { extra.push({ severity: 'HOLD', code: code, message: message }); };
    if (!ctx.hasAttendance) hold('MISSING_ATTENDANCE', 'No INPUT_ATTENDANCE row');
    else {
      if ((d.attendanceCount[id] || 0) > 1) hold('DUPLICATE_ATTENDANCE_ROWS', 'More than one INPUT_ATTENDANCE row for the period');
      attendanceRowProblems(d.attendanceByEmp[id], pop, src.period).forEach(function (p) { hold(p.code, p.message); });
    }
    if (payHold[id]) hold('SALARY_NOT_APPROVED', (salaryBased ? 'SALARY_STRUCTURE row not HR-approved (HR_APPROVED_BY blank)' : 'PAYROLL_RATE_PROFILE row not approved (VERSION_STATE)') + ' - HR OS > Payroll > Approve salary structure');
    if (dupSet[id]) hold('DUPLICATE_MASTER_ID', 'EMP_ID appears more than once among active master rows');
    if (d.dailyMissingByEmp && d.dailyMissingByEmp[id] && d.dailyMissingByEmp[id].length) {
      hold('DAILY_ATTENDANCE_MISSING', 'Daily attendance missing for ' + d.dailyMissingByEmp[id].length + ' date(s), from ' + d.dailyMissingByEmp[id][0]);
    }
    if (d.otExByEmp[id]) hold('OT_EXCEPTION', 'OT exception row(s): ' + d.otExByEmp[id].join(' / '));
    if (d.canteenExByEmp[id]) hold('CANTEEN_EXCEPTION', 'Latest canteen response is invalid: ' + d.canteenExByEmp[id].join(' / '));
    if (d.efficiencyExByEmp[id]) hold('EFFICIENCY_EXCEPTION', 'Latest efficiency response is invalid: ' + d.efficiencyExByEmp[id].join(' / '));
    if (d.leaveExByEmp[id]) hold('LEAVE_EXCEPTION', 'Leave exception row(s): ' + d.leaveExByEmp[id].join(' / '));
    if (disputeBy[id]) hold('ATTENDANCE_DISPUTE', 'Daily vs register attendance dispute: ' + (disputeBy[id].message || disputeBy[id].stage));
    (d.feedIssues || []).forEach(function (i) {
      if (i.EMP_ID === id) extra.push({ severity: i.severity, code: i.code, message: i.message });
    });
    if (dojWarn[id]) {
      extra.push({ severity: 'WARN', code: 'DOJ_' + dojWarn[id],
        message: 'DOJ_AS_SOURCE could not be read unambiguously against the period end; employee included' });
    }
    if (leaverBy[id]) {
      extra.push({ severity: 'WARN', code: 'LEAVER_IN_PERIOD', message: 'Employee left on ' + (leaverBy[id].LWD || '?') +
        (leaverBy[id].LWD_WARN ? ' (last working day ambiguous)' : '') });
    }
    ((ctx.adjustments && ctx.adjustments.exceptions) || []).forEach(function (e) { extra.push(e); });
    // employee-level BLOCKERs become HOLD; only GLOBAL_BLOCKER_CODES keep blocking the whole population
    var all = res.exceptions.concat(extra).map(function (e) {
      return e.severity === 'BLOCKER' && GLOBAL_BLOCKER_CODES.indexOf(e.code) < 0
        ? { severity: 'HOLD', code: e.code, message: e.message } : e;
    });
    var row = res.row;
    if (force) {
      // READY_TO_RECALC: bypass the employee-level HOLD gates for this run so a resolved clarification is paid
      all = all.filter(function (e) { return e.severity !== 'HOLD'; });
    }
    var isHeld = all.some(function (e) { return e.severity === 'HOLD'; });
    var isBlocked = all.some(function (e) { return e.severity === 'BLOCKER'; });
    // a force-included employee with no payable NET_PAY stays held (the calc could not pay them cleanly)
    if (force && !isHeld && !isBlocked &&
        (row.NET_PAY === null || row.NET_PAY === undefined || row.NET_PAY === '' || !isFinite(Number(row.NET_PAY)))) {
      all.push({ severity: 'HOLD', code: 'FORCE_INCLUDE_NO_NET', message: 'READY_TO_RECALC but no payable NET_PAY was computed' });
      isHeld = true;
    }
    if (isHeld || isBlocked) row.NET_PAY = null;
    var seen = {}, codes = isHeld ? ['HOLD'] : [];
    if (isHeld) seen.HOLD = true;
    all.forEach(function (e) { if (!seen[e.code]) { seen[e.code] = true; codes.push(e.code); } });
    row.FLAGS = codes.join(';');
    row.RUN_ID = runId;
    row.CALCULATED_AT = calcAt;
    rows.push(row);
    results.push({ row: row, exceptions: all, held: isHeld });
    if (isHeld) {
      held.push({ EMP_ID: id, EMPLOYEE_NAME: ctx.emp.EMPLOYEE_NAME,
        codes: all.filter(function (e) { return e.severity === 'HOLD'; }).map(function (e) { return e.code; }) });
    }
    all.forEach(function (e) {
      exceptions.push({ RUN_ID: runId, PERIOD: src.period, POPULATION: pop, EMP_ID: id, SEVERITY: e.severity,
        CODE: e.code, MESSAGE: e.message });
    });
  });
  return { rows: rows, exceptions: exceptions, results: results, ctxs: ctxs, held: held };
}
/** True when a draft / locked row belongs to a held employee (FLAGS contains the token HOLD). */
function engine_isHeldRow_(row) {
  return String(row && row.FLAGS != null ? row.FLAGS : '').split(';').indexOf('HOLD') >= 0;
}
/** Rows that flow into NET totals, the approval hash and the lock (held employees excluded). */
function engine_payableRows_(rows) {
  return (rows || []).filter(function (r) { return !engine_isHeldRow_(r); });
}
function engine_sum_(rows, col) {
  var t = 0;
  rows.forEach(function (r) { var n = Number(r[col]); if (isFinite(n)) t += n; });
  return roundSheets(t, 2);
}
/** One PAYROLL_RECON row. prevNet: number or null/undefined when no locked previous period. */
function engine_recon(period, pop, rows, prevNet, runId) {
  var net = engine_sum_(rows, 'NET_PAY');
  var hasPrev = prevNet !== null && prevNet !== undefined && prevNet !== '';
  return {
    PERIOD: period, POPULATION: pop, HEADCOUNT: rows.length, TOTAL_GROSS: engine_sum_(rows, 'TOTAL_EARNINGS'),
    TOTAL_DEDUCTIONS: engine_sum_(rows, 'TOTAL_DEDUCTIONS'), TOTAL_NET: net,
    PREV_PERIOD_NET: hasPrev ? prevNet : '',
    DELTA_PCT: hasPrev && prevNet !== 0 ? roundSheets((net - prevNet) / prevNet * 100, 2) : '',
    RUN_ID: runId
  };
}
function engine_sha256Hex_(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { var v = (b < 0 ? b + 256 : b).toString(16); return v.length < 2 ? '0' + v : v; }).join('');
}
function engine_runId_(period, population, date) {
  return 'RUN-' + period + '-' + (population || 'ALL') + '-' + Utilities.formatDate(date || new Date(), HROS_TZ, 'yyyyMMddHHmmss');
}
/** Map an engine HOLD code onto a PAYROLL_CLARIFICATIONS ISSUE_CODE (unknown -> OTHER_HOLD). */
function engine_clarificationCode_(code) {
  var c = String(code == null ? '' : code).trim().toUpperCase();
  if (c === 'MISSING_SALARY_STRUCTURE') return 'MISSING_SALARY_STRUCTURE';
  if (c === 'MISSING_RATE_PROFILE') return 'MISSING_RATE_PROFILE';
  if (c === 'ATTENDANCE_DISPUTE') return 'ATTENDANCE_DISPUTE';
  if (c === 'ATTENDANCE_NOT_APPROVED') return 'UNAPPROVED_ATTENDANCE';
  if (c === 'ZERO_SALARY_STRUCTURE' || c === 'ZERO_RATE') return 'UNCONFIRMED_ZERO_PAY';
  if (c === 'SALARY_NOT_APPROVED') return 'MISSING_SALARY_STRUCTURE';
  return 'OTHER_HOLD';
}
/** Unique key of a clarification row: period | category | EMP_ID | ISSUE_CODE. */
function engine_clarKey_(month, category, empId, issueCode) {
  return [normalizePeriod(month), engine_id_(category).toUpperCase(), engine_id_(empId).toUpperCase(),
    engine_id_(issueCode).toUpperCase()].join('|');
}
// ---------------------------------------------------------------- sheet-touching
function engine_readOpt_(name) { return getSheet(name) ? readObjects(name) : []; }
function engine_inPeriod_(rows, col, period) {
  return rows.filter(function (r) { return normalizePeriod(r[col]) === period; });
}
/** Reads every source tab once. */
function engine_readSources_(period) {
  var ctl = getSheet(TABS.PAYROLL_CONTROL) ? readControlMap() : {};
  // before daily forms went live (DAILY_REMINDER_FROM month) stray daily rows must not drive disputes or missing dates
  var dailyLive = dailyFormsLive_(period, ctl.DAILY_REMINDER_FROM);
  var daily = !dailyLive ? [] : engine_readOpt_(TABS.ATTENDANCE_DAILY).filter(function (r) {
    return toIsoDate(r.DATE).slice(0, 7) === period;
  });
  var roster = engine_rosterFromMaster(readObjects(TABS.EMPLOYEE_MASTER), period);
  var attendance = engine_inPeriod_(engine_readOpt_(TABS.INPUT_ATTENDANCE), 'PAYROLL_MONTH', period);
  var holidayRows = engine_readOpt_(TABS.HOLIDAY_CALENDAR), leaveRows = engine_readOpt_(TABS.INPUT_LEAVE);
  // AUTO_FULL_ATTENDANCE_EMP_IDS: an APPROVED full-attendance row is added IN MEMORY for listed employees without a row
  // (nothing is written to the sheet, so HR's later row simply replaces it); readiness, calc and lock all read this list
  var autoIds = parseIdSet_(ctl.AUTO_FULL_ATTENDANCE_EMP_IDS);
  if (Object.keys(autoIds).length) {
    attendance = attendance.concat(autoFullAttendanceRows(period, roster.all, attendance, autoIds, holidayRows,
      { VFL: getWeeklyOff(SITE_VFL), PUNE: getWeeklyOff(SITE_PUNE) }, leaveByEmp(leaveRows, period), nowIso_()));
  }
  return {
    period: period,
    roster: roster,
    periodCat: engine_inPeriod_(engine_readOpt_(TABS.PAYROLL_PERIOD_CATEGORY), 'PAYROLL_MONTH', period),
    attendance: attendance,
    dailyRows: daily,
    holidayRows: holidayRows,
    salaryRows: engine_readOpt_(TABS.SALARY_STRUCTURE),
    rateRows: engine_readOpt_(TABS.PAYROLL_RATE_PROFILE),
    feedStatus: engine_feedStatusMap(engine_readOpt_(TABS.FEED_STATUS), period),
    otRows: engine_readOpt_(TABS.INPUT_OT),
    canteenRows: engine_readOpt_(TABS.INPUT_CANTEEN),
    efficiencyRows: engine_readOpt_(TABS.INPUT_EFFICIENCY),
    advanceRows: engine_readOpt_(TABS.INPUT_ADVANCE),
    societyRows: engine_readOpt_(TABS.INPUT_SOCIETY),
    adjustmentRows: engine_readOpt_(TABS.INPUT_ADJUSTMENTS),
    statutoryRows: engine_readOpt_(TABS.STATUTORY_CONFIG),
    ptExemptRows: engine_readOpt_(TABS.PT_EXEMPTIONS),
    efficiencyConfig: engine_readOpt_(TABS.EFFICIENCY_CONFIG),
    lockedPrevRows: engine_inPeriod_(engine_readOpt_(TABS.PAYROLL_LOCKED), 'PERIOD', engine_prevPeriod(period)),
    otPendingRaw: ctl['OT_PENDING_' + period] === undefined ? '' : ctl['OT_PENDING_' + period],
    leaveRows: leaveRows,
    zeroPayIds: parseIdSet_(ctl.ZERO_PAY_ALLOWED_EMP_IDS),
    comparisonRows: !dailyLive ? [] : engine_inPeriod_(engine_readOpt_(TABS.ATTENDANCE_COMPARISON), 'PERIOD', period),
    leaveSyncError: String(ctl['LEAVE_SYNC_ERROR_' + period] || ''),
    ownerEmail: String(ctl.OWNER_APPROVER_EMAIL || '').trim()
  };
}
function engine_prevNet_(src, pop) {
  var rows = src.lockedPrevRows.filter(function (r) { return engine_id_(r.POPULATION) === pop; });
  if (!rows.length) return null;
  return engine_sum_(rows, 'NET_PAY');
}
/**
 * Replaces rows of an engine-owned tab: reads all data rows, keeps those where matchFn(rowObject) is false, writes
 * kept + new back with one setValues, clears only leftover trailing rows of the data region. Header row is written
 * when empty, missing columns are appended on the right (existing columns never reordered).
 */
function engine_replaceRows_(sheetName, wantedHeaders, newObjs, matchFn) {
  var sheet = ensureSheet(sheetName);
  ensureHeaders(sheet, wantedHeaders);
  var headers = getHeaders(sheet), lc = headers.length, lr = sheet.getLastRow();
  var idx = {};
  headers.forEach(function (h, i) { if (h && !(h in idx)) idx[h] = i; });
  var kept = [], oldCount = 0;
  if (lr >= 2 && lc > 0) {
    var vals = sheet.getRange(2, 1, lr - 1, lc).getValues();
    oldCount = vals.length;
    vals.forEach(function (row) {
      var blank = true, obj = {};
      for (var c = 0; c < lc; c++) {
        if (row[c] !== '' && row[c] != null) blank = false;
        if (headers[c] && !(headers[c] in obj)) obj[headers[c]] = row[c];
      }
      if (blank) return;
      if (!matchFn(obj)) kept.push(row);
    });
  }
  var fresh = (newObjs || []).map(function (o) {
    var arr = new Array(lc);
    for (var i = 0; i < lc; i++) arr[i] = '';
    Object.keys(o).forEach(function (k) { if (k in idx) arr[idx[k]] = o[k] == null ? '' : o[k]; });
    return arr;
  });
  var total = kept.concat(fresh);
  if (total.length) {
    var text = {};
    HROS_TEXT_HEADERS.forEach(function (h) { text[h] = true; });
    headers.forEach(function (h, i) {
      if (h && text[h]) sheet.getRange(2, i + 1, total.length, 1).setNumberFormat('@');
    });
    sheet.getRange(2, 1, total.length, lc).setValues(total);
  }
  if (oldCount > total.length) sheet.getRange(2 + total.length, 1, oldCount - total.length, lc).clearContent();
  return { kept: kept.length, written: fresh.length };
}
/** EMP_IDs (upper-cased, de-duplicated) whose PAYROLL_CLARIFICATIONS row is READY_TO_RECALC for the period x category. */
function engine_readClarificationsReady_(period, category) {
  if (!getSheet(TABS.PAYROLL_CLARIFICATIONS)) return [];
  var out = [], seen = {};
  readObjects(TABS.PAYROLL_CLARIFICATIONS).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    if (engine_id_(r.PAYROLL_CATEGORY).toUpperCase() !== engine_id_(category).toUpperCase()) return;
    if (engine_id_(r.RESOLUTION_STATUS).toUpperCase() !== 'READY_TO_RECALC') return;
    var id = engine_id_(r.EMP_ID).toUpperCase();
    if (id && !seen[id]) { seen[id] = true; out.push(id); }
  });
  return out;
}
/**
 * Idempotent write of held employees to PAYROLL_CLARIFICATIONS. An existing (period, category, empId, issueCode) row is
 * updated (ISSUE_DETAIL + RUN_ID only, preserving HR-edited ASSIGNED_TO and RESOLUTION_STATUS); a new row is inserted
 * with RESOLUTION_STATUS = 'OPEN'. Returns the number of rows written.
 */
function engine_writeClarifications_(period, category, heldArr, runId) {
  if (!heldArr || !heldArr.length) return 0;
  var sheet = ensureSheet(TABS.PAYROLL_CLARIFICATIONS);
  ensureHeaders(sheet, HROS_CLARIFICATIONS_HEADERS);
  var byKey = {};
  readObjects(sheet).forEach(function (r) {
    var key = engine_clarKey_(r.PAYROLL_MONTH, r.PAYROLL_CATEGORY, r.EMP_ID, r.ISSUE_CODE);
    if (key) byKey[key] = r;
  });
  var updates = [], inserts = [], seen = {};
  heldArr.forEach(function (h) {
    var id = engine_id_(h.EMP_ID);
    if (!id) return;
    var codes = (h.codes || []).map(engine_clarificationCode_);
    if (!codes.length) codes = ['OTHER_HOLD'];
    var unique = [];
    codes.forEach(function (c) { if (unique.indexOf(c) < 0) unique.push(c); });
    var detail = (h.codes || []).join(', ');
    unique.forEach(function (issueCode) {
      var key = engine_clarKey_(period, category, id, issueCode);
      if (seen[key]) return;
      seen[key] = true;
      if (byKey[key]) {
        updates.push({ row: byKey[key]._row, values: { ISSUE_DETAIL: detail, RUN_ID: runId } });
      } else {
        inserts.push({ PAYROLL_MONTH: period, PAYROLL_CATEGORY: category, EMP_ID: id,
          EMPLOYEE_NAME: h.EMPLOYEE_NAME === undefined ? '' : h.EMPLOYEE_NAME, ISSUE_CODE: issueCode, ISSUE_DETAIL: detail,
          OWNER_ACTION_REQUIRED: '', ASSIGNED_TO: '', RESOLUTION_STATUS: 'OPEN', RESOLUTION_NOTE: '', RESOLVED_BY: '',
          RESOLVED_AT: '', RUN_ID: runId });
      }
    });
  });
  updateRows(sheet, updates, { textHeaders: ['RUN_ID'] });
  appendObjects(sheet, inserts, { textHeaders: ['RUN_ID'] });
  return updates.length + inserts.length;
}
/** READY_TO_RECALC rows of these EMP_IDs that were cleanly recalculated -> RESOLVED. Returns the number of rows updated. */
function engine_resolveClarifications_(period, category, empIds, runId) {
  if (!empIds || !empIds.length || !getSheet(TABS.PAYROLL_CLARIFICATIONS)) return 0;
  var want = {};
  empIds.forEach(function (id) { want[engine_id_(id).toUpperCase()] = true; });
  var ups = [];
  readObjects(TABS.PAYROLL_CLARIFICATIONS).forEach(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== period) return;
    if (engine_id_(r.PAYROLL_CATEGORY).toUpperCase() !== engine_id_(category).toUpperCase()) return;
    if (engine_id_(r.RESOLUTION_STATUS).toUpperCase() !== 'READY_TO_RECALC') return;
    if (!want[engine_id_(r.EMP_ID).toUpperCase()]) return;
    ups.push({ row: r._row, values: { RESOLUTION_STATUS: 'RESOLVED', RESOLUTION_NOTE: 'Recalculated successfully in run ' + runId,
      RESOLVED_BY: auditUser_(), RESOLVED_AT: nowIso_() } });
  });
  updateRows(TABS.PAYROLL_CLARIFICATIONS, ups);
  return ups.length;
}
/** Of the force-included EMP_IDs, those whose recalculation produced a clean, payable row (not held, numeric NET_PAY). */
function engine_successfulForce_(calc, forceInclude) {
  if (!forceInclude || !forceInclude.length) return [];
  var by = {};
  (calc.results || []).forEach(function (res) { by[engine_id_((res.row || {}).EMP_ID).toUpperCase()] = res; });
  return forceInclude.filter(function (id) {
    var res = by[engine_id_(id).toUpperCase()];
    if (!res || res.held) return false;
    var net = res.row ? res.row.NET_PAY : null;
    return net !== null && net !== undefined && net !== '' && isFinite(Number(net));
  });
}
/**
 * calculateDraft(period, population?) - engine run (DESIGN sections 5-7). Allowed when STATUS is PENDING/DRAFT/blank;
 * HR_APPROVED / ACCOUNTS_APPROVED are reset to DRAFT (with AUDIT entry, approval stamps cleared); LOCKED refused
 * (an explicit population throws; in an ALL run locked populations are skipped and reported).
 */
function calculateDraft(period, population) {
  guardPeriod_(period);
  var pops = population ? [population] : populationList();
  pops.forEach(function (p) { if (!isKnownPopulation(p)) throw new Error('Unknown population "' + p + '"'); });
  // the leave source is a separate spreadsheet: re-read it now; a failure is recorded (LEAVE feed OPEN + population BLOCKER)
  var leaveSync = engine_callOpt_('leaveAutoSync_', [period], null);
  var src = engine_readSources_(period);
  var active = [], skippedLocked = [], prevStatus = {};
  pops.forEach(function (pop) {
    var pc = engine_periodCatRow_(src, pop);
    var st = pc ? engine_id_(pc.STATUS).toUpperCase() : '';
    if (st === PERIOD_STATUS.LOCKED) {
      if (population) throw new Error('Period ' + period + ' x ' + pop + ' is LOCKED - recalculation refused');
      skippedLocked.push(pop);
      return;
    }
    // legacy: the sheet note tells HR to set STATUS = APPROVED once the working days are entered and approved;
    // that means "working days approved" and is treated exactly like PENDING (the legacy APPROVED_BY / APPROVED_AT
    // columns keep the record; they are never overwritten by the payroll approvals)
    if (st === LEGACY_WORKING_DAYS_APPROVED) st = PERIOD_STATUS.PENDING;
    if (st !== '' && [PERIOD_STATUS.PENDING, PERIOD_STATUS.DRAFT, PERIOD_STATUS.HR_APPROVED,
      PERIOD_STATUS.ACCOUNTS_APPROVED].indexOf(st) < 0) {
      throw new Error('Unknown STATUS "' + st + '" for ' + period + ' x ' + pop);
    }
    prevStatus[pop] = st || PERIOD_STATUS.PENDING;
    active.push(pop);
  });
  if (!active.length) throw new Error('All requested populations are LOCKED for ' + period);
  var pcSheet = getSheet(TABS.PAYROLL_PERIOD_CATEGORY);
  var pcHeaders = pcSheet ? getHeaders(pcSheet) : [];
  var missingCols = ENGINE_PERIOD_CAT_COLUMNS.concat(['STATUS']).filter(function (c) { return pcHeaders.indexOf(c) < 0; });
  if (missingCols.length) throw new Error('PAYROLL_PERIOD_CATEGORY lacks columns ' + missingCols.join(', ') + ' (run HR OS > Setup)');
  var now = new Date();
  var runId = engine_runId_(period, population, now);
  var calcAt = nowIso_();
  var allRows = [], allEx = [], recon = [], summaries = [], calcByPop = {}, byPop = {};
  active.forEach(function (pop) {
    // READY_TO_RECALC clarification rows bypass the HOLD gates for this run (non-blocking held flow)
    var ready = engine_readClarificationsReady_(period, pop);
    var c = engine_calcPopulation(src, pop, runId, calcAt, ready);
    byPop[pop] = c;
    calcByPop[pop] = c.results;
    allRows = allRows.concat(c.rows);
    allEx = allEx.concat(c.exceptions);
    if (src.leaveSyncError) {
      allEx.push({ RUN_ID: runId, PERIOD: period, POPULATION: pop, EMP_ID: '', SEVERITY: 'BLOCKER',
        CODE: 'LEAVE_SOURCE_UNREACHABLE', MESSAGE: src.leaveSyncError });
    }
    recon.push(engine_recon(period, pop, engine_payableRows_(c.rows), engine_prevNet_(src, pop), runId));
    // held employees -> PAYROLL_CLARIFICATIONS; READY_TO_RECALC employees that recalculated cleanly -> RESOLVED
    engine_writeClarifications_(period, pop, c.held, runId);
    engine_resolveClarifications_(period, pop, engine_successfulForce_(c, ready), runId);
  });
  var inActive = function (o) { return normalizePeriod(o.PERIOD) === period && active.indexOf(engine_id_(o.POPULATION)) >= 0; };
  // supplementary (top-up) rows share PAYROLL_DRAFT: a normal run never removes them
  var inActiveNormal = function (o) { return inActive(o) && engine_runType_(o.RUN_ID) === 'NORMAL'; };
  engine_replaceRows_(TABS.PAYROLL_DRAFT, OUTPUT_COLUMNS, allRows, inActiveNormal);
  active.forEach(function (pop) {
    engine_replaceRows_(engine_popTab_(pop), OUTPUT_COLUMNS, byPop[pop].rows,
      function (o) { return normalizePeriod(o.PERIOD) === period; });
  });
  // employees whose category is not configured: HOLD exception rows (no draft row, no population involved)
  var unknownCat = (src.roster.unknownCategory || []);
  var unkEx = unknownCat.map(function (u) {
    return { RUN_ID: runId, PERIOD: period, POPULATION: u.PAYROLL_CATEGORY || RDY_UNASSIGNED, EMP_ID: u.EMP_ID, SEVERITY: 'HOLD',
      CODE: 'UNKNOWN_CATEGORY', MESSAGE: 'PAYROLL_CATEGORY "' + u.PAYROLL_CATEGORY + '" is not in PAYROLL_CATEGORY_CONFIG' };
  });
  if (!population) allEx = allEx.concat(unkEx);
  var inActiveEx = function (o) {
    return inActive(o) || (!population && normalizePeriod(o.PERIOD) === period && engine_id_(o.CODE) === 'UNKNOWN_CATEGORY');
  };
  engine_replaceRows_(TABS.PAYROLL_EXCEPTIONS, ENGINE_EXCEPTION_COLUMNS, allEx, inActiveEx);
  engine_replaceRows_(TABS.PAYROLL_RECON, ENGINE_RECON_COLUMNS, recon, inActive);
  active.forEach(function (pop) {
    var c = byPop[pop];
    var hash = hashRows(engine_payableRows_(c.rows), OUTPUT_COLUMNS, engine_sha256Hex_);
    var pc = engine_periodCatRow_(src, pop);
    var reset = prevStatus[pop] === PERIOD_STATUS.HR_APPROVED || prevStatus[pop] === PERIOD_STATUS.ACCOUNTS_APPROVED;
    if (pc) {
      var vals = { DRAFT_RUN_ID: runId, DRAFT_HASH: hash, STATUS: PERIOD_STATUS.DRAFT };
      if (reset) {
        vals.HR_APPROVED_BY = ''; vals.HR_APPROVED_AT = ''; vals.ACCOUNTS_APPROVED_BY = ''; vals.ACCOUNTS_APPROVED_AT = '';
      }
      updateRows(TABS.PAYROLL_PERIOD_CATEGORY, [{ row: pc._row, values: vals }]);
    }
    if (reset) {
      audit('STATUS_RESET', period, pop, { from: prevStatus[pop], to: PERIOD_STATUS.DRAFT, reason: 'draft recalculated', runId: runId });
    }
    var blockers = c.exceptions.filter(function (e) { return e.SEVERITY === 'BLOCKER'; }).length +
      (src.leaveSyncError ? 1 : 0);
    var holds = c.exceptions.filter(function (e) { return e.SEVERITY === 'HOLD'; }).length;
    var warns = c.exceptions.length - blockers - holds + (src.leaveSyncError ? 1 : 0);
    var s = { population: pop, headcount: c.rows.length, payable: engine_payableRows_(c.rows).length,
      held: c.held.map(function (h) { return h.EMP_ID; }), blockers: blockers, holds: holds, warns: warns,
      totalNet: engine_sum_(engine_payableRows_(c.rows), 'NET_PAY'), hash: hash, statusFrom: prevStatus[pop],
      statusTo: PERIOD_STATUS.DRAFT, statusUpdated: !!pc };
    summaries.push(s);
    audit('CALC_DRAFT', period, pop, { runId: runId, headcount: s.headcount, payable: s.payable, held: s.held,
      blockers: blockers, holds: holds, warns: warns, hash: hash });
  });
  var readiness = checkReadiness(period, population, { sources: src, calcResultsByPop: calcByPop });
  var result = { period: period, runId: runId, populations: summaries, skippedLocked: skippedLocked, leaveSync: leaveSync,
    unknownCategory: population ? [] : unknownCat.map(function (u) { return u.EMP_ID; }),
    readiness: { blocked: readiness.blocked, hold: readiness.hold, warn: readiness.warn, ready: readiness.ready } };
  // alert HR (61_Notify.gs). Everything is written already; a failing notification must never affect the run
  try { stageNotifySafe_('CALC', { period: period, populations: summaries }); } catch (eNotify) { /* never fails the calculation */ }
  return result;
}
// ===== 33_Comparison.gs =====
/**
 * 33_Comparison.gs - daily forms vs monthly register (October onward, only when daily data exists for the period)
 * and the dispute flow (DESIGN section 2, "Daily vs register comparison and disputes").
 *  - buildAttendanceComparison(period) writes ATTENDANCE_COMPARISON: DAILY_PRESENT (P + 0.5 x HD, OD excluded to match
 *    the physical figure) against REGISTER_PRESENT (the register's PHYSICAL days). |DIFF| < 0.01 = MATCH, else DISPUTE.
 *  - A DISPUTE holds that employee (ATTENDANCE_DISPUTE, employee-level HOLD) until HR filled HR_DECIDED_DAYS +
 *    HR_REASON and submitted them (runner = HR_APPROVER_EMAIL) AND the owner approved (runner = OWNER_APPROVER_EMAIL).
 *    The owner's approval writes the decided days into the PENDING INPUT_ATTENDANCE row (HR_OVERRIDE=Y + audit).
 *    A REJECTED decision keeps the employee on hold.
 * The engine and readiness compute the comparison LIVE (attendanceDisputesLive) and only merge the stored HR / owner
 * columns, so a stale sheet can never release a hold.
 * Pure: attendanceComparisonRows, attendanceDisputeStages, disputeHrPlan. Sheet-touching: the rest.
 */
var ATT_COMPARISON_COLUMNS = ['PERIOD', 'EMP_ID', 'NAME', 'POPULATION', 'DAILY_PRESENT', 'REGISTER_PRESENT', 'DIFF', 'STATUS',
  'HR_DECIDED_DAYS', 'HR_REASON', 'HR_BY', 'HR_AT', 'OWNER_DECISION', 'OWNER_BY', 'OWNER_AT', 'HR_STAMPED_DAYS'];
var ATT_COMPARISON_KEEP = ['HR_DECIDED_DAYS', 'HR_REASON', 'HR_BY', 'HR_AT', 'OWNER_DECISION', 'OWNER_BY', 'OWNER_AT', 'HR_STAMPED_DAYS'];
var ATT_COMPARISON_TOLERANCE = 0.01;
// ================================================================ pure
function cmp_str_(v) { return v == null ? '' : String(v).trim(); }
function cmp_r2_(x) { return Math.round(x * 100) / 100; }
/** The register's physical days of an INPUT_ATTENDANCE row: the pre-override snapshot when present, else the column. */
function comparisonRegisterPhysical_(attRow) {
  var v = NaN;
  try {
    var snap = attRow.GENERATED_VALUES_JSON ? JSON.parse(attRow.GENERATED_VALUES_JSON) : null;
    if (snap && snap.PHYSICAL_PRESENT_DAYS !== undefined && snap.PHYSICAL_PRESENT_DAYS !== '') v = Number(snap.PHYSICAL_PRESENT_DAYS);
  } catch (e) { v = NaN; }
  if (isNaN(v)) v = attNum_(attRow.PHYSICAL_PRESENT_DAYS);
  return v;
}
/**
 * Pure. One comparison row per roster employee whose INPUT_ATTENDANCE row comes from the register.
 * @param {Array} roster [{EMP_ID, PAYROLL_CATEGORY, DOJ?, NAME | EMPLOYEE_NAME}]
 * @param {Array} attendanceRows INPUT_ATTENDANCE row objects of the period
 * @param {Array} dailyRows ATTENDANCE_DAILY rows of the period
 * @param {Array} storedRows existing ATTENDANCE_COMPARISON rows (HR / owner columns are carried over per EMP_ID)
 */
function attendanceComparisonRows(period, roster, attendanceRows, dailyRows, storedRows) {
  var daily = {};
  aggregateDaily(dailyRows || [], period, roster || [], [], '').forEach(function (r) { daily[r.EMP_ID] = r; });
  var att = {};
  (attendanceRows || []).forEach(function (r) {
    var id = cmp_str_(r.EMP_ID);
    if (normalizePeriod(r.PAYROLL_MONTH) === period && isRegisterRow_(r) && !(id in att)) att[id] = r;
  });
  var stored = {};
  (storedRows || []).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) === period) stored[cmp_str_(r.EMP_ID)] = r;
  });
  var out = [];
  (roster || []).forEach(function (e) {
    var id = cmp_str_(e.EMP_ID), a = att[id];
    if (!a) return;
    var reg = comparisonRegisterPhysical_(a);
    var dRec = daily[id];
    var dp = dRec ? dRec.PHYSICAL_PRESENT_DAYS : 0;
    var diff = cmp_r2_(reg - dp);
    var row = { PERIOD: period, EMP_ID: id, NAME: e.NAME !== undefined ? e.NAME : (e.EMPLOYEE_NAME || ''),
      POPULATION: e.PAYROLL_CATEGORY, DAILY_PRESENT: cmp_r2_(dp), REGISTER_PRESENT: isNaN(reg) ? '' : cmp_r2_(reg),
      DIFF: isNaN(diff) ? '' : diff, STATUS: (!isNaN(diff) && Math.abs(diff) < ATT_COMPARISON_TOLERANCE) ? 'MATCH' : 'DISPUTE' };
    var old = stored[id] || {};
    ATT_COMPARISON_KEEP.forEach(function (k) { row[k] = old[k] === undefined ? '' : old[k]; });
    out.push(row);
  });
  return out;
}
/** True when HR's decision on a comparison row is complete and stamped for exactly the days now in HR_DECIDED_DAYS. */
function disputeHrStamped_(row, dim) {
  var days = row.HR_DECIDED_DAYS === '' || row.HR_DECIDED_DAYS == null ? NaN : Number(row.HR_DECIDED_DAYS);
  if (isNaN(days) || days < 0 || days > dim) return false;
  if (!cmp_str_(row.HR_REASON) || !cmp_str_(row.HR_BY)) return false;
  var st = row.HR_STAMPED_DAYS === '' || row.HR_STAMPED_DAYS == null ? NaN : Number(row.HR_STAMPED_DAYS);
  return !isNaN(st) && Math.abs(st - days) < 1e-9;
}
/**
 * Pure. Open disputes among live comparison rows: [{EMP_ID, stage, message}]. A DISPUTE is resolved only when HR's stamped
 * decision exists, the owner APPROVED it (OWNER_BY = the configured owner) and the decided days are really in the
 * employee's INPUT_ATTENDANCE row (HR_OVERRIDE=Y, reason ATTENDANCE_DISPUTE...). Stages: AWAITING_HR, AWAITING_OWNER,
 * OWNER_REJECTED, OWNER_STAMP_INVALID, DECISION_NOT_APPLIED.
 */
function attendanceDisputeStages(liveRows, attendanceByEmp, ownerEmail, period) {
  var dim = daysInMonth(period), out = [];
  (liveRows || []).forEach(function (r) {
    if (cmp_str_(r.STATUS).toUpperCase() !== 'DISPUTE') return;
    var id = cmp_str_(r.EMP_ID);
    var hold = function (stage, message) { out.push({ EMP_ID: id, stage: stage, message: message }); };
    var diffTxt = 'daily ' + r.DAILY_PRESENT + ' vs register ' + r.REGISTER_PRESENT;
    if (!disputeHrStamped_(r, dim)) return hold('AWAITING_HR', diffTxt + ': waiting for HR decision');
    var od = cmp_str_(r.OWNER_DECISION).toUpperCase();
    if (od === 'REJECTED') return hold('OWNER_REJECTED', diffTxt + ': owner rejected the decision');
    if (od !== 'APPROVED') return hold('AWAITING_OWNER', diffTxt + ': waiting for owner approval');
    if (!cmp_str_(ownerEmail) || cmp_str_(r.OWNER_BY).toLowerCase() !== cmp_str_(ownerEmail).toLowerCase()) {
      return hold('OWNER_STAMP_INVALID', diffTxt + ': OWNER_BY is not the configured owner (use the owner menu action)');
    }
    var a = (attendanceByEmp || {})[id];
    var applied = a && Math.abs(attNum_(a.PHYSICAL_PRESENT_DAYS) - Number(r.HR_DECIDED_DAYS)) < 0.01 &&
      cmp_str_(a.HR_OVERRIDE).toUpperCase() === 'Y' && /^ATTENDANCE_DISPUTE/.test(cmp_str_(a.OVERRIDE_REASON));
    if (!applied) return hold('DECISION_NOT_APPLIED', diffTxt + ': decided days are not in INPUT_ATTENDANCE (owner approval must be re-run)');
  });
  return out;
}
/**
 * Engine hook (cross-file, called through engine_callOpt_): live disputes of one population.
 * src = engine sources; roster = engine roster of the population; attendanceByEmp = {EMP_ID: INPUT_ATTENDANCE row}.
 */
function attendanceDisputesLive(src, pop, roster, attendanceByEmp) {
  var rows = attendanceComparisonRows(src.period, roster, Object.keys(attendanceByEmp || {}).map(function (k) { return attendanceByEmp[k]; }),
    src.dailyRows || [], src.comparisonRows || []);
  return attendanceDisputeStages(rows, attendanceByEmp, src.ownerEmail, src.period);
}
/**
 * Pure. What HR's submit does with each DISPUTE row: stamp (complete + changed), unchanged (already stamped for these
 * days), awaiting (nothing entered yet), invalid (partial / out of range). A changed decision also resets an earlier
 * owner decision (the owner approved other days).
 */
function disputeHrPlan(storedRows, period) {
  var dim = daysInMonth(period), plan = { stamp: [], unchanged: [], awaiting: [], invalid: [] };
  (storedRows || []).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) !== period || cmp_str_(r.STATUS).toUpperCase() !== 'DISPUTE') return;
    var id = cmp_str_(r.EMP_ID);
    var raw = r.HR_DECIDED_DAYS, reason = cmp_str_(r.HR_REASON);
    var blankDays = raw === '' || raw == null;
    if (blankDays && !reason) { plan.awaiting.push(id); return; }
    var days = blankDays ? NaN : Number(raw);
    if (isNaN(days) || days < 0 || days > dim) { plan.invalid.push(id + ': HR_DECIDED_DAYS must be 0..' + dim); return; }
    if (!reason) { plan.invalid.push(id + ': HR_REASON is required'); return; }
    if (disputeHrStamped_(r, dim)) { plan.unchanged.push(id); return; }
    plan.stamp.push({ row: r, empId: id, days: days, resetsOwner: !!cmp_str_(r.OWNER_DECISION) });
  });
  return plan;
}
// ================================================================ sheet-touching
function cmp_dailyRows_(period) {
  return (getSheet(TABS.ATTENDANCE_DAILY) ? readObjects(TABS.ATTENDANCE_DAILY) : []).filter(function (r) {
    return toIsoDate(r.DATE).slice(0, 7) === period;
  });
}
function cmp_storedRows_(period) {
  if (!dailyFormsLiveForPeriod_(period)) return [];
  return (getSheet(TABS.ATTENDANCE_COMPARISON) ? readObjects(TABS.ATTENDANCE_COMPARISON) : []).filter(function (r) {
    return normalizePeriod(r.PERIOD) === period;
  });
}
/**
 * Builds / refreshes ATTENDANCE_COMPARISON for the period (only when ATTENDANCE_DAILY has rows for it). HR / owner
 * columns of existing EMP_IDs are kept; LOCKED populations are never touched.
 */
function buildAttendanceComparison(period) {
  guardPeriod_(period);
  if (!dailyFormsLiveForPeriod_(period)) throw new Error(dailyFormsNotLiveMessage_(period));
  var daily = cmp_dailyRows_(period);
  if (!daily.length) throw new Error('No ATTENDANCE_DAILY rows for ' + period + ' - the daily-vs-register comparison only applies when daily data exists');
  var pp = periodPopulationsOpen_(period);
  var roster = buildRoster(period);
  var att = readObjects(TABS.INPUT_ATTENDANCE).filter(function (r) { return normalizePeriod(r.PAYROLL_MONTH) === period; });
  var rows = attendanceComparisonRows(period, roster, att, daily, cmp_storedRows_(period)).filter(function (r) {
    return pp.locked.indexOf(r.POPULATION) < 0;
  });
  engine_replaceRows_(TABS.ATTENDANCE_COMPARISON, ATT_COMPARISON_COLUMNS, rows, function (o) {
    return normalizePeriod(o.PERIOD) === period && pp.locked.indexOf(cmp_str_(o.POPULATION)) < 0;
  });
  var res = { period: period, compared: rows.length,
    match: rows.filter(function (r) { return r.STATUS === 'MATCH'; }).length,
    dispute: rows.filter(function (r) { return r.STATUS === 'DISPUTE'; }).length, lockedPopulations: pp.locked };
  audit('ATT_COMPARISON', period, '', res);
  return res;
}
/**
 * HR submits the dispute decisions typed in ATTENDANCE_COMPARISON (HR_DECIDED_DAYS + HR_REASON): stamps HR_BY / HR_AT.
 * Runner must be HR_APPROVER_EMAIL.
 */
function submitDisputeDecisions(period) {
  guardPeriod_(period);
  var user = approval_userEmail_();
  var hr = getControl('HR_APPROVER_EMAIL', '');
  if (!approval_email_(user)) return { ok: false, reason: 'USER_EMAIL_UNKNOWN' };
  if (!approval_email_(hr) || approval_email_(user) !== approval_email_(hr)) {
    audit('DISPUTE_HR_SUBMIT', period, '', { result: 'REFUSED', reason: 'USER_NOT_HR_APPROVER', user: user });
    return { ok: false, reason: 'USER_NOT_HR_APPROVER' };
  }
  approval_requireStampColumns_(TABS.ATTENDANCE_COMPARISON, ['HR_BY', 'HR_AT', 'HR_STAMPED_DAYS', 'OWNER_DECISION']);
  var plan = disputeHrPlan(cmp_storedRows_(period), period), now = nowIso_();
  var pp = periodPopulationsOpen_(period);
  var updates = [], skippedLocked = [];
  plan.stamp.forEach(function (s) {
    if (pp.locked.indexOf(cmp_str_(s.row.POPULATION)) >= 0) { skippedLocked.push(s.empId); return; }
    var v = { HR_BY: user, HR_AT: now, HR_STAMPED_DAYS: s.days };
    if (s.resetsOwner) { v.OWNER_DECISION = ''; v.OWNER_BY = ''; v.OWNER_AT = ''; }
    updates.push({ row: s.row._row, values: v });
  });
  updateRows(TABS.ATTENDANCE_COMPARISON, updates);
  var res = { ok: true, reason: 'OK', period: period, stamped: updates.length, unchanged: plan.unchanged.length,
    awaitingHrInput: plan.awaiting, invalid: plan.invalid, ownerDecisionsReset: plan.stamp.filter(function (s) { return s.resetsOwner; })
      .map(function (s) { return s.empId; }), skippedLocked: skippedLocked };
  audit('DISPUTE_HR_SUBMIT', period, '', { result: 'STAMPED', user: user, stamped: res.stamped, invalid: res.invalid.length,
    ownerDecisionsReset: res.ownerDecisionsReset });
  return res;
}
/**
 * Owner decision on the HR-stamped disputes. Runner must be OWNER_APPROVER_EMAIL.
 * APPROVED: the decided days replace PRESENT_DAYS / PHYSICAL_PRESENT_DAYS of that employee's PENDING register row in
 * INPUT_ATTENDANCE (HR_OVERRIDE=Y, OVERRIDE_REASON=ATTENDANCE_DISPUTE ...); a row that is already APPROVED, locked or not
 * from the register is reported and its decision is NOT stamped (fail closed). REJECTED: the employee stays on hold.
 * empIds (optional) limits the decision to those employees.
 */
function ownerDecideDisputes(period, decision, empIds) {
  guardPeriod_(period);
  decision = String(decision || 'APPROVED').trim().toUpperCase();
  if (decision !== 'APPROVED' && decision !== 'REJECTED') throw new Error('Decision must be APPROVED or REJECTED');
  var user = approval_userEmail_();
  var owner = getOwnerApproverEmail();
  if (!approval_email_(user)) return { ok: false, reason: 'USER_EMAIL_UNKNOWN' };
  if (!approval_email_(owner) || approval_email_(user) !== approval_email_(owner)) {
    audit('DISPUTE_OWNER_DECISION', period, '', { result: 'REFUSED', reason: 'USER_NOT_OWNER_APPROVER', user: user });
    return { ok: false, reason: 'USER_NOT_OWNER_APPROVER' };
  }
  approval_requireStampColumns_(TABS.ATTENDANCE_COMPARISON, ['OWNER_DECISION', 'OWNER_BY', 'OWNER_AT']);
  var want = null;
  if (empIds && empIds.length) { want = {}; empIds.forEach(function (x) { want[cmp_str_(x)] = true; }); }
  var dim = daysInMonth(period), pp = periodPopulationsOpen_(period), now = nowIso_();
  var res = { ok: true, reason: 'OK', period: period, decision: decision, decided: [], skipped: [] };
  var compUpdates = [], attUpdates = [];
  var ctx = decision === 'APPROVED' ? register_ctx_(period) : null;
  cmp_storedRows_(period).forEach(function (r) {
    if (cmp_str_(r.STATUS).toUpperCase() !== 'DISPUTE') return;
    var id = cmp_str_(r.EMP_ID);
    if (want && !want[id]) return;
    var skip = function (why) { res.skipped.push({ EMP_ID: id, reason: why }); };
    if (pp.locked.indexOf(cmp_str_(r.POPULATION)) >= 0) return skip('POPULATION_LOCKED');
    if (!disputeHrStamped_(r, dim)) return skip('HR_DECISION_MISSING_OR_NOT_SUBMITTED');
    var cur = cmp_str_(r.OWNER_DECISION).toUpperCase();
    if (cur === 'REJECTED' && decision === 'APPROVED') return skip('ALREADY_REJECTED_CLEAR_OWNER_DECISION_FIRST');
    if (cur && cur !== decision) return skip('ALREADY_DECIDED_' + cur);
    if (decision === 'APPROVED') {
      var emp = ctx.rosterMap[id], row = ctx.existing[id];
      if (!emp || !row || ctx.existing.__dups.indexOf(id) >= 0) return skip('NO_SINGLE_ATTENDANCE_ROW');
      if (!isRegisterRow_(row)) return skip('NOT_A_REGISTER_ROW');
      if (String(row.APPROVAL_STATUS || '').trim().toUpperCase() === 'APPROVED') {
        return skip('ATTENDANCE_ALREADY_APPROVED (set the INPUT_ATTENDANCE row back to PENDING, then approve again)');
      }
      var d = register_derive_(ctx, emp, Number(row.REGISTER_DAYS_PRESENT), String(row.REGISTER_INCLUDES_WO).trim().toUpperCase() === 'Y');
      if (!d.ok) return skip('REGISTER_ROW_INVALID');
      var eff = applyPhysicalOverride(d, Number(r.HR_DECIDED_DAYS), emp.PAYROLL_CATEGORY, period);
      var vals = {};
      ATT_NUM_FIELDS.forEach(function (k) { vals[k] = eff[k]; });
      vals.WORKED_DAYS = eff.WORKED_DAYS; vals.PAYABLE_DAYS = eff.WORKED_DAYS;
      vals.GENERATED_VALUES_JSON = registerValuesFromDerived(d, '', '').GENERATED_VALUES_JSON;
      vals.HR_OVERRIDE = 'Y';
      vals.OVERRIDE_REASON = 'ATTENDANCE_DISPUTE: ' + cmp_str_(r.HR_REASON) + ' (HR ' + cmp_str_(r.HR_BY) + ', owner ' + user + ')';
      attUpdates.push({ row: row._row, values: vals });
    }
    compUpdates.push({ row: r._row, values: { OWNER_DECISION: decision, OWNER_BY: user, OWNER_AT: now } });
    res.decided.push(id);
  });
  updateRows(TABS.INPUT_ATTENDANCE, attUpdates);
  updateRows(TABS.ATTENDANCE_COMPARISON, compUpdates);
  audit('DISPUTE_OWNER_DECISION', period, '', { result: decision, user: user, decided: res.decided,
    skipped: res.skipped.map(function (s) { return s.EMP_ID + ':' + s.reason; }) });
  return res;
}
function ownerApproveDisputes(period) { return ownerDecideDisputes(period, 'APPROVED'); }
// ===== 40_Approval.gs =====
/**
 * 40_Approval.gs - HR / Accounts approvals and owner reopen (DESIGN section 7).
 * Pure: approvalDecision, reopenDecision. Sheet-touching: hrApprove, accountsApprove, reopenPeriod, approval_* helpers.
 */
// ---------------------------------------------------------------- pure
function approval_email_(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
function approval_blockedCount_(rows) {
  return (rows || []).filter(function (r) { return String(r && r.STATUS).trim().toUpperCase() === 'BLOCKED'; }).length;
}
/**
 * approvalDecision({action:'HR'|'ACCOUNTS', status, userEmail, approverEmail, readinessRows, storedHash, currentHash})
 * -> {ok, newStatus, reason}. Hash mismatch -> newStatus DRAFT, reason INPUTS_OR_DRAFT_CHANGED (caller writes reset+audit).
 */
function approvalDecision(a) {
  a = a || {};
  var status = String(a.status == null ? '' : a.status).trim().toUpperCase();
  var isHr = a.action === 'HR';
  if (!isHr && a.action !== 'ACCOUNTS') return { ok: false, newStatus: status, reason: 'UNKNOWN_ACTION' };
  var user = approval_email_(a.userEmail);
  if (!user) return { ok: false, newStatus: status, reason: 'USER_EMAIL_UNKNOWN' };
  var need = isHr ? PERIOD_STATUS.DRAFT : PERIOD_STATUS.HR_APPROVED;
  if (status !== need) return { ok: false, newStatus: status, reason: 'STATUS_NOT_' + need };
  var approver = approval_email_(a.approverEmail);
  if (!approver) return { ok: false, newStatus: status, reason: 'APPROVER_EMAIL_NOT_CONFIGURED' };
  if (user !== approver) return { ok: false, newStatus: status, reason: 'USER_NOT_' + (isHr ? 'HR' : 'ACCOUNTS') + '_APPROVER' };
  var stored = String(a.storedHash == null ? '' : a.storedHash).trim();
  if (!stored) return { ok: false, newStatus: status, reason: 'NO_DRAFT_HASH' };
  if (String(a.currentHash == null ? '' : a.currentHash) !== stored) {
    return { ok: false, newStatus: PERIOD_STATUS.DRAFT, reason: 'INPUTS_OR_DRAFT_CHANGED' };
  }
  var blocked = approval_blockedCount_(a.readinessRows);
  if (blocked > 0) return { ok: false, newStatus: status, reason: 'READINESS_BLOCKED(' + blocked + ')' };
  return { ok: true, newStatus: isHr ? PERIOD_STATUS.HR_APPROVED : PERIOD_STATUS.ACCOUNTS_APPROVED, reason: 'OK' };
}
/**
 * singleStepDecision_({caller, currentStatus, readinessBlocked, hashMatch}) -> {ok, newStatus, reason}.
 * Owner-only single-step approval: a DRAFT period x category advances straight to ACCOUNTS_APPROVED (the caller writes
 * the HR and Accounts stamps together). Held clarification items never block; only a clean headcount of zero
 * (readinessBlocked) or a hash mismatch refuses.
 */
function singleStepDecision_(a) {
  a = a || {};
  var caller = String(a.caller == null ? '' : a.caller).trim().toUpperCase();
  var status = String(a.currentStatus == null ? '' : a.currentStatus).trim().toUpperCase();
  if (caller !== 'OWNER') return { ok: false, newStatus: status, reason: 'USER_NOT_OWNER' };
  if (status !== PERIOD_STATUS.DRAFT) return { ok: false, newStatus: status, reason: 'STATUS_NOT_DRAFT' };
  if (a.hashMatch !== true) return { ok: false, newStatus: PERIOD_STATUS.DRAFT, reason: 'INPUTS_OR_DRAFT_CHANGED' };
  if (a.readinessBlocked) return { ok: false, newStatus: status, reason: 'CLEAN_HEADCOUNT_ZERO' };
  return { ok: true, newStatus: PERIOD_STATUS.ACCOUNTS_APPROVED, reason: 'OK' };
}
/** Reopen rule: owner only; from HR_APPROVED or ACCOUNTS_APPROVED to DRAFT; never from LOCKED. */
function reopenDecision(status, userEmail, ownerEmail) {
  var st = String(status == null ? '' : status).trim().toUpperCase();
  var user = approval_email_(userEmail), owner = approval_email_(ownerEmail);
  if (st === PERIOD_STATUS.LOCKED) return { ok: false, newStatus: st, reason: 'LOCKED_CANNOT_REOPEN' };
  if (!user) return { ok: false, newStatus: st, reason: 'USER_EMAIL_UNKNOWN' };
  if (!owner || user !== owner) return { ok: false, newStatus: st, reason: 'USER_NOT_OWNER' };
  if (st !== PERIOD_STATUS.HR_APPROVED && st !== PERIOD_STATUS.ACCOUNTS_APPROVED) {
    return { ok: false, newStatus: st, reason: 'STATUS_NOT_APPROVED' };
  }
  return { ok: true, newStatus: PERIOD_STATUS.DRAFT, reason: 'OK' };
}
// ---------------------------------------------------------------- sheet-touching helpers
function approval_userEmail_() {
  var u = '';
  try { u = Session.getActiveUser().getEmail(); } catch (e) { u = ''; }
  if (!u) { try { u = Session.getEffectiveUser().getEmail(); } catch (e2) { u = ''; } }
  return String(u || '').trim();
}
function approval_ownerEmail_() {
  try {
    var o = SpreadsheetApp.getActive().getOwner();
    return o ? String(o.getEmail() || '').trim() : '';
  } catch (e) { return ''; }
}
/**
 * Re-runs the calc in memory (no writes) from freshly read sources and hashes it exactly as calculateDraft does.
 * Returns {hash, src, calc}.
 */
function approval_recomputeHash_(period, population, src) {
  src = src || engine_readSources_(period);
  var ready = engine_readClarificationsReady_(period, population);
  var calc = engine_calcPopulation(src, population, '', nowIso_(), ready);
  return { hash: hashRows(engine_payableRows_(calc.rows), OUTPUT_COLUMNS, engine_sha256Hex_), src: src, calc: calc };
}
function approval_pcRow_(period, population) {
  var rows = readObjects(TABS.PAYROLL_PERIOD_CATEGORY);
  for (var i = 0; i < rows.length; i++) {
    if (normalizePeriod(rows[i].PAYROLL_MONTH) === period && String(rows[i].PAYROLL_CATEGORY).trim() === population) return rows[i];
  }
  throw new Error('No PAYROLL_PERIOD_CATEGORY row for ' + period + ' x ' + population);
}
/** Update the PAYROLL_PERIOD_CATEGORY row. Only the new HR_/ACCOUNTS_ columns are ever stamped: the legacy
 * APPROVED_BY / APPROVED_AT columns (working-days approval) are never overwritten. */
function approval_writePc_(pcRow, values) {
  var v = {};
  Object.keys(values).forEach(function (k) {
    if (k === 'APPROVED_BY' || k === 'APPROVED_AT') throw new Error('Legacy column ' + k + ' is not written by payroll approvals');
    v[k] = values[k];
  });
  updateRows(TABS.PAYROLL_PERIOD_CATEGORY, [{ row: pcRow._row, values: v }]);
}
function approval_resetValues_() {
  return { STATUS: PERIOD_STATUS.DRAFT, HR_APPROVED_BY: '', HR_APPROVED_AT: '', ACCOUNTS_APPROVED_BY: '',
    ACCOUNTS_APPROVED_AT: '' };
}
function approval_run_(action, period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  var isHr = action === 'HR';
  var auditName = isHr ? 'HR_APPROVE' : 'ACCOUNTS_APPROVE';
  var user = approval_userEmail_();
  var pc = approval_pcRow_(period, population);
  var status = String(pc.STATUS || '').trim().toUpperCase();
  var approver = getControl(isHr ? 'HR_APPROVER_EMAIL' : 'ACCOUNTS_APPROVER_EMAIL', '');
  // Fresh sources shared by the readiness re-run and the hash recompute.
  var re = approval_recomputeHash_(period, population);
  var readiness = checkReadiness(period, population, { sources: re.src, calcResultsByPop: (function () {
    var m = {}; m[population] = re.calc.results; return m; })() });
  var d = approvalDecision({ action: action, status: status, userEmail: user, approverEmail: approver,
    readinessRows: readiness.rows, storedHash: pc.DRAFT_HASH, currentHash: re.hash });
  if (d.ok) {
    var vals = { STATUS: d.newStatus };
    vals[isHr ? 'HR_APPROVED_BY' : 'ACCOUNTS_APPROVED_BY'] = user;
    vals[isHr ? 'HR_APPROVED_AT' : 'ACCOUNTS_APPROVED_AT'] = nowIso_();
    approval_writePc_(pc, vals);
    var held = re.calc.held.map(function (h) { return h.EMP_ID; });
    audit(auditName, period, population, { result: 'APPROVED', user: user, status: d.newStatus, hash: re.hash, held: held });
    // alert the next approver (61_Notify.gs); never allowed to fail or undo the approval
    try { stageNotifySafe_(isHr ? 'HR_APPROVED' : 'ACCOUNTS_APPROVED', { period: period, population: population, calc: re.calc }); } catch (eNotify) { /* ignore */ }
    return { ok: true, status: d.newStatus, reason: d.reason, held: held };
  }
  if (d.reason === 'INPUTS_OR_DRAFT_CHANGED') {
    if (status === PERIOD_STATUS.HR_APPROVED || status === PERIOD_STATUS.ACCOUNTS_APPROVED) {
      approval_writePc_(pc, approval_resetValues_());
      audit('STATUS_RESET', period, population, { from: status, to: PERIOD_STATUS.DRAFT, reason: d.reason, user: user });
    }
    audit(auditName, period, population, { result: 'REFUSED', reason: d.reason, user: user, status: PERIOD_STATUS.DRAFT,
      note: 'recalculate the draft' });
    return { ok: false, status: PERIOD_STATUS.DRAFT, reason: d.reason };
  }
  audit(auditName, period, population, { result: 'REFUSED', reason: d.reason, user: user, status: status });
  return { ok: false, status: status, reason: d.reason };
}
function hrApprove(period, population) { return approval_run_('HR', period, population); }
function accountsApprove(period, population) { return approval_run_('ACCOUNTS', period, population); }
/** Owner only. HR_APPROVED / ACCOUNTS_APPROVED -> DRAFT, approval stamps cleared. Never from LOCKED. */
function reopenPeriod(period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  var user = approval_userEmail_();
  var pc = approval_pcRow_(period, population);
  var status = String(pc.STATUS || '').trim().toUpperCase();
  var d = reopenDecision(status, user, approval_ownerEmail_());
  if (!d.ok) {
    audit('REOPEN', period, population, { result: 'REFUSED', reason: d.reason, user: user, status: status });
    return { ok: false, status: status, reason: d.reason };
  }
  approval_writePc_(pc, approval_resetValues_());
  audit('REOPEN', period, population, { result: 'REOPENED', from: status, to: PERIOD_STATUS.DRAFT, user: user });
  return { ok: true, status: PERIOD_STATUS.DRAFT, reason: d.reason };
}
/**
 * Owner single-step approval (HR + Accounts in one action) with an optional immediate lock.
 * - Validates readiness: held clarification items never block; only a clean headcount of zero refuses.
 * - Stamps HR_APPROVED_* and ACCOUNTS_APPROVED_* together and moves DRAFT -> ACCOUNTS_APPROVED.
 * - lockAfter === true: immediately invokes lockPeriod(month, category) after approving.
 * - Logs SINGLE_STEP_APPROVE to AUDIT_LOG.
 */
function approvePayrollSingleStep(month, category, lockAfter) {
  guardPeriod_(month);
  if (!isKnownPopulation(category)) throw new Error('Unknown population "' + category + '"');
  var user = approval_userEmail_();
  var ownerEmail = approval_ownerEmail_();
  var pc = approval_pcRow_(month, category);
  var status = String(pc.STATUS || '').trim().toUpperCase();
  var re = approval_recomputeHash_(month, category);
  var held = re.calc.held.map(function (h) { return h.EMP_ID; });
  var payable = engine_payableRows_(re.calc.rows);
  // held clarification items never block; only a clean headcount of zero blocks
  var readinessBlocked = payable.length === 0;
  var storedHash = String(pc.DRAFT_HASH == null ? '' : pc.DRAFT_HASH).trim();
  var hashMatch = !!storedHash && String(re.hash) === storedHash;
  var isOwner = !!approval_email_(user) && approval_email_(user) === approval_email_(ownerEmail);
  var d = singleStepDecision_({ caller: isOwner ? 'OWNER' : '', currentStatus: status,
    readinessBlocked: readinessBlocked, hashMatch: hashMatch });
  if (!d.ok) {
    audit('SINGLE_STEP_APPROVE', month, category, { result: 'REFUSED', reason: d.reason, user: user, status: status,
      held: held, cleanHeadcount: payable.length });
    return { ok: false, status: status, reason: d.reason, held: held, cleanHeadcount: payable.length };
  }
  var now = nowIso_();
  approval_writePc_(pc, { STATUS: d.newStatus, HR_APPROVED_BY: user, HR_APPROVED_AT: now,
    ACCOUNTS_APPROVED_BY: user, ACCOUNTS_APPROVED_AT: now,
    NOTE: 'Single-step approval by ' + user + ' on ' + now + '. ' + held.length + ' held in clarification.' });
  audit('SINGLE_STEP_APPROVE', month, category, { result: 'APPROVED', user: user, status: d.newStatus, hash: re.hash,
    held: held, cleanHeadcount: payable.length });
  // alert Accounts / owner (61_Notify.gs); never allowed to fail or undo the approval
  try { stageNotifySafe_('ACCOUNTS_APPROVED', { period: month, population: category, calc: re.calc }); } catch (eNotify) { /* ignore */ }
  var lockResult = null;
  if (lockAfter === true) {
    lockResult = lockPeriod(month, category);
  }
  var finalStatus = (lockResult && lockResult.ok) ? lockResult.status : d.newStatus;
  return { ok: true, status: finalStatus, reason: d.reason, held: held,
    cleanHeadcount: payable.length, lockResult: lockResult };
}
// ================================================================ approval gates for master data (R11 / R27 / PROCESS_FLOW 1.0)
/**
 * Pure. Which effective pay-structure rows of a population still need the HR stamp for the period.
 * roster = engine roster entries ({EMP_ID, PAYROLL_CATEGORY}); rows = row objects ({_row, ...}); rateBased = the category
 * reads PAYROLL_RATE_PROFILE (RATE_SOURCE) instead of SALARY_STRUCTURE. A SALARY_STRUCTURE row is pending while
 * HR_APPROVED_BY is blank; a rate-profile row while its VERSION_STATE is not an approved state (blank = approved).
 * Returns {population, period, employees, withEffectiveRow, alreadyApproved, toStamp:[{row, empId, effectiveFrom, versionState}],
 * withoutRow:[ids]}.
 */
function salaryApprovalPlan(salaryRows, roster, period, population, rateBased) {
  var pick = rateBased ? engine_pickRate(salaryRows, period) : engine_pickSalary(salaryRows, period);
  var ids = [], seen = {};
  (roster || []).forEach(function (e) {
    var id = engine_id_(e.EMP_ID);
    if (engine_id_(e.PAYROLL_CATEGORY) !== population || seen[id]) return;
    seen[id] = true; ids.push(id);
  });
  var plan = { population: population, period: period, employees: ids.length, withEffectiveRow: 0, alreadyApproved: 0,
    toStamp: [], withoutRow: [] };
  ids.forEach(function (id) {
    var r = pick[id];
    if (!r) { plan.withoutRow.push(id); return; }
    plan.withEffectiveRow++;
    var approved = rateBased ? calc_isRateApproved(r) : engine_id_(r.HR_APPROVED_BY) !== '';
    if (approved) plan.alreadyApproved++;
    else plan.toStamp.push({ row: r._row, empId: id, effectiveFrom: engine_dateLo_(r.EFFECTIVE_FROM), versionState: engine_id_(r.VERSION_STATE) });
  });
  return plan;
}
/** Pure. STATUTORY_CONFIG rows applying to the period that still need Accounts' APPROVED_BY stamp. */
function statutoryApprovalPlan(configRows, period) {
  var best = calc_statutoryWinners_(configRows, period);
  var plan = { period: period, keys: Object.keys(best).length, alreadyApproved: 0, toStamp: [] };
  Object.keys(best).sort().forEach(function (k) {
    if (best[k].approved) plan.alreadyApproved++;
    else plan.toStamp.push({ row: best[k].row._row, key: k });
  });
  return plan;
}
function approval_requireStampColumns_(tab, cols) {
  var headers = getHeaders(resolveSheet_(tab));
  var missing = cols.filter(function (c) { return headers.indexOf(c) < 0; });
  if (missing.length) throw new Error(tab + ' lacks column(s) ' + missing.join(', ') + ' (run HR OS > Setup)');
}
/** Tab that holds the pay structure of an active category (RATE_SOURCE) and whether it is the rate-profile kind. */
function approval_payTab_(population) {
  var e = categoryEntry(population);
  if (!e || !e.active) throw new Error('Unknown population "' + population + '"');
  return e.rateSource === 'RATE_PROFILE' ? { tab: TABS.PAYROLL_RATE_PROFILE, rateBased: true }
    : { tab: TABS.SALARY_STRUCTURE, rateBased: false };
}
/** Read-only counts and the list of pending rows (empId, effective from) for the HR confirmation dialog. */
function planSalaryStructureApproval(period, population) {
  guardPeriod_(period);
  var pt = approval_payTab_(population);
  var roster = engine_rosterFromMaster(readObjects(TABS.EMPLOYEE_MASTER), period);
  var plan = salaryApprovalPlan(readObjects(pt.tab), roster.all, period, population, pt.rateBased);
  plan.tab = pt.tab;
  return plan;
}
/**
 * HR approves the pending pay-structure rows effective for the period of one category (active employees only): the
 * SALARY_STRUCTURE row (HR_APPROVED_BY / HR_APPROVED_AT) or the PAYROLL_RATE_PROFILE row (VERSION_STATE APPROVED +
 * HR_APPROVED_BY / HR_APPROVED_AT). Rows added later through the employee dialog (new joiners, revisions) are approved the
 * same way; a revision effective from a later month is approved by running this for that month. Runner must be
 * HR_APPROVER_EMAIL; audited; idempotent. The employee's VALIDATION_STATE PENDING_HR_APPROVAL becomes HR_APPROVED.
 */
function approveSalaryStructure(period, population) {
  var plan = planSalaryStructureApproval(period, population);
  var user = approval_userEmail_();
  var approver = getControl('HR_APPROVER_EMAIL', '');
  if (!approval_email_(user)) return { ok: false, reason: 'USER_EMAIL_UNKNOWN' };
  if (!approval_email_(approver) || approval_email_(user) !== approval_email_(approver)) {
    audit('SALARY_APPROVE', period, population, { result: 'REFUSED', reason: 'USER_NOT_HR_APPROVER', user: user });
    return { ok: false, reason: 'USER_NOT_HR_APPROVER' };
  }
  var rateBased = plan.tab === TABS.PAYROLL_RATE_PROFILE;
  approval_requireStampColumns_(plan.tab, rateBased ? ['VERSION_STATE', 'HR_APPROVED_BY', 'HR_APPROVED_AT'] : ['HR_APPROVED_BY', 'HR_APPROVED_AT']);
  var now = nowIso_();
  updateRows(plan.tab, plan.toStamp.map(function (t) {
    var v = { HR_APPROVED_BY: user, HR_APPROVED_AT: now };
    if (rateBased) v.VERSION_STATE = 'APPROVED';
    else if (t.versionState.toUpperCase() === 'PENDING') v.VERSION_STATE = 'APPROVED';
    return { row: t.row, values: v };
  }));
  approval_signOffMaster_(plan.toStamp.map(function (t) { return t.empId; }), user, now);
  var res = { ok: true, reason: 'OK', period: period, population: population, stamped: plan.toStamp.length,
    alreadyApproved: plan.alreadyApproved, employeesWithoutStructure: plan.withoutRow };
  audit('SALARY_APPROVE', period, population, { result: 'APPROVED', user: user, stamped: res.stamped,
    alreadyApproved: res.alreadyApproved, withoutStructure: plan.withoutRow.length,
    empIds: plan.toStamp.map(function (t) { return t.empId; }) });
  return res;
}
/** EMPLOYEE_MASTER.VALIDATION_STATE PENDING_HR_APPROVAL -> HR_APPROVED (+ HR_SIGNOFF_BY / _AT when the columns exist). */
function approval_signOffMaster_(empIds, user, now) {
  if (!empIds.length || !getSheet(TABS.EMPLOYEE_MASTER)) return;
  var want = {};
  empIds.forEach(function (id) { want[id] = true; });
  var headers = getHeaders(resolveSheet_(TABS.EMPLOYEE_MASTER));
  if (headers.indexOf('VALIDATION_STATE') < 0) return;
  var ups = [];
  readObjects(TABS.EMPLOYEE_MASTER).forEach(function (r) {
    if (!want[engine_id_(r.EMP_ID)] || engine_id_(r.VALIDATION_STATE).toUpperCase() !== 'PENDING_HR_APPROVAL') return;
    var v = { VALIDATION_STATE: 'HR_APPROVED' };
    if (headers.indexOf('HR_SIGNOFF_BY') >= 0) v.HR_SIGNOFF_BY = user;
    if (headers.indexOf('HR_SIGNOFF_AT') >= 0) v.HR_SIGNOFF_AT = now;
    ups.push({ row: r._row, values: v });
  });
  updateRows(TABS.EMPLOYEE_MASTER, ups);
}
/** Read-only counts for the Accounts confirmation dialog. */
function planStatutoryApproval(period) {
  guardPeriod_(period);
  return statutoryApprovalPlan(readObjects(TABS.STATUTORY_CONFIG), period);
}
/**
 * Accounts approves the STATUTORY_CONFIG rows that apply to the period. Runner must be ACCOUNTS_APPROVER_EMAIL.
 * Stamps APPROVED_BY / APPROVED_AT on rows that are still blank; audited. No statutory value is used before this.
 */
function approveStatutoryConfig(period) {
  var plan = planStatutoryApproval(period);
  var user = approval_userEmail_();
  var approver = getControl('ACCOUNTS_APPROVER_EMAIL', '');
  if (!approval_email_(user)) return { ok: false, reason: 'USER_EMAIL_UNKNOWN' };
  if (!approval_email_(approver) || approval_email_(user) !== approval_email_(approver)) {
    audit('STATUTORY_APPROVE', period, '', { result: 'REFUSED', reason: 'USER_NOT_ACCOUNTS_APPROVER', user: user });
    return { ok: false, reason: 'USER_NOT_ACCOUNTS_APPROVER' };
  }
  approval_requireStampColumns_(TABS.STATUTORY_CONFIG, ['APPROVED_BY', 'APPROVED_AT']);
  var now = nowIso_();
  updateRows(TABS.STATUTORY_CONFIG, plan.toStamp.map(function (t) {
    return { row: t.row, values: { APPROVED_BY: user, APPROVED_AT: now } };
  }));
  var res = { ok: true, reason: 'OK', period: period, stamped: plan.toStamp.length, alreadyApproved: plan.alreadyApproved };
  audit('STATUTORY_APPROVE', period, '', { result: 'APPROVED', user: user, stamped: res.stamped,
    alreadyApproved: res.alreadyApproved, keys: plan.toStamp.map(function (t) { return t.key; }) });
  return res;
}
// ================================================================ category config sign-off (owner)
/** Pure. Rows of PAYROLL_CATEGORY_CONFIG that still need the owner's stamp, and configuration problems that refuse it. */
function categoryApprovalPlan(configRows) {
  var plan = { rows: 0, alreadyApproved: 0, toStamp: [], problems: [] };
  var seen = {};
  (configRows || []).forEach(function (r) {
    var e = categoryEntryFromRow(r);
    if (!e) return;
    plan.rows++;
    if (seen[e.code]) { plan.problems.push(e.code + ': duplicate CATEGORY_CODE'); return; }
    seen[e.code] = true;
    categoryEntryProblems(e).forEach(function (p) { plan.problems.push(p); });
    if (e.approvedBy) plan.alreadyApproved++; else plan.toStamp.push({ row: r._row, code: e.code });
  });
  return plan;
}
/** Read-only counts for the owner's confirmation dialog. */
function planCategoryApproval() {
  return categoryApprovalPlan(getSheet(TABS.PAYROLL_CATEGORY_CONFIG) ? readObjects(TABS.PAYROLL_CATEGORY_CONFIG) : []);
}
/**
 * The owner signs off PAYROLL_CATEGORY_CONFIG: stamps APPROVED_BY / APPROVED_AT on the rows still blank. Runner must be
 * OWNER_APPROVER_EMAIL. Refused while a row is misconfigured (unknown CALC_METHOD / SITE / RATE_SOURCE, PAYSLIP=Y without a
 * template key). Until a category row is approved its population is BLOCKED in readiness (CATEGORY_CONFIG).
 */
function approveCategoryConfig() {
  var plan = planCategoryApproval();
  var user = approval_userEmail_();
  var owner = getOwnerApproverEmail();
  if (!approval_email_(user)) return { ok: false, reason: 'USER_EMAIL_UNKNOWN' };
  if (!approval_email_(owner) || approval_email_(user) !== approval_email_(owner)) {
    audit('CATEGORY_APPROVE', '', '', { result: 'REFUSED', reason: 'USER_NOT_OWNER', user: user });
    return { ok: false, reason: 'USER_NOT_OWNER' };
  }
  if (plan.problems.length) {
    audit('CATEGORY_APPROVE', '', '', { result: 'REFUSED', reason: 'CONFIG_PROBLEMS', problems: plan.problems });
    return { ok: false, reason: 'CONFIG_PROBLEMS', problems: plan.problems };
  }
  approval_requireStampColumns_(TABS.PAYROLL_CATEGORY_CONFIG, ['APPROVED_BY', 'APPROVED_AT']);
  var now = nowIso_();
  updateRows(TABS.PAYROLL_CATEGORY_CONFIG, plan.toStamp.map(function (t) {
    return { row: t.row, values: { APPROVED_BY: user, APPROVED_AT: now } };
  }));
  categoryConfigReset_();
  var res = { ok: true, reason: 'OK', stamped: plan.toStamp.length, alreadyApproved: plan.alreadyApproved };
  audit('CATEGORY_APPROVE', '', '', { result: 'APPROVED', user: user, stamped: res.stamped,
    categories: plan.toStamp.map(function (t) { return t.code; }) });
  return res;
}
// ===== 41_Lock.gs =====
/**
 * 41_Lock.gs - period x population lock (DESIGN section 7). Copies the draft rows into append-only PAYROLL_LOCKED.
 * Pure: lockIdFor, buildLockRows, lockDecision. Sheet-touching: lockPeriod.
 */
// ---------------------------------------------------------------- pure
function lockIdFor(period, population, date) {
  return 'LOCK-' + period + '-' + population + '-' + Utilities.formatDate(date || new Date(), HROS_TZ, 'yyyyMMddHHmm');
}
/**
 * Draft rows of period x population -> PAYROLL_LOCKED objects (LOCK_ID first, then OUTPUT_COLUMNS). Held employees
 * (FLAGS contains HOLD) are never locked here; a later supplementary run may lock them under a second LOCK_ID.
 */
function buildLockRows(draftRows, lockId, period, population) {
  return (draftRows || []).filter(function (r) {
    return normalizePeriod(r.PERIOD) === period && String(r.POPULATION).trim() === population && !engine_isHeldRow_(r);
  }).map(function (r) {
    var o = { LOCK_ID: lockId };
    OUTPUT_COLUMNS.forEach(function (c) { o[c] = r[c] === undefined || r[c] === null ? '' : r[c]; });
    return o;
  });
}
/**
 * lockDecision({status, userEmail, accountsEmail, ownerEmail, storedHash, currentHash, draftSheetHash, draftRowCount
 * (payable = non-held rows), alreadyLockedEmpIds}) -> {ok, newStatus, reason}. A hash mismatch gives newStatus DRAFT
 * (caller resets + audits). Only an EMP_ID that is already in PAYROLL_LOCKED for the period x population refuses the
 * lock (a second LOCK_ID with different EMP_IDs is allowed); held employees never refuse it.
 */
function lockDecision(a) {
  var status = String(a.status == null ? '' : a.status).trim().toUpperCase();
  var user = approval_email_(a.userEmail);
  if (!user) return { ok: false, newStatus: status, reason: 'USER_EMAIL_UNKNOWN' };
  if (status !== PERIOD_STATUS.ACCOUNTS_APPROVED) return { ok: false, newStatus: status, reason: 'STATUS_NOT_ACCOUNTS_APPROVED' };
  if (user !== approval_email_(a.accountsEmail) && user !== approval_email_(a.ownerEmail)) {
    return { ok: false, newStatus: status, reason: 'USER_NOT_ACCOUNTS_APPROVER_OR_OWNER' };
  }
  if ((a.alreadyLockedEmpIds || []).length > 0) return { ok: false, newStatus: status, reason: 'EMP_ALREADY_LOCKED' };
  var stored = String(a.storedHash == null ? '' : a.storedHash).trim();
  if (!stored) return { ok: false, newStatus: status, reason: 'NO_DRAFT_HASH' };
  if (String(a.currentHash) !== stored || String(a.draftSheetHash) !== stored) {
    return { ok: false, newStatus: PERIOD_STATUS.DRAFT, reason: 'INPUTS_OR_DRAFT_CHANGED' };
  }
  if (!(a.draftRowCount > 0)) return { ok: false, newStatus: status, reason: 'NO_PAYABLE_ROWS' };
  return { ok: true, newStatus: PERIOD_STATUS.LOCKED, reason: 'OK' };
}
// ---------------------------------------------------------------- sheet-touching
function lockPeriod(period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  var user = approval_userEmail_();
  var pc = approval_pcRow_(period, population);
  var status = String(pc.STATUS || '').trim().toUpperCase();
  var re = approval_recomputeHash_(period, population);
  // supplementary (top-up) rows share PAYROLL_DRAFT but are locked by supplementaryLock, never by this function
  var draftRows = readObjects(TABS.PAYROLL_DRAFT).filter(function (r) {
    return normalizePeriod(r.PERIOD) === period && String(r.POPULATION).trim() === population && engine_runType_(r.RUN_ID) === 'NORMAL';
  });
  var payable = engine_payableRows_(draftRows);
  var heldRows = draftRows.filter(engine_isHeldRow_);
  var lockedSheet = getSheet(TABS.PAYROLL_LOCKED);
  var lockedIds = {};
  (lockedSheet ? readObjects(lockedSheet) : []).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) === period && String(r.POPULATION).trim() === population) lockedIds[String(r.EMP_ID).trim()] = true;
  });
  var overlap = payable.map(function (r) { return String(r.EMP_ID).trim(); }).filter(function (id) { return lockedIds[id]; });
  var d = lockDecision({ status: status, userEmail: user, accountsEmail: getControl('ACCOUNTS_APPROVER_EMAIL', ''),
    ownerEmail: approval_ownerEmail_(), storedHash: pc.DRAFT_HASH, currentHash: re.hash,
    draftSheetHash: hashRows(payable, OUTPUT_COLUMNS, engine_sha256Hex_), draftRowCount: payable.length,
    alreadyLockedEmpIds: overlap });
  if (!d.ok) {
    if (d.reason === 'INPUTS_OR_DRAFT_CHANGED') {
      approval_writePc_(pc, approval_resetValues_());
      audit('STATUS_RESET', period, population, { from: status, to: PERIOD_STATUS.DRAFT, reason: d.reason, user: user });
    }
    audit('LOCK', period, population, { result: 'REFUSED', reason: d.reason, user: user, status: d.newStatus,
      alreadyLocked: overlap });
    return { ok: false, status: d.newStatus, reason: d.reason, alreadyLocked: overlap };
  }
  var lockId = lockIdFor(period, population, new Date());
  var sheet = ensureSheet(TABS.PAYROLL_LOCKED);
  ensureHeaders(sheet, ['LOCK_ID'].concat(OUTPUT_COLUMNS));
  var rows = buildLockRows(draftRows, lockId, period, population);
  appendObjects(sheet, rows);
  if (!isSheetProtected(sheet)) protectSheet(sheet, 'HR OS PAYROLL_LOCKED (append-only, owner edit)');
  approval_writePc_(pc, { STATUS: PERIOD_STATUS.LOCKED, LOCKED_AT: nowIso_(), LOCK_ID: lockId });
  var held = heldRows.map(function (r) { return { EMP_ID: String(r.EMP_ID).trim(), flags: String(r.FLAGS || '') }; });
  audit('LOCK', period, population, { result: 'LOCKED', lockId: lockId, rows: rows.length, user: user, hash: re.hash,
    heldNotLocked: held.map(function (h) { return h.EMP_ID; }) });
  // advance ledger: decrement OUTSTANDING_BALANCE_INR for the employees just locked (22_Advance.gs); never allowed
  // to fail or slow the lock (advanceApplyLockRecoveries_ wraps its own body too; this is an extra guard)
  try { advanceApplyLockRecoveries_(period, population, rows.map(function (r) { return r.EMP_ID; })); } catch (eAdv) { /* ignore */ }
  // alert HR (61_Notify.gs); never allowed to fail the lock
  try { stageNotifySafe_('LOCKED', { period: period, population: population, rows: rows, held: held }); } catch (eNotify) { /* ignore */ }
  return { ok: true, status: PERIOD_STATUS.LOCKED, reason: 'OK', lockId: lockId, rows: rows.length, held: held };
}
// ===== 42_Supplementary.gs =====
/**
 * 42_Supplementary.gs - supplementary (top-up) run for employees that were HELD in a locked run.
 *
 * After a period x population is LOCKED, employees that were held (FLAGS HOLD in the locked run's draft) and are not in
 * PAYROLL_LOCKED can still be fixed (register, attendance approval, feeds, salary approval, ...). "Run top-up for released
 * employees" recalculates the population, takes ONLY those held EMP_IDs that no longer have any HOLD issue, writes their rows
 * to PAYROLL_DRAFT with RUN_ID SUPP-<period>-<population>-<timestamp> (RUN type SUPPLEMENTARY) and records the set in
 * PAYROLL_SUPPLEMENTARY (SUPP_ID, EMP_IDS, HASH, STATUS, HR_*, ACCOUNTS_*, LOCK_ID). HR then Accounts approve that set (its
 * own hash: any change of the inputs resets it to DRAFT), then Accounts / owner lock it under a NEW LOCK_ID into
 * PAYROLL_LOCKED. An EMP_ID already locked for the period x population is never locked again. Payslips and emails work per
 * LOCK_ID (generatePayslips(period, population, lockId)).
 */
var SUPP_OPEN_STATUSES = ['DRAFT', 'HR_APPROVED', 'ACCOUNTS_APPROVED'];
// ---------------------------------------------------------------- pure
function supp_id_(v) { return String(v == null ? '' : v).trim(); }
function suppIdFor(period, population, date) {
  return ENGINE_SUPP_PREFIX + period + '-' + population + '-' + Utilities.formatDate(date || new Date(), HROS_TZ, 'yyyyMMddHHmmss');
}
/** LOCK_ID of a supplementary lock: the normal pattern plus -SUPP (-SUPP2 ... when the id is taken). */
function suppLockIdFor(period, population, date, takenIds) {
  var base = lockIdFor(period, population, date) + '-SUPP', id = base, n = 1;
  var taken = {};
  (takenIds || []).forEach(function (t) { taken[supp_id_(t)] = true; });
  while (taken[id]) { n++; id = base + n; }
  return id;
}
/**
 * Employees that were held in the locked run and are not locked yet: draftRows = PAYROLL_DRAFT rows, lockedRows =
 * PAYROLL_LOCKED rows (any period / population; filtered here). Supplementary draft rows are ignored.
 */
function suppCandidates(draftRows, lockedRows, period, population) {
  var locked = {};
  (lockedRows || []).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) === period && supp_id_(r.POPULATION) === population) locked[supp_id_(r.EMP_ID)] = true;
  });
  var out = [], seen = {};
  (draftRows || []).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) !== period || supp_id_(r.POPULATION) !== population) return;
    if (engine_runType_(r.RUN_ID) !== 'NORMAL' || !engine_isHeldRow_(r)) return;
    var id = supp_id_(r.EMP_ID);
    if (!id || locked[id] || seen[id]) return;
    seen[id] = true; out.push(id);
  });
  return out.sort();
}
/**
 * Splits the candidates by the fresh calculation: released = still on the roster, no HOLD and no blocker (a numeric
 * NET_PAY); stillHeld = with their HOLD codes. results = engine_calcPopulation(...).results.
 */
function suppPartition(candidates, results) {
  var by = {};
  (results || []).forEach(function (res) { by[supp_id_((res.row || {}).EMP_ID)] = res; });
  var released = [], stillHeld = [];
  (candidates || []).forEach(function (id) {
    var res = by[id];
    if (!res) { stillHeld.push({ empId: id, codes: ['NOT_ON_ROSTER'] }); return; }
    var codes = (res.exceptions || []).filter(function (e) { return e.severity === 'HOLD' || e.severity === 'BLOCKER'; })
      .map(function (e) { return e.code; });
    var net = res.row ? res.row.NET_PAY : null;
    if (res.held || codes.length || typeof net !== 'number') stillHeld.push({ empId: id, codes: codes.length ? codes : ['NO_NET_PAY'] });
    else released.push(id);
  });
  return { released: released, stillHeld: stillHeld };
}
/** The payable rows of a calculation for the given EMP_IDs (the rows the supplementary hash and lock are made of). */
function suppRowsFor(calcRows, empIds) {
  var want = {};
  (empIds || []).forEach(function (id) { want[supp_id_(id)] = true; });
  return engine_payableRows_(calcRows).filter(function (r) { return want[supp_id_(r.EMP_ID)]; });
}
function suppEmpList_(text) {
  return String(text == null ? '' : text).split(',').map(supp_id_).filter(function (x) { return x; });
}
// ---------------------------------------------------------------- sheet-touching
function supp_requireSheet_() {
  var sheet = getSheet(TABS.PAYROLL_SUPPLEMENTARY);
  if (!sheet) throw new Error('Tab PAYROLL_SUPPLEMENTARY is missing (run HR OS > Setup > Run setup)');
  var headers = getHeaders(sheet);
  var missing = HROS_SUPPLEMENTARY_HEADERS.filter(function (h) { return headers.indexOf(h) < 0; });
  if (missing.length) throw new Error('PAYROLL_SUPPLEMENTARY lacks column(s) ' + missing.join(', ') + ' (run HR OS > Setup)');
  return sheet;
}
/** The non-locked, non-superseded supplementary set of a period x population (the latest one), or null. */
function supp_openSet_(period, population) {
  var rows = readObjects(TABS.PAYROLL_SUPPLEMENTARY).filter(function (r) {
    return normalizePeriod(r.PERIOD) === period && supp_id_(r.POPULATION) === population &&
      SUPP_OPEN_STATUSES.indexOf(supp_id_(r.STATUS).toUpperCase()) >= 0;
  });
  return rows.length ? rows[rows.length - 1] : null;
}
function supp_draftRowsOf_(suppId) {
  return readObjects(TABS.PAYROLL_DRAFT).filter(function (r) { return supp_id_(r.RUN_ID) === suppId; });
}
function supp_resetValues_() {
  return { STATUS: 'DRAFT', HR_APPROVED_BY: '', HR_APPROVED_AT: '', ACCOUNTS_APPROVED_BY: '', ACCOUNTS_APPROVED_AT: '' };
}
/**
 * Menu "Payroll > Run top-up for released employees": recalculates a LOCKED period x population and writes the released
 * held employees as a SUPPLEMENTARY draft set (status DRAFT, needs HR then Accounts approval and its own lock). A set
 * that is still open (not locked) is superseded by the new one (approvals cleared).
 */
function supplementaryRun(period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  supp_requireSheet_();
  var pc = approval_pcRow_(period, population);
  if (supp_id_(pc.STATUS).toUpperCase() !== PERIOD_STATUS.LOCKED) {
    throw new Error(period + ' x ' + population + ' is ' + (supp_id_(pc.STATUS) || 'not set') + ', not LOCKED - use the normal draft, a top-up is only for a locked run');
  }
  var user = approval_userEmail_();
  var draftRows = readObjects(TABS.PAYROLL_DRAFT);
  var lockedRows = getSheet(TABS.PAYROLL_LOCKED) ? readObjects(TABS.PAYROLL_LOCKED) : [];
  var cands = suppCandidates(draftRows, lockedRows, period, population);
  if (!cands.length) return { ok: false, reason: 'NO_HELD_EMPLOYEES', message: 'No employee was held in the locked run, or all of them are already locked' };
  var src = engine_readSources_(period);
  var now = new Date();
  var suppId = suppIdFor(period, population, now), n = 1;
  var usedIds = {};
  readObjects(TABS.PAYROLL_SUPPLEMENTARY).forEach(function (r) { usedIds[supp_id_(r.SUPP_ID)] = true; });
  var baseId = suppId;
  while (usedIds[suppId]) { n++; suppId = baseId + '-' + n; }
  var calc = engine_calcPopulation(src, population, suppId, nowIso_());
  var part = suppPartition(cands, calc.results);
  if (!part.released.length) {
    audit('SUPP_DRAFT', period, population, { result: 'NOTHING_RELEASED', by: user, stillHeld: part.stillHeld });
    return { ok: false, reason: 'NO_RELEASED_EMPLOYEES', stillHeld: part.stillHeld };
  }
  var rows = suppRowsFor(calc.rows, part.released);
  var hash = hashRows(rows, OUTPUT_COLUMNS, engine_sha256Hex_);
  var superseded = [];
  var old = supp_openSet_(period, population);
  if (old) {
    updateRows(TABS.PAYROLL_SUPPLEMENTARY, [{ row: old._row, values: { STATUS: 'SUPERSEDED' } }]);
    superseded.push(supp_id_(old.SUPP_ID));
  }
  var draft = ensureSheet(TABS.PAYROLL_DRAFT);
  ensureHeaders(draft, OUTPUT_COLUMNS);
  appendObjects(draft, rows.map(function (r) {
    var o = {};
    OUTPUT_COLUMNS.forEach(function (c) { o[c] = r[c] === undefined || r[c] === null ? '' : r[c]; });
    return o;
  }));
  appendObjects(TABS.PAYROLL_SUPPLEMENTARY, [{ PERIOD: period, POPULATION: population, SUPP_ID: suppId, EMP_IDS: part.released.join(','),
    HASH: hash, STATUS: 'DRAFT', CREATED_BY: user, CREATED_AT: nowIso_() }], { textHeaders: ['SUPP_ID', 'EMP_IDS', 'HASH', 'LOCK_ID'] });
  audit('SUPP_DRAFT', period, population, { result: 'DRAFT', suppId: suppId, by: user, empIds: part.released, stillHeld: part.stillHeld,
    superseded: superseded, hash: hash });
  return { ok: true, suppId: suppId, empIds: part.released, stillHeld: part.stillHeld, rows: rows.length, hash: hash,
    superseded: superseded, totalNet: engine_sum_(rows, 'NET_PAY') };
}
/** Recomputes (no writes) the payable rows of the set's EMP_IDs from fresh sources and their hash. */
function supp_recompute_(period, population, empIds) {
  var src = engine_readSources_(period);
  var calc = engine_calcPopulation(src, population, '', nowIso_());
  var rows = suppRowsFor(calc.rows, empIds);
  return { hash: hashRows(rows, OUTPUT_COLUMNS, engine_sha256Hex_), rows: rows, held: calc.held };
}
function supp_alreadyLocked_(period, population, empIds) {
  if (!getSheet(TABS.PAYROLL_LOCKED)) return [];
  var locked = {};
  readObjects(TABS.PAYROLL_LOCKED).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) === period && supp_id_(r.POPULATION) === population) locked[supp_id_(r.EMP_ID)] = true;
  });
  return empIds.filter(function (id) { return locked[id]; });
}
function supp_approve_(action, period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  supp_requireSheet_();
  var isHr = action === 'HR';
  var auditName = isHr ? 'SUPP_HR_APPROVE' : 'SUPP_ACCOUNTS_APPROVE';
  var supp = supp_openSet_(period, population);
  if (!supp) return { ok: false, reason: 'NO_OPEN_SUPPLEMENTARY', message: 'Run the top-up first' };
  var user = approval_userEmail_();
  var status = supp_id_(supp.STATUS).toUpperCase();
  var ids = suppEmpList_(supp.EMP_IDS);
  var locked = supp_alreadyLocked_(period, population, ids);
  if (locked.length) {
    audit(auditName, period, population, { result: 'REFUSED', reason: 'EMP_ALREADY_LOCKED', empIds: locked, suppId: supp.SUPP_ID });
    return { ok: false, status: status, reason: 'EMP_ALREADY_LOCKED', alreadyLocked: locked };
  }
  var re = supp_recompute_(period, population, ids);
  var d = approvalDecision({ action: action, status: status, userEmail: user,
    approverEmail: getControl(isHr ? 'HR_APPROVER_EMAIL' : 'ACCOUNTS_APPROVER_EMAIL', ''), readinessRows: [],
    storedHash: supp.HASH, currentHash: re.hash });
  if (d.ok) {
    var vals = { STATUS: d.newStatus };
    vals[isHr ? 'HR_APPROVED_BY' : 'ACCOUNTS_APPROVED_BY'] = user;
    vals[isHr ? 'HR_APPROVED_AT' : 'ACCOUNTS_APPROVED_AT'] = nowIso_();
    updateRows(TABS.PAYROLL_SUPPLEMENTARY, [{ row: supp._row, values: vals }]);
    audit(auditName, period, population, { result: 'APPROVED', user: user, suppId: supp.SUPP_ID, status: d.newStatus, hash: re.hash });
    return { ok: true, status: d.newStatus, suppId: supp_id_(supp.SUPP_ID), reason: 'OK' };
  }
  if (d.reason === 'INPUTS_OR_DRAFT_CHANGED') {
    if (status !== 'DRAFT') {
      updateRows(TABS.PAYROLL_SUPPLEMENTARY, [{ row: supp._row, values: supp_resetValues_() }]);
      audit('SUPP_STATUS_RESET', period, population, { from: status, to: 'DRAFT', reason: d.reason, user: user, suppId: supp.SUPP_ID });
    }
    audit(auditName, period, population, { result: 'REFUSED', reason: d.reason, user: user, note: 'run the top-up again' });
    return { ok: false, status: 'DRAFT', reason: d.reason, message: 'Inputs changed since the top-up was calculated: run it again' };
  }
  audit(auditName, period, population, { result: 'REFUSED', reason: d.reason, user: user, status: status });
  return { ok: false, status: status, reason: d.reason };
}
function supplementaryHrApprove(period, population) { return supp_approve_('HR', period, population); }
function supplementaryAccountsApprove(period, population) { return supp_approve_('ACCOUNTS', period, population); }
/**
 * Locks the ACCOUNTS_APPROVED supplementary set under a new LOCK_ID (Accounts approver or owner). The rows go to
 * PAYROLL_LOCKED; an EMP_ID that is already locked for the period x population refuses the lock (EMP_ALREADY_LOCKED).
 */
function supplementaryLock(period, population) {
  guardPeriod_(period);
  if (!isKnownPopulation(population)) throw new Error('Unknown population "' + population + '"');
  supp_requireSheet_();
  var supp = supp_openSet_(period, population);
  if (!supp) return { ok: false, reason: 'NO_OPEN_SUPPLEMENTARY', message: 'Run the top-up first' };
  var user = approval_userEmail_();
  var status = supp_id_(supp.STATUS).toUpperCase();
  var ids = suppEmpList_(supp.EMP_IDS);
  var overlap = supp_alreadyLocked_(period, population, ids);
  var re = supp_recompute_(period, population, ids);
  var sheetRows = supp_draftRowsOf_(supp_id_(supp.SUPP_ID));
  var payable = engine_payableRows_(sheetRows);
  var d = lockDecision({ status: status, userEmail: user, accountsEmail: getControl('ACCOUNTS_APPROVER_EMAIL', ''),
    ownerEmail: approval_ownerEmail_(), storedHash: supp.HASH, currentHash: re.hash,
    draftSheetHash: hashRows(payable, OUTPUT_COLUMNS, engine_sha256Hex_), draftRowCount: payable.length, alreadyLockedEmpIds: overlap });
  if (!d.ok) {
    if (d.reason === 'INPUTS_OR_DRAFT_CHANGED') {
      updateRows(TABS.PAYROLL_SUPPLEMENTARY, [{ row: supp._row, values: supp_resetValues_() }]);
      audit('SUPP_STATUS_RESET', period, population, { from: status, to: 'DRAFT', reason: d.reason, user: user, suppId: supp.SUPP_ID });
    }
    audit('SUPP_LOCK', period, population, { result: 'REFUSED', reason: d.reason, user: user, suppId: supp.SUPP_ID, alreadyLocked: overlap });
    return { ok: false, status: d.newStatus, reason: d.reason, alreadyLocked: overlap };
  }
  var sheet = ensureSheet(TABS.PAYROLL_LOCKED);
  ensureHeaders(sheet, ['LOCK_ID'].concat(OUTPUT_COLUMNS));
  var taken = readObjects(sheet).map(function (r) { return r.LOCK_ID; });
  readObjects(TABS.PAYROLL_PERIOD_CATEGORY).forEach(function (r) { taken.push(r.LOCK_ID); });
  var lockId = suppLockIdFor(period, population, new Date(), taken);
  var rows = buildLockRows(payable, lockId, period, population);
  appendObjects(sheet, rows);
  if (!isSheetProtected(sheet)) protectSheet(sheet, 'HR OS PAYROLL_LOCKED (append-only, owner edit)');
  updateRows(TABS.PAYROLL_SUPPLEMENTARY, [{ row: supp._row, values: { STATUS: 'LOCKED', LOCK_ID: lockId, LOCKED_AT: nowIso_() } }],
    { textHeaders: ['LOCK_ID'] });
  audit('SUPP_LOCK', period, population, { result: 'LOCKED', lockId: lockId, suppId: supp.SUPP_ID, rows: rows.length, user: user, hash: re.hash });
  return { ok: true, status: 'LOCKED', lockId: lockId, suppId: supp_id_(supp.SUPP_ID), rows: rows.length, empIds: ids,
    note: 'Generate payslips for this LOCK_ID: HR OS > Payslips > Generate payslips (enter the LOCK_ID)' };
}
// ===== 50_Payslips.gs =====
/**
 * 50_Payslips.gs - Stage 8: payslip PDFs from PAYROLL_LOCKED (STAFF, PERMANENT_WORKER, and CONSULTANT / PUNE_STAFF once configured with PAYSLIP=Y).
 * Template placeholder syntax (read from the template Docs): {{TOKEN}}, e.g. {{PAYROLL_PERIOD}}.
 * Pure parts (token maps, formatting, replacements, templateTokenCheck) never touch Drive/Sheets.
 * PDFs are created in the owner-only payslip folder; sharing is never changed here.
 * Identity tokens (UAN, ESI_NO, PAN, bank) come from the hidden EMPLOYEE_STATUTORY_IDS tab at generation time only.
 */
var PAYSLIP_BATCH_SIZE = 25;
var PAYSLIP_JOB_PROP = 'PAYSLIP_JOB';
/** Built-in default; the payslip populations are the ACTIVE categories with PAYSLIP = Y (payslipPopulations()). */
var PAYSLIP_POPULATIONS = ['STAFF', 'PERMANENT_WORKER'];
var PAYSLIP_CONTINUE_FN = 'continuePayslips_';
// ---------------------------------------------------------------- pure formatting
/** 1234567.5 -> '12,34,567.50' (Indian grouping, always 2 decimals, half away from zero). Blank -> '0.00'. Non-numeric throws. */
function payslipMoney(v) {
  if (v === '' || v == null) return '0.00';
  var n = Number(v);
  if (typeof v === 'boolean' || !isFinite(n)) throw new Error('Non-numeric money value "' + v + '"');
  var cents = Math.floor(Math.abs(n) * 100 + 0.5 + 1e-9);
  var s = String(Math.floor(cents / 100)), p = cents % 100;
  if (s.length > 3) {
    var last3 = s.slice(-3), rest = s.slice(0, -3);
    s = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
  }
  return (n < 0 && cents !== 0 ? '-' : '') + s + '.' + pad2_(p);
}
/** Earning / deduction LINE: payslipMoney, but BLANK when the value is zero (or blank). Totals use payslipMoney (always shown). */
function payslipMoneyLine(v) {
  var t = payslipMoney(v);
  return t === '0.00' ? '' : t;
}
/** Days / hours: always 1 decimal ('31.0', '0.5', '-12.0'). Blank -> '0.0'. */
function payslipDays(v) {
  if (v === '' || v == null) return '0.0';
  var n = Number(v);
  if (typeof v === 'boolean' || !isFinite(n)) throw new Error('Non-numeric days value "' + v + '"');
  var r = Math.round(Math.abs(n) * 10) / 10;
  return (n < 0 && r !== 0 ? '-' : '') + r.toFixed(1);
}
/**
 * DOJ -> 'DD-MMM-YYYY' (05-Jun-2005). Date and ISO exact; numeric text is read DAY-FIRST (dd/mm/yyyy); d-Mon-yy and
 * d-Mon-yyyy accepted. Unparseable -> '' (never garbage).
 */
function payslipDoj(v) {
  var iso = parseDojDayFirst_(v);
  if (!iso) return '';
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  var mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1];
  return m[3] + '-' + mon + '-' + m[1];
}
/** '2026-09' -> 'September 2026'. */
function payslipPeriodLabel(period) {
  return monthName(period) + ' ' + parsePeriod(period).year;
}
// ---------------------------------------------------------------- token maps
/** Always-shown money (totals, gross, net). */
function pslM_(col) { return function (row) { return payslipMoney(row[col]); }; }
/** Earning / deduction line: blank when zero. */
function pslL_(col) { return function (row) { return payslipMoneyLine(row[col]); }; }
/** Sum of several locked-row columns as a line (blank when zero). */
function pslSumL_(cols) {
  return function (row) {
    var t = 0;
    cols.forEach(function (c) { var n = Number(row[c] === '' || row[c] == null ? 0 : row[c]); if (!isFinite(n)) throw new Error('Non-numeric money value in ' + c); t += n; });
    return payslipMoneyLine(t);
  };
}
function pslD_(col) { return function (row) { return payslipDays(row[col]); }; }
function pslBlank_() { return ''; }
function pslEmp_(empCol, rowCol) {
  return function (row, emp) {
    var v = emp && emp[empCol] != null && emp[empCol] !== '' ? emp[empCol] : (rowCol ? row[rowCol] : '');
    if (Object.prototype.toString.call(v) === '[object Date]') v = toIsoDate(v);
    return v == null ? '' : String(v);
  };
}
/**
 * Leave balances (EL_AVAILABLE / CL_AVAILABLE / SL_AVAILABLE): read at generation time, read-only, from the yearly balance
 * tabs of the leave spreadsheet (21_Leave.gs leave_readBalances_). Blank when the balance cannot be identified confidently.
 */
var PAYSLIP_BALANCE_TOKENS = { EL_AVAILABLE: 'EL', CL_AVAILABLE: 'CL', SL_AVAILABLE: 'SL' };
function pslBal_(type) {
  return function (row, emp, sal, ident, bal) {
    var v = bal ? bal[type] : undefined;
    return v === undefined || v === null || v === '' || !isFinite(Number(v)) ? '' : payslipDays(v);
  };
}
/**
 * Sensitive identity tokens (UAN, ESI number, PAN, bank name / account / IFSC) are printed on the payslip but are only
 * ever read at generation time from the hidden EMPLOYEE_STATUTORY_IDS tab (see payslipReadIdentity_).
 * They are never written to any tab, audit entry or log. token -> field of the identity record.
 */
var PAYSLIP_IDENTITY_TOKENS = { UAN: 'UAN', ESI_NO: 'ESI_NO', PAN: 'PAN', BANK_NAME: 'BANK_NAME', BANK_ACCOUNT: 'BANK_ACCOUNT',
  ACCOUNT_NO: 'BANK_ACCOUNT', IFSC: 'IFSC' };
function pslIdent_(field) { return function (row, emp, sal, ident) { return ident && ident[field] ? String(ident[field]) : ''; }; }
/**
 * *_RATE tokens show the employee's fixed monthly structure effective for the period (SALARY_STRUCTURE, picked with
 * engine_pickSalary). Token functions receive (lockedRow, empMasterRow, salaryRow, identity, leaveBalance). A missing salary row makes
 * buildReplacements throw, so that employee's payslip FAILS instead of printing blank/zero rates.
 */
var PAYSLIP_RATE_COLUMNS = {
  BASIC_RATE: 'BASIC_PM_INR', HRA_RATE: 'HRA_PM_INR', CONVEYANCE_RATE: 'CONVEYANCE_PM_INR',
  EDUCATION_RATE: 'EDUCATION_PM_INR', WASHING_RATE: 'WASHING_PM_INR', MEDICAL_RATE: 'MEDICAL_PM_INR',
  PRO_DEV_RATE: 'PRO_DEV_PM_INR', COMMUNICATION_RATE: 'COMMUNICATION_PM_INR', UNIFORM_RATE: 'UNIFORM_PM_INR',
  HEAT_ALLOWANCE_RATE: 'HEAT_MASTER_INR', VDA_RATE: 'VDA_MASTER_INR', PRODUCTION_ALLOWANCE_RATE: 'PRODUCTION_MASTER_INR'
};
function pslRate_(col) {
  return function (row, emp, sal) {
    if (!sal) throw new Error('No SALARY_STRUCTURE row effective for ' + row.PERIOD + ' (' + col + ')');
    return payslipMoneyLine(sal[col]);
  };
}
/** Locked-row columns folded into the OTHER_ALLOWANCE token (earnings with no template line of their own). */
var PAYSLIP_OTHER_ALLOWANCE_COLS = ['OTHER_ALLOWANCE', 'PRODUCTION_INCENTIVE', 'OT_EXTRA_WORK'];
function pslCommonMap_() {
  var m = {
    PAYROLL_PERIOD: function (row) { return payslipPeriodLabel(row.PERIOD); },
    EMP_NAME: pslEmp_('EMPLOYEE_NAME', 'EMPLOYEE_NAME'),
    EMP_ID: function (row, emp) { return String((emp && emp.EMP_ID) || row.EMP_ID || ''); },
    DEPARTMENT: pslEmp_('DEPARTMENT', 'DEPARTMENT'),
    DESIGNATION: pslEmp_('DESIGNATION', 'DESIGNATION'),
    DOJ: function (row, emp) { return payslipDoj(emp && emp.DOJ_AS_SOURCE); },
    PRESENT_DAYS: pslD_('PRESENT_DAYS'), EL_DAYS: pslD_('EL'), CL_DAYS: pslD_('CL'), SL_DAYS: pslD_('SL'),
    PH_DAYS: pslD_('PH_DAYS'), DAYS_PAYABLE: pslD_('WORKED_PAYABLE_DAYS'),
    BASIC_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.BASIC_RATE), HRA_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.HRA_RATE),
    CONVEYANCE_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.CONVEYANCE_RATE),
    EDUCATION_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.EDUCATION_RATE), WASHING_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.WASHING_RATE),
    BASIC: pslL_('BASIC'), HRA: pslL_('HRA'), CONVEYANCE: pslL_('CONVEYANCE'), EDUCATION: pslL_('EDUCATION'),
    WASHING: pslL_('WASHING'), ARREARS: pslL_('ARREARS'),
    OT_HOURS: pslD_('OT_HOURS'), OT_AMOUNT: pslL_('OT_AMOUNT'),
    DISPATCH_INCENTIVE: pslL_('DISPATCH_INCENTIVE'),
    // earnings that have no line of their own on the slip are folded in so the printed lines add up to the gross (item below)
    OTHER_ALLOWANCE: pslSumL_(PAYSLIP_OTHER_ALLOWANCE_COLS),
    GROSS_EARNINGS: pslM_('TOTAL_EARNINGS'),
    PF_EMPLOYEE: pslL_('PF_EMPLOYEE'), ESI_EMPLOYEE: pslL_('ESI_EMPLOYEE'), PROF_TAX: pslL_('PT'),
    MLWF: pslL_('MLWF'), SALARY_ADVANCE: pslL_('ADVANCE'), SOCIETY: pslL_('SOCIETY'), CANTEEN: pslL_('CANTEEN'),
    OTHER_DEDUCTION: pslL_('OTHER_DEDUCTION'), TOTAL_DEDUCTIONS: pslM_('TOTAL_DEDUCTIONS'),
    NET_PAY: pslM_('NET_PAY'),
    TEST_MARK: pslBlank_, // real slips: blank; the owner test payslip overrides it (payslipTestSend)
    NET_PAY_WORDS: function (row) { return amountToIndianWords(Number(row.NET_PAY || 0)); }
  };
  Object.keys(PAYSLIP_BALANCE_TOKENS).forEach(function (t) { m[t] = pslBal_(PAYSLIP_BALANCE_TOKENS[t]); });
  Object.keys(PAYSLIP_IDENTITY_TOKENS).forEach(function (t) { m[t] = pslIdent_(PAYSLIP_IDENTITY_TOKENS[t]); });
  return m;
}
function pslExtend_(base, extra) { Object.keys(extra).forEach(function (k) { base[k] = extra[k]; }); return base; }
var PAYSLIP_TOKEN_MAP_STAFF = pslExtend_(pslCommonMap_(), {
  WEEKLY_OFF_DAYS: pslD_('WO_DAYS'),
  MEDICAL_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.MEDICAL_RATE), PRO_DEV_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.PRO_DEV_RATE),
  COMMUNICATION_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.COMMUNICATION_RATE),
  UNIFORM_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.UNIFORM_RATE),
  MEDICAL: pslL_('MEDICAL'), PRO_DEV: pslL_('PRO_DEV'), COMMUNICATION: pslL_('COMMUNICATION'),
  UNIFORM: pslL_('UNIFORM'), TDS: pslL_('TDS'),
  // the STAFF template has no LEAVE_ENCASHMENT line: it is printed inside OTHER_ALLOWANCE
  OTHER_ALLOWANCE: pslSumL_(PAYSLIP_OTHER_ALLOWANCE_COLS.concat(['LEAVE_ENCASHMENT']))
});
var PAYSLIP_TOKEN_MAP_WORKER = pslExtend_(pslCommonMap_(), {
  WORKING_DAYS: pslD_('WORKING_DAYS'),
  HEAT_ALLOWANCE_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.HEAT_ALLOWANCE_RATE),
  VDA_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.VDA_RATE),
  PRODUCTION_ALLOWANCE_RATE: pslRate_(PAYSLIP_RATE_COLUMNS.PRODUCTION_ALLOWANCE_RATE),
  HEAT_ALLOWANCE: pslL_('HEAT'), VDA: pslL_('VDA'), PRODUCTION_ALLOWANCE: pslL_('PRODUCTION_ALLOWANCE'),
  PRODUCTION_ALLOWANCE_OFFSET: pslL_('EFFICIENCY_DEDUCTION'), LEAVE_ENCASHMENT: pslL_('LEAVE_ENCASHMENT'),
  OTHER_ALLOWANCE: pslSumL_(PAYSLIP_OTHER_ALLOWANCE_COLS),
  // worker TOTAL_EARNINGS is a whole rupee (ROUND of the sum): print OT to whole rupees so the slip foots exactly (stored value unchanged)
  OT_AMOUNT: function (row) { return payslipMoneyLine(roundSheets(Number(row.OT_AMOUNT || 0))); }
});
/** CONSULTANT slip ("Consultancy fee statement"): only what calc_simple_ produces. No PF / ESI / PT / MLWF / leave balances. */
var PAYSLIP_PAY_BASIS_LABELS = { DAILY_RATE: 'Daily rate', MONTHLY_GROSS_PRORATED: 'Monthly fee (prorated)' };
function pslFeeRate_(row) {
  var daily = String(row.PAY_BASIS || '').trim().toUpperCase() === 'DAILY_RATE';
  return payslipMoney(daily ? row.RATE : row.FIXED_GROSS);
}
function pslBasisLabel_(row) {
  var b = String(row.PAY_BASIS || '').trim().toUpperCase();
  return PAYSLIP_PAY_BASIS_LABELS[b] || b;
}
/** Locked-row columns folded into OTHER_PAYMENTS (extras that calc_simple_ adds to the total). */
var PAYSLIP_SIMPLE_EXTRA_COLS = ['OTHER_ALLOWANCE', 'PRODUCTION_INCENTIVE', 'OT_EXTRA_WORK'];
function pslSimpleMap_(extra) {
  var m = {
    PAYROLL_PERIOD: function (row) { return payslipPeriodLabel(row.PERIOD); },
    EMP_NAME: pslEmp_('EMPLOYEE_NAME', 'EMPLOYEE_NAME'),
    EMP_ID: function (row, emp) { return String((emp && emp.EMP_ID) || row.EMP_ID || ''); },
    DEPARTMENT: pslEmp_('DEPARTMENT', 'DEPARTMENT'),
    DESIGNATION: pslEmp_('DESIGNATION', 'DESIGNATION'),
    WORKING_DAYS: pslD_('WORKING_DAYS'), PRESENT_DAYS: pslD_('PRESENT_DAYS'), DAYS_PAYABLE: pslD_('WORKED_PAYABLE_DAYS'),
    OT_HOURS: pslD_('OT_HOURS'), OT_AMOUNT: pslL_('OT_AMOUNT'), ARREARS: pslL_('ARREARS'),
    OTHER_PAYMENTS: pslSumL_(PAYSLIP_SIMPLE_EXTRA_COLS),
    TDS: pslL_('TDS'), SALARY_ADVANCE: pslL_('ADVANCE'), SOCIETY: pslL_('SOCIETY'), CANTEEN: pslL_('CANTEEN'),
    OTHER_DEDUCTION: pslL_('OTHER_DEDUCTION'), TOTAL_DEDUCTIONS: pslM_('TOTAL_DEDUCTIONS'),
    NET_PAY: pslM_('NET_PAY'),
    NET_PAY_WORDS: function (row) { return amountToIndianWords(Number(row.NET_PAY || 0)); },
    TEST_MARK: pslBlank_
  };
  ['PAN', 'BANK_NAME', 'BANK_ACCOUNT', 'IFSC'].forEach(function (t) { m[t] = pslIdent_(PAYSLIP_IDENTITY_TOKENS[t]); });
  return pslExtend_(m, extra);
}
var PAYSLIP_TOKEN_MAP_CONSULTANT = pslSimpleMap_({
  PAY_BASIS: pslBasisLabel_, FEE_RATE: pslFeeRate_,
  PROFESSIONAL_FEE: pslM_('GROSS_EARNINGS'), TOTAL_FEE: pslM_('TOTAL_EARNINGS')
});
var PAYSLIP_TOKEN_MAP_PUNE = pslSimpleMap_({
  DOJ: function (row, emp) { return payslipDoj(emp && emp.DOJ_AS_SOURCE); },
  MONTHLY_GROSS: pslM_('FIXED_GROSS'), EARNED_GROSS: pslM_('GROSS_EARNINGS'), TOTAL_EARNINGS: pslM_('TOTAL_EARNINGS'),
  WEEKLY_OFF_DAYS: pslD_('WO_DAYS'), PH_DAYS: pslD_('PH_DAYS'), EL_DAYS: pslD_('EL'), CL_DAYS: pslD_('CL'), SL_DAYS: pslD_('SL')
});
/** Template key (STAFF | WORKER | CONSULTANT | PUNE) of a category: PAYROLL_CATEGORY_CONFIG.PAYSLIP_TEMPLATE_KEY, else the built-in default. */
function payslipTemplateKey(population) {
  var e = categoryEntry(population);
  if (e && e.payslip && e.templateKey) return e.templateKey;
  if (population === POP.STAFF) return 'STAFF';
  if (population === POP.PERMANENT_WORKER) return 'WORKER';
  return '';
}
function payslipTokenMap(population) {
  var key = payslipTemplateKey(population);
  if (key === 'STAFF') return PAYSLIP_TOKEN_MAP_STAFF;
  if (key === 'WORKER') return PAYSLIP_TOKEN_MAP_WORKER;
  if (key === 'CONSULTANT') return PAYSLIP_TOKEN_MAP_CONSULTANT;
  if (key === 'PUNE') return PAYSLIP_TOKEN_MAP_PUNE;
  throw new Error('No payslip for population "' + population + '"');
}
// ---------------------------------------------------------------- pure template checks / replacements
/** All {{TOKEN}} names in text. Drive text export escapes underscores (\_); those backslashes are ignored. */
function extractTemplateTokens(templateText) {
  var out = [], seen = {}, re = /\{\{\s*([A-Za-z0-9_\\]+?)\s*\}\}/g, m;
  var text = String(templateText || '');
  while ((m = re.exec(text))) {
    var t = m[1].replace(/\\/g, '');
    if (!seen[t]) { seen[t] = true; out.push(t); }
  }
  return out;
}
/** Fail-closed check: every token in the template must exist in the map. */
function templateTokenCheck(templateText, map) {
  var tokens = extractTemplateTokens(templateText);
  var missing = tokens.filter(function (t) { return !Object.prototype.hasOwnProperty.call(map, t); });
  return { ok: missing.length === 0, tokens: tokens, missingTokens: missing };
}
/** {token: string} for every token of the population's map. Throws on non-numeric amounts. ident = identity record, bal = {EL, CL, SL} (or null). */
function buildReplacements(population, lockedRow, emp, salary, ident, bal) {
  var map = payslipTokenMap(population), out = {};
  Object.keys(map).forEach(function (t) {
    var d = map[t];
    var v = typeof d === 'function' ? d(lockedRow, emp || {}, salary || null, ident || null, bal || null) : (lockedRow[d] == null ? '' : lockedRow[d]);
    out[t] = v == null ? '' : String(v);
  });
  return out;
}
function payslipFileName(empId, period) { return empId + '_' + period + '_Payslip.pdf'; }
var PAYSLIP_TEST_MARK = 'TEST – NOT A PAYSLIP';
function escapeRegex_(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
/** Pure: pending locked rows = not GENERATED in register for lockId, not already attempted in this job. */
function payslipPending(lockedRows, registerRows, lockId, attempted, zeroPayIds) {
  var done = {}, tried = {};
  (registerRows || []).forEach(function (r) {
    if (String(r.LOCK_ID) === lockId && String(r.STATUS) === 'GENERATED') done[String(r.EMP_ID)] = true;
  });
  (attempted || []).forEach(function (id) { tried[id] = true; });
  return (lockedRows || []).filter(function (r) {
    var id = String(r.EMP_ID);
    // ZERO_PAY_ALLOWED_EMP_IDS with gross 0 and net 0 (e.g. the owner row): no payslip is generated
    if (zeroPayIds && zeroPayIds[id.trim().toUpperCase()] && Number(r.TOTAL_EARNINGS || 0) === 0 && Number(r.NET_PAY || 0) === 0) return false;
    return !done[id] && !tried[id];
  });
}
// ---------------------------------------------------------------- identity (UAN / ESI no / PAN / bank) from EMPLOYEE_STATUTORY_IDS
/**
 * The only place the sensitive identity values live: the hidden, protected EMPLOYEE_STATUTORY_IDS tab (EMP_ID, UAN,
 * ESI_NO, PAN, BANK_NAME, BANK_ACCOUNT, IFSC), written by the HR-only employee dialog. Read at generation time only.
 */
var PAYSLIP_IDENTITY_TAB = 'EMPLOYEE_STATUTORY_IDS';
var PAYSLIP_IDENTITY_FIELDS = ['UAN', 'ESI_NO', 'PAN', 'BANK_NAME', 'BANK_ACCOUNT', 'IFSC'];
/** Pure: header row -> {emp, UAN, ESI_NO, PAN, BANK_NAME, BANK_ACCOUNT, IFSC} 0-based indexes (-1 = absent). Exact header names. */
function payslipIdentityColumns(headerRow) {
  var idx = {};
  (headerRow || []).forEach(function (h, i) {
    var k = String(h == null ? '' : h).trim().toUpperCase();
    if (k && !(k in idx)) idx[k] = i;
  });
  var cols = { emp: 'EMP_ID' in idx ? idx.EMP_ID : -1 };
  PAYSLIP_IDENTITY_FIELDS.forEach(function (f) { cols[f] = f in idx ? idx[f] : -1; });
  return cols;
}
/** Pure: cell -> printable text (integers without exponent / decimals, trimmed). */
function payslipIdentityValue(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number') return isFinite(v) ? (v % 1 === 0 ? v.toFixed(0) : String(v)) : '';
  if (Object.prototype.toString.call(v) === '[object Date]') return '';
  return String(v).trim();
}
/**
 * Reads identity values for the given EMP_IDs from EMPLOYEE_STATUTORY_IDS (generation time only; values live in memory
 * for the duration of the batch and are never written anywhere). Only the EMP_ID column and the identity columns of the
 * matched rows are read, one column at a time. Missing tab / column / employee -> blank tokens (not a failure).
 * `population` is accepted for call compatibility (the tab is shared by every category).
 * Returns {byEmp:{EMP_ID:{UAN,PAN,ESI_NO,BANK_NAME,IFSC,BANK_ACCOUNT}}, matched:n, note:''}.
 */
function payslipReadIdentity_(population, empIds) {
  var out = { byEmp: {}, matched: 0, note: '' };
  var sheet = getSheet(PAYSLIP_IDENTITY_TAB);
  if (!sheet) { out.note = 'identity tab ' + PAYSLIP_IDENTITY_TAB + ' not found'; return out; }
  var lc = sheet.getLastColumn(), lr = sheet.getLastRow(), first = 2;
  if (lc < 1 || lr < first) { out.note = 'identity tab is empty'; return out; }
  var cols = payslipIdentityColumns(sheet.getRange(1, 1, 1, lc).getValues()[0]);
  if (cols.emp < 0) { out.note = 'EMP_ID column not found'; return out; }
  var want = {};
  (empIds || []).forEach(function (id) { want[feeds_empId_(id)] = true; });
  var n = lr - first + 1;
  var ids = sheet.getRange(first, cols.emp + 1, n, 1).getValues();
  var hits = [];
  ids.forEach(function (r, i) { var id = feeds_empId_(r[0]); if (id && want[id] && !(id in out.byEmp)) { out.byEmp[id] = {}; hits.push({ i: i, id: id }); } });
  if (!hits.length) return out;
  PAYSLIP_IDENTITY_FIELDS.forEach(function (f) {
    if (cols[f] < 0) return;
    var vals = sheet.getRange(first, cols[f] + 1, n, 1).getValues();
    hits.forEach(function (h) { out.byEmp[h.id][f] = payslipIdentityValue(vals[h.i][0]); });
  });
  out.matched = hits.length;
  return out;
}
// ---------------------------------------------------------------- orchestration
function payslipLockId_(period, population) {
  var rows = readObjects(TABS.PAYROLL_PERIOD_CATEGORY).filter(function (r) {
    return normalizePeriod(r.PAYROLL_MONTH) === period && String(r.PAYROLL_CATEGORY).trim() === population;
  });
  if (!rows.length) throw new Error('No PAYROLL_PERIOD_CATEGORY row for ' + period + ' x ' + population);
  return { status: String(rows[0].STATUS || '').trim(), lockId: String(rows[0].LOCK_ID || '').trim() };
}
/** Shared validation. Returns {lockId, folderId, lockedRows}. Throws (refuses) with a clear message. */
function payslipPreflight_(period, population, lockId) {
  guardPeriod_(period);
  if (payslipPopulations().indexOf(population) < 0) {
    throw new Error('Payslips are only for ' + payslipPopulations().join(' and ') + ' (categories with PAYSLIP=Y), got "' + population + '"');
  }
  var st = payslipLockId_(period, population);
  if (st.status !== PERIOD_STATUS.LOCKED) {
    throw new Error(period + ' x ' + population + ' is ' + (st.status || 'not set') + ', not LOCKED - payslips refused');
  }
  var useLock = String(lockId || st.lockId || '').trim();
  if (!useLock) throw new Error('No LOCK_ID for ' + period + ' x ' + population);
  var folderId = String(getControl('PAYSLIP_FOLDER_ID', '')).trim();
  if (!folderId) throw new Error('PAYSLIP_FOLDER_ID is blank in PAYROLL_CONTROL - payslip step blocked');
  var lockedRows = readObjects(TABS.PAYROLL_LOCKED).filter(function (r) {
    return String(r.LOCK_ID).trim() === useLock && String(r.POPULATION).trim() === population &&
      normalizePeriod(r.PERIOD) === period;
  });
  if (!lockedRows.length) throw new Error('No PAYROLL_LOCKED rows for LOCK_ID ' + useLock);
  return { lockId: useLock, folderId: folderId, lockedRows: lockedRows };
}
function payslipSubfolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
var PAYSLIP_TEMPLATE_CONTROL_KEYS = { STAFF: 'PAYSLIP_TEMPLATE_STAFF_ID', WORKER: 'PAYSLIP_TEMPLATE_WORKER_ID',
  CONSULTANT: 'PAYSLIP_TEMPLATE_CONSULTANT_ID', PUNE: 'PAYSLIP_TEMPLATE_PUNE_ID' };
function payslipTemplateId_(population) {
  var key = PAYSLIP_TEMPLATE_CONTROL_KEYS[payslipTemplateKey(population)];
  if (!key) throw new Error('No payslip template for population "' + population + '"');
  var id = String(getControl(key, '')).trim();
  if (!id) throw new Error(key + ' is blank in PAYROLL_CONTROL');
  return id;
}
function generateOnePayslip_(ctx, row, emp, salary, ident, bal) {
  var repl = buildReplacements(ctx.population, row, emp, salary, ident, bal);
  if (ctx.test) repl.TEST_MARK = PAYSLIP_TEST_MARK;
  var pdfName = (ctx.test ? 'TEST - ' : '') + payslipFileName(String(row.EMP_ID), ctx.period);
  var copy = null;
  try {
    copy = DriveApp.getFileById(ctx.templateId).makeCopy((ctx.test ? 'TMP_TEST_' : 'TMP_') + row.EMP_ID + '_' + ctx.period, ctx.folder);
    var doc = DocumentApp.openById(copy.getId());
    var body = doc.getBody();
    // test slip whose template has no {{TEST_MARK}}: a visible first paragraph instead
    if (ctx.test && extractTemplateTokens(body.getText()).indexOf('TEST_MARK') < 0) body.insertParagraph(0, PAYSLIP_TEST_MARK);
    Object.keys(repl).forEach(function (t) {
      body.replaceText(escapeRegex_('{{' + t + '}}'), repl[t].replace(/\$/g, '\\$'));
    });
    var left = extractTemplateTokens(body.getText());
    if (left.length) { doc.saveAndClose(); throw new Error('Unreplaced tokens: ' + left.join(',')); }
    doc.saveAndClose();
    var blob = copy.getAs('application/pdf').setName(pdfName);
    var pdf = ctx.folder.createFile(blob);
    return { docId: copy.getId(), pdfId: pdf.getId(), pdfUrl: pdf.getUrl(), blob: blob };
  } finally {
    if (copy) { try { copy.setTrashed(true); } catch (e) { /* ignore */ } }
  }
}
/**
 * Generate payslips for a LOCKED period x population. Processes up to 25 employees per execution and
 * schedules a one-off continuation trigger when more remain.
 */
function generatePayslips(period, population, lockId, job_) {
  var pre = payslipPreflight_(period, population, lockId);
  var templateId = payslipTemplateId_(population);
  var tcheck = templateTokenCheck(DocumentApp.openById(templateId).getBody().getText(), payslipTokenMap(population));
  if (!tcheck.ok) {
    audit('PAYSLIPS_REFUSED', period, population, { reason: 'unknown template tokens', missingTokens: tcheck.missingTokens });
    throw new Error('Template has tokens with no mapping (fail closed): ' + tcheck.missingTokens.join(', '));
  }
  var attempted = (job_ && job_.attempted) || [];
  var register = readObjects(TABS.PAYSLIP_REGISTER);
  var pending = payslipPending(pre.lockedRows, register, pre.lockId, attempted, zeroPayAllowedIdSet_());
  var batch = pending.slice(0, PAYSLIP_BATCH_SIZE);
  var master = {};
  readObjects(TABS.EMPLOYEE_MASTER).forEach(function (r) { var id = String(r.EMP_ID).trim(); if (!(id in master)) master[id] = r; });
  // SALARY_STRUCTURE read once; same effective-dated pick as the engine. Missing row -> that employee FAILS.
  var salaryByEmp = engine_pickSalary(engine_readOpt_('SALARY_STRUCTURE'), period);
  // UAN / ESI no / PAN / bank details: read from the hidden RAW master for this batch only; nothing is stored or logged
  var identity = payslipReadIdentity_(population, batch.map(function (r) { return String(r.EMP_ID); }));
  // EL / CL / SL available balances from the leave spreadsheet (read-only; never written anywhere; blank when not identifiable)
  var balances = { byEmp: {}, matched: 0, note: '' };
  try { balances = leave_readBalances_(population, batch.map(function (r) { return String(r.EMP_ID); })); } catch (e) {
    balances.note = String(e && e.message ? e.message : e);
  }
  var root = DriveApp.getFolderById(pre.folderId);
  var folder = payslipSubfolder_(payslipSubfolder_(root, period), population);
  var ctx = { period: period, population: population, templateId: templateId, folder: folder };
  var ok = 0, failed = [];
  batch.forEach(function (row) {
    var id = String(row.EMP_ID);
    attempted.push(id);
    var reg = { LOCK_ID: pre.lockId, PERIOD: period, EMP_ID: id, POPULATION: population, DOC_ID: '', PDF_ID: '',
      PDF_URL: '', GENERATED_AT: nowIso_(), STATUS: '' };
    try {
      var res = generateOnePayslip_(ctx, row, master[id], salaryByEmp[id.trim()] || null, identity.byEmp[feeds_empId_(id)] || null,
        balances.byEmp[feeds_empId_(id)] || null);
      reg.DOC_ID = res.docId; reg.PDF_ID = res.pdfId; reg.PDF_URL = res.pdfUrl; reg.STATUS = 'GENERATED';
      ok++;
    } catch (e) {
      reg.STATUS = 'FAILED';
      failed.push({ empId: id, error: String(e && e.message ? e.message : e) });
    }
    appendObjects(TABS.PAYSLIP_REGISTER, [reg]);
  });
  var remaining = pending.length - batch.length;
  var continuing = false;
  if (remaining > 0) {
    PropertiesService.getScriptProperties().setProperty(PAYSLIP_JOB_PROP,
      JSON.stringify({ period: period, population: population, lockId: pre.lockId, attempted: attempted }));
    ScriptApp.newTrigger(PAYSLIP_CONTINUE_FN).timeBased().after(60 * 1000).create();
    continuing = true;
  } else {
    PropertiesService.getScriptProperties().deleteProperty(PAYSLIP_JOB_PROP);
  }
  var summary = { period: period, population: population, lockId: pre.lockId, generated: ok, failed: failed,
    remaining: remaining, continuationScheduled: continuing,
    identityMatched: identity.matched + ' of ' + batch.length + (identity.note ? ' (' + identity.note + ')' : ''),
    leaveBalancesMatched: balances.matched + ' of ' + batch.length + (balances.note ? ' (' + balances.note + ')' : '') };
  audit('PAYSLIPS_GENERATED', period, population, summary);
  return summary;
}
/** Time-trigger entry: resume the stored job and remove its own trigger(s). */
function continuePayslips_() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === PAYSLIP_CONTINUE_FN) ScriptApp.deleteTrigger(t);
  });
  var raw = PropertiesService.getScriptProperties().getProperty(PAYSLIP_JOB_PROP);
  if (!raw) return null;
  var job = JSON.parse(raw);
  try {
    return generatePayslips(job.period, job.population, job.lockId, job);
  } catch (e) {
    PropertiesService.getScriptProperties().deleteProperty(PAYSLIP_JOB_PROP);
    audit('PAYSLIPS_CONTINUE_FAILED', job.period, job.population, String(e && e.message ? e.message : e));
    throw e;
  }
}
// ---------------------------------------------------------------- CONSULTANT / PUNE template Docs (created once, by the owner)
/** Layout of the generated template Docs: title, then 2-column [label, token] tables. Tokens = exactly the keys of the token map. */
var PAYSLIP_TEMPLATE_LAYOUTS = {
  CONSULTANT: {
    docName: 'VFL Consultancy Fee Statement - template',
    title: 'Consultancy fee statement',
    sections: [
      ['Consultant', [['Name', 'EMP_NAME'], ['ID', 'EMP_ID'], ['Department', 'DEPARTMENT'], ['Designation', 'DESIGNATION'],
        ['PAN', 'PAN'], ['Bank', 'BANK_NAME'], ['Account no.', 'BANK_ACCOUNT'], ['IFSC', 'IFSC']]],
      ['Engagement', [['Fee basis', 'PAY_BASIS'], ['Fee rate (INR)', 'FEE_RATE'], ['Working days', 'WORKING_DAYS'],
        ['Days present', 'PRESENT_DAYS'], ['Days payable', 'DAYS_PAYABLE']]],
      ['Fee', [['Professional fee', 'PROFESSIONAL_FEE'], ['Overtime hours', 'OT_HOURS'], ['Overtime amount', 'OT_AMOUNT'],
        ['Arrears', 'ARREARS'], ['Other payments', 'OTHER_PAYMENTS'], ['Total fee', 'TOTAL_FEE']]],
      ['Deductions', [['TDS', 'TDS'], ['Advance recovery', 'SALARY_ADVANCE'], ['Society', 'SOCIETY'], ['Canteen', 'CANTEEN'],
        ['Other deductions', 'OTHER_DEDUCTION'], ['Total deductions', 'TOTAL_DEDUCTIONS']]],
      ['Net payable', [['Net payable (INR)', 'NET_PAY'], ['In words', 'NET_PAY_WORDS']]]
    ]
  },
  PUNE: {
    docName: 'VFL Pune Payslip - template',
    title: 'Payslip',
    sections: [
      ['Employee', [['Name', 'EMP_NAME'], ['ID', 'EMP_ID'], ['Department', 'DEPARTMENT'], ['Designation', 'DESIGNATION'],
        ['Date of joining', 'DOJ'], ['PAN', 'PAN'], ['Bank', 'BANK_NAME'], ['Account no.', 'BANK_ACCOUNT'], ['IFSC', 'IFSC']]],
      ['Attendance', [['Working days', 'WORKING_DAYS'], ['Days present', 'PRESENT_DAYS'], ['Weekly offs', 'WEEKLY_OFF_DAYS'],
        ['Public holidays', 'PH_DAYS'], ['EL', 'EL_DAYS'], ['CL', 'CL_DAYS'], ['SL', 'SL_DAYS'], ['Days payable', 'DAYS_PAYABLE']]],
      ['Earnings', [['Monthly gross', 'MONTHLY_GROSS'], ['Earned gross', 'EARNED_GROSS'], ['Overtime hours', 'OT_HOURS'],
        ['Overtime amount', 'OT_AMOUNT'], ['Arrears', 'ARREARS'], ['Other earnings', 'OTHER_PAYMENTS'], ['Total earnings', 'TOTAL_EARNINGS']]],
      ['Deductions', [['TDS', 'TDS'], ['Salary advance', 'SALARY_ADVANCE'], ['Society', 'SOCIETY'], ['Canteen', 'CANTEEN'],
        ['Other deductions', 'OTHER_DEDUCTION'], ['Total deductions', 'TOTAL_DEDUCTIONS']]],
      ['Net pay', [['Net pay (INR)', 'NET_PAY'], ['In words', 'NET_PAY_WORDS']]]
    ]
  }
};
/** Token names a generated template for key (CONSULTANT | PUNE) contains, in layout order. */
function payslipTemplateTokens_(key) {
  var out = ['PAYROLL_PERIOD', 'TEST_MARK'];
  PAYSLIP_TEMPLATE_LAYOUTS[key].sections.forEach(function (sec) { sec[1].forEach(function (r) { out.push(r[1]); }); });
  return out;
}
/** Body text of a generated template (what templateTokenCheck reads). */
function payslipTemplateText_(key) {
  return payslipTemplateTokens_(key).map(function (t) { return '{{' + t + '}}'; }).join('\n');
}
function payslipCreateTemplateDoc_(key, folderId) {
  var lay = PAYSLIP_TEMPLATE_LAYOUTS[key];
  var doc = DocumentApp.create(lay.docName);
  var body = doc.getBody();
  body.clear();
  body.appendParagraph(lay.title).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('Period: {{PAYROLL_PERIOD}}');
  body.appendParagraph('{{TEST_MARK}}');
  lay.sections.forEach(function (sec) {
    body.appendParagraph(sec[0]).setHeading(DocumentApp.ParagraphHeading.HEADING3);
    body.appendTable(sec[1].map(function (r) { return [r[0], '{{' + r[1] + '}}']; }));
  });
  doc.saveAndClose();
  var id = doc.getId();
  if (folderId) DriveApp.getFileById(id).moveTo(DriveApp.getFolderById(folderId));
  return id;
}
/**
 * Owner-only, idempotent: creates the CONSULTANT and PUNE template Docs for keys whose PAYSLIP_TEMPLATE_*_ID is blank,
 * stores each id in PAYROLL_CONTROL and moves the Doc into PAYSLIP_FOLDER_ID when set. An existing id is never overwritten.
 */
function createPayslipTemplates() {
  notify_requireOwner_();
  var folderId = String(getControl('PAYSLIP_FOLDER_ID', '')).trim();
  var res = { created: [], skipped: [], folder: folderId ? 'moved into PAYSLIP_FOLDER_ID' : 'PAYSLIP_FOLDER_ID is blank: Docs left in My Drive' };
  ['CONSULTANT', 'PUNE'].forEach(function (key) {
    var ctl = PAYSLIP_TEMPLATE_CONTROL_KEYS[key];
    if (String(getControl(ctl, '')).trim()) { res.skipped.push(key + ' (' + ctl + ' already set)'); return; }
    var id = payslipCreateTemplateDoc_(key, folderId);
    setControl(ctl, id, key === 'PUNE' ? 'Pune staff payslip template Doc' : 'Consultant payslip template Doc');
    res.created.push({ key: key, control: ctl, docId: id });
  });
  audit('PAYSLIP_TEMPLATES_CREATE', '', '', res);
  return res;
}
// ---------------------------------------------------------------- owner / HR test payslip (to the running user only)
/** Pure: the row to print. Draft rows first (latest period, normal runs only), else the latest LOCKED row. period '' = latest. */
function payslipTestPick(draftRows, lockedRows, empId, period) {
  var id = String(empId).trim().toUpperCase();
  function mine(rows) {
    return (rows || []).filter(function (r) {
      return String(r.EMP_ID).trim().toUpperCase() === id && (!period || normalizePeriod(r.PERIOD) === period);
    });
  }
  function latest(rows) {
    return rows.reduce(function (best, r) { return !best || normalizePeriod(r.PERIOD) >= normalizePeriod(best.PERIOD) ? r : best; }, null);
  }
  var d = latest(mine(draftRows).filter(function (r) { return engine_runType_(r.RUN_ID) === 'NORMAL'; }));
  if (d) return { row: d, source: 'DRAFT' };
  var l = latest(mine(lockedRows));
  return l ? { row: l, source: 'LOCKED' } : null;
}
/**
 * Sends the running user ONE real-looking payslip PDF built from the employee's draft (else locked) row, with the same code path,
 * template and tokens as real payslips, but marked TEST. Never writes PAYSLIP_REGISTER / PAYSLIP_EMAIL_LOG, never mails the employee,
 * ignores EMAIL_RELEASE_ENABLED. Allowed for HR_APPROVER_EMAIL and OWNER_APPROVER_EMAIL only. Returns a message string.
 */
function payslipTestSend(empId, period) {
  var user = '';
  try { user = String(Session.getActiveUser().getEmail() || '').trim(); } catch (e0) { user = ''; }
  if (!user) { try { user = String(Session.getEffectiveUser().getEmail() || '').trim(); } catch (e1) { user = ''; } }
  var ctl = readControlMap();
  var okUser = [ctl.HR_APPROVER_EMAIL, ctl.OWNER_APPROVER_EMAIL].some(function (x) { return user && String(x || '').trim().toLowerCase() === user.toLowerCase(); });
  if (!okUser) throw new Error('Not allowed: test payslips are for HR_APPROVER_EMAIL or OWNER_APPROVER_EMAIL only');
  var id = String(empId || 'VFL1001').trim().toUpperCase();
  var per = period ? normalizePeriod(period) : '';
  if (per) guardPeriod_(per);
  var pick = payslipTestPick(getSheet(TABS.PAYROLL_DRAFT) ? readObjects(TABS.PAYROLL_DRAFT) : [],
    getSheet(TABS.PAYROLL_LOCKED) ? readObjects(TABS.PAYROLL_LOCKED) : [], id, per);
  if (!pick) {
    throw new Error('No PAYROLL_DRAFT or PAYROLL_LOCKED row for ' + id + (per ? ' in ' + per : '') +
      '. Calculate a draft first (HR OS > Calculate draft), then try again.');
  }
  var row = pick.row, population = String(row.POPULATION).trim(), prd = normalizePeriod(row.PERIOD);
  if (payslipPopulations().indexOf(population) < 0) throw new Error(id + ' is in "' + population + '", which has no payslips');
  var templateId = payslipTemplateId_(population);
  var tcheck = templateTokenCheck(DocumentApp.openById(templateId).getBody().getText(), payslipTokenMap(population));
  if (!tcheck.ok) throw new Error('Template has tokens with no mapping (fail closed): ' + tcheck.missingTokens.join(', '));
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('No e-mail quota left today');
  var note = '';
  var folderId = String(getControl('PAYSLIP_FOLDER_ID', '')).trim();
  var root;
  if (!folderId) {
    root = DriveApp.createFolder('VFL HR OS Payslips');
    folderId = root.getId();
    setControl('PAYSLIP_FOLDER_ID', folderId);
    note = '\nPAYSLIP_FOLDER_ID was blank: created Drive folder "VFL HR OS Payslips" and stored its id in PAYROLL_CONTROL.';
  } else root = DriveApp.getFolderById(folderId);
  var emp = null;
  readObjects(TABS.EMPLOYEE_MASTER).forEach(function (r) { if (!emp && String(r.EMP_ID).trim().toUpperCase() === id) emp = r; });
  var salary = engine_pickSalary(engine_readOpt_('SALARY_STRUCTURE'), prd)[id] || null;
  var identity = payslipReadIdentity_(population, [id]);
  var balances = { byEmp: {} };
  try { balances = leave_readBalances_(population, [id]); } catch (e2) { balances = { byEmp: {} }; }
  var ctx = { period: prd, population: population, templateId: templateId, folder: payslipSubfolder_(root, 'TEST'), test: true };
  var res = generateOnePayslip_(ctx, row, emp, salary, identity.byEmp[feeds_empId_(id)] || null, (balances.byEmp || {})[feeds_empId_(id)] || null);
  var name = String((emp && emp.EMPLOYEE_NAME) || row.EMPLOYEE_NAME || id);
  var subject = 'TEST payslip ' + name + ' ' + prd;
  MailApp.sendEmail({ to: user, subject: subject, name: 'Varsha Forgings HR',
    body: 'TEST - NOT A PAYSLIP. Layout check built from the ' + pick.source + ' row of ' + id + ' for ' + payslipPeriodLabel(prd) +
      '. Nothing was sent to the employee.', attachments: [res.blob] });
  audit('TEST_PAYSLIP', prd, population, { empId: id, source: pick.source, sentTo: user, pdfId: res.pdfId });
  return 'Test payslip for ' + id + ' ' + prd + ' (from ' + pick.source + ' row) sent to ' + user + '.' + note;
}
// ===== 51_Email.gs =====
/**
 * 51_Email.gs - Stage 8: payslip email queue and gated sending.
 * Sending needs EMAIL_RELEASE_ENABLED=TRUE, EMAIL_RELEASE_<period>=TRUE and runner = ACCOUNTS_APPROVER_EMAIL.
 */
/** Default recipients kept free for alerts; PAYROLL_CONTROL EMAIL_QUOTA_RESERVE overrides (seeded 10). */
var EMAIL_QUOTA_RESERVE = 10;
var EMAIL_CONTINUE_FN = 'continueEmails_';
var EMAIL_JOB_PROP = 'EMAIL_JOBS';
var EMAIL_RESUME_HOUR_IST = 9;
function emailQuotaReserve_(control) {
  var v = Number(control && control.EMAIL_QUOTA_RESERVE);
  return control && control.EMAIL_QUOTA_RESERVE !== '' && control.EMAIL_QUOTA_RESERVE != null && isFinite(v) && v >= 0 ? Math.floor(v) : EMAIL_QUOTA_RESERVE;
}
/** Pure: does this error mean the daily mail quota is used up ("Service invoked too many times for one day: email")? */
function emailIsQuotaError_(e) {
  return /too many times|quota|daily limit|limit exceeded/i.test(String(e && e.message ? e.message : e));
}
/** Pure: 09:00 Asia/Kolkata (03:30 UTC) of the day after `now` (IST calendar day). */
function emailNextResumeAt_(now) {
  var ist = new Date((now || new Date()).getTime() + 330 * 60000);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1, EMAIL_RESUME_HOUR_IST, 0, 0) - 330 * 60000);
}
function emailJobs_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(EMAIL_JOB_PROP) || '[]') || []; } catch (e) { return []; }
}
function emailSaveJobs_(jobs) {
  var p = PropertiesService.getScriptProperties();
  if (jobs.length) p.setProperty(EMAIL_JOB_PROP, JSON.stringify(jobs)); else p.deleteProperty(EMAIL_JOB_PROP);
}
function emailTriggers_() {
  return ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === EMAIL_CONTINUE_FN; });
}
/** Remember the unfinished job and make sure exactly one resume trigger exists (next day 09:00 IST). */
function emailScheduleResume_(period, population, lockId) {
  var jobs = emailJobs_().filter(function (j) { return !(j.period === period && j.population === population && j.lockId === lockId); });
  jobs.push({ period: period, population: population, lockId: lockId });
  emailSaveJobs_(jobs);
  if (!emailTriggers_().length) ScriptApp.newTrigger(EMAIL_CONTINUE_FN).timeBased().at(emailNextResumeAt_(new Date())).create();
}
function emailJobDone_(period, population, lockId) {
  emailSaveJobs_(emailJobs_().filter(function (j) { return !(j.period === period && j.population === population && j.lockId === lockId); }));
}
/** Counts only (no salaries) to the HR approver through notify_ (Telegram, else e-mail). Never throws. */
function emailNotifyHr_(period, population, sum) {
  try {
    if (typeof notify_ !== 'function' || !(sum.sent || sum.remainingQueued || sum.failed)) return;
    var msg = 'Payslips ' + period + ' ' + population + ': ' + sum.sent + ' sent, ' +
      (sum.remainingQueued ? sum.remainingQueued + (sum.stoppedForQuota ? ' continue tomorrow' : ' still queued') : 'none pending') +
      (sum.failed ? ', ' + sum.failed + ' failed' : '');
    notify_(String(getControl('HR_APPROVER_EMAIL', '')), 'HR OS payslip emails', msg);
  } catch (e) { /* alerts never block sending */ }
}
function emailValid_(s) { return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(String(s == null ? '' : s).trim()); }
function emailIsTrue_(v) { return v === true || (typeof v === 'string' && v.trim() === 'TRUE'); }
/** Pure gate. Returns {allowed, reasons[]}. */
function emailReleaseAllowed(controlMap, period, userEmail, accountsEmail) {
  var c = controlMap || {}, reasons = [];
  if (!emailIsTrue_(c.EMAIL_RELEASE_ENABLED)) reasons.push('EMAIL_RELEASE_ENABLED is not TRUE');
  if (!emailIsTrue_(c['EMAIL_RELEASE_' + period])) reasons.push('EMAIL_RELEASE_' + period + ' is not TRUE');
  var u = String(userEmail || '').trim().toLowerCase(), a = String(accountsEmail || '').trim().toLowerCase();
  if (!u || !a || u !== a) reasons.push('runner is not ACCOUNTS_APPROVER_EMAIL');
  return { allowed: reasons.length === 0, reasons: reasons };
}
/**
 * Pure. GENERATED register rows for lockId -> PAYSLIP_EMAIL_LOG rows to append (QUEUED, or SKIPPED for
 * blank/invalid email). Idempotent: an EMP_ID already in the log for lockId is skipped, except a previously
 * SKIPPED one whose email is now valid.
 */
function buildEmailQueue(registerRows, master, existingLog, lockId) {
  var emails = {};
  (master || []).forEach(function (m) { var id = String(m.EMP_ID).trim(); if (!(id in emails)) emails[id] = m.EMAIL_ID; });
  var logged = {};
  (existingLog || []).forEach(function (l) {
    if (String(l.LOCK_ID) !== lockId) return;
    var id = String(l.EMP_ID), st = String(l.STATUS);
    if (st !== 'SKIPPED') logged[id] = 'ACTIVE';
    else if (!logged[id]) logged[id] = 'SKIPPED';
  });
  var seen = {}, out = [];
  (registerRows || []).forEach(function (r) {
    if (String(r.LOCK_ID) !== lockId || String(r.STATUS) !== 'GENERATED') return;
    var id = String(r.EMP_ID);
    if (seen[id]) return;
    seen[id] = true;
    var to = String(emails[id] == null ? '' : emails[id]).trim();
    var valid = emailValid_(to);
    if (logged[id] === 'ACTIVE') return;
    if (logged[id] === 'SKIPPED' && !valid) return;
    out.push({ LOCK_ID: lockId, PERIOD: r.PERIOD, EMP_ID: id, TO_EMAIL: to, PDF_ID: r.PDF_ID,
      STATUS: valid ? 'QUEUED' : 'SKIPPED', ATTEMPTED_AT: '', ERROR: valid ? '' : 'blank or invalid EMAIL_ID' });
  });
  return out;
}
function emailSubject(period) { return 'Payslip – ' + payslipPeriodLabel(period) + ' – Varsha Forgings'; }
function emailBody_(period) {
  return 'Dear Employee,\n\nPlease find attached your payslip for ' + payslipPeriodLabel(period) +
    '.\n\nThis is a system-generated email from Varsha Forgings Pvt Ltd. For any query, contact HR.\n\nRegards,\nVarsha Forgings';
}
/** LOCKED status + the LOCK_ID to work on: the given one (a supplementary lock) or the population's main LOCK_ID. */
function email_lockOf_(period, population, lockId) {
  var st = payslipLockId_(period, population);
  var use = String(lockId || st.lockId || '').trim();
  return { status: st.status, lockId: use };
}
function queuePayslipEmailsOne_(period, population, lockId) {
  guardPeriod_(period);
  if (payslipPopulations().indexOf(population) < 0) throw new Error('Payslip emails are only for ' + payslipPopulations().join(' and '));
  var st = email_lockOf_(period, population, lockId);
  if (st.status !== PERIOD_STATUS.LOCKED) throw new Error(period + ' x ' + population + ' is not LOCKED - queue refused');
  if (!st.lockId) throw new Error('No LOCK_ID for ' + period + ' x ' + population);
  var register = readObjects(TABS.PAYSLIP_REGISTER).filter(function (r) { return String(r.POPULATION) === population; });
  var rows = buildEmailQueue(register, readObjects(TABS.EMPLOYEE_MASTER), readObjects(TABS.PAYSLIP_EMAIL_LOG), st.lockId);
  appendObjects(TABS.PAYSLIP_EMAIL_LOG, rows);
  var summary = { period: period, population: population, lockId: st.lockId,
    queued: rows.filter(function (r) { return r.STATUS === 'QUEUED'; }).length,
    skipped: rows.filter(function (r) { return r.STATUS === 'SKIPPED'; }).length };
  audit('PAYSLIP_EMAILS_QUEUED', period, population, summary);
  return summary;
}
function sendQueuedEmailsOne_(period, population, lockId, resume) {
  guardPeriod_(period);
  if (payslipPopulations().indexOf(population) < 0) throw new Error('Payslip emails are only for ' + payslipPopulations().join(' and '));
  var control = readControlMap();
  // a resume run (time trigger) was started by the approver's own send; the release flags are still re-checked
  var gate = emailReleaseAllowed(control, period, resume ? control.ACCOUNTS_APPROVER_EMAIL : auditUser_(), control.ACCOUNTS_APPROVER_EMAIL);
  if (!gate.allowed) {
    audit('PAYSLIP_EMAIL_REFUSED', period, population, gate.reasons);
    throw new Error('Email release refused: ' + gate.reasons.join('; '));
  }
  var st = email_lockOf_(period, population, lockId);
  if (st.status !== PERIOD_STATUS.LOCKED || !st.lockId) throw new Error(period + ' x ' + population + ' is not LOCKED - send refused');
  var inPop = {};
  readObjects(TABS.PAYSLIP_REGISTER).forEach(function (r) {
    if (String(r.LOCK_ID) === st.lockId && String(r.POPULATION) === population) inPop[String(r.EMP_ID)] = true;
  });
  var log = readObjects(TABS.PAYSLIP_EMAIL_LOG);
  var already = {};
  log.forEach(function (l) { if (String(l.LOCK_ID) === st.lockId && String(l.STATUS) === 'SENT') already[String(l.EMP_ID)] = true; });
  var queued = log.filter(function (l) {
    return String(l.LOCK_ID) === st.lockId && String(l.STATUS) === 'QUEUED' && inPop[String(l.EMP_ID)];
  });
  var reserve = emailQuotaReserve_(control);
  var sent = 0, failed = 0, dupes = 0, stoppedForQuota = false;
  for (var i = 0; i < queued.length; i++) {
    var l = queued[i], eid = String(l.EMP_ID);
    if (already[eid]) { // never send the same payslip twice
      updateRows(TABS.PAYSLIP_EMAIL_LOG, [{ row: l._row, values: { STATUS: 'SKIPPED', ATTEMPTED_AT: nowIso_(), ERROR: 'already SENT' } }]);
      dupes++;
      continue;
    }
    if (MailApp.getRemainingDailyQuota() <= reserve) { stoppedForQuota = true; break; }
    var upd;
    try {
      var blob = DriveApp.getFileById(String(l.PDF_ID)).getBlob();
      MailApp.sendEmail({ to: String(l.TO_EMAIL), subject: emailSubject(period), body: emailBody_(period),
        attachments: [blob], name: 'Varsha Forgings HR' });
      upd = { STATUS: 'SENT', ATTEMPTED_AT: nowIso_(), ERROR: '' };
      already[eid] = true;
      sent++;
    } catch (e) {
      if (emailIsQuotaError_(e)) { stoppedForQuota = true; break; } // stays QUEUED; resumes after the quota resets
      upd = { STATUS: 'FAILED', ATTEMPTED_AT: nowIso_(), ERROR: String(e && e.message ? e.message : e) };
      failed++;
    }
    updateRows(TABS.PAYSLIP_EMAIL_LOG, [{ row: l._row, values: upd }]);
  }
  var remaining = queued.length - sent - failed - dupes;
  var summary = { period: period, population: population, lockId: st.lockId, sent: sent, failed: failed,
    remainingQueued: remaining, stoppedForQuota: stoppedForQuota };
  if (stoppedForQuota && remaining > 0) { emailScheduleResume_(period, population, st.lockId); summary.resumeScheduled = true; }
  else emailJobDone_(period, population, st.lockId);
  audit('PAYSLIP_EMAILS_SENT', period, population, summary);
  emailNotifyHr_(period, population, summary);
  return summary;
}
/** Time-trigger entry: remove its own trigger(s), then resume each stored job (a job that hits the quota again re-schedules itself). */
function continueEmails_() {
  emailTriggers_().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  var jobs = emailJobs_();
  emailSaveJobs_([]);
  var out = [];
  jobs.forEach(function (j) {
    try { out.push(sendQueuedEmailsOne_(j.period, j.population, j.lockId, true)); }
    catch (e) { audit('PAYSLIP_EMAIL_RESUME_FAILED', j.period, j.population, String(e && e.message ? e.message : e)); }
  });
  return out;
}
/** Menu passes only the period: with no population, handle each payslip population (errors reported per population). */
function emailEachPopulation_(fn, period, population, lockId) {
  if (population) return fn(period, population, lockId);
  var out = {};
  payslipPopulations().forEach(function (p) {
    try { out[p] = fn(period, p); } catch (e) { out[p] = { refused: String(e && e.message ? e.message : e) }; }
  });
  return out;
}
/** lockId (optional, needs a population): a supplementary (top-up) LOCK_ID instead of the population's main one. */
function queuePayslipEmails(period, population, lockId) { return emailEachPopulation_(queuePayslipEmailsOne_, period, population, lockId); }
function sendQueuedEmails(period, population, lockId) { return emailEachPopulation_(sendQueuedEmailsOne_, period, population, lockId); }
// ===== 60_Status.gs =====
/**
 * 60_Status.gs - payroll status engine (read-only). Answers "is every input for this period in?" per population.
 *
 * payrollStatusCompute(inp) is PURE (all sheet data passed in); payrollStatus(period) is the thin sheet reader.
 * The result is what the month-end digest (61_Notify.gs / 62_Reminders.gs) shows today, and what an October autopilot
 * (auto calculate / lock) can reuse: {period, ready, overall, populations:[{population, site, ready, items:[{key, ok, detail,
 * missing:[EMP_IDs]}]}]}. Nothing here writes to a sheet or changes calculation / readiness / approval / lock behaviour.
 *
 * Item keys use the FEED_STATUS feed names (FEED_LIST in 00_Config.gs): HOLIDAYS, CANTEEN, SOCIETY, ADVANCE, OT; the
 * other two are WORKING_DAYS (PAYROLL_PERIOD_CATEGORY) and ATTENDANCE (INPUT_ATTENDANCE).
 */
var STATUS_ITEM_KEYS = ['HOLIDAYS', 'WORKING_DAYS', 'ATTENDANCE', 'OT', 'CANTEEN', 'SOCIETY', 'ADVANCE'];
var STATUS_FIRST_MONTH_NOTE = 'no previous month to compare - HR confirms via Mark feed complete';
var STATUS_MAX_IDS = 10;
// ---------------------------------------------------------------- pure helpers
function status_id_(v) { return String(v == null ? '' : v).trim().toUpperCase(); }
function status_str_(v) { return String(v == null ? '' : v).trim(); }
/** blank / non-numeric -> NaN. */
function status_num_(v) {
  if (v === '' || v == null) return NaN;
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  var s = String(v).replace(/,/g, '').trim();
  return s === '' || isNaN(Number(s)) ? NaN : Number(s);
}
function status_inPeriod_(rows, col, period) {
  return (rows || []).filter(function (r) { return normalizePeriod(r[col]) === period; });
}
/** Up to STATUS_MAX_IDS ids, then ", +N more". */
function statusIdList(ids) {
  var a = ids || [];
  var head = a.slice(0, STATUS_MAX_IDS).join(', ');
  return a.length > STATUS_MAX_IDS ? head + ', +' + (a.length - STATUS_MAX_IDS) + ' more' : head;
}
function status_item_(key, ok, detail, missing) {
  return { key: key, ok: !!ok, detail: detail, missing: missing || [] };
}
function status_feedComplete_(feedStatus, feed) {
  var v = (feedStatus || {})[feed];
  if (v && typeof v === 'object') v = v.STATUS;
  return status_id_(v) === 'COMPLETE';
}
// ---------------------------------------------------------------- the items (pure)
function status_holidays_(inp) {
  var done = status_feedComplete_(inp.feedStatus, 'HOLIDAYS');
  return status_item_('HOLIDAYS', done, done ? 'HOLIDAYS feed COMPLETE' : 'HOLIDAYS feed not marked COMPLETE (HR OS > Month > Mark feed complete)');
}
function status_workingDays_(inp, pop) {
  var row = null;
  status_inPeriod_(inp.periodCat, 'PAYROLL_MONTH', inp.period).forEach(function (r) { if (!row && status_str_(r.PAYROLL_CATEGORY) === pop) row = r; });
  if (!row) return status_item_('WORKING_DAYS', false, 'no PAYROLL_PERIOD_CATEGORY row for ' + inp.period + ' (run Prepare month)');
  var wd = status_num_(row.WORKING_DAYS);
  if (!(wd > 0)) return status_item_('WORKING_DAYS', false, 'WORKING_DAYS not filled');
  if (wd > daysInMonth(inp.period)) return status_item_('WORKING_DAYS', false, 'WORKING_DAYS ' + wd + ' exceeds days in month');
  return status_item_('WORKING_DAYS', true, 'WORKING_DAYS=' + wd);
}
function status_attendance_(inp, popRoster) {
  var auto = inp.autoIds || {};
  var need = popRoster.filter(function (e) { return !auto[status_id_(e.EMP_ID)]; });
  var byEmp = {};
  status_inPeriod_(inp.attendance, 'PAYROLL_MONTH', inp.period).forEach(function (r) {
    var id = status_id_(r.EMP_ID);
    var numeric = !isNaN(status_num_(r.PRESENT_DAYS)) && status_num_(r.PRESENT_DAYS) >= 0;
    // a numeric row wins over a blank duplicate
    if (!byEmp[id] || (numeric && !byEmp[id].numeric)) byEmp[id] = { row: r, numeric: numeric };
  });
  var missing = [], approved = 0, pending = 0;
  need.forEach(function (e) {
    var hit = byEmp[status_id_(e.EMP_ID)];
    if (!hit || !hit.numeric) { missing.push(String(e.EMP_ID).trim()); return; }
    if (status_id_(hit.row.APPROVAL_STATUS) === 'APPROVED') approved++; else pending++;
  });
  var have = need.length - missing.length;
  var detail = have + '/' + need.length + ' attendance entered (' + approved + ' APPROVED, ' + pending + ' PENDING)';
  if (Object.keys(auto).length && popRoster.length !== need.length) detail += '; ' + (popRoster.length - need.length) + ' automatic';
  if (missing.length) detail += '; missing ' + missing.length;
  return status_item_('ATTENDANCE', missing.length === 0, detail, missing);
}
/**
 * OT: synced for the period (OT_PENDING_<period> written by Sync OT - it is written even when the source is empty - or
 * INPUT_OT holds normalizer / HR_MANUAL rows of the period) and no pending (undecided) OT events in the OT window for the
 * population. The pending count is the one Sync OT stored (nothing external is re-read here). Events of unknown EMP_IDs
 * (stored under UNKNOWN) count against every population, exactly as readiness does. All populations are checked: every
 * category's calculation reads OT hours.
 */
function status_ot_(inp, pop) {
  var raw = inp.otPendingRaw, parsed = null, stored = raw !== undefined && raw !== null && String(raw).trim() !== '';
  if (stored) { try { parsed = JSON.parse(String(raw)); } catch (e) { parsed = null; } }
  var hasRows = (inp.otRows || []).some(function (r) {
    if (normalizePeriod(r.PAYROLL_MONTH) !== inp.period) return false;
    return status_str_(r.NORMALIZER_VERSION) !== '' || status_id_(r.SOURCE_REF) === 'HR_MANUAL';
  });
  if (!stored && !hasRows) return status_item_('OT', false, 'OT not synced for ' + inp.period + ' (HR OS > Month > Sync OT)');
  if (stored && (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))) {
    return status_item_('OT', false, 'OT pending record unreadable - run Sync OT again');
  }
  var pend = stored ? Number(parsed[pop] || 0) + Number(parsed.UNKNOWN || 0) : 0;
  if (!isFinite(pend)) pend = 0;
  if (pend > 0) return status_item_('OT', false, pend + ' OT request(s) still waiting for a manager decision');
  return status_item_('OT', true, stored ? 'OT synced, none pending' : 'OT rows present; Sync OT not run since (pending unknown)');
}
/**
 * Feed specs for the "same people as last month" rule. counted(row) = the row counts in the calculation; present(row) = the
 * row is an entry for the employee (a 0 amount counts). CANTEEN counts VALID (or blank status) rows, SOCIETY / ADVANCE
 * APPROVED rows; a not-yet-approved SOCIETY / ADVANCE row still proves the entry exists (it is listed as PENDING).
 */
var STATUS_PREV_FEEDS = [
  { key: 'CANTEEN', rows: 'canteenRows', counted: function (r) { var s = status_id_(r.STATUS); return s === '' || s === 'VALID'; },
    present: function (r) { return status_id_(r.STATUS) !== 'EXCEPTION'; } },
  { key: 'SOCIETY', rows: 'societyRows', counted: function (r) { return status_id_(r.APPROVAL_STATUS) === 'APPROVED'; },
    present: function () { return true; } },
  { key: 'ADVANCE', rows: 'advanceRows', counted: function (r) { return status_id_(r.APPROVAL_STATUS) === 'APPROVED'; },
    present: function () { return true; }, balanceCol: 'CLOSING_BALANCE_INR' }
];
function status_prevFeed_(inp, spec, popRoster) {
  var prev = engine_prevPeriod(inp.period);
  var all = inp[spec.rows] || [];
  var prevCounted = status_inPeriod_(all, 'PAYROLL_MONTH', prev).filter(spec.counted);
  var marked = status_feedComplete_(inp.feedStatus, spec.key);
  if (!prevCounted.length) {
    return { key: spec.key, ok: marked, detail: STATUS_FIRST_MONTH_NOTE + (marked ? ' (marked COMPLETE)' : ' (not yet marked COMPLETE)'), missing: [],
      firstMonth: true };
  }
  var expected = {};
  prevCounted.forEach(function (r) { expected[status_id_(r.EMP_ID)] = true; });
  if (spec.balanceCol) {
    // anyone whose latest earlier APPROVED entry still shows money outstanding is expected to have a row again
    var latest = {};
    all.forEach(function (r) {
      var p = normalizePeriod(r.PAYROLL_MONTH);
      if (!p || p >= inp.period || !spec.counted(r)) return;
      var id = status_id_(r.EMP_ID);
      if (!latest[id] || p >= latest[id].p) latest[id] = { p: p, r: r };
    });
    Object.keys(latest).forEach(function (id) { if (status_num_(latest[id].r[spec.balanceCol]) > 0) expected[id] = true; });
  }
  var have = {}, pendingCount = 0;
  status_inPeriod_(all, 'PAYROLL_MONTH', inp.period).forEach(function (r) {
    if (!spec.present(r)) return;
    var id = status_id_(r.EMP_ID);
    if (!have[id]) { have[id] = true; if (!spec.counted(r)) pendingCount++; }
  });
  var exp = 0, missing = [];
  popRoster.forEach(function (e) {
    var id = status_id_(e.EMP_ID);
    if (!expected[id]) return;
    exp++;
    if (!have[id]) missing.push(String(e.EMP_ID).trim());
  });
  var detail = (exp - missing.length) + '/' + exp + ' expected entries in (same people as ' + prev + ')';
  if (pendingCount) detail += '; ' + pendingCount + ' not yet approved';
  if (missing.length) detail += '; missing ' + missing.length;
  return { key: spec.key, ok: missing.length === 0, detail: detail, missing: missing, firstMonth: false };
}
/**
 * PURE core. inp = {period, populations:[{code, site}], roster:[{EMP_ID, PAYROLL_CATEGORY}] (period roster), autoIds:{ID:true},
 * feedStatus:{FEED:'COMPLETE'|'OPEN'}, periodCat, attendance, otPendingRaw, otRows, canteenRows, societyRows, advanceRows}
 * (row arrays are whole tabs; they are filtered by period here).
 */
function payrollStatusCompute(inp) {
  parsePeriod(inp.period);
  var pops = (inp.populations || []).map(function (p) {
    var popRoster = (inp.roster || []).filter(function (e) { return status_str_(e.PAYROLL_CATEGORY) === p.code; });
    var items = [status_holidays_(inp), status_workingDays_(inp, p.code), status_attendance_(inp, popRoster), status_ot_(inp, p.code)];
    STATUS_PREV_FEEDS.forEach(function (spec) { items.push(status_prevFeed_(inp, spec, popRoster)); });
    items.forEach(function (it) { delete it.firstMonth; });
    var ready = items.every(function (it) { return it.ok; });
    return { population: p.code, site: p.site || '', employees: popRoster.length, ready: ready, items: items };
  });
  var notReady = pops.filter(function (p) { return !p.ready; }).map(function (p) { return p.population; });
  var ready = pops.length > 0 && notReady.length === 0;
  return { period: inp.period, ready: ready, overall: { ready: ready, populations: pops.length, notReady: notReady }, populations: pops };
}
// ---------------------------------------------------------------- digest text (pure)
var STATUS_TICK = '✅', STATUS_WAIT = '⏳';
/**
 * Plain-text digest of a payrollStatusCompute result. opts.onlyKeys = ['ATTENDANCE'] limits the items, opts.sites = ['VFL']
 * limits the populations, opts.onlyOpen drops populations that are already ok for the shown items.
 */
function statusDigestText(st, opts) {
  opts = opts || {};
  var lines = ['Payroll inputs for ' + st.period + (st.ready ? ' - all received' : '')];
  var shown = 0;
  st.populations.forEach(function (p) {
    if (opts.sites && opts.sites.indexOf(p.site) < 0) return;
    var items = p.items.filter(function (it) { return !opts.onlyKeys || opts.onlyKeys.indexOf(it.key) >= 0; });
    if (opts.onlyOpen && items.every(function (it) { return it.ok; })) return;
    shown++;
    lines.push('');
    lines.push(p.population + ' (' + p.employees + ' employees)');
    items.forEach(function (it) {
      if (it.ok) { lines.push(STATUS_TICK + ' ' + it.key + ' - ' + it.detail); return; }
      lines.push(STATUS_WAIT + ' ' + it.key + ' - ' + it.detail + (it.missing.length ? ' [' + statusIdList(it.missing) + ']' : ''));
    });
  });
  return { text: lines.join('\n'), populationsShown: shown };
}
/** Pure. The payroll period the month-end digest is about on an ISO date = the PREVIOUS calendar month; day 1..10 only, else ''. */
function statusDigestPeriod(todayIso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(todayIso || ''));
  if (!m) return '';
  var day = +m[3];
  if (day < 1 || day > 10) return '';
  return engine_prevPeriod(m[1] + '-' + m[2]);
}
/** Pure. The period "Payroll status" offers by default (previous calendar month of the ISO date), clamped to the minimum. */
function statusDefaultPeriod(todayIso, minPeriod) {
  var m = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(todayIso || ''));
  var p = m ? engine_prevPeriod(m[1] + '-' + m[2]) : (minPeriod || HROS_MIN_PERIOD_FLOOR);
  return minPeriod && p < minPeriod ? minPeriod : p;
}
// ---------------------------------------------------------------- sheet reader
function status_readOpt_(name) { return getSheet(name) ? readObjects(name) : []; }
/** ISO date of today in the script time zone. */
function status_todayIso_() { return Utilities.formatDate(new Date(), HROS_TZ, 'yyyy-MM-dd'); }
/** Reads the sheets and returns payrollStatusCompute(...) for the period (no writes). */
function payrollStatus(period) {
  guardPeriod_(period);
  var ctl = getSheet(TABS.PAYROLL_CONTROL) ? readControlMap() : {};
  var fs = {};
  status_inPeriod_(status_readOpt_(TABS.FEED_STATUS), 'PERIOD', period).forEach(function (r) {
    var f = status_id_(r.FEED);
    if (f) fs[f] = status_id_(r.STATUS);
  });
  var prev = engine_prevPeriod(period);
  function twoPeriods(tab) {
    return status_readOpt_(tab).filter(function (r) { var p = normalizePeriod(r.PAYROLL_MONTH); return p && p <= period; });
  }
  return payrollStatusCompute({
    period: period,
    populations: categoryList().map(function (e) { return { code: e.code, site: e.site }; }),
    roster: buildRoster(period),
    autoIds: parseIdSet_(ctl.AUTO_FULL_ATTENDANCE_EMP_IDS),
    feedStatus: fs,
    periodCat: status_inPeriod_(status_readOpt_(TABS.PAYROLL_PERIOD_CATEGORY), 'PAYROLL_MONTH', period),
    attendance: status_inPeriod_(status_readOpt_(TABS.INPUT_ATTENDANCE), 'PAYROLL_MONTH', period),
    otPendingRaw: ctl['OT_PENDING_' + period],
    otRows: status_inPeriod_(status_readOpt_(TABS.INPUT_OT), 'PAYROLL_MONTH', period),
    canteenRows: twoPeriods(TABS.INPUT_CANTEEN),
    societyRows: twoPeriods(TABS.INPUT_SOCIETY),
    advanceRows: twoPeriods(TABS.INPUT_ADVANCE),
    prevPeriod: prev
  });
}
// ===== 61_Notify.gs =====
/**
 * 61_Notify.gs - alerts: Telegram first, email (MailApp) as the fallback; stage notifications for the payroll flow.
 *
 * Secrets: the bot token lives ONLY in Script Properties (TELEGRAM_BOT_TOKEN), never in a sheet and never in a log / error text.
 * People: TELEGRAM_CHATS (CHAT_ID, NAME, USERNAME, FIRST_SEEN, EMAIL, ACTIVE). Anyone who presses Start in the bot is recorded
 * with a blank EMAIL; the chat is linked to a person either by the owner typing the email in the sheet, or by the person
 * sending their own work email to the bot - accepted only for a known HR OS recipient email not already linked to another chat
 * (telegramPlanEmailLinks). An unmapped chat never gets payroll data.
 * No webhook is used: telegramPoll_() pulls getUpdates, on demand (menu "Telegram: refresh chats", via telegramPollUpdates_())
 * and automatically every 5 minutes once reminder triggers are installed (62_Reminders.gs, via telegramPollUpdatesTrigger_()) -
 * so pressing Start registers a person within about 5 minutes without the owner doing anything.
 *
 * Message rule: short, totals per population are fine, never a figure of an individual. AUDIT_LOG gets subject + channel + ok only.
 */
var TELEGRAM_TOKEN_PROP = 'TELEGRAM_BOT_TOKEN';
var TELEGRAM_OFFSET_PROP = 'TELEGRAM_UPDATE_OFFSET';
var TELEGRAM_API_ = 'https://api.telegram.org/bot';
var TELEGRAM_MAX_TEXT = 3800;
var TELEGRAM_START_REPLY = 'Registered. Now send me your work email address (just the address, nothing else) to receive HR OS alerts.';
var TELEGRAM_REPEAT_REPLY = "You're registered. If alerts aren't reaching you yet, send me your work email address (just the address, nothing else).";
var TELEGRAM_NOT_RECIPIENT_REPLY = 'This email is not an HR OS recipient - ask the payroll owner.';
var TELEGRAM_TAKEN_REPLY = 'This email is already linked to another chat - ask the payroll owner.';
// ---------------------------------------------------------------- pure helpers
/** Pure. "a@x.com, B@y.com; c@z" -> ['a@x.com','b@y.com'] (lower-cased, deduplicated, must contain @). */
function notifyEmailList(v) {
  var seen = {}, out = [];
  (Array.isArray(v) ? v : String(v == null ? '' : v).split(/[\s,;]+/)).forEach(function (x) {
    x = String(x == null ? '' : x).trim().toLowerCase();
    if (x && x.indexOf('@') > 0 && !seen[x]) { seen[x] = true; out.push(x); }
  });
  return out;
}
/** Pure. TELEGRAM_CHATS rows -> {email: [chatId,...]} for ACTIVE rows with an EMAIL (ACTIVE blank counts as Y; only N switches off). */
function notifyChatMap(rows) {
  var map = {};
  (rows || []).forEach(function (r) {
    var email = String(r.EMAIL == null ? '' : r.EMAIL).trim().toLowerCase();
    var chat = String(r.CHAT_ID == null ? '' : r.CHAT_ID).trim();
    if (!email || !chat) return;
    if (String(r.ACTIVE == null ? '' : r.ACTIVE).trim().toUpperCase() === 'N') return;
    (map[email] = map[email] || []);
    if (map[email].indexOf(chat) < 0) map[email].push(chat);
  });
  return map;
}
/**
 * Pure. getUpdates result array + known chat ids -> {offset, newChats:[{chatId,name,username}], replyTo:[chatId], repeatTo:[chatId]}.
 * Only a private chat is looked at. A chat not yet known that sends /start (or /start@bot ...) is recorded and goes in
 * replyTo; a chat already known (passed in, or recorded earlier in this same batch) that sends /start again goes in
 * repeatTo instead (no new row, a different short reply, and only once per batch even if it sends /start several times).
 * Every update advances the offset regardless.
 */
function telegramPlanUpdates(updates, knownChatIds, prevOffset) {
  var preKnown = {};
  (knownChatIds || []).forEach(function (id) { preKnown[String(id)] = true; });
  var known = {};
  Object.keys(preKnown).forEach(function (id) { known[id] = true; });
  var offset = prevOffset || 0, newChats = [], repeatTo = [], seenRepeat = {};
  (updates || []).forEach(function (u) {
    if (u && typeof u.update_id === 'number' && u.update_id + 1 > offset) offset = u.update_id + 1;
    var m = u && u.message;
    if (!m || !m.chat || m.chat.type !== 'private') return;
    if (!/^\/start(@\w+)?(\s|$)/i.test(String(m.text || '').trim())) return;
    var id = String(m.chat.id);
    if (preKnown[id]) {
      if (!seenRepeat[id]) { seenRepeat[id] = true; repeatTo.push(id); }
      return;
    }
    if (known[id]) return; // already registered earlier in this same batch - nothing more to do
    known[id] = true;
    var name = [m.chat.first_name, m.chat.last_name].filter(function (x) { return x; }).join(' ');
    newChats.push({ chatId: id, name: name, username: m.chat.username ? '@' + m.chat.username : '' });
  });
  return { offset: offset, newChats: newChats, replyTo: newChats.map(function (c) { return c.chatId; }), repeatTo: repeatTo };
}
/**
 * Pure. Every email HR OS sends alerts to, from the PAYROLL_CONTROL map: HR / Accounts / owner approvers and all
 * REGISTER_ENTRY_EMAILS[_<SITE>] lists. Lower-cased, deduplicated.
 */
function notifyKnownRecipients(ctl) {
  var raw = [];
  Object.keys(ctl || {}).forEach(function (k) {
    if (k === 'HR_APPROVER_EMAIL' || k === 'ACCOUNTS_APPROVER_EMAIL' || k === 'OWNER_APPROVER_EMAIL' || k.indexOf('REGISTER_ENTRY_EMAILS') === 0) raw.push(ctl[k]);
  });
  return notifyEmailList(raw.join(' '));
}
/**
 * Pure. A known chat with a blank EMAIL that sends a single email address is linked to it, only when the address is in
 * recipients (notifyKnownRecipients) and no other TELEGRAM_CHATS row (any ACTIVE state) already has it.
 * updates = getUpdates result; chatRows = TELEGRAM_CHATS rows; recipients = lower-case emails.
 * @returns {{links:[{chatId,email}], replies:[{chatId,text}]}}
 */
function telegramPlanEmailLinks(updates, chatRows, recipients) {
  var allowed = {}, taken = {}, blank = {}, links = [], replies = [];
  (recipients || []).forEach(function (e) { allowed[String(e).trim().toLowerCase()] = true; });
  (chatRows || []).forEach(function (r) {
    var id = String(r.CHAT_ID == null ? '' : r.CHAT_ID).trim(), email = String(r.EMAIL == null ? '' : r.EMAIL).trim().toLowerCase();
    if (email) taken[email] = id; else if (id) blank[id] = true;
  });
  (updates || []).forEach(function (u) {
    var m = u && u.message;
    if (!m || !m.chat || m.chat.type !== 'private') return;
    var id = String(m.chat.id), text = String(m.text || '').trim();
    if (!blank[id] || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(text)) return;
    var email = text.toLowerCase();
    if (!allowed[email]) { replies.push({ chatId: id, text: TELEGRAM_NOT_RECIPIENT_REPLY }); return; }
    if (taken[email] && taken[email] !== id) { replies.push({ chatId: id, text: TELEGRAM_TAKEN_REPLY }); return; }
    taken[email] = id; delete blank[id];
    links.push({ chatId: id, email: email });
    replies.push({ chatId: id, text: 'Linked to ' + email + '. You will now receive HR OS alerts.' });
  });
  return { links: links, replies: replies };
}
// ---------------------------------------------------------------- token / Telegram API
function notify_props_() { return PropertiesService.getScriptProperties(); }
function notify_token_() {
  try { return String(notify_props_().getProperty(TELEGRAM_TOKEN_PROP) || '').trim(); } catch (e) { return ''; }
}
/** Calls a Bot API method. Never throws, never returns the token / URL: {ok, status, result, error}. */
function telegramApi_(token, method, payload) {
  try {
    var resp = UrlFetchApp.fetch(TELEGRAM_API_ + token + '/' + method, { method: 'post', contentType: 'application/json',
      payload: JSON.stringify(payload || {}), muteHttpExceptions: true });
    var status = resp.getResponseCode(), body = null;
    try { body = JSON.parse(resp.getContentText()); } catch (e1) { body = null; }
    var ok = status >= 200 && status < 300 && !!body && body.ok === true;
    return { ok: ok, status: status, result: body ? body.result : null, error: ok ? '' : ('HTTP ' + status + (body && body.description ? ' ' + body.description : '')) };
  } catch (e) {
    return { ok: false, status: 0, result: null, error: 'fetch failed' };
  }
}
// ---------------------------------------------------------------- chats registry
function notify_chatRows_() { return getSheet(TABS.TELEGRAM_CHATS) ? readObjects(TABS.TELEGRAM_CHATS) : []; }
/**
 * Shared core for both the manual menu refresh and the automatic 5-minute trigger: pulls pending bot updates
 * (getUpdates, stored offset, no webhook), records every new /start chat in TELEGRAM_CHATS (EMAIL blank, ACTIVE Y),
 * replies once to each new chat, and once more (a different, shorter message) to a chat that already exists but sends
 * /start again. A chat that sends its work email is linked to it when allowed (telegramPlanEmailLinks). Throws if there is no token yet or getUpdates fails - callers decide how to handle that.
 * Returns {updates, newChats, names}.
 */
function telegramPoll_() {
  var token = notify_token_();
  if (!token) throw new Error('No Telegram bot token yet (HR OS > Alerts > Telegram: set bot token)');
  var props = notify_props_();
  var prevOffset = parseInt(props.getProperty(TELEGRAM_OFFSET_PROP) || '0', 10) || 0;
  var req = { timeout: 0, allowed_updates: ['message'] };
  if (prevOffset > 0) req.offset = prevOffset;
  var res = telegramApi_(token, 'getUpdates', req);
  if (!res.ok) throw new Error('Telegram getUpdates failed: ' + res.error);
  var updates = Array.isArray(res.result) ? res.result : [];
  var sheet = ensureSheet(TABS.TELEGRAM_CHATS);
  ensureHeaders(sheet, TELEGRAM_CHAT_HEADERS);
  var known = notify_chatRows_().map(function (r) { return String(r.CHAT_ID).trim(); });
  var plan = telegramPlanUpdates(updates, known, prevOffset);
  if (plan.newChats.length) {
    appendObjects(sheet, plan.newChats.map(function (c) {
      return { CHAT_ID: c.chatId, NAME: c.name, USERNAME: c.username, FIRST_SEEN: nowIso_(), EMAIL: '', ACTIVE: 'Y' };
    }), { textHeaders: ['CHAT_ID'] });
  }
  var linkPlan = telegramPlanEmailLinks(updates, notify_chatRows_(), notifyKnownRecipients(readControlMap()));
  if (linkPlan.links.length) {
    var rowOf = {};
    notify_chatRows_().forEach(function (r) { rowOf[String(r.CHAT_ID).trim()] = r._row; });
    updateRows(sheet, linkPlan.links.map(function (l) { return { row: rowOf[l.chatId], values: { EMAIL: l.email } }; }));
    linkPlan.links.forEach(function (l) { audit('TELEGRAM_LINK', '', '', { chatId: l.chatId, email: l.email }); });
  }
  // the offset is stored after the rows are written: a failed write re-reads the same updates next time (no chat is lost)
  if (plan.offset > prevOffset) props.setProperty(TELEGRAM_OFFSET_PROP, String(plan.offset));
  plan.replyTo.forEach(function (chatId) { telegramApi_(token, 'sendMessage', { chat_id: chatId, text: TELEGRAM_START_REPLY }); });
  plan.repeatTo.forEach(function (chatId) { telegramApi_(token, 'sendMessage', { chat_id: chatId, text: TELEGRAM_REPEAT_REPLY }); });
  linkPlan.replies.forEach(function (r) { telegramApi_(token, 'sendMessage', { chat_id: r.chatId, text: r.text }); });
  return { updates: updates.length, newChats: plan.newChats.length, names: plan.newChats.map(function (c) { return c.name || c.username || c.chatId; }) };
}
/** Manual version (menu "Telegram: refresh chats"): same polling as telegramPoll_(), plus an audit row for the click. */
function telegramPollUpdates_() {
  var out = telegramPoll_();
  audit('TELEGRAM_REFRESH', '', '', { updates: out.updates, newChats: out.newChats });
  return out;
}
/**
 * Automatic version (62_Reminders.gs installs this on a 5-minute time trigger): the same polling as telegramPoll_(),
 * but silent and safe for a trigger nobody is watching - no bot token yet is not an error (returns quietly), and any
 * other failure (network, Telegram API, sheet write) is caught and written to AUDIT_LOG instead of breaking the trigger.
 */
function telegramPollUpdatesTrigger_() {
  if (!notify_token_()) return;
  try {
    telegramPoll_();
  } catch (e) {
    try { audit('TELEGRAM_POLL_ERROR', '', '', String(e && e.message ? e.message : e)); } catch (e2) { /* the log never blocks the trigger */ }
  }
}
// ---------------------------------------------------------------- notify_
function notify_audit_(subject, channel, ok, to) {
  try { audit('NOTIFY', '', '', { subject: String(subject).slice(0, 120), channel: channel, ok: !!ok, to: to }); } catch (e) { /* the log never blocks an alert */ }
}
function notify_email_(email, subject, text) {
  if (typeof MailApp === 'undefined') return false; // not running inside Apps Script
  try { MailApp.sendEmail({ to: email, subject: subject, body: text }); return true; } catch (e) { return false; }
}
/**
 * Sends subject + text to each email: Telegram to its mapped ACTIVE chat(s) when a token exists, otherwise (no token, no
 * mapped chat, or every Telegram send failed) an email via MailApp. Never throws. Returns [{to, channel:'TELEGRAM'|'EMAIL'|'NONE', ok}].
 */
function notify_(emails, subject, text) {
  var out = [];
  try {
    var list = notifyEmailList(emails);
    if (!list.length) return out;
    var token = notify_token_(), chats = {};
    if (token) { try { chats = notifyChatMap(notify_chatRows_()); } catch (e0) { chats = {}; } }
    var body = String(text == null ? '' : text);
    var tgText = (subject ? subject + '\n' : '') + body;
    if (tgText.length > TELEGRAM_MAX_TEXT) tgText = tgText.slice(0, TELEGRAM_MAX_TEXT) + '...';
    list.forEach(function (email) {
      var done = false, tried = false;
      (token && chats[email] ? chats[email] : []).forEach(function (chatId) {
        tried = true;
        var r = telegramApi_(token, 'sendMessage', { chat_id: chatId, text: tgText });
        if (r.ok) done = true;
      });
      if (tried) notify_audit_(subject, 'TELEGRAM', done, email);
      if (done) { out.push({ to: email, channel: 'TELEGRAM', ok: true }); return; }
      if (typeof MailApp === 'undefined') { out.push({ to: email, channel: 'NONE', ok: false }); return; }
      var ok = notify_email_(email, subject, body);
      notify_audit_(subject, 'EMAIL', ok, email);
      out.push({ to: email, channel: 'EMAIL', ok: ok });
    });
  } catch (e) { /* notify_ never throws */ }
  return out;
}
// ---------------------------------------------------------------- owner-only menu actions
function notify_requireOwner_() {
  var owner = getOwnerApproverEmail().toLowerCase(), user = auditUser_().toLowerCase();
  if (!owner) throw new Error('OWNER_APPROVER_EMAIL is not set in PAYROLL_CONTROL');
  if (user !== owner) throw new Error('Owner only: log in as OWNER_APPROVER_EMAIL (' + owner + ')');
  return user;
}
/** Validates the token with getMe, then stores it in Script Properties. The token is never logged or echoed. */
function telegramSetToken(token) {
  notify_requireOwner_();
  token = String(token == null ? '' : token).trim();
  if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) throw new Error('That does not look like a bot token (from @BotFather: 123456:ABC...)');
  var me = telegramApi_(token, 'getMe', {});
  if (!me.ok) throw new Error('Telegram did not accept the token (' + me.error + '). Nothing was saved.');
  notify_props_().setProperty(TELEGRAM_TOKEN_PROP, token);
  audit('TELEGRAM_TOKEN_SET', '', '', { bot: me.result && me.result.username ? '@' + me.result.username : '' });
  return 'Bot token saved' + (me.result && me.result.username ? ' (bot @' + me.result.username + ')' : '') + '. Now ask each person to open the bot and press Start.';
}
function telegramRefreshChats() {
  notify_requireOwner_();
  var r = telegramPollUpdates_();
  return r.newChats + ' new chat(s) registered' + (r.names.length ? ': ' + r.names.join(', ') : '') + '. ' + r.updates +
    ' update(s) read.\nType each person\'s email in the EMAIL column of TELEGRAM_CHATS to link them.';
}
/** Sends a test message to the logged-in user (Telegram when linked, else email) and says which channel was used. */
function telegramSendTestToMe() {
  var me = auditUser_();
  if (!me || me === 'unknown') throw new Error('Cannot determine your email');
  var res = notify_([me], 'HR OS test message', 'HR OS alerts work. This is a test.');
  var r = res[0];
  if (!r) return 'Nothing was sent.';
  var why = r.channel === 'EMAIL' && notify_token_() ? ' (your chat is not linked yet: type your email in TELEGRAM_CHATS)' : '';
  return (r.ok ? 'Sent via ' : 'FAILED via ') + r.channel + ' to ' + r.to + why;
}
// ---------------------------------------------------------------- stage notifications
function stage_fmt_(n) {
  var x = Number(n);
  return isFinite(x) ? x.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '0.00';
}
/** Kill switch: PAYROLL_CONTROL STAGE_NOTIFICATIONS = N turns the stage messages off (anything else = on). */
function stage_enabled_() {
  return String(getControl('STAGE_NOTIFICATIONS', 'Y')).trim().toUpperCase() !== 'N';
}
/** Pure. One stage message: {subject, text, to:[roles]} for kind CALC | HR_APPROVED | ACCOUNTS_APPROVED | LOCKED. */
function stageMessage(kind, d) {
  var pop = d.population || '', per = d.period;
  if (kind === 'CALC') {
    var lines = (d.populations || []).map(function (s) {
      return s.population + ': ' + s.payable + ' employees, ' + (s.held || []).length + ' on hold, total net ' + stage_fmt_(s.totalNet);
    });
    return { subject: 'Payroll draft ready - ' + per, text: 'Draft calculated for ' + per + '.\n' + lines.join('\n') + '\nNext: review and HR approve.', to: ['HR'] };
  }
  var head = pop + ' ' + per + ': ' + d.employees + ' employees, ' + (d.held || 0) + ' on hold, total net ' + stage_fmt_(d.net) + '.';
  if (kind === 'HR_APPROVED') return { subject: 'HR approved - ' + pop + ' ' + per, text: 'HR approved. ' + head + '\nNext: Accounts approve.', to: ['ACCOUNTS'] };
  if (kind === 'ACCOUNTS_APPROVED') return { subject: 'Accounts approved - ' + pop + ' ' + per, text: 'Accounts approved. ' + head + '\nNext: lock the period.', to: ['HR', 'OWNER'] };
  if (kind === 'LOCKED') return { subject: 'Locked - ' + pop + ' ' + per, text: 'Locked. ' + head + '\nNext: generate payslips.', to: ['HR'] };
  return null;
}
function stage_recipients_(roles) {
  var out = [];
  roles.forEach(function (r) {
    if (r === 'HR') out.push(getControl('HR_APPROVER_EMAIL', ''));
    else if (r === 'ACCOUNTS') out.push(getControl('ACCOUNTS_APPROVER_EMAIL', ''));
    else if (r === 'OWNER') out.push(getOwnerApproverEmail());
  });
  return notifyEmailList(out);
}
/** Payable rows -> {employees, net}. Uses the engine's payable-row filter (held rows are not payable). */
function stage_totals_(rows) {
  var pay = engine_payableRows_(rows || []);
  return { employees: pay.length, net: engine_sum_(pay, 'NET_PAY') };
}
/**
 * The hook the payroll actions call AFTER their work is done. Wraps EVERYTHING in try/catch: a failing notification can
 * never fail, slow down by more than a send, or roll back the payroll action. d carries what the action already computed:
 * CALC {period, populations: calculateDraft summaries}; HR_APPROVED / ACCOUNTS_APPROVED {period, population, calc} (engine result);
 * LOCKED {period, population, rows (the PAYROLL_LOCKED rows), held}.
 */
function stageNotifySafe_(kind, d) {
  try {
    if (!stage_enabled_()) return null;
    var data = { period: d.period, population: d.population };
    if (kind === 'CALC') data.populations = d.populations;
    else if (kind === 'LOCKED') { var t = stage_totals_(d.rows); data.employees = t.employees; data.net = t.net; data.held = (d.held || []).length; }
    else { var t2 = stage_totals_(d.calc && d.calc.rows); data.employees = t2.employees; data.net = t2.net; data.held = d.calc && d.calc.held ? d.calc.held.length : 0; }
    var msg = stageMessage(kind, data);
    if (!msg) return null;
    return notify_(stage_recipients_(msg.to), msg.subject, msg.text);
  } catch (e) {
    return null;
  }
}
// ===== 62_Reminders.gs =====
/**
 * 62_Reminders.gs - time-driven alerts: daily attendance reminder (11:00) + escalation (14:00), month-end input digest
 * (11:05, day 1-10), and automatic Telegram chat registration (every 5 minutes, see telegramPollUpdatesTrigger_ in
 * 61_Notify.gs) so a person who presses Start on the bot is recorded without the owner clicking anything. Nothing here
 * runs until the owner installs the triggers (HR OS > Alerts > Install reminder triggers).
 * Apps Script time triggers fire inside the hour asked for (atHour) within about +-15 minutes of nearMinute, not to the second;
 * an everyMinutes(5) trigger fires roughly every 5 minutes, not on the clock's :00/:05/:10.
 */
var REMINDER_HANDLERS = {
  dailyAttendanceReminder: { hour: 11, minute: 0 },
  dailyAttendanceEscalation: { hour: 14, minute: 0 },
  inputDigest: { hour: 11, minute: 5 },
  telegramPollUpdatesTrigger_: { everyMinutes: 5 }
};
/**
 * Apps Script allows 20 triggers per user per script. The HR OS form-submit trigger keeps its own conservative cap
 * (ATT_MAX_TRIGGERS, which does not count these four); the reminder/alert triggers are checked against the platform limit.
 */
var HROS_PLATFORM_MAX_TRIGGERS = 20;
var REMINDER_FROM_DEFAULT = '2026-10-01';
var DIGEST_DONE_PROP_PREFIX = 'DIGEST_ALL_READY_SENT_';
/**
 * VFL runs a 24-hour "shift day" 07:00 -> 07:00 the next calendar day (e.g. shift-day "6 Oct" = 6 Oct 07:00 to
 * 7 Oct 07:00); the daily attendance form's Date field holds the shift-day's START date. At 11:00 / 14:00 on
 * calendar day D the shift-day that just finished is D-1 (it ended at 07:00 today) - that is the one to check and
 * remind about; shift-day D has barely started and can never be complete yet.
 */
var REMINDER_SITE_NAMES = { VFL: 'VFL Waluj', PUNE: 'Pune' };
var REMINDER_MONTH_ABBR_ = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function reminderHandlerNames_() { return Object.keys(REMINDER_HANDLERS); }
/** The shift-day to check/remind about, given today's calendar date: yesterday. */
function reminderShiftDay_(todayIso) { return leave_addDays_(todayIso, -1); }
/** 'YYYY-MM-DD' -> 'DD-Mon' (e.g. '2026-10-06' -> '06-Oct'). */
function reminderFmtDMon_(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  return m[3] + '-' + REMINDER_MONTH_ABBR_[+m[2] - 1];
}
/** 'YYYY-MM-DD' -> 'DD-Mon-YYYY' (e.g. '2026-10-06' -> '06-Oct-2026'). */
function reminderFmtDMonYYYY_(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  return m[3] + '-' + REMINDER_MONTH_ABBR_[+m[2] - 1] + '-' + m[1];
}
/** Display name for a reminder message ("VFL Waluj" / "Pune"); falls back to the site code itself. */
function reminderSiteName_(site) { return REMINDER_SITE_NAMES[site] || site; }
/** The plain-text sentence naming the shift-day and its 07:00-07:00 boundary, e.g.
 * "Daily attendance for VFL Waluj not received for shift-day 06-Oct-2026 (07:00 06-Oct to 07:00 07-Oct)." */
function reminderShiftDayText_(site, shiftDate) {
  return 'Daily attendance for ' + reminderSiteName_(site) + ' not received for shift-day ' + reminderFmtDMonYYYY_(shiftDate) +
    ' (07:00 ' + reminderFmtDMon_(shiftDate) + ' to 07:00 ' + reminderFmtDMon_(leave_addDays_(shiftDate, 1)) + ').';
}
// ---------------------------------------------------------------- pure
/**
 * Pure. What to do for one site on one date. args: {site, date, from (ISO, PAYROLL_CONTROL DAILY_REMINDER_FROM), weeklyOff
 * (SUN..SAT), holidays (HOLIDAY_CALENDAR rows), dailyRows (ATTENDANCE_DAILY rows), hasPopulations}.
 * Returns {site, action:'SEND'|'SKIP', reason}. A daily response counts when ATTENDANCE_DAILY has any row for the site and date.
 */
function reminderDecision(a) {
  if (!a.hasPopulations) return { site: a.site, action: 'SKIP', reason: 'no active population at this site' };
  if (!a.from || a.date < a.from) return { site: a.site, action: 'SKIP', reason: 'before DAILY_REMINDER_FROM ' + (a.from || '(blank)') };
  if (weekdayOf(a.date) === a.weeklyOff) return { site: a.site, action: 'SKIP', reason: 'weekly off' };
  if (isPaidHoliday_(a.holidays, a.date, a.site)) return { site: a.site, action: 'SKIP', reason: 'paid holiday' };
  var got = (a.dailyRows || []).some(function (r) {
    return toIsoDate(r.DATE) === a.date && legacySite_(r.SITE) === a.site;
  });
  return got ? { site: a.site, action: 'SKIP', reason: 'daily attendance received' } : { site: a.site, action: 'SEND', reason: 'not received' };
}
/**
 * Pure. Existing triggers [{handler}] -> {create:[handlers missing], present:[handlers already there], total}. Throws when
 * creating them would pass maxTriggers. Foreign triggers are only counted, never touched.
 */
function planReminderTriggers(existing, maxTriggers) {
  var max = maxTriggers || HROS_PLATFORM_MAX_TRIGGERS;
  var have = {};
  (existing || []).forEach(function (t) { have[t.handler] = true; });
  var names = reminderHandlerNames_();
  var create = names.filter(function (n) { return !have[n]; }), present = names.filter(function (n) { return have[n]; });
  if ((existing || []).length + create.length > max) {
    throw new Error('Trigger limit: ' + existing.length + ' existing + ' + create.length + ' new exceeds ' + max + ' (Apps Script allows 20 per script)');
  }
  return { create: create, present: present, total: (existing || []).length + create.length };
}
// ---------------------------------------------------------------- daily attendance reminder
function reminder_liveUrl_(site) {
  var def = ATT_FORM_DEFS[site];
  try {
    var id = def ? String(getControl(def.idKey, '')).trim() : '';
    if (id) return String(FormApp.openById(id).getPublishedUrl());
  } catch (e) { /* fall through */ }
  return '(form link unavailable - ask HR)';
}
/**
 * mode 'REMINDER' -> REGISTER_ENTRY_EMAILS_<SITE>; 'ESCALATION' -> the same people plus the owner, only for sites still missing.
 * todayIso is today's calendar date (defaults to today); the shift-day actually checked is todayIso - 1 day (see
 * reminderShiftDay_ above). Returns [{site, action, reason, sent}].
 */
function attendanceReminderRun_(mode, todayIso) {
  var today = todayIso || status_todayIso_();
  var date = reminderShiftDay_(today);
  var from = toIsoDate(getControl('DAILY_REMINDER_FROM', REMINDER_FROM_DEFAULT));
  var holidays = status_readOpt_(TABS.HOLIDAY_CALENDAR), daily = status_readOpt_(TABS.ATTENDANCE_DAILY).filter(function (r) { return toIsoDate(r.DATE) === date; });
  var owner = getOwnerApproverEmail(), out = [];
  [SITE_VFL, SITE_PUNE].forEach(function (site) {
    var d = reminderDecision({ site: site, date: date, from: from, weeklyOff: getWeeklyOff(site), holidays: holidays, dailyRows: daily,
      hasPopulations: populationsOfSite(site).length > 0 });
    var sent = [];
    if (d.action === 'SEND') {
      var subject = reminderShiftDayText_(site, date);
      var text = subject + ' Form: ' + reminder_liveUrl_(site);
      var to = notifyEmailList(getControl('REGISTER_ENTRY_EMAILS_' + site, ''));
      if (mode === 'ESCALATION') to = notifyEmailList(to.concat([owner]));
      if (mode === 'ESCALATION') text = 'Still missing after the 11:00 reminder. ' + text;
      sent = notify_(to, subject, text);
    }
    out.push({ site: site, action: d.action, reason: d.reason, sent: sent });
  });
  return out;
}
/** 11:00 time trigger. No-op before DAILY_REMINDER_FROM, on the site's weekly off and on its paid holidays. */
function dailyAttendanceReminder() { return attendanceReminderRun_('REMINDER'); }
/** 14:00 time trigger: if a site is still missing, the owner is told too. */
function dailyAttendanceEscalation() { return attendanceReminderRun_('ESCALATION'); }
// ---------------------------------------------------------------- month-end input digest
function digest_periodLocked_(period) {
  var st = getPeriodStatusMap(period), pops = populationList();
  return pops.length > 0 && pops.every(function (p) { return st[p] === PERIOD_STATUS.LOCKED; });
}
/**
 * 11:05 time trigger, day 1-10 of the month after the payroll period (period = previous calendar month). HR gets the full
 * digest, the site's REGISTER_ENTRY_EMAILS_<SITE> get their site's attendance lines. Once every population is ready one
 * "all inputs received" message goes to HR and the owner and the digest stops for that period.
 */
function inputDigest() { return inputDigestRun_(status_todayIso_()); }
function inputDigestRun_(todayIso) {
  var period = statusDigestPeriod(todayIso);
  if (!period) return { skipped: 'outside day 1-10' };
  if (period < getMinPeriod()) return { skipped: 'period ' + period + ' is before MIN_PERIOD' };
  if (digest_periodLocked_(period)) return { skipped: period + ' is already locked', period: period };
  var props = notify_props_(), doneKey = DIGEST_DONE_PROP_PREFIX + period;
  if (props.getProperty(doneKey)) return { skipped: 'all inputs already reported for ' + period, period: period };
  var st = payrollStatus(period);
  var hr = notifyEmailList(getControl('HR_APPROVER_EMAIL', '')), owner = notifyEmailList(getOwnerApproverEmail());
  if (st.ready) {
    var msg = 'All inputs received for ' + period + ' - ready to calculate.';
    var sent = notify_(notifyEmailList(hr.concat(owner)), 'Payroll ' + period + ': all inputs received', msg);
    props.setProperty(doneKey, todayIso);
    audit('INPUT_DIGEST', period, '', { allReady: true });
    return { period: period, ready: true, sent: sent };
  }
  var full = statusDigestText(st, {});
  var sentHr = notify_(hr, 'Payroll inputs ' + period + ': still waiting', full.text);
  var sentSites = [];
  [SITE_VFL, SITE_PUNE].forEach(function (site) {
    var part = statusDigestText(st, { sites: [site], onlyKeys: ['ATTENDANCE'], onlyOpen: true });
    if (!part.populationsShown) return;
    sentSites = sentSites.concat(notify_(notifyEmailList(getControl('REGISTER_ENTRY_EMAILS_' + site, '')).filter(function (e) { return hr.indexOf(e) < 0; }),
      'Attendance for ' + period + ' still missing (' + site + ')', part.text));
  });
  audit('INPUT_DIGEST', period, '', { allReady: false, notReady: st.overall.notReady });
  return { period: period, ready: false, sent: sentHr.concat(sentSites) };
}
// ---------------------------------------------------------------- install / remove (owner only, explicit menu actions)
function installReminderTriggers() {
  notify_requireOwner_();
  var existing = ScriptApp.getProjectTriggers().map(function (t) { return { handler: t.getHandlerFunction() }; });
  var plan = planReminderTriggers(existing, HROS_PLATFORM_MAX_TRIGGERS);
  plan.create.forEach(function (name) {
    var h = REMINDER_HANDLERS[name];
    if (h.everyMinutes) {
      ScriptApp.newTrigger(name).timeBased().everyMinutes(h.everyMinutes).create();
    } else {
      ScriptApp.newTrigger(name).timeBased().everyDays(1).atHour(h.hour).nearMinute(h.minute).inTimezone(HROS_TZ).create();
    }
  });
  var res = { created: plan.create, alreadyPresent: plan.present, totalTriggers: plan.total };
  audit('REMINDER_TRIGGERS_INSTALL', '', '', res);
  return res;
}
function removeReminderTriggers() {
  notify_requireOwner_();
  var names = reminderHandlerNames_(), removed = [];
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (names.indexOf(t.getHandlerFunction()) < 0) return; // never touch any other trigger
    ScriptApp.deleteTrigger(t);
    removed.push(t.getHandlerFunction());
  });
  audit('REMINDER_TRIGGERS_REMOVE', '', '', { removed: removed });
  return { removed: removed };
}
// ===== 63_CorrectionsLog.gs =====
/**
 * 63_CorrectionsLog.gs - the ONE onEdit simple trigger in this project (Apps Script runs only one; there was none
 * before this file). Logs every edit Sheets lets through on a protected system-only tab to CORRECTIONS_LOG.
 *
 * Because a protected tab can only be edited by one of the three protected editors (HR_APPROVER_EMAIL,
 * OWNER_APPROVER_EMAIL, ACCOUNTS_APPROVER_EMAIL) or the menu actions that run as one of them, this really only logs
 * "who overrode what" by that small set of people - it is the intended audit trail, not a general-purpose edit log.
 *
 * The watch-list is read from hrosTabSpecs_() (02_Setup.gs) so it can never drift from the real protect list; a
 * dedicated test asserts the two stay identical.
 */
/**
 * Pure (sheet access only through readControlMap, wrapped). Every tab name onEdit watches: every hrosTabSpecs_ tab
 * with a protect list (except CORRECTIONS_LOG itself, to avoid logging its own writes), plus the dynamic
 * form-response tabs hrosSetup protects (not in the registry: created by Google Forms, not by setup).
 */
function correctionsLogWatchList_() {
  var out = [];
  hrosTabSpecs_().forEach(function (sp) {
    if (sp.protect && sp.protect.length && sp.name !== TABS.CORRECTIONS_LOG) out.push(sp.name);
  });
  var ctl = {};
  try { ctl = readControlMap(); } catch (e) { ctl = {}; }
  var dyn = HROS_FORM_TABS_INPUT.concat(HROS_FORM_TABS_ATTENDANCE).concat([FEEDS_OT_TAB]);
  var advTab = String(ctl.ADVANCE_FORM_SOURCE_TAB || '').trim();
  if (advTab) dyn.push(advTab);
  dyn.forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
  return out;
}
/**
 * The single onEdit simple trigger (Apps Script fires this automatically for any user edit in the Sheets UI; no
 * installation needed, and only one onEdit function may exist project-wide). Entirely wrapped so a logging failure
 * never blocks the user's edit - simple triggers cannot show UI or usefully throw anyway.
 */
function onEdit(e) {
  try {
    if (!e || !e.range || typeof e.range.getSheet !== 'function') return;
    var sheet = e.range.getSheet();
    var name = sheet.getName();
    if (name === TABS.CORRECTIONS_LOG) return;
    if (correctionsLogWatchList_().indexOf(name) < 0) return;
    var userEmail = '';
    try { userEmail = Session.getActiveUser().getEmail(); } catch (e1) { /* ignore */ }
    var oldVal, newVal;
    if (e.range.getNumRows() === 1 && e.range.getNumColumns() === 1) {
      oldVal = e.oldValue === undefined ? '' : String(e.oldValue);
      newVal = e.value !== undefined ? String(e.value) : String(e.range.getValue());
    } else {
      // multi-cell paste: e.oldValue is not available for a range; the current values are the best we can show
      oldVal = 'MULTI_CELL_OLD_UNAVAILABLE';
      try { newVal = e.range.getValues().map(function (row) { return row.join(','); }).join(' | '); } catch (e2) { newVal = ''; }
    }
    var log = ensureSheet(TABS.CORRECTIONS_LOG);
    if (!getHeaders(log).length) ensureHeaders(log, CORRECTIONS_LOG_HEADERS);
    appendObjects(log, [{ TIMESTAMP: nowIso_(), SHEET: name, CELL: e.range.getA1Notation(), OLD_VALUE: oldVal,
      NEW_VALUE: newVal, USER_EMAIL: userEmail || 'unknown' }]);
  } catch (err) { /* never block the user's edit */ }
}
// ===== 64_RunPayroll.gs =====
/**
 * 64_RunPayroll.gs - the RUN_PAYROLL control tab: pick a month and a category, see a live checklist, press a button.
 *
 * Buttons are over-grid images with an assigned script (Sheet.insertImage + OverGridImage.assignScript), NOT an installable
 * onEdit trigger: an assigned script runs as the person who clicks, so every role check (HR / Accounts / owner approver),
 * lock and audit row behaves exactly as when the same person uses the HR OS menu; an installable trigger would run as
 * whoever installed it. No trigger is used, so ATT_MAX_TRIGGERS / REMINDER_HANDLERS / installTriggers are untouched.
 * Buttons only call the existing functions (prepareMonth, checkReadiness, calculateDraft, hrApprove, accountsApprove,
 * lockPeriod, generatePayslips) for the selected month and category (ALL = every active category in configured order, one
 * failing category never stops the others). RUN_PAYROLL is protected like other system tabs except the two input cells.
 *
 * Pure (tested): runPayroll_periodOptions, runPayroll_categoryOptions, runPayroll_resolveSelection, runPayroll_buildStatus,
 * runPayroll_describeResult, runPayroll_runAction. Sheet-touching: everything named *_read*, *_write*, *_setup_, the btn* handlers.
 */
var RUNP_ALL = 'ALL';
var RUNP_MONTH_CELL = 'B2';
var RUNP_CATEGORY_CELL = 'B3';
var RUNP_REFRESHED_ROW = 4;
var RUNP_BUTTON_ROWS = [6, 7];
var RUNP_RESULT_TITLE_ROW = 9;
var RUNP_RESULT_HEADER_ROW = 10;
var RUNP_RESULT_FIRST_ROW = 11;
var RUNP_STATUS_TITLE_ROW = 20;
var RUNP_STATUS_HEADER_ROW = 21;
var RUNP_STATUS_FIRST_ROW = 22;
var RUNP_MAX_POPULATIONS = 8;
var RUNP_STATUS_COLUMNS = [
  { key: 'POPULATION', title: 'Category' }, { key: 'PREPARED', title: 'Month prepared' }, { key: 'WORKING_DAYS', title: 'Working days' },
  { key: 'ATTENDANCE', title: 'Attendance rows / approved' }, { key: 'FEEDS', title: 'Feeds complete' },
  { key: 'SALARY', title: 'Salary structure approved' }, { key: 'STATUTORY', title: 'Statutory approved' },
  { key: 'CATEGORY', title: 'Category config approved' }, { key: 'READINESS', title: 'Readiness (last check)' },
  { key: 'HEADCOUNT', title: 'Draft headcount' }, { key: 'GROSS', title: 'Draft gross' }, { key: 'NET', title: 'Draft net' },
  { key: 'APPROVAL', title: 'Approval / lock' }, { key: 'PAYSLIPS', title: 'Payslips generated / locked' }
];
var RUNP_LEVEL_COLORS = { ok: '#c6efce', warn: '#ffeb9c', bad: '#ffc7ce', none: '#f2f2f2' };
var RUNP_OUTCOME_COLORS = { OK: '#c6efce', REFUSED: '#ffeb9c', ERROR: '#ffc7ce' };
/** id -> {title, label, handler (global function the image button is assigned to), confirm}. Order = button order (4 per row). */
var RUNP_ACTIONS = [
  { id: 'REFRESH', title: 'Refresh status', handler: 'runPayrollBtnRefresh' },
  { id: 'PREPARE', title: 'Prepare month', handler: 'runPayrollBtnPrepare', periodLevel: true },
  { id: 'READINESS', title: 'Check readiness', handler: 'runPayrollBtnReadiness' },
  { id: 'DRAFT', title: 'Calculate draft', handler: 'runPayrollBtnDraft' },
  { id: 'HR', title: 'HR approve', handler: 'runPayrollBtnHrApprove', confirm: true },
  { id: 'ACCOUNTS', title: 'Accounts approve', handler: 'runPayrollBtnAccountsApprove', confirm: true },
  { id: 'LOCK', title: 'Lock', handler: 'runPayrollBtnLock', confirm: true },
  { id: 'PAYSLIPS', title: 'Generate payslips', handler: 'runPayrollBtnPayslips', confirm: true }
];
/** 210 x 36 px PNGs rendered by scripts/make-run-payroll-buttons.js. */
var RUNP_BUTTON_PNG = {
  REFRESH: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABI0lEQVR42u3cQQ6CMBRFUVbjUtyA+1+LDpyZKNS+XwockjuxJXxevUn9QZblx3G7P54A3iwth8CATqkEBHTKJBigUyaBAAGZhAEQCdhfJEEAAZmEABAJIBJApBXWjtb5n+el5/fW03qdb+dvHU+vQ/p+U+vbmk9r/UQiEpGuJNLW8dYbTc+fvZ50/tX1jR6vFoVIRCISkYhEJCIRiUhEmq3ZMPv86h/f6XVIidSbU3p8dJOBSEQi0hG3dumtTO/8Ue3nWa5/9K3b6O8LkYhEpDOL9O/n1UGm6iESkYhEJCKdrf2deoRkr3pamw3V7evqZkO1CNXNISIRiUhXEAnwNwoARAKIBHiTEOC9dgCIBOwsEpmAgERkAkISkQkISUQq4D95Xmo6DpeiQu6EAAAAAElFTkSuQmCC',
  PREPARE: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABF0lEQVR42u3cTW7CMBCA0ZyHy3EcjgsLdixIPDP+wbxI36IUUnfKQ1ZEOY4vx+3+eEp6d7QcBiYlURmQlMRkMFISk4FIBZgMQwJJmg/JIKQCTIYggSSBJIEU7Ozoff/Px7We/+xxo9cfnX/r91vXf/X80b9X9PcDCSSQQMoPuur+q60nu/7sC9nV26MwqiCDBBJIIIG0K6To16PPBxJIIIG078WG1S9m9LrIMAvS1S1f68/rPSeQQALJ1q5+q9R7Pdkn6uityWpbWVs7kEAC6XchRW9fBVL1+kECCSSQQJoNadRbTmY9Ef/lLUIggQQSSP6NQgJJAkkCSZJPEpJ8rp0EkrQ9JJikAkQwSUWIYJKKEEElxfC8AN75c3w9hu4hAAAAAElFTkSuQmCC',
  READINESS: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABJElEQVR42u3cQQ6DIBRFUdfTzXU5XW476MzEiviIn3pI7qhE4OlNAKnL8qM8nq83gC/LkSIw4KRUAgJOyiQY4KRMAgECMgkDIBJwvUiCAAIyCQEgEkAkgEgrtspWvb3r7F23tZ10f1K5HO13eryt9We7v+lxE4lIRJpJpN7gUvVH9ScV8CzjTf/emmt6vKPuI5GIRKR/EKnag5Vuj0jH2iMSkYhEpHoitS7+eheVvf1JB3z1IvpqkfZyHr350VufSEQi0p1EuuvULr3dXn1qV20qPWrqRyQiEcl7pHm3v9NTUyIRiUhEIpIjQmMe9FGbB7MfEap2NIhIRCJSRZEAf6MAQCSASIAvCQHwXTuASEAxkcgEBCQiExCSiExASCJSAX3yfACy9CBruGfyiQAAAABJRU5ErkJggg==',
  DRAFT: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABDklEQVR42u3cQQ6CMBRFUdbj5lyOy9WBMxIl9L+2VA/JHWlM8/UYQGTbvmy3++Mp6d12ZjMwqYjKgKQiJoORipgMRApgMgwJJGk+JIOQApgMQQJJAkkCadenrfr8o9fp/fr7x0et52hrfX5q3a3r/7X5gAQSSFeClP4gVj+4q68n/fjq72/qi6z3vEACCaQVII3elVptPSCBBBJIIM2GdPZgcXVI1YPw1MmAUZBmnTwACSSQQLJrZ9cus+tm1w4kkEBy+hukvvOc/YM4SCCB9A+QRl2SkzqInXWJSm9IV7tEyOlvkEACyd8oJP9HkkCSQJLkTkKS+9pJIEkguf+3lEMEkxRCBJMUQgSV1IbnBcPErRyWLc5dAAAAAElFTkSuQmCC',
  HR: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABCUlEQVR42u3cUarCMBBA0azG7bgY949+iJ/aJDNjQjiF+2WVMH0H0qKvtR/H7XF/SnrXRg4Dk4KoDEgKYjIYKYjJQKQETIYhgSSth2QQUgImQ5BAkkCSQFrc5+h9/erIXtfV54+up/r82fVnzT/7OoAEEkgg7Q9p9vNWr+f0823tQAIDJJBAAgkkkEACqeam/tvNa/VNbvV6/nV+NaTTHjKABBJIIMUvfNVj76qtTvT86NbW1g4kkEACqfrCZ2/tdoUUnUPv+6rnDBJIIIHk8fcpkHr/4EcfBsx+9chXhEACCSQ/o5BAkkCSQJLkPwlJRYhAkkCS9oEEk5SACCYpCRFMUhIiqKQ5PC+S5nE5XsBF8wAAAABJRU5ErkJggg==',
  ACCOUNTS: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABJ0lEQVR42u3cSxKCMBBFUVbjdlyM+y8dOMZ8uhOCOam6IyLCa25VE5Hj+DEer+cbwJejZQgMCEolICAok2CAoEwCARJkEgZAJOB6kQQBJMgkBIBIAJGAbUU6G6vPr91PdH5p1B5/6fuz6zX6uHvPc3R9s/InEpGINFOkWRfiavOzCte6PUug3eqVNX9Ya0ckIhFpQZGiF9bsoKP7IxKRiEQkImWLVHtz9m8i1bZ8recze5GhVK/VFieuWhwiEpGIdAeRdm3tZrduoz9/db2y83WPRCQiEcnNK5Fi87N/Xmht0YlEJCLtINJujxT1bh+92HDXVjy6GBPNf5lHhIhEJCIB8H8kgEgAkQBvEgLgvXYAkYD7i0QmIEEiMgFJEpEJSJKIVECfPB939ySiPwJdrgAAAABJRU5ErkJggg==',
  LOCK: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAAAyElEQVR42u3cMQ5FQBSG0VkPe7ZVClFQGGN+IXFu8nUorneSFxGlnMw0jLOktdIyFiZ1orIgqROTxUidmCxECmCyDAkk6X1IFiEFMFmCBJIEkgSSdm1z97zj9B5/9TruHUgggQTS3yG1/tBTxwMEEkgggQTSs5DS5wskkEACCaQsJIBAAgkkkEDy1w4kgSSQPP72+BskkEACCaTaeEUIJIEkkCSQJJAkkCTVIfmSkBRABJIEkvQdSDBJAUQwSSFEMEkhRFBJ9/AssLSajwmSMF4AAAAASUVORK5CYII=',
  PAYSLIPS: 'iVBORw0KGgoAAAANSUhEUgAAANIAAAAkCAYAAAD8UmRGAAABP0lEQVR42u3cUQ7CIAyA4Z3NC3kbr6sPPk9ZaaGaj+R/MJuElv0JNGzH8aHdb48ngDfHlSZhwKRUEgRMyiQxwKRMEgIkyCQZAJGA/SJJBJAgkyQARAKIBPy9SGdt9L6z/531c3Y92v/o+FfFGx3XN1bFOzpfV8cVjT9rvrLySiQiEalCpOiDHk1AVf9Z46++Pkt1vKueh1XxZ4+fSEQi0k6Rsu+/+ptIe+Id7YdIRCISkepEyt7cj24KZ/uvKh5EJyq7yNA13uxiRpZIVcUYIhGJSCtF6l4M6L5027206xZP1lJqV/7blb+JRCQi/ZBIs5tjIhGJSEQi0i6Rokc8uh0R6rb0qz4i1EWkVcWPqmJGdJ6IRCQiVYoEwPtIAJEAIgG+JATAd+0AIgE/LhKZgASJyAQkSUQmIEkiUgExeV4AcQ5At4APUwAAAABJRU5ErkJggg=='
};
// ---------------------------------------------------------------- pure: selection
function runPayroll_nextPeriod_(period) {
  var p = parsePeriod(period);
  return p.month === 12 ? (p.year + 1) + '-01' : p.year + '-' + pad2_(p.month + 1);
}
/** Pure. Month dropdown list: every period of PAYROLL_PERIOD_CATEGORY (>= minPeriod, ascending) plus the month after the latest (minPeriod when none). */
function runPayroll_periodOptions(ppcRows, minPeriod) {
  var seen = {}, list = [];
  (ppcRows || []).forEach(function (r) {
    var p = normalizePeriod(r.PAYROLL_MONTH);
    if (p && p >= minPeriod && !seen[p]) { seen[p] = true; list.push(p); }
  });
  list.sort();
  list.push(list.length ? runPayroll_nextPeriod_(list[list.length - 1]) : minPeriod);
  return list;
}
/** Pure. Category dropdown labels: ALL, then the DISPLAY_NAME of each active category (the code when it has none). */
function runPayroll_categoryOptions(entries) {
  return [RUNP_ALL].concat((entries || []).map(function (e) { return e.displayName || e.code; }));
}
/**
 * Pure. The month cell and category cell -> {period, populations:[codes], categoryLabel}. Category = ALL, a DISPLAY_NAME or a
 * category code (case-insensitive). Throws a plain-language Error for a blank / invalid month or an unknown category.
 */
function runPayroll_resolveSelection(monthCell, categoryCell, entries, minPeriod) {
  var period = normalizePeriod(monthCell);
  if (!period) throw new Error('Pick a Month in B2 (format YYYY-MM)');
  if (minPeriod && period < minPeriod) throw new Error('Month ' + period + ' is earlier than ' + minPeriod);
  var cat = String(categoryCell == null ? '' : categoryCell).trim();
  if (!cat) throw new Error('Pick a Category in B3 (ALL or one category)');
  var active = entries || [];
  if (cat.toUpperCase() === RUNP_ALL) {
    return { period: period, populations: active.map(function (e) { return e.code; }), categoryLabel: RUNP_ALL };
  }
  var hit = null;
  active.forEach(function (e) {
    if (!hit && (e.code.toUpperCase() === cat.toUpperCase() || String(e.displayName || '').toUpperCase() === cat.toUpperCase())) hit = e;
  });
  if (!hit) throw new Error('Unknown category "' + cat + '" in B3');
  return { period: period, populations: [hit.code], categoryLabel: hit.displayName || hit.code };
}
// ---------------------------------------------------------------- pure: live checklist
function runPayroll_str_(v) { return String(v == null ? '' : v).trim(); }
function runPayroll_money_(n) {
  var x = Math.round(Number(n) * 100) / 100;
  if (!isFinite(x)) return '';
  var neg = x < 0, s = Math.abs(x).toFixed(2).replace(/\.00$/, '');
  var parts = s.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + parts.join('.');
}
function runPayroll_cell_(text, level) { return { text: text, level: level }; }
var RUNP_STATUS_TEXT = { PENDING: 'Not calculated', DRAFT: 'Draft - awaiting HR approval', HR_APPROVED: 'HR approved - awaiting Accounts',
  ACCOUNTS_APPROVED: 'Accounts approved - ready to lock', LOCKED: 'LOCKED' };
/**
 * Pure. Builds the checklist for one period from plain data (no sheet access).
 * inp: {period, populations:[codes], labels:{code:name}, ppcRows, attendanceRows, feedRows, salaryPlans:{code:{employees, approved,
 * pending, missing}|null}, statutory:{keys, approved, pending}|null, categoryApproved:{code:bool}, readinessRows, reconRows,
 * lockedCounts:{code:n}, payslipRows}.
 * Returns {period, header:[titles], rows:[{population, label, cells:[{key, text, level}]}]}; level = ok | warn | bad | none.
 */
function runPayroll_buildStatus(inp) {
  var period = inp.period;
  var rows = [];
  (inp.populations || []).forEach(function (pop) {
    var cells = [];
    var add = function (key, text, level) { var c = runPayroll_cell_(text, level); c.key = key; cells.push(c); };
    var ppc = null;
    (inp.ppcRows || []).forEach(function (r) {
      if (normalizePeriod(r.PAYROLL_MONTH) === period && runPayroll_str_(r.PAYROLL_CATEGORY) === pop) ppc = r;
    });
    var label = (inp.labels && inp.labels[pop]) || pop;
    add('POPULATION', label, 'none');
    add('PREPARED', ppc ? 'Yes' : 'No - press Prepare month', ppc ? 'ok' : 'bad');
    var wd = ppc ? Number(String(ppc.WORKING_DAYS == null ? '' : ppc.WORKING_DAYS).replace(/,/g, '')) : NaN;
    if (!ppc) add('WORKING_DAYS', '-', 'none');
    else if (runPayroll_str_(ppc.WORKING_DAYS) === '' || isNaN(wd) || !(wd > 0)) add('WORKING_DAYS', 'Not set', 'bad');
    else if (wd > daysInMonth(period)) add('WORKING_DAYS', wd + ' (more than days in month)', 'bad');
    else add('WORKING_DAYS', String(wd), 'ok');
    var att = 0, attOk = 0;
    (inp.attendanceRows || []).forEach(function (r) {
      if (normalizePeriod(r.PAYROLL_MONTH) !== period || runPayroll_str_(r.PAYROLL_CATEGORY) !== pop) return;
      att++;
      if (runPayroll_str_(r.APPROVAL_STATUS).toUpperCase() === 'APPROVED') attOk++;
    });
    add('ATTENDANCE', att + ' rows / ' + attOk + ' approved', att === 0 ? 'bad' : (attOk < att ? 'warn' : 'ok'));
    var feeds = 0;
    var feedList = typeof FEED_LIST === 'undefined' ? [] : FEED_LIST;
    feedList.forEach(function (f) {
      (inp.feedRows || []).forEach(function (r) {
        if (normalizePeriod(r.PERIOD) === period && runPayroll_str_(r.FEED) === f && runPayroll_str_(r.STATUS).toUpperCase() === 'COMPLETE') feeds++;
      });
    });
    add('FEEDS', feeds + '/' + feedList.length, feeds === feedList.length ? 'ok' : (feeds === 0 ? 'bad' : 'warn'));
    var sp = inp.salaryPlans ? inp.salaryPlans[pop] : null;
    if (!sp) add('SALARY', 'unknown', 'none');
    else if (!sp.employees) add('SALARY', 'no employees', 'warn');
    else if (sp.pending || sp.missing) {
      add('SALARY', sp.approved + '/' + sp.employees + ' (' + (sp.pending ? sp.pending + ' pending' : '') + (sp.pending && sp.missing ? ', ' : '') +
        (sp.missing ? sp.missing + ' missing' : '') + ')', 'bad');
    } else add('SALARY', sp.approved + '/' + sp.employees, 'ok');
    var st = inp.statutory;
    if (!st) add('STATUTORY', 'unknown', 'none');
    else add('STATUTORY', st.approved + '/' + st.keys + (st.pending ? ' (' + st.pending + ' pending)' : ''), st.pending ? 'bad' : 'ok');
    var catOk = inp.categoryApproved ? inp.categoryApproved[pop] : undefined;
    add('CATEGORY', catOk === undefined ? 'unknown' : (catOk ? 'Approved' : 'NOT approved'), catOk === undefined ? 'none' : (catOk ? 'ok' : 'bad'));
    var blocked = 0, hold = 0, warn = 0, rdy = 0;
    (inp.readinessRows || []).forEach(function (r) {
      if (normalizePeriod(r.PERIOD) !== period || runPayroll_str_(r.POPULATION) !== pop) return;
      var s = runPayroll_str_(r.STATUS).toUpperCase();
      if (s === 'BLOCKED') blocked++; else if (s === 'HOLD') hold++; else if (s === 'WARN') warn++; else rdy++;
    });
    if (!blocked && !hold && !warn && !rdy) add('READINESS', 'Not run', 'none');
    else if (blocked) add('READINESS', 'BLOCKED ' + blocked + (hold ? ' / HOLD ' + hold : '') + (warn ? ' / WARN ' + warn : ''), 'bad');
    else if (hold || warn) add('READINESS', (hold ? 'HOLD ' + hold : '') + (hold && warn ? ' / ' : '') + (warn ? 'WARN ' + warn : ''), 'warn');
    else add('READINESS', 'READY', 'ok');
    var recon = null;
    (inp.reconRows || []).forEach(function (r) {
      if (normalizePeriod(r.PERIOD) === period && runPayroll_str_(r.POPULATION) === pop) recon = r;
    });
    add('HEADCOUNT', recon ? String(recon.HEADCOUNT) : '-', recon ? 'ok' : 'none');
    add('GROSS', recon ? runPayroll_money_(recon.TOTAL_GROSS) : '-', recon ? 'ok' : 'none');
    add('NET', recon ? runPayroll_money_(recon.TOTAL_NET) : '-', recon ? 'ok' : 'none');
    var status = ppc ? runPayroll_str_(ppc.STATUS).toUpperCase() : '';
    var stLevel = status === 'LOCKED' ? 'ok' : (status === 'PENDING' || !status ? 'none' : 'warn');
    add('APPROVAL', status ? (RUNP_STATUS_TEXT[status] || status) : '-', stLevel);
    var locked = (inp.lockedCounts && inp.lockedCounts[pop]) || 0, gen = 0;
    (inp.payslipRows || []).forEach(function (r) {
      if (normalizePeriod(r.PERIOD) === period && runPayroll_str_(r.POPULATION) === pop && runPayroll_str_(r.STATUS).toUpperCase() === 'GENERATED') gen++;
    });
    if (status !== 'LOCKED') add('PAYSLIPS', '-', 'none');
    else add('PAYSLIPS', gen + ' / ' + locked, gen >= locked && locked > 0 ? 'ok' : 'warn');
    rows.push({ population: pop, label: label, cells: cells });
  });
  return { period: period, header: RUNP_STATUS_COLUMNS.map(function (c) { return c.title; }), rows: rows };
}
// ---------------------------------------------------------------- pure: running an action
/**
 * Pure. Turns whatever an existing function returned into {outcome: OK | REFUSED, text}. {ok:false, reason} (approvals, lock)
 * is REFUSED; a thrown error is handled by runPayroll_runAction (ERROR).
 */
function runPayroll_describeResult(v) {
  if (v === null || v === undefined) return { outcome: 'OK', text: 'done' };
  if (typeof v === 'string') return { outcome: /^Not yet available/.test(v) ? 'REFUSED' : 'OK', text: v };
  if (v.ok === false) {
    return { outcome: 'REFUSED', text: 'REFUSED: ' + (v.reason || 'not allowed') + (v.status ? ' (status ' + v.status + ')' : '') };
  }
  if (v.populations && v.populations.length && v.populations[0] && v.populations[0].headcount !== undefined) {
    var s = v.populations[0];
    var r = v.readiness ? '; readiness blocked ' + v.readiness.blocked + ', hold ' + v.readiness.hold + ', warn ' + v.readiness.warn : '';
    var skip = v.skippedLocked && v.skippedLocked.length ? '; skipped LOCKED: ' + v.skippedLocked.join(', ') : '';
    return { outcome: 'OK', text: 'draft: headcount ' + s.headcount + ', payable ' + s.payable + ', held ' + (s.held || []).length + ', net ' +
      runPayroll_money_(s.totalNet) + r + skip };
  }
  if (v.skippedLocked && v.skippedLocked.length && !(v.populations && v.populations.length)) {
    return { outcome: 'REFUSED', text: 'skipped - already LOCKED' };
  }
  if (typeof v.blocked === 'number' && typeof v.ready === 'number') {
    return { outcome: 'OK', text: 'readiness: blocked ' + v.blocked + ', hold ' + v.hold + ', warn ' + v.warn + ', ready ' + v.ready };
  }
  var j = JSON.stringify(v);
  return { outcome: 'OK', text: (v.ok === true ? 'OK ' : '') + (j.length > 220 ? j.slice(0, 217) + '...' : j) };
}
/**
 * Pure. Runs one action for the selected populations. call(actionId, period, population) invokes the existing function.
 * A period-level action (Prepare month) runs once. Each population is attempted even when an earlier one failed.
 * Returns {action, period, results:[{population, outcome, text}]}.
 */
function runPayroll_runAction(action, period, populations, call) {
  var results = [];
  var one = function (pop, label) {
    try {
      var d = runPayroll_describeResult(call(action.id, period, pop));
      results.push({ population: label, outcome: d.outcome, text: d.text });
    } catch (e) {
      results.push({ population: label, outcome: 'ERROR', text: String(e && e.message ? e.message : e) });
    }
  };
  if (action.periodLevel) one('', 'All categories');
  else (populations || []).forEach(function (pop) { one(pop, pop); });
  return { action: action.title, period: period, results: results };
}
/** Pure. Plain-text summary for the alert. */
function runPayroll_resultText(res) {
  return res.action + ' for ' + res.period + ':\n' + res.results.map(function (r) { return r.population + ': ' + r.outcome + ' - ' + r.text; }).join('\n');
}
function runPayroll_action_(id) {
  for (var i = 0; i < RUNP_ACTIONS.length; i++) if (RUNP_ACTIONS[i].id === id) return RUNP_ACTIONS[i];
  throw new Error('Unknown RUN_PAYROLL action ' + id);
}
/** The existing functions each button calls (all role checks, locks and audits live inside them). */
function runPayroll_call_(actionId, period, pop) {
  if (actionId === 'PREPARE') return prepareMonth(period);
  if (actionId === 'READINESS') return checkReadiness(period, pop);
  if (actionId === 'DRAFT') return calculateDraft(period, pop);
  if (actionId === 'HR') return hrApprove(period, pop);
  if (actionId === 'ACCOUNTS') return accountsApprove(period, pop);
  if (actionId === 'LOCK') return lockPeriod(period, pop);
  if (actionId === 'PAYSLIPS') return generatePayslips(period, pop);
  throw new Error('Unknown RUN_PAYROLL action ' + actionId);
}
// ---------------------------------------------------------------- sheet: read
function runPayroll_sheet_() {
  var sh = getSheet(TABS.RUN_PAYROLL);
  if (!sh) throw new Error('RUN_PAYROLL tab not found - run HR OS > Setup > Run setup');
  return sh;
}
function runPayroll_optional_(name) { return getSheet(name) ? readObjects(name) : []; }
function runPayroll_periods_() { return runPayroll_periodOptions(runPayroll_optional_(TABS.PAYROLL_PERIOD_CATEGORY), getMinPeriod()); }
function runPayroll_readSelection_(sheet) {
  return runPayroll_resolveSelection(sheet.getRange(RUNP_MONTH_CELL).getValue(), sheet.getRange(RUNP_CATEGORY_CELL).getValue(),
    categoryList(), getMinPeriod());
}
function runPayroll_readStatusInput_(period, populations) {
  var labels = {}, catOk = {}, plans = {}, locked = {};
  categoryList().forEach(function (e) { labels[e.code] = e.displayName || e.code; catOk[e.code] = !!e.approvedBy || !e.fromSheet; });
  populations.forEach(function (pop) {
    try {
      var p = planSalaryStructureApproval(period, pop);
      plans[pop] = { employees: p.employees, approved: p.alreadyApproved, pending: p.toStamp.length, missing: p.withoutRow.length };
    } catch (e) { plans[pop] = null; }
  });
  var statutory = null;
  try {
    var sp = planStatutoryApproval(period);
    statutory = { keys: sp.keys, approved: sp.alreadyApproved, pending: sp.toStamp.length };
  } catch (e2) { statutory = null; }
  runPayroll_optional_(TABS.PAYROLL_LOCKED).forEach(function (r) {
    if (normalizePeriod(r.PERIOD) === period) { var k = runPayroll_str_(r.POPULATION); locked[k] = (locked[k] || 0) + 1; }
  });
  return { period: period, populations: populations, labels: labels, ppcRows: runPayroll_optional_(TABS.PAYROLL_PERIOD_CATEGORY),
    attendanceRows: runPayroll_optional_(TABS.INPUT_ATTENDANCE), feedRows: runPayroll_optional_(TABS.FEED_STATUS), salaryPlans: plans,
    statutory: statutory, categoryApproved: catOk, readinessRows: runPayroll_optional_(TABS.PAYROLL_READINESS),
    reconRows: runPayroll_optional_(TABS.PAYROLL_RECON), lockedCounts: locked, payslipRows: runPayroll_optional_(TABS.PAYSLIP_REGISTER) };
}
// ---------------------------------------------------------------- sheet: write
/** Formatting is cosmetic: a missing / failing formatting call never stops the content from being written. */
function runPayroll_try_(fn) { try { fn(); } catch (e) { /* cosmetic only */ } }
function runPayroll_setList_(sheet, a1, list) {
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(false).build();
  sheet.getRange(a1).setDataValidation(rule);
}
/** Rewrites both dropdowns (the month list grows after Prepare month); keeps the person's choices, defaults only when blank / no longer valid. */
function runPayroll_writeDropdowns_(sheet) {
  var periods = runPayroll_periods_();
  var cats = runPayroll_categoryOptions(categoryList());
  runPayroll_setList_(sheet, RUNP_MONTH_CELL, periods);
  runPayroll_setList_(sheet, RUNP_CATEGORY_CELL, cats);
  var m = sheet.getRange(RUNP_MONTH_CELL), c = sheet.getRange(RUNP_CATEGORY_CELL);
  var mv = normalizePeriod(m.getValue());
  if (!mv || periods.indexOf(mv) < 0) m.setValue(periods[periods.length - 1]);
  else if (m.getValue() !== mv) m.setValue(mv);
  var cv = runPayroll_str_(c.getValue());
  if (!cv || cats.map(function (x) { return x.toUpperCase(); }).indexOf(cv.toUpperCase()) < 0) c.setValue(RUNP_ALL);
}
function runPayroll_writeStatus_(sheet, status) {
  var ncol = RUNP_STATUS_COLUMNS.length;
  var blankVals = [], blankBg = [];
  for (var i = 0; i < RUNP_MAX_POPULATIONS; i++) {
    var br = [], bb = [];
    for (var j = 0; j < ncol; j++) { br.push(''); bb.push('#ffffff'); }
    blankVals.push(br); blankBg.push(bb);
  }
  var body = sheet.getRange(RUNP_STATUS_FIRST_ROW, 1, RUNP_MAX_POPULATIONS, ncol);
  body.setValues(blankVals);
  runPayroll_try_(function () { body.setBackgrounds(blankBg); });
  sheet.getRange(RUNP_STATUS_TITLE_ROW, 1, 1, 1).setValue('Checklist for ' + status.period);
  sheet.getRange(RUNP_STATUS_HEADER_ROW, 1, 1, ncol).setValues([status.header]);
  var rows = status.rows.slice(0, RUNP_MAX_POPULATIONS);
  if (!rows.length) return;
  var vals = rows.map(function (r) { return r.cells.map(function (c) { return c.text; }); });
  var bgs = rows.map(function (r) { return r.cells.map(function (c) { return RUNP_LEVEL_COLORS[c.level] || '#ffffff'; }); });
  var target = sheet.getRange(RUNP_STATUS_FIRST_ROW, 1, rows.length, ncol);
  target.setValues(vals);
  runPayroll_try_(function () { target.setBackgrounds(bgs); });
}
function runPayroll_writeRefreshed_(sheet) {
  sheet.getRange(RUNP_REFRESHED_ROW, 1, 1, 2).setValues([['Last refresh', nowIso_() + ' by ' + (approval_userEmail_() || 'unknown')]]);
}
function runPayroll_writeResult_(sheet, res) {
  var rows = res.results.slice(0, RUNP_MAX_POPULATIONS);
  var blank = [];
  for (var i = 0; i < RUNP_MAX_POPULATIONS; i++) blank.push(['', '', '']);
  var body = sheet.getRange(RUNP_RESULT_FIRST_ROW, 1, RUNP_MAX_POPULATIONS, 3);
  body.setValues(blank);
  runPayroll_try_(function () { body.setBackground('#ffffff'); });
  sheet.getRange(RUNP_RESULT_TITLE_ROW, 1, 1, 2).setValues([['Last action', res.action + ' for ' + res.period + ' at ' + nowIso_() + ' by ' + (approval_userEmail_() || 'unknown')]]);
  if (!rows.length) return;
  var target = sheet.getRange(RUNP_RESULT_FIRST_ROW, 1, rows.length, 3);
  target.setValues(rows.map(function (r) { return [r.population, r.outcome, r.text]; }));
  runPayroll_try_(function () {
    target.setBackgrounds(rows.map(function (r) { var c = RUNP_OUTCOME_COLORS[r.outcome] || '#ffffff'; return [c, c, '#ffffff']; }));
  });
}
/** Re-reads the selection and rewrites the dropdowns, the checklist and the refresh stamp. Returns the status. */
function runPayroll_refresh_(sheet) {
  runPayroll_writeDropdowns_(sheet);
  var sel = runPayroll_readSelection_(sheet);
  var status = runPayroll_buildStatus(runPayroll_readStatusInput_(sel.period, sel.populations));
  runPayroll_writeStatus_(sheet, status);
  runPayroll_writeRefreshed_(sheet);
  return status;
}
// ---------------------------------------------------------------- sheet: layout (setup)
function runPayroll_insertButtons_(sheet) {
  var existing = sheet.getImages();
  for (var i = 0; i < existing.length; i++) existing[i].remove();
  var placed = 0;
  RUNP_ACTIONS.forEach(function (a, idx) {
    var blob = Utilities.newBlob(Utilities.base64Decode(RUNP_BUTTON_PNG[a.id]), 'image/png', 'RUN_PAYROLL_' + a.id + '.png');
    var img = sheet.insertImage(blob, (idx % 4) + 1, RUNP_BUTTON_ROWS[Math.floor(idx / 4)], 4, 2);
    img.assignScript(a.handler);
    placed++;
  });
  return placed;
}
function runPayroll_layout_(sheet) {
  sheet.getRange(1, 1, 1, 1).setValue('RUN PAYROLL');
  sheet.getRange(2, 1, 1, 1).setValue('Month');
  sheet.getRange(2, 3, 1, 1).setValue('Pick a month (months in PAYROLL_PERIOD_CATEGORY plus the next month)');
  sheet.getRange(3, 1, 1, 1).setValue('Category');
  sheet.getRange(3, 3, 1, 1).setValue('ALL = every category in order; one failing category never stops the others');
  sheet.getRange(5, 1, 1, 1).setValue('Buttons (each runs the same function as HR OS > Payroll for the selected month and category; approvals and locks keep their role checks)');
  sheet.getRange(RUNP_RESULT_HEADER_ROW, 1, 1, 3).setValues([['Category', 'Outcome', 'Result']]);
  sheet.getRange(RUNP_STATUS_TITLE_ROW, 1, 1, 1).setValue('Checklist');
  sheet.getRange(RUNP_STATUS_HEADER_ROW, 1, 1, RUNP_STATUS_COLUMNS.length).setValues([RUNP_STATUS_COLUMNS.map(function (c) { return c.title; })]);
  runPayroll_try_(function () {
    sheet.getRange(1, 1).setFontWeight('bold').setFontSize(14);
    sheet.getRange('A2:A3').setFontWeight('bold');
    sheet.getRange('B2:B3').setBackground('#fff2cc').setFontWeight('bold');
    sheet.getRange(RUNP_RESULT_TITLE_ROW, 1).setFontWeight('bold');
    sheet.getRange(RUNP_RESULT_HEADER_ROW, 1, 1, 3).setFontWeight('bold').setBackground('#d9d9d9');
    sheet.getRange(RUNP_STATUS_TITLE_ROW, 1).setFontWeight('bold');
    sheet.getRange(RUNP_STATUS_HEADER_ROW, 1, 1, RUNP_STATUS_COLUMNS.length).setFontWeight('bold').setBackground('#d9d9d9').setWrap(true);
    sheet.getRange(RUNP_STATUS_FIRST_ROW, 1, RUNP_MAX_POPULATIONS, RUNP_STATUS_COLUMNS.length).setWrap(true).setVerticalAlignment('top');
    RUNP_BUTTON_ROWS.forEach(function (r) { sheet.setRowHeight(r, 40); });
    for (var c = 1; c <= 4; c++) sheet.setColumnWidth(c, 220);
    for (var k = 5; k <= RUNP_STATUS_COLUMNS.length; k++) sheet.setColumnWidth(k, 130);
    sheet.setFrozenRows(0);
  });
}
/** Protected like the other system tabs (HR / owner / Accounts + whoever runs setup edit), except the Month and Category cells. */
function runPayroll_protect_(sheet, ctl) {
  var emails = HROS_PROTECT_SYSTEM_TABS.map(function (k) { return String(ctl[k] == null ? '' : ctl[k]).trim(); }).filter(function (e) { return e; });
  var existing = sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET);
  var prot = existing.length ? existing[0] : protectSheet(sheet, TABS.RUN_PAYROLL + ' (HR OS: control tab, only Month and Category are editable)', emails);
  runPayroll_try_(function () { prot.setUnprotectedRanges([sheet.getRange(RUNP_MONTH_CELL), sheet.getRange(RUNP_CATEGORY_CELL)]); });
  return !existing.length;
}
/** Idempotent: creates / refreshes the tab, dropdowns, buttons, checklist and protection. Returns a log fragment for hrosSetup. */
function runPayroll_setup_(ctl) {
  var existed = !!getSheet(TABS.RUN_PAYROLL);
  var sheet = ensureSheet(TABS.RUN_PAYROLL);
  var out = { created: !existed, buttons: 0, protectedNow: false, notes: [] };
  runPayroll_layout_(sheet);
  runPayroll_writeDropdowns_(sheet);
  try { runPayroll_refresh_(sheet); } catch (e) { out.notes.push('RUN_PAYROLL checklist: ' + String(e && e.message ? e.message : e)); }
  try { out.buttons = runPayroll_insertButtons_(sheet); } catch (e2) { out.notes.push('RUN_PAYROLL buttons not added (use the HR OS > Payroll menu): ' + String(e2 && e2.message ? e2.message : e2)); }
  try { out.protectedNow = runPayroll_protect_(sheet, ctl); } catch (e3) { out.notes.push('RUN_PAYROLL protection: ' + String(e3 && e3.message ? e3.message : e3)); }
  return out;
}
// ---------------------------------------------------------------- button handlers (assigned to the images; run as the person who clicks)
function runPayroll_press_(actionId) {
  var action = runPayroll_action_(actionId);
  try {
    var sheet = runPayroll_sheet_();
    if (actionId === 'REFRESH') {
      runPayroll_refresh_(sheet);
      SpreadsheetApp.getActiveSpreadsheet().toast('Status refreshed', 'RUN_PAYROLL', 3);
      return;
    }
    var sel = runPayroll_readSelection_(sheet);
    if (!sel.populations.length) throw new Error('No active category to run');
    var scope = action.periodLevel ? 'all categories' : sel.populations.join(', ');
    if (action.confirm && !confirm_(action.title, action.title + ' for ' + sel.period + ' - ' + scope + '?\nThe usual role checks and locks still apply to you.')) return;
    var res = runPayroll_runAction(action, sel.period, sel.populations, runPayroll_call_);
    // the action has already run: a failure to show it on the tab (e.g. the clicker is not an editor of the protected tab) must not look like a refusal
    try { runPayroll_writeResult_(sheet, res); } catch (eWrite) { res.results.push({ population: 'RUN_PAYROLL tab', outcome: 'ERROR', text: 'result not written: ' + String(eWrite && eWrite.message ? eWrite.message : eWrite) }); }
    try { runPayroll_refresh_(sheet); } catch (eRefresh) { res.results.push({ population: 'Checklist', outcome: 'ERROR', text: 'refresh failed: ' + String(eRefresh && eRefresh.message ? eRefresh.message : eRefresh) }); }
    alert_(action.title, runPayroll_resultText(res));
  } catch (e) {
    alert_(action.title + ' - refused', e && e.message ? e.message : e);
  }
}
function runPayrollBtnRefresh() { runPayroll_press_('REFRESH'); }
function runPayrollBtnPrepare() { runPayroll_press_('PREPARE'); }
function runPayrollBtnReadiness() { runPayroll_press_('READINESS'); }
function runPayrollBtnDraft() { runPayroll_press_('DRAFT'); }
function runPayrollBtnHrApprove() { runPayroll_press_('HR'); }
function runPayrollBtnAccountsApprove() { runPayroll_press_('ACCOUNTS'); }
function runPayrollBtnLock() { runPayroll_press_('LOCK'); }
function runPayrollBtnPayslips() { runPayroll_press_('PAYSLIPS'); }
/** HR OS > Payroll > Open RUN_PAYROLL: activates the tab and refreshes its checklist. */
function menuOpenRunPayroll() {
  run_('Open RUN_PAYROLL', function () {
    var sheet = runPayroll_sheet_();
    SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(sheet);
    runPayroll_refresh_(sheet);
    return null;
  });
}
// ===== 65_MonthlyAutoPrep.gs =====

/**
 * 65_MonthlyAutoPrep.gs - unattended monthly data prep + draft calculation.
 *
 * Runs the mechanical, non-approval steps for the month that just ended: prepares the period, rolls the already
 * -collected daily attendance into the monthly register, and syncs OT / canteen / efficiency / leave from their
 * sources. Then checks readiness, calculates a draft for every population that isn't already HR/Accounts-approved
 * or locked, e-mails the draft (as a CSV) to HR + the owner, and sends a plain-text summary.
 *
 * It NEVER approves attendance, never HR/Accounts-approves, never locks a population, and never recalculates a
 * population that is already HR_APPROVED/ACCOUNTS_APPROVED (that would silently reset the approval - see
 * calculateDraft's own doc comment). Those stay a human action (from the HR OS menu, or the RUN_PAYROLL button
 * panel) once someone has looked at the numbers - this file only removes the clicking that has no judgement call
 * in it, matching Setup > Install triggers / Install reminder triggers already in this project.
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
 * Phase-2 trigger entry point (Day 3, 7am): calculates the payroll draft for all safe populations and e-mails
 * the draft CSV to HR + owner. Runs 1 hour after monthlyAutoPrepRun to stay within Apps Script's execution limit.
 */
function monthlyAutoPrepCalcRun() {
  var period = autoPrepTargetPeriod_(new Date());
  autoPrep_ensureWorkingDays_(period); // safety net: fill any blanks PREPARE_MONTH may have created
  SpreadsheetApp.flush();
  var calcStep = autoPrep_step_('CALCULATE_DRAFT', function () { return autoPrep_calculateSafePopulations_(period); });
  var attStep = autoPrep_step_('GENERATE_ATT_SUMMARY', function () { return autoPrep_generateAttSummary_(period); });
  // CHECK_READINESS already ran in Phase 1 (monthlyAutoPrepRun); skipping here to stay within the 6-minute limit.

  audit('AUTOPREP_CALC_RUN', period, '', { calcOk: calcStep.ok, attSummaryOk: attStep.ok });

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
    sheet = ss.insertSheet(tabName);
    sheet.setTabColor('#00bcd4');
  } else {
    sheet.clearContents();
  }
  sheet.getRange(1, 1, rows.length, HEADER.length).setValues(rows);
  sheet.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  SpreadsheetApp.flush();

  return { employees: rows.length - 1, tab: tabName };
}

// ===== 90_Menu.gs =====
/**
 * 90_Menu.gs - "HR OS" menu (DESIGN section 4). Later-stage items go through callStage_ so the menu works now.
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('HR OS')
    .addSubMenu(ui.createMenu('Setup')
      .addItem('Run setup (idempotent)', 'menuSetup')
      .addItem('Create attendance forms', 'menuCreateForms')
      .addItem('Refresh form rosters', 'menuRefreshRosters')
      .addItem('Install triggers', 'menuInstallTriggers')
      .addItem('Attendance: check form for duplicate columns...', 'menuCheckFormDuplicateColumns')
      .addSeparator()
      .addItem('Install monthly auto-prep trigger', 'menuInstallMonthlyAutoPrep')
      .addItem('Remove monthly auto-prep trigger', 'menuRemoveMonthlyAutoPrep')
      .addItem('Run monthly auto-prep now (prep only)', 'menuRunMonthlyAutoPrepNow')
      .addItem('Run monthly auto-prep: calculate draft now', 'menuRunMonthlyAutoPrepCalcNow'))
    .addItem('About HR OS', 'menuAbout')
    .addSubMenu(ui.createMenu('Employees')
      .addItem('Add or update employee', 'menuEmployeeDialog')
      .addItem('Mark employee exit', 'menuEmployeeExit')
      .addItem('Bulk mark exits', 'menuEmployeeBulkExit'))
    .addSubMenu(ui.createMenu('Month')
      .addItem('Prepare month...', 'menuPrepareMonth')
      .addItem('Open monthly attendance register', 'menuOpenRegister')
      .addItem('Prepare monthly attendance (HR entry)', 'menuPrepareAttendance')
      .addItem('Generate monthly attendance from daily', 'menuGenerateAttendance')
      .addItem('Approve attendance (population)...', 'menuApproveAttendance')
      .addSeparator()
      .addItem('Build daily vs register comparison', 'menuBuildComparison')
      .addItem('Submit dispute decisions', 'menuSubmitDisputes')
      .addItem('Owner: approve attendance disputes', 'menuOwnerApproveDisputes')
      .addSeparator()
      .addItem('Sync leave', 'menuSyncLeave')
      .addItem('Sync OT', 'menuSyncOt')
      .addItem('Sync canteen', 'menuSyncCanteen')
      .addItem('Sync efficiency', 'menuSyncEfficiency')
      .addItem('Sync advance loans', 'menuSyncAdvanceLoans')
      .addItem('Advance: import opening balances...', 'menuAdvanceImportOpening')
      .addItem('Generate advance recoveries...', 'menuAdvanceGenerateRecoveries')
      .addItem('Generate society carry-forward...', 'menuSocietyCarryforward')
      .addItem('Mark feed complete...', 'menuMarkFeed'))
    .addSubMenu(ui.createMenu('Payroll')
      .addItem('Open RUN_PAYROLL', 'menuOpenRunPayroll')
      .addSeparator()
      .addItem('Approve salary structure (HR)...', 'menuApproveSalary')
      .addItem('Approve statutory config (Accounts)...', 'menuApproveStatutory')
      .addItem('Approve category config (owner)...', 'menuApproveCategory')
      .addSeparator()
      .addItem('Check readiness', 'menuCheckReadiness')
      .addItem('Calculate draft', 'menuCalculateDraft')
      .addItem('HR approve (population)', 'menuHrApprove')
      .addItem('Accounts approve (population)', 'menuAccountsApprove')
      .addItem('Approve payroll (single-step + optional lock)', 'menuApprovePayrollSingleStep')
      .addItem('Lock period (population)', 'menuLock')
      .addItem('Reopen (owner only, before lock)', 'menuReopen')
      .addSeparator()
      .addItem('Run top-up for released employees...', 'menuSuppRun')
      .addItem('Top-up: HR approve...', 'menuSuppHrApprove')
      .addItem('Top-up: Accounts approve...', 'menuSuppAccountsApprove')
      .addItem('Top-up: lock...', 'menuSuppLock'))
    .addSubMenu(ui.createMenu('Payslips')
      .addItem('Generate payslips (locked only)', 'menuGeneratePayslips')
      .addItem('Queue emails', 'menuQueueEmails')
      .addItem('Send queued emails', 'menuSendEmails')
      .addSeparator()
      .addItem('Send test payslip to me...', 'menuTestPayslip')
      .addSeparator()
      .addItem('Create consultant & Pune payslip templates', 'menuCreatePayslipTemplates'))
    .addSubMenu(ui.createMenu('Alerts')
      .addItem('Payroll status...', 'menuPayrollStatus')
      .addSeparator()
      .addItem('Telegram: set bot token', 'menuTelegramSetToken')
      .addItem('Telegram: refresh chats', 'menuTelegramRefreshChats')
      .addItem('Telegram: send test message to me', 'menuTelegramTest')
      .addSeparator()
      .addItem('Install reminder triggers', 'menuInstallReminderTriggers')
      .addItem('Remove reminder triggers', 'menuRemoveReminderTriggers'))
    .addToUi();
}
function alert_(title, msg) { SpreadsheetApp.getUi().alert(title, String(msg), SpreadsheetApp.getUi().ButtonSet.OK); }
function ask_(title, prompt) {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt(title, prompt, ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? String(r.getResponseText()).trim() : null;
}
function askPeriod_(title) {
  var p = ask_(title, 'PERIOD (YYYY-MM), minimum ' + HROS_MIN_PERIOD_FLOOR);
  if (p === null) return null;
  guardPeriod_(p);
  return p;
}
function askPopulation_(title) {
  var p = ask_(title, 'Population: ' + populationList().join(' / '));
  if (p === null) return null;
  p = p.toUpperCase();
  if (!isKnownPopulation(p)) throw new Error('Unknown population "' + p + '"');
  return p;
}
/** Run fn, show JSON result or error. */
function run_(title, fn) {
  try {
    var r = fn();
    if (r === null || r === undefined) return;
    alert_(title, typeof r === 'string' ? r : JSON.stringify(r, null, 2));
  } catch (e) {
    alert_(title + ' - refused', e && e.message ? e.message : e);
  }
}
/** Call a later-stage global function if it exists; else tell the user which stage delivers it. */
function callStage_(fnName, stage, args) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof g[fnName] !== 'function') return 'Not yet available (Stage ' + stage + ')';
  return g[fnName].apply(null, args || []);
}
function menuSetup() { run_('Setup', hrosSetup); }
function menuCreateForms() { run_('Create attendance forms', createAttendanceForms); }
function menuRefreshRosters() { run_('Refresh form rosters', refreshAttendanceFormRosters); }
/** The single spreadsheet-level onFormSubmit trigger (attendance forms, OT form, canteen, efficiency). */
function menuInstallTriggers() { run_('Install triggers', installTriggers); }
/** Read-only: lists duplicate header text in a raw form response tab's row 1 so HR can clean up the Google Form by hand. */
function menuCheckFormDuplicateColumns() {
  run_('Attendance: check form for duplicate columns', function () {
    var t = ask_('Attendance: check form for duplicate columns',
      'Raw response tab name (e.g. ' + ATT_FORM_DEFS.VFL.rawTab + ' or ' + ATT_FORM_DEFS.PUNE.rawTab + ')');
    if (!t) return null;
    var r = checkAttFormDuplicateColumns_(t);
    if (!r.duplicates.length) return 'No duplicate headers in ' + r.tab + '.';
    return r.duplicates.map(function (d) {
      return d.header + ': appears ' + d.count + ' times, at columns ' + d.columns.join(', ');
    }).join('\n');
  });
}
function menuPrepareMonth() { run_('Prepare month', function () { var p = askPeriod_('Prepare month'); return p && prepareMonth(p); }); }
function menuPrepareAttendance() { run_('Prepare monthly attendance', function () { var p = askPeriod_('Prepare monthly attendance'); return p && prepareMonthlyAttendance(p); }); }
function menuGenerateAttendance() { run_('Generate monthly attendance', function () { var p = askPeriod_('Generate monthly attendance'); return p && generateMonthlyAttendance(p); }); }
function menuApproveAttendance() {
  run_('Approve attendance', function () {
    var p = askPeriod_('Approve attendance'); if (!p) return null;
    var pop = askPopulation_('Approve attendance'); if (!pop) return null;
    return approveAttendance(p, pop);
  });
}
function menuMarkFeed() {
  run_('Mark feed complete', function () {
    var p = askPeriod_('Mark feed complete'); if (!p) return null;
    var f = ask_('Mark feed complete', 'Feed: ' + FEED_LIST.join(' / ')); if (!f) return null;
    return markFeedComplete(p, f);
  });
}
function menuOpenRegister() { run_('Monthly attendance register', registerOpenDialog); }
function menuSyncLeave() { run_('Sync leave', function () { var p = askPeriod_('Sync leave'); return p && syncLeaveFromSource(p); }); }
function menuBuildComparison() { run_('Daily vs register comparison', function () { var p = askPeriod_('Daily vs register comparison'); return p && buildAttendanceComparison(p); }); }
function menuSubmitDisputes() { run_('Submit dispute decisions', function () { var p = askPeriod_('Submit dispute decisions'); return p && submitDisputeDecisions(p); }); }
/** Shows how many HR-submitted disputes are waiting, asks for a YES, then stamps (the runner check happens inside). */
function menuOwnerApproveDisputes() {
  run_('Owner: approve attendance disputes', function () {
    var p = askPeriod_('Owner: approve attendance disputes'); if (!p) return null;
    var waiting = cmp_storedRows_(p).filter(function (r) {
      return String(r.STATUS).trim().toUpperCase() === 'DISPUTE' && String(r.HR_BY || '').trim() && !String(r.OWNER_DECISION || '').trim();
    });
    var text = waiting.length + ' HR-submitted dispute decision(s) wait for the owner (' +
      waiting.slice(0, 20).map(function (r) { return r.EMP_ID + ' -> ' + r.HR_DECIDED_DAYS + ' days'; }).join(', ') +
      ').\nYou must be logged in as OWNER_APPROVER_EMAIL. Approve them now?';
    if (!confirm_('Owner: approve attendance disputes', text)) return 'Cancelled - nothing was approved.';
    return ownerApproveDisputes(p);
  });
}
function menuSyncOt() { run_('Sync OT', function () { var p = askPeriod_('Sync OT'); return p && callStage_('syncOtFromForm', 2, [p]); }); }
function menuSyncCanteen() { run_('Sync canteen', function () { var p = askPeriod_('Sync canteen'); return p && callStage_('syncCanteenFromForm', 3, [p]); }); }
function menuSyncEfficiency() { run_('Sync efficiency', function () { var p = askPeriod_('Sync efficiency'); return p && callStage_('syncEfficiencyFromForm', 3, [p]); }); }
function menuSyncAdvanceLoans() { run_('Sync advance loans', syncAdvanceLoans); }
function menuAdvanceGenerateRecoveries() { run_('Generate advance recoveries', function () { var p = askPeriod_('Generate advance recoveries'); return p && advanceGenerateRecoveries(p); }); }
function menuSocietyCarryforward() { run_('Generate society carry-forward', function () { var p = askPeriod_('Generate society carry-forward'); return p && societyGenerateCarryforward(p); }); }
function menuAdvanceImportOpening() {
  run_('Advance: import opening balances', function () {
    var text = ask_('Advance: import opening balances', 'Paste one employee per line: EMP_ID, outstanding amount[, monthly instalment]');
    if (!text) return null;
    var parsed = advance_parseImportText(text);
    if (parsed.errors.length) return 'Could not parse:\n' + parsed.errors.join('\n');
    var ledgerRows = readObjects(TABS.ADVANCE_LEDGER);
    var plan = planAdvanceImport(parsed.rows, advance_openEmpSet_(ledgerRows), {});
    if (!plan.ok) {
      var lines = plan.errors.map(function (e) { return 'line ' + e.line + ' ' + e.empId + ': ' + e.reason; });
      return 'Refused - fix these first:\n' + lines.join('\n');
    }
    var preview = plan.toAppend.map(function (v) { return v.empId + ': opening ' + v.outstanding + ', instalment ' + v.instalment; }).join('\n');
    if (!confirm_('Advance: import opening balances', plan.toAppend.length + ' loan(s) will be imported:\n' + preview + '\n\nApply now?')) return 'Cancelled - nothing was imported.';
    return advanceImportOpeningBalances(parsed.rows, {});
  });
}
function menuCheckReadiness() { run_('Check readiness', function () { var p = askPeriod_('Check readiness'); return p && callStage_('checkReadiness', 4, [p]); }); }
function menuCalculateDraft() { run_('Calculate draft', function () { var p = askPeriod_('Calculate draft'); return p && callStage_('calculateDraft', 5, [p]); }); }
function popAction_(title, fnName, stage) {
  run_(title, function () {
    var p = askPeriod_(title); if (!p) return null;
    var pop = askPopulation_(title); if (!pop) return null;
    return callStage_(fnName, stage, [p, pop]);
  });
}
function menuHrApprove() { popAction_('HR approve', 'hrApprove', 6); }
function menuAccountsApprove() { popAction_('Accounts approve', 'accountsApprove', 6); }
function menuLock() { popAction_('Lock period', 'lockPeriod', 7); }
function menuReopen() { popAction_('Reopen', 'reopenPeriod', 6); }
/** Owner single-step approval with an optional immediate lock: Period -> Population -> Confirm Lock (Y/N). */
function menuApprovePayrollSingleStep() {
  run_('Approve payroll (single-step)', function () {
    var p = askPeriod_('Approve payroll (single-step)'); if (!p) return null;
    var pop = askPopulation_('Approve payroll (single-step)'); if (!pop) return null;
    var lockNow = confirm_('Approve payroll (single-step)',
      'Approve ' + p + ' x ' + pop + ' in one step (HR + Accounts)?\n\nConfirm lock: YES = approve and lock immediately, NO = approve only (no lock).');
    return approvePayrollSingleStep(p, pop, lockNow);
  });
}
/** Shows the counts, asks for a YES, then stamps (the runner check happens inside the approve function). */
function confirm_(title, text) {
  var ui = SpreadsheetApp.getUi();
  return ui.alert(title, text, ui.ButtonSet.YES_NO) === ui.Button.YES;
}
function menuApproveSalary() {
  run_('Approve salary structure', function () {
    var p = askPeriod_('Approve salary structure'); if (!p) return null;
    var pop = askPopulation_('Approve salary structure'); if (!pop) return null;
    var plan = planSalaryStructureApproval(p, pop);
    var list = plan.toStamp.slice(0, 40).map(function (t) { return t.empId + ' (from ' + (t.effectiveFrom || '?') + ')'; }).join(', ');
    var text = 'Period ' + p + ', ' + pop + ' (' + plan.tab + '): ' + plan.employees + ' active employee(s), ' + plan.withEffectiveRow +
      ' with an effective row.\n' + plan.toStamp.length + ' pending row(s) will be stamped HR-approved' + (list ? ': ' + list : '') + '; ' +
      plan.alreadyApproved + ' already approved' + (plan.withoutRow.length ? ', ' + plan.withoutRow.length + ' employee(s) have NO structure (' + plan.withoutRow.slice(0, 15).join(', ') + ')' : '') +
      '.\nYou must be logged in as HR_APPROVER_EMAIL. Stamp now?';
    if (!confirm_('Approve salary structure', text)) return 'Cancelled - nothing was stamped.';
    return approveSalaryStructure(p, pop);
  });
}
function menuApproveStatutory() {
  run_('Approve statutory config', function () {
    var p = askPeriod_('Approve statutory config'); if (!p) return null;
    var plan = planStatutoryApproval(p);
    var text = 'Period ' + p + ': ' + plan.keys + ' STATUTORY_CONFIG key(s) apply; ' + plan.toStamp.length + ' will be stamped approved (' +
      plan.toStamp.slice(0, 25).map(function (t) { return t.key; }).join(', ') + '), ' + plan.alreadyApproved +
      ' already approved.\nYou must be logged in as ACCOUNTS_APPROVER_EMAIL. Stamp now?';
    if (!confirm_('Approve statutory config', text)) return 'Cancelled - nothing was stamped.';
    return approveStatutoryConfig(p);
  });
}
function menuApproveCategory() {
  run_('Approve category config', function () {
    var plan = planCategoryApproval();
    var text = plan.rows + ' PAYROLL_CATEGORY_CONFIG row(s); ' + plan.toStamp.length + ' will be stamped approved (' +
      plan.toStamp.map(function (t) { return t.code; }).join(', ') + '), ' + plan.alreadyApproved + ' already approved' +
      (plan.problems.length ? '.\nPROBLEMS (approval will be refused): ' + plan.problems.join('; ') : '') +
      '.\nYou must be logged in as OWNER_APPROVER_EMAIL. Stamp now?';
    if (!confirm_('Approve category config', text)) return 'Cancelled - nothing was stamped.';
    return approveCategoryConfig();
  });
}
function menuEmployeeDialog() { run_('Add or update employee', function () { return empOpenDialog('ADD'); }); }
function hrosVersion_() { return typeof HROS_VERSION === 'undefined' ? 'dev' : HROS_VERSION; }
function menuAbout() {
  alert_('About HR OS', 'Version: ' + hrosVersion_() + '\n\nThe Apps Script project must contain only HR_OS.gs and appsscript.json');
}
function bulkExitLines_(list, label) {
  return list.map(function (x) { return '  ' + label + (x.line ? 'line ' + x.line + ': ' : '') + (x.empId ? x.empId + ' ' : '') + (x.lastWorkingDay || '') +
    ((x.reason || x.note) ? ' - ' + (x.reason || x.note) : ''); });
}
function menuEmployeeBulkExit() {
  run_('Bulk mark exits', function () {
    var text = ask_('Bulk mark exits', 'Paste one employee per line: EMP_ID, DD-MM-YYYY (e.g. E101, 31-07-2026)');
    if (!text) return null;
    var pv = empBulkExit(text, false);
    var lines = ['Will mark Non-Active: ' + pv.done.length + ' | skipped: ' + pv.skipped.length + ' | errors: ' + pv.errors.length, '']
      .concat(bulkExitLines_(pv.done, 'OK ')).concat(bulkExitLines_(pv.skipped, 'SKIP ')).concat(bulkExitLines_(pv.errors, 'ERROR '));
    if (!pv.done.length) return lines.join('\n') + '\n\nNothing to apply.';
    if (!confirm_('Bulk mark exits - apply?', lines.join('\n') + '\n\nApply the ' + pv.done.length + ' exit(s) now? Lines with errors are not applied.')) return 'Cancelled - nothing was changed.';
    return empBulkExit(text, true);
  });
}
function menuEmployeeExit() { run_('Mark employee exit', function () { return empOpenDialog('EXIT'); }); }
function menuSuppRun() { popAction_('Run top-up', 'supplementaryRun', 9); }
function menuSuppHrApprove() { popAction_('Top-up: HR approve', 'supplementaryHrApprove', 9); }
function menuSuppAccountsApprove() { popAction_('Top-up: Accounts approve', 'supplementaryAccountsApprove', 9); }
function menuSuppLock() { popAction_('Top-up: lock', 'supplementaryLock', 9); }
/** Period, population and an optional LOCK_ID (blank = the population's main lock; a top-up lock id for a supplementary set). */
function lockAction_(title, fn) {
  run_(title, function () {
    var p = askPeriod_(title); if (!p) return null;
    var pop = askPopulation_(title); if (!pop) return null;
    var lid = ask_(title, 'LOCK_ID (blank = the main lock of ' + p + ' x ' + pop + '; enter a top-up LOCK_ID for a supplementary set)');
    if (lid === null) return null;
    return callStage_(fn, 8, [p, pop, lid || undefined]);
  });
}
function menuGeneratePayslips() { lockAction_('Generate payslips', 'generatePayslips'); }
function menuQueueEmails() { lockAction_('Queue emails', 'queuePayslipEmails'); }
function menuTestPayslip() {
  run_('Send test payslip to me', function () {
    var id = ask_('Send test payslip to me', 'EMP_ID (blank = VFL1001)'); if (id === null) return null;
    var p = ask_('Send test payslip to me', 'PERIOD YYYY-MM (blank = latest draft, else latest locked)'); if (p === null) return null;
    return callStage_('payslipTestSend', 8, [id || 'VFL1001', p || '']);
  });
}
function menuCreatePayslipTemplates() { run_('Create consultant & Pune payslip templates', createPayslipTemplates); }
function menuSendEmails() { lockAction_('Send queued emails', 'sendQueuedEmails'); }
// ---- Alerts: status, Telegram, reminder triggers (61_Notify.gs, 62_Reminders.gs)
/** Blank period = the previous calendar month (the month being paid). Shows the same digest the month-end e-mail carries. */
function menuPayrollStatus() {
  run_('Payroll status', function () {
    var def = statusDefaultPeriod(status_todayIso_(), getMinPeriod());
    var p = ask_('Payroll status', 'PERIOD (YYYY-MM); blank = ' + def);
    if (p === null) return null;
    p = p || def;
    guardPeriod_(p);
    return statusDigestText(payrollStatus(p), {}).text;
  });
}
function menuTelegramSetToken() {
  run_('Telegram: set bot token', function () {
    notify_requireOwner_();
    var t = ask_('Telegram: set bot token', 'Paste the bot token from @BotFather (it is stored in Script Properties, not in the sheet)');
    return t ? telegramSetToken(t) : null;
  });
}
function menuTelegramRefreshChats() { run_('Telegram: refresh chats', telegramRefreshChats); }
function menuTelegramTest() { run_('Telegram: send test message', telegramSendTestToMe); }
function menuInstallReminderTriggers() { run_('Install reminder triggers', installReminderTriggers); }
function menuRemoveReminderTriggers() { run_('Remove reminder triggers', removeReminderTriggers); }
// ===== 99_Audit.gs =====
/**
 * 99_Audit.gs - append-only audit trail into AUDIT_LOG using its existing header
 * (Timestamp, Module, Status, User, Message). Unknown headers get JSON in the last column.
 */
var AUDIT_MODULE = 'HROS';
/** Pure: map an audit entry onto a header list. Returns array aligned with headers. */
function buildAuditRow(headers, entry) {
  var known = {
    TIMESTAMP: entry.timestamp, MODULE: AUDIT_MODULE, STATUS: entry.action, USER: entry.user,
    MESSAGE: entry.message, ACTION: entry.action, PERIOD: entry.period, POPULATION: entry.population,
    DETAIL: entry.detail
  };
  var row = headers.map(function (h) {
    var k = String(h || '').trim().toUpperCase();
    return (k in known && known[k] != null) ? known[k] : '';
  });
  var hasMessage = headers.some(function (h) {
    var k = String(h || '').trim().toUpperCase();
    return k === 'MESSAGE' || k === 'DETAIL';
  });
  if (!hasMessage && headers.length) {
    row[headers.length - 1] = JSON.stringify({ action: entry.action, period: entry.period,
      population: entry.population, detail: entry.detail });
  }
  return row;
}
function auditUser_() {
  var u = '';
  try { u = Session.getActiveUser().getEmail(); } catch (e) { /* ignore */ }
  if (!u) { try { u = Session.getEffectiveUser().getEmail(); } catch (e2) { /* ignore */ } }
  return u || 'unknown';
}
function audit(action, period, population, detail) {
  var sheet = ensureSheet(TABS.AUDIT_LOG);
  var headers = getHeaders(sheet);
  if (!headers.length) {
    ensureHeaders(sheet, ['Timestamp', 'Module', 'Status', 'User', 'Message']);
    headers = getHeaders(sheet);
  }
  var d = detail == null ? '' : (typeof detail === 'string' ? detail : JSON.stringify(detail));
  var msg = [action, period ? 'period=' + period : '', population ? 'pop=' + population : '', d]
    .filter(function (x) { return x; }).join(' | ');
  var row = buildAuditRow(headers, {
    timestamp: Utilities.formatDate(new Date(), HROS_TZ, 'yyyy-MM-dd HH:mm:ss'),
    action: action, period: period || '', population: population || '', detail: d, message: msg, user: auditUser_()
  });
  var start = sheet.getLastRow() + 1;
  sheet.getRange(start, 1, 1, headers.length).setValues([row]);
}

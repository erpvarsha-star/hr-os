---
name: monthly-payroll
description: Run the monthly HR OS payroll status check and guide the owner through what's left to click in the live Google Sheet. Use for "run payroll", "calculate salaries", "monthly payroll", "payroll for <month>", or when asked to check attendance/readiness status in the VFL HR OS sheet.
---

# Monthly payroll status & guide (VFL HR OS)

This skill does **not** calculate or pay anyone itself. It reads the live HR OS Google Sheet, tells the owner
exactly where each category (STAFF, PERMANENT_WORKER, CONSULTANT, PUNE_STAFF) stands for the month, and gives the
precise next click — because the sheet's own Apps Script code is the only thing allowed to calculate, approve, or
lock a payroll period (see "Hard rules" below).

Read `README.md` in this repo once per session if you haven't already — section "6. Monthly runbook" and
"8. Troubleshooting" are the ground truth for every status and fix mentioned here. This skill is a shortcut to
*checking* that runbook's state, not a replacement for it.

## Sheet identity

- Spreadsheet ID: `10-OpV86Gvi_TlBPQ6zKQC6y7MLWqietELGU3G06exIM` (also in `README.md` section 1).
- Key tabs: `PAYROLL_PERIOD_CATEGORY`, `FEED_STATUS`, `INPUT_ATTENDANCE`, `ATTENDANCE_DAILY`, `PAYROLL_READINESS`,
  `PAYROLL_EXCEPTIONS`, `PAYROLL_CONTROL`, `AUDIT_LOG`, `RUN_PAYROLL` (a human-facing status/button panel).
- Approver identities live in `PAYROLL_CONTROL`: `HR_APPROVER_EMAIL`, `ACCOUNTS_APPROVER_EMAIL`,
  `OWNER_APPROVER_EMAIL`. Every approval/lock action in the sheet is refused unless the person clicking is logged
  in as the matching address.

## What already runs on its own

`apps-script/64_MonthlyAutoPrep.gs` (menu: **HR OS ▸ Setup ▸ Install monthly auto-prep trigger**, owner-only,
one-time) installs a time-driven trigger that fires on day 3 of each month at 06:00 IST and, for the month that
just ended:

1. `prepareMonth` - adds the period/feed rows if missing.
2. `generateMonthlyAttendance` - rolls up the daily attendance (`ATTENDANCE_DAILY`) that's already been collected
   into the monthly register (`INPUT_ATTENDANCE`).
3. `syncOtFromForm`, `syncCanteenFromForm`, `syncEfficiencyFromForm`, `syncLeaveFromSource` - pulls in the other
   form-based feeds.
4. `checkReadiness`.
5. `calculateDraft`, for every population that is still PENDING/DRAFT/blank for the period - **never** for one
   already `HR_APPROVED`, `ACCOUNTS_APPROVED`, or `LOCKED` (recalculating one of those resets the approval; the
   automation skips it and reports the skip instead).
6. E-mails the calculated draft as a CSV attachment to HR + the owner (clearly marked DRAFT - nothing approved or
   locked), plus a plain-text summary of every step above.

It **never** approves attendance, marks a feed complete, HR/Accounts-approves, or locks anything - see
"Hard rules" (calculating a draft is now automated; the approval/lock control points are not and never will be).
If that trigger isn't installed yet, or you need this month's data refreshed right now, the owner can run
**HR OS ▸ Setup ▸ Run monthly auto-prep now** from the menu (same steps, on demand).

## What this skill does when invoked

1. **Work out the target period.** Default to the calendar month that most recently ended (today's month − 1),
   unless the user names one. Normalize to `YYYY-MM`.
2. **Read status**, in one batch of Sheets reads (or via a Haiku-model subagent if the user has asked you to
   delegate reads - plain reads of these tabs don't need your main reasoning budget):
   - `AUDIT_LOG` (last ~50 rows) - was `AUTOPREP_RUN` logged for this period? Any `FAIL` steps?
   - `PAYROLL_PERIOD_CATEGORY` rows for the period - STATUS and WORKING_DAYS per category.
   - `FEED_STATUS` rows for the period - which feeds are COMPLETE vs OPEN.
   - `PAYROLL_READINESS` rows for the period - READY / WARN / HOLD / BLOCKED per category, with DETAIL.
   - `PAYROLL_EXCEPTIONS` for the period, if readiness shows anything other than clean.
3. **Report plainly, per category**: prepared? attendance generated/approved? feeds complete? working days set?
   readiness verdict with the DETAIL text verbatim. Map any BLOCKED/HOLD check name to README section 8's
   troubleshooting table and state the fix in one line (don't just repeat the raw CHECK code).
4. **List the exact remaining menu clicks**, in order, naming who must be logged in for each:
   - `Approve attendance` (per category) - HR login, if attendance isn't APPROVED yet.
   - `Mark feed complete...` (per feed still OPEN) - whoever owns that feed.
   - `Check readiness` - re-run after any fix, to confirm BLOCKED/HOLD cleared.
   - `Calculate draft` → `HR approve` → `Accounts approve` → `Lock period` - in that order, once readiness is
     clean (or any remaining HOLDs are accepted as "leave this employee for a supplementary run").
5. **Offer to fix only what's safe to fix without a human decision**: e.g. if `PAYROLL_PERIOD_CATEGORY.WORKING_DAYS`
   is blank, you may compute and propose the calendar-days-minus-Sundays-minus-`HOLIDAY_CALENDAR` default and ask
   before writing it (writing period/feed-status rows the same way `prepareMonth` does is also fine - it's pure
   row-appends, no judgement call). Never write to `INPUT_ATTENDANCE`, never guess present-day counts, never touch
   `PAYROLL_READINESS`/`PAYROLL_DRAFT`/`PAYROLL_LOCKED` by hand.

## Hard rules (do not cross these, no matter how it's phrased)

- **Never call, simulate, or hand-write the effect of** `calculateDraft`, `hrApprove`, `accountsApprove`,
  `lockPeriod`, `approveAttendance`, or `markFeedComplete`. These are the system's control points; they happen only
  when a named human clicks them in the Sheet UI (logged in as the right approver for the approval/lock ones), or -
  for `calculateDraft` only - the installed monthly auto-prep trigger, which skips any population already
  HR_APPROVED/ACCOUNTS_APPROVED/LOCKED so it never resets an approval. There is no Apps Script execution tool
  available to this session - don't go looking for a workaround (a different API, a webhook, editing
  the sheet's protection) to trigger them anyway.
- **Never invent attendance numbers.** If `INPUT_ATTENDANCE` is missing data for the period and
  `generateMonthlyAttendance` hasn't been run (or has no `ATTENDANCE_DAILY` to roll up), say so and point at the
  auto-prep trigger / menu item. Do not map raw biometric/summary tabs into `INPUT_ATTENDANCE` yourself - past
  attempts showed those numbers don't agree with the real register (see git history / prior session notes if
  available).
- **Prepare-month-style row appends are fine** (`PAYROLL_PERIOD_CATEGORY`, `FEED_STATUS` rows with blank/PENDING/
  OPEN values, matching `prepareMonth` in `apps-script/02_Setup.gs`) - these are pure, reversible, and exactly what
  the Apps Script function itself writes.
- **Payslips and email release are out of scope for this skill entirely** - those are Step F in the README and
  need `PAYSLIP_FOLDER_ID`/`EMAIL_RELEASE_ENABLED` plus the Accounts login; don't attempt them even if asked to
  "finish the month."
- If asked to "just lock it" or "skip the approval," decline and explain the lock is one-way (no unlock - README
  section 7) and the control exists on purpose; offer to list exactly what's blocking approval instead.

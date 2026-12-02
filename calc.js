/*
 * Dues calculation engine.
 * Works in the browser (window.DuesCalc) and in Node (require('./calc.js')) so it can be tested.
 *
 * Rules implemented (MSMED Act, 2006 — verify against the official text before relying on them):
 *  - Day of acceptance = day of delivery, unless the buyer objected in writing within 15 days;
 *    then it is the day the objection was removed (user enters that as "acceptance date").
 *  - Section 15: pay by the agreed date; the agreed period can never exceed 45 days from acceptance.
 *    With no written agreement, pay before the "appointed day" = the day after 15 days from acceptance.
 *  - Section 16: if late, compound interest with monthly rests at 3x the RBI Bank Rate,
 *    from the day after the due date until payment.
 * All dates are ISO strings "YYYY-MM-DD" handled in UTC to avoid time-zone bugs.
 */
(function (root) {
  'use strict';

  const DAY_MS = 24 * 60 * 60 * 1000;
  const MAX_AGREED_DAYS = 45;
  const DEFAULT_DAYS_NO_AGREEMENT = 15;

  function parseISO(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const [y, m, d] = iso.split('-').map(Number);
    const t = Date.UTC(y, m - 1, d);
    const back = new Date(t);
    if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
    return t;
  }

  function toISO(t) {
    return new Date(t).toISOString().slice(0, 10);
  }

  function addDays(iso, n) {
    const t = parseISO(iso);
    if (t === null) return null;
    return toISO(t + n * DAY_MS);
  }

  function daysBetween(fromISO, toISOstr) {
    const a = parseISO(fromISO);
    const b = parseISO(toISOstr);
    if (a === null || b === null) return null;
    return Math.round((b - a) / DAY_MS);
  }

  // Add calendar months, clamping the day (31 Jan + 1 month = 28/29 Feb).
  function addMonths(iso, n) {
    const t = parseISO(iso);
    if (t === null) return null;
    const d = new Date(t);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + n;
    const day = d.getUTCDate();
    const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return toISO(Date.UTC(y, m, Math.min(day, lastDay)));
  }

  /** Due date: last day on which payment is still on time. */
  function dueDate(inv) {
    const accept = inv.acceptanceDate || inv.deliveryDate;
    if (!parseISO(accept)) return null;
    let days = DEFAULT_DAYS_NO_AGREEMENT;
    if (inv.hasAgreement) {
      const agreed = Number(inv.agreedDays);
      days = Number.isFinite(agreed) && agreed >= 0 ? Math.min(agreed, MAX_AGREED_DAYS) : MAX_AGREED_DAYS;
    }
    return addDays(accept, days);
  }

  /**
   * Compound interest with monthly rests.
   * Interest runs from the day after `due` up to and including `until`.
   * Full calendar months compound; leftover days accrue simple interest on the compounded balance.
   */
  function compoundInterest(principal, annualRatePct, due, until) {
    const P = Number(principal);
    if (!(P > 0)) return { interest: 0, daysLate: 0, months: 0, extraDays: 0 };
    const daysLate = daysBetween(due, until);
    if (daysLate === null || daysLate <= 0) return { interest: 0, daysLate: 0, months: 0, extraDays: 0 };
    const r = Number(annualRatePct) / 100;
    const start = due; // interest accrues for each day after `due`
    let months = 0;
    while (true) {
      const next = addMonths(start, months + 1);
      if (daysBetween(next, until) >= 0) months += 1;
      else break;
    }
    const extraDays = daysBetween(addMonths(start, months), until);
    const amount = P * Math.pow(1 + r / 12, months) * (1 + (r * extraDays) / 365);
    return { interest: round2(amount - P), daysLate, months, extraDays };
  }

  function round2(x) {
    return Math.round(x * 100) / 100;
  }

  /**
   * Full status of one invoice.
   * inv: { amount, deliveryDate, acceptanceDate?, hasAgreement, agreedDays?, paidAmount?, paidDate? }
   */
  function analyseInvoice(inv, bankRatePct, todayISO) {
    const rate = 3 * Number(bankRatePct);
    const amount = Number(inv.amount) || 0;
    const paid = Math.min(Number(inv.paidAmount) || 0, amount);
    const outstanding = round2(amount - paid);
    const due = dueDate(inv);
    if (!due) return { valid: false, error: 'Enter a valid delivery date' };

    let interestOnPaid = 0;
    if (paid > 0 && parseISO(inv.paidDate)) {
      interestOnPaid = compoundInterest(paid, rate, due, inv.paidDate).interest;
    }
    const open = compoundInterest(outstanding, rate, due, todayISO);
    const interest = round2(interestOnPaid + open.interest);

    const daysToDue = daysBetween(todayISO, due);
    let status;
    if (outstanding <= 0) status = interest > 0 ? 'paid-late' : 'paid';
    else if (daysToDue >= 0) status = daysToDue <= 3 ? 'due-soon' : 'not-due';
    else status = 'overdue';

    return {
      valid: true,
      dueDate: due,
      rate,
      outstanding,
      interest,
      daysOverdue: outstanding > 0 && daysToDue < 0 ? -daysToDue : 0,
      daysToDue: outstanding > 0 && daysToDue >= 0 ? daysToDue : null,
      status,
      claimTotal: round2(outstanding + interest),
    };
  }

  /** Is the seller likely covered by the MSMED delayed-payment protections? */
  function eligibility(profile) {
    const notes = [];
    let ok = true;
    if (profile.size === 'medium') {
      ok = false;
      notes.push('Delayed-payment protections (Sections 15–17 MSMED Act) cover micro and small enterprises, not medium ones.');
    }
    if (profile.activity === 'trading') {
      ok = false;
      notes.push('Trading units (retail/wholesale) are generally not eligible to file delayed-payment cases on the MSME ODR portal.');
    }
    if (!profile.udyam) {
      notes.push('Udyam registration is needed to file a case. Add your Udyam number.');
    }
    return { ok, notes };
  }

  const api = { parseISO, toISO, addDays, addMonths, daysBetween, dueDate, compoundInterest, analyseInvoice, eligibility, round2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DuesCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);

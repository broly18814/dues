// Run with:  node --test test/
const test = require('node:test');
const assert = require('node:assert');
const C = require('../calc.js');

test('due date: no written agreement = acceptance + 15 days', () => {
  assert.strictEqual(C.dueDate({ deliveryDate: '2026-10-01', hasAgreement: false }), '2026-10-16');
});

test('due date: agreed 30 days', () => {
  assert.strictEqual(C.dueDate({ deliveryDate: '2026-10-01', hasAgreement: true, agreedDays: 30 }), '2026-10-31');
});

test('due date: agreed 90 days is capped at 45', () => {
  assert.strictEqual(C.dueDate({ deliveryDate: '2026-10-01', hasAgreement: true, agreedDays: 90 }), '2026-11-15');
});

test('due date uses acceptance date when buyer objected', () => {
  assert.strictEqual(
    C.dueDate({ deliveryDate: '2026-10-01', acceptanceDate: '2026-10-10', hasAgreement: false }),
    '2026-10-25'
  );
});

test('no interest when paid on or before due date', () => {
  const r = C.compoundInterest(100000, 17.25, '2026-10-16', '2026-10-16');
  assert.strictEqual(r.interest, 0);
});

test('exactly one month late = one monthly rest', () => {
  // 1,00,000 at 17.25% p.a. for 1 month: 100000 * 0.1725/12 = 1437.50
  const r = C.compoundInterest(100000, 17.25, '2026-10-16', '2026-11-16');
  assert.strictEqual(r.months, 1);
  assert.strictEqual(r.extraDays, 0);
  assert.strictEqual(r.interest, 1437.5);
});

test('two months compound', () => {
  // 100000 * ((1+0.014375)^2 - 1) = 2895.66
  const r = C.compoundInterest(100000, 17.25, '2026-10-16', '2026-12-16');
  assert.strictEqual(r.months, 2);
  assert.strictEqual(r.interest, 2895.66);
});

test('partial month adds simple interest on compounded balance', () => {
  // 1 month + 10 days: 101437.5 * (1 + 0.1725*10/365) - 100000
  const expected = Math.round((101437.5 * (1 + (0.1725 * 10) / 365) - 100000) * 100) / 100;
  const r = C.compoundInterest(100000, 17.25, '2026-10-16', '2026-11-26');
  assert.strictEqual(r.interest, expected);
});

test('month-end clamping (31 Jan + 1 month = 28 Feb 2027)', () => {
  assert.strictEqual(C.addMonths('2027-01-31', 1), '2027-02-28');
});

test('analyseInvoice: overdue unpaid invoice', () => {
  const a = C.analyseInvoice(
    { amount: 100000, deliveryDate: '2026-10-01', hasAgreement: false },
    5.75,
    '2026-11-16'
  );
  assert.strictEqual(a.status, 'overdue');
  assert.strictEqual(a.dueDate, '2026-10-16');
  assert.strictEqual(a.daysOverdue, 31);
  assert.strictEqual(a.rate, 17.25);
  assert.strictEqual(a.interest, 1437.5);
  assert.strictEqual(a.claimTotal, 101437.5);
});

test('analyseInvoice: paid late still shows interest owed', () => {
  const a = C.analyseInvoice(
    { amount: 50000, deliveryDate: '2026-09-01', hasAgreement: true, agreedDays: 30, paidAmount: 50000, paidDate: '2026-11-01' },
    5.75,
    '2026-12-02'
  );
  assert.strictEqual(a.status, 'paid-late');
  assert.strictEqual(a.outstanding, 0);
  assert.ok(a.interest > 0);
});

test('analyseInvoice: not yet due', () => {
  const a = C.analyseInvoice({ amount: 1000, deliveryDate: '2026-12-01', hasAgreement: true, agreedDays: 45 }, 5.75, '2026-12-02');
  assert.strictEqual(a.status, 'not-due');
  assert.strictEqual(a.interest, 0);
});

test('invalid date rejected', () => {
  assert.strictEqual(C.parseISO('2026-02-30'), null);
  assert.strictEqual(C.analyseInvoice({ amount: 1, deliveryDate: 'bad' }, 5.75, '2026-12-02').valid, false);
});

test('eligibility: medium or trading not covered', () => {
  assert.strictEqual(C.eligibility({ size: 'micro', activity: 'manufacturing', udyam: 'UDYAM-XX-00-0000000' }).ok, true);
  assert.strictEqual(C.eligibility({ size: 'medium', activity: 'services', udyam: 'x' }).ok, false);
  assert.strictEqual(C.eligibility({ size: 'small', activity: 'trading', udyam: 'x' }).ok, false);
});

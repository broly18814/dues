/* Single-invoice interest calculator for the guide page. Uses calc.js. */
(function () {
  var C = window.DuesCalc;
  var f = document.getElementById('calc');
  var out = document.getElementById('calc-result');
  if (!f || !C) return;
  var inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function today() { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function fmt(iso) { var t = C.parseISO(iso); return t === null ? '—' : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  f.delivery.value = C.addDays(today(), -60);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var amount = parseFloat(f.amount.value), rate = parseFloat(f.rate.value);
    if (!(amount > 0) || !C.parseISO(f.delivery.value) || !(rate >= 0)) { out.hidden = false; out.textContent = 'Please enter the amount, delivery date and Bank Rate.'; return; }
    var due = C.dueDate({ deliveryDate: f.delivery.value, hasAgreement: f.agreed.checked, agreedDays: f.days.value === '' ? '' : parseInt(f.days.value, 10) });
    var until = C.parseISO(f.paid.value) ? f.paid.value : today();
    var r = C.compoundInterest(amount, 3 * rate, due, until);
    out.hidden = false;
    out.innerHTML = '<p><b>Due date:</b> ' + fmt(due) + '</p>' +
      (r.daysLate > 0
        ? '<p><b>Days late:</b> ' + r.daysLate + ' (up to ' + fmt(until) + ')</p><p><b>Rate:</b> ' + (3 * rate).toFixed(2) + '% a year, compounded monthly</p>' +
          '<p class="big"><b>Interest:</b> ' + inr.format(r.interest) + '</p><p><b>Total to claim:</b> ' + inr.format(amount + r.interest) + '</p>'
        : '<p class="big">Not late yet. No interest is due.</p>') +
      '<p class="note-small">Estimate using one Bank Rate for the whole period. Not legal advice.</p>';
  });
})();

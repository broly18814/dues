/* Single-invoice interest calculator for the guide pages (English and Hindi). Uses calc.js. */
(function () {
  var C = window.DuesCalc;
  var f = document.getElementById('calc');
  var out = document.getElementById('calc-result');
  if (!f || !C) return;

  var hi = (document.documentElement.lang || '').indexOf('hi') === 0;
  var T = hi ? {
    locale: 'hi-IN',
    missing: 'कृपया रकम, डिलीवरी की तारीख और बैंक रेट भरें।',
    due: 'आखिरी तारीख:',
    late: 'कितने दिन लेट:',
    upto: function (d) { return '(' + d + ' तक)'; },
    rate: 'दर:',
    rateUnit: '% सालाना, मासिक चक्रवृद्धि',
    interest: 'ब्याज:',
    total: 'कुल माँगी जाने वाली रकम:',
    notLate: 'अभी लेट नहीं है। कोई ब्याज नहीं बनता।',
    note: 'पूरी अवधि के लिए एक ही बैंक रेट पर अनुमान। कानूनी सलाह नहीं।'
  } : {
    locale: 'en-IN',
    missing: 'Please enter the amount, delivery date and Bank Rate.',
    due: 'Due date:',
    late: 'Days late:',
    upto: function (d) { return '(up to ' + d + ')'; },
    rate: 'Rate:',
    rateUnit: '% a year, compounded monthly',
    interest: 'Interest:',
    total: 'Total to claim:',
    notLate: 'Not late yet. No interest is due.',
    note: 'Estimate using one Bank Rate for the whole period. Not legal advice.'
  };

  var inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function today() { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function fmt(iso) { var t = C.parseISO(iso); return t === null ? '—' : new Date(t).toLocaleDateString(T.locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }

  f.delivery.value = C.addDays(today(), -60);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var amount = parseFloat(f.amount.value), rate = parseFloat(f.rate.value);
    if (!(amount > 0) || !C.parseISO(f.delivery.value) || !(rate >= 0)) { out.hidden = false; out.textContent = T.missing; return; }
    var due = C.dueDate({ deliveryDate: f.delivery.value, hasAgreement: f.agreed.checked, agreedDays: f.days.value === '' ? '' : parseInt(f.days.value, 10) });
    var until = C.parseISO(f.paid.value) ? f.paid.value : today();
    var r = C.compoundInterest(amount, 3 * rate, due, until);
    out.hidden = false;
    out.innerHTML = '<p><b>' + T.due + '</b> ' + fmt(due) + '</p>' +
      (r.daysLate > 0
        ? '<p><b>' + T.late + '</b> ' + r.daysLate + ' ' + T.upto(fmt(until)) + '</p>' +
          '<p><b>' + T.rate + '</b> ' + (3 * rate).toFixed(2) + T.rateUnit + '</p>' +
          '<p class="big"><b>' + T.interest + '</b> ' + inr.format(r.interest) + '</p>' +
          '<p><b>' + T.total + '</b> ' + inr.format(amount + r.interest) + '</p>'
        : '<p class="big">' + T.notLate + '</p>') +
      '<p class="note-small">' + T.note + '</p>';
  });
})();

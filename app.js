/* Dues — screen logic. Data lives only in this browser (localStorage). */
(function () {
  'use strict';
  const C = window.DuesCalc;
  const STORE_KEY = 'dues.v1';
  const DEFAULT_BANK_RATE = 5.75; // rbi.org.in "Bank Rate", checked 2 Dec 2026

  // ---------- state ----------
  let state = load();

  function blankState() {
    return {
      profile: { name: '', udyam: '', size: 'micro', activity: 'manufacturing', phone: '' },
      settings: { bankRate: DEFAULT_BANK_RATE },
      invoices: [],
    };
  }

  function normalise(s) {
    const b = blankState();
    return {
      profile: Object.assign(b.profile, (s && s.profile) || {}),
      settings: Object.assign(b.settings, (s && s.settings) || {}),
      invoices: s && Array.isArray(s.invoices) ? s.invoices : [],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? normalise(JSON.parse(raw)) : blankState();
    } catch (e) {
      return blankState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('This browser would not save. Use “Save a backup file”.');
    }
  }

  // ---------- helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (x) => inr0.format(Math.round(x || 0));
  const money2 = (x) => inr2.format(x || 0);

  function todayISO() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function fmtDate(iso) {
    const t = C.parseISO(iso);
    if (t === null) return '—';
    return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function statusText(a) {
    switch (a.status) {
      case 'overdue': return `${plural(a.daysOverdue, 'day')} late`;
      case 'due-soon': return a.daysToDue === 0 ? 'Due today' : `Due in ${plural(a.daysToDue, 'day')}`;
      case 'not-due': return `Due in ${plural(a.daysToDue, 'day')}`;
      case 'paid': return 'Paid on time';
      case 'paid-late': return 'Paid late, interest due';
      default: return '';
    }
  }

  function analysed() {
    const today = todayISO();
    return state.invoices
      .map((inv) => ({ inv, a: C.analyseInvoice(inv, state.settings.bankRate, today) }))
      .filter((r) => r.a.valid);
  }

  function currentFilter() {
    const el = document.querySelector('input[name="filter"]:checked');
    return el ? el.value : 'open';
  }

  // ---------- render ----------
  function render() {
    const rows = analysed();

    let outstanding = 0, overdue = 0, overdueCount = 0, interest = 0, soon = 0;
    for (const { a } of rows) {
      outstanding += a.outstanding;
      interest += a.interest;
      if (a.status === 'overdue') { overdue += a.outstanding; overdueCount += 1; }
      if (a.outstanding > 0 && a.daysToDue !== null && a.daysToDue <= 7) soon += a.outstanding;
    }

    const h = $('#headline');
    if (!rows.length) {
      h.textContent = 'Nothing written down yet.';
    } else if (outstanding <= 0) {
      h.innerHTML = interest > 0
        ? `Everyone has paid. You can still ask for <span class="amt">${money(interest)}</span> in interest.`
        : 'Everyone has paid. Nothing is owed to you.';
    } else if (overdue > 0) {
      h.innerHTML = `Buyers owe you <span class="amt">${money(outstanding)}</span>. <span class="late-amt">${money(overdue)}</span> of it is late.`;
    } else {
      h.innerHTML = `Buyers owe you <span class="amt">${money(outstanding)}</span>. None of it is late yet.`;
    }

    $('#s-outstanding').textContent = money(outstanding);
    $('#s-overdue').textContent = money(overdue);
    $('#s-overdue-count').textContent = overdueCount ? `on ${plural(overdueCount, 'invoice')}` : '';
    $('#s-interest').textContent = money(interest);
    $('#s-rate').textContent = `at ${C.round2(3 * state.settings.bankRate)}% a year`;
    $('#s-soon').textContent = money(soon);

    renderNote();
    renderBuyers(rows);
    renderInvoices(rows);
  }

  function renderNote() {
    const box = $('#eligibility');
    const p = state.profile;
    if (!state.invoices.length) { box.hidden = true; return; }
    const e = C.eligibility(p);
    if (!e.notes.length) { box.hidden = true; return; }
    box.hidden = false;
    const lead = e.ok
      ? 'Before you send a firm reminder:'
      : 'The late-payment law may not cover your business:';
    box.innerHTML = `<p><b>${lead}</b></p><ul>${e.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
      <p><button class="link strong" type="button" data-open-settings>Add your business details</button></p>`;
  }

  function renderBuyers(rows) {
    const map = new Map();
    for (const { inv, a } of rows) {
      if (a.outstanding <= 0 && a.interest <= 0) continue;
      const key = (inv.buyer || '').trim().toLowerCase();
      const b = map.get(key) || { name: inv.buyer, outstanding: 0, overdue: 0, interest: 0, maxDays: 0, count: 0 };
      b.outstanding += a.outstanding;
      b.interest += a.interest;
      b.count += 1;
      if (a.status === 'overdue') b.overdue += a.outstanding;
      b.maxDays = Math.max(b.maxDays, a.daysOverdue);
      map.set(key, b);
    }
    const list = [...map.values()].sort((x, y) => y.overdue - x.overdue || y.outstanding - x.outstanding);
    if (!list.length) {
      $('#buyers').innerHTML = '<p class="empty">No one owes you anything right now.</p>';
      return;
    }
    const tot = list.reduce((t, b) => ({ o: t.o + b.outstanding, l: t.l + b.overdue, i: t.i + b.interest }), { o: 0, l: 0, i: 0 });
    $('#buyers').innerHTML = `
      <table class="ledger">
        <thead><tr><th>Buyer</th><th class="num">Owes you</th><th class="num">Of which late</th><th class="num">Interest</th><th class="num">Longest wait</th></tr></thead>
        <tbody>
          ${list.map((b) => `
          <tr class="${b.overdue > 0 ? 'is-late' : ''}">
            <td><span class="party">${esc(b.name)}</span><span class="sub">${plural(b.count, 'invoice')}</span></td>
            <td class="num" data-label="Owes you">${money(b.outstanding)}</td>
            <td class="num owed${b.overdue ? '' : ' nil'}" data-label="Of which late">${b.overdue ? money(b.overdue) : '—'}</td>
            <td class="num${b.interest ? '' : ' nil'}" data-label="Interest">${b.interest ? money(b.interest) : '—'}</td>
            <td class="num${b.maxDays ? '' : ' nil'}" data-label="Longest wait">${b.maxDays ? plural(b.maxDays, 'day') + ' late' : '—'}</td>
          </tr>`).join('')}
        </tbody>
        ${list.length > 1 ? `<tfoot><tr>
          <td>Total</td>
          <td class="num" data-label="Owes you">${money(tot.o)}</td>
          <td class="num" data-label="Of which late">${money(tot.l)}</td>
          <td class="num" data-label="Interest">${money(tot.i)}</td>
          <td class="num"></td>
        </tr></tfoot>` : ''}
      </table>`;
  }

  function renderInvoices(rows) {
    const f = currentFilter();
    const filtered = rows
      .filter(({ a }) => {
        if (f === 'open') return a.outstanding > 0 || a.status === 'paid-late';
        if (f === 'overdue') return a.status === 'overdue';
        return true;
      })
      .sort((x, y) => (y.a.daysOverdue - x.a.daysOverdue) || x.a.dueDate.localeCompare(y.a.dueDate));

    if (!filtered.length) {
      $('#invoices').innerHTML = state.invoices.length
        ? '<p class="empty">Nothing here for this view.</p>'
        : '<p class="empty">Write down your first unpaid invoice with “Add an invoice”, or fill in a few sample ones to see how it works.</p>';
      return;
    }

    $('#invoices').innerHTML = `
      <table class="ledger">
        <thead><tr>
          <th>Buyer &amp; invoice</th><th class="num">Amount</th><th class="num">Still to come</th>
          <th class="num">Due by</th><th class="num">Interest</th><th>Status</th><th><span class="sr">Actions</span></th>
        </tr></thead>
        <tbody>
          ${filtered.map(({ inv, a }) => `
          <tr data-id="${esc(inv.id)}" class="${a.status === 'overdue' ? 'is-late' : ''}">
            <td><span class="party">${esc(inv.buyer)}</span>
              <span class="sub">No. ${esc(inv.invoiceNo)} · delivered ${fmtDate(inv.deliveryDate)}</span></td>
            <td class="num" data-label="Amount">${money(Number(inv.amount))}</td>
            <td class="num owed${a.outstanding > 0 ? '' : ' nil'}" data-label="Still to come">${a.outstanding > 0 ? money(a.outstanding) : '—'}</td>
            <td class="num" data-label="Due by">${fmtDate(a.dueDate)}</td>
            <td class="num${a.interest > 0 ? '' : ' nil'}" data-label="Interest">${a.interest > 0 ? money(a.interest) : '—'}</td>
            <td><span class="status ${a.status}">${statusText(a)}</span></td>
            <td><div class="row-links">
              ${a.outstanding > 0 || a.interest > 0 ? '<button class="link strong" data-act="remind" type="button">Remind</button>' : ''}
              ${a.outstanding > 0 ? '<button class="link" data-act="paid" type="button">Mark paid</button>' : ''}
              <button class="link" data-act="edit" type="button">Edit</button>
              <button class="link danger" data-act="delete" type="button">Delete</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  }

  // ---------- business details ----------
  function fillProfileForm() {
    const f = $('#profile-form');
    f.name.value = state.profile.name;
    f.udyam.value = state.profile.udyam;
    f.size.value = state.profile.size;
    f.activity.value = state.profile.activity;
    f.phone.value = state.profile.phone;
    f.bankRate.value = state.settings.bankRate;
  }

  $('#profile-form').addEventListener('input', (e) => {
    const f = e.currentTarget;
    state.profile = {
      name: f.name.value.trim(),
      udyam: f.udyam.value.trim(),
      size: f.size.value,
      activity: f.activity.value,
      phone: f.phone.value.trim(),
    };
    const br = parseFloat(f.bankRate.value);
    if (Number.isFinite(br) && br >= 0 && br <= 20) state.settings.bankRate = br;
    save();
    render();
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-settings]')) {
      const s = $('#settings');
      s.open = true;
      s.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => $('#profile-form').name.focus(), 350);
    }
  });

  // ---------- invoice dialog ----------
  const dlgInv = $('#dlg-invoice');
  const invForm = $('#invoice-form');
  const FIELDS = ['id', 'buyer', 'buyerEmail', 'invoiceNo', 'invoiceDate', 'amount', 'deliveryDate', 'acceptanceDate', 'agreedDays', 'paidAmount', 'paidDate'];

  function openInvoice(inv) {
    invForm.reset();
    $('#invoice-error').textContent = '';
    $('#dlg-invoice-title').textContent = inv ? 'Change this invoice' : 'Add an invoice';
    if (inv) {
      for (const k of FIELDS) invForm[k].value = inv[k] == null ? '' : inv[k];
      invForm.hasAgreement.checked = !!inv.hasAgreement;
    } else {
      invForm.id.value = '';
      invForm.deliveryDate.value = todayISO();
    }
    dlgInv.showModal();
    invForm.buyer.focus();
  }

  invForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = invForm;
    const inv = {
      id: f.id.value || uid(),
      buyer: f.buyer.value.trim(),
      buyerEmail: f.buyerEmail.value.trim(),
      invoiceNo: f.invoiceNo.value.trim(),
      invoiceDate: f.invoiceDate.value,
      amount: parseFloat(f.amount.value),
      deliveryDate: f.deliveryDate.value,
      acceptanceDate: f.acceptanceDate.value,
      hasAgreement: f.hasAgreement.checked,
      agreedDays: f.agreedDays.value === '' ? '' : parseInt(f.agreedDays.value, 10),
      paidAmount: f.paidAmount.value === '' ? 0 : parseFloat(f.paidAmount.value),
      paidDate: f.paidDate.value,
    };
    const err = validate(inv);
    if (err) { $('#invoice-error').textContent = err; return; }
    const i = state.invoices.findIndex((x) => x.id === inv.id);
    if (i >= 0) state.invoices[i] = inv; else { state.invoices.push(inv); track('invoice-added'); }
    save();
    dlgInv.close();
    render();
    toast('Saved');
  });

  function validate(inv) {
    if (!inv.buyer) return 'Who is the buyer?';
    if (!inv.invoiceNo) return 'Add the invoice number.';
    if (!(inv.amount > 0)) return 'The amount should be more than zero.';
    if (!C.parseISO(inv.deliveryDate)) return 'When were the goods delivered or the work done?';
    if (inv.acceptanceDate && C.daysBetween(inv.deliveryDate, inv.acceptanceDate) < 0) return 'The accepted date can’t be before delivery.';
    if (inv.hasAgreement && inv.agreedDays === '') return 'How many days did you agree? Or untick the box.';
    if (inv.paidAmount < 0) return 'The amount received can’t be negative.';
    if (inv.paidAmount > inv.amount) return 'You can’t have received more than the invoice amount.';
    if (inv.paidAmount > 0 && !C.parseISO(inv.paidDate)) return 'When did the money come in?';
    return '';
  }

  $('#btn-cancel-invoice').addEventListener('click', () => dlgInv.close());
  $('#btn-add').addEventListener('click', () => openInvoice(null));

  // ---------- row actions ----------
  $('#invoices').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.closest('tr').dataset.id;
    const inv = state.invoices.find((x) => x.id === id);
    if (!inv) return;
    const act = btn.dataset.act;
    if (act === 'edit') openInvoice(inv);
    if (act === 'delete' && confirm(`Delete invoice ${inv.invoiceNo} from ${inv.buyer}? You can’t undo this.`)) {
      state.invoices = state.invoices.filter((x) => x.id !== id);
      save(); render(); toast('Deleted');
    }
    if (act === 'paid') {
      inv.paidAmount = Number(inv.amount);
      inv.paidDate = todayISO();
      save(); render(); toast('Marked as paid today');
    }
    if (act === 'remind') openRemind(inv);
  });

  document.querySelectorAll('input[name="filter"]').forEach((r) => r.addEventListener('change', render));

  // ---------- reminders ----------
  const dlgRem = $('#dlg-remind');
  let remindInv = null;
  const TONE_HINT = {
    friendly: 'A gentle nudge. Good for the first reminder or before the due date.',
    firm: 'Mentions the MSMED Act and the buyer’s tax deduction. Use once a payment is late.',
    final: 'Shows the interest and says you may go to the MSME dispute portal. Use only if you are ready to.',
  };
  // For traders and medium businesses the MSMED late-payment rules may not apply,
  // so their Firm and Last reminders leave out the law, the interest and the portal.
  const TONE_HINT_PLAIN = {
    friendly: TONE_HINT.friendly,
    firm: 'Asks for payment within 7 days. It does not quote the MSMED Act, because the late-payment law may not cover your business.',
    final: 'Says you may stop credit and take other steps. No MSME law or interest, because the law may not cover your business.',
  };
  const lawCovers = () => C.eligibility(state.profile).ok;

  function openRemind(inv) {
    remindInv = inv;
    const a = C.analyseInvoice(inv, state.settings.bankRate, todayISO());
    const tone = a.status === 'overdue' ? (a.daysOverdue > 30 ? 'final' : 'firm') : 'friendly';
    dlgRem.querySelector(`input[name="tone"][value="${tone}"]`).checked = true;
    const rl = state.settings.reminderLang === 'hi' ? 'hi' : 'en';
    dlgRem.querySelector(`input[name="rlang"][value="${rl}"]`).checked = true;
    updateRemind();
    dlgRem.showModal();
    track('reminder-opened');
  }

  function fmtDateHi(iso) {
    const t = C.parseISO(iso);
    if (t === null) return '—';
    return new Date(t).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  function messageHi(tone, inv, a) {
    const p = state.profile;
    const seller = p.name || '[आपके कारोबार का नाम]';
    const sizeWord = p.size === 'small' ? 'लघु' : 'सूक्ष्म';
    const udyamLine = p.udyam ? `\nउद्यम पंजीकरण संख्या: ${p.udyam}` : '';
    const phoneLine = p.phone ? `\nफ़ोन: ${p.phone}` : '';
    const invRef = `बिल संख्या ${inv.invoiceNo}${inv.invoiceDate ? ', दिनांक ' + fmtDateHi(inv.invoiceDate) + ',' : ''}`;
    const isOverdue = a.status === 'overdue';
    const due = fmtDateHi(a.dueDate);
    const sign = `\n\nसादर,\n${seller}${udyamLine}${phoneLine}`;

    if (tone === 'friendly') {
      return `आदरणीय ${inv.buyer},

${seller} की ओर से नमस्कार। यह एक विनम्र याद दिलाना है कि ${invRef} के ${money2(a.outstanding)} का भुगतान ${due} तक ${isOverdue ? 'होना था' : 'होना है'}।

कृपया भुगतान की व्यवस्था करें। यदि भुगतान हो चुका है, तो कृपया उसका विवरण भेज दें और इस संदेश को अनदेखा करें।

आपके सहयोग के लिए धन्यवाद।${sign}`;
    }

    if (!lawCovers()) {
      if (tone === 'firm') {
        return `आदरणीय ${inv.buyer},

यह ${invRef} के ${money2(a.outstanding)} के भुगतान के बारे में है, जो ${due} तक होना था${isOverdue ? ` और अब ${a.daysOverdue} दिन लेट है` : ''}।

हमने तय शर्तों के अनुसार सप्लाई की है। कृपया 7 दिनों के भीतर बकाया राशि का भुगतान कर दें। अगर बिल या सप्लाई में कोई समस्या है, तो हमें बताएँ ताकि हम उसे सुलझा सकें।${sign}`;
      }
      return `आदरणीय ${inv.buyer},

पहले भेजे गए रिमाइंडर के बावजूद, ${invRef} के ${money2(a.outstanding)} का भुगतान, जो ${due} तक होना था, अभी भी बाकी है${isOverdue ? ` (${a.daysOverdue} दिन लेट)` : ''}।

कृपया इस संदेश के 7 दिनों के भीतर बकाया चुका दें। जवाब न मिलने पर हमें आगे उधार पर सप्लाई रोकनी पड़ेगी और बकाया वसूलने के लिए दूसरे कदम उठाने पड़ सकते हैं।${sign}`;
    }

    if (tone === 'firm') {
      return `आदरणीय ${inv.buyer},

यह ${invRef} के ${money2(a.outstanding)} के भुगतान के बारे में है, जो ${due} तक होना था${isOverdue ? ` और अब ${a.daysOverdue} दिन लेट है` : ''}।

हम उद्यम पर पंजीकृत एक ${sizeWord} उद्यम हैं। सूक्ष्म, लघु और मध्यम उद्यम विकास अधिनियम, 2006 की धारा 15 और 16 के अनुसार, सूक्ष्म और लघु उद्यमों को भुगतान तय अवधि (45 दिन से अधिक नहीं) के भीतर करना होता है, और देर से भुगतान पर RBI द्वारा घोषित बैंक दर के तीन गुना दर से चक्रवृद्धि ब्याज लगता है। सूक्ष्म और लघु उद्यमों को देर से भुगतान का असर खरीदार की उस वर्ष की इनकम टैक्स छूट पर भी पड़ सकता है (धारा 43B(h))।

हम आपके साथ काम करने को महत्व देते हैं और अनुरोध करते हैं कि 7 दिनों के भीतर बकाया राशि का भुगतान कर दें।${sign}`;
    }

    return `आदरणीय ${inv.buyer},

पहले भेजे गए रिमाइंडर के बावजूद, ${invRef} के ${money2(a.outstanding)} का भुगतान, जो ${due} तक होना था, अभी भी बाकी है${isOverdue ? ` (${a.daysOverdue} दिन लेट)` : ''}।

MSMED अधिनियम, 2006 की धारा 16 के अनुसार, इस देरी पर लगभग ${money2(a.interest)} का ब्याज (${fmtDateHi(todayISO())} तक की गणना) देय है, जिससे कुल राशि ${money2(a.claimTotal)} हो जाती है।

कृपया इस संदेश के 7 दिनों के भीतर बकाया चुका दें। भुगतान न मिलने पर हमें MSMED अधिनियम के प्रावधान के अनुसार MSME ऑनलाइन विवाद समाधान पोर्टल (odr.msme.gov.in) पर मामला दर्ज करना पड़ सकता है।${sign}`;
  }

  function message(tone, inv, a, lang) {
    if (lang === 'hi') return messageHi(tone, inv, a);
    const p = state.profile;
    const seller = p.name || '[Your business name]';
    const sizeWord = p.size === 'small' ? 'small' : 'micro';
    const udyamLine = p.udyam ? `\nUdyam Registration No.: ${p.udyam}` : '';
    const phoneLine = p.phone ? `\nPhone: ${p.phone}` : '';
    const invRef = `invoice no. ${inv.invoiceNo}${inv.invoiceDate ? ' dated ' + fmtDate(inv.invoiceDate) : ''}`;
    const isOverdue = a.status === 'overdue';
    const sign = `\n\nRegards,\n${seller}${udyamLine}${phoneLine}`;

    if (tone === 'friendly') {
      return `Dear ${inv.buyer},

Greetings from ${seller}. A gentle reminder that payment of ${money2(a.outstanding)} for ${invRef} ${isOverdue ? 'was' : 'is'} due on ${fmtDate(a.dueDate)}.

Could you please arrange the payment? If it has already been processed, kindly share the details and ignore this message.

Thank you for your continued business.${sign}`;
    }

    if (!lawCovers()) {
      if (tone === 'firm') {
        return `Dear ${inv.buyer},

This is about payment of ${money2(a.outstanding)} for ${invRef}, which was due on ${fmtDate(a.dueDate)}${isOverdue ? ` and is now ${plural(a.daysOverdue, 'day')} late` : ''}.

We supplied as agreed and request you to clear the amount within 7 days. If there is any problem with the invoice or the supply, please tell us so we can sort it out.${sign}`;
      }
      return `Dear ${inv.buyer},

Despite earlier reminders, payment of ${money2(a.outstanding)} for ${invRef}, due on ${fmtDate(a.dueDate)}, is still pending${isOverdue ? ` (${plural(a.daysOverdue, 'day')} late)` : ''}.

Please clear the dues within 7 days of this message. If we do not hear from you, we will have to stop further supplies on credit and may take other steps to recover the amount.${sign}`;
    }

    if (tone === 'firm') {
      return `Dear ${inv.buyer},

This is about payment of ${money2(a.outstanding)} for ${invRef}, which was due on ${fmtDate(a.dueDate)}${isOverdue ? ` and is now ${plural(a.daysOverdue, 'day')} late` : ''}.

We are a ${sizeWord} enterprise registered on Udyam. Under Sections 15 and 16 of the Micro, Small and Medium Enterprises Development Act, 2006, payment to micro and small enterprises has to be made within the agreed period (not more than 45 days), and late amounts carry compound interest at three times the bank rate notified by the RBI. Late payment to micro and small enterprises can also affect the buyer's income-tax deduction for the year (Section 43B(h)).

We value working with you and request you to clear the amount within 7 days.${sign}`;
    }

    return `Dear ${inv.buyer},

Despite earlier reminders, payment of ${money2(a.outstanding)} for ${invRef}, due on ${fmtDate(a.dueDate)}, is still pending${isOverdue ? ` (${plural(a.daysOverdue, 'day')} late)` : ''}.

Under Section 16 of the MSMED Act, 2006, interest of about ${money2(a.interest)} (worked out up to ${fmtDate(todayISO())}) is payable on this delay, which brings the total to ${money2(a.claimTotal)}.

Please clear the dues within 7 days of this message. If we do not receive payment, we may have to file a reference on the MSME Online Dispute Resolution portal (odr.msme.gov.in), as the MSMED Act provides.${sign}`;
  }

  function updateRemind() {
    if (!remindInv) return;
    const tone = dlgRem.querySelector('input[name="tone"]:checked').value;
    const lang = currentRemindLang();
    const a = C.analyseInvoice(remindInv, state.settings.bankRate, todayISO());
    $('#tone-hint').textContent = (lawCovers() ? TONE_HINT : TONE_HINT_PLAIN)[tone];
    const box = $('#remind-text');
    box.lang = lang;
    box.value = message(tone, remindInv, a, lang);
    syncLinks();
  }

  function currentRemindLang() {
    const el = dlgRem.querySelector('input[name="rlang"]:checked');
    return el && el.value === 'hi' ? 'hi' : 'en';
  }

  function syncLinks() {
    const text = $('#remind-text').value;
    const subject = currentRemindLang() === 'hi'
      ? `भुगतान रिमाइंडर: बिल ${remindInv.invoiceNo}`
      : `Payment reminder: invoice ${remindInv.invoiceNo}`;
    $('#btn-email').href = `mailto:${encodeURIComponent(remindInv.buyerEmail || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  }

  dlgRem.addEventListener('change', (e) => {
    if (e.target.name === 'rlang') {
      state.settings.reminderLang = e.target.value;
      save();
      track(e.target.value === 'hi' ? 'reminder-hindi' : 'reminder-english');
    }
    if (e.target.name === 'tone' || e.target.name === 'rlang') updateRemind();
  });
  $('#remind-text').addEventListener('input', syncLinks);
  $('#btn-close-remind').addEventListener('click', () => dlgRem.close());
  $('#btn-email').addEventListener('click', () => track('reminder-email'));
  $('#btn-copy').addEventListener('click', async () => {
    const text = $('#remind-text').value;
    try {
      await navigator.clipboard.writeText(text);
      toast('Copied');
      track('reminder-copied');
    } catch (e) {
      $('#remind-text').select();
      toast('Selected. Press Ctrl+C (or Cmd+C) to copy.');
    }
  });

  // ---------- backup / erase / sample ----------
  $('#btn-export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dues-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    track('backup-saved');
  });

  $('#file-import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const s = JSON.parse(await file.text());
      if (!s || !Array.isArray(s.invoices)) throw new Error('bad file');
      if (!confirm(`Replace what you have now with this backup (${plural(s.invoices.length, 'invoice')})?`)) return;
      state = normalise(s);
      save(); fillProfileForm(); render(); toast('Backup loaded');
    } catch (err) {
      toast('That file isn’t a Dues backup.');
    } finally {
      e.target.value = '';
    }
  });

  $('#btn-clear').addEventListener('click', () => {
    if (!confirm('Erase all invoices and details from this browser? Save a backup first if you need it. You can’t undo this.')) return;
    state = blankState();
    save(); fillProfileForm(); render(); toast('Everything erased');
  });

  $('#btn-sample').addEventListener('click', () => {
    if (state.invoices.length && !confirm('Add 4 sample invoices to your list? You can delete them later.')) return;
    const d = (n) => C.addDays(todayISO(), n);
    const sample = [
      { buyer: 'Prakash Auto Components (sample)', invoiceNo: 'S-101', invoiceDate: d(-78), amount: 185000, deliveryDate: d(-75), hasAgreement: true, agreedDays: 45, paidAmount: 0, paidDate: '' },
      { buyer: 'Prakash Auto Components (sample)', invoiceNo: 'S-109', invoiceDate: d(-40), amount: 92000, deliveryDate: d(-38), hasAgreement: true, agreedDays: 45, paidAmount: 0, paidDate: '' },
      { buyer: 'Metro Builders (sample)', invoiceNo: 'S-112', invoiceDate: d(-35), amount: 64000, deliveryDate: d(-33), hasAgreement: false, agreedDays: '', paidAmount: 20000, paidDate: d(-10) },
      { buyer: 'Green Leaf Foods (sample)', invoiceNo: 'S-118', invoiceDate: d(-5), amount: 41000, deliveryDate: d(-5), hasAgreement: true, agreedDays: 30, paidAmount: 0, paidDate: '' },
    ].map((x) => Object.assign({ id: uid(), buyerEmail: '', acceptanceDate: '' }, x));
    state.invoices.push(...sample);
    save(); render(); toast('Sample invoices added');
    track('sample-added');
  });

  // ---------- online extras: visitor counter, feedback, reviews ----------
  // All switched off unless filled in config.js. Invoice data is never sent.
  const CFG = window.DUES_CONFIG || {};
  const FB = CFG.feedback || {};
  const counterOn = !!CFG.goatcounterCode;
  const feedbackOn = !!(FB.formId && FB.fields && FB.fields.rating);

  function track(name) {
    if (!counterOn) return;
    try {
      if (window.goatcounter && typeof window.goatcounter.count === 'function') {
        window.goatcounter.count({ path: name, title: name, event: true });
      }
    } catch (e) { /* counting must never break the app */ }
  }

  if (counterOn) {
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = 'https://gc.zgo.at/count.js';
    sc.setAttribute('data-goatcounter', `https://${encodeURIComponent(CFG.goatcounterCode)}.goatcounter.com/count`);
    document.head.appendChild(sc);
  }

  if (counterOn || feedbackOn) {
    $('#privacy-line').textContent =
      'Your invoices are kept only in this browser, on this device, and are never sent anywhere. ' +
      (counterOn ? 'We count visits and button clicks without cookies and without any invoice details, to see what helps. ' : '') +
      (feedbackOn ? 'Feedback is sent only when you press Send.' : '');
  }

  const dlgFb = $('#dlg-feedback');
  const fbForm = $('#feedback-form');
  if (feedbackOn) {
    $('#btn-feedback').hidden = false;
    $('#ask-block').hidden = false;
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-open-feedback]') || !feedbackOn) return;
    fbForm.reset();
    $('#feedback-error').textContent = '';
    dlgFb.showModal();
    track('feedback-opened');
  });
  $('#btn-cancel-feedback').addEventListener('click', () => dlgFb.close());

  fbForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = fbForm;
    const val = (name) => { const el = f.querySelector(`input[name="${name}"]:checked`); return el ? el.value : ''; };
    const needs = [...f.querySelectorAll('input[name="needs"]:checked')].map((x) => x.value);
    const data = {
      rating: val('rating'),
      pay: val('pay'),
      business: f.business.value,
      message: f.message.value.trim(),
      review: f.review.value.trim(),
      publish: f.publish.checked ? 'Yes' : 'No',
      name: f.name.value.trim(),
    };
    if (!data.rating && !needs.length && !data.pay && !data.business && !data.message && !data.review) {
      $('#feedback-error').textContent = 'Please answer at least one question.';
      return;
    }
    if (f.publish.checked && !data.review) {
      $('#feedback-error').textContent = 'Write a review first, or untick “show my review”.';
      return;
    }
    const body = new URLSearchParams();
    for (const [k, v] of Object.entries(data)) {
      if (v && FB.fields[k]) body.append(FB.fields[k], v);
    }
    if (FB.fields.needs) needs.forEach((n) => body.append(FB.fields.needs, n));
    const btn = $('#btn-send-feedback');
    btn.disabled = true;
    try {
      await fetch(`https://docs.google.com/forms/d/e/${encodeURIComponent(FB.formId)}/formResponse`, {
        method: 'POST', mode: 'no-cors', body,
      });
      dlgFb.close();
      toast('Thank you. We read every message.');
      track('feedback-sent');
    } catch (err) {
      $('#feedback-error').textContent = 'Could not send. Check your internet connection and try again.';
    } finally {
      btn.disabled = false;
    }
  });

  async function loadReviews() {
    try {
      const r = await fetch('reviews.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const list = await r.json();
      if (!Array.isArray(list) || !list.length) return;
      $('#reviews').innerHTML = list.map((x) => `
        <blockquote class="review">
          <p>${esc(x.text)}</p>
          <footer>${esc(x.name || 'A Dues user')}${x.rating ? ` · rated ${esc(x.rating)} out of 5` : ''}</footer>
        </blockquote>`).join('');
      $('#reviews-block').hidden = false;
    } catch (e) { /* no reviews file or offline: just hide the section */ }
  }

  // ---------- start ----------
  fillProfileForm();
  render();
  loadReviews();
})();

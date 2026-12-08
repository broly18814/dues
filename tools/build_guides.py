#!/usr/bin/env python3
"""
Builds the Dues guide pages (static HTML) from the content below.
Run from the dues-app folder:   python3 tools/build_guides.py
Each page is written to <slug>/index.html so URLs look like /dues/<slug>/.
"""
import json
import os
from html import escape

SITE = "https://broly18814.github.io/dues"
UPDATED = "3 December 2026"
UPDATED_ISO = "2026-12-03"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

GUIDES = [
    ("msme-45-day-payment-rule", "The 45-day payment rule"),
    ("msme-delayed-payment-interest-calculator", "Late-payment interest calculator"),
    ("section-43b-h-msme-payments", "Section 43B(h) and late payments"),
    ("payment-reminder-letter-format", "Payment reminder letter formats"),
    ("msme-odr-portal-delayed-payment", "Filing on the MSME ODR portal"),
    ("msme-rules-for-traders", "MSME rules for traders"),
]

SOURCES_ACT = '<li>Micro, Small and Medium Enterprises Development Act, 2006 — <a href="https://www.indiacode.nic.in/handle/123456789/2013" rel="noopener">India Code</a></li>'
SOURCES_RBI = '<li>RBI Bank Rate — <a href="https://www.rbi.org.in/" rel="noopener">rbi.org.in</a> (5.75% when checked on 2 Dec 2026)</li>'
SOURCES_ODR = '<li>MSME Online Dispute Resolution portal — <a href="https://odr.msme.gov.in/" rel="noopener">odr.msme.gov.in</a></li>'

CTA = """
<aside class="cta">
  <h2>Keep track of every late invoice, free</h2>
  <p>Dues is a free khata for money owed to you. Write down unpaid invoices and it shows each legal due date, the interest building up, and a polite reminder you can email or copy. Your data stays on your own phone or computer.</p>
  <p><a class="btn" href="../">Open Dues</a></p>
</aside>
"""

PAGES = []

# ---------------------------------------------------------------- 1
PAGES.append(dict(
    slug="msme-45-day-payment-rule",
    title="MSME 45-day payment rule, explained with examples",
    description="How the MSMED Act 45-day rule works for micro and small businesses: when your buyer must pay, how to count the days, and what happens if they pay late.",
    h1="The MSME 45-day payment rule, explained simply",
    faq=[
        ("Is the 45 days counted from the invoice date?",
         "No. The count starts from the day the buyer accepted the goods or service, which is normally the day of delivery. If the buyer objected in writing within 15 days, it starts from the day the objection was sorted out."),
        ("My contract says 90 days. Is that allowed?",
         "A written agreement can set the payment date, but the law says the agreed period can never be more than 45 days from acceptance. So for the late-payment rules, the buyer is late after day 45."),
        ("What if there is no written agreement on payment days?",
         "Then the buyer has to pay within 15 days of acceptance. Interest starts from the next day."),
        ("Does the rule apply to traders?",
         "Usually not. The late-payment protections are meant for micro and small manufacturers and service providers. Traders registered on Udyam are generally not covered, and the MSME dispute portal does not accept their cases."),
        ("Can the buyer and I agree that no interest will be charged?",
         "The law says the interest applies notwithstanding anything in the agreement between buyer and supplier. Whether you actually ask for it is your choice."),
    ],
    sources=SOURCES_ACT + SOURCES_RBI + SOURCES_ODR,
    body="""
<p class="lead">If you run a small factory, workshop or service business registered on Udyam, Indian law tells your buyers how quickly they must pay you, and what they owe you if they don't.</p>

<div class="callout">
  <p><b>The short answer.</b> Your buyer must pay by the date you agreed in writing, and that date can never be more than <b>45 days</b> after they accepted your goods or service. If nothing was agreed in writing, they must pay within <b>15 days</b>. If they pay late, they owe <b>compound interest at three times the RBI Bank Rate</b>, added every month.</p>
</div>

<h2>Who the rule protects</h2>
<p>The rule is in Sections 15 to 24 of the Micro, Small and Medium Enterprises Development Act, 2006 (the MSMED Act). It protects <b>micro and small enterprises</b> that are registered on Udyam and that make goods or provide services. Medium enterprises and traders are generally not covered by these sections. If you are a trader, see <a href="../msme-rules-for-traders/">what applies to traders</a>.</p>
<p>The rule applies to whoever buys from you: private companies, partnership firms, large corporates, and government buyers.</p>

<h2>How to count the days</h2>
<ol>
  <li><b>Find the day of acceptance.</b> Normally this is the day you delivered the goods or finished the service. If the buyer objected in writing within 15 days, it is the day you fixed the problem.</li>
  <li><b>Check if a payment period was agreed in writing</b> (in the purchase order, contract or a signed letter).</li>
  <li><b>If yes</b>, the buyer must pay within the agreed days, but never more than 45 days from acceptance.</li>
  <li><b>If no</b>, the buyer must pay within 15 days of acceptance.</li>
  <li>From the next day onwards, <b>interest runs</b> until the buyer pays.</li>
</ol>

<h2>Examples</h2>
<table class="simple">
  <thead><tr><th>Situation</th><th>Delivered on</th><th>Must pay by</th></tr></thead>
  <tbody>
    <tr><td>No written agreement on payment days</td><td>1 Oct 2026</td><td>16 Oct 2026</td></tr>
    <tr><td>Purchase order says 30 days</td><td>1 Oct 2026</td><td>31 Oct 2026</td></tr>
    <tr><td>Contract says 60 days (above the limit)</td><td>1 Oct 2026</td><td>15 Nov 2026 (capped at 45 days)</td></tr>
    <tr><td>Buyer objected; problem fixed on 10 Oct, no agreement</td><td>1 Oct 2026</td><td>25 Oct 2026</td></tr>
  </tbody>
</table>

<h2>What a late buyer owes you</h2>
<ul>
  <li><b>Interest (Section 16).</b> Compound interest with monthly rests at three times the Bank Rate notified by the RBI. With the Bank Rate at 5.75% (checked on rbi.org.in, 2 Dec 2026), that is 17.25% a year. Try the <a href="../msme-delayed-payment-interest-calculator/">interest calculator</a>.</li>
  <li><b>The full amount plus interest (Section 17).</b> The buyer is liable to pay both.</li>
  <li><b>No tax deduction for that interest (Section 23).</b> The buyer cannot deduct this interest as a business expense.</li>
  <li><b>Disclosure (Section 22).</b> Buyers who must have their accounts audited have to show unpaid amounts due to micro and small suppliers in their annual accounts.</li>
  <li><b>Income-tax pressure.</b> Under <a href="../section-43b-h-msme-payments/">Section 43B(h)</a>, a buyer who pays late can only claim the purchase as an expense in the year they actually pay.</li>
</ul>

<h2>What you can do when a buyer is late</h2>
<ol>
  <li><b>Send a polite reminder</b> that mentions the due date. See <a href="../payment-reminder-letter-format/">reminder letter formats</a>.</li>
  <li><b>Send a firmer reminder</b> that mentions the MSMED Act and the interest.</li>
  <li><b>File a case</b> on the government's <a href="../msme-odr-portal-delayed-payment/">MSME ODR portal</a> if the buyer still does not pay.</li>
</ol>

<h2>Common mistakes</h2>
<ul>
  <li><b>Counting from the invoice date.</b> The count starts from delivery or acceptance.</li>
  <li><b>Thinking a long credit period in the contract overrides the law.</b> For these rules, 45 days is the maximum.</li>
  <li><b>Not keeping proof of delivery.</b> Keep delivery challans, e-way bills, signed receipts or emails. You will need them if you ever file a case.</li>
</ul>
"""))

# ---------------------------------------------------------------- 2
PAGES.append(dict(
    slug="msme-delayed-payment-interest-calculator",
    title="MSME delayed payment interest calculator (Section 16, MSMED Act)",
    description="Free calculator: work out the due date and the compound interest a buyer owes a micro or small business for paying late, at 3 times the RBI Bank Rate.",
    h1="MSME late-payment interest calculator",
    calculator=True,
    faq=[
        ("What rate does the calculator use?",
         "Three times the RBI Bank Rate, as Section 16 of the MSMED Act says. It is set to 5.75% (Bank Rate on rbi.org.in, checked 2 December 2026), so 17.25% a year. Change it if the RBI changes the Bank Rate."),
        ("How is the interest compounded?",
         "With monthly rests: interest is added to the amount every full month. For a part month at the end, the calculator adds simple interest for the remaining days."),
        ("Is this the exact amount I can claim?",
         "Treat it as a good estimate. It uses one Bank Rate for the whole period, and the final amount in a dispute is decided by the MSE Facilitation Council."),
        ("When does interest start?",
         "From the day after the due date. The due date is the agreed date (never more than 45 days after acceptance), or 15 days after acceptance if nothing was agreed in writing."),
    ],
    sources=SOURCES_ACT + SOURCES_RBI,
    body="""
<p class="lead">Enter one invoice to see when your buyer had to pay and how much interest they owe you for paying late.</p>

<form id="calc" class="calc" autocomplete="off">
  <div class="form-grid">
    <label>Amount still unpaid, ₹<input name="amount" type="number" min="1" step="0.01" required value="100000" /></label>
    <label>Goods delivered / work done on<input name="delivery" type="date" required /></label>
    <label class="check"><input type="checkbox" name="agreed" /> We agreed the payment days in writing</label>
    <label>Agreed days<input name="days" type="number" min="0" max="365" placeholder="30" /><small>The law caps this at 45.</small></label>
    <label>Paid on (leave empty if not paid yet)<input name="paid" type="date" /></label>
    <label>RBI Bank Rate, %<input name="rate" type="number" step="0.01" min="0" max="20" value="5.75" /><small>5.75% on rbi.org.in, checked 2 Dec 2026.</small></label>
  </div>
  <p><button class="btn" type="submit">Work it out</button></p>
</form>

<div id="calc-result" class="result" aria-live="polite" hidden></div>

<h2>How the calculation works</h2>
<ol>
  <li><b>Due date.</b> Delivery date plus the agreed days (never more than 45). With no written agreement, delivery date plus 15 days.</li>
  <li><b>Rate.</b> Three times the RBI Bank Rate. At 5.75%, that is 17.25% a year, or 1.4375% a month.</li>
  <li><b>Compounding.</b> For every full month late, interest is added to the amount (monthly rests). For leftover days, simple interest is added on the compounded amount.</li>
</ol>

<h2>Worked example</h2>
<p>Goods worth ₹1,00,000 were delivered on 1 October 2026 with no written agreement on payment days. The buyer had to pay by 16 October. They paid on 16 November, exactly one month late.</p>
<p>Interest = ₹1,00,000 × 17.25% ÷ 12 = <b>₹1,437.50</b>. Two months late would be ₹1,00,000 × (1.014375² − 1) = <b>₹2,895.66</b>.</p>

<p>To track many invoices and buyers together, and send reminders, use the free <a href="../">Dues khata</a>.</p>
"""))

# ---------------------------------------------------------------- 3
PAGES.append(dict(
    slug="section-43b-h-msme-payments",
    title="Section 43B(h): what late payment to MSMEs means for buyers and suppliers",
    description="Plain-English guide to Section 43B(h): why buyers who pay micro and small suppliers late lose their tax deduction, with an example and what suppliers can do.",
    h1="Section 43B(h): why buyers want to pay small suppliers on time",
    faq=[
        ("Which suppliers does Section 43B(h) cover?",
         "Micro and small enterprises registered on Udyam that make goods or provide services. Medium enterprises are not covered, and traders are generally treated as outside it."),
        ("Is the deduction lost forever?",
         "No. The buyer can claim it in the year they actually pay. But if the late payment crosses 31 March, the expense moves to the next financial year, which raises the buyer's taxable profit for the current year."),
        ("Does this apply under the new Income-tax Act, 2025?",
         "Reports say the same rule continues under the Income-tax Act, 2025, which applies from 1 April 2026, under a different section number. Ask your CA for the current section."),
        ("Should I mention Section 43B(h) to my buyer?",
         "A short, polite mention can help, especially near the end of the financial year. Keep the tone respectful and stick to facts."),
    ],
    sources=SOURCES_ACT + '<li>Income-tax Act, 1961, Section 43B(h) (inserted by the Finance Act, 2023) — <a href="https://incometaxindia.gov.in/" rel="noopener">incometaxindia.gov.in</a></li>',
    body="""
<p class="lead">Section 43B(h) of the Income-tax Act, 1961 gives micro and small suppliers something they rarely have: a reason for big buyers to pay them on time.</p>

<div class="callout">
  <p><b>The short answer.</b> If a business pays a micro or small supplier <b>later than the MSMED Act allows</b> (the agreed date, never more than 45 days, or 15 days with no written agreement), it can claim that purchase as a tax-deductible expense <b>only in the year it actually pays</b>. It has applied since the financial year 2023–24.</p>
</div>

<h2>An example</h2>
<p>A buyer accepted goods worth ₹5,00,000 on 10 February 2025 with a 45-day written agreement, so payment was due by 27 March 2025.</p>
<ul>
  <li><b>If the buyer paid by 27 March 2025:</b> the ₹5,00,000 counts as an expense in 2024–25.</li>
  <li><b>If the buyer paid on 15 April 2025:</b> the expense moves to 2025–26. For 2024–25, the buyer's taxable profit is ₹5,00,000 higher.</li>
</ul>
<p>That is why many buyers rush to clear dues to small suppliers before 31 March.</p>

<h2>Who it applies to</h2>
<ul>
  <li><b>Suppliers:</b> micro and small enterprises registered on Udyam that make goods or provide services.</li>
  <li><b>Buyers:</b> businesses that claim the purchase as a business expense. In practice this means most companies and firms that buy from small suppliers.</li>
</ul>

<h2>What it means for you as a small supplier</h2>
<ul>
  <li><b>Put your Udyam number on every invoice</b> so the buyer knows you are covered.</li>
  <li><b>Agree payment days in writing</b>, at 45 days or less.</li>
  <li><b>Remind buyers politely</b>, especially in February and March. A respectful line about Section 43B(h) often works. See the <a href="../payment-reminder-letter-format/">reminder formats</a>.</li>
  <li><b>Track what is late</b> and the interest building up. Use the <a href="../msme-delayed-payment-interest-calculator/">calculator</a> or the free <a href="../">Dues khata</a>.</li>
</ul>

<h2>Related rules buyers should know</h2>
<ul>
  <li><b>Interest for late payment (MSMED Act, Section 16):</b> compound interest at three times the RBI Bank Rate.</li>
  <li><b>That interest is not tax-deductible (Section 23).</b></li>
  <li>See <a href="../msme-45-day-payment-rule/">the 45-day rule explained</a>.</li>
</ul>
<p class="note-small">This page explains the rule in general terms. For your own tax position, speak to your Chartered Accountant.</p>
"""))

# ---------------------------------------------------------------- 4
PAGES.append(dict(
    slug="payment-reminder-letter-format",
    title="Payment reminder letter format for MSMEs (English and Hindi)",
    description="Free payment reminder formats for micro and small businesses: polite, firm and last reminder, in English and Hindi, ready to email or print.",
    h1="Payment reminder letter formats for small businesses",
    faq=[
        ("Should I send reminders by email or as a letter?",
         "Email gives you a dated record of what you sent. Some owners also send the last reminder as a printed letter by registered post, which gives proof that it was delivered."),
        ("Is a reminder the same as a legal notice?",
         "No. These are business reminders sent in your own name. A legal notice is usually drafted and sent by an advocate."),
        ("When should I mention interest?",
         "Once the payment is late, and usually in the second or last reminder. The first reminder works best when it is simply polite."),
    ],
    sources=SOURCES_ACT + SOURCES_ODR,
    body="""
<p class="lead">Most late payments get sorted with a clear, polite reminder. Here are three formats you can copy, from gentle to firm. Replace the words in [brackets].</p>

<p class="note-small">Want these filled in automatically with the right dates and interest? The free <a href="../">Dues khata</a> writes them for each invoice, in English or Hindi, ready to email or copy.</p>

<h2>1. Polite reminder (before or just after the due date)</h2>
<pre class="letter">Dear [Buyer name],

Greetings from [Your business name]. A gentle reminder that payment of ₹[amount] for invoice no. [number] dated [date] is due on [due date].

Could you please arrange the payment? If it has already been processed, kindly share the details and ignore this message.

Thank you for your continued business.

Regards,
[Your name]
[Your business name]
Udyam Registration No.: [number]
Phone: [number]</pre>

<h2>2. Firm reminder (once the payment is late)</h2>
<pre class="letter">Dear [Buyer name],

This is about payment of ₹[amount] for invoice no. [number] dated [date], which was due on [due date] and is now [X] days late.

We are a [micro / small] enterprise registered on Udyam. Under Sections 15 and 16 of the Micro, Small and Medium Enterprises Development Act, 2006, payment to micro and small enterprises has to be made within the agreed period (not more than 45 days), and late amounts carry compound interest at three times the bank rate notified by the RBI. Late payment to micro and small enterprises can also affect the buyer's income-tax deduction for the year (Section 43B(h)).

We value working with you and request you to clear the amount within 7 days.

Regards,
[Your name]
[Your business name]
Udyam Registration No.: [number]</pre>

<h2>3. Last reminder (when you are ready to take the next step)</h2>
<pre class="letter">Dear [Buyer name],

Despite earlier reminders, payment of ₹[amount] for invoice no. [number] dated [date], due on [due date], is still pending.

Under Section 16 of the MSMED Act, 2006, interest of about ₹[interest] (worked out up to [today's date]) is payable on this delay, which brings the total to ₹[total].

Please clear the dues within 7 days of this message. If we do not receive payment, we may have to file a reference on the MSME Online Dispute Resolution portal (odr.msme.gov.in), as the MSMED Act provides.

Regards,
[Your name]
[Your business name]
Udyam Registration No.: [number]</pre>
<p>Work out the interest with the <a href="../msme-delayed-payment-interest-calculator/">calculator</a>. Only send this if you are prepared to file on the <a href="../msme-odr-portal-delayed-payment/">ODR portal</a>.</p>

<h2>Polite reminder in Hindi (विनम्र रिमाइंडर)</h2>
<pre class="letter">आदरणीय [खरीदार का नाम] जी,

[आपके कारोबार का नाम] की ओर से नमस्कार। यह एक विनम्र याद दिलाना है कि बिल संख्या [नंबर], दिनांक [तारीख], की ₹[राशि] की राशि का भुगतान [देय तिथि] तक होना है।

कृपया भुगतान की व्यवस्था करें। यदि भुगतान हो चुका है, तो कृपया उसका विवरण भेज दें और इस संदेश को अनदेखा करें।

आपके सहयोग के लिए धन्यवाद।

सादर,
[आपका नाम]
[आपके कारोबार का नाम]
उद्यम पंजीकरण संख्या: [नंबर]</pre>

<h2>Tips that make reminders work</h2>
<ul>
  <li><b>Be specific:</b> invoice number, date, amount and due date in every message.</li>
  <li><b>Put your Udyam number</b> at the bottom. It tells the buyer the MSMED Act applies.</li>
  <li><b>Space them out:</b> polite on the due date, firm about 7 days later, last reminder after 2–4 weeks.</li>
  <li><b>Keep a record</b> of every message. You will need it if you file a case.</li>
  <li><b>Stay polite.</b> Never threaten anything you are not entitled to do.</li>
</ul>
"""))

# ---------------------------------------------------------------- 5
PAGES.append(dict(
    slug="msme-odr-portal-delayed-payment",
    title="MSME ODR portal: how delayed payment cases work (2026)",
    description="How micro and small businesses can file a delayed payment case on the MSME Online Dispute Resolution (ODR) portal, which replaced MSME Samadhaan for new cases from 15 October 2025.",
    h1="Filing a delayed payment case on the MSME ODR portal",
    faq=[
        ("Is MSME Samadhaan closed?",
         "For new cases, yes. Since 15 October 2025, new delayed-payment references are filed only on the MSME ODR portal. Cases already filed on Samadhaan continue there."),
        ("How long does the Council have to decide?",
         "The MSMED Act (Section 18) says a reference should be decided within 90 days. In practice, many cases take longer."),
        ("Can the buyer challenge the award?",
         "Yes, but under Section 19 of the MSMED Act, the buyer must first deposit 75% of the amount awarded before a court will hear the challenge."),
        ("Do I need a lawyer?",
         "The portal is designed so that a business owner can file. For large or complicated cases, many owners still take help from a CA or advocate."),
    ],
    sources=SOURCES_ACT + SOURCES_ODR,
    body="""
<p class="lead">If a buyer will not pay even after reminders, the government's MSME Online Dispute Resolution (ODR) portal is the official route for micro and small businesses to claim the money and the interest.</p>

<div class="callout">
  <p><b>What changed.</b> From <b>15 October 2025</b>, all new delayed-payment cases must be filed on the ODR portal at <a href="https://odr.msme.gov.in/" rel="noopener">odr.msme.gov.in</a>. The older MSME Samadhaan portal now only handles cases filed before that date.</p>
</div>

<h2>Who can file</h2>
<ul>
  <li>Micro and small enterprises <b>registered on Udyam</b>.</li>
  <li>Manufacturers and service providers. <b>Traders</b> (retail and wholesale) are generally not eligible to file delayed-payment cases. See <a href="../msme-rules-for-traders/">rules for traders</a>.</li>
  <li>The supply should have happened while you were registered as a micro or small enterprise.</li>
</ul>

<h2>What to keep ready</h2>
<ul>
  <li>Your <b>Udyam registration number</b> and the mobile number linked to it.</li>
  <li>The <b>purchase order or work order</b>.</li>
  <li>The <b>invoices</b> that are unpaid.</li>
  <li><b>Proof of delivery</b>: delivery challans, e-way bills, signed receipts or emails.</li>
  <li>Copies of your <b>reminders</b> and any replies from the buyer.</li>
  <li>Your estimate of the <b>interest</b>. Use the <a href="../msme-delayed-payment-interest-calculator/">calculator</a>.</li>
</ul>

<h2>How the process works</h2>
<ol>
  <li><b>File online.</b> Register with your Udyam number, enter the buyer's details and upload your documents. Several invoices from the same buyer can usually go in one case.</li>
  <li><b>Pre-Council stage.</b> The buyer is told about the claim. There is a guided, online negotiation stage where the two sides can settle without going further.</li>
  <li><b>MSE Facilitation Council.</b> If there is no settlement, the case goes to your state's Micro and Small Enterprises Facilitation Council, which first tries conciliation.</li>
  <li><b>Arbitration and award.</b> If conciliation fails, the Council (or an arbitrator it appoints) decides the case and passes an award.</li>
</ol>

<h2>Before you file</h2>
<ul>
  <li>Send at least one clear written reminder. Many buyers pay once they see you know the rules. See the <a href="../payment-reminder-letter-format/">reminder formats</a>.</li>
  <li>Check your dates against <a href="../msme-45-day-payment-rule/">the 45-day rule</a>.</li>
  <li>Make sure your Udyam details (size and activity) are up to date.</li>
</ul>
<p class="note-small">The portal's steps and requirements can change. Always follow the instructions on odr.msme.gov.in. This page is general information, not legal advice.</p>
"""))


# ---------------------------------------------------------------- 6
SOURCES_TRADERS = (
    '<li>Ministry of MSME, Office Memorandum No. 5/2(2)/2021-E/P &amp; G/Policy, 2 July 2021, “Addition of Retail and Wholesale Trade” — <a href="https://udyamregistration.gov.in/docs/OM_regarding_inclusion_of_Traders02072021.pdf" rel="noopener">udyamregistration.gov.in</a></li>'
    '<li>Ministry of MSME, Office Memorandum No. 16/17/2020-P&amp;G/Policy, 9 August 2021, “Inclusion of urban street vendors in MSME category” — <a href="https://udyamregistration.gov.in/docs/OM_Urban_street_vendors_09082021.pdf" rel="noopener">udyamregistration.gov.in</a></li>'
    '<li>RBI circular FIDD.MSME &amp; NFS.BC.No.13/06.02.31/2021-22, 7 July 2021, “Addition of Retail and Wholesale Trade” — <a href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12126&amp;Mode=0" rel="noopener">rbi.org.in</a></li>'
    '<li>Micro, Small and Medium Enterprises Development (Amendment) Bill, 2026, as introduced — <a href="https://prsindia.org/billtrack/the-micro-small-and-medium-enterprises-development-amendment-bill-2026" rel="noopener">PRS Legislative Research</a></li>'
)

PAGES.append(dict(
    slug="msme-rules-for-traders",
    updated="7 December 2026", updated_iso="2026-12-07",
    title="Are traders covered by the MSME 45-day payment rule? (2026)",
    description="Traders can register on Udyam, but the government limits their MSME benefits to priority sector lending. What that means for late payments, and what traders can still do.",
    h1="MSME late-payment rules for traders: what applies and what doesn't",
    faq=[
        ("Can a trader register on Udyam?",
         "Yes. Since 2 July 2021, retail and wholesale traders (NIC codes 45, 46 and 47) can register on the Udyam portal. Street vendors can register as retail traders too."),
        ("If I am registered on Udyam, why doesn't the 45-day rule help me?",
         "Because the Ministry of MSME's order that let traders register also says their benefits are limited to priority sector lending. The 45-day rule, the late-payment interest and the dispute portal are not part of that."),
        ("Can a trader file a case on the MSME ODR portal?",
         "Generally no. Delayed-payment cases are meant for micro and small manufacturers and service providers. If you are not sure how your business is classified, ask a CA or lawyer before you file."),
        ("I am a distributor or stockist. Am I a trader?",
         "If you buy goods and sell them on without making anything or providing a service, you are usually a trader. What matters is the activity (NIC code) on your Udyam certificate."),
        ("I make some products and also resell others. What then?",
         "Money owed for goods you make or services you provide may be covered. Money owed for goods you only resold is usually not. Keep separate invoices for each, and ask your CA how your Udyam registration shows them."),
        ("Will the 2026 amendment to the MSMED Act change this?",
         "The amendment bill passed by Parliament in August 2026 does not, as introduced, change who is covered by the late-payment sections. Its parts start only when the government notifies them. We will update this page if that changes."),
    ],
    sources=SOURCES_TRADERS + SOURCES_ACT + SOURCES_ODR,
    body="""
<p class="lead">If you run a shop, a wholesale business or a distributorship, you can register on Udyam. But the late-payment rules that protect small factories and service businesses generally do not cover money owed to traders.</p>

<div class="callout">
  <p><b>The short answer.</b> Traders have been allowed to register on Udyam since <b>2 July 2021</b>. But the same government order says their MSME benefits are <b>limited to priority sector lending</b> (bank loans). So the 45-day rule, the interest at three times the RBI Bank Rate and the MSME ODR portal are <b>generally not available</b> for money owed to you for goods you only buy and resell.</p>
</div>

<h2>What the government order says</h2>
<p>On 2 July 2021, the Ministry of MSME added retail and wholesale trade (NIC codes 45, 46 and 47) to Udyam registration. The order says “benefits to Retail and Wholesale trade MSMEs are to be restricted to Priority Sector Lending only.”</p>
<p>The Reserve Bank of India repeated this to banks on 7 July 2021. On 9 August 2021, the Ministry let street vendors register as retail traders, with the same limit.</p>

<h2>What this means for you</h2>
<table class="simple">
  <thead><tr><th>Benefit</th><th>Traders</th></tr></thead>
  <tbody>
    <tr><td>Udyam registration</td><td>Yes</td></tr>
    <tr><td>Counted as MSME for priority sector bank loans</td><td>Yes</td></tr>
    <tr><td>Buyer must pay within 45 days (Section 15)</td><td>Generally no</td></tr>
    <tr><td>Interest at three times the Bank Rate on late payment (Section 16)</td><td>Generally no</td></tr>
    <tr><td>Case on the MSME ODR portal or at the Facilitation Council (Section 18)</td><td>Generally no</td></tr>
    <tr><td>Buyer loses tax deduction for paying late (Section 43B(h))</td><td>Generally understood not to apply. Ask your CA</td></tr>
  </tbody>
</table>
<p class="note-small">“Generally” is used because the order speaks of benefits in general and does not list each section. If a large amount is at stake, ask a CA or lawyer about your own case.</p>

<h2>How to check if you count as a trader</h2>
<ol>
  <li><b>Open your Udyam certificate</b> and look at the activities (NIC codes) listed.</li>
  <li><b>Codes starting with 45, 46 or 47</b> are trade: motor vehicle trade, wholesale and retail.</li>
  <li><b>If your certificate also lists manufacturing or a service</b>, money owed for that work may still be covered.</li>
  <li><b>Code 45 also includes repair of motor vehicles.</b> If you run a repair workshop, ask a CA how your work is classified.</li>
</ol>
<p>If your certificate does not match what your business really does, you can update your Udyam details on the official portal.</p>

<h2>What traders can still do about late payments</h2>
<ol>
  <li><b>Agree payment terms in writing before you supply.</b> Put the number of days on the order or invoice and get the buyer to accept it. A lawyer can tell you whether a late-fee clause would hold up.</li>
  <li><b>Keep proof.</b> Keep invoices, delivery challans, e-way bills and signed receipts.</li>
  <li><b>Remind early and politely.</b> Use the polite reminder in the <a href="../payment-reminder-letter-format/">reminder formats</a>. Do not quote the MSMED Act or ask for MSME interest if the law does not cover you.</li>
  <li><b>Stop supplying on credit</b> to buyers who keep paying late.</li>
  <li><b>Bounced cheques have their own law</b> with short deadlines. Talk to a lawyer quickly.</li>
  <li><b>For large unpaid amounts</b>, ordinary civil recovery through a lawyer is still open to you.</li>
</ol>

<h2>Changes coming to the MSMED Act</h2>
<p>Parliament passed the Micro, Small and Medium Enterprises Development (Amendment) Bill, 2026 in August 2026. It brings a new national registration platform, faster timelines for delayed-payment cases and new penalties. The bill as introduced does <b>not</b> change who is covered by the late-payment sections (15 to 24). Its parts start only on dates the government notifies.</p>

<h2>Using Dues if you are a trader</h2>
<p>Dues still works as a khata for money owed to you. You can write down unpaid bills, see who owes what, and draft a polite reminder. In your business details, choose <b>Buy and sell (trading)</b>. Dues will then remind you that the MSME late-payment rules may not cover you, so treat its interest figure as not applicable. Its Firm and Last reminders will also leave out the MSMED Act, the interest and the dispute portal.</p>
<p class="note-small">This page is general information, not legal or tax advice.</p>
"""))


# ---------------------------------------------------------------- template
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides_hi import PAGES_HI, CTA_HI, HUB_HI, UI_HI, NAMES_HI, UPDATED_HI  # noqa: E402

UI_EN = dict(
    lang="en", strap="Khata for money owed to you", guides="Guides", open="Open the free khata",
    more="More guides",
    foot="Dues is a free tool for micro and small businesses. Guides are general information, not legal or tax advice. Last updated {u}.",
    updated="Updated {u}", faq="Questions people ask", sources="Sources",
    disclaimer="General information, not legal or tax advice. Check the law and speak to a professional before acting.",
    switch="हिंदी में पढ़ें", crumbs_home="Dues",
)
LANGS = {
    "en": dict(ui=UI_EN, pages=PAGES, cta=CTA, up="../", dir="", names=dict(GUIDES), updated=UPDATED,
               hub=dict(title="Guides on late payments for micro and small businesses | Dues",
                        description="Plain-English guides for Indian micro and small businesses: the 45-day rule, late-payment interest, Section 43B(h), reminder letters, the MSME ODR portal and what applies to traders.",
                        h1="Guides on getting paid on time",
                        lead="Short, plain-English guides for Indian micro and small businesses whose buyers pay late.")),
    "hi": dict(ui=UI_HI, pages=PAGES_HI, cta=CTA_HI, up="../../", dir="hi/", names=NAMES_HI, updated=UPDATED_HI, hub=HUB_HI),
}


def url(lang, path):
    return f"{SITE}/{LANGS[lang]['dir']}{path}"


def head(lang, title, description, path, jsonld):
    L = LANGS[lang]
    up = L["up"]
    canonical = url(lang, path)
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{escape(title)}</title>
  <meta name="description" content="{escape(description)}" />
  <link rel="canonical" href="{canonical}" />
  <link rel="alternate" hreflang="en" href="{url('en', path)}" />
  <link rel="alternate" hreflang="hi" href="{url('hi', path)}" />
  <link rel="alternate" hreflang="x-default" href="{url('en', path)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="{escape(title)}" />
  <meta property="og:description" content="{escape(description)}" />
  <meta property="og:url" content="{canonical}" />
  <link rel="icon" href="{up}icon.svg" type="image/svg+xml" />
  <link rel="icon" href="{up}favicon-32.png" type="image/png" sizes="32x32" />
  <link rel="apple-touch-icon" href="{up}apple-touch-icon.png" />
  <meta name="theme-color" content="#2f3b47" />
  <link rel="stylesheet" href="{up}styles.css" />
  <script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>
</head>
<body>
  <header class="masthead">
    <div class="wrap masthead-inner">
      <div>
        <p class="wordmark"><a href="{up}">Dues</a></p>
        <p class="strap">{escape(L['ui']['strap'])}</p>
      </div>
      <nav class="masthead-actions" aria-label="Main">
        <a class="link" href="../guides/">{escape(L['ui']['guides'])}</a>
        <a class="btn" href="{up}">{escape(L['ui']['open'])}</a>
      </nav>
    </div>
  </header>
"""


def switch_link(lang, path):
    other = "hi" if lang == "en" else "en"
    href = ("../hi/" if lang == "en" else "../../") + path
    return f'<a class="lang-switch" href="{href}" hreflang="{other}" lang="{other}">{escape(LANGS[lang]["ui"]["switch"])}</a>'


def footer(lang, current_slug=None):
    L = LANGS[lang]
    links = "\n".join(
        f'<li><a href="../{s}/">{escape(L["names"][s])}</a></li>' for s, _ in GUIDES if s != current_slug
    )
    up = L["up"]
    return f"""
  <footer class="wrap colophon">
    <nav aria-label="Guides"><p><b>{escape(L['ui']['more'])}</b></p><ul class="guide-links">{links}</ul></nav>
    <p>{escape(L['ui']['foot'].format(u=L['updated']))}</p>
  </footer>
  <script src="{up}config.js"></script>
  <script src="{up}guide.js"></script>
"""


def build_page(lang, p):
    L = LANGS[lang]
    ui = L["ui"]
    path = f"{p['slug']}/"
    faq_html = "".join(
        f"<details><summary>{escape(q)}</summary><p>{escape(a)}</p></details>" for q, a in p["faq"]
    )
    jsonld = [
        {"@context": "https://schema.org", "@type": "Article", "headline": p["h1"], "description": p["description"],
         "inLanguage": lang, "dateModified": p.get("updated_iso", UPDATED_ISO), "mainEntityOfPage": url(lang, path),
         "publisher": {"@type": "Organization", "name": "Dues"}},
        {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
         "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
    ]
    html = head(lang, p["title"], p["description"], path, jsonld)
    html += f"""
  <main class="wrap page">
    <article class="article">
      <p class="crumbs"><a href="{L['up']}">Dues</a> › <a href="../guides/">{escape(ui['guides'])}</a> · {switch_link(lang, path)}</p>
      <h1>{escape(p['h1'])}</h1>
      <p class="updated">{escape(ui['updated'].format(u=p.get('updated', L['updated'])))}</p>
      {p['body']}
      {L['cta']}
      <section class="faq"><h2>{escape(ui['faq'])}</h2>{faq_html}</section>
      <section class="sources"><h2>{escape(ui['sources'])}</h2><ul>{p['sources']}</ul>
        <p class="note-small">{escape(ui['disclaimer'])}</p></section>
    </article>
  </main>
"""
    html += footer(lang, p["slug"])
    if p.get("calculator"):
        html += f'  <script src="{L["up"]}calc.js"></script>\n  <script src="{L["up"]}guide-calc.js"></script>\n'
    html += "</body>\n</html>\n"
    out_dir = os.path.join(ROOT, L["dir"], p["slug"])
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)


def build_hub(lang):
    L = LANGS[lang]
    hub = L["hub"]
    path = "guides/"
    items = "".join(
        f'<li><a href="../{p["slug"]}/"><b>{escape(p["h1"])}</b></a><br><span>{escape(p["description"])}</span></li>'
        for p in L["pages"]
    )
    jsonld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": hub["h1"], "inLanguage": lang, "url": url(lang, path)}
    html = head(lang, hub["title"], hub["description"], path, jsonld)
    html += f"""
  <main class="wrap page">
    <article class="article">
      <p class="crumbs"><a href="{L['up']}">Dues</a> › {escape(L['ui']['guides'])} · {switch_link(lang, path)}</p>
      <h1>{escape(hub['h1'])}</h1>
      <p class="lead">{escape(hub['lead'])}</p>
      <ul class="hub">{items}</ul>
      {L['cta']}
    </article>
  </main>
"""
    html += footer(lang)
    html += "</body>\n</html>\n"
    out_dir = os.path.join(ROOT, L["dir"], "guides")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)


def build_sitemap():
    latest = max([UPDATED_ISO] + [p.get("updated_iso", UPDATED_ISO) for p in PAGES])
    paths = [("guides/", latest)] + [(f"{p['slug']}/", p.get("updated_iso", UPDATED_ISO)) for p in PAGES]
    rows = [f"  <url><loc>{SITE}/</loc><lastmod>{latest}</lastmod></url>\n"]
    for path, lastmod in paths:
        for lang in ("en", "hi"):
            alts = "".join(
                f'<xhtml:link rel="alternate" hreflang="{l}" href="{url(l, path)}"/>' for l in ("en", "hi")
            )
            rows.append(f"  <url><loc>{url(lang, path)}</loc><lastmod>{lastmod}</lastmod>{alts}</url>\n")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
                + "".join(rows) + "</urlset>\n")


if __name__ == "__main__":
    assert [p["slug"] for p in PAGES] == [p["slug"] for p in PAGES_HI], "Hindi and English pages must match"
    for lang in ("en", "hi"):
        for p in LANGS[lang]["pages"]:
            build_page(lang, p)
        build_hub(lang)
    build_sitemap()
    print(f"Built {len(PAGES)} guides + hub in English and Hindi, and the sitemap.")

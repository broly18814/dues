# Dues — v0 (free tool)

A free web tool for Indian micro and small businesses:
- add unpaid invoices
- see the legal due date (MSMED Act, Section 15) and estimated interest (Section 16: compound, monthly rests, 3 × RBI Bank Rate)
- see who owes you the most
- create Friendly / Firm / Final reminder messages and open them in email or copy the text

All data stays in the user's own browser (localStorage). Nothing is uploaded. There is no server and no login.

## Open it
Double-click `index.html` (opens in Chrome or Safari), or run a local server from the project folder:

```bash
python3 -m http.server 8765 --directory dues-app
```

then open http://localhost:8765

## Run the calculation tests

```bash
node --test test/calc.test.js
```

## Files
| File | What it does |
|---|---|
| `calc.js` | Due-date and interest rules (works in the browser and in Node for tests) |
| `app.js` | Screens, saving, reminders, backup/restore |
| `index.html` | Page layout |
| `styles.css` | Design (light and dark mode, phone-friendly) |
| `test/calc.test.js` | 14 tests for the calculation rules |

## Known limits (v0)
- Uses one Bank Rate for the whole late period (estimate). Bank Rate on rbi.org.in, checked 2 Dec 2026: 5.75%.
- English messages only (Hindi planned).
- Data is per browser: use "Download backup" to move it.
- Not legal advice. Rules must be re-checked against the official MSMED Act text before any paid version.

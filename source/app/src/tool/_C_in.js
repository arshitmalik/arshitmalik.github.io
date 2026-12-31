/* Savings plans of India: shared mathematics. All of them count month by month, as a bank does */
import { coin } from './_C_pay.js';
export const m = coin('\u20b9', 'en-IN'), whole = x => m(Math.round(x), 0);
/* d = one payment, way 'y' = once a year in April, 'm' = every month. early = paid until the 5th: then the month counts for the interest. stop = years with payments. Interest is worked out for each month & added once a year.
   -> { end, paid, rows: [[year, paid until now, interest of the year, balance]] } */
export const plan = ({ d, way, rate, years, early = true, stop = years, start = 0 }) => { let bal = Math.max(0, start), paid = 0; const rows = []; for (let y = 0; y < years; y++) { let i = 0; for (let k = 0; k < 12; k++) { const p = y < stop && (way === 'm' || k === 0) ? Math.max(0, d) : 0; i += (bal + (early ? p : 0)) * rate / 1200; bal += p; paid += p; } bal += i; rows.push([y + 1, paid, i, bal]); } return { end: bal, paid, rows }; };
/* provident fund of employees: the payments of a month earn interest from the next month on. ceil = the pay up to which the pension part is counted */
export const epf = ({ pay, years, rate, own = 12, grow = 0, start = 0, ceil = 15000, limit = false, pension = true }) => { let bal = Math.max(0, start), me = 0, boss = 0, eps = 0, w = pay; const rows = []; for (let y = 0; y < years; y++) { const base = limit ? Math.min(w, ceil) : w, a = base * own / 100, e = pension ? Math.round(Math.min(base, ceil) * 0.0833) : 0, b = base * 0.12 - e; let i = 0; for (let k = 0; k < 12; k++) { i += bal * rate / 1200; bal += a + b; me += a; boss += b; eps += e; } bal += i; rows.push([y + 1, w, 12 * (a + b), i, bal]); w *= 1 + grow / 100; } return { end: bal, me, boss, eps, rows, last: w }; };
export const nps = ({ p, years, rate, grow = 0, start = 0 }) => { let bal = Math.max(0, start), paid = 0, q = p; const rows = []; for (let y = 0; y < years; y++) { for (let k = 0; k < 12; k++) { bal = (bal + q) * (1 + rate / 1200); paid += q; } rows.push([y + 1, paid, bal]); q *= 1 + grow / 100; } return { end: bal, paid, rows }; };
export const rupees = (K, t, key, v, x = {}) => K.num(t, Object.assign({ key, pre: '\u20b9', value: v, min: 0, max: 1e12, grp: 'en-IN' }, x));
/* the rate is set by the government & changes: the person can type it */
export const RATE = 'The government sets this rate & can change it. Type the one that counts today';
export const priv = ['Does anybody see my numbers?', 'No. The page calculates on your device. Nothing is sent.'];
export const chart = (K, rows, a, b) => K.group('How it grows', K.line([rows.map(r => r[b]), rows.map(r => r[a])], { names: ['With interest', 'What you paid'], labels: ['Year 1', 'Year ' + rows.length], name: 'The money year by year' }));

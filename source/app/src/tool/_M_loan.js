/* The life of a loan, payment by payment: any rhythm of payments, rates that change, extra money, an offset account, interest-only. Shared by the pages for homes, cars & plans */
/* the equal payment that ends a loan. i = rate of one period as a decimal number */
export const annuity = (p, i, n) => i ? p * i / (1 - Math.pow(1 + i, -n)) : p / n;
/* the rate of one period. r = percent a year, per = payments a year, comp = how often a year interest is added by law or contract (Canada: 2). 0 = with every payment */
export const rateOf = (r, per, comp) => comp ? Math.pow(1 + r / 100 / comp, comp / per) - 1 : r / 100 / per;
/* o = { p: loan, n: planned number of payments, per: payments a year, rate: percent a year or a function of the payment (from 0), comp,
     acc: the monthly payment is cut into 2 or 4 parts, so a year holds 13 of them, io: only interest until the end, offset: money that lowers the interest,
     extra: money with each payment, year: money once a year, once: [payment (from 0), money], fix: a payment given by the person, digits: round every sum like a bank }
   Gives rows [payment, interest, loan part, extra, rest] & pays [[payment number, new amount], ...] */
export const life = o => {
  const { p, n, per = 12, comp = 0, offset = 0, extra = 0, year = 0, once = null } = o, rate = typeof o.rate === 'function' ? o.rate : () => o.rate, T = o.digits == null ? 0 : Math.pow(10, o.digits), R = T ? x => Math.round(x * T * (1 + 1e-14)) / T : x => x, rows = [], pays = []; let b = p, pay = 0, last = null;
  for (let k = 0; k < n && b > 0; k++) {
    const r = rate(k), i = rateOf(r, per, comp); if (r !== last) { last = r; const left = n - k; pay = o.fix ? o.fix : o.io ? 0 : o.acc ? annuity(b, rateOf(r, 12, comp), Math.max(1, Math.round(left * 12 / per))) / (per === 52 ? 4 : 2) : annuity(b, i, left); pay = R(pay); pays.push([k, o.io ? R(b * i) : pay]); }
    const z = R(Math.max(0, b - offset) * i); let part = o.io ? 0 : pay - z; if (k === n - 1 && !o.fix || part > b) part = b; let x = extra + ((k + 1) % per === 0 ? year : 0) + (once && once[0] === k ? once[1] : 0); x = Math.max(0, Math.min(b - part, x)); let rest = T ? R(b - part - x) : b - part - x; if (rest < (T ? 0.5 / T : 1e-7 * Math.max(1, p * 1e-6))) rest = 0; rows.push([z + part, z, part, x, rest]); if (o.fix && rest >= b && !o.io) { rows.never = true; break; } b = rest;
  } rows.pays = pays; return rows; };
/* sums over all rows: [payments, interest, loan parts, extra] */
export const sums = rows => rows.reduce((s, r) => [s[0] + r[0], s[1] + r[1], s[2] + r[2], s[3] + r[3]], [0, 0, 0, 0]);
/* the rows of one year added up: [[payments, interest, loan part, extra, rest], ...] */
export const byYear = (rows, per) => { const Y = []; for (let k = 0; k < rows.length; k += per) { const L = rows.slice(k, k + per), s = sums(L); Y.push([...s, L[L.length - 1][4]]); } return Y; };
/* the same day n months later. The 31st becomes the last day of a shorter month */
export const addMonths = (d, n) => { const x = new Date(2000, 0, 1, 12); x.setFullYear(d.getFullYear(), d.getMonth() + n, 1); const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(d.getDate(), last)); return x; };
/* the day of payment k (from 0) */
export const dayOf = (start, k, per) => { if (per === 12) return addMonths(start, k); const x = new Date(start.getTime()); x.setDate(x.getDate() + k * (per === 52 ? 7 : 14)); return x; };
/* a table as a CSV file: numbers with a point & without signs, text in quotes where it is needed. A text that a spreadsheet would run as a formula gets a quote in front */
export const csv = (head, rows) => '\ufeff' + [head, ...rows].map(r => r.map(c => typeof c === 'number' ? String(Math.round(c * 100) / 100) : (t => /[",;\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t)(/^[=+@-]/.test(String(c)) ? "'" + c : String(c))).join(',')).join('\r\n');
export const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* time in words: 1 year & 3 months. Number & unit stay on one line */
export const long = (K, m) => { const y = Math.floor(m / 12), r = Math.round(m % 12); return [y ? K.plural(y, 'year') : '', r ? K.plural(r, 'month') : ''].filter(Boolean).map(t => t.replace(' ', '\u00a0')).join(' & ') || '0\u00a0months'; };
export const LOAN = '.lo-pp{display:none}.lo-r{display:flex;flex-wrap:wrap;gap:9px}.lo-pp h2{font:800 21px/1.25 var(--sans);margin-bottom:4px}.lo-pp p{margin:0 0 8px;font-size:14px}.lo-pp table{width:100%;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}.lo-pp th,.lo-pp td{padding:4px 6px;border-bottom:1px solid #d5dae6;text-align:right}.lo-pp th:first-child,.lo-pp td:first-child{text-align:left}.lo-pp tr{break-inside:avoid}.lo-pp thead{display:table-header-group}@media print{.lo-pp{display:block}.paper #tool{padding:0;border:0;gap:0;box-shadow:none}}';
/* the plan as tables, file & paper. o = { rows, per, start: day of the first payment, money, name: file name, title & facts for the paper, extra: true when there is extra money }.
   el holds the folded tables & buttons, paper must stand as an own part of the page (it is only seen in print). set(o) writes both again */
export const planView = K => {
  const h = K.h, el = h('div.k-g'), paper = h('div.lo-pp'); let o = null; const D = d => d.toLocaleDateString(K.locale, { day: 'numeric', month: 'short', year: 'numeric' }), unit = () => o.per === 12 ? 'Month' : o.per === 26 ? 'Two weeks' : 'Week';
  const heads = first => [first, 'Payment', 'Interest', 'Loan part', ...(o.extra ? ['Extra'] : []), 'Rest'], cells = (a, r, m) => [a, m(r[0]), m(r[1]), m(r[2]), ...(o.extra ? [m(r[3])] : []), m(r[4])];
  const all = () => o.rows.map((r, k) => cells(D(dayOf(o.start, k, o.per)), r, o.money)), years = m => byYear(o.rows, o.per).map((r, k) => cells(String(k + 1), r, m)), big = v => K.money(v, o.cur, 0);
  const file = () => K.give(new Blob([csv(['No.', 'Date', 'Payment', 'Interest', 'Loan part', 'Extra', 'Rest'], o.rows.map((r, k) => [k + 1, iso(dayOf(o.start, k, o.per)), ...r.map(x => Math.round(x * 100) / 100)]))], { type: 'text/csv' }), o.name + '-plan.csv');
  const tab = (H, L) => h('table', h('thead', h('tr', H.map(t => h('th', t)))), h('tbody', L.map(r => h('tr', r.map(c => h('td', c)))))), print = full => { paper.replaceChildren(K.paper(h('h2', o.title), ...o.facts.map(t => h('p', t)), tab(heads(full ? 'Date' : 'Year'), full ? all() : years(o.money)))); K.print(); };
  el.set = x => { o = x; const more = h('details.k-more', h('summary', 'Every single payment (' + K.fmt(o.rows.length) + ')'), h('div')); more.addEventListener('toggle', () => { /* hundreds of lines are only made when somebody wants to see them */ if (more.open && !more.lastChild.firstChild) more.lastChild.append(K.table(heads('Date'), all())); }); el.replaceChildren(h('h3', 'The plan'), K.table(heads('Year'), years(big)), more, h('div.lo-r', K.button('Print the years', () => print(false), { small: 1, icon: 'print' }), K.button('Print every payment', () => print(true), { small: 1 }), K.button('Save as a table (CSV)', file, { small: 1, icon: 'down' }))); return el; };
  return { el, paper }; };

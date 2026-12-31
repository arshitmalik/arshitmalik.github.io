/* Pay & tax of northern & eastern Europe: the shared small parts of my country pages. The page itself comes from _C_pay.js */
import { coin, payTool } from './_C_pay.js';
export const F = Infinity, /* half a cent goes up, also when floating arithmetic has made 0.4999999 of it */ r2 = x => Math.round(+(x * 100).toFixed(6)) / 100, r0 = x => Math.floor(+x.toFixed(6) + 0.5), whole = (v, most = 20) => Math.max(0, Math.min(most, Math.round(v > 0 ? v : 0))), pos = x => Math.max(0, x);
/* a number that floating arithmetic has moved by a hair (2.9999999996) goes back to its place before it is rounded up or down */
export const near = x => +x.toFixed(6);
/* the numbers of the year that was chosen. Y = { 2026: {...}, 2027: {...} }; the newest one stands in when nothing is chosen */
export const newest = Y => Math.max(...Object.keys(Y).map(Number)), of = (Y, o) => Y[o && o.y] || Y[newest(Y)];
/* the calendar for the page: years, & the year at the top level */
export const cal = Y => Object.fromEntries(Object.keys(Y).map(k => [k, Object.assign({ year: k, from: k + '-01-01', to: k + '-12-31' }, Y[k].cal)])), span = Y => cal(Y)[newest(Y)];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/* 'January to September', 'November & December', 'October' */
export const when = (a, b) => a === b ? MONTHS[a] : b === a + 1 ? MONTHS[a] + ' & ' + MONTHS[b] : MONTHS[a] + ' to ' + MONTHS[b];
/* twelve payslips as a sentence: equal ones that follow each other stand together. '' when all are equal. m = coin(...) */
export const slips = (N, m) => { const G = []; N.forEach((n, i) => { const l = G[G.length - 1]; if (l && Math.abs(l.n - n) < 0.011) l.b = i; else G.push({ a: i, b: i, n }); }); return G.length < 2 ? '' : G.map(g => when(g.a, g.b) + ' ' + m(g.n)).join(', '); };
/* looks into the calculation of a page for its tests & its answers: the money of one month. n = salaries in a year */
export const look = (calc, n = 12) => { const run = (w, o) => calc(Object.assign({ gross: w * n }, o)), cut = (w, name, o) => r2(run(w, o).cut.filter(c => c[0].startsWith(name)).reduce((s, c) => s + c[1], 0) / n); return { run, cut, net: (w, o) => r2(run(w, o).net / n), boss: (w, o) => r2(run(w, o).boss / n), gone: (w, o) => { const r = run(w, o); return r2((w * n - r.net) / n); } }; };
/* usual pays & what is left of them, as a table for the text. name = the start of the name of the income tax */
const plain = coin('', 'en-GB', 0); export const payTable = (L, see, name, o, head) => '<table class="wp-n"><thead><tr>' + (head || ['Pay a month', 'Income tax', 'Other payments', 'You take home']).map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + L.map(w => { const t = see.cut(w, name, o), n = see.net(w, o); return '<tr><td>' + [w, t, w - t - n, n].map(x => plain(Math.abs(x) < 0.005 ? 0 : x)).join('</td><td>') + '</td></tr>'; }).join('') + '</tbody></table>';
/* the pay at which something begins: the smallest x with f(x) true, between 0 & hi */
export const starts = (f, hi) => { let a = 0, b = hi; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (f(c)) b = c; else a = c; } return b; };
/* A law with steps: just above a limit something is taken from the whole pay, so a pay at the limit leaves more than one a little above it. net(x) = what is left of the pay x. Gives [the limit, how much more it leaves], or null */
export const trap = (edges, x, net, least = 0.5) => { let best = null; const now = net(x); for (const e of edges) if (e < x && x < e * 1.6) { const d = net(e) - now; if (d > least && (!best || d > best[1])) best = [e, d]; } return best; };
/* one page: a number & its % sign stay on one line, tables scroll by themselves when they are too wide */
const css = '.wp-t{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--card);margin:12px 0 14px;max-width:600px}.wp-t table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;margin:0}.wp-t th,.wp-t td{padding:9px 12px;text-align:end;border-top:1px solid var(--line)}.wp-t tr>:first-child{text-align:start}.wp-n td{white-space:nowrap}.wp-t td:last-child{white-space:nowrap}.wp-n td:last-child{font-weight:700}.wp-t thead th{border-top:0;color:var(--soft);font-size:13.5px;line-height:1.3}.k-t th+td,.k-t td+td{white-space:nowrap}@media(max-width:350px){.k-in.big input{font-size:20px}}';
const nb = s => typeof s === 'string' ? s.replace(/(\d) %/g, '$1\u00a0%') : s, tab = s => nb(s).replace(/<table/g, '<div class="wp-t"><table').replace(/<\/table>/g, '</table></div>');
export const page = d => payTool(Object.assign({}, d, { css: css + (d.css || ''), text: tab(d.text), faq: d.faq.map(([q, a]) => [nb(q), nb(a)]), calc: o => { const r = d.calc(o); return Object.assign(r, { note: nb(r.note), bossText: nb(r.bossText) }); } }));

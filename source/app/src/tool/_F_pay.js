/* Pay & tax: small helpers for countries where the tax is worked out month by month */
import { coin, payTool } from './_C_pay.js';
export const r2 = x => Math.round(x * 100) / 100;
/* look into the calculation of a page, for its tests & its answers: the money of one month. n = salaries in a year */
export const look = (calc, n = 12) => { const run = (w, o) => calc(Object.assign({ gross: w * n }, o)), one = (w, name, o) => run(w, o).cut.filter(c => c[0].startsWith(name)).reduce((s, c) => s + c[1], 0) / n; return { run, cut: (w, name, o) => r2(one(w, name, o)), net: (w, o) => r2(run(w, o).net / n), boss: (w, o) => r2(run(w, o).boss / n) }; };
/* money that is taken after the tax, for example for a loan: never more than what is left */
export const rest = (want, left) => Math.max(0, Math.min(want > 0 ? want : 0, left));
/* the pay from which something begins: the smallest x with f(x) > 0, between 0 & hi. f must not fall back to 0 */
export const starts = (f, hi) => { let a = 0, b = hi; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (f(c) > 0) b = c; else a = c; } return b; };
/* the next upper edge of the bands above x: [how far, the rate after it] or null */
export const nextBand = (x, B) => { for (let i = 0; i < B.length - 1; i++) if (x < B[i][0]) return [B[i][0] - x, B[i + 1][1]]; return null; };
/* steps in a law: above an edge something jumps up, so a pay a little above it leaves less than the edge itself. net(w) = what is left. Gives [the best edge below w, how much more it leaves] or null */
export const trap = (edges, w, net) => { let best = null; const now = net(w); for (const e of edges) if (e < w) { const d = net(e) - now; if (d > 0.5 && (!best || d > best[1])) best = [e, d]; } return best; };
/* tables in the text of a page: a quiet card that scrolls by itself when the numbers are long */
export const tab = html => '<div class="fp-t">' + html + '</div>';
/* usual pays & what is left: see = look(calc), name = the start of the name of the tax. The currency stands in the headline above, so the numbers stay short */
const plain = coin('', 'en-GB', 0);
export const payRows = (L, see, name, o, head) => tab('<table class="fp-n"><thead><tr>' + (head || ['Pay a month', 'Income tax', 'You take home']).map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + L.map(w => '<tr><td>' + plain(w) + '</td><td>' + plain(see.cut(w, name, o)) + '</td><td>' + plain(see.net(w, o)) + '</td></tr>').join('') + '</tbody></table>');
/* long amounts (1,000,000) also fit on very small phones, & an amount never breaks in two */
const css = '.fp-t{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--card);margin:12px 0 14px;max-width:560px}.fp-t table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}.fp-t th,.fp-t td{padding:9px 13px;text-align:end;border-top:1px solid var(--line)}.fp-t tr>:first-child{text-align:start}.fp-t td:last-child,.fp-n td{white-space:nowrap}.fp-n td:last-child{font-weight:700}.fp-t thead th{border-top:0;color:var(--soft);font-size:13.5px;line-height:1.3}.k-t th+td,.k-t td+td{white-space:nowrap}@media(max-width:350px){.k-in.big input{font-size:20px}}';
/* the page of a country: like payTool, with the styles from above. A number & its % sign stay on one line */
const nb = s => typeof s === 'string' ? s.replace(/(\d) %/g, '$1\u00a0%') : s;
export const page = d => payTool(Object.assign({}, d, { css: css + (d.css || ''), text: nb(d.text), faq: d.faq.map(([q, a]) => [nb(q), nb(a)]), calc: o => { const r = d.calc(o); return Object.assign(r, { note: nb(r.note), bossText: nb(r.bossText) }); } }));

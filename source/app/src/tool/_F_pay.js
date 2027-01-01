/* Pay & tax: small helpers for countries where the tax is worked out month by month */
import { clampTo, coin, payTool } from './_C_pay.js';
export const r2 = x => Math.round(x * 100) / 100;
/* look into the calculation of a page, for its tests & its answers: the money of one month. n = salaries in a year */
export const look = (calc, n = 12) => { const run = (w, o) => calc(Object.assign({ gross: w * n }, o)), one = (w, name, o) => run(w, o).cut.filter(c => c[0].startsWith(name)).reduce((s, c) => s + c[1], 0) / n; return { run, cut: (w, name, o) => r2(one(w, name, o)), net: (w, o) => r2(run(w, o).net / n), boss: (w, o) => r2(run(w, o).boss / n) }; };
/* money that is taken after the tax, for example for a loan: never more than what is left */
export const rest = (want, left) => Math.max(0, Math.min(want > 0 ? want : 0, left));
/* laws that round: down to full thousands, or to the next full hundred. toFixed takes away the dust of the computer (0.1 + 0.2) */
export const down = (x, step) => Math.floor(+(Math.max(0, x) / step).toFixed(6)) * step;
export const nearest = (x, step) => Math.floor(+(Math.max(0, x) / step + 0.5).toFixed(6)) * step;
/* a number of people: whole, from 0 to the most that the law counts */
export const many = (v, top) => clampTo(Math.round(v || 0), 0, top);
/* two moneys on one page: a tap on the other money changes the typed pay too, so that it stays the same pay. cur = K.pick, rate = K.num (how much for 1 dollar), usd = the value of cur for dollars */
export const swap = (K, cur, rate, usd) => { let was; cur.addEventListener('click', () => { was = cur.v; }, true); cur.addEventListener('click', () => { const now = cur.v, p = K.fields.find(f => f.key === 'pay'), v = p ? K.toNum(p.raw) * (now === usd ? 1 / rate.v : rate.v) : NaN; if (now !== was && v > 0 && isFinite(v)) { p.set(String(+v.toPrecision(3))); K.changed(); } }); };
/* ['a', 'b', 'c'] -> 'a, b & c' */
export const listed = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' & ' + L[L.length - 1];
/* a pay in another money (1 of it = k of the money of the country): turns the result of a calculation back */
export const turn = (r, k) => { if (k === 1) return r; const d = v => typeof v === 'number' ? v / k : v, two = L => L && L.map(([a, b]) => [a, d(b)]); return Object.assign({}, r, { net: d(r.net), cut: two(r.cut), add: two(r.add), lost: d(r.lost), boss: d(r.boss), steps: two(r.steps), after: two(r.after), L: r.L && r.L.map(([a, b, p, x, t]) => [d(a), d(b), p, d(x), d(t)]) }); };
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
/* the same usual pays in two years, side by side: what is left & how much more or less it is now */
export const yearRows = (L, see, was, now, o) => tab('<table class="fp-n fp-y"><thead><tr><th>Pay a month</th><th>You keep in ' + was + '</th><th>In ' + now + '</th><th>Change</th></tr></thead><tbody>' + L.map(w => { const a = Math.round(see.net(w, Object.assign({}, o, { y: was }))), b = Math.round(see.net(w, Object.assign({}, o, { y: now }))); return '<tr><td>' + [w, a, b].map(v => plain(v)).join('</td><td>') + '</td><td>' + (b > a ? '+ ' + plain(b - a) : b < a ? '\u2212 ' + plain(a - b) : '0') + '</td></tr>'; }).join('') + '</tbody></table>');
/* long amounts (1,000,000) also fit on very small phones, & an amount never breaks in two */
const css = '.fp-t{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--card);margin:12px 0 14px;max-width:560px}.fp-t table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}.fp-t th,.fp-t td{padding:9px 13px;text-align:end;border-top:1px solid var(--line)}.fp-t tr>:first-child{text-align:start}.fp-t td:last-child,.fp-n td{white-space:nowrap}.fp-n td:last-child{font-weight:700}.fp-t thead th{border-top:0;color:var(--soft);font-size:13.5px;line-height:1.3}.k-t th+td,.k-t td+td{white-space:nowrap}@media(max-width:430px){.fp-t th,.fp-t td{padding-inline:7px}.fp-t .fp-n th,.fp-t .fp-n td{padding-inline:8px}.fp-t .fp-y{font-size:14px}.fp-t .fp-y th,.fp-t .fp-y td{padding-inline:6px}.fp-t tr>:first-child,.fp-t .fp-n tr>:first-child{padding-inline-start:12px}.fp-t tr>:last-child,.fp-t .fp-n tr>:last-child{padding-inline-end:12px}}@media(max-width:350px){.k-in.big input{font-size:20px}.fp-t table{font-size:13px}.fp-t .fp-y{font-size:12.5px;letter-spacing:-.01em}.fp-t thead th{font-size:12px}.fp-t th,.fp-t td,.fp-t .fp-n th,.fp-t .fp-n td,.fp-t .fp-y th,.fp-t .fp-y td{padding:8px 5px}.fp-t tr>:first-child,.fp-t .fp-n tr>:first-child{padding-inline-start:9px}.fp-t tr>:last-child,.fp-t .fp-n tr>:last-child{padding-inline-end:9px}}';
/* the page of a country: like payTool, with the styles from above. A number & its % sign stay on one line */
const nb = s => typeof s === 'string' ? s.replace(/(\d) %/g, '$1\u00a0%') : s;
/* d.unread = the name of a law that we have not read yet, for example 'finance law of 2027': the last answer says so */
export const page = d => payTool(Object.assign({}, d, { css: css + (d.css || ''), text: nb(d.text), faq: d.faq.map(([q, a], i) => [nb(q), nb(a + (d.unread && i === d.faq.length - 1 ? ' The page has the rules of 2026: we have not read the ' + d.unread + ' yet.' : ''))]), calc: o => { const r = d.calc(o); return Object.assign(r, { note: nb(r.note), bossText: nb(r.bossText) }); } }));

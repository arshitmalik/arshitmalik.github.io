/* Shared small parts of the number, study & money tools: exact fractions, plain number text, the box with the way, drawings */
const B = BigInt, abs = a => a < 0n ? -a : a;

/* ---------- whole numbers ---------- */
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const bgcd = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const babs = abs;
/* the whole root of a whole number: the largest r with r × r <= n */
export const broot = n => { if (n < 2n) return n; let x = B(Math.floor(Math.sqrt(Number(n)))) + 1n; for (;;) { const y = (x + n / x) >> 1n; if (y >= x) break; x = y; } while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; };
/* √n = a√b with the largest square taken out: 72 -> [6, 2] */
export const surd = n => { n = B(n); let a = 1n, b = n; for (let p = 2n; p * p <= b && p < 100000n; p += p === 2n ? 1n : 2n) while (b % (p * p) === 0n) { a *= p; b /= p * p; } const r = broot(b); if (r * r === b) { a *= r; b = 1n; } return [a, b]; };

/* ---------- exact fractions: [top, bottom] of BigInt, in lowest terms, the sign on top ---------- */
export const Q = (n, d = 1n) => { n = B(n); d = B(d); if (d === 0n) return null; if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return [n / g, d / g]; };
export const qadd = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const qsub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
export const qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
export const qdiv = (a, b) => b[0] === 0n ? null : Q(a[0] * b[1], a[1] * b[0]);
export const qneg = a => [-a[0], a[1]];
export const qcmp = (a, b) => { const x = a[0] * b[1] - b[0] * a[1]; return x < 0n ? -1 : x > 0n ? 1 : 0; };
export const qis0 = a => a[0] === 0n;
/* to a plain number, also when top & bottom are huge */
export const qnum = ([n, d]) => { const M = 9007199254740992n; if (abs(n) < M && d < M) return Number(n) / Number(d); const neg = n < 0n; if (neg) n = -n; const k = 18 - (n.toString().length - d.toString().length), v = k >= 0 ? n * 10n ** B(k) / d : n / (d * 10n ** B(-k)), x = k >= 0 ? Number(v) / Math.pow(10, k) : Number(v) * Math.pow(10, -k); return neg ? -x : x; };
/* a decimal number as text ("12.5", "3,5", "1,25,000", "2e-3") -> exact fraction, or null */
export const dec = s => { let t = String(s == null ? '' : s).replace(/[\s\u00a0\u202f_']/g, '').replace(/[\u2212\u2013]/g, '-'); if (t.length > 400) return null; if (/^[+-]?\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else if (/^[+-]?\d*,\d+$/.test(t)) t = t.replace(',', '.'); const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d{1,4}))?$/i.exec(t); if (!m || !(m[2] || m[3])) return null; const f = m[3] || '', e = +(m[4] || 0) - f.length; if (Math.abs(e) > 5000) return null; let n = B((m[2] || '0') + f); if (m[1] === '-') n = -n; return e >= 0 ? Q(n * 10n ** B(e), 1n) : Q(n, 10n ** B(-e)); };
/* what a person types as a fraction: "3/4", "-1 1/2", "0.75", "2.5/4" -> exact fraction, or null */
export const qread = s => { const t = String(s == null ? '' : s).trim().replace(/[\u2212\u2013]/g, '-').replace(/[\u00a0\u202f]/g, ' ').replace(/\u2044|\u00f7|:/g, '/').replace(/\s+/g, ' '); if (!t) return null; let m = /^(-?) ?(\d+)[ +](\d+) ?\/ ?(\d+)$/.exec(t); if (m) { const d = B(m[4]); if (d === 0n) return null; const q = Q(B(m[2]) * d + B(m[3]), d); return m[1] ? qneg(q) : q; } m = /^([^/]+)\/([^/]+)$/.exec(t); if (m) { const a = dec(m[1]), b = dec(m[2]); return a && b ? qdiv(a, b) : null; } return dec(t); };
/* with exactly d places behind the point, rounded half away from zero */
export const qfix = (q, d = 6) => { let [n, den] = q; const neg = n < 0n; if (neg) n = -n; const v = (n * 10n ** B(d) * 2n + den) / (den * 2n), t = v.toString().padStart(d + 1, '0'); return (neg && v !== 0n ? '-' : '') + (d ? t.slice(0, -d) + '.' + t.slice(-d) : t); };
/* the same without zeros at the end */
export const qdec = (q, d = 10) => { let t = qfix(q, d); if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, ''); return t; };
/* does the decimal form end? (the bottom has only the factors 2 & 5) */
export const qends = q => { let d = q[1]; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n; };
export const minus = s => String(s).replace(/-/g, '\u2212');
export const qstr = q => minus(q[1] === 1n ? String(q[0]) : q[0] + '/' + q[1]);
/* 7/4 -> "1 3/4" */
export const qmixed = q => { const n = abs(q[0]), w = n / q[1], r = n % q[1]; return minus((q[0] < 0n ? '-' : '') + (r === 0n ? String(w) : w === 0n ? r + '/' + q[1] : w + ' ' + r + '/' + q[1])); };

/* ---------- plain numbers for a line of working: no group signs, at most d places, a real minus sign ---------- */
const UP = '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079';
export const sup = n => [...String(n)].map(c => c === '-' ? '\u207b' : UP[+c] || c).join('');
export const nf = (x, d = 4) => { if (typeof x !== 'number' || !isFinite(x)) return '?'; const a = Math.abs(x); let s; if (a === 0) s = '0'; else if (a >= 1e15 || a < 1e-9) { const [m, e] = x.toExponential(4).split('e'); s = (+m) + ' \u00d7 10' + sup(+e); } else { const dd = a < 1 ? Math.min(12, d + Math.ceil(-Math.log10(a))) : d; s = x.toFixed(dd); if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); if (s === '-0') s = '0'; } return minus(s); };
/* a number in brackets when it is negative: for lines such as 3 × (−2) */
export const br = (x, d) => x < 0 ? '(' + nf(x, d) + ')' : nf(x, d);
/* money to 2 places, half away from zero. 1.005 becomes 1.01, as people expect (a plain Math.round gives 1.00) */
export const r2 = x => { const s = x < 0 ? -1 : 1; return s * Math.round(+(Math.abs(x) * 100).toPrecision(14)) / 100; };
/* a number with its percent sign, kept on one line */
export const pc = t => t + '\u00a0%';
/* fills fields by their key: for the examples */
export const fill = (K, o) => { for (const k in o) { const f = K.fields.find(x => x.key === k); if (f) f.set(o[k]); } };
export const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- pieces of the page ---------- */
/* the way to the answer as numbered steps. A step is a text, a node, or [words, working] */
const nb = s => typeof s === 'string' ? s.replace(/ %/g, '\u00a0%') : s;
export const way = (K, title, steps) => K.h('div.mw', title ? K.h('h3', title) : null, K.h('ol', steps.filter(Boolean).map(s => K.h('li', K.h('div', Array.isArray(s) ? [s[0] ? K.h('span', nb(s[0])) : null, s[1] != null ? K.h('b', nb(s[1])) : null, s[2] ? K.h('span', nb(s[2])) : null] : nb(s))))));
/* a fraction with a real line */
export const fracEl = (K, q, big) => q[1] === 1n ? K.h('span.mfw', minus(String(q[0]))) : K.h('span.mf' + (big ? '.big' : ''), { role: 'img', 'aria-label': qstr(q) }, q[0] < 0n ? K.h('i', '\u2212') : null, K.h('span', K.h('b', String(abs(q[0]))), K.h('b', String(q[1]))));
/* a drawing: the inside of an SVG, with words for people who cannot see it */
export const pic = (K, w, ht, inner, label, cls) => K.h('div.mp' + (cls ? '.' + cls : ''), { role: 'img', 'aria-label': label, html: '<svg viewBox="0 0 ' + w + ' ' + ht + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>' });
/* fills a box anew. Empty kids are left out (a plain replaceChildren would write the word null) */
export const put = (el, ...kids) => { el.replaceChildren(...kids.flat().filter(Boolean)); return el; };
/* the small headline of a result that changes with the question. Make the result without a title, so the line at the bottom of a phone never shows an old one */
export const head = (out, t) => { let e = out.querySelector('.k-ot'); if (!e) { e = document.createElement('span'); e.className = 'k-ot'; out.prepend(e); } e.textContent = t; };
/* gives a field another name, when one field serves several questions */
export const relabel = (f, t, unit, pre) => { const l = f.querySelector('.k-l'); if (l && l.textContent !== t) { l.textContent = t; f.input.setAttribute('aria-label', t); } const u = f.querySelector('.k-in input+i'), p = f.querySelector('.k-in>i:first-child'); if (u && unit != null) u.textContent = unit; if (p && pre != null && p !== u) p.textContent = pre; };
/* a small line of examples: buttons that fill a field */
export const chips = (K, label, L, on) => K.h('div.mc', { role: 'group', 'aria-label': label }, K.h('small', label), L.map(a => K.h('button', { type: 'button', onclick: () => on(Array.isArray(a) ? a[0] : a) }, Array.isArray(a) ? a[1] : String(a))));
export const CSS = '.mw{border-radius:20px;background:var(--wash);border:1px solid var(--line);padding:16px 17px;min-width:0}.mw h3{font-size:16.5px;margin-bottom:12px}.mw ol{margin:0;padding:0;list-style:none;counter-reset:w;display:grid;gap:11px}.mw li{counter-increment:w;display:grid;grid-template-columns:27px minmax(0,1fr);gap:11px;align-items:start;font-size:15.5px;line-height:1.5}.mw li::before{content:counter(w);width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 13.5px/1 var(--round);color:#fff;background:radial-gradient(circle at 32% 24%,rgba(255,255,255,.8) 0 8%,transparent 36%),linear-gradient(140deg,var(--c1),var(--main2));margin-top:1px}.mw li>div>span{display:block;color:var(--soft)}.mw li>div>b{display:block;font:700 16.5px/1.5 var(--round);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}'
  + '.mf{display:inline-flex;align-items:center;gap:3px;vertical-align:middle;font-variant-numeric:tabular-nums}.mf>span{display:inline-grid;text-align:center;line-height:1.15}.mf>span>b{font-weight:inherit;padding:0 4px}.mf>span>b+b{border-top:.09em solid currentColor;margin-top:.08em;padding-top:.06em}.mf i{font-style:normal}'
  + '.mp{border-radius:20px;background:var(--wash);border:1px solid var(--line);overflow:hidden}.mp svg{display:block;width:100%;height:auto;max-width:640px;margin:0 auto}.mp text{font:600 13px var(--sans);fill:var(--ink)}'
  + '.mc{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:-6px}.mc small{color:var(--soft);font-size:13.5px;margin-right:2px}.mc button{min-height:40px;min-width:46px;padding:0 13px;border-radius:12px;background:var(--wash);border:1.5px solid var(--line);font-weight:640;font-size:14.5px;text-align:center;transition:transform .12s}.mc button:active{transform:scale(.94)}';

/* The brain of the flashcards: reading lists in many forms, five boxes with their days, what is due today, & the order of cards on paper */
const csv = (t, sep) => { const R = []; let r = [''], q = false; for (let i = 0; i < t.length; i++) { const c = t[i], k = r.length - 1; if (q) { if (c === '"') { if (t[i + 1] === '"') { r[k] += '"'; i++; } else q = false; } else r[k] += c; } else if (c === '"' && !r[k].trim()) { r[k] = ''; q = true; } else if (c === sep) r.push(''); else if (c === '\n') { R.push(r); r = ['']; } else r[k] += c; } R.push(r); return q ? t.split('\n').map(l => l.split(sep)) : R; };
const HEAD = /^(front|question|term|word|card)$/i, HEAD2 = /^(back|answer|definition|meaning|translation)$/i, one = s => s.replace(/\s*\n\s*/g, ' / ').replace(/\t/g, ' ').trim().slice(0, 1000);
/* a text -> { cards: [{ f: front, b: back }], bad: lines without a second side, sep }. Knows tabs, semicolons, commas (also in quotes) & " = " or " - " */
export const parse = (text, most = 2000) => {
  const t = String(text || '').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'), lines = t.split('\n').filter(l => l.trim()), n = lines.length; if (!n) return { cards: [], bad: [], sep: '' }; const has = s => lines.filter(l => l.includes(s)).length * 2 >= n && lines.some(l => l.includes(s)), sep = ['\t', ';', ',', ' = ', ' - ', ' \u2013 ', ' : ', ': '].find(has) || ';';
  const rows = sep.length === 1 ? csv(t, sep) : lines.map(l => { const i = l.indexOf(sep); return i < 0 ? [l] : [l.slice(0, i), l.slice(i + sep.length)]; }), cards = [], bad = [];
  rows.forEach((r, i) => { const f = one(r[0]), b = r.slice(1).map(one).filter(Boolean).join(sep === '\t' ? ' / ' : sep + ' '); if (!f && !b) return; if (!i && HEAD.test(f) && HEAD2.test(b)) return; if (!f || !b) { bad.push(f || b); return; } if (cards.length < most) cards.push({ f, b }); }); return { cards, bad, sep }; };
/* the list as a text that every card program & every spreadsheet reads */
export const toText = C => C.map(c => one(c.f) + '\t' + one(c.b)).join('\n');
export const toCsv = C => '\ufeff' + [['Front', 'Back'], ...C.map(c => [c.f, c.b])].map(r => r.map(x => /[",;\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join(',')).join('\r\n');
/* the name under which the progress of a card is kept. A corrected back side keeps its box. Two cards with the same front get the back into their name */
export const names = C => { const n = new Map(); for (const c of C) n.set(c.f, (n.get(c.f) || 0) + 1); return C.map(c => n.get(c.f) > 1 ? c.f + '\t' + c.b : c.f); };
/* days until a card of box 1 to 5 comes again */
export const GAP = [0, 1, 2, 4, 8, 16];
/* the number of the local day. It changes at midnight, also when the clock changes to summer time */
export const dayOf = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
/* s = [box, day on which it is due], null = new. A known card goes one box up. A card that was not known goes back & stays in the round (box 0) until it is known */
export const grade = (s, ok, today) => { if (!ok) return [0, today]; const b = Math.min(5, (s ? s[0] : 0) + 1); return [b, today + GAP[b]]; };
/* the progress of one direction (0 = front to back, 1 = back to front) */
export const get = (P, k, d) => P[k] && P[k][d * 2] != null ? [P[k][d * 2], P[k][d * 2 + 1]] : null;
export const put = (P, k, d, s) => { const x = P[k] ? P[k].slice() : [null, null, null, null]; x[d * 2] = s[0]; x[d * 2 + 1] = s[1]; P[k] = x; return P; };
/* what there is to learn: { due: [[card, direction], ...], fresh: [...], count: [new, box 0 & 1, box 2, ..., box 5], next: { day: number } } */
export const plan = (K, P, dirs, today) => { const due = [], fresh = [], count = [0, 0, 0, 0, 0, 0], next = {}; K.forEach((k, i) => { for (const d of dirs) { const s = get(P, k, d); if (!s) { fresh.push([i, d]); count[0]++; continue; } count[Math.max(1, s[0])]++; if (s[1] <= today) due.push([i, d]); else next[s[1]] = (next[s[1]] || 0) + 1; } }); return { due, fresh, count, next }; };
/* pages for the printer. Each page is a list of `per` cells. backs: the cells of every row are swapped, so that they lie behind their fronts when the paper is turned over its long side */
export const sheets = (n, per, cols = 2) => { const S = []; for (let i = 0; i < n; i += per) { const F = Array.from({ length: per }, (_, k) => i + k < n ? i + k : -1), B = []; for (let r = 0; r < per; r += cols) B.push(...F.slice(r, r + cols).reverse()); S.push({ F, B }); } return S; };

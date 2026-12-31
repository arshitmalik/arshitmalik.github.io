/* One month as a small grid, for all tools that show days */
import { WD, MO, dn, wd, mlen, say } from './_T_days.js';
/* o.first: the first day of the week (0 = Sunday, 1 = Monday). o.mark(n) gives { c: 'rg on off hol now', t: 'words for this day' } for the day with the number n. o.on(n): days can be tapped. o.small: a narrow month */
export const month = (K, y, m, o = {}) => {
  const h = K.h, f = o.first == null ? 1 : o.first, n0 = dn([y, m, 1]), pad = (wd(n0) - f + 7) % 7, L = mlen(y, m), C = [];
  for (let i = 0; i < 7; i++) { const w = WD[(f + i) % 7]; C.push(h('abbr.tc-w', { title: w }, w.slice(0, o.small ? 1 : 2))); }
  for (let i = 0; i < pad; i++) C.push(h('i'));
  for (let d = 1; d <= L; d++) { const n = n0 + d - 1, k = (o.mark && o.mark(n)) || {}, cls = k.c ? '.' + k.c.trim().split(/\s+/).join('.') : '', lab = say([y, m, d]) + (k.t ? ', ' + k.t : ''); C.push(o.on ? h('button.tc-d' + cls, { type: 'button', 'aria-label': lab, title: k.t || null, onclick: () => o.on(n) }, String(d)) : h('span.tc-d' + cls, { title: k.t || null }, String(d))); }
  return h('div.tc' + (o.small ? '.sm' : ''), h('div.tc-h', h('b', MO[m - 1] + (o.year === false ? '' : ' ' + y)), o.note ? h('small', o.note) : null), h('div.tc-g', { role: 'group', 'aria-label': MO[m - 1] + ' ' + y }, C));
};
/* the words under the months: what the looks of a day mean */
export const legend = (K, L) => K.h('p.tc-l', L.map(([c, t]) => K.h('span', K.h('i.tc-d.' + c.split(' ').join('.'), c.includes('on') || c.includes('hol') ? '\u00a0' : '7'), t)));
export const CAL = '.tc{display:grid;gap:7px;min-width:0;align-content:start}.tc-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:0 3px}.tc-h b{font:760 16.5px/1.2 var(--round)}.tc-h small{color:var(--soft);font-size:13.5px}.tc-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.tc-g>i{min-height:1px}.tc-w{text-decoration:none;text-align:center;font-size:13px;font-weight:650;color:var(--soft);padding:1px 0 3px}'
  + '.tc-d{position:relative;min-height:38px;display:grid;place-items:center;border-radius:12px;font-style:normal;font-weight:620;font-size:15px;font-variant-numeric:tabular-nums;text-align:center;background:var(--wash);color:var(--ink);transition:transform .25s var(--spring),background .2s,box-shadow .2s}button.tc-d{width:100%}button.tc-d:active{transform:scale(.88)}@media(hover:hover){button.tc-d:hover{box-shadow:inset 0 0 0 1.5px var(--c1)}}'
  + '.tc-d.off{background:none;color:var(--soft);font-weight:500}.tc-d.rg{background:hsl(var(--h) 88% 56%/.17)}.tc-d.now{box-shadow:inset 0 0 0 2px var(--c1)}.tc-d.hol{background:hsl(338 90% 60%/.14)}.tc-d.hol::after{content:"";position:absolute;bottom:4px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--c5)}'
  + '.tc-d.on{background:radial-gradient(circle at 30% 22%,rgba(255,255,255,.5),transparent 46%),linear-gradient(140deg,var(--main),var(--main2));color:#fff;font-weight:800;box-shadow:0 5px 12px -4px hsl(var(--h) 70% 35%/.6),inset 0 1px 0 rgba(255,255,255,.4)}'
  + '.tc.sm .tc-d{min-height:26px;border-radius:8px;font-size:14px}.tc.sm .tc-h b{font-size:15.5px}.tc-l{display:flex;flex-wrap:wrap;gap:8px 18px;color:var(--soft);font-size:14.5px}.tc-l span{display:inline-flex;align-items:center;gap:7px}.tc-l .tc-d{min-height:24px;width:26px;border-radius:8px;font-size:13px}'
  + '.tc-m{display:grid;gap:18px 22px;grid-template-columns:repeat(auto-fill,minmax(232px,1fr))}';

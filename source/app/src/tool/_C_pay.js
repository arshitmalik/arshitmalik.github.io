/* Pay & tax by country: the shared part. A country gives its rules (calc) & its texts, this file makes the page */
/* how much of x lies in each band. B = [[upper edge, percent], ...] -> { t: all the tax, L: [[from, to, percent, money in this band, tax], ...] } */
export const bands = (x, B) => { let lo = 0, t = 0; const L = []; for (const [hi, r] of B) { if (!(x > lo)) break; const a = Math.min(x, hi) - lo, v = a * r / 100; L.push([lo, hi, r, a, v]); t += v; lo = hi; } return { t, L }; };
export const tax = (x, B) => bands(x, B).t;
/* the pay before tax that leaves this much. net(g) must never fall when g grows */
export const grossFor = (want, net) => { if (!(want > 0)) return 0; let lo = 0, hi = Math.max(1, want); while (net(hi) < want && hi < 1e15) { lo = hi; hi *= 2; } for (let i = 0; i < 90 && hi - lo > 0.004; i++) { const m = (lo + hi) / 2; if (net(m) < want) lo = m; else hi = m; } return Math.round(hi * 100) / 100; };
export const clampTo = (v, a, b) => Math.max(a, Math.min(b, isFinite(v) ? v : a));
/* the day until which a person works only for the taxes: share = the part of the pay that goes away */
export const taxDay = (from, share) => { const d = new Date(from + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + Math.ceil(365 * clampTo(share, 0, 1)) - 1); return d; };
/* '' while the rules are the ones of today, else a sentence. now = Date */
export const old = (d, now) => { const t = now.toISOString().slice(0, 10), day = s => new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); if (d.open) return now - new Date(d.checked) > 34e9 ? 'The numbers were checked on ' + day(d.checked) + '. That is more than a year ago, so some can be different now.' : ''; return t > d.to && d.after ? d.after : t > d.to ? 'These are the rules up to ' + day(d.to) + '. A new tax year has started, so some numbers can be different now.' : t < d.from ? 'These rules start on ' + day(d.from) + '.' : ''; };
/* money in the way of the country: coin('£') gives a function that writes 1234.5 as £1,234.50. grp 'en-IN' = 12,34,567 */
export const coin = (sign, grp = 'en-GB') => (n, d) => { const v = Math.abs(n), k = d != null ? d : Math.abs(v - Math.round(v)) < 0.005 ? 0 : 2; return !isFinite(n) ? '\u2013' : (n < 0 && v >= 0.005 ? '\u2212' : '') + sign + v.toLocaleString(grp, { minimumFractionDigits: k, maximumFractionDigits: k }); };
/* a table of the bands for the text below the tool (search engines read it, & people compare). m = coin(...) */
export const bandText = (B, m, head) => { let lo = 0; return '<table><thead><tr><th>' + (head || 'Part of the taxable income') + '</th><th>Rate</th></tr></thead><tbody>' + B.map(([hi, r]) => { const s = '<tr><td>' + (hi === Infinity ? 'Above ' + m(lo, 0) : lo ? m(lo, 0) + ' to ' + m(hi, 0) : 'Up to ' + m(hi, 0)) + '</td><td>' + r + ' %</td></tr>'; lo = hi; return s; }).join('') + '</tbody></table>'; };
/* the year in words: 'Rules of the tax year 2027' or 'Rules: since 1 January 2026' */
export const yearText = d => /^\d/.test(d.year) ? 'Rules of the tax year ' + d.year : 'Rules: ' + d.year.replace(/^Rules /, '');
export const srcText = d => '<h2>Where the numbers come from</h2><p>' + yearText(d) + '. Checked on ' + new Date(d.checked + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + '.</p><ul>' + d.src.map(([n, u]) => '<li><a href="' + u + '" rel="noopener">' + n + '</a></li>').join('') + '</ul>';
export const css = '.cx-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin:0 0 14px}.cx-c{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:14px 16px;position:relative;overflow:hidden}.cx-c:before{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:linear-gradient(90deg,var(--cx1),var(--cx2))}.cx-c small{display:block;color:var(--soft);font-size:14px;line-height:1.35}.cx-c b{display:block;font-size:22px;line-height:1.2;margin:2px 0 3px;letter-spacing:-.01em}.cx-n{border-radius:16px;background:var(--wash);padding:12px 14px;margin:0 0 14px;font-size:15px;line-height:1.45}.cx-n.warn{outline:2px solid var(--bad)}.cx-n a{color:inherit;text-decoration:underline}.cx-bar{display:flex;height:16px;border-radius:9px;overflow:hidden;margin:8px 0 2px;box-shadow:inset 0 1px 2px rgba(0,0,0,.18)}.cx-bar i{display:block;transition:flex-grow .35s var(--out,ease)}';
/* the periods of pay: name, how many in a year. An hour needs the hours of a week */
export const PER = { y: ['a year', 1], m: ['a month', 12], s: ['half a month', 24], f: ['two weeks', 26], w: ['a week', 52], h: ['an hour', 0] };
export const payTool = d => ({
  slug: d.slug, name: d.name, title: d.title, desc: d.desc, lead: d.lead, group: 'tax', land: d.land, icon: d.icon, words: d.words, top: d.top, h: d.h, g: d.g, near: d.near, ask: d.ask, css: css + (d.css || ''),
  how: d.how || ['Type your pay & choose what fits you.', 'See what you take home, & where the rest goes, while you type.', 'Turn it round: type what you want to take home, & see the pay that you need.'],
  faq: [...d.faq, ['Is this the exact amount on my payslip?', 'It is close, but not a payslip. The page works out the tax for a whole year with the same pay in every month. Bonuses, a start in the middle of the year, other income & special rules change the real amount. The tax office & your employer decide.'], ['Does anybody see my pay?', 'No. The page calculates on your device. The button \u201cLink\u201d writes your numbers behind the # of the address, & that part is never sent to a server.']],
  text: (d.text || '') + srcText(d),
  example: K => { const f = k => K.fields.find(x => x.key === k); for (const [k, v] of Object.entries(d.example)) { const x = f(k); if (x) x.set(v); } K.changed(); },
  go(K) {
    const M = coin(d.sign, d.grp), U = d.per || ['y', 'm', 'w', 'h'], /* number fields group their digits the way of the country */ KK = Object.assign(Object.create(K), { num: (t, x) => K.num(t, Object.assign({ grp: d.grp || 'en-GB' }, x)) }), pick = d.pick ? d.pick(KK) : { els: [], get: () => ({}) }, fold = pick.more ? K.more(pick.moreName, ...pick.more) : null;
    if (fold) { fold.open = K.keep('more') === 1 || Object.keys(K.link).length > 0; fold.addEventListener('toggle', () => K.keep('more', fold.open ? 1 : 0)); }
    const know = K.pick('What do you type?', d.know || [['g', 'Pay before tax'], ['n', 'Take-home pay']], { key: 'know' });
    const pay = K.num(d.payName || 'Your pay', { key: 'pay', grp: d.grp || 'en-GB', pre: d.sign, value: d.pay, units: U.map(k => [PER[k][0], PER[k][1]]), unit0: d.unit0 || 0, min: 0, max: 1e13, big: 1, slider: d.slider, step: d.step }), hours = K.num('Hours in a week', { key: 'hours', value: d.hours || 40, min: 1, max: 168, step: 1 });
    const show = K.pick('Show it for', (d.show || ['m', 'y', 'w']).map(k => [k, PER[k][0]]), { key: 'show' }), out = K.result({ title: 'You take home' }), wide = K.wide();
    const run = (g, o) => d.calc(Object.assign({ gross: Math.max(0, g) }, o));
    K.live(() => {
      const u = U[+pay.unit.value] || 'y', hr = u === 'h'; hours.hidden = !hr; const n = hr ? 52 * clampTo(hours.v, 1, 168) : PER[u][1], v = pay.v * n, o = pick.get(), back = know.v === 'n'; if (pick.tidy) pick.tidy(o);
      if (!(pay.v > 0)) { out.title(back ? 'You need' : 'You take home'); out.empty(back ? 'Type what you want to take home.' : 'Type your pay.'); wide.replaceChildren(); return; }
      const g = back ? grossFor(v, x => run(x, o).net) : v, r = run(g, o), p = show.v || 'm', q = PER[p][1], cuts = r.cut.filter(c => c[1] > 0.004), gone = cuts.reduce((s, c) => s + c[1], 0);
      out.title(back ? (d.need || 'Pay before tax that you need') : 'You take home'); out.big((back ? g : r.net) / q, x => M(x)); out.sub(p === 'y' ? 'for the whole year' : ({ m: 'a month', w: 'a week', f: 'every two weeks', s: 'twice a month' })[p] + ', that is ' + M((back ? g : r.net), 0) + ' a year');
      out.rows([[d.grossName || 'Pay before tax', M(g / q)], ...cuts.map(c => [c[0], '\u2212 ' + M(c[1] / q)]), ...(r.add || []).filter(c => c[1] > 0.004).map(c => [c[0], '+ ' + M(c[1] / q)]), ['You take home', M(r.net / q), 'strong']]);
      /* the ring has six colours: more than five payments are put together */ const big = [...cuts].sort((a, b) => b[1] - a[1]), ring = cuts.length > 5 ? [...big.slice(0, 4), ['All others', big.slice(4).reduce((s, c) => s + c[1], 0)]] : cuts;
      out.body(K.donut([['You take home', Math.max(0, r.net)], ...ring.map(c => [c[0], c[1]])], { show: x => K.fmt(g > 0 ? x / g * 100 : 0, 1) + ' %', mid: K.fmt(g > 0 ? r.net / g * 100 : 0, 0) + ' %' }));
      const step = d.raise || 1000, more = run(g + step, o), keep = Math.max(0, Math.min(step, more.net - r.net)), share = g > 0 ? (r.lost != null ? r.lost : gone) / g : 0, day = taxDay(d.from, share), card = (a, b, c, x, y) => K.h('div.cx-c', { style: { '--cx1': x, '--cx2': y } }, K.h('small', a), K.h('b', b), K.h('small', c)), W = old(d, new Date());
      const col = [['A year', 1], ['A month', 12], ['A week', 52]], line = (name, x, s) => [name, ...col.map(c => (s || '') + M(x / c[1], c[1] === 1 ? 0 : undefined))];
      wide.replaceChildren(...[
        W ? K.h('p.cx-n.warn', W) : null,
        K.h('div.cx-g', card('The next raise', M(keep, 0) + ' of ' + M(step, 0), 'So much of ' + M(step, 0) + ' more pay in a year reaches you.', 'var(--c1)', 'var(--c2)'), share > 0 ? card('Your tax day', day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }), 'If all these payments came first in the tax year, you would work for them until this day.', 'var(--c3)', 'var(--c4)') : card('Your tax day', 'No day', 'Nothing is taken from this pay.', 'var(--c3)', 'var(--c4)'), r.boss ? card('Your employer pays', M(r.boss, 0), r.bossText || 'Your pay for a year & what the employer pays on top.', 'var(--c5)', 'var(--c6)') : null),
        K.group('The same pay for other times', K.table(['', ...col.map(c => c[0])], [line(d.grossName || 'Before tax', g), ...cuts.map(c => line(c[0], c[1], '\u2212 ')), line('You take home', r.net)])),
        r.L ? K.group(r.Lname || 'How the income tax is worked out', r.steps ? K.table(null, r.steps.map(([a, b]) => [a, typeof b === 'number' ? M(b) : b]), { plain: 1 }) : null, r.L.length ? K.table(['Part of the taxable income', 'Rate', 'Tax'], r.L.map(([a, b, c, m, t]) => [b === Infinity ? 'Above ' + M(a, 0) : M(a, 0) + ' to ' + M(b, 0), K.fmt(c, 3) + ' %', M(t)])) : null, r.after ? K.table(null, r.after.map(([a, b]) => [a, typeof b === 'number' ? M(b) : b]), { plain: 1 }) : null) : null,
        r.note ? K.h('p.cx-n', r.note) : null,
        K.h('p.cx-n', yearText(d) + '. Sources: ', ...d.src.flatMap(([a, b], i) => [i ? ', ' : '', K.h('a', { href: b, target: '_blank', rel: 'noopener' }, a)]), '. An estimate, not advice.')
      ].filter(Boolean));
    });
    return [K.form(know, pay, hours, ...pick.els, fold, show), out, wide];
  }
});

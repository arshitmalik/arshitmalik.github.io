/* Adds days, weeks, months, years & working days to a day, or takes them away, & shows every step */
import { dn, ymd, wd, WD, MO, of, say, addM, workAdd, isoWeek, doy, today, mlen, iso, leap, words } from './_T_days.js';
import { card, cards, steps, list, dayNow, linkBtn, UI } from './_T_ui.js';
/* moves the day a. o = { sign, M, D, wk, off }: M months first, then D days, then wk working days (off = free days of the week).
   Gives the new day & the steps [{ k: 'm' | 'd' | 'w', day, cut }]. cut = the day number that the new month does not have */
export const move = (a, o) => {
  const s = o.sign < 0 ? -1 : 1, S = []; let c = a;
  if (o.M) { const n = addM(c, s * o.M); S.push({ k: 'm', n: o.M, day: n, cut: n[2] !== c[2] ? c[2] : 0 }); c = n; }
  if (o.D) { c = ymd(dn(c) + s * o.D); S.push({ k: 'd', n: o.D, day: c }); }
  if (o.wk) { const n = workAdd(dn(c), s * o.wk, o.off || [0, 6]); if (n != null) { c = ymd(n); S.push({ k: 'w', n: o.wk, day: c }); } }
  return { day: c, steps: S };
};
/* the same step 2, 3, 4 ... times. Months & days are always counted from the first day, so a 31st does not slip to the 28th for ever */
export const again = (a, o, n) => { const L = []; let c = a; for (let i = 2; i < n + 2; i++) { c = o.wk ? move(c, o).day : move(a, { sign: o.sign, M: o.M * i, D: o.D * i }).day; L.push(c); } return L; };
export const tests = [
  [() => move([2025, 1, 31], { M: 1 }).day, [2025, 2, 28]], [() => move([2024, 1, 31], { M: 1 }).day, [2024, 2, 29]], [() => move([2024, 2, 29], { M: 12 }).day, [2025, 2, 28]], [() => move([2024, 2, 29], { M: 13 }).day, [2025, 3, 29]],
  [() => move([2026, 12, 31], { D: 90 }).day, [2027, 3, 31]], [() => move([2026, 3, 31], { sign: -1, M: 1 }).day, [2026, 2, 28]], [() => move([2026, 12, 31], { wk: 10 }).day, [2027, 1, 14]], [() => move([2026, 12, 31], { sign: -1, wk: 10 }).day, [2026, 12, 17]],
  [() => again([2026, 1, 31], { M: 1, D: 0 }, 3), [[2026, 3, 31], [2026, 4, 30], [2026, 5, 31]]], [() => move([1899, 12, 31], { M: 2400, D: 1 }).day, [2100, 1, 1]], [() => move([2000, 2, 29], { sign: -1, M: 1200 }).day, [1900, 2, 28]], [() => move([2026, 1, 31], { M: 1 }).steps[0].cut, 31]
];
export default {
  slug: 'date-calculator', name: 'Date calculator', group: 'time', top: 8, icon: '<rect x="3.500" y="5" width="17" height="15" rx="3"/><path d="M3.500 9.500h17M8 3v4M16 3v4M12 12v5M9.500 14.500h5"/>',
  title: 'Date calculator: add or subtract days, weeks & months',
  desc: 'Add days, weeks, months, years or working days to a date, or take them away. See the new date, its day of the week & every step. Free, no account.',
  lead: 'Which day is it 90 days from now, or 6 months before a date?',
  words: 'date calculator add days subtract days from date 90 days from today date plus days months weeks years working days after due date kitne din baad',
  how: ['Choose the first day. The page starts with today.', 'Choose \u201cAdd\u201d or \u201cTake away\u201d & type days, weeks, months, years or working days.', 'Read the new day. Below it you see every step & the same step repeated.'],
  text: '<h2>Months are not equally long</h2><p>The page adds years & months first, then weeks & days, then working days. A month later means: the same day number in the next month. If that month is shorter, its last day is taken: <b>31 January + 1 month = 28 February</b>, or 29 February in a leap year. The page tells you when this happens.</p><p>Because of this, the order matters. In a year with 28 days in February, 30 January + 1 month + 1 day is 1 March. But 30 January + 1 day + 1 month is 28 February. The steps below the result show the way the page went.</p><h2>The same step again & again</h2><p>A payment on the 31st of every month falls on 28 February, then again on 31 March. The list of repeats counts every date from the first day, so the day number does not slip.</p>',
  faq: [['What is 31 January plus 1 month?', '28 February, or 29 February in a leap year, because February has no day 31. The page takes the last day of the shorter month & says so in the steps.'], ['How are working days counted?', 'The first day is not counted. Every next day counts if it is not a free day of the week. At first Saturday & Sunday are free. You can choose other free days. Public holidays are not known to the page: use the working days calculator for them.'], ['Is the first day counted?', 'No. 1 day after Monday is Tuesday. If your rule counts the first day as day 1, type one day less.'], ['Can I count backwards?', 'Yes. Choose \u201cTake away\u201d. The same rule holds: 31 March minus 1 month is 28 or 29 February.'], ['How far can it go?', 'Thousands of years in both directions. All years use today\u2019s calendar (the Gregorian one) with its leap years: every 4th year, but not 1900 or 2100, & again 2000 & 2400.']],
  near: ['days-between-dates', 'working-days-calculator', 'age-calculator', 'day-of-the-week', 'week-number'],
  css: UI + '.dc-q{display:flex;flex-wrap:wrap;gap:8px}.dc-4{display:grid;grid-template-columns:1fr 1fr;gap:13px}',
  example: K => K.sample(),
  go(K) {
    const h = K.h, t0 = today(), start = dayNow(K, 'First day', 's'), dir = K.pick('Direction', [[1, 'Add'], [-1, 'Take away']], { key: 'dir' }), N = (l, k, v, max) => K.num(l, { key: k, value: v, min: 0, max, whole: 1, group: false }), yy = N('Years', 'y', 0, 5000), mm = N('Months', 'm', 0, 60000), ww = N('Weeks', 'w', 0, 300000), dd = N('Days', 'd', 90, 2000000), wk = N('Working days', 'wk', 0, 200000),
      off = K.pick('Free days of the week', [['06', 'Saturday & Sunday'], ['0', 'Sunday'], ['56', 'Friday & Saturday'], ['5', 'Friday'], ['', 'None']], { key: 'off', list: 1 }), out = K.result({ title: 'The new day', link: false, more: [linkBtn(K, start)] }), wide = K.wide();
    const put = (y, m, w, d, k) => { yy.set(y); mm.set(m); ww.set(w); dd.set(d); wk.set(k); }, quick = h('div.k-f', h('span.k-l', 'Often asked'), h('div.dc-q', [['1 week', 0, 0, 1, 0], ['30 days', 0, 0, 0, 30], ['45 days', 0, 0, 0, 45], ['90 days', 0, 0, 0, 90], ['6 months', 0, 6, 0, 0], ['1 year', 1, 0, 0, 0]].map(q => K.button(q[0], () => put(q[1], q[2], q[3], q[4], 0), { small: 1 }))));
    K.sample = () => { start.set(t0[0] + '-01-31'); dir.set(1); put(0, 1, 0, 0, 10); };
    K.live(() => {
      const a = of(start), z = f => isFinite(f.v) ? f.v : 0, M = Math.round(z(yy) * 12 + z(mm)), D = Math.round(z(ww) * 7 + z(dd)), W = Math.round(z(wk)), s = +dir.v < 0 ? -1 : 1; off.hidden = !W;
      if (!a) { out.empty('Choose the first day.'); wide.replaceChildren(); return; }
      const o = { sign: s, M, D, wk: W, off: [...String(off.v)].map(Number) }, R = move(a, o), r = R.day, n = dn(r), far = n - dn(a), now = n - dn(t0), w = isoWeek(n), verb = s > 0 ? 'Add ' : 'Take away ';
      out.big(say(r, 'short')); out.sub(!M && !D && !W ? 'Type a number of days, weeks, months or years.' : far === 0 ? 'The same day as the first day.' : K.plural(Math.abs(far), 'day') + (far > 0 ? ' after ' : ' before ') + say(a, 'short'));
      out.rows([['Day of the week', WD[wd(n)], 'strong'], ['From today', now === 0 ? 'Today' : now > 0 ? 'in ' + K.plural(now, 'day') : K.plural(-now, 'day') + ' ago'], ['Week', 'ISO week ' + w[1] + ' of ' + w[0]], ['Day of the year', doy(r) + ' of ' + (leap(r[0]) ? 366 : 365)], ['Written as', iso(r)]]);
      out.words((s > 0 ? '' : 'Before ') + say(a) + (s > 0 ? ' + ' : ': take away ') + [M ? words([Math.floor(M / 12), M % 12], ['year', 'month']) : '', D ? K.plural(D, 'day') : '', W ? K.plural(W, 'working day') : ''].filter(Boolean).join(', ') + ' = ' + say(r));
      const T = [['Start: ', h('b', say(a)), '.']]; for (const x of R.steps) T.push(x.k === 'm' ? [verb, h('b', words([Math.floor(x.n / 12), x.n % 12], ['year', 'month'])), ': ' + say(x.day, 'mid') + '.', x.cut ? h('small', MO[x.day[1] - 1] + ' ' + x.day[0] + ' has only ' + mlen(x.day[0], x.day[1]) + ' days, so day ' + x.cut + ' becomes day ' + x.day[2] + '.') : null] : x.k === 'd' ? [verb, h('b', K.plural(x.n, 'day')), (x.n > 13 ? ' (' + words([Math.floor(x.n / 7), x.n % 7], ['week', 'day']) + ')' : '') + ': ' + say(x.day, 'mid') + '.'] : [verb, h('b', K.plural(x.n, 'working day')), ': ' + say(x.day, 'mid') + '.', h('small', o.off.length ? 'Free: ' + o.off.map(k => WD[k]).join(' & ') + '. The first day is not counted.' : 'Every day of the week is a working day.')]);
      const A = M || D || W ? again(a, o, 6) : [];
      wide.replaceChildren(cards(K, card(K, 'The way', steps(K, T)), A.length ? card(K, 'The same step again & again', list(K, A.map((x, i) => [(i + 2) + ' times', WD[wd(dn(x))], say(x, 'tiny')])), h('p', W ? 'Working days are counted on from the day before.' : 'Each line is counted from the first day, so a 31st stays a 31st where the month has one.')) : null));
    });
    return [K.form(start, dir, h('div.dc-4', dd, ww, mm, yy), wk, off, quick), out, wide];
  }
};

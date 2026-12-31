/* How many days lie between two days, in every way people ask for */
import { dn, ymd, wd, WD, span, of, say, work, words, addM, today, iso } from './_T_days.js';
import { month, legend, CAL } from './_T_cal.js';
import { card, cards, chips, dayNow, linkBtn, UI } from './_T_ui.js';
/* the time between the days a & b (numbers of days). last: the last day is counted too.
   Gives the days, whole weeks & the rest, working days (Monday to Friday) & how often each day of the week comes (W[0] = Sundays) */
export const between = (a, b, last) => { const lo = Math.min(a, b), hi = Math.max(a, b) - (last ? 0 : 1), n = hi - lo + 1, W = [0, 0, 0, 0, 0, 0, 0]; for (let k = 0; k < 7; k++) W[wd(lo + k)] = Math.floor(n / 7) + (k < n % 7 ? 1 : 0); const w = n > 0 ? work(lo, hi) : 0; return { n, weeks: Math.floor(n / 7), rest: n % 7, work: w, free: n - w, W }; };
export const tests = [
  [() => between(dn([2026, 12, 31]), dn([2027, 3, 31])).n, 90], [() => between(dn([2026, 1, 1]), dn([2026, 12, 31]), true).work, 261], [() => between(dn([2024, 2, 28]), dn([2024, 3, 1])).n, 2], [() => between(dn([2100, 2, 28]), dn([2100, 3, 1])).n, 1],
  [() => between(dn([1900, 1, 1]), dn([2100, 1, 1])).n, 73049], [() => between(dn([2026, 3, 29]), dn([2026, 3, 28])).n, 1], [() => between(dn([2026, 1, 1]), dn([2026, 12, 31]), true).W, [52, 52, 52, 52, 53, 52, 52]],
  [() => between(dn([1947, 8, 15]), dn([2026, 8, 15])).n, 28855], [() => between(dn([2026, 5, 4]), dn([2026, 5, 8])).work, 4], [() => between(dn([2026, 5, 4]), dn([2026, 5, 4])).n, 0]
];
export default {
  slug: 'days-between-dates', name: 'Days between dates', group: 'time', top: 9, icon: '<rect x="3.500" y="5" width="17" height="15" rx="3"/><path d="M3.500 9.500h17M8 3v4M16 3v4M8 14.500h8M8 14.500l2-2M8 14.500l2 2M16 14.500l-2-2M16 14.500l-2 2"/>',
  title: 'Days between two dates: days, weeks, months & work days',
  desc: 'Count the days between two dates. Also in weeks, months, working days, hours & minutes, with or without the last day. Free, without an account.',
  lead: 'How many days lie between two days? Also in weeks, months & working days.',
  words: 'days between dates how many days date difference duration count days until since weeks months din kitne din ginti date to date',
  how: ['Choose the first day & the second day.', 'Read the number of days. The same time stands below in weeks, months, working days & hours.', 'Switch on \u201cCount the last day too\u201d if both days belong to the time.'],
  text: '<h2>How the days are counted</h2><p>The page gives every day of the calendar a number & takes one number from the other. So from Monday to Friday of the same week is <b>4 days</b>: Tuesday, Wednesday, Thursday & Friday. If the first day counts too, for example for a leave from work, switch on \u201cCount the last day too\u201d. Then it is 5 days.</p><p>Months have 28 to 31 days. So the line \u201cIn months\u201d counts whole months of the calendar first & then the days that are left: from 15 January to 20 March is 2 months & 5 days.</p><h2>Rule of thumb</h2><p>100 days are a little more than 3 months. 1,000 days are about 2 years & 9 months. 10,000 days are about 27 years & 4 months.</p>',
  faq: [['Is the last day counted?', 'Not at first. The page counts like a subtraction: from the 1st to the 10th is 9 days. If both days belong to the time, switch on \u201cCount the last day too\u201d, & it shows 10.'], ['What if the second day lies before the first one?', 'Then the page counts backwards & says so. The number of days is the same in both directions.'], ['Does summer time change the number?', 'No. The page counts days of the calendar & not hours. The line \u201cIn hours\u201d takes 24 hours for every day. In a country with summer time one day of the year has 23 hours & one has 25.'], ['Which days are working days here?', 'Monday to Friday. Public holidays differ by country, state & employer, so they are not taken away here. The working days calculator lets you choose the free days & add your own holidays.'], ['Are my dates sent anywhere?', 'No. The page calculates in your browser & works without internet after it has loaded.']],
  near: ['working-days-calculator', 'date-calculator', 'age-calculator', 'countdown-timer', 'week-number'],
  css: UI + CAL + '.db-q{display:flex;flex-wrap:wrap;gap:8px}.db-n{color:var(--soft);font-size:15px;text-align:center;align-self:center;padding:6px 0}',
  example: K => K.sample(),
  go(K) {
    const h = K.h, t0 = today(), from = dayNow(K, 'First day', 'from'), to = K.date('Second day', { key: 'to', value: iso(ymd(dn(t0) + 90)) }), last = K.check('Count the last day too', { key: 'last', hint: 'From Monday to Friday is then 5 days & not 4' }), out = K.result({ title: 'Between these days', link: false, more: [linkBtn(K, from)] }), wide = K.wide();
    const jump = f => { const a = of(from) || t0; to.set(iso(f(a))); }, quick = h('div.k-f', h('span.k-l', 'Set the second day'), h('div.db-q', [['1 week later', a => ymd(dn(a) + 7)], ['30 days', a => ymd(dn(a) + 30)], ['100 days', a => ymd(dn(a) + 100)], ['1 year', a => addM(a, 12)], ['End of the year', a => [a[0], 12, 31]]].map(([t, f]) => K.button(t, () => jump(f), { small: 1 }))));
    K.sample = () => { from.set(t0[0] + '-01-01'); to.set(t0[0] + '-12-31'); last.set(1); };
    K.live(() => {
      const a = of(from), b = of(to); if (!a || !b) { out.empty(a ? 'Choose the second day.' : 'Choose the first day.'); wide.replaceChildren(); return; }
      const A = dn(a), B = dn(b), lo = Math.min(A, B), hi = Math.max(A, B), R = between(A, B, last.v), S = span(ymd(lo), ymd(hi + (last.v ? 1 : 0)));
      out.big(R.n, v => K.plural(Math.round(v), 'day')); out.sub(say(ymd(lo), 'short') + ' to ' + say(ymd(hi), 'short') + (last.v ? ', both days counted' : ', the last day is not counted') + (B < A ? '. The second day lies before the first one, so the page counts backwards.' : ''));
      out.rows([['In weeks', words([R.weeks, R.rest], ['week', 'day'])], ['In months', words(S)], ['Working days (Mon to Fri)', K.fmt(R.work, 0), 'strong'], ['Saturdays & Sundays', K.fmt(R.free, 0)], ['In hours', K.fmt(R.n * 24, 0)], ['In minutes', K.fmt(R.n * 1440, 0)], ['In seconds', K.fmt(R.n * 86400, 0)]]);
      out.words(K.plural(R.n, 'day') + ' from ' + say(ymd(lo)) + ' to ' + say(ymd(hi)) + (last.v ? ' (both days counted)' : '') + '.\n' + words([R.weeks, R.rest], ['week', 'day']) + ', or ' + words(S) + '.\nWorking days (Monday to Friday): ' + K.fmt(R.work, 0));
      const mark = n => n === lo || n === hi ? { c: 'on', t: n === lo ? 'first day' : 'last day' } : n > lo && n < hi ? { c: 'rg', t: 'between' } : wd(n) % 6 === 0 ? { c: 'off' } : null, x = ymd(lo), y = ymd(hi), gap = (y[0] - x[0]) * 12 + y[1] - x[1] - 1;
      wide.replaceChildren(cards(K, card(K, 'In the calendar', h('div.tc-m', month(K, x[0], x[1], { mark }), gap >= 0 ? [gap > 0 ? h('p.db-n', K.plural(gap, 'whole month') + (gap === 1 ? ' lies' : ' lie') + ' between these two') : null, month(K, y[0], y[1], { mark })] : null), legend(K, [['on', 'First & last day'], ['rg', 'Days between'], ['off', 'Saturday & Sunday']])),
        card(K, 'Days of the week in this time', R.n ? chips(K, [1, 2, 3, 4, 5, 6, 0].map(k => [h('b', K.fmt(R.W[k], 0)), ' \u00d7 ' + WD[k]])) : h('p', 'No day lies in this time.'), h('p', 'So you see how many Mondays or Sundays come in this time.'))));
    });
    return [K.form(from, to, quick, last), out, wide];
  }
};

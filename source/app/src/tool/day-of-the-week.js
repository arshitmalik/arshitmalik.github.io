/* The day of the week of any date, with the way to find it by hand */
import { dn, ymd, wd, WD, MO, of, say, doy, leap, mlen, isoWeek, julian, today, iso, ok } from './_T_days.js';
import { month, CAL } from './_T_cal.js';
import { card, cards, steps, chips, UI } from './_T_ui.js';
/* The way of the "odd days": the days that are left over after whole weeks. p whole years lie before the date:
   c4 blocks of 400 years (0 odd days each), c1 hundreds (5 each), yy single years with lp leap years. day: 0 = Sunday */
export const odd = a => { const p = a[0] - 1, c4 = Math.floor(p / 400), r = p - c4 * 400, c1 = Math.floor(r / 100), yy = r - c1 * 100, lp = Math.floor(yy / 4), cen = c1 * 5 % 7, yrs = (lp * 2 + yy - lp) % 7, days = doy(a), sum = cen + yrs + days % 7; return { p, c4, c1, yy, lp, cen, yrs, days, sum, day: sum % 7 }; };
/* the years near y in which the same date falls on the same day of the week */
export const same = (a, from, to) => { const w = wd(dn(a)), L = []; for (let y = from; y <= to; y++) { const b = [y, a[1], a[2]]; if (y !== a[0] && ok(b) && wd(dn(b)) === w) L.push(y); } return L; };
export const tests = [
  [() => WD[wd(dn([2026, 8, 15]))], 'Saturday'], [() => WD[wd(dn([1947, 8, 15]))], 'Friday'], [() => WD[wd(dn([1900, 1, 1]))], 'Monday'], [() => WD[wd(dn([2100, 3, 1]))], 'Monday'], [() => WD[wd(dn([2000, 2, 29]))], 'Tuesday'], [() => WD[wd(dn([1752, 9, 14]))], 'Thursday'],
  [() => odd([2026, 8, 15]).day, 6], [() => { const o = odd([2026, 8, 15]); return [o.c4, o.c1, o.yy, o.lp, o.cen, o.yrs, o.days]; }, [5, 0, 25, 6, 0, 3, 227]], [() => odd([1947, 8, 15]).sum, 5], [() => same([2026, 8, 15], 2027, 2060), [2037, 2043, 2048, 2054]], [() => same([2024, 2, 29], 2000, 2100), [2052, 2080]], [() => julian(dn([1752, 9, 14])), [1752, 9, 3]]
];
export default {
  slug: 'day-of-the-week', name: 'Day of the week', group: 'time', top: 7, icon: '<rect x="3.500" y="5" width="17" height="15" rx="3"/><path d="M3.500 9.500h17M8 3v4M16 3v4"/><circle cx="12" cy="14.500" r="2.200"/>',
  title: 'Day of the week for any date: which day was it?',
  desc: 'Find the day of the week of any date, past or future: a birthday, a wedding, a day in history. With the way to work it out by hand. Free, no account.',
  lead: 'On which day of the week does a date fall? For any year from 100 to 9999.',
  words: 'day of the week what day was it which day born weekday finder date to day kaun sa din calendar odd days zeller',
  how: ['Choose a date, or tap a day in the calendar.', 'Read the day of the week, the day of the year & the week number.', 'Open \u201cThe way by hand\u201d to learn how to find the day without a calendar.'],
  text: '<h2>The way by hand: odd days</h2><p>7 days later the same day of the week comes again. So only the days that are <b>left over after whole weeks</b> matter. Books for tests call them odd days. A year of 365 days is 52 weeks & 1 day: 1 odd day. A leap year has 2. 100 years leave 5 odd days, & 400 years leave none, because 400 years have exactly 20,871 weeks.</p><p>Add the odd days of the whole years before the date & the days of its own year up to the date. Divide by 7. The rest gives the day: 0 is Sunday, 1 is Monday, up to 6 for Saturday. The page shows this sum with your own date.</p><h2>The same day again</h2><p>A date falls on the same day of the week again after 5, 6 or 11 years in most cases, & always after 28 years as long as no year such as 1900 or 2100 lies between. So a birthday falls on the day of the week of the birth several times in a life.</p>',
  faq: [['On which day of the week was I born?', 'Choose your date of birth. The large word is the day. Below it the page lists other years in which your birthday falls on the same day of the week.'], ['Does it work for dates before 1900 or after 2100?', 'Yes, for all years from 100 to 9999. The years 1900 & 2100 are no leap years, 2000 & 2400 are. The page counts this in.'], ['Why does an old paper show another day for the same date?', 'Before 1582 Europe used the older Julian calendar, & many countries changed much later: Britain & its colonies in 1752, Russia in 1918, Greece in 1923. For years before 1924 the page also shows how the same day was written in the old calendar.'], ['How do I work it out in a test without a calendar?', 'Use the odd days: count the days that are left over after whole weeks. The page shows the whole sum with the numbers of your date, step by step.'], ['Is my date sent anywhere?', 'No. The page calculates in your browser on your device.']],
  near: ['age-calculator', 'week-number', 'date-calculator', 'calendar-maker', 'days-between-dates'],
  css: UI + CAL + '.dw-n{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.dw-c{display:grid;gap:12px;padding:14px;border-radius:20px;background:var(--card);box-shadow:inset 0 0 0 1.5px var(--line)}',
  example: K => K.sample(),
  go(K) {
    const h = K.h, t0 = today(), day = K.date('Date', { key: 'd', value: iso(t0) }), first = K.pick('The week begins on', [[1, 'Monday'], [0, 'Sunday'], [6, 'Saturday']], { key: 'first' }), out = K.result({ title: 'This date is a' }), wide = K.wide(), cal = h('div.dw-c');
    const go1 = n => day.set(iso(ymd(n))), nav = h('div.dw-n', K.button('Today', () => day.set(iso(today())), { small: 1 }), K.button('A day back', () => { const a = of(day); if (a) go1(dn(a) - 1); }, { small: 1, icon: 'left' }), K.button('A day on', () => { const a = of(day); if (a) go1(dn(a) + 1); }, { small: 1, icon: 'right' }));
    K.sample = () => day.set('1947-08-15');
    K.live(() => {
      const a = of(day); if (!a) { out.empty('Choose a date.'); wide.replaceChildren(); cal.replaceChildren(); return; }
      const n = dn(a), w = wd(n), d = doy(a), all = leap(a[0]) ? 366 : 365, iw = isoWeek(n), far = n - dn(today()), o = odd(a), S = same(a, a[0] - 45, a[0] + 60), near = S.filter(y => y < a[0]).slice(-4).concat(S.filter(y => y > a[0]).slice(0, 6)), j = julian(n), nth = Math.ceil(a[2] / 7), lastOne = a[2] + 7 > mlen(a[0], a[1]);
      out.big(WD[w]); out.sub(say(a, 'mid') + (far === 0 ? ' is today.' : far > 0 ? ' comes in ' + K.plural(far, 'day') + '.' : ' was ' + K.plural(-far, 'day') + ' ago.'));
      out.rows([['In ' + MO[a[1] - 1], 'the ' + ['1st', '2nd', '3rd', '4th', '5th'][nth - 1] + (lastOne ? ' & last ' : ' ') + WD[w]], ['Day of the year', d + ' of ' + all], ['Days left in the year', String(all - d)], ['Week', 'ISO week ' + iw[1] + ' of ' + iw[0]], ['Year', leap(a[0]) ? 'Leap year, 366 days' : 'No leap year, 365 days'], a[0] < 1924 ? ['In the old (Julian) calendar', j[2] + ' ' + MO[j[1] - 1] + ' ' + j[0]] : null]);
      out.words(say(a) + '.\nDay ' + d + ' of ' + all + ', ISO week ' + iw[1] + ' of ' + iw[0] + '.');
      const r7 = v => v + ' \u00f7 7 leaves ' + v % 7, way = a[0] < 1 ? null : steps(K, [['Before ' + a[0] + ' lie ', h('b', K.plural(o.p, 'whole year')), ': ' + o.c4 + ' \u00d7 400 years, ' + o.c1 + ' \u00d7 100 years & ' + K.plural(o.yy, 'year') + '.'],
        ['400 years leave no odd day. 100 years leave 5: ' + o.c1 + ' \u00d7 5 = ' + o.c1 * 5 + ', & ' + r7(o.c1 * 5) + '. So the hundreds give ', h('b', K.plural(o.cen, 'odd day')), '.'],
        ['The ' + K.plural(o.yy, 'year') + ' hold ' + K.plural(o.lp, 'leap year') + ' & ' + K.plural(o.yy - o.lp, 'other year') + ': ' + o.lp + ' \u00d7 2 + ' + (o.yy - o.lp) + ' \u00d7 1 = ' + (o.lp * 2 + o.yy - o.lp) + ', & ' + r7(o.lp * 2 + o.yy - o.lp) + '. So they give ', h('b', K.plural(o.yrs, 'odd day')), '.'],
        [a[2] + ' ' + MO[a[1] - 1] + ' is day ' + o.days + ' of ' + a[0] + ', & ' + r7(o.days) + ': ', h('b', K.plural(o.days % 7, 'odd day')), '.'],
        ['Sum: ' + o.cen + ' + ' + o.yrs + ' + ' + o.days % 7 + ' = ' + o.sum + ', & ' + r7(o.sum) + '. ', h('b', o.day + ' means ' + WD[o.day]), '.', h('small', '0 Sunday, 1 Monday, 2 Tuesday, 3 Wednesday, 4 Thursday, 5 Friday, 6 Saturday')]]);
      cal.replaceChildren(month(K, a[0], a[1], { first: +first.v, on: go1, mark: x => x === n ? { c: 'on', t: 'the chosen day' } : x === dn(today()) ? { c: 'now', t: 'today' } : wd(x) % 6 === 0 ? { c: 'off' } : null }), nav);
      wide.replaceChildren(cards(K, card(K, 'The same date on a ' + WD[w], near.length ? chips(K, near.map(y => [h('b', String(y))])) : h('p', 'No other year near this one.'), h('p', a[1] === 2 && a[2] === 29 ? 'Only leap years have this date.' : 'In these years ' + a[2] + ' ' + MO[a[1] - 1] + ' also falls on a ' + WD[w] + '.')),
        way ? h('div.all', K.more('The way by hand, with this date', h('p.k-note', 'An odd day is a day that is left over after whole weeks.'), way)) : null));
    });
    return [K.form(day, cal, first), out, wide];
  }
};

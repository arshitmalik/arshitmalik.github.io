/* How old somebody is, to the day, & the days of a life that are worth a note */
import { dn, ymd, wd, WD, MO, span, of, read, say, nextB, bday, addM, words } from './_T_days.js';
import { card, cards, steps, chips, list, UI } from './_T_ui.js';
/* [years, months, days] from the birth b to the day t. fwd: a birthday on 29 February counts on 1 March in other years (if not: on 28 February) */
export const age = (b, t, fwd) => span(b, t, fwd).slice(0, 3);
const SEC = [[1e8, '100 million'], [2.5e8, '250 million'], [5e8, '500 million'], [1e9, '1 billion'], [1.5e9, '1.5 billion'], [2e9, '2 billion'], [2.5e9, '2.5 billion'], [3e9, '3 billion']];
/* round numbers of a life that come on or after the day t: [[words, day number], ...], the nearest first */
export const rounds = (b, t, fwd) => {
  const B = dn(b), T = dn(t), d = T - B, R = [], up = (x, k) => Math.max(k, Math.ceil(x / k) * k), S = span(b, t, fwd), kd = up(d, 1000), kw = up(d / 7, 500), km = up(S[3] + (dn(addM(b, S[3], fwd)) < T ? 1 : 0), 100), s = SEC.find(x => Math.floor(x[0] / 86400) >= d);
  R.push([kd.toLocaleString('en') + ' days old', B + kd], [kw.toLocaleString('en') + ' weeks old', B + kw * 7], [km.toLocaleString('en') + ' months old', dn(addM(b, km, fwd))]); if (s) R.push([s[1] + ' seconds old', B + Math.floor(s[0] / 86400)]);
  for (const y of [18, 21, 60, 100, up(S[0], 10), up(S[0], 10) + 10]) { const n = dn(bday(b, b[0] + y, fwd)); if (n >= T && !R.some(r => r[1] === n && /^Turns/.test(r[0]))) R.push(['Turns ' + y, n]); }
  for (let y = Math.max(t[0], b[0] + 1); y < t[0] + 30; y++) { const n = dn(bday(b, y, fwd)); if (n >= T && wd(n) === wd(B)) { R.push(['Birthday on a ' + WD[wd(B)] + ' again', n]); break; } }
  return R.filter(r => r[1] >= T).sort((x, y) => x[1] - y[1]);
};
/* the day on which the older of two people is exactly twice as old as the younger one */
export const twice = (a, b) => { const x = Math.min(dn(a), dn(b)), y = Math.max(dn(a), dn(b)); return y + (y - x); };
export const tests = [
  [() => age([2000, 8, 15], [2026, 12, 31]), [26, 4, 16]], [() => age([2000, 2, 29], [2001, 2, 28]), [1, 0, 0]], [() => age([2000, 2, 29], [2001, 2, 28], true), [0, 11, 30]], [() => age([2000, 2, 29], [2001, 3, 1], true), [1, 0, 0]],
  [() => age([2025, 1, 31], [2025, 2, 28]), [0, 1, 0]], [() => age([1899, 12, 31], [2101, 1, 1]), [201, 0, 1]], [() => age([1947, 8, 15], [2026, 12, 31]), [79, 4, 16]], [() => dn([2026, 12, 31]) - dn([1947, 8, 15]), 28993],
  [() => ymd(twice([1996, 2, 29], [2001, 8, 15])), [2007, 1, 30]], [() => rounds([2000, 1, 1], [2026, 12, 31]).map(r => r[0] + ' ' + ymd(r[1]).join('-')).slice(0, 6), ['10,000 days old 2027-5-19', 'Birthday on a Saturday again 2028-1-1', '1,500 weeks old 2028-9-30', 'Turns 30 2030-1-1', '1 billion seconds old 2031-9-9', '400 months old 2033-5-1']]
];
export default {
  slug: 'age-calculator', name: 'Age calculator', group: 'time', top: 9, icon: '<path d="M4.500 20h15M6 20v-6.500h12V20M6 16.500c2 1.500 4 1.500 6 0s4-1.500 6 0M9 13.500v-3M12 13.500v-3M15 13.500v-3M9 7.500v.010M12 7.500v.010M15 7.500v.010"/>',
  title: 'Age calculator: years, months & days to the day',
  desc: 'Your exact age in years, months & days. With the next birthday, the day of the week of your birth & the age gap of two people. Free, no account.',
  lead: 'How old is somebody today, or on any other day?',
  words: 'age birthday umar how old date of birth dob age in days months weeks next birthday age difference janam din exact age chronological',
  how: ['Choose the date of birth.', 'Read the age in years, months & days. The next birthday & all other numbers change with it.', 'Change the second day to see the age on another day, or add a second person to compare.'],
  text: '<h2>How the age is counted</h2><p>The page counts <b>whole years</b> first, then <b>whole months</b>, then the <b>days</b> that are left. It works with days of the calendar & not with hours, so a change of the clocks in summer cannot move the result.</p><p>A month is complete on the same day number of the next month. If that month is too short, it is complete on its last day: from 31 January to 28 February is 1 month. The day of birth itself is not counted, so a baby who was born yesterday is 1 day old.</p><h2>The days to remember</h2><p>Below the age you find round numbers of a life: 10,000 days, 1,000 weeks, 1 billion seconds. A person reaches 10,000 days at the age of 27 years & about 4 months, & 1 billion seconds at the age of 31 years & about 8 months.</p>',
  faq: [['How does the page count months of different length?', 'It adds whole months to the date of birth as long as the result is not later than the second day. If a month has no such day number, its last day counts. Then it counts the days that are left.'], ['I was born on 29 February. When is my birthday?', 'In a leap year on 29 February. In all other years this page counts 28 February. Some countries count 1 March in their laws, so you can choose it: the choice appears when the date of birth is 29 February.'], ['Why does another calculator show one day more or less?', 'Some pages count the day of birth as day 1. Some count every month as 30 days. Some move a missing day to the next month. This page says which rule it uses & shows the way below the result.'], ['Does it work for dates of long ago?', 'Yes, for all years from 100 to 9999. It uses today\u2019s calendar (the Gregorian one) for all of them. Countries changed to this calendar between 1582 & 1923, so a very old paper may show a date of the older calendar.'], ['Is my date of birth sent anywhere?', 'No. The page calculates in your browser. The date stays on your device, & the page works without internet after it has loaded.']],
  near: ['days-between-dates', 'date-calculator', 'day-of-the-week', 'countdown-timer'],
  css: UI + '.ag-b{display:flex;flex-wrap:wrap;gap:8px}',
  example: K => K.sample(),
  go(K) {
    const h = K.h, born = K.date('Date of birth', { key: 'b', value: new Date(2000, 0, 1) }), on = K.date('Age on this day', { today: 1, hint: 'Today, or any other day' }), lp = K.pick('Birthday in years without 29 February', [[0, '28 February'], [1, '1 March']], { key: 'lp' }), two = K.date('Date of birth of a second person', { key: 'b2', hint: 'If you want to compare two people' }), out = K.result({ title: 'Age' }), wide = K.wide(); let joy = '';
    if (read(K.link.on)) on.set(K.link.on);
    K.sample = () => { born.set('1996-02-29'); two.set('2001-08-15'); };
    K.live(() => {
      const b = of(born), t = of(on), c = of(two), fwd = +lp.v === 1, T = t && dn(t), B = b && dn(b); lp.hidden = !(b && b[1] === 2 && b[2] === 29);
      if (!b || !t) { out.empty(b ? 'Choose the day for which you want to know the age.' : 'Choose the date of birth.'); wide.replaceChildren(); return; }
      if (B > T) { out.big('Not born yet').sub('The date of birth lies ' + words(span(t, b)) + ' after this day. That is ' + K.plural(B - T, 'day') + '.').rows([]).body(); wide.replaceChildren(); return; }
      const S = span(b, t, fwd), [Y, M, D] = S, days = T - B, nb = nextB(b, t, fwd), till = dn(nb) - T, party = till === 0 && days > 0, a1 = addM(b, Y * 12, fwd), a2 = addM(b, S[3], fwd), all = words(S);
      if (Y) out.big(Y, n => K.plural(Math.round(n), 'year')); else out.big(M ? K.plural(M, 'month') : K.plural(D, 'day'));
      out.sub((Y ? (M || D ? words([M, D], ['month', 'day']) : 'to the day') : M ? (D ? '& ' + K.plural(D, 'day') : 'to the day') : days ? 'since the birth' : 'Born on this day') + (party ? '. Happy birthday!' : ''));
      out.rows([['Next birthday', party ? 'On this day' : say(nb, 'short')], !party && ['Turns ' + (nb[0] - b[0]) + ' in', K.plural(till, 'day')], ['Born on a', WD[wd(B)]], ['In months', words([S[3], D], ['month', 'day'])], ['In weeks', words([Math.floor(days / 7), days % 7], ['week', 'day'])], ['In days', K.plural(days, 'day'), 'strong'], ['In hours', 'about ' + K.fmt(days * 24, 0)]]);
      out.words('Age on ' + say(t, 'mid') + ': ' + all + '.\nBorn on ' + say(b) + '.\nNext birthday: ' + say(nb) + (party ? '' : ', in ' + K.plural(till, 'day')) + '.');
      if (party && joy !== B + '.' + T) { joy = B + '.' + T; setTimeout(() => K.cheer(out), 300); }
      const why = a => { if (a[2] === b[2]) return ''; const m = fwd ? addM(a, -1) : a; return ' ' + MO[m[1] - 1] + ' ' + m[0] + ' has no day ' + b[2] + ', so the count goes on from ' + (fwd ? 'the first day of the next month.' : 'its last day.'); };
      const R = rounds(b, t, fwd).slice(0, 7), Bd = []; for (let y = nb[0]; Bd.length < 6; y++) { const x = bday(b, y, fwd); Bd.push([h('b', String(y)), ' ' + WD[wd(dn(x))]]); }
      let pair = null; if (c) { const C = dn(c), d = Math.abs(C - B), tw = twice(b, c), st = span(c, t, fwd), older = C > B ? 'The first person' : 'The second person';
        pair = card(K, 'Two people', d === 0 ? h('p', 'Both were born on the same day.') : [h('p', h('b', older + ' is ' + words(span(C > B ? b : c, C > B ? c : b)) + ' older.'), ' That is ' + K.plural(d, 'day') + '.'), C <= T ? h('p', 'The second person is ' + words(st) + ' old on ' + say(t, 'mid') + '.') : h('p', 'The second person is not born yet on ' + say(t, 'mid') + '.'), h('p', 'On ' + say(ymd(tw), 'mid') + ' the older one ' + (tw < T ? 'was' : tw === T ? 'is' : 'will be') + ' exactly twice as old as the younger one.')]); }
      wide.replaceChildren(cards(K, card(K, 'The way', steps(K, [['Start at the date of birth: ', h('b', say(b, 'mid')), '.'], ['Count whole years: ', h('b', K.plural(Y, 'year')), ' lead to ' + say(a1, 'mid') + '.' + why(a1)], ['Count whole months: ', h('b', K.plural(M, 'month')), ' lead to ' + say(a2, 'mid') + '.' + (M ? why(a2) : '')], ['Count the days that are left: ', h('b', K.plural(D, 'day')), ' lead to ' + say(t, 'mid') + '.']])),
        card(K, 'Days to remember', list(K, R.map(([w, n]) => [w, say(ymd(n), 'short'), n === T ? 'this day' : 'in ' + K.plural(n - T, 'day')])), h('p', 'Seconds are counted from midnight at the start of the day of birth.')),
        card(K, 'The next birthdays', chips(K, Bd)), pair));
    });
    return [K.form(born, on, lp, two), out, wide];
  }
};

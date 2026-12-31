/* Seconds, minutes, hours, days, weeks, months & years at once, & the same time split into mixed units */
import { TIMEU, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* seconds as mixed units: [[amount, name], ...] from years down to seconds; parts that are 0 are left out. A year has 365 days here */
export const mixed = s => { s = Math.round(Math.abs(s)); const U = [[31536000, 'year'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']], R = []; for (const [k, n] of U) { const v = Math.floor(s / k); if (v) R.push([v, n]); s -= v * k; } return R; };
const t = (a, b, x) => say(unit(TIMEU, a), unit(TIMEU, b), num(x), 8, 'en').t;
export const tests = [[() => t('d', 's', 1), '86,400'], [() => t('wk', 'h', 1), '168'], [() => t('yr', 'd', 1), '365.2425'], [() => t('mo', 'd', 1), '30.436875'], [() => t('h', 'min', 2.5), '150'], [() => t('s', 'd', 1000000), '11.574074'], [() => t('yr', 's', 1), '31,556,952'], [() => t('ms', 's', 1500), '1.5'], [() => mixed(1000000), [[11, 'day'], [13, 'hour'], [46, 'minute'], [40, 'second']]], [() => mixed(31536000 + 61), [[1, 'year'], [1, 'minute'], [1, 'second']]], [() => mixed(0), []]];
export default {
  slug: 'time-unit-converter', name: 'Time unit converter', group: 'units', top: 5, icon: '<path d="M7 3.500h10M7 20.500h10M8 3.500c0 5 8 5 8 8.500s-8 3.500-8 8.500M16 3.500c0 5-8 5-8 8.500s8 3.500 8 8.500"/>',
  title: 'Time converter: seconds, minutes, hours, days & years',
  desc: 'Convert minutes to hours, hours to days, days to seconds, weeks, months & years: 13 units at once. Also split into days, hours, minutes & seconds.',
  lead: 'Seconds, minutes, hours, days, weeks, months & years at once.',
  words: 'time converter minutes to hours hours to minutes seconds to minutes days to hours hours to days weeks months years milliseconds samay',
  how: ['Type a length of time & choose its unit.', 'Choose the unit you want & read the answer.', 'One line shows the same time split up, for example 1 day, 3 hours & 20 minutes.'],
  text: '<h2>Exact & not exact</h2><p>A minute has 60 seconds, an hour 60 minutes, a day 24 hours & a week 7 days. These are fixed. <b>Months & years are not</b>: a month has 28 to 31 days & a year 365 or 366. So the page uses mean values of today\u2019s calendar: a year of 365.2425 days & a month of one 12th of it, 30.436875 days. For real dates use the date calculator, which counts the true days.</p><h2>Rules of thumb</h2><p>A day has 86,400 seconds. A million seconds are about 11.6 days. A billion seconds are about 31.7 years. A working year of 40 hours a week has about 2,080 hours.</p>',
  faq: [['How many seconds has a day?', '86,400: 24 hours \u00d7 60 minutes \u00d7 60 seconds.'], ['How do I change minutes into hours?', 'Divide by 60. 150 minutes are 2.5 hours, that is 2 hours & 30 minutes. Note that 2.5 hours are not 2 hours & 50 minutes.'], ['How many days has a month on this page?', '30.436875 days: the mean of today\u2019s calendar. For a real month use the date calculator.'], ['How many hours has a year?', '8,760 in a year of 365 days & 8,784 in a leap year. The mean year of the page has 8,765.82 hours.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['time-calculator', 'date-calculator', 'unit-converter', 'hours-calculator', 'unix-timestamp-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const B = bench(K, { units: TIMEU, a: 'min', b: 'h', x: 150, table: [1, 5, 10, 15, 30, 45, 60, 90, 120, 180, 1000], rows: c => { const s = val(c.base), M = mixed(s), two = n => String(n).padStart(2, '0'), a = Math.round(Math.abs(s)); return [Math.abs(s) >= 1 && Math.abs(s) < 1e12 ? ['Split up', (s < 0 ? 'minus ' : '') + M.map(x => K.fmt(x[0], 0) + ' ' + x[1] + (x[0] === 1 ? '' : 's')).join(', ')] : null, a < 360000 * 100 ? ['As a clock', Math.floor(a / 3600) + ':' + two(Math.floor(a % 3600 / 60)) + ':' + two(a % 60) + ' (h:mm:ss)'] : null, s > 0 ? ['As working days of 8 hours', K.fmt(s / 28800, 2)] : null]; },
      more: c => (c.a[0] === 'mo' || c.b[0] === 'mo' || c.a[0] === 'yr' || c.b[0] === 'yr' || c.a[0] === 'dec' || c.b[0] === 'dec' || c.a[0] === 'cen' || c.b[0] === 'cen') ? K.note('Months & years are mean values here: a year of 365.2425 days & a month of 30.436875 days. Real months have 28 to 31 days.') : null });
    K.sample = () => { B.x.set(1000000); B.from.set('s'); B.to.set('d'); }; return [B.form, B.out, B.wide];
  }
};

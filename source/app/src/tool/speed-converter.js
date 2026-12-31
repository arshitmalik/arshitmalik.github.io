/* Speeds in all common units at once, with the pace of runners & the time for a way */
import { SPEED, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* the time for a way of km kilometres at ms metres a second, as text h:mm:ss. '' when the speed is 0 */
export const trip = (ms, km) => { if (!(ms > 0) || !(km >= 0)) return ''; const s = Math.round(km * 1000 / ms), p = n => String(n).padStart(2, '0'); return Math.floor(s / 3600) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60); };
const t = (a, b, x) => { const r = say(unit(SPEED, a), unit(SPEED, b), num(x), 8, 'en'); return r && r.t; };
export const tests = [[() => t('kmh', 'mph', 100), '62.137119'], [() => t('mph', 'kmh', 60), '96.56064'], [() => t('kmh', 'ms', 36), '10'], [() => t('kn', 'kmh', 1), '1.852'], [() => t('kmh', 'pkm', 12), '5'], [() => t('pkm', 'kmh', 5), '12'], [() => t('pmi', 'pkm', 8), '4.9709695'], [() => t('kmh', 'pkm', 0), null], [() => trip(10 / 3.6, 42.195), '4:13:10'], [() => trip(0, 5), ''], [() => trip(100 / 3.6, 250), '2:30:00']];
export default {
  slug: 'speed-converter', name: 'Speed converter', group: 'units', top: 6, icon: '<path d="M4.500 17a8 8 0 1 1 15 0M12 13l4-4.500M12 13h.010"/>',
  title: 'Speed converter: km/h, mph, m/s, knots & pace',
  desc: 'Convert km/h to mph, m/s to km/h, knots & the pace of runners in minutes for a kilometre or a mile. With the time for your own distance. Free.',
  lead: 'km/h, mph, m/s, knots & the pace of runners at once. Add a distance to get the time.',
  words: 'speed converter kmh to mph mph to kmh m/s to km/h knots pace calculator min per km running pace speed distance time gati raftaar',
  how: ['Type a speed & choose its unit.', 'Choose the unit you want & read the answer.', 'Type a distance to see how long the way takes at this speed.'],
  text: '<h2>The factors</h2><p>1 mile is exactly 1.609344 km, so <b>1 mph = 1.609344 km/h</b>. 1 m/s is 3.6 km/h, because an hour has 3,600 seconds & a kilometre 1,000 metres. A knot is one nautical mile (1,852 m) in an hour: 1.852 km/h.</p><h2>Pace</h2><p>Runners turn the speed upside down: not kilometres in an hour, but minutes for one kilometre. 12 km/h is a pace of 5 minutes for a kilometre. A faster runner has a smaller number.</p><h2>Rules of thumb</h2><p>To go from km/h to mph, multiply by 0.6: 100 km/h are about 62 mph. To go from m/s to km/h, multiply by 3.6. Mach 1, the speed of sound, is about 1,225 km/h in air of 15 \u00b0C at sea level. It changes with the temperature, so this value is only about right.</p>',
  faq: [['How many km/h are 60 mph?', '96.56064 km/h, exact. Multiply the miles by 1.609344.'], ['How do I change m/s into km/h?', 'Multiply by 3.6. 10 m/s are 36 km/h.'], ['What pace is 10 km/h?', '6 minutes for a kilometre, or 9 minutes & 39 seconds for a mile.'], ['How fast is a knot?', '1.852 km/h or about 1.15 mph. Ships, planes & weather reports for wind use it.'], ['Why is Mach marked as \u201cabout\u201d?', 'The speed of sound depends on the temperature of the air. The page takes 340.29 m/s, the value for 15 \u00b0C at sea level.']],
  near: ['unit-converter', 'length-converter', 'fuel-economy-converter', 'time-calculator', 'stopwatch'],
  css: UC, example: K => K.sample(),
  go(K) {
    const dist = K.num('Distance for the time', { key: 'km', value: 42.195, min: 0, units: [['km', 1], ['miles', 1.609344], ['m', 0.001]], hint: 'For example a marathon: 42.195 km' });
    const B = bench(K, { units: SPEED, a: 'kmh', b: 'mph', x: 100, fields: [dist], table: [5, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200], rows: c => { const v = val(c.base), pk = v > 0 ? 1000 / v : 0, pm = v > 0 ? 1609.344 / v : 0, f = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), T = trip(v, dist.base); return [v > 0 && pk < 36000 ? ['Pace', f(pk) + ' min for 1 km, ' + f(pm) + ' min for 1 mile'] : null, T ? ['Time for ' + K.fmt(dist.base, 3) + ' km', T + ' (h:mm:ss)', 'strong'] : null, v > 0 ? ['In one hour', K.fmt(v * 3.6, 2) + ' km or ' + K.fmt(v * 3600 / 1609.344, 2) + ' miles'] : null]; } });
    K.sample = () => { B.x.set(5.5); B.from.set('pkm'); B.to.set('kmh'); dist.set(21.0975); }; return [B.form, B.out, B.wide];
  }
};

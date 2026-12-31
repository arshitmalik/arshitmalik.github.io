/* Lengths in all common units at once, with feet & inches & a thing to picture the size */
import { LEN, val } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* metres as [feet, inches], the inches rounded to 2 places */
export const ftin = m => { const s = m < 0 ? -1 : 1, t = Math.round(Math.abs(m) / 0.0254 * 100) / 100; let f = Math.floor(t / 12), i = Math.round((t - f * 12) * 100) / 100; if (i >= 12) { f++; i = 0; } return [s * f, i]; };
const THINGS = [[0.0001, 'the thickness of a sheet of paper (about 0.1 mm)'], [0.0856, 'the long side of a bank card (85.6 mm)'], [0.297, 'the long side of an A4 sheet (29.7 cm)'], [2, 'a room door (about 2 m high)'], [105, 'a football pitch (about 105 m long)'], [8849, 'Mount Everest (8,849 m high)'], [42195, 'a marathon run (42.195 km)'], [40075000, 'a trip around the equator (40,075 km)'], [384400000, 'the way to the Moon (about 384,400 km)']];
/* the thing whose size is nearest: [how many times, words] */
export const picture = m => { if (!(m > 0)) return null; let b = THINGS[0]; for (const t of THINGS) if (Math.abs(Math.log(m / t[0])) < Math.abs(Math.log(m / b[0]))) b = t; return [m / b[0], b[1]]; };
export const tests = [[() => ftin(1.7), [5, 6.93]], [() => ftin(1.8288), [6, 0]], [() => ftin(0.3047), [1, 0]], [() => ftin(1.524), [5, 0]], [() => picture(4)[1], 'a room door (about 2 m high)'], [() => picture(84390)[0], 2], [() => picture(0), null]];
export default {
  slug: 'length-converter', name: 'Length converter', group: 'units', top: 7, icon: '<path d="M3.500 15.500 15.500 3.500l5 5L8.500 20.500zM7 12l2 2M10 9l2 2M13 6l2 2"/>',
  title: 'Length converter: cm, inches, feet, metres, km & miles',
  desc: 'Convert cm to inches, feet to metres, km to miles & 18 units of length at once. Exact factors, with feet & inches. Free, without an account.',
  lead: 'Type a length once & see it in every unit, from millimetres to miles.',
  words: 'length converter cm to inch inch to cm feet to meter meter to feet km to miles mm to inch yard gaj distance convert lambai',
  how: ['Type a length & choose its unit.', 'Choose the unit you want. The answer shows at once, with a note if it is exact or rounded.', 'Look at the list below: it shows the same length in all units. Tap one to make it the answer.'],
  text: '<h2>Where the factors come from</h2><p>Since 1959 the inch is fixed by law at <b>exactly 25.4 mm</b>. All other units of this family follow from it: 1 foot is 12 inches (30.48 cm), 1 yard is 3 feet (0.9144 m) & 1 mile is 1,760 yards (1,609.344 m). The nautical mile of ships & planes is exactly 1,852 m. So every result between these units is exact, & the page says so.</p><h2>Rules of thumb</h2><p>1 inch is about 2.5 cm. 1 foot is about 30 cm. 1 metre is a little more than 1 yard. 5 miles are about 8 km, so 100 km/h are about 62 mph.</p>',
  faq: [['How many cm are 1 inch?', 'Exactly 2.54 cm. To go from inches to cm multiply by 2.54. To go from cm to inches divide by 2.54.'], ['How do I change feet & inches to cm?', 'Multiply the feet by 30.48 & the inches by 2.54, then add both. 5 ft 7 in is 152.4 + 17.78 = 170.18 cm. For the height of a person there is an own page: the height converter.'], ['Is a gaj the same as a yard?', 'Yes. As a length, 1 gaj is 1 yard: 3 feet or 0.9144 m. In sales of land, gaj often means a square yard, which is a unit of area.'], ['What does \u201cexact\u201d mean beside the result?', 'The two units are tied by a fixed definition & the decimal number ends, so no digit is lost. \u201cRounded\u201d means that the true number goes on & the page shows 8 digits.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['height-converter', 'unit-converter', 'area-converter', 'speed-converter', 'land-area-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const B = bench(K, { units: LEN, a: 'ft', b: 'cm', x: 5, table: [1, 2, 3, 4, 5, 6, 10, 12, 20, 50, 100], rows: c => { const m = val(c.base), f = ftin(m), p = picture(Math.abs(m)); return [['In feet & inches', f[0] + ' ft ' + K.fmt(f[1], 2) + ' in'], ['In metres & centimetres', Math.trunc(m) + ' m ' + K.fmt(Math.abs(m - Math.trunc(m)) * 100, 2) + ' cm'], p ? ['To picture it', K.fmt(p[0], p[0] < 10 ? 2 : 0) + ' \u00d7 ' + p[1]] : null]; } });
    K.sample = () => { B.x.set(26.2); B.from.set('mi'); B.to.set('km'); }; return [B.form, B.out, B.wide];
  }
};

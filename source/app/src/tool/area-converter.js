/* Areas in all common units at once, with the square that has this area */
import { AREA, val } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
const THINGS = [[0.06237, 'an A4 sheet (623.7 cm\u00b2)'], [12.5, 'a parking place for a car (about 12.5 m\u00b2)'], [261, 'a tennis court (about 261 m\u00b2)'], [7140, 'a football pitch (about 7,140 m\u00b2)'], [1e6, 'a square of 1 km \u00d7 1 km']];
/* the side of the square with this area in m\u00b2, & the nearest thing to picture it: [side in m, how many times, words] */
export const square = m2 => { if (!(m2 > 0)) return null; let b = THINGS[0]; for (const t of THINGS) if (Math.abs(Math.log(m2 / t[0])) < Math.abs(Math.log(m2 / b[0]))) b = t; return [Math.sqrt(m2), m2 / b[0], b[1]]; };
export const tests = [[() => square(100)[0], 10], [() => square(4046.8564224)[0], 63.614907234075254], [() => square(14280)[1], 2], [() => square(0), null], [() => square(0.09290304)[0], 0.3048]];
export default {
  slug: 'area-converter', name: 'Area converter', group: 'units', top: 6, icon: '<rect x="4" y="4" width="16" height="16" rx="2.500"/><path d="M4 10h6v10M10 10V4"/>',
  title: 'Area converter: sq ft, sq m, acres, hectares & more',
  desc: 'Convert square feet to square metres, acres to hectares & 11 units of area at once. Exact factors & the size of a square with this area. Free.',
  lead: 'Type an area once & see it in square feet, square metres, acres, hectares & more.',
  words: 'area converter sq ft to sq m square feet to square meter acre to hectare sqft sqm square yard gaj sq km square inch kshetrafal',
  how: ['Type an area & choose its unit.', 'Choose the unit you want & read the answer.', 'The list below shows all units. One line tells the side of a square with this area.'],
  text: '<h2>Why the factors look odd</h2><p>A unit of area is a unit of length times itself. 1 foot is 0.3048 m, so 1 square foot is 0.3048 \u00d7 0.3048 = <b>0.09290304 m\u00b2</b>. In the same way 1 square yard is 9 square feet, & 1 square metre is 10.7639 square feet. A common mistake is to multiply by 3.28: that factor is for lengths, areas need it twice.</p><h2>Acre & hectare</h2><p>An acre is 43,560 square feet: 4,046.8564224 m\u00b2. A hectare is a square of 100 m \u00d7 100 m: 10,000 m\u00b2 or about 2.47 acres. For bigha, katha, marla & other units of land in South Asia use the land area converter: their sizes differ by state.</p>',
  faq: [['How many square feet are 1 square metre?', '10.7639104 square feet, rounded. The other way is exact: 1 square foot is 0.09290304 square metres.'], ['How do I get the area of a room?', 'Multiply its length by its width in the same unit. A room of 12 ft \u00d7 10 ft has 120 square feet, that is 11.15 m\u00b2.'], ['How many acres are 1 hectare?', '2.47105381 acres, rounded. 1 acre is exactly 0.40468564224 hectares.'], ['Why can I not convert square feet to feet?', 'Feet measure a length & square feet measure a surface. The page shows the side of a square with your area: that is the length that fits to it.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['land-area-converter', 'unit-converter', 'length-converter', 'area-calculator', 'volume-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const B = bench(K, { units: AREA, a: 'ft2', b: 'm2', x: 1000, table: [1, 10, 50, 100, 250, 500, 1000, 1200, 1500, 2000, 5000], rows: c => { const q = square(val(c.base)); return q ? [['A square with this area', K.fmt(q[0], 2) + ' m \u00d7 ' + K.fmt(q[0], 2) + ' m (' + K.fmt(q[0] / 0.3048, 2) + ' ft)'], ['To picture it', K.fmt(q[1], q[1] < 10 ? 2 : 0) + ' \u00d7 ' + q[2]]] : []; } });
    K.sample = () => { B.x.set(2.5); B.from.set('acre'); B.to.set('ha'); }; return [B.form, B.out, B.wide];
  }
};

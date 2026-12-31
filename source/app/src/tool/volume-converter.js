/* Volumes in all common units at once. US & UK units with the same name are shown side by side */
import { VOL, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* litres as a count of full bottles of the size b (litres) & the rest in millilitres */
export const bottles = (l, b) => { const n = Math.floor(l / b + 1e-9); return [n, Math.round((l - n * b) * 1000)]; };
const t = (a, b, x) => say(unit(VOL, a), unit(VOL, b), num(x), 8, 'en').t;
export const tests = [[() => t('usgal', 'l', 1), '3.785411784'], [() => t('ukgal', 'l', 1), '4.54609'], [() => t('ukgal', 'usgal', 1), '1.2009499'], [() => t('uscup', 'ml', 1), '236.5882365'], [() => t('ukpt', 'ml', 1), '568.26125'], [() => t('uspt', 'ml', 1), '473.176473'], [() => t('l', 'usfloz', 1), '33.814023'], [() => t('m3', 'l', 1), '1,000'], [() => t('ft3', 'l', 1), '28.316846592'], [() => bottles(3.785411784, 1), [3, 785]], [() => bottles(2, 0.5), [4, 0]]];
export default {
  slug: 'volume-converter', name: 'Volume converter', group: 'units', top: 6, icon: '<path d="M8 3.500h8M9 3.500v4L5.500 17a2.500 2.500 0 0 0 2.300 3.500h8.400A2.500 2.500 0 0 0 18.500 17L15 7.500v-4M7.500 14h9"/>',
  title: 'Volume converter: litres, gallons, ml, cups & fl oz',
  desc: 'Convert litres to gallons, ml to fl oz, cups, pints & cubic metres: 22 units at once. US & UK gallons & pints are shown side by side. Free.',
  lead: 'Litres, millilitres, gallons, pints, cups & more. The US & the UK sizes are kept apart.',
  words: 'volume converter litre to gallon gallon to litre ml to oz fl oz to ml cups to ml pint quart cubic meter cubic feet liter capacity aaytan',
  how: ['Type a volume & choose its unit.', 'Choose the unit you want & read the answer.', 'Check the card \u201cSame name, two sizes\u201d if your unit is a gallon, a pint or a fluid ounce.'],
  text: '<h2>Same name, two sizes</h2><p>The USA & Britain both speak of gallons, quarts, pints & fluid ounces, but they do not mean the same. The <b>US gallon</b> is 231 cubic inches: 3.785411784 litres. The <b>UK gallon</b> is fixed at 4.54609 litres, about 20 % more. A UK pint has 568 ml, a US pint 473 ml. Only the fluid ounce is the other way round: the US one (29.57 ml) is a little larger than the UK one (28.41 ml), because a UK pint has 20 of them & a US pint 16.</p><h2>The metric side</h2><p>1 litre is a cube of 10 cm. 1 millilitre is 1 cubic centimetre (cc). 1 cubic metre is 1,000 litres. 1 litre of water weighs almost exactly 1 kg.</p>',
  faq: [['How many litres are 1 gallon?', '3.785411784 litres for the US gallon & 4.54609 litres for the UK gallon. Recipes & fuel prices from the USA mean the US gallon.'], ['How many ml are 1 cup?', 'A metric cup has 250 ml. A US cup has 236.5882365 ml. For flour or sugar in grams use the cooking converter, because every food has its own weight.'], ['Is a cc the same as a ml?', 'Yes. 1 cubic centimetre is exactly 1 millilitre.'], ['How many litres does a tank of cubic feet hold?', '1 cubic foot is 28.316846592 litres. A tank of 10 cubic feet holds about 283 litres.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['cooking-converter', 'unit-converter', 'weight-converter', 'fuel-economy-converter', 'volume-calculator'],
  css: UC, example: K => K.sample(),
  go(K) {
    const h = K.h, pair = (L, a, b) => { const f = (n, d = 3) => K.fmt(n, d); return [a[0], f(L / a[1]), b[0], f(L / b[1])]; };
    const B = bench(K, { units: VOL, a: 'usgal', b: 'l', x: 1, table: [1, 2, 5, 10, 15, 20, 50, 100, 500], rows: c => { const L = val(c.base), q = bottles(Math.abs(L), 1); return L > 0 && L < 1e6 ? [['As bottles of 1 litre', K.plural(q[0], 'full bottle') + (q[1] ? ' & ' + q[1] + ' ml' : '')], ['As water it weighs about', K.fmt(L, 3) + ' kg']] : []; },
      more: c => { const L = val(c.base); return [h('h3.uc-h', 'Same name, two sizes'), K.table(['Unit', 'USA', 'Britain'], [['Gallon', 3.785411784, 4.54609], ['Quart', 0.946352946, 1.1365225], ['Pint', 0.473176473, 0.56826125], ['Fluid ounce', 0.0295735295625, 0.0284130625]].map(r => [r[0], K.fmt(L / r[1], 4), K.fmt(L / r[2], 4)])), h('p.k-note', 'Your volume in the units of both countries, rounded to 4 places.')]; } });
    K.sample = () => { B.x.set(500); B.from.set('ml'); B.to.set('uscup'); }; return [B.form, B.out, B.wide];
  }
};

/* Weights in all common units at once, with pounds & ounces, stones & pounds, & the weights of the jeweller */
import { MASS, val } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* kilograms as [large units, small units]: per = small units in a large one, k = kilograms in a small one. The small part is rounded to 2 places */
export const split = (kg, per, k) => { const s = kg < 0 ? -1 : 1, t = Math.round(Math.abs(kg) / k * 100) / 100; let a = Math.floor(t / per), b = Math.round((t - a * per) * 100) / 100; if (b >= per) { a++; b = 0; } return [s * a, b]; };
export const tests = [[() => split(70, 14, 0.45359237), [11, 0.32]], [() => split(3.4, 16, 0.028349523125), [7, 7.93]], [() => split(6.35029318, 14, 0.45359237), [1, 0]], [() => split(0.45359237, 16, 0.028349523125), [1, 0]], [() => split(0, 14, 0.45359237), [0, 0]]];
export default {
  slug: 'weight-converter', name: 'Weight converter', group: 'units', top: 7, icon: '<path d="M6.500 8h11l2.500 12H4zM9.500 8a2.500 2.500 0 1 1 5 0M9.500 14h5"/>',
  title: 'Weight converter: kg to lbs, grams, ounces, stone & tola',
  desc: 'Convert kg to pounds, grams to ounces, stone, quintal, tonne, carat & tola: 17 units of weight at once, with exact factors. Free, no account.',
  lead: 'Type a weight once & see it in kilograms, pounds, ounces, stones, tolas & more.',
  words: 'weight converter kg to lbs lbs to kg pounds kilograms grams ounces oz stone quintal tonne tola carat wajan vajan kilo',
  how: ['Type a weight & choose its unit.', 'Choose the unit you want & read the answer.', 'Read the list below for all other units, or the lines with pounds & ounces.'],
  text: '<h2>Where the factors come from</h2><p>Since 1959 the pound is fixed at <b>exactly 0.45359237 kg</b>. An ounce is one 16th of a pound (28.349523125 g), a stone is 14 pounds (6.35029318 kg). The US ton has 2,000 pounds, the UK ton 2,240 pounds, & the tonne of the metric system 1,000 kg.</p><h2>Gold & gems</h2><p>Gold is weighed in troy ounces of 480 grains: 31.1034768 g, about 10 % more than the ounce of the kitchen. The <b>tola</b> of India was fixed in 1833 at 180 grains, that is 11.6638038 g. Many jewellers today count a round 10 g for one tola, so ask which one is meant. A carat for gems is exactly 0.2 g. The carat for the purity of gold is another thing: a part of 24.</p><h2>Rules of thumb</h2><p>1 kg is about 2.2 pounds. 1 pound is a little less than half a kilogram. 1 ounce is about 28 g.</p>',
  faq: [['How many pounds are 1 kg?', '2.20462262 pounds, rounded. The exact rule goes the other way: 1 pound is exactly 0.45359237 kg.'], ['How do I change kg to stones & pounds?', 'Divide the kilograms by 6.35029318 for the stones. The page shows the weight as stones & pounds in an own line, for example 70 kg is 11 st 0.32 lb.'], ['How many grams are 1 tola?', 'The old legal tola is 11.6638038 g (180 grains). In today\u2019s trade many shops count 10 g for one tola. The page uses 11.6638038 g & tells you so.'], ['Is mass the same as weight?', 'In daily life yes: a scale shows kilograms. In science, mass is the amount of matter & weight is the force that pulls it down. This page converts mass, as shops & kitchens do.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['unit-converter', 'cooking-converter', 'height-converter', 'volume-converter', 'length-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const B = bench(K, { units: MASS, a: 'kg', b: 'lb', x: 70, table: [1, 2, 5, 10, 20, 50, 60, 70, 80, 100, 500], rows: c => { const kg = val(c.base), a = split(kg, 16, 0.028349523125), b = split(kg, 14, 0.45359237); return [['In pounds & ounces', a[0] + ' lb ' + K.fmt(a[1], 2) + ' oz'], ['In stones & pounds', b[0] + ' st ' + K.fmt(b[1], 2) + ' lb'], ['In kilograms & grams', Math.trunc(kg) + ' kg ' + K.fmt(Math.abs(kg - Math.trunc(kg)) * 1000, 1) + ' g']]; },
      more: c => c.a[0] === 'tola' || c.b[0] === 'tola' ? K.note('This page counts the old legal tola of 11.6638038 g. Many jewellers count 10 g for one tola today. Ask the shop which one it means.') : null });
    K.sample = () => { B.x.set(10); B.from.set('tola'); B.to.set('g'); }; return [B.form, B.out, B.wide];
  }
};

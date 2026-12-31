/* Energy in all common units at once, with the units of an electricity bill & of food */
import { ENERGY, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* hours for which joules of energy run a device of w watts */
export const runs = (j, w) => w > 0 ? j / w / 3600 : NaN;
const t = (a, b, x) => say(unit(ENERGY, a), unit(ENERGY, b), num(x), 8, 'en').t;
export const tests = [[() => t('kwh', 'j', 1), '3,600,000'], [() => t('kcal', 'kj', 1), '4.184'], [() => t('kj', 'kcal', 1000), '239.00574'], [() => t('btu', 'j', 1), '1,055.05585262'], [() => t('kwh', 'kcal', 1), '860.42065'], [() => t('ftlb', 'j', 1), '1.3558179'], [() => t('kwh', 'btu', 1), '3,412.1416'], [() => t('ev', 'j', 1), '1.602176634 \u00d7 10\u207b\u00b9\u2079'], [() => runs(3600000, 100), 10], [() => runs(1, 0), NaN]];
export default {
  slug: 'energy-converter', name: 'Energy converter', group: 'units', top: 5, icon: '<path d="M13 3 5.500 13.500H11L10 21l8-11h-5.500z"/>',
  title: 'Energy converter: joules, calories, kWh, BTU & more',
  desc: 'Convert joules to calories, kcal to kJ, kWh to joules, BTU & 13 units of energy at once. With the units of a power bill & of food labels.',
  lead: 'Joules, calories, kilowatt-hours & BTU at once, for food, power bills & physics.',
  words: 'energy converter joule to calorie kcal to kj kj to kcal kwh to joule btu calories kilojoules unit of electricity ev foot pound urja',
  how: ['Type an amount of energy & choose its unit.', 'Choose the unit you want & read the answer.', 'Type the watts of a device to see for how long this energy runs it.'],
  text: '<h2>Three worlds, one thing</h2><p>Physics counts energy in <b>joules</b>. Food labels use <b>kilocalories</b> (often written Calories) or kilojoules: 1 kcal is 4.184 kJ. A power bill counts <b>kilowatt-hours</b>: 1 kWh is the energy that a device of 1,000 watts uses in one hour, exactly 3.6 million joules. In India one \u201cunit\u201d of electricity is 1 kWh. Heaters & air conditioners in the USA are rated in <b>BTU</b>: 1 BTU is about 1,055 joules.</p><h2>Calorie or Calorie?</h2><p>The small calorie (cal) heats 1 gram of water by 1 degree. The food Calorie with a large C is 1,000 of them: 1 kcal. A meal of 600 kcal holds about 0.7 kWh, as much as a fan of 70 watts uses in 10 hours.</p>',
  faq: [['How many joules are 1 kWh?', 'Exactly 3,600,000 joules, or 3.6 MJ.'], ['How do I change kcal into kJ?', 'Multiply by 4.184. 250 kcal are 1,046 kJ.'], ['What is one unit of electricity?', '1 kilowatt-hour. A device of 100 watts uses one unit in 10 hours.'], ['Which calorie does the page use?', 'The thermochemical calorie of exactly 4.184 joules, which food labels use. Another one, the IT calorie of 4.1868 joules, is used in the BTU.'], ['Is energy the same as power?', 'No. Power is how fast energy is used, in watts. Energy is power times time. Use the power converter for watts & horsepower.']],
  near: ['power-converter', 'electricity-bill-calculator', 'unit-converter', 'temperature-converter', 'pressure-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const dev = K.num('A device of', { key: 'w', value: 60, min: 0, unit: 'watts', hint: 'For example a fan of 60 watts' }), span = h => h < 1 / 60 ? K.fmt(h * 3600, 1) + ' seconds' : h < 1 ? K.fmt(h * 60, 1) + ' minutes' : h < 72 ? K.fmt(h, 1) + ' hours' : K.fmt(h / 24, 1) + ' days';
    const B = bench(K, { units: ENERGY, a: 'kcal', b: 'kj', x: 250, fields: [dev], table: [1, 10, 50, 100, 200, 250, 500, 1000, 2000, 2500], rows: c => { const j = val(c.base), hrs = runs(j, dev.v); return [['On a power bill', K.fmt(j / 3.6e6, 4) + ' kWh (units)'], ['On a food label', K.fmt(j / 4184, 1) + ' kcal = ' + K.fmt(j / 1000, 1) + ' kJ'], isFinite(hrs) && j > 0 ? ['Runs a device of ' + K.fmt(dev.v, 0) + ' watts for', span(hrs), 'strong'] : null]; } });
    K.sample = () => { B.x.set(1); B.from.set('kwh'); B.to.set('kcal'); dev.set(1500); }; return [B.form, B.out, B.wide];
  }
};

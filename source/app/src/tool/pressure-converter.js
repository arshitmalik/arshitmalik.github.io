/* Pressures in all common units at once, with the three units of a tyre & the height of a column of water */
import { PRES, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* pascals as the height in metres of a column of water that presses as much (water of 1,000 kg in a cubic metre, standard gravity) */
export const water = pa => pa / 9806.65;
const t = (a, b, x) => say(unit(PRES, a), unit(PRES, b), num(x), 8, 'en').t;
export const tests = [[() => t('psi', 'bar', 32), '2.2063223'], [() => t('bar', 'psi', 1), '14.503774'], [() => t('atm', 'pa', 1), '101,325'], [() => t('atm', 'mmhg', 1), '759.99989'], [() => t('atm', 'torr', 1), '760'], [() => t('kpa', 'psi', 100), '14.503774'], [() => t('at', 'bar', 1), '0.980665'], [() => t('inhg', 'hpa', 29.92), '1,013.2075'], [() => t('mmhg', 'kpa', 120), '15.9986864898'], [() => water(101325), 10.332274527998859]];
export default {
  slug: 'pressure-converter', name: 'Pressure converter', group: 'units', top: 5, icon: '<circle cx="12" cy="12" r="8.500"/><path d="M12 12l3.500-4M7 15.500h10M12 3.500v2M5 8l1.500 1M19 8l-1.500 1"/>',
  title: 'Pressure converter: psi, bar, kPa, atm, mmHg & more',
  desc: 'Convert psi to bar, bar to psi, kPa, atmospheres, mmHg, kg/cm\u00b2 & 14 units of pressure at once. With the three units of a tyre side by side.',
  lead: 'psi, bar, kPa, atm, mmHg & kg/cm\u00b2 at once, for tyres, weather & machines.',
  words: 'pressure converter psi to bar bar to psi kpa to psi atm mmhg kg/cm2 tyre pressure pascal torr inhg hpa millibar dabav',
  how: ['Type a pressure & choose its unit.', 'Choose the unit you want & read the answer.', 'The lines below show the same pressure as tyre shops, weather reports & doctors write it.'],
  text: '<h2>Where the units are used</h2><p><b>Tyres</b>: psi in India, the USA & Britain, bar in Europe, kPa on many stickers in the door of a car. 32 psi are 2.2 bar or 221 kPa. <b>Weather</b>: hectopascal (the same as millibar) in most of the world, inches of mercury in the USA. The mean air pressure at sea level is 1,013.25 hPa. <b>Blood pressure</b> is measured in millimetres of mercury (mmHg). <b>Machines & gas bottles</b> often show bar, MPa or kg/cm\u00b2.</p><h2>The factors</h2><p>1 pascal is 1 newton on 1 square metre: very little. 1 bar is 100,000 Pa. 1 atmosphere is fixed at 101,325 Pa. 1 psi is the weight of 1 pound on 1 square inch: 6,894.757 Pa. 1 kg/cm\u00b2 is 98,066.5 Pa, a little less than 1 bar.</p>',
  faq: [['How many bar are 32 psi?', '2.2063 bar. A quick rule: divide psi by 14.5 to get bar.'], ['Is kg/cm\u00b2 the same as bar?', 'Almost. 1 kg/cm\u00b2 is 0.980665 bar. For a tyre the gap of 2 % does not matter, for exact work it does.'], ['What is the difference between mmHg & torr?', 'For daily use none. A torr is one 760th of an atmosphere, & 1 mmHg differs from it by less than one part in a million.'], ['Which pressure does my tyre need?', 'The value of the maker of your car. It stands on a sticker in the door or in the handbook. This page only changes the unit.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['unit-converter', 'temperature-converter', 'energy-converter', 'power-converter', 'volume-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const B = bench(K, { units: PRES, a: 'psi', b: 'bar', x: 32, table: [10, 20, 28, 30, 32, 33, 35, 36, 40, 50, 100], rows: c => { const pa = val(c.base); return [['As tyre shops write it', K.fmt(pa / 6894.757293168, 1) + ' psi = ' + K.fmt(pa / 1e5, 2) + ' bar = ' + K.fmt(pa / 1000, 0) + ' kPa'], ['Against the air at sea level', K.fmt(pa / 101325, 3) + ' times'], pa > 0 ? ['As a column of water', K.fmt(water(pa), 2) + ' m high'] : null]; } });
    K.sample = () => { B.x.set(120); B.from.set('mmhg'); B.to.set('kpa'); }; return [B.form, B.out, B.wide];
  }
};

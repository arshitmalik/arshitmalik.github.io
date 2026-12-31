/* Power in all common units at once: watts, horsepower of cars, tons of air conditioners */
import { POWER, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* kilowatt-hours that w watts use in h hours a day: [in a day, in 30 days] */
export const use = (w, h) => [w * h / 1000, w * h * 30 / 1000];
const t = (a, b, x) => say(unit(POWER, a), unit(POWER, b), num(x), 8, 'en').t;
export const tests = [[() => t('hp', 'w', 1), '745.69987'], [() => t('ps', 'w', 1), '735.49875'], [() => t('kw', 'hp', 100), '134.10221'], [() => t('kw', 'ps', 100), '135.96216'], [() => t('tr', 'kw', 1.5), '5.2752792631'], [() => t('tr', 'btuh', 1), '12,000'], [() => t('btuh', 'w', 12000), '3,516.8528'], [() => t('hp', 'ps', 1), '1.013869665424'], [() => use(1500, 8), [12, 360]], [() => use(0, 5), [0, 0]]];
export default {
  slug: 'power-converter', name: 'Power converter', group: 'units', top: 5, icon: '<path d="M12 3.500v8M7 6.500a7.500 7.500 0 1 0 10 0"/>',
  title: 'Power converter: watts, kW, horsepower, BTU/h & tons',
  desc: 'Convert kW to hp, hp to kW, watts, metric horsepower (PS), BTU per hour & tons of an air conditioner. With the units a device uses in a day.',
  lead: 'Watts, kilowatts, horsepower & the tons of an air conditioner at once.',
  words: 'power converter kw to hp hp to kw watt horsepower bhp ps cv btu per hour ton ac tonnage kilowatt megawatt shakti',
  how: ['Type a power & choose its unit.', 'Choose the unit you want & read the answer.', 'Type the hours a day to see how many units of electricity this power uses.'],
  text: '<h2>Two kinds of horsepower</h2><p>The <b>mechanical horsepower</b> (hp, also bhp) of Britain & the USA is 550 foot-pounds a second: 745.7 watts. The <b>metric horsepower</b> (PS in Germany, CV in France & Spain) is 75 kilogram-metres a second: 735.5 watts. They differ by 1.4 %. Papers of cars in India & Europe mostly mean the metric one, & show kW beside it.</p><h2>Tons of an air conditioner</h2><p>One ton of cooling is the power that melts one short ton of ice in a day: 12,000 BTU an hour or 3.517 kW. It tells how much heat the machine moves, not how much electricity it uses. A 1.5 ton machine moves 5.3 kW of heat & draws about 1.2 to 1.8 kW from the socket, depending on its star rating.</p>',
  faq: [['How many kW are 1 hp?', '0.7457 kW for the mechanical horsepower & 0.7355 kW for the metric one (PS).'], ['How many watts does a 1.5 ton AC use?', 'The ton is the cooling it gives: 5.28 kW of heat moved. The electricity is much less, often 1.2 to 1.8 kW. Read the label of your machine for its real input.'], ['What is the difference between kW & kWh?', 'kW is power: how fast energy flows. kWh is energy: 1 kW for one hour. The bill counts kWh.'], ['What is bhp?', 'Brake horsepower: the mechanical horsepower measured at the shaft of the engine. The unit is the same as hp.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['energy-converter', 'electricity-bill-calculator', 'unit-converter', 'pressure-converter', 'speed-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const hrs = K.num('Hours of use a day', { key: 'h', value: 8, min: 0, max: 24, unit: 'h' });
    const B = bench(K, { units: POWER, a: 'kw', b: 'hp', x: 100, fields: [hrs], table: [1, 5, 10, 50, 75, 100, 150, 200, 300, 500], rows: c => { const w = val(c.base), u = use(w, isFinite(hrs.v) ? hrs.v : 0); return [['For engines', K.fmt(w / 1000, 2) + ' kW = ' + K.fmt(w / 745.69987158227022, 2) + ' hp = ' + K.fmt(w / 735.49875, 2) + ' PS'], ['As cooling', K.fmt(w / 3516.8528420667, 3) + ' tons = ' + K.fmt(w * 3.412141633, 0) + ' BTU/h'], w > 0 && hrs.v > 0 ? ['Energy in ' + K.fmt(hrs.v, 1) + ' hours a day', K.fmt(u[0], 2) + ' kWh a day, ' + K.fmt(u[1], 1) + ' in 30 days', 'strong'] : null]; } });
    K.sample = () => { B.x.set(1.5); B.from.set('tr'); B.to.set('kw'); hrs.set(6); }; return [B.form, B.out, B.wide];
  }
};

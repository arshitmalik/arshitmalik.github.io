/* Fuel use of a car: km/l, l/100 km & miles per gallon (US & UK), with the fuel & the money for a trip */
import { FUEL, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* a trip of km kilometres with a car that drives kml kilometres on a litre: [litres, cost at price for a litre] */
export const trip = (kml, km, price) => { if (!(kml > 0) || !(km >= 0)) return null; const l = km / kml; return [l, price > 0 ? l * price : NaN]; };
const t = (a, b, x) => { const r = say(unit(FUEL, a), unit(FUEL, b), num(x), 8, 'en'); return r && r.t; };
export const tests = [[() => t('kml', 'l100', 20), '5'], [() => t('l100', 'kml', 8), '12.5'], [() => t('mpgus', 'l100', 30), '7.8404861'], [() => t('mpguk', 'l100', 30), '9.4160312'], [() => t('mpgus', 'kml', 30), '12.754311'], [() => t('mpguk', 'mpgus', 30), '24.980226'], [() => t('kml', 'mpguk', 15), '42.37214'], [() => t('l100', 'kml', 0), null], [() => trip(20, 500, 100), [25, 2500]], [() => trip(0, 500, 100), null]];
export default {
  slug: 'fuel-economy-converter', name: 'Fuel economy converter', group: 'units', top: 5, icon: '<path d="M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M4 20h11M7.500 8h4M14 11h1.500a1.500 1.500 0 0 1 1.500 1.500V16a1.500 1.500 0 0 0 3 0V9l-2.500-2.500"/>',
  title: 'Fuel economy converter: km/l, l/100 km & mpg (US, UK)',
  desc: 'Convert km/l to l/100 km, mpg to km/l & US mpg to UK mpg. Add a distance & the price of fuel to see the litres & the money for a trip.',
  lead: 'km/l, l/100 km & miles per gallon at once. Add a trip to see its fuel & cost.',
  words: 'fuel economy converter mileage converter kmpl to mpg mpg to kmpl l/100km to mpg km per litre average mileage petrol diesel fuel consumption',
  how: ['Type the fuel use of the car & choose its unit.', 'Choose the unit you want & read the answer.', 'Type a distance & the price of a litre to see the fuel & the money for the trip.'],
  text: '<h2>Two ways to say the same</h2><p>India, Japan & the USA say how <b>far</b> a car drives on one unit of fuel: km/l or miles per gallon. Here a larger number is better. Europe says how much <b>fuel</b> the car needs for 100 km: l/100 km. Here a smaller number is better. To go from one to the other, divide 100 by the number: 20 km/l are 5 l/100 km.</p><h2>Two gallons</h2><p>A US gallon has 3.785 litres, a UK gallon 4.546 litres. So the same car has a higher mpg number in Britain than in the USA: 30 mpg (UK) are only 25 mpg (US). Always check which gallon a test or an advert means.</p><p>The number of the maker comes from a test on rollers. On real roads most cars need more fuel: traffic, speed, load & the air conditioner all count.</p>',
  faq: [['How do I change km/l into l/100 km?', 'Divide 100 by the km/l. 15 km/l are 100 \u00f7 15 = 6.67 l/100 km.'], ['How many km/l are 30 mpg?', '12.75 km/l for US gallons & 10.62 km/l for UK gallons.'], ['Why is my real mileage lower than the number of the maker?', 'The test is driven gently & without traffic. Short trips, high speed, a full car & the air conditioner raise the fuel use.'], ['How do I measure my own mileage?', 'Fill the tank & note the kilometres. Drive as usual. Fill up again & divide the kilometres driven by the litres you filled.'], ['Does this work for electric cars?', 'Not on this page. Electric cars are rated in kWh for 100 km or in km for a kWh.']],
  near: ['fuel-cost-calculator', 'speed-converter', 'volume-converter', 'unit-converter', 'emi-calculator'],
  css: UC, example: K => K.sample(),
  go(K) {
    const dist = K.num('Distance of a trip', { key: 'km', value: 500, min: 0, units: [['km', 1], ['miles', 1.609344]] }), price = K.num('Price of 1 litre of fuel', { key: 'p', pre: K.curSign(), min: 0, place: 'optional' });
    const B = bench(K, { units: FUEL, a: 'kml', b: 'l100', x: 18, fields: [dist, price], table: [8, 10, 12, 15, 18, 20, 22, 25, 30, 40], rows: c => { const k = val(c.base), T = trip(k, dist.base, price.v); return [['Read it like this', K.fmt(k, 2) + ' km on 1 litre, or ' + K.fmt(100 / k, 2) + ' litres for 100 km'], T ? ['Fuel for ' + K.fmt(dist.base, 0) + ' km', K.fmt(T[0], 1) + ' litres', 'strong'] : null, T && isFinite(T[1]) ? ['Cost of the trip', K.money(T[1]), 'strong'] : null, T && isFinite(T[1]) && dist.base > 0 ? ['Cost of 1 km', K.money(T[1] / dist.base, null, 2)] : null]; } });
    K.sample = () => { B.x.set(30); B.from.set('mpgus'); B.to.set('kml'); dist.set(250); price.set(K.india ? 100 : 1.5); }; return [B.form, B.out, B.wide];
  }
};

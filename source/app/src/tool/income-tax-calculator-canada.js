/* What is left of a pay in Canada in 2027, for every province & territory */
import { bands, bandText, payTool, clampTo, coin } from './_C_pay.js';
const m = coin('$');
const INF = Infinity, FED = [[60044, 14], [120088, 20.5], [186157, 26], [265203, 29], [INF, 33]], CEA = 1540;
/* n: name, b: bands, a: basic personal amount */
export const P = {
  ON: { n: 'Ontario', b: [[55023, 5.05], [110049, 9.15], [150000, 11.16], [220000, 12.16], [INF, 13.16]], a: 13261 },
  QC: { n: 'Quebec', b: [[56055, 14], [112105, 19], [136410, 24], [INF, 25.75]], a: 19549 },
  BC: { n: 'British Columbia', b: [[50363, 5.6], [100728, 7.7], [115648, 10.5], [140430, 12.29], [190405, 14.7], [265545, 16.8], [INF, 20.5]], a: 13216 },
  AB: { n: 'Alberta', b: [[62424, 8], [157344, 10], [188813, 12], [251750, 13], [377625, 14], [INF, 15]], a: 23225 },
  MB: { n: 'Manitoba', b: [[47000, 10.8], [100000, 12.75], [INF, 17.4]], a: 15780 },
  SK: { n: 'Saskatchewan', b: [[55950, 10.5], [159856, 12.5], [INF, 14.5]], a: 21411 },
  NS: { n: 'Nova Scotia', b: [[32080, 8.79], [64160, 14.95], [100827, 16.67], [162624, 17.5], [INF, 21]], a: 12350 },
  NB: { n: 'New Brunswick', b: [[53693, 9.4], [107388, 14], [198902, 16], [INF, 19.5]], a: 14019 },
  NL: { n: 'Newfoundland & Labrador', b: [[46152, 8.7], [92303, 14.5], [164792, 15.8], [230710, 17.8], [294734, 19.8], [589469, 20.8], [1178938, 21.3], [INF, 21.8]], a: 15495 },
  PE: { n: 'Prince Edward Island', b: [[33928, 9.5], [65820, 13.47], [106890, 16.6], [142520, 17.62], [200000, 19], [INF, 20]], a: 15000 },
  NT: { n: 'Northwest Territories', b: [[54381, 5.9], [108765, 8.6], [176827, 12.2], [INF, 14.05]], a: 18672 },
  YT: { n: 'Yukon', b: [[60044, 6.4], [120088, 9], [186157, 10.9], [500000, 12.8], [INF, 15]], a: 0 },
  NU: { n: 'Nunavut', b: [[57252, 4], [114503, 7], [186156, 9], [INF, 11.5]], a: 20170 }
};
export const bpaf = a => a <= 186157 ? 16879 : a >= 265203 ? 15214 : 16879 - (a - 186157) * 1665 / 79046;
/* Ontario: the extra tax on the tax, & the health premium */
export const onExtra = t => Math.max(0, t - 5940) * 0.2 + Math.max(0, t - 7603) * 0.36;
export const onHealth = a => a <= 20000 ? 0 : a <= 36000 ? Math.min(300, (a - 20000) * 0.06) : a <= 48000 ? Math.min(450, 300 + (a - 36000) * 0.06) : a <= 72000 ? Math.min(600, 450 + (a - 48000) * 0.25) : a <= 200000 ? Math.min(750, 600 + (a - 72000) * 0.25) : Math.min(900, 750 + (a - 200000) * 0.25);
export const calc = o => {
  const g = o.gross, q = o.prov === 'QC', V = P[o.prov] || P.ON, pr = P[o.prov] ? o.prov : 'ON', p = g * clampTo(o.pension || 0, 0, 100) / 100, rate = q ? 6.3 : 5.75, base = q ? 5.3 : 4.75, c = Math.max(0, Math.min(g, 76700) - 3500) * rate / 100, cb = c * base / rate, ce = c - cb, c2 = Math.max(0, Math.min(g, 87400) - 76700) * 0.04, ei = Math.min(g, 70800) * (q ? 0.0129 : 0.0164), qp = q ? Math.min(g, 106000) * 0.0043 : 0;
  const a = Math.max(0, g - p - ce - c2), f = bands(a, FED), fc = 0.14 * (bpaf(a) + cb + ei + qp + Math.min(CEA, g)), fed = Math.max(0, f.t - fc) * (q ? 0.835 : 1);
  let t = bands(q ? Math.max(0, a - Math.min(1495, g * 0.06)) : a, V.b), low = V.b[0][1] / 100, prov, ohp = 0;
  if (q) prov = Math.max(0, t.t - low * V.a); else {
    const bpa = pr === 'YT' ? bpaf(a) : pr === 'MB' ? V.a * (1 - clampTo((a - 200000) / 200000, 0, 1)) : V.a, k1 = low * bpa, k2 = low * (cb + ei), k4 = pr === 'YT' ? low * Math.min(CEA, g) : 0, k5 = pr === 'AB' ? Math.max(0, (k1 + k2 - 4993.92) * 0.25) : 0; prov = Math.max(0, t.t - k1 - k2 - k4 - k5);
    if (pr === 'ON') { const x = prov + onExtra(prov); prov = x - Math.min(x, Math.max(0, 612 - x)); ohp = onHealth(a); }
    if (pr === 'BC') prov -= Math.min(prov, a <= 25570 ? 690 : a <= 44952 ? Math.max(0, 690 - (a - 25570) * 0.0356) : 0);
  }
  return { net: g - p - c - c2 - ei - qp - fed - prov - ohp, cut: [['Federal income tax', fed], [V.n + ' income tax', prov], [ohp ? 'Ontario Health Premium' : '', ohp], [q ? 'QPP (pension plan)' : 'CPP (pension plan)', c + c2], ['EI (employment insurance)', ei], ['QPIP (parental insurance)', qp], ['Own pension or RRSP', p]].filter(x => x[0]), lost: fed + prov + ohp + c + c2 + ei + qp, L: f.L, Lname: 'How the federal tax is worked out', steps: [['Pay before tax', g], ...(p ? [['Less own pension or RRSP', p]] : []), [q ? 'Less a part of QPP' : 'Less a part of CPP', ce + c2], ['Taxable income', a]], after: [['Tax of the bands', f.t], ['Less the federal credits', Math.min(f.t, fc)], ...(q ? [['Less 16.5 % for people in Quebec', Math.max(0, f.t - fc) * 0.165]] : []), ['Federal income tax', fed]], boss: g + c + c2 + ei * 1.4 + (q ? Math.min(g, 106000) * 0.00602 : 0), bossText: 'Your pay, the same ' + (q ? 'QPP' : 'CPP') + ' again & 1.4 times your EI.' };
};
const r2 = x => Math.round(x * 100) / 100, F = a => r2(bands(a, FED).t), c = (o, i) => r2(calc(o).cut[i][1]);
export const tests = [[() => F(80000), 12497.14], [() => r2(F(80000) - 0.14 * bpaf(80000)), 10134.08], [() => r2(F(40000) - 0.14 * bpaf(40000)), 3236.94], [() => r2(calc({ gross: 100000, prov: 'AB' }).cut[2][1]), 4637], [() => r2(calc({ gross: 100000, prov: 'AB' }).cut[3][1]), 1161.12], [() => r2(calc({ gross: 200000, prov: 'QC' }).cut[2][1]), 5039.6], [() => r2(calc({ gross: 200000, prov: 'QC' }).cut[3][1]), 913.32], [() => r2(calc({ gross: 200000, prov: 'QC' }).cut[4][1]), 455.8], [() => bpaf(300000), 15214], [() => r2(onExtra(7603)), 332.6], [() => onHealth(48600), 600], [() => onHealth(60000), 600], [() => onHealth(38500), 450], [() => onHealth(250000), 900], [() => calc({ gross: 0, prov: 'ON' }).net, 0], [() => Object.keys(P).every(k => calc({ gross: 90000, prov: k }).net > 60000 && calc({ gross: 90000, prov: k }).net < 74000), true]];
const X = calc({ gross: 70000, prov: 'ON' });
export default payTool({
  slug: 'income-tax-calculator-canada', land: 'CA', name: 'Canada salary calculator', icon: 'CA', sign: '$', top: 8, h: 356, g: 18, calc, per: ['y', 'm', 'f', 'w', 'h'], show: ['f', 'm', 'y'], hours: 40,
  title: 'Income tax calculator Canada 2027: take-home pay', desc: 'Your take-home pay in every province of Canada in 2027 after federal & provincial tax, CPP, CPP2 & EI. With Quebec, RRSP & each tax band.', lead: 'What is left of your pay in 2027, in each province & territory?',
  words: 'canada income tax calculator 2027 take home pay net salary after tax ontario quebec british columbia alberta cpp ei cra paycheque payroll', near: ['paycheck-calculator-usa', 'vat-calculator', 'hourly-to-salary-calculator'],
  year: '1 January to 31 December 2027', from: '2027-01-01', to: '2027-12-31', checked: '2026-12-31', src: [['Canada Revenue Agency: T4127 payroll formulas, 124th edition', 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan/t4127-jan-payroll-deductions-formulas-computer-programs.html'], ['Revenu Québec: principal changes for 2027', 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/']],
  pay: 70000, slider: [0, 300000, 500], step: 500, example: { pay: '85000', prov: 'BC', pension: '5' },
  pick: K => { const prov = K.pick('Province or territory', Object.entries(P).map(([k, v]) => [k, v.n]), { key: 'prov', list: 1 }), pension = K.num('Own pension plan or RRSP through the employer', { key: 'pension', unit: '%', value: 0, min: 0, max: 100, step: 1 }); return { els: [prov, pension], get: () => ({ prov: prov.v, pension: pension.v }) }; },
  text: '<h2>Federal income tax bands in 2027</h2>' + bandText(FED, m) + '<p>The first $16,879 are free of federal tax for most people. Each province has own bands & its own free amount.</p><h2>What else is taken from the pay in 2027</h2><p>CPP is 5.75 % of the pay between $3,500 & $76,700, at most $4,209. CPP2 is 4 % of the pay between $76,700 & $87,400, at most $428. EI is 1.64 % of the pay up to $70,800, at most $1,161.12. Quebec has QPP, QPIP & a lower EI rate.</p>',
  faq: [['How much of $70,000 do I keep in Ontario?', 'In 2027 about ' + m(X.net) + ' a year, that is ' + m(X.net / 26) + ' every two weeks, if you have no other deductions.'], ['What changed for 2027?', 'The federal bands went up by 2.6 %. The CPP rate went down from 5.95 % to 5.75 %, but it now counts for pay up to $76,700. EI went from 1.63 % to 1.64 %.'], ['Why is my last paycheque of the year larger?', 'CPP & EI stop when you have paid the maximum of the year. This page spreads them over the whole year.'], ['Does an RRSP lower my tax?', 'Yes. Money that goes into an RRSP or a pension plan is taken from the taxable income. CPP & EI stay the same.']]
});

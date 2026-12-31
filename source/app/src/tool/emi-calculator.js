/* What a loan costs each month, & how the interest melts */
export const emi = (p, i, n) => n <= 0 ? NaN : i === 0 ? p / n : p * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
/* the years of a loan: [paid back, interest, rest] for each year. extra = more money every month */
export const plan = (p, i, n, pay, extra = 0) => { const Y = []; let rest = p, a = 0, b = 0, m = 0; while (rest > 0.005 && m < 1200) { const z = rest * i, t = Math.min(rest, pay + extra - z); if (t <= 0) return null; rest -= t; a += t; b += z; m++; if (m % 12 === 0 || rest <= 0.005) { Y.push([a, b, Math.max(0, rest)]); a = b = 0; } } return { Y, months: m }; };
export const tests = [[() => Math.round(emi(500000, 9 / 1200, 60)), 10379], [() => emi(1200, 0, 12), 100], [() => plan(500000, 9 / 1200, 60, emi(500000, 9 / 1200, 60)).months, 60], [() => Math.round(plan(500000, 9 / 1200, 60, emi(500000, 9 / 1200, 60)).Y.reduce((s, y) => s + y[1], 0)), 122751]];
export default {
  slug: 'emi-calculator', name: 'EMI calculator', group: 'money', icon: '\u20b9', top: 9,
  title: 'EMI calculator: loan payment, interest & plan',
  desc: 'See the monthly EMI of a home, car or personal loan, the total interest & the rest after every year. With extra payments. Free, no account.',
  lead: 'What does a loan cost each month, & how much of it is interest?',
  words: 'emi loan home loan car loan personal loan mortgage monthly payment interest instalment kist',
  how: ['Type the loan, the interest for one year & the time.', 'The EMI, the total interest & the plan for every year change while you type.', 'Add an extra payment to see how many months & how much interest you save.'],
  text: '<h2>The formula</h2><p><b>EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)</b>. P is the loan, r is the interest for one month (the yearly rate ÷ 12 ÷ 100) & n is the number of months.</p><p>At the start most of the EMI is interest, because the interest is taken from the whole rest of the loan. Every month the rest gets smaller, so more of the same EMI pays the loan back.</p>',
  faq: [['Why does my bank show another number?', 'Banks add fees or insurance, round the EMI up, or count the days of the first month one by one. A floating rate can also change during the loan. The bank\u2019s paper decides.'], ['What is better: a lower EMI or a shorter time?', 'A longer time makes the EMI smaller but the total interest larger. Move the slider for the time & watch the line \u201cTotal interest\u201d.'], ['What does an extra payment change?', 'The whole extra amount pays back the loan itself, so all later interest is smaller. Ask the lender first whether a fee is taken for it.'], ['Are my numbers sent anywhere?', 'No. The page calculates in your browser. The button \u201cLink\u201d writes the numbers behind the # of the address, & that part is never sent to a server.']],
  example: K => { const f = K.fields; f.find(x => x.key === 'loan').set('2500000'); f.find(x => x.key === 'rate').set('8.6'); f.find(x => x.key === 'time').set('20'); f.find(x => x.key === 'extra').set('3000'); },
  go(K) {
    const loan = K.num('Loan', { key: 'loan', pre: K.curSign(), value: K.india ? 500000 : 20000, slider: K.india ? [10000, 10000000, 10000] : [500, 1000000, 500], min: 0, big: 1 }), rate = K.num('Interest for one year', { key: 'rate', unit: '%', value: 9, slider: [0, 30, 0.05], step: 0.1, min: 0, max: 200 }), time = K.num('Time', { key: 'time', value: 5, units: [['years', 12], ['months', 1]], slider: [1, 30, 1], min: 0 }), extra = K.num('Extra each month', { key: 'extra', pre: K.curSign(), value: 0, min: 0, hint: 'Money that you pay on top of the EMI' }), out = K.result({ title: 'Each month' }), table = K.wide();
    K.live(() => {
      const p = loan.v, i = rate.v / 1200, n = Math.round(time.base); if (!(p > 0) || !(n > 0) || !(i >= 0)) { out.empty('Type the loan, the interest & the time.'); table.replaceChildren(); return; }
      const e = emi(p, i, n), all = e * n, x = extra.v > 0 ? extra.v : 0, A = plan(p, i, n, e), B = x ? plan(p, i, n, e, x) : null, si = Y => Y.Y.reduce((s, y) => s + y[1], 0), I = si(A);
      out.big(e, v => K.money(v)); out.sub('for ' + K.plural(n, 'month')); out.rows([['Loan', K.money(p)], ['Total interest', K.money(I)], ['You pay in all', K.money(all), 'strong'], B && ['With the extra money', K.plural(B.months, 'month') + ' instead of ' + n], B && ['Interest saved', K.money(I - si(B))]]); out.body(K.donut([['Loan', p], ['Interest', I]], { show: v => K.money(v, null, 0), mid: K.fmt(I / all * 100, 0) + ' %' }));
      const P = B || A; let rest = p; table.replaceChildren(K.more('The plan for every year', K.table(['Year', 'Paid back', 'Interest', 'Rest of the loan'], P.Y.map((y, k) => [String(k + 1), K.money(y[0], null, 0), K.money(y[1], null, 0), K.money(rest = y[2], null, 0)]))));
    });
    return [K.form(loan, rate, time, extra), out, table];
  }
};

/* Small help for the pay pages of single countries (letter P): all numbers of a page stand in one object for each year, Y = { 2026: {...} }. When a new year is added there, calculator, texts & answers follow by themselves */
export const F = Infinity;
/* two places, halves go up. The tiny part takes away the noise of computer numbers (1.005 is stored as 1.00499...) */
export const r2 = x => Math.sign(x) * Math.round(Math.abs(x) * 100 + 1e-6) / 100;
/* whole coins: up, down, nearest */
export const up = x => Math.ceil(x - 1e-7), down = x => Math.floor(x + 1e-7), near = x => Math.sign(x) * Math.floor(Math.abs(x) + 0.5 + 1e-7);
/* the newest year of an object of numbers, & the numbers for a choice */
export const newest = Y => Math.max(...Object.keys(Y).map(Number));
export const of = (Y, o) => Y[o && o.y] || Y[newest(Y)];
/* a whole number from a field: 0 when it is empty */
export const whole = (v, most = 20) => Math.max(0, Math.min(most, Math.round(+v || 0)));
/* the years for payTool: calendar years */
export const cal = Y => Object.fromEntries(Object.keys(Y).map(y => [y, { year: String(y), from: y + '-01-01', to: y + '-12-31' }]));
/* year, from & to of the newest year, for the top level of a page */
export const span = Y => cal(Y)[newest(Y)];
/* Some laws have steps: a relief ends at once, & a little more pay leaves less money. This looks at the pay just below (down to 6 % less) & gives [pay, how much more would be left] when the difference is more than `least`. net(g) = take-home pay of a year */
export const step = (net, g, least = 5) => { const now = net(g); let best = null; for (let i = 1; i <= 120; i++) { const x = g * (1 - i * 0.0005), d = net(x) - now; if (d > least && (!best || d > best[1])) best = [x, d]; } return best; };
/* the sentence for it. m = coin(...), n = payments in a year */
export const stepText = (s, m) => s ? 'Careful, there is a step in the rules: with ' + m(Math.round(s[0]), 0) + ' a year before tax you would take home ' + m(s[1], 0) + ' more than now, because a relief ends a little above it.' : '';
/* what the new year changes for the same pay, in words. o = the choices of the person, net = the take-home pay that was just worked out, calc = the rules of the page, m = coin(...). '' when the page does not know the year before. Two sentences at most: why (a text of the year) & how much */
export const change = (Y, o, net, calc, m, why = '') => { const y = +(o.y || newest(Y)); if (!Y[y - 1] || !(o.gross > 0)) return ''; const d = net - calc(Object.assign({}, o, { y: y - 1 })).net; return (Math.abs(d) >= 1 && why ? why + ' ' : '') + (Math.abs(d) < 1 ? 'With the same pay you keep as much as in ' + (y - 1) + '.' : 'With the same pay you keep ' + m(Math.abs(d), 0) + (d > 0 ? ' more in ' : ' less in ') + y + ' than in ' + (y - 1) + '.'); };

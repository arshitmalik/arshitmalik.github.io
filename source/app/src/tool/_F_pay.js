/* Pay & tax: small helpers for countries where the tax is worked out month by month */
export const r2 = x => Math.round(x * 100) / 100;
/* look into the calculation of a page, for its tests & its answers: the money of one month. n = salaries in a year */
export const look = (calc, n = 12) => { const run = (w, o) => calc(Object.assign({ gross: w * n }, o)), one = (w, name, o) => run(w, o).cut.filter(c => c[0].startsWith(name)).reduce((s, c) => s + c[1], 0) / n; return { run, cut: (w, name, o) => r2(one(w, name, o)), net: (w, o) => r2(run(w, o).net / n), boss: (w, o) => r2(run(w, o).boss / n) }; };
/* money that is taken after the tax, for example for a loan: never more than what is left */
export const rest = (want, left) => Math.max(0, Math.min(want > 0 ? want : 0, left));
/* the pay from which something begins: the smallest x with f(x) > 0, between 0 & hi. f must not fall back to 0 */
export const starts = (f, hi) => { let a = 0, b = hi; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (f(c) > 0) b = c; else a = c; } return b; };
/* the next upper edge of the bands above x: [how far, the rate after it] or null */
export const nextBand = (x, B) => { for (let i = 0; i < B.length - 1; i++) if (x < B[i][0]) return [B[i][0] - x, B[i + 1][1]]; return null; };
/* a table of usual pays for the text of a page: see = look(calc), name = the start of the name of the tax */
export const payRows = (L, m, see, name, head, o) => '<table><thead><tr>' + (head || ['Pay a month', 'Income tax', 'You take home']).map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + L.map(w => '<tr><td>' + m(w, 0) + '</td><td>' + m(see.cut(w, name, o), 0) + '</td><td>' + m(see.net(w, o), 0) + '</td></tr>').join('') + '</tbody></table>';

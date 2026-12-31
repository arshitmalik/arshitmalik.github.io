/* Small helpers of the pay pages of Asia */
/* the smallest whole pay from which f(pay) is above zero. f must never fall */
export const first = (f, hi = 1e10) => { let a = 0, b = hi; if (!(f(b) > 0)) return NaN; for (let i = 0; i < 90 && b - a > 0.5; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } b = Math.ceil(b); while (b > 0 && f(b - 1) > 0) b--; return b; };
/* a field from the page as a number that is never below 0 */
export const plus = v => Math.max(0, isFinite(v) ? +v : 0);
/* what reaches a person in a normal month & in the month with the extra salary. calc(o) = the year; o.thr or o.extra = 1: with it. key = the name of that field */
export const twoMonths = (calc, o, key, months = 12) => { const all = calc(o, 1), base = calc(Object.assign({}, o, { gross: o.gross / (months + 1) * months, [key]: 0 }), 1); return { normal: base.net / months, high: all.net - base.net * (months - 1) / months, extra: all.net - base.net }; };

/* A pot of money, month by month: it grows, money comes in, money goes out. Shared by the pages for saving, for living from savings & for the years after work */
/* the factor of one month. fund = the yearly rate ÷ 12, as most fund pages count. even = after 12 months it is exactly the yearly rate. The fee is taken from the value */
export const fund = (r, fee = 0) => (1 + r / 1200) * (1 - fee / 1200);
export const even = (r, fee = 0) => Math.pow((1 + r / 100) * (1 - fee / 100), 1 / 12);
/* o = { v: money on the first day, n: months, g: k => factor of month k (from 0), inn & out: k => money, late: money moves at the end of each month & not at its start }
   Gives { V: value on the first day & after each month, paid: all money in, got: all money out, dry: first month in which the wanted money is not there in full, or -1 } */
export const pot = o => { const inn = o.inn || (() => 0), out = o.out || (() => 0), V = [o.v || 0]; let v = V[0], paid = 0, got = 0, dry = -1; const move = k => { const a = inn(k), w = out(k); v += a; paid += a; const t = Math.min(w, v); if (dry < 0 && w > 0 && t < w * (1 - 1e-9) - 1e-9) dry = k; v -= t; got += t; if (v < 1e-9 * (1 + V[0])) v = 0; }; for (let k = 0; k < o.n; k++) { if (!o.late) move(k); v *= o.g(k); if (o.late) move(k); V.push(v); } return { V, paid, got, dry }; };
/* the value of month k with a rise of u percent after every 12 months */
export const steps = (a, u, cap = Infinity) => k => Math.min(cap, a * Math.pow(1 + u / 100, Math.floor(k / 12)));
/* finds x between lo & hi at which the rising function f changes from below 0 to 0 or more */
export const seek = (f, lo, hi, n = 90) => { for (let k = 0; k < n; k++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return hi; };
/* every j-th place of a long list, always with the first & the last one */
export const thin = (n, most) => { const st = Math.max(1, Math.ceil(n / most)), L = []; for (let k = 0; k < n; k += st) L.push(k); L.push(n); return L; };

/* An own reader for expressions such as 2(3+4)², sin 30°, 200 + 10 %, 5!, √2. No eval & no Function.
   parse(text) gives a tree. exact(tree) works it out with fractions where that is possible (0.1 + 0.2 is 0.3). fast(tree) gives a quick function of x for drawings */
import { Q, qadd, qsub, qmul, qdiv, qneg, qcmp, qnum, qdec, qends, dec, bgcd, broot } from './_M_util.js';
const FN = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1, ln: 1, log: 3, log2: 1, log10: 1, sqrt: 1, cbrt: 1, root: 2, abs: 1, exp: 1, floor: 1, ceil: 1, round: 1, ncr: 2, npr: 2, gcd: 9, lcm: 9, min: 9, max: 9, fact: 1, sign: 1 };
const ALIAS = { arcsin: 'asin', arccos: 'acos', arctan: 'atan', lg: 'log', sgn: 'sign', sec: 0, pie: 0 };
const WORDS = [...Object.keys(FN), 'arcsin', 'arccos', 'arctan', 'lg', 'sgn', 'pi', 'ans', 'mod', 'of', 'e'].sort((a, b) => b.length - a.length);
const fail = m => { throw new Error(m); };

/* ---------- text -> tokens ---------- */
const tokens = (src, vars) => {
  const s = String(src).toLowerCase().replace(/[\u00d7\u00b7\u22c5\u2217]/g, '*').replace(/[\u00f7\u2215]/g, '/').replace(/[\u2212\u2013\u2014]/g, '-').replace(/\*\*/g, '^').replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3').replace(/\u03c0/g, ' pi ').replace(/\u221a/g, ' sqrt ').replace(/\u221b/g, ' cbrt ').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')').replace(/;/g, ',');
  const T = [], st = []; let i = 0;
  while (i < s.length) {
    const c = s[i]; if (/\s/.test(c)) { i++; continue; }
    if (/[\d.]/.test(c) || c === ',' && /\d/.test(s[i + 1] || '') && !/[\d)]/.test(s[i - 1] || '') && !st.includes('f')) {
      /* inside the brackets of a function a comma parts the values. Elsewhere 1,000 is a thousand & 3,5 is three & a half */
      const inF = st.includes('f'), m = (inF ? /^(\d+\.?\d*|\.\d+)(e[+-]?\d+(?![\d.]))?/ : /^(\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d+)?|\d+,\d+|\d+\.?\d*|[.,]\d+)(e[+-]?\d+(?![\d.]))?/).exec(s.slice(i)); if (!m) fail('I cannot read the number at \u201c' + s.slice(i, i + 6) + '\u201d.');
      const q = dec(m[0]); if (!q) fail('I cannot read the number \u201c' + m[0] + '\u201d.'); T.push(['n', q, qdec(q, 30)]); i += m[0].length; continue;
    }
    if (/[a-z]/.test(c)) {
      let w = /^[a-z]+/.exec(s.slice(i))[0]; i += w.length;
      while (w) {
        if (vars && vars.includes(w[0]) && !WORDS.some(k => k.length > 1 && w.startsWith(k))) { T.push(['v', w[0]]); w = w.slice(1); continue; }
        let k = WORDS.find(k => w.startsWith(k)); if (!k) { if (w[0] === 'x' && !vars) { T.push(['o', '*']); w = w.slice(1); continue; } fail('I do not know the word \u201c' + w + '\u201d.'); }
        w = w.slice(k.length); if (k === 'log' && !w) { const d = /^(2|10)(?=\()/.exec(s.slice(i)); if (d) { k += d[1]; i += d[1].length; } }
        if (k === 'pi' || k === 'e' || k === 'ans') T.push(['c', k]); else if (k === 'mod') T.push(['o', 'mod']); else if (k === 'of') T.push(['o', '*']); else T.push(['f', ALIAS[k] || k]);
      } continue;
    }
    if ('+-*/^!%(),\u00b0'.includes(c)) { if (c === '(') st.push(T.length && T[T.length - 1][0] === 'f' ? 'f' : 'p'); if (c === ')') st.pop(); T.push(['o', c]); i++; continue; }
    fail('I cannot read the sign \u201c' + c + '\u201d.');
  } return T;
};

/* ---------- tokens -> tree ---------- */
/* nodes: ['n', fraction, text] ['c', name] ['v', name] ['u', a] ['b', op, a, b] ['f', name, [args]] ['pct', a] ['fact', a] ['deg', a] */
export const parse = (src, o = {}) => {
  const T = tokens(src, o.vars); let p = 0; if (!T.length) fail('Type a calculation.');
  const is = (v, k = 0) => T[p + k] && T[p + k][0] === 'o' && T[p + k][1] === v, starts = () => T[p] && (T[p][0] !== 'o' || T[p][1] === '(');
  const expr = () => { let a = term(); while (is('+') || is('-')) { const op = T[p++][1]; if (p >= T.length) fail('Something is missing after ' + (op === '-' ? '\u2212' : '+') + '.'); a = ['b', op, a, term()]; } return a; };
  const term = () => { let a = unary(); for (;;) { if (is('*') || is('/') || is('mod')) { const op = T[p++][1]; if (p >= T.length) fail('Something is missing after ' + (op === '*' ? '\u00d7' : op === '/' ? '\u00f7' : 'mod') + '.'); a = ['b', op, a, unary()]; } else if (starts()) a = ['b', '*', a, power()]; else return a; } };
  const unary = () => { if (is('-')) { p++; if (p >= T.length) fail('Something is missing after \u2212.'); return ['u', unary()]; } if (is('+')) { p++; return unary(); } return power(); };
  const power = () => { const a = postfix(); if (is('^')) { p++; if (p >= T.length) fail('The power is missing after ^.'); return ['b', '^', a, unary()]; } return a; };
  const postfix = () => { let a = primary(); for (;;) { if (is('!')) { p++; a = ['fact', a]; } else if (is('%')) { p++; a = ['pct', a]; } else if (is('\u00b0')) { p++; a = ['deg', a]; } else return a; } };
  const close = () => { if (is(')')) p++; else if (p < T.length) fail('A closing bracket is missing.'); };
  const primary = () => {
    const t = T[p]; if (!t) fail('The calculation stops too early.');
    if (t[0] === 'n') { p++; return ['n', t[1], t[2]]; } if (t[0] === 'c') { p++; return ['c', t[1]]; } if (t[0] === 'v') { p++; return ['v', t[1]]; }
    if (t[0] === 'f') { p++; const n = t[1], want = FN[n]; let A = [];
      if (is('(')) { p++; if (is(')')) fail(n + ' needs a value in its brackets.'); A.push(expr()); while (is(',')) { p++; A.push(expr()); } close(); }
      else { if (!T[p]) fail(n + ' needs a value.'); let a = is('-') ? unary() : power(); while (T[p] && (T[p][0] === 'n' || T[p][0] === 'c' || T[p][0] === 'v')) a = ['b', '*', a, power()]; A = [a]; }
      if (want === 1 && A.length !== 1 || want === 2 && A.length !== 2 || want === 3 && A.length > 2) fail(n + ' needs ' + (want === 2 ? 'two values with a comma between them' : want === 3 ? 'one value, or a value & a base' : 'one value') + '.'); return ['f', n, A]; }
    if (is('(')) { p++; if (is(')')) fail('The brackets are empty.'); const a = expr(); close(); return ['g', a]; }
    fail(t[1] === ')' ? 'There is a closing bracket too many.' : 'The sign ' + ({ '*': '\u00d7', '/': '\u00f7' }[t[1]] || t[1]) + ' stands at a wrong place.');
  };
  const tree = expr(); if (p < T.length) fail(is(')') ? 'There is a closing bracket too many.' : 'I cannot read the part after \u201c' + show(tree) + '\u201d.'); return tree;
};

/* ---------- tree -> clean text, to show how the calculation was read ---------- */
const PR = { '+': 1, '-': 1, '*': 2, '/': 2, mod: 2, '^': 4 }, SIGN = { '+': ' + ', '-': ' \u2212 ', '*': ' \u00d7 ', '/': ' \u00f7 ', mod: ' mod ', '^': '^' };
export const show = t => { const k = t[0];
  if (k === 'n') return t[2]; if (k === 'c') return t[1] === 'pi' ? '\u03c0' : t[1] === 'ans' ? 'Ans' : 'e'; if (k === 'v') return t[1]; if (k === 'g') return '(' + show(t[1]) + ')';
  if (k === 'u') return '\u2212' + show(t[1]); if (k === 'pct') return show(t[1]) + ' %'; if (k === 'fact') return show(t[1]) + '!'; if (k === 'deg') return show(t[1]) + '\u00b0';
  if (k === 'f') return (t[1] === 'sqrt' ? '\u221a' : t[1] === 'cbrt' ? '\u221b' : t[1] === 'ncr' ? 'nCr' : t[1] === 'npr' ? 'nPr' : t[1]) + '(' + t[2].map(show).join(', ') + ')';
  const w = (x, right) => { const q = x[0] === 'b' ? PR[x[1]] : x[0] === 'u' ? 3 : 9, me = PR[t[1]]; return q < me || right && q === me && t[1] !== '^' && t[1] !== '+' && t[1] !== '*' ? '(' + show(x) + ')' : show(x); };
  return w(t[2]) + SIGN[t[1]] + w(t[3], 1);
};

/* ---------- exact working: a value is a fraction [top, bottom] or a plain number ---------- */
const isQ = Array.isArray, F = v => isQ(v) ? qnum(v) : v, int = v => isQ(v) && v[1] === 1n, digits = n => n.toString().length;
const ok = v => { if (isQ(v)) { if (digits(v[0]) + digits(v[1]) > 6000) return ok(qnum(v)); return v; } if (Number.isNaN(v)) fail('This has no answer among the real numbers.'); if (!isFinite(v)) fail('The answer is too large to show.'); return v; };
/* small errors of the machine are cut off. Values that are plainly 0, a half or 1 become exact again: sin 30° is 0.5 */
const snap = v => { v = Math.abs(v) < 1e-15 ? 0 : +v.toPrecision(15); return v === 0 || Math.abs(v) === 0.5 || Math.abs(v) === 1 ? [BigInt(v * 2), 2n].map((x, i, A) => i ? (A[0] % 2n === 0n ? 1n : 2n) : (x % 2n === 0n ? x / 2n : x)) : v; };
const factorial = v => { if (!int(v) || v[0] < 0n) fail('The factorial needs a whole number that is not negative.'); if (v[0] > 2000n) fail('This factorial is too large for the page.'); let r = 1n; for (let i = 2n; i <= v[0]; i++) r *= i; return [r, 1n]; };
const choose = (n, r, perm) => { if (!int(n) || !int(r) || r[0] < 0n || n[0] < r[0]) fail((perm ? 'nPr' : 'nCr') + ' needs whole numbers with n not smaller than r.'); if (n[0] > 100000n || r[0] > 5000n && n[0] - r[0] > 5000n) fail('These numbers are too large for the page.'); let k = perm ? r[0] : r[0] < n[0] - r[0] ? r[0] : n[0] - r[0], v = 1n; for (let i = 0n; i < k; i++) { v *= n[0] - i; if (!perm) v /= i + 1n; } return [v, 1n]; };
/* the whole k-th root of a whole number, or null */
const iroot = (n, k) => { if (n < 0n) { if (k % 2 === 0) return null; const r = iroot(-n, k); return r == null ? null : -r; } if (k === 2) { const r = broot(n); return r * r === n ? r : null; } const r = BigInt(Math.round(Math.pow(Number(n), 1 / k))); for (const c of [r - 1n, r, r + 1n]) if (c >= 0n && c ** BigInt(k) === n) return c; return null; };
const powv = (a, b) => {
  if (isQ(a) && int(b)) { const e = b[0], m = e < 0n ? -e : e; if (a[0] === 0n) { if (e < 0n) fail('0 cannot be raised to a negative power: that would divide by 0.'); return e === 0n ? [1n, 1n] : [0n, 1n]; } if (m <= 100000n && (digits(a[0]) + digits(a[1])) * Number(m) < 6000) { const n = a[0] ** m, d = a[1] ** m; return e < 0n ? Q(d, n) : [n, d]; } }
  if (isQ(a) && isQ(b) && b[1] <= 12n && digits(b[0]) < 4) { const k = Number(b[1]), n = iroot(a[0], k), d = iroot(a[1], k); if (n != null && d != null) return powv([n, d], [b[0], 1n]); if (a[0] < 0n && k % 2 === 1) return -Math.pow(-F(a), F(b)) * (b[0] % 2n === 0n ? -1 : 1); }
  return Math.pow(F(a), F(b));
};
const fns = (n, A, env) => {
  const a = A[0], x = F(a), rad = v => env.deg ? v * Math.PI / 180 : v, ang = v => env.deg ? v * 180 / Math.PI : v;
  switch (n) {
    case 'sin': return snap(Math.sin(rad(x))); case 'cos': return snap(Math.cos(rad(x)));
    case 'tan': { const s = F(snap(Math.sin(rad(x)))), c = F(snap(Math.cos(rad(x)))); if (c === 0) fail('tan has no value at this angle.'); return snap(s / c); }
    case 'asin': case 'acos': if (x < -1 || x > 1) fail((n === 'asin' ? 'sin' : 'cos') + '\u207b\u00b9 needs a number from \u22121 to 1.'); return snap(ang(n === 'asin' ? Math.asin(x) : Math.acos(x)));
    case 'atan': return snap(ang(Math.atan(x))); case 'sinh': return Math.sinh(x); case 'cosh': return Math.cosh(x); case 'tanh': return Math.tanh(x);
    case 'ln': case 'log': case 'log2': case 'log10': { if (!(x > 0)) fail('A logarithm needs a number above 0.'); if (n === 'ln') return isQ(a) && a[0] === 1n && a[1] === 1n ? [0n, 1n] : Math.log(x); const b = n === 'log2' ? 2 : A[1] ? F(A[1]) : 10; if (!(b > 0) || b === 1) fail('The base of a logarithm must be above 0 & not 1.'); const v = b === 10 ? Math.log10(x) : b === 2 ? Math.log2(x) : Math.log(x) / Math.log(b), r = Math.round(v); return Math.abs(v - r) < 1e-12 && Math.abs(Math.pow(b, r) - x) <= 1e-12 * x ? [BigInt(r), 1n] : v; }
    case 'sqrt': if (x < 0) fail('A negative number has no square root among the real numbers.'); return powv(a, [1n, 2n]);
    case 'cbrt': return isQ(a) ? powv(a, [1n, 3n]) : Math.cbrt(x);
    case 'root': { const k = A[1]; if (!int(k) || k[0] < 2n || k[0] > 1000n) fail('root(value, n) needs a whole n from 2 on.'); if (x < 0 && k[0] % 2n === 0n) fail('A negative number has no even root among the real numbers.'); return isQ(a) ? powv(a, [1n, k[0]]) : x < 0 ? -Math.pow(-x, 1 / Number(k[0])) : Math.pow(x, 1 / Number(k[0])); }
    case 'abs': return isQ(a) ? [a[0] < 0n ? -a[0] : a[0], a[1]] : Math.abs(x); case 'exp': return Math.exp(x); case 'sign': return [BigInt(Math.sign(x)), 1n];
    case 'floor': case 'ceil': case 'round': { if (!isQ(a)) return Math[n](x); let q = a[0] / a[1]; const r = a[0] - q * a[1]; if (r < 0n) q -= 1n; const rest = a[0] - q * a[1]; if (n === 'ceil' && rest > 0n || n === 'round' && rest * 2n >= a[1]) q += 1n; return [q, 1n]; }
    case 'fact': return factorial(a); case 'ncr': return choose(a, A[1], 0); case 'npr': return choose(a, A[1], 1);
    case 'gcd': case 'lcm': { if (!A.every(int)) fail(n + ' needs whole numbers.'); return [A.map(v => v[0] < 0n ? -v[0] : v[0]).reduce((p, c) => n === 'gcd' ? bgcd(p, c) : p === 0n || c === 0n ? 0n : p / bgcd(p, c) * c), 1n]; }
    case 'min': case 'max': return A.reduce((p, c) => (F(c) < F(p)) === (n === 'min') ? c : p);
  } fail('I do not know ' + n + '.');
};
export const exact = (t, env = {}) => {
  const ev = t => { const k = t[0];
    if (k === 'n') return t[1]; if (k === 'g') return ev(t[1]); if (k === 'c') { if (t[1] === 'ans') { if (env.ans == null) fail('There is no earlier answer yet.'); return env.ans; } return t[1] === 'pi' ? Math.PI : Math.E; }
    if (k === 'v') { const v = env[t[1]]; if (v == null) fail('I do not know the letter ' + t[1] + '.'); return v; }
    if (k === 'u') { const a = ev(t[1]); return isQ(a) ? qneg(a) : -a; } if (k === 'pct') { const a = ev(t[1]); return isQ(a) ? qdiv(a, [100n, 1n]) : a / 100; }
    if (k === 'fact') return factorial(ev(t[1])); if (k === 'deg') { const a = ev(t[1]); return env.deg ? a : F(a) * Math.PI / 180; }
    if (k === 'f') return ok(fns(t[1], t[2].map(ev), env));
    const op = t[1], a = ev(t[2]); let b = ev(t[3]);
    /* 200 + 10 % means 200 & 10 percent of 200 on top, as people say it */
    if ((op === '+' || op === '-') && t[3][0] === 'pct') b = isQ(a) && isQ(b) ? qmul(a, b) : F(a) * F(b);
    if (op === '^') return ok(powv(a, b));
    if (isQ(a) && isQ(b)) { if (op === '+') return ok(qadd(a, b)); if (op === '-') return ok(qsub(a, b)); if (op === '*') return ok(qmul(a, b)); if (b[0] === 0n) fail(op === '/' ? 'Division by 0 has no answer.' : 'mod 0 has no answer.'); if (op === '/') return ok(qdiv(a, b)); const q = qdiv(a, b); let f = q[0] / q[1]; if (q[0] < 0n && f * q[1] !== q[0]) f -= 1n; return ok(qsub(a, qmul(b, [f, 1n]))); }
    const x = F(a), y = F(b); if ((op === '/' || op === 'mod') && y === 0) fail(op === '/' ? 'Division by 0 has no answer.' : 'mod 0 has no answer.');
    return ok(op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x - y * Math.floor(x / y));
  }; return ok(ev(t));
};

/* ---------- a value as text ---------- */
const flt = (x, sig) => { if (x === 0) return '0'; const a = Math.abs(x); if (a >= 1e15 || a < 1e-6) { const [m, e] = x.toExponential(sig - 1).split('e'); return (m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m) + 'E' + (+e); } return String(+x.toPrecision(sig)); };
/* gives { t: the number, exact: nothing was rounded, frac: 'a/b' when the value is a handy fraction } */
export const say = (v, sig = 12) => {
  if (!isQ(v)) return { t: flt(v, sig), exact: false, frac: null };
  const [n, d] = v; if (d === 1n) { const s = n.toString(), neg = s[0] === '-', D = neg ? s.slice(1) : s, L = D.length; if (L <= 36) return { t: s, exact: true, frac: null }; let m = BigInt(D.slice(0, sig)) + (D[sig] >= '5' ? 1n : 0n), e = L - 1; let ms = m.toString(); if (ms.length > sig) { ms = ms.slice(0, sig); e++; } return { t: (neg ? '-' : '') + (ms[0] + '.' + ms.slice(1)).replace(/0+$/, '').replace(/\.$/, '') + 'E' + e, exact: false, frac: null }; }
  const frac = digits(n) <= 15 && digits(d) <= 15 ? n + '/' + d : null; if (qends(v)) { const full = qdec(v, 60); if (full.replace(/^-?0?\.?0*/, '').replace('.', '').length <= sig + 4) return { t: full, exact: true, frac }; } return { t: flt(qnum(v), sig), exact: false, frac };
};

/* ---------- quick working with plain numbers: a function of x for drawings ---------- */
export const fast = (t, env = {}) => {
  const k = env.deg ? Math.PI / 180 : 1, M = { sin: x => Math.sin(x * k), cos: x => Math.cos(x * k), tan: x => { const c = Math.cos(x * k); return Math.abs(c) < 1e-12 ? NaN : Math.sin(x * k) / c; }, asin: x => Math.asin(x) / k, acos: x => Math.acos(x) / k, atan: x => Math.atan(x) / k, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, ln: x => x > 0 ? Math.log(x) : NaN, log: (x, b) => x > 0 ? b == null ? Math.log10(x) : Math.log(x) / Math.log(b) : NaN, log2: x => x > 0 ? Math.log2(x) : NaN, log10: x => x > 0 ? Math.log10(x) : NaN, sqrt: x => x < 0 ? NaN : Math.sqrt(x), cbrt: Math.cbrt, root: (x, n) => x < 0 && n % 2 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n), abs: Math.abs, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, min: Math.min, max: Math.max, fact: x => { if (x < 0 || x > 170 || x % 1) return NaN; let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; }, ncr: (n, r) => { if (r < 0 || r > n || n % 1 || r % 1) return NaN; let v = 1; for (let i = 0; i < Math.min(r, n - r); i++) v = v * (n - i) / (i + 1); return Math.round(v); }, npr: (n, r) => { if (r < 0 || r > n || n % 1 || r % 1) return NaN; let v = 1; for (let i = 0; i < r; i++) v *= n - i; return v; }, gcd: (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, lcm: (a, b) => a * b / M.gcd(a, b) };
  const pw = (a, b) => { if (a < 0 && b % 1) { const d = Math.round(1 / (b % 1)); if (d % 2 && Math.abs(1 / d - Math.abs(b % 1)) < 1e-12) return -Math.pow(-a, b); } return Math.pow(a, b); };
  const c = t => { const q = t[0];
    if (q === 'n') { const v = qnum(t[1]); return () => v; } if (q === 'g') return c(t[1]); if (q === 'c') { const v = t[1] === 'pi' ? Math.PI : t[1] === 'e' ? Math.E : +env.ans || 0; return () => v; } if (q === 'v') return x => x;
    if (q === 'u') { const a = c(t[1]); return x => -a(x); } if (q === 'pct') { const a = c(t[1]); return x => a(x) / 100; } if (q === 'fact') { const a = c(t[1]); return x => M.fact(a(x)); } if (q === 'deg') { const a = c(t[1]); return env.deg ? a : x => a(x) * Math.PI / 180; }
    if (q === 'f') { const A = t[2].map(c), f = M[t[1]]; return A.length === 1 ? x => f(A[0](x)) : A.length === 2 ? x => f(A[0](x), A[1](x)) : x => f(...A.map(g => g(x))); }
    const a = c(t[2]), b = c(t[3]), op = t[1], p = (op === '+' || op === '-') && t[3][0] === 'pct';
    return op === '+' ? p ? x => a(x) * (1 + b(x)) : x => a(x) + b(x) : op === '-' ? p ? x => a(x) * (1 - b(x)) : x => a(x) - b(x) : op === '*' ? x => a(x) * b(x) : op === '/' ? x => { const d = b(x); return d === 0 ? NaN : a(x) / d; } : op === '^' ? x => pw(a(x), b(x)) : x => { const d = b(x), n = a(x); return d === 0 ? NaN : n - d * Math.floor(n / d); };
  }; return c(t);
};

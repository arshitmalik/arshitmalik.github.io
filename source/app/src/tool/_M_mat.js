/* Matrices of exact fractions: the working for the matrix calculator & the solver of linear equations, & the grid of fields to type one in */
import { qadd, qsub, qmul, qdiv, qneg, qread, qstr } from './_M_util.js';
const Z = [0n, 1n], I1 = [1n, 1n], is0 = q => q[0] === 0n;
export const copy = M => M.map(r => r.slice());
/* a grid of typed texts -> fractions. An empty cell counts as 0. null when a cell cannot be read */
export const readM = T => { const M = []; for (const row of T) { const R = []; for (const t of row) { const q = String(t == null ? '' : t).trim() === '' ? Z : qread(t); if (!q) return null; R.push(q); } M.push(R); } return M; };
export const add = (A, B, sub) => A.map((r, i) => r.map((v, j) => sub ? qsub(v, B[i][j]) : qadd(v, B[i][j])));
export const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => qadd(s, qmul(v, B[k][j])), Z)));
export const scale = (A, k) => A.map(r => r.map(v => qmul(v, k)));
export const transpose = A => A[0].map((_, j) => A.map(r => r[j]));
export const ident = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? I1 : Z));
/* the matrix without row i & column j */
export const minor = (A, i, j) => A.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
/* the determinant by expansion along the first row: exact & easy to follow for sizes up to 4 */
export const det = A => { const n = A.length; if (n === 1) return A[0][0]; if (n === 2) return qsub(qmul(A[0][0], A[1][1]), qmul(A[0][1], A[1][0])); return A[0].reduce((s, v, j) => is0(v) ? s : (j % 2 ? qsub : qadd)(s, qmul(v, det(minor(A, 0, j)))), Z); };
/* the matrix of cofactors & its transpose (the adjugate) */
export const cofactors = A => A.map((r, i) => r.map((_, j) => { const d = A.length === 1 ? I1 : det(minor(A, i, j)); return (i + j) % 2 ? qneg(d) : d; }));
export const inverse = A => { const d = det(A); if (is0(d)) return null; return transpose(cofactors(A)).map(r => r.map(v => qdiv(v, d))); };
/* brings a matrix to the reduced row form, one row step at a time. Gives { M, steps: [[words, matrix]], pivots: [column of each pivot] }. cols = how many columns count as unknowns */
export const reduce = (A, cols) => { const M = copy(A), R = M.length, C = cols == null ? M[0].length : cols, steps = [], pivots = []; let r = 0;
  for (let c = 0; c < C && r < R; c++) { let p = -1; for (let i = r; i < R; i++) if (!is0(M[i][c])) { p = i; break; } if (p < 0) continue;
    if (p !== r) { [M[p], M[r]] = [M[r], M[p]]; steps.push(['Swap row ' + (r + 1) + ' & row ' + (p + 1) + ', so that a number that is not 0 stands at the top of column ' + (c + 1) + '.', copy(M)]); }
    if (!(M[r][c][0] === 1n && M[r][c][1] === 1n)) { const k = M[r][c]; M[r] = M[r].map(v => qdiv(v, k)); steps.push(['Divide row ' + (r + 1) + ' by ' + qstr(k) + ', so that its first number becomes 1.', copy(M)]); }
    for (let i = 0; i < R; i++) if (i !== r && !is0(M[i][c])) { const f = M[i][c]; M[i] = M[i].map((v, j) => qsub(v, qmul(f, M[r][j]))); steps.push([(f[0] < 0n ? 'Add ' + qstr(qneg(f)) + ' times row ' + (r + 1) + ' to row ' + (i + 1) : 'Take ' + (f[0] === 1n && f[1] === 1n ? '' : qstr(f) + ' times ') + 'row ' + (r + 1) + ' away from row ' + (i + 1)) + '. This makes column ' + (c + 1) + ' of row ' + (i + 1) + ' zero.', copy(M)]); }
    pivots.push(c); r++; }
  return { M, steps, pivots }; };
export const rank = A => reduce(A).pivots.length;
/* A: rows of [coefficients..., right side]. Gives { kind: 'one' | 'none' | 'many', x: fractions (one), free: indexes of free unknowns (many), M, steps } */
export const solveSys = A => { const n = A[0].length - 1, R = reduce(A, n), bad = R.M.find(row => row.slice(0, n).every(is0) && !is0(row[n])); if (bad) return Object.assign(R, { kind: 'none', bad: R.M.indexOf(bad) }); if (R.pivots.length < n) return Object.assign(R, { kind: 'many', free: Array.from({ length: n }, (_, i) => i).filter(i => !R.pivots.includes(i)) }); return Object.assign(R, { kind: 'one', x: R.pivots.map((c, i) => R.M[i][n]) }); };

/* ---------- pieces of the page ---------- */
/* a matrix as a table with brackets. bar = a line before the last column (for equations) */
export const show = (K, M, bar) => K.h('div.mm-w', { 'data-scroll': '1' }, K.h('table.mm' + (bar ? '.aug' : ''), { role: 'table', 'aria-label': 'Matrix with ' + M.length + ' rows' }, M.map(r => K.h('tr', r.map(v => K.h('td', typeof v === 'string' ? v : qstr(v)))))));
/* a grid of fields that keeps its texts in a hidden store of the kit. get() gives the texts, size(r, c) changes the grid. heads: a text behind each cell, by column */
export const grid = (K, key, rows, cols, first, name, heads) => {
  const store = K.text('', { key, value: JSON.stringify(first) }), box = K.h('div.mg'); let R = 0, C = 0, T = [], I = [];
  const load = () => { try { const o = JSON.parse(store.v); if (Array.isArray(o)) T = o.map(r => Array.isArray(r) ? r.map(String) : []); } catch (e) {} }, save = () => store.set(JSON.stringify(T.slice(0, R).map(r => r.slice(0, C))));
  const build = (r, c) => { R = r; C = c; I = []; box.style.setProperty('--n', c); box.replaceChildren(...Array.from({ length: r }, (_, i) => K.h('div.mg-r', Array.from({ length: c }, (_, j) => { const inp = K.h('input', { type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': name + ', row ' + (i + 1) + ', ' + (heads && heads(j, c) ? heads(j, c).trim().replace(/^[=+ ]+|[=+ ]+$/g, '') || 'right side' : 'column ' + (j + 1)), placeholder: '0' }); inp.value = (T[i] && T[i][j]) || ''; inp.addEventListener('input', () => { (T[i] = T[i] || [])[j] = inp.value; save(); }); inp.addEventListener('focus', () => setTimeout(() => inp.select(), 0)); (I[i] = I[i] || [])[j] = inp; return heads ? K.h('label', inp, K.h('span', heads(j, c))) : inp; })))); };
  load(); build(rows, cols);
  return { el: box, get: () => Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => (T[i] && T[i][j]) || '')), size: (r, c) => { if (r !== R || c !== C) build(r, c); }, sync: () => { const old = JSON.stringify(T.slice(0, R).map(r => r.slice(0, C))); load(); if (JSON.stringify(T.slice(0, R).map(r => r.slice(0, C))) !== old) for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (document.activeElement !== I[i][j]) I[i][j].value = (T[i] && T[i][j]) || ''; }, set: t => { T = t.map(r => r.map(String)); build(R, C); save(); } };
};
export const MCSS = '.mm-w{overflow-x:auto;padding:3px 2px}.mm{border-collapse:separate;border-spacing:0;font:650 16px/1.25 var(--round);font-variant-numeric:tabular-nums;position:relative;margin:2px 6px}.mm td{padding:5px 10px;text-align:center;white-space:nowrap}.mm tr td:first-child{border-left:2.5px solid var(--ink)}.mm tr td:last-child{border-right:2.5px solid var(--ink)}.mm tr:first-child td:first-child{border-top:2.5px solid var(--ink);border-top-left-radius:8px}.mm tr:first-child td:last-child{border-top:2.5px solid var(--ink);border-top-right-radius:8px}.mm tr:last-child td:first-child{border-bottom:2.5px solid var(--ink);border-bottom-left-radius:8px}.mm tr:last-child td:last-child{border-bottom:2.5px solid var(--ink);border-bottom-right-radius:8px}.mm tr:first-child td:not(:first-child):not(:last-child){border-top:2.5px solid transparent}.mm.aug td:last-child{border-left:1.5px dashed var(--soft)}.k-out .mm td{border-color:#fff!important}'
  + '.mg{display:grid;gap:7px;min-width:0}.mg-r{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px;align-items:center}.mg input{width:100%;min-width:0;height:46px;border-radius:12px;border:1.5px solid var(--line);background:var(--wash);text-align:center;font:650 17px/1 var(--round);padding:0 3px;outline-offset:1px}.mg label{display:flex;align-items:center;gap:3px;min-width:0}.mg label span{flex:none;font:700 15px/1 var(--round);color:var(--soft);white-space:pre}';

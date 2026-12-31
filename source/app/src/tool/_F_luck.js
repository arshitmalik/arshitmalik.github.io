/* Fair luck for wheels, dice & draws. The numbers come from the random source of the system, the one that also makes secret keys.
   A plain remainder would make small numbers a little more likely. So numbers above the last full block are thrown away & drawn again */
const T32 = 4294967296, T53 = 9007199254740992;
/* a whole number from 0 to n - 1. next() gives a whole number from 0 to top - 1 */
export const fairOf = (n, next, top = T32) => { n = Math.floor(n); if (!(n >= 1)) return 0; if (n > top) n = top; const lim = top - top % n; let x; do x = next(); while (x >= lim); return x % n; };
let pool = null, at = 0;
/* 32 random bits. They are fetched 256 at a time, because one call for each number would be slow */
export const u32 = () => { if (!pool || at >= pool.length) { pool = new Uint32Array(256); crypto.getRandomValues(pool); at = 0; } return pool[at++]; };
const u53 = () => (u32() >>> 11) * T32 + u32();
export const rnd = n => n <= T32 ? fairOf(n, u32) : fairOf(n, u53, T53);
/* a whole number from a to b, both ends can come */
export const between = (a, b) => a + rnd(b - a + 1);
/* a number from 0 to just below 1 */
export const unit = () => u53() / T53;
export const shuffle = (a, r = rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
export const pick = (a, r = rnd) => a[r(a.length)];
/* k different whole numbers from lo to hi in random order. Every set is equally likely, also when the range is huge */
export const sample = (lo, hi, k, r = rnd) => { const n = hi - lo + 1; k = Math.max(0, Math.min(k, n)); if (n <= 200000 && k * 4 > n) return shuffle(Array.from({ length: n }, (_, i) => lo + i), r).slice(0, k); const S = new Set(); for (let j = n - k; j < n; j++) { const t = lo + r(j + 1); S.add(S.has(t) ? lo + j : t); } return shuffle([...S], r); };
/* luck that comes out the same again for the same word: tickets of one set, the puzzle of one day. Gives r(n) like rnd */
export const seeded = word => { let a = 2166136261; for (let i = 0; i < word.length; i++) a = Math.imul(a ^ word.charCodeAt(i), 16777619); let b = a ^ 0x9e3779b9, c = Math.imul(a, 0x85ebca6b) ^ 0x5bd1e995, d = 1; const next = () => { const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0; return t >>> 0; }; for (let i = 0; i < 20; i++) next(); return n => fairOf(n, next); };

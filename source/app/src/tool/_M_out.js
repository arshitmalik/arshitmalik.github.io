/* A result box whose headline changes with the question. The line at the bottom of a phone follows it */
import { head } from './_M_util.js';
export const result = (K, x = {}) => { const out = K.result(x); out.removeAttribute('title'); out.headline = t => { head(out, t); if (out._again) out._again(); return out; }; return out; };

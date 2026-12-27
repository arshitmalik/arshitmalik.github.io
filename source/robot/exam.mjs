/* Two sums for every day, & 20 hard school questions for a model that is new. The same 20 questions gave the numbers in the app. */
import fs from 'fs'; import { HOSTS, env, request } from './engine.mjs';
export const SUMS = [['What is 17 + 25? Reply with the number only.', /\b42\b/], ['A shirt costs Rs 800. It is sold at 15% discount, & then 5% GST is added. What is the final price in rupees? End with the number only.', /\b714\b/]];
const HARD = JSON.parse(fs.readFileSync(new URL('./questions.json', import.meta.url), 'utf8')), END = ' Finish with one last line in exactly this form: Answer: <number>';
const why = e => e.name === 'AbortError' || e.name === 'TimeoutError' ? 'too slow' : e.code === 'limit' ? 'limit' : e.code === 'empty' ? 'empty answer' : e.status ? 'error ' + e.status : /closed for web pages/.test(e.message) ? 'closed for web pages' : e instanceof TypeError ? 'no connection' : 'error';

/* the wait between two questions: a service that allows only few questions a minute gets only few */
export const gap = h => { const l = (HOSTS[h] || {}).lim; return l && l[0] < 8 ? Math.ceil(l[1] / l[0]) + 500 : 1500; };
export const sums = async (m, sleep) => {
  let good = 0, bad = '', ms = 0, wait = 0, real = ''; for (const [q, want] of SUMS) {
    if (good || bad) await sleep(gap(m.h)); const t = Date.now(); env.S.cool = {}; env.S.use = {};
    try { const r = await request(m, [{ role: 'user', content: q }], { max: 4000, temp: 0, think: !!good && m.tk === 1, signal: AbortSignal.timeout((HOSTS[m.h] || {}).slow ? 120000 : 80000) }); ms = Math.max(ms, Date.now() - t); real = r.id && r.id !== m.m ? r.id : real; if (want.test(r.text.slice(-160))) good++; else bad = 'wrong sum'; } catch (e) { bad = why(e); wait = e.wait || 0; break; }
    /* a service that says "try again in five days" does not really give this model away */
  } const far = bad === 'limit' && wait > 6 * 36e5; return { far, real, s: good === 2 ? 'ok' : good === 1 && bad === 'wrong sum' ? 'half' : bad === 'limit' ? 'limit' : 'bad', why: good === 2 ? '' : bad, ms };
};

const number = t => { t = String(t).replace(/(\d),(?=\d{3})/g, '$1').replace(/\u2212/g, '-').replace(/\*\*|\$/g, ''); let m = [...t.matchAll(/answer\s*:?\s*[^\d-]*(-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/gi)].map(x => x[1]); if (!m.length) m = t.match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) || []; if (!m.length) return null; const z = m[m.length - 1].replace(/\s/g, '').split('/'); return z[1] ? z[0] / z[1] : +z[0]; };
/* right answers out of the answered ones, & the usual time. A service with a tight limit gets half of the questions */
export const exam = async (m, sleep, n = 20, most = 4e5) => {
  let q = 0, qn = 0, miss = 0; const times = [], t0 = Date.now(); for (const x of HARD.slice(0, n)) {
    if (Date.now() - t0 > most) break;
    const t = Date.now(); env.S.cool = {}; env.S.use = {}; try { const r = await request(m, [{ role: 'user', content: x.q + END }], { max: 8000, temp: 0.3, think: true, signal: AbortSignal.timeout(90000) }), v = number(r.text); qn++; if (v != null && Math.abs(v - x.a) <= x.tol + 1e-9) q++; times.push((Date.now() - t) / 1000); miss = 0; } catch (e) { if (++miss > 3) break; }
    await sleep(gap(m.h));
  } times.sort((a, b) => a - b); return qn < 5 ? null : { q, qn, s: Math.round((times[times.length >> 1] || 0) * 10) / 10 };
};

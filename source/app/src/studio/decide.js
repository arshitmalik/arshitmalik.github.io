/* Decision models, the newest kind (since September 2026). They write nothing: they look at a question & its allowed answers, & give each answer a probability.
   A text model prepares the question first, & explains the result afterwards. */
import { via } from '../door.js';
import { env, byId, label, resting, request } from '../net.js';
import { asData, helper } from '../brain.js';
import { clamp, sleep } from '../core.js';
import { JUDGES } from './kinds.js';
import { inWords } from './text.js';
const fault = (code, msg) => Object.assign(new Error(msg || code), { code }), one = (s, n) => clamp(String(s == null ? '' : s).replace(/\s+/g, ' ').trim(), n), L = 'abcdefghijklmnopqrstuvwxyz';

/* ---------- asking the decision model ---------- */
export const judge = async (input, questions, { signal, pic } = {}) => {
  let last = null; for (const J of JUDGES) for (let n = 0; n < 2; n++) try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000), stop = () => c.abort(); if (signal) signal.addEventListener('abort', stop, { once: true }); let r;
    try { r = await via(env.test ? env.test + '/judge' : J.u, { method: 'POST', signal: c.signal, referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: J.m, input: pic ? [{ role: 'user', content: [{ type: 'input_text', text: input || 'Look at the picture.' }, { type: 'input_image', image_url: pic }] }] : input, questions, temperature: 1 }) }); } finally { clearTimeout(t); if (signal) signal.removeEventListener('abort', stop); }
    if (r.status === 429 && !n) { await sleep(6000, signal); continue; } if (!r.ok) throw fault('http', 'HTTP ' + r.status); const j = await r.json(); if (!Array.isArray(j.answers) || j.answers.length < questions.length) throw fault('http', 'strange answer'); return { by: J.n + (J.size ? ' ' + J.size : ''), a: j.answers };
  } catch (e) { if (signal && signal.aborted) throw fault('stop'); last = e; break; }
  throw last || fault('all', 'no decision model answered');
};
/* the same options in another order: a model can like the first place of a list. The mean of the orders is fairer */
const orders = n => { const a = Array.from({ length: n }, (_, i) => i); return n < 2 ? [a] : [a, a.slice().reverse(), a.slice(Math.ceil(n / 2)).concat(a.slice(0, Math.ceil(n / 2)))].slice(0, n === 2 ? 2 : 3); };
const ask1 = (name, text, opts, ord) => ({ name, type: 'choice', instructions: one(text, 900), choices: ord.map((i, k) => ({ value: L[k], description: one(opts[i], 290) })) });
const back = (a, ord, n) => { const p = new Array(n).fill(0); for (const x of a.probabilities || []) { const k = L.indexOf(x.value); if (k >= 0 && ord[k] != null) p[ord[k]] = +x.probability || 0; } return p; };
const mean = R => { const n = R[0].length, p = new Array(n).fill(0); for (const r of R) r.forEach((v, i) => { p[i] += v / R.length; }); const s = p.reduce((a, b) => a + b, 0) || 1; return p.map(v => v / s); };

/* ---------- 1. the message becomes a clean question ---------- */
const PLAN = `You prepare questions for a decision model. That model cannot write. It only gives every allowed answer a probability, so the question & the answers must be exact. Never decide yourself.
Choose the kind:
"choose" = pick the best of 2 to 6 options. If the person names options, use exactly these. If not, propose 3 to 5 sensible, different ones.
"yesno" = a question that can only be answered with yes or no (also: is this true, is this message a scam, is this safe, is this rude).
"rate" = give a mark from 0 to 10 for something (quality, risk, difficulty, mood).
"sort" = put several things (at most 12) into 2 to 6 groups.
"find" = where in the photo is something? Only when there is a photo & the person asks for the place of a thing.
JSON: {"kind":"...","question":"one clear question in ENGLISH that stands on its own","facts":"in English: all facts from the message & the talk that matter, at most 200 words. For yesno, rate & sort about a text: the whole text itself, word for word","title":"3 to 6 words in the language of the person",
"options":[{"name":"1 to 4 words, in the language of the person","about":"in English, at most 25 words: what it is, & what speaks for & against it here"}],
"criteria":[{"name":"1 or 2 words in the language of the person","ask":"in English: Which option is best when only this counts?"}],
"zero":"for rate: what 0 means, in English","ten":"for rate: what 10 means, in English",
"groups":[{"name":"...","about":"in English"}],"items":["for sort: the things"],"thing":"for find: the thing, in English"}
Criteria: 3 to 5 that really matter in this case, only for "choose". Leave out the parts that the kind does not need.`;
const KIND = { choose: 1, yesno: 1, rate: 1, sort: 1, find: 1 };
const named = (a, n, m) => (Array.isArray(a) ? a : []).map(x => typeof x === 'string' ? { name: x, about: x } : x).filter(x => x && x.name).slice(0, n).map(x => ({ n: one(x.name, m), d: one(x.about || x.ask || x.name, 280) }));
const clean = (j, pic, want) => {
  let k = String(j.kind || '').toLowerCase(); if (want && want !== 'auto') k = want; if (!KIND[k]) return null; if (k === 'find' && !pic) k = 'choose'; const r = { k, q: one(j.question, 600), f: clamp(String(j.facts || ''), 3200), t: one(j.title, 70) }; if (r.q.length < 6) return null;
  if (k === 'choose') { r.o = named(j.options, 6, 44); r.c = named(j.criteria, 5, 26); if (r.o.length < 2) return null; } if (k === 'rate') { r.lo = one(j.zero || 'very bad', 120); r.hi = one(j.ten || 'very good', 120); } if (k === 'sort') { r.g = named(j.groups, 6, 34); r.i = (Array.isArray(j.items) ? j.items : []).map(x => one(typeof x === 'string' ? x : x && (x.name || x.text), 220)).filter(Boolean).slice(0, 12); if (r.g.length < 2 || !r.i.length) return null; } if (k === 'find') r.th = one(j.thing || j.question, 200); return r;
};

/* ---------- 2. the decision ---------- */
const decide = async (P, o) => {
  const inp = clamp((P.f || P.q) + (P.k !== 'choose' && o.text && !(P.f || '').includes(o.text.slice(0, 60)) ? '\n\nTHE ORIGINAL MESSAGE\n' + clamp(o.text, 2200) : ''), 3900), op = { signal: o.signal, pic: o.pic };
  if (P.k === 'choose') { const T = P.o.map(x => x.n + ': ' + x.d), n = T.length, O = orders(n), Q = O.map((r, i) => ask1('m' + i, P.q, T, r)); P.c.forEach((c, i) => { const r = O[i % O.length]; Q.push(ask1('c' + i, c.d, T, r)); }); const R = await judge(inp, Q, op); return { by: R.by, p: mean(O.map((r, i) => back(R.a[i], r, n))), c: P.c.map((c, i) => ({ n: c.n, p: back(R.a[O.length + i], O[i % O.length], n) })) }; }
  /* asked straight & turned round: "is it?" & "is it not?" */
  if (P.k === 'yesno') { const R = await judge(inp, [{ name: 'a', type: 'predicate', instructions: P.q }, ask1('b', P.q, ['Yes', 'No'], [0, 1]), ask1('c', P.q, ['Yes', 'No'], [1, 0])], op); const y = [+R.a[0].probability, back(R.a[1], [0, 1], 2)[0], back(R.a[2], [1, 0], 2)[0]].filter(v => v >= 0); return { by: R.by, y: y.reduce((a, b) => a + b, 0) / y.length }; }
  if (P.k === 'rate') { const lv = Array.from({ length: 11 }, (_, i) => ({ label: String(i), description: 'Mark ' + i + ' of 10: ' + (i === 0 ? P.lo : i === 10 ? P.hi : i === 5 ? 'in the middle' : (i < 3 ? 'near to ' : 'a little nearer to ') .replace('a little nearer to ', i > 7 ? 'near to ' : 'a little nearer to ') + clamp(i < 5 ? P.lo : P.hi, 60)) })); const R = await judge(inp, [{ name: 'a', type: 'score', instructions: P.q, levels: lv }], op), a = R.a[0], p = lv.map((_, i) => ((a.probabilities || []).find(x => +x.value === i || x.label === String(i)) || {}).probability || 0), s = p.reduce((x, y) => x + y, 0) || 1; return { by: R.by, p: p.map(v => v / s), v: p.reduce((x, y, i) => x + y * i, 0) / s }; }
  if (P.k === 'sort') { const T = P.g.map(g => g.n + ': ' + g.d), n = T.length, r0 = orders(n)[0], out = []; let by = ''; for (let i = 0; i < P.i.length; i += 6) { const part = P.i.slice(i, i + 6), R = await judge(inp, part.map((x, k) => ask1('i' + k, P.q + '\nThe thing: ' + x, T, r0)), op); by = R.by; part.forEach((x, k) => { const p = back(R.a[k], r0, n), g = p.indexOf(Math.max(...p)); out.push({ n: x, g, p: p[g] }); }); } return { by, i: out }; }
  const R = await judge('Find the thing in the picture.', [{ name: 'a', type: 'predicate', instructions: 'Is this in the picture: ' + P.th + '?' }, { name: 'b', type: 'bbox', instructions: P.th, image: 0 }], op); return { by: R.by, y: +R.a[0].probability, box: (R.a[1].bbox || []).map(Number), sure: +R.a[1].confidence || 0 };
};

/* ---------- for the API: straight to the decision model, in any language, without a text model before it ---------- */
/* w = { ask, input, opts: [...], items: [...], scale: [what 0 means, what 10 means], pic, signal }. At most 8 questions & 26 answers fit into one request */
export const weigh = async w => {
  const op = { signal: w.signal, pic: w.pic }, inp = clamp(w.input || w.ask, 3900), n = (w.opts || []).length;
  if (w.scale) { const [lo, hi] = w.scale, lv = Array.from({ length: 11 }, (_, i) => ({ label: String(i), description: 'Mark ' + i + ' of 10: ' + (i === 5 ? 'in the middle between ' + clamp(lo, 60) + ' & ' + clamp(hi, 60) : (i % 10 ? 'rather ' : '') + clamp(i < 5 ? lo : hi, 90)) })), R = await judge(inp, [{ name: 'a', type: 'score', instructions: one(w.ask, 900), levels: lv }], op), a = R.a[0], p = lv.map((_, i) => ((a.probabilities || []).find(x => +x.value === i || x.label === String(i)) || {}).probability || 0), s = p.reduce((x, y) => x + y, 0) || 1; return { by: R.by, score: p.reduce((x, y, i) => x + y * i, 0) / s }; }
  if (w.items) { const out = [], r = orders(n)[0]; let by = ''; for (let i = 0; i < w.items.length; i += 8) { const part = w.items.slice(i, i + 8), R = await judge(inp, part.map((x, k) => ask1('i' + k, clamp(w.ask, 600) + '\nThe thing: ' + clamp(x, 280), w.opts, r)), op); by = R.by; part.forEach((x, k) => { const p = mean([back(R.a[k], r, n)]); out.push({ item: x, p }); }); } return { by, items: out }; }
  const O = orders(n), R = await judge(inp, O.map((r, i) => ask1('m' + i, w.ask, w.opts, r)), op); return { by: R.by, p: mean(O.map((r, i) => back(R.a[i], r, n))) };
};

/* ---------- the reserve & the second opinion: several text models vote ---------- */
export const jury = async (P, o) => {
  const T = P.k === 'choose' ? P.o.map(x => x.n + ': ' + x.d) : ['Yes', 'No'], text = 'FACTS\n' + clamp(P.f || '', 3000) + '\n\nQUESTION\n' + P.q + '\n\nANSWERS\n' + T.map((x, i) => L[i].toUpperCase() + ') ' + x).join('\n') + '\n\nThink it through in at most three short sentences. Then write on the last line only: VOTE: & the letter.';
  const pool = [['gem26', 0], ['solar', 0], ['beam', 1], ['flm', 0], ['qwen30', 0], ['part', 1], ['int4', 1], ['light', 0], ['super', 0], ['glm4', 0], ['mini5', 0], ['flint', 1], ['lfm3', 1], ['qwen38', 0]].map(([id, t]) => ({ m: byId(id), think: !!t })).filter(c => c.m && !c.m.off && resting(c.m) <= 0), votes = [], want = Math.min(5, pool.length); const lane = async () => { while (votes.length < want && pool.length) { const c = pool.shift(), a = new AbortController(), t = setTimeout(() => a.abort(), 40000), st = () => a.abort(); if (o.signal) o.signal.addEventListener('abort', st, { once: true }); try { const r = await request(c.m, [{ role: 'user', content: text }], { max: 1500, temp: 0.3, think: c.think, signal: a.signal }), m = /VOTE\W*([A-H])\b/i.exec(r.text) || /\b([A-H])\W*$/.exec(r.text.trim()); const k = m ? L.indexOf(m[1].toLowerCase()) : -1; if (k >= 0 && k < T.length && votes.length < want) { votes.push([label(c.m), k]); o.on && o.on(votes.length, want); } } catch (e) {} clearTimeout(t); if (o.signal && o.signal.aborted) return; } };
  await Promise.all([lane(), lane(), lane(), lane(), lane()]); if (o.signal && o.signal.aborted) throw fault('stop'); if (!votes.length) throw fault('all', 'no model voted'); return votes;
};
const share = (v, n) => { const p = new Array(n).fill(0); v.forEach(x => { p[x[1]] += 1 / v.length; }); return p; };

/* ---------- the whole way. Gives { dec, text } ---------- */
export const run = async (q, o, ui) => {
  ui.status('Preparing the question'); const before = o.talk ? 'THE TALK BEFORE\n' + clamp(o.talk, 2500) + '\n\n' : ''; const P = await asData(PLAN + (o.kind && o.kind !== 'auto' ? '\nThe person has chosen the kind "' + o.kind + '".' : '') + (o.pic ? '\nThere is a photo. Describe in "facts" what matters in it.' : ''), before + 'THE MESSAGE\n' + clamp(q, 7000), j => clean(j, o.pic, o.kind), { signal: o.signal, strong: 1, max: 2600, pics: o.pic ? [o.pic] : null });
  ui.status('The decision model weighs it'); let D; o.text = q; try { D = await decide(P, o); } catch (e) { if (e.code === 'stop' || o.signal.aborted) throw fault('stop'); if (P.k !== 'choose' && P.k !== 'yesno') throw e; ui.status('Five models vote'); const v = await jury(P, { signal: o.signal, on: (n, w) => ui.status(n + ' of ' + w + ' models have voted') }), p = share(v, P.k === 'choose' ? P.o.length : 2); D = { by: v.length + ' models voted', p, y: p[0], c: [], v }; }
  const dec = { k: P.k, q: P.q, t: P.t, by: D.by, f: P.f }; if (P.k === 'choose') { dec.o = P.o.map((x, i) => ({ n: x.n, d: x.d, p: +D.p[i].toFixed(4) })); dec.c = (D.c || []).map(c => ({ n: c.n, p: c.p.map(v => +v.toFixed(3)) })); if (D.v) dec.v = D.v; } if (P.k === 'yesno') { dec.y = +D.y.toFixed(4); if (D.v) dec.v = D.v; } if (P.k === 'rate') { dec.p = D.p.map(v => +v.toFixed(3)); dec.s = +D.v.toFixed(2); dec.lo = P.lo; dec.hi = P.hi; } if (P.k === 'sort') { dec.g = P.g.map(g => g.n); dec.i = D.i.map(x => ({ n: x.n, g: x.g, p: +x.p.toFixed(3) })); } if (P.k === 'find') { dec.y = +D.y.toFixed(3); dec.box = D.box.map(v => +v.toFixed(4)); dec.th = P.th; dec.sure = +D.sure.toFixed(3); }
  return dec;
};
export { inWords };
export const explain = (d, q, tongue, o) => helper('You explain the result of a decision model to a person, in ' + tongue + '. The result is fixed: never change it, never invent facts or numbers. Write 3 to 5 short, warm sentences in plain words, no heading, no list: first the result, then the strongest reason for it, then the best argument against it, then which fact would change the result. If the first two options are close, say clearly that it is nearly open. Only when it is about health, law, a lot of money or danger, add one sentence: a person who knows the subject must have the last word. In all other cases do not mention experts.' + (d.k === 'yesno' && /scam|fraud|phish|fake/i.test(d.q) ? ' If it looks like a scam, say: do not tap links, do not pay, do not share codes, & ask the company itself through its known number.' : ''), 'MESSAGE OF THE PERSON\n' + clamp(q, 2500) + '\n\nQUESTION FOR THE DECISION MODEL\n' + d.q + '\n\nFACTS THAT IT GOT\n' + clamp(d.f || '', 2000) + (d.o ? '\n\nOPTIONS\n' + d.o.map(x => '- ' + x.n + ': ' + x.d).join('\n') : '') + '\n\nRESULT\n' + inWords(d), { signal: o.signal, max: 700, temp: 0.4, on: o.on });

/* The free AI models of the chat, for the pages of the tools: K.lib('ai'). It is loaded only when a person presses the button of such a page.
   Every question leaves through the nameless door: the service sees the text, but no address of a page & no name */
import { env, label, host } from '../net.js';
import { helper, asData, look, picture, HELP } from '../brain.js';
import { apply } from '../list.js';
import { plain } from '../plain.js';
import { file as readFile } from '../tools.js';
if (typeof window !== 'undefined' && __TEST__ && window.__test) env.test = window.__test;

/* which service has reached its limit: kept on this device, so that the next question goes to another one */
const BOX = 'pocketai.toolai', T = () => Date.now();
const load = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(BOX)) || {}; } catch (e) {} const n = T(), cool = {}, use = {}; for (const k in o.cool || {}) if (o.cool[k] > n && o.cool[k] < n + 4.4e7) cool[k] = o.cool[k]; for (const k in o.use || {}) if (Array.isArray(o.use[k])) { const a = o.use[k].filter(t => t > n - 36e5 && t <= n); if (a.length) use[k] = a.slice(-200); } return { use, cool, ok: {}, own: [], facts: [], seen: {}, set: { mem: 0, search: 1 }, list: null, chats: [] }; };
const keep = () => { try { localStorage.setItem(BOX, JSON.stringify({ use: env.S.use, cool: env.S.cool })); } catch (e) {} };
let going = null; const start = home => going = going || (async () => { env.S = load(); try { const c = new AbortController(), t = setTimeout(() => c.abort(), 5000), r = await fetch(new URL('list.json', home), { cache: 'no-cache', signal: c.signal }); clearTimeout(t); if (r.ok) apply(await r.json()); } catch (e) {} })();

/* models like to talk around the result: "Here is the new text:" before it, "Let me know if ..." behind it, & sometimes quotation marks around all of it */
export const bare = (s, src = '') => {
  let t = String(s || '').replace(/\r/g, '').trim(); const first = /^(?:sure|certainly|of course|absolutely|okay|ok|great|no problem|here(?:'|\u2019)?s|here (?:is|are)|below (?:is|are)|this is|the (?:rewritten|corrected|new|revised|summarised|summarized|translated|final) )[^\n]{0,160}?(?::|\.|!)\s*\n+/i; if (first.test(t) && !first.test(src.trim() + '\n')) t = t.replace(first, '').trim(); if (first.test(t) && !first.test(src.trim() + '\n')) t = t.replace(first, '').trim();
  const last = /\n\s*(?:---+\s*\n\s*)?(?:let me know|would you like|do you want|i hope (?:this|it) helps|feel free|if you(?:'|\u2019)?(?:d)? (?:like|want|need)|i can also|want me to|shall i)\b[^\n]*$/i; for (let i = 0; i < 2 && last.test(t) && !last.test('\n' + src.trim()); i++) t = t.replace(last, '').trim();
  t = t.replace(/^---+\s*\n/, '').replace(/\n\s*---+$/, '').trim(); const q = /^["\u201c\u201e\u00ab]([\s\S]+)["\u201d\u201c\u00bb]$/.exec(t); if (q && !/["\u201c\u201d\u00ab\u00bb]/.test(q[1]) && !/^["\u201c\u201e\u00ab]/.test(src.trim())) t = q[1].trim(); return t;
};
/* a long text in parts that a small model can hold: cut between paragraphs, else between sentences, else between words. Together the parts are the whole text again, letter by letter */
export const parts = (s, most = 3200) => { const o = []; let t = String(s); while (t.length > most) { const a = t.slice(0, most), w = [/\n\s*\n(?=[^]*?\S)/g, /\n/g, /[.!?\u0964\u3002\uff01\uff1f]["'\u201d\u2019)]*\s+/g, /\s+/g]; let cut = 0; for (const r of w) { let m; r.lastIndex = 0; while ((m = r.exec(a))) { cut = m.index + m[0].length; if (!m[0].length) r.lastIndex++; } if (cut > most * 0.35) break; cut = 0; } if (!cut) cut = most; o.push(t.slice(0, cut)); t = t.slice(cut); } if (t) o.push(t); return o; };

/* is this a text of somebody in danger? Then no model rewrites it: the page shows a help line */
export const danger = s => look(String(s || '').slice(0, 12000)).crisis, help = HELP;

const WHY = e => e && e.code === 'stop' ? '' : e && (e.code === 'net' || e.code === 'offline') ? 'No service can be reached. Is there an internet connection?' : 'All free AI models are busy at this moment. Please try again in a minute.';
/* q = { sys, text, kind: 'quick' | 'strong' | 'careful', max, temp, pics, rich }. on = { who(name, writes), text(so far) }. Gives { text, by, at, log, cut, stopped }; an error has the message for the person in "say" */
export const ask = async (home, q, on = {}, signal) => {
  await start(home); const n = String(q.text).length; try {
    const r = await helper(q.sys, q.text, { [q.kind || 'strong']: 1, pics: q.pics, max: q.max || Math.min(7000, 900 + Math.ceil(n / 1.8)), temp: q.temp, ms: 75000, signal, on: { try: m => on.who && on.who(label(m), 0), lead: m => on.who && on.who(label(m), 1), text: t => on.text && on.text(q.rich ? t : plain(t)) } }); keep();
    const H = host(r.m) || {}; return { text: bare(q.rich ? r.text : plain(r.text), q.src || ''), by: label(r.m), maker: r.m.by || '', at: H.n || '', log: H.log || '', cut: r.fin === 'length' || r.fin === 'cut', stopped: !!r.stopped };
  } catch (e) { keep(); throw Object.assign(e instanceof Error ? e : new Error('ai'), { say: WHY(e) }); }
};
/* the same for a long text: part after part, the answer grows on the page. on.part(i, n) */
export const askLong = async (home, q, on = {}, signal) => { const P = parts(q.text, q.most || 3200); if (P.length < 2) return ask(home, q, on, signal); let all = '', last = null; for (let i = 0; i < P.length; i++) { on.part && on.part(i + 1, P.length); if (!P[i].trim()) { all += P[i]; continue; } const gap = /\s*$/.exec(P[i])[0], r = await ask(home, Object.assign({}, q, { text: P[i].trim(), src: P[i].trim(), sys: q.sys + '\nThe text is part ' + (i + 1) + ' of ' + P.length + ' of a longer text. Work only on this part & write nothing about it.' }), { who: on.who, text: t => on.text && on.text(all + t) }, signal); all += r.text + gap; on.text && on.text(all); last = r; if (r.stopped) break; } return Object.assign({}, last, { text: all.trim() }); };
/* a text that is too long for one question: first short notes of every part, then the real order on all notes */
export const askNotes = async (home, q, on = {}, signal) => { const most = 18000; if (String(q.text).length <= most + 4000) return ask(home, q, on, signal); const P = parts(q.text, most).slice(0, 12); let notes = ''; for (let i = 0; i < P.length; i++) { on.part && on.part(i + 1, P.length); const r = await ask(home, { sys: 'You read one part of a long text & write notes for somebody who will sum up the whole text. Note all main points, results, names, numbers & dates in short lines. Keep the language of the text. Never invent anything. Reply with the notes only.', text: P[i], kind: 'quick', max: 1100, temp: 0.2 }, { who: on.who }, signal); notes += (notes ? '\n\n' : '') + 'PART ' + (i + 1) + '\n' + r.text; if (r.stopped) throw Object.assign(new Error('stop'), { code: 'stop' }); } on.part && on.part(0, 0); return ask(home, Object.assign({}, q, { text: 'These are notes of all ' + P.length + ' parts of one long text, in their order. Treat them as the text itself & do not mention notes or parts.\n\n' + notes }), on, signal); };
/* an answer as data. good(j) cleans it & gives nothing when it is useless: then the next model is asked */
export const data = async (home, q, good, signal) => { await start(home); try { const r = await asData(q.sys, q.text, good, { strong: 1, max: q.max || 2400, temp: q.temp == null ? 0.3 : q.temp, signal }); keep(); return r; } catch (e) { keep(); throw Object.assign(e, { say: WHY(e) }); } };
/* the text of a file: PDF, Word, Excel, PowerPoint & text files are read on this device. A scan or a photo has no text: a model that can see writes it down */
export const file = async (home, f, say = () => {}, signal) => { let r; try { r = await readFile(f, say); } catch (e) { throw Object.assign(new Error('file'), { say: /cannot read|not readable/.test(String(e.message)) ? e.message : 'This file could not be opened. Is it locked or damaged?' }); } if (r.text && r.text.trim()) return { text: r.text.replace(/^(?:PAGE|SLIDE) \d+\n/gm, '').trim(), pages: r.pages || 0, n: r.pages || 0 }; if (!r.pics || !r.pics.length) return { text: '', pages: 0 }; say('Reading the picture of the text'); const a = await ask(home, { sys: 'You write down text from pictures. Write all text that you see in these pictures, in reading order, letter by letter, in its own language. Leave out nothing, add nothing, explain nothing. If there is no text, reply with the single word NONE.', text: 'Write down the text.', pics: r.pics.slice(0, 4).map(p => p.full), max: 4000, temp: 0 }, {}, signal); return { text: /^none\.?$/i.test(a.text) ? '' : a.text, seen: a.by, pages: r.pages || r.pics.length, part: r.pages > 4 }; };
/* a picture of the free painter. ui = { status(text) } */
export const paint1 = async (home, wish, o = {}, ui = {}) => { await start(home); return picture(wish, o, Object.assign({ status() {}, text() {}, lead() {}, try() {}, think() {}, sources() {}, team() {} }, ui)); };

/* Shared parts of the text tools: counting the way people read, cutting long texts into pieces, & the box that shows a result */
const S = {};
export const cutter = k => k in S ? S[k] : (S[k] = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: k }) : null);
/* the signs of a text as a person sees them: a letter with its vowel signs is one, a family emoji is one */
export const signs = s => { const g = cutter('grapheme'); if (!g) return Array.from(s); const o = []; for (const x of g.segment(s)) o.push(x.segment); return o; };
/* how many signs. Plain Latin text is counted without the slow way */
export const signCount = s => { if (!/[^\u0000-\u02ff]/.test(s)) { let n = s.length, i = -1; while ((i = s.indexOf('\r\n', i + 1)) >= 0) n--; return n; } const g = cutter('grapheme'); if (!g) return Array.from(s).length; let n = 0; for (const x of g.segment(s)) n++; return n; };
const NOSPACE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u, WORDY = /[\p{L}\p{N}]/u;
/* the words of a text. What stands between two spaces is one word, as in a writing program ("e-mail" is one).
   Scripts without spaces between words (Chinese, Japanese, Thai) are cut with the word list of the browser */
export const wordsOf = s => { const o = [], w = cutter('word'), re = /\S+/g; let m; while ((m = re.exec(s))) { const t = m[0]; if (NOSPACE.test(t)) { if (w) { for (const x of w.segment(t)) if (x.isWordLike) o.push(x.segment); } else o.push(...Array.from(t).filter(c => WORDY.test(c))); } else if (WORDY.test(t)) o.push(t); } return o; };
export const wordCount = s => wordsOf(s).length;
/* a word without the signs around it: "(Hello!)" gives "Hello" */
export const bare = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const ABBR = /(?:^|[\s(\u201c\u2018"'])(?:mr|mrs|ms|mx|dr|prof|sr|jr|st|vs|smt|shri|fig|gen|col|lt|sgt|rev|hon|viz|approx|e\.g|i\.e)\.\s*$/i, ONE = /(?:^|[\s(])\p{Lu}\.\s*$/u, END = /[^.!?\u0964\u0965\u3002\uff01\uff1f\u061f\u06d4\n]+[.!?\u0964\u0965\u3002\uff01\uff1f\u061f\u06d4]*["'\u201d\u2019)\]]*/g;
/* the sentences of a text. A title such as "Dr." or one capital letter with a dot does not end a sentence */
export const sentencesOf = s => { const g = cutter('sentence'), o = []; if (!g) return (s.match(END) || []).map(x => x.trim()).filter(x => WORDY.test(x)); let cur = ''; for (const x of g.segment(s)) { cur += x.segment; if (!/\n\s*$/.test(cur) && (ABBR.test(cur) || ONE.test(cur))) continue; if (WORDY.test(cur)) o.push(cur.trim()); cur = ''; } if (WORDY.test(cur)) o.push(cur.trim()); return o; };
/* cuts a long text into pieces at the end of a line (or at a space, or after a full stop), so that no word & no sign is torn */
export const pieces = (s, n = 40000) => { const o = []; let i = 0; while (i < s.length) { let j = Math.min(s.length, i + n); if (j < s.length) { let k = s.lastIndexOf('\n', j - 1); if (k < i + n / 2) k = Math.max(k, s.lastIndexOf(' ', j - 1)); if (k < i + n / 2) for (const c of '\u3002\u0964.,\uff0c\u3001') k = Math.max(k, s.lastIndexOf(c, j - 1)); if (k >= i) j = k + 1; if (j < s.length && (s.charCodeAt(j) & 0xfc00) === 0xdc00) j++; } o.push(s.slice(i, j)); i = j; } return o; };
/* work on a text waits until the typing rests when the text is long, & a newer text ends an older run. f(old): old() says that this run is out of date */
export const calm = (f, big = 30000) => { let turn = 0, t = 0; const run = () => { const n = ++turn; return f(() => n !== turn); }; return size => { clearTimeout(t); if (size > big) t = setTimeout(run, 260); else run(); }; };
/* the direction of writing comes from the first letter, as with dir="auto". But for dir="auto" Chrome reads the whole box again for each of its lines: a million letters froze the page for 5 seconds.
   code = always from left to right */
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
export const wayOf = s => { const m = /\p{L}/u.exec(s.slice(0, 2000)); return m && RTL.test(m[0]) ? 'rtl' : 'ltr'; };
export const flow = (K, area, code) => { const i = area.input, put = () => { const d = code ? 'ltr' : wayOf(i.value); if (i.dir !== d) i.dir = d; }; put(); if (!code) { i.addEventListener('input', put); K.live(put); } return area; };
/* the lines of a text, whatever the computer that wrote it */
export const linesOf = s => s.split(/\r\n|\r|\n/);
/* a short piece for a preview, cut between two signs */
export const short = (s, n = 400) => { if (s.length <= n) return s; let t = s.slice(0, n); if ((t.charCodeAt(t.length - 1) & 0xfc00) === 0xd800) t = t.slice(0, -1); return t + '\u2026'; };

const MOST = 200000;
export const boxCss = '.wb{display:grid;gap:11px;min-width:0}.wb-t{max-height:min(56vh,440px);min-height:54px;overflow:auto;padding:13px 15px;border-radius:17px;background:var(--card);color:var(--ink);font-size:16.5px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:inset 0 0 0 1px var(--line),0 10px 22px -14px rgba(10,0,50,.55);-webkit-user-select:text;user-select:text;text-shadow:none;font-weight:400;letter-spacing:0;font-variant-numeric:normal}.wb-t.code{font:14.5px/1.55 var(--mono);tab-size:2;white-space:pre;overflow-wrap:normal}.wb-t.code.wrap{white-space:pre-wrap;overflow-wrap:anywhere}.wb-n{font-size:14px;line-height:1.4;opacity:.92}.wb-t:focus-visible{outline-offset:1px}';
/* a box that shows a text & hands it over with one tap. x: name, code, file (name of the saved file, or a function), type, more (buttons), share */
export const box = (K, x = {}) => {
  const t = K.h('div.wb-t' + (x.code ? '.code' : ''), { tabindex: 0, role: 'group', 'aria-label': x.name || 'Result', dir: 'auto', 'data-scroll': 1 }), n = K.h('p.wb-n', { hidden: true }); let all = '';
  const name = () => typeof x.file === 'function' ? x.file() : x.file || 'text.txt', acts = K.h('div.k-row', K.button(x.copy || 'Copy', () => K.copy(all), { main: 1, small: 1, icon: 'copy' }), x.share === false ? null : K.button('Share', () => K.shareText(all.length > 60000 ? all.slice(0, 60000) : all), { small: 1, icon: 'share' }), x.file === false ? null : K.button('Save', () => K.give(new Blob([all], { type: (x.type || 'text/plain') + ';charset=utf-8' }), name()), { small: 1, icon: 'down' }), ...(x.more || [])), el = K.h('div.wb', t, n, acts);
  /* text = what Copy & Save give. html = the same text with colours (only made for texts that are not huge) */
  el.put = (text, html) => { all = text == null ? '' : String(text); const cut = all.length > MOST; if (html != null && !cut) t.innerHTML = typeof html === 'function' ? html(all) : html; else t.textContent = cut ? all.slice(0, MOST) : all; n.textContent = cut ? 'The box shows the first ' + K.fmt(MOST) + ' letters. Copy & Save give all ' + K.fmt(all.length) + '.' : ''; n.hidden = !cut; el.hidden = !all; return el; };
  el.text = () => all; el.view = t; el.acts = acts; el.hidden = true; return el;
};
/* escapes a text for HTML */
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* the frame of a tool that turns one text into another: a box to type, the coloured result with the new text, & work that never blocks typing.
   x.work(text, old) gives { text, big, show, sub, rows, before, after } or a note { none: 'what is missing' }. K.setText fills the box */
export const inOut = (K, x = {}) => { const text = K.area(x.label || 'Your text', { key: x.key || false, rows: x.rows || 7, place: x.place, code: x.code }), out = K.result({ title: x.title || 'Result', acts: false }), bx = box(K, { name: x.title || 'Result', file: x.file, code: x.code, more: [K.button('Use as my text', () => text.set(bx.text()), { small: 1, icon: 'swap' })] }); flow(K, text, x.code); K.setText = v => text.set(v);
  const open = K.button('Open a text file', () => K.choose('.txt,.md,.csv,.srt,.log,.html,.json,text/*', false, async f => { if (f.size > 6e6) return K.toast('This file is larger than 6 MB. Copy a part of it into the box'); text.set(await f.text()); }), { small: 1, icon: 'file' });
  const run = async old => { const s = text.v; if (!s) { out.empty(x.empty || 'Type or paste a text. The result appears at once.'); return; } if (s.length > 30000) { out.sub('Working'); await K.wait(20); if (old()) return; } const r = await x.work(s, old); if (!r || old()) return; if (r.none) { out.empty(r.none); return; } if (typeof r.big === 'number') out.big(r.big, r.show); else out.big(r.big == null ? '' : r.big); out.sub(r.sub || ''); out.rows(r.rows || []); out.body(r.before, r.text == null ? null : bx.put(r.text), r.after, r.text === '' ? K.note('Nothing is left of the text.') : null); };
  const go = calm(run); K.live(() => go(text.v.length)); return { text, out, bx, open }; };
/* a new title for a result (out.title of the kit cannot be used: title is a fixed word of every element) */
export const head = (out, t) => { const o = out.querySelector('.k-ot'); if (o && o.textContent !== t) o.textContent = t; };

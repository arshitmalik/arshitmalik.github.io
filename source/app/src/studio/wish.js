/* What does a message ask for? "keep the arm", "make it longer", "a song about rain please": such wishes go to the right tool, not to a text model that can only write.
   First a quick look without any model: normal talk is never slowed down. Only when a message looks like a wish, a small text model decides. */
import { clamp } from '../core.js';
import { asData } from '../brain.js';
import { codeOf, LANGS, langOf } from './tongue.js';

const TALK = /^\W*(thanks?|thank you|thx|ty|ok(ay)?|nice|great|cool|wow|good( job| work)?|perfect|awesome|amazing|super|lovely|beautiful|haha+|lol|shukriya|dhanyava+d|accha|badhiya|mast|wah)\b[^,;:]{0,30}$/i;
const CHANGE = /\b(again|re-?do|another|one more|new (one|version)|instead|make|change|keep|kept|add|remove|delete|erase|take|put|replace|swap|turn|bring|give|use|without|with|longer|shorter|darker|brighter|lighter|slower|faster|louder|quieter|bigger|smaller|larger|sharper|happier|sadder|missing|lost|cuts?|forgot(ten)?|wrong|fix|repair|restore|less|more|no|not|only|also|too|should|want|need|try|animate|enlarge|upscale|background|colou?rs?|same|do (it|this|that)|let|zoom|move|closer|further|rotate|flip|crop|wide|vertical|square|please|pls|go|continue|further|version|phir|dobara|wapas|hata\w*|laga\w*|badl\w*|bana\w*|aur|bina|chh?ota|bada|lamba|chahiye|kar ?do)\b/i;
const EDIT = /\b(remove|erase|delete|take (out|away|off)|get rid|replace|swap|change|turn|make|put|add|give|re-?colou?r|colou?ri[sz]e|restore|repair|fix|sharpen|brighten|darken|blur|enlarge|upscale|cut|crop|animate|bring|background|cartoon|anime|sketch|painting|3-?d|hata\w*|laga\w*|badl\w*|bana\w*)\b/i;
const SCHOOL = /\b(solve|sums?|equations?|questions?|answers?|explain|translate|read|calculate|summari[sz]e|meaning|homework|exercise|table|list|notes|convert to (kg|cm|usd|rupees|text|words)|what|who|which|where|how|why|kya|kaise|kyu\w*|kaun)\b/i;
const THING = /\b(songs?|music|melody|beats?|tunes?|jingles?|gaana|gana|films?|movies?|reels?|videos?|clips?|animations?|pictures?|images?|photos?|drawings?|paintings?|illustrations?|wallpapers?|logos?|posters?|tasveer|sounds?( effects?)?|sfx|3-?d)\b/i;
const WANT = /\b(make|create|generate|draw|paint|design|compose|render|produce|want|need|love|like|give me|can you|could you|please|pls|let'?s|turn|banao|bana ?do|bana|chahiye)\b/i;
const OTHER = /\b(html|css|svg|python|code|script|program|sql|essay|email|letter|caption|captions|prompt|lyrics|story|poem|summary|recommend|suggest|best|which|list|playlist|review|explain|meaning|difference|history|how (do|does|did|to|can|many|much|long)|what (is|are|was|were|does|do)|who|when|where|why|chart|graph|table|ideas?)\b/i;
/* questions & jobs for a text model, whatever other words they have */
const ASK = /\b(tell me|explain|what (is|are|was|were|does|do)|who (is|was)|how (do|does|did|to|much|many|can i)|can i (use|sell|print)|is (it|this|that) (legal|allowed|safe)|remind me|translate|shopping list|to-?do|quiz|caption|poem|essay|summar\w+)\b/i, DRAW = /^\W*(please\s+|pls\s+|can you\s+|could you\s+)?(draw|paint|sketch)\b(?!.*\b(chart|graph|diagram|table|circuit|structure|map|triangle|circle|line|molecule|flow ?chart|conclusion)\b)/i;
/* pic = a photo comes with the message, prev = what the app made just before */
export const maybe = (x, { pic, prev } = {}) => { const t = String(x || ''); if (!t.trim() || t.length > 400 || TALK.test(t) || /```/.test(t) || ASK.test(t)) return false; if (prev && !pic) return CHANGE.test(t) || DRAW.test(t) || t.length < 140 && !/\?\s*$/.test(t) && langOf(t) !== 'en'; if (pic) return EDIT.test(t) && !SCHOOL.test(t); return (THING.test(t) && WANT.test(t) || DRAW.test(t)) && !OTHER.test(t); };

const NAMES = { picture: 'a new picture painted from words', edit: 'change a photo or picture: add, remove or replace something, another background, colours, light, style', cut: 'cut the main thing out of a photo (the background becomes transparent), or repair such a cut', grow: 'enlarge & sharpen a picture', alive: 'a camera flies through a still photo', video: 'one AI video shot of 5 seconds, from words or from a picture', film: 'a short film with a voice, several pictures & music', music: 'a song or a piece of music', sound: 'one sound effect', three: 'a 3-D object, from words or from a picture', decide: 'compare options in percentages', ahead: 'continue a row of numbers' };
export const DESK = 'You are the switchboard of an app. The app has these makers:\n' + Object.entries(NAMES).map(([k, d]) => k + ' = ' + d).join('\n') + `
You get LAST (what the app made just before & the wish behind it, or "nothing"), PHOTO (yes when a new photo comes with the message) & MESSAGE.
Question: does MESSAGE ask the app to make or change something NOW with one of these makers?
JSON: {"tool":"one of the names, or none","wish":"the wish for the maker, in the language of MESSAGE","from":"last, new or words","set":{}}
"tool":
- MESSAGE changes, repeats, completes or complains about the last result: take the maker that can do it. A change inside a picture is edit. A part that is missing or too much in a cut-out is cut. A film, video, song or sound that should be longer, shorter, sadder, about something else: the same maker again.
- MESSAGE wishes something new from a maker: take that maker.
- none: questions, "I want to know ...", thanks, praise, opinions ("I do not like cats"), normal talk, advice, a text to write (letter, poem, story, caption, lyrics, code), translation, school work, facts, or when you are not sure. A maker costs the person time & a part of a small daily allowance, so it starts only for a clear wish.
"wish": for edit, cut, grow & alive only the change itself. For all others the COMPLETE new wish: everything from the old wish that still counts, with the change worked in. Invent nothing.
"from": last = it is made from the last result; new = from the photo that comes with MESSAGE; words = only from words, a new thing.
"set": only what MESSAGE itself asks for, otherwise {}. Possible: "length":"shorter" or "longer"; "speed":"slower" or "faster"; "music":"no" or "yes"; "voice":"woman", "man" or "no"; "captions":"no" or "yes"; "shape":"wide", "tall" or "square"; "language":"English name of the language that the result should have".`;
const KINDS = { image: 'a picture', video: 'a video', audio: 'a sound', three: 'a 3-D object', text: 'a text with subtitles' }, WHAT = { cut: 'a cut-out of a photo, without the background', grow: 'an enlarged picture', edit: 'a changed photo', pic: 'a picture', picture: 'a picture', alive: 'a living photo (a camera flight)', film: 'a short film', video: 'an AI video', music: 'a song', sound: 'a sound effect', three: 'a 3-D object', decide: 'a decision', ahead: 'a forecast', voice: 'a text read aloud', plain: 'a cut-out on a plain background' };
/* at most 6 seconds: nobody should wait for a small look */
export const wish = async (x, o = {}) => { const c = new AbortController(), stop = () => c.abort(), t = setTimeout(stop, o.ms || 6000); if (o.signal) o.signal.addEventListener('abort', stop, { once: true }); try { return await ask(x, Object.assign({}, o, { signal: c.signal })); } finally { clearTimeout(t); if (o.signal) o.signal.removeEventListener('abort', stop); } };
const ask = async (x, { pic, prev, old, mode, signal }) => {
  const last = prev ? (WHAT[mode] || (prev.made && KINDS[prev.made.k]) || 'something') + (old ? '. The wish was: ' + clamp(old, 500) : '') : 'nothing';
  const j = await asData(DESK, 'LAST: ' + last + '\nPHOTO: ' + (pic ? 'yes' : 'no') + '\nMESSAGE: ' + clamp(x, 400), j => j && typeof j.tool === 'string' && (NAMES[j.tool.toLowerCase()] || /^none$/i.test(j.tool)) ? { tool: j.tool.toLowerCase(), x: clamp(String(j.wish || x).replace(/\s+/g, ' ').trim(), 900), from: String(j.from || '').toLowerCase().trim(), set: j.set && typeof j.set === 'object' && !Array.isArray(j.set) ? j.set : {} } : null, { signal, max: 500, temp: 0.1, ms: 7000 });
  return j && j.tool !== 'none' ? j : null;
};
/* no model answered: only very clear words count then */
export const plainWish = (x, { pic, prev, mode } = {}) => { if (prev && !pic && ['cut', 'plain'].includes(mode) && /\b(keep|kept|missing|lost|cut (off|away)|forgot|wapas|bring back|arms?|hands?|legs?|fing\w+|f[eo][eo]t|hair|ears?|hat)\b/i.test(x)) return { tool: 'cut', x, from: 'last' }; if (prev && !pic && ['cut', 'plain', 'grow', 'edit', 'pic', 'picture'].includes(mode) && /^\W*(please\s+)?(make|add|remove|change|replace|put|give|turn)\b/i.test(x) && /\b(colou?rs?|red|blue|green|yellow|white|black|pink|orange|purple|brown|gr[ea]y|bright\w*|dark\w*|light\w*|background|sky|snow|rain|hat|hair|beard|shirt|dress|smile|glasses|blur\w*|sharp\w*|warm\w*|cold\w*|him|her|them|person|man|woman|car|tree\w*|flower\w*)\b/i.test(x)) return { tool: 'edit', x, from: 'last' }; return null; };
/* small models mix up a few things again & again. Clear words of the person count more */
const SAYS = { film: /\b(film|movie|reel|video|documentary|story|slideshow)s?\b/i, video: /\b(videos?|clips?|animat\w+|mov(e|es|ing))\b/i, music: /\b(songs?|music|tunes?|melody|beats?|sing\w*|jingles?|gaana|gana)\b/i, sound: /\b(sounds?|noises?|sfx)\b/i, three: /\b3-?\s?d\b|\b(object|figure)\b/i };
export const sane = (w, x, { was, pic, english }) => {
  const q = Object.assign({}, w, { set: Object.assign({}, w.set) }), sec = /\b(\d{1,3})\s*(s|secs?|seconds?)\b/i.exec(x), min = /\b(\d{1,2}|one|two|half a)\s*(minutes?|mins?)\b/i.exec(x);
  if (q.tool === 'cut' && pic && /\b(remove|erase|delete|take out|get rid)\b/i.test(x) && !/\b(background|bg|cut|everything (else|but|except))\b/i.test(x)) q.tool = 'edit';
  if (english && !pic && SAYS[was] && SAYS[q.tool] && q.tool !== was && q.from !== 'words' && !SAYS[q.tool].test(x)) q.tool = was;
  if (q.tool === 'film' && (sec || min)) { const n = sec ? +sec[1] : { one: 1, two: 2, 'half a': 0.5 }[min[1].toLowerCase()] * 60 || +min[1] * 60; q.len = n < 33 ? 'short' : n < 58 ? 'normal' : n < 95 ? 'long' : 'longer'; delete q.set.length; }
  /* a small model likes to fill in "no" where nobody asked for anything. A choice counts only when the message has a word for it */
  const S = q.set, need = (k, r) => { if (S[k] != null && !r.test(x)) delete S[k]; }; need('music', /music|musik|musique|m[u\u00fa]sica|soundtrack|tune|silent|mute|gaan[ae]/i); need('captions', /caption|subtitle|untertitel|sous-?titre|subt[i\u00ed]tul|\btext\b|\bwords\b/i); need('voice', /voice|narrat|speak|spoken|\b(wo)?m[ae]n\b|\b(fe)?male\b|girl|boy|silent|mute|\bsing|vocal|instrument|stimme|voix|\bvoz\b|\bvoce\b|aa?wa+z/i);
  if (english) { need('length', /long|short|brief|extend|second|minute|\bsecs?\b|\bmins?\b/i); need('speed', /slow|fast|quick|speed|tempo/i); }
  if (S.language != null) { const c = codeOf(S.language), low = x.toLowerCase(); if (!c || !LANGS[c].some(n => low.includes(n.toLowerCase())) && !(c === 'hi' && /hinglish/.test(low))) delete S.language; }
  if (!q.set.shape && x.length < 90) { const s = /\b(square)\b/i.test(x) ? 'square' : /\b(wide|landscape|horizontal|widescreen|16:9)\b/i.test(x) ? 'wide' : /\b(tall|vertical|upright|portrait (format|mode|shape)|9:16)\b/i.test(x) ? 'tall' : ''; if (s) q.set.shape = s; }
  return q;
};
/* "longer", "without music", "in Spanish": the choices of a tool, only for this one order. was = the choices of the earlier order, st = the normal choices of the person */
const LEN = ['short', 'normal', 'long', 'longer'];
export const choices = (tool, set, was, st) => {
  const r = Object.assign({}, was), g = k => String((set || {})[k] == null ? '' : set[k]).toLowerCase().trim(), now = k => r[k] == null ? st(k) : r[k], step = d => { r.len = LEN[Math.max(0, Math.min(3, LEN.indexOf(now('len')) + d))]; };
  if (tool === 'film') { if (/short/.test(g('length'))) step(-1); if (/long/.test(g('length'))) step(1); if (/^(no|none|off|without)/.test(g('captions'))) r.cap = 0; if (/^(yes|with|on)/.test(g('captions'))) r.cap = 1; if (/wide|land/.test(g('shape'))) r.shape = 'wide'; if (/tall|up|port|square/.test(g('shape'))) r.shape = 'tall'; }
  if (tool === 'video') { if (/wide|land/.test(g('shape'))) r.vshape = 'wide'; if (/tall|up|port|square/.test(g('shape'))) r.vshape = 'tall'; if (/long/.test(g('length'))) r.vlen = Math.min(12, (+now('vlen') || 5) + 4); if (/short/.test(g('length'))) r.vlen = 5; }
  if (tool === 'picture') { const s = /wide/.exec(g('shape')) ? 'wide' : /land/.test(g('shape')) ? 'landscape' : /tall|phone/.test(g('shape')) ? 'tall' : /port|up/.test(g('shape')) ? 'portrait' : /square/.test(g('shape')) ? 'square' : ''; if (s) r.pshape = s; }
  if (['film', 'alive'].includes(tool)) { if (/^(no|none|off|without)/.test(g('music'))) r.tune = 'none'; else if (/^(yes|with|on)/.test(g('music')) && now('tune') === 'none') r.tune = 'auto'; }
  if (['film', 'voice', 'alive'].includes(tool)) { const k = /slow/.test(g('speed')) ? 0.85 : /fast|quick/.test(g('speed')) ? 1.18 : 0; if (k) r.rate = Math.round(Math.max(0.7, Math.min(1.4, (+now('rate') || 1) * k)) * 100) / 100; }
  if (['film', 'voice'].includes(tool)) { const v = g('voice'), cur = String(now('voice')); if (tool === 'film' && /^(no|none|off|without)/.test(v)) r.voice = 'none'; else if (/^(man|male|boy)/.test(v) && !/^M/.test(cur)) r.voice = 'M1'; else if (/^(wom|fem|girl)/.test(v) && !/^F/.test(cur)) r.voice = 'F1'; }
  if (tool === 'music') { if (/^(no|none|off|without)/.test(g('voice'))) r.sing = 0; else if (g('voice')) r.sing = 1; }
  if (['film', 'voice', 'music'].includes(tool)) { const l = codeOf(g('language')); if (l) r.lang = l; }
  return Object.keys(r).length ? r : undefined;
};

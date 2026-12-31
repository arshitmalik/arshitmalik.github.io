/* Writes Latin letters & digits with other signs of Unicode: bold, italic, script, circles & more. Each style is copied with one tap */
import { signs, short } from './_W_text.js';
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', az = AZ.toLowerCase();
/* a style of the maths letters: first sign of A, of a & of 0, plus the letters that have an older place in Unicode */
const M = (name, A, a, d, gaps = {}) => [name, c => { if (gaps[c]) return gaps[c]; const i = AZ.indexOf(c), j = az.indexOf(c), k = '0123456789'.indexOf(c); return i >= 0 && A ? String.fromCodePoint(A + i) : j >= 0 && a ? String.fromCodePoint(a + j) : k >= 0 && d ? String.fromCodePoint(d + k) : c; }];
const table = (name, from, to) => { const F = Array.from(from), T = Array.from(to), m = new Map(F.map((c, i) => [c, T[i]])); return [name, c => m.get(c) || c]; };
const SMALL = '\u1d00\u0299\u1d04\u1d05\u1d07\ua730\u0262\u029c\u026a\u1d0a\u1d0b\u029f\u1d0d\u0274\u1d0f\u1d18\u01eb\u0280\ua731\u1d1b\u1d1c\u1d20\u1d21x\u028f\u1d22', FLIP = '\u0250q\u0254p\u01dd\u025f\u0183\u0265\u1d09\u027e\u029el\u026fuodb\u0279s\u0287n\u028c\u028dx\u028ez', FLIPUP = '\u2200\u15fa\u0186\u15e1\u018e\u2132\u2141HI\u017f\u22ca\u02e5WNO\u0500\u1f49\u1d1aS\u22a5\u2229\u039bMX\u2144Z';
export const STYLES = [
  M('Bold', 0x1D400, 0x1D41A, 0x1D7CE), M('Italic', 0x1D434, 0x1D44E, 0, { h: '\u210e' }), M('Bold italic', 0x1D468, 0x1D482, 0x1D7CE),
  M('Sans', 0x1D5A0, 0x1D5BA, 0x1D7E2), M('Sans bold', 0x1D5D4, 0x1D5EE, 0x1D7EC), M('Sans italic', 0x1D608, 0x1D622, 0x1D7E2), M('Sans bold italic', 0x1D63C, 0x1D656, 0x1D7EC),
  M('Script', 0x1D49C, 0x1D4B6, 0, { B: '\u212c', E: '\u2130', F: '\u2131', H: '\u210b', I: '\u2110', L: '\u2112', M: '\u2133', R: '\u211b', e: '\u212f', g: '\u210a', o: '\u2134' }), M('Bold script', 0x1D4D0, 0x1D4EA, 0x1D7CE),
  M('Old letters', 0x1D504, 0x1D51E, 0, { C: '\u212d', H: '\u210c', I: '\u2111', R: '\u211c', Z: '\u2128' }), M('Bold old letters', 0x1D56C, 0x1D586, 0x1D7CE),
  M('Double line', 0x1D538, 0x1D552, 0x1D7D8, { C: '\u2102', H: '\u210d', N: '\u2115', P: '\u2119', Q: '\u211a', R: '\u211d', Z: '\u2124' }), M('Typewriter', 0x1D670, 0x1D68A, 0x1D7F6),
  M('Circles', 0x24B6, 0x24D0, 0, { 0: '\u24ea', 1: '\u2460', 2: '\u2461', 3: '\u2462', 4: '\u2463', 5: '\u2464', 6: '\u2465', 7: '\u2466', 8: '\u2467', 9: '\u2468' }),
  ['Dark circles', c => { const i = AZ.indexOf(c.toUpperCase()), k = '123456789'.indexOf(c); return i >= 0 ? String.fromCodePoint(0x1F150 + i) : k >= 0 ? String.fromCodePoint(0x2776 + k) : c === '0' ? '\u24ff' : c; }],
  ['Squares', c => { const i = AZ.indexOf(c.toUpperCase()); return i >= 0 ? String.fromCodePoint(0x1F130 + i) : c; }], ['Dark squares', c => { const i = AZ.indexOf(c.toUpperCase()); return i >= 0 ? String.fromCodePoint(0x1F170 + i) : c; }],
  ['Wide', c => { const n = c.codePointAt(0); return c === ' ' ? '\u3000' : n > 32 && n < 127 ? String.fromCodePoint(n + 0xFEE0) : c; }],
  table('Small capitals', az, SMALL), ['Brackets', c => { const j = az.indexOf(c.toLowerCase()), k = '123456789'.indexOf(c); return j >= 0 ? String.fromCodePoint(0x249C + j) : k >= 0 ? String.fromCodePoint(0x2474 + k) : c; }],
  table('High letters', az + AZ + '0123456789+-=()', '\u1d43\u1d47\u1d9c\u1d48\u1d49\u1da0\u1d4d\u02b0\u2071\u02b2\u1d4f\u02e1\u1d50\u207f\u1d52\u1d56q\u02b3\u02e2\u1d57\u1d58\u1d5b\u02b7\u02e3\u02b8\u1dbb\u1d2c\u1d2e\u1d9c\u1d30\u1d31\u1da0\u1d33\u1d34\u1d35\u1d36\u1d37\u1d38\u1d39\u1d3a\u1d3c\u1d3eQ\u1d3f\u02e2\u1d40\u1d41\u2c7d\u1d42\u02e3\u02b8\u1dbb\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207a\u207b\u207c\u207d\u207e'),
  ['Crossed out', c => /\s/.test(c) ? c : c + '\u0336', 1], ['Underlined', c => /\s/.test(c) ? c : c + '\u0332', 1], ['Dots above', c => /[\p{L}\p{N}]/u.test(c) ? c + '\u0308' : c, 1],
  ['Upside down', null]
];
const flip = s => signs(s).reverse().map(c => { const j = az.indexOf(c), i = AZ.indexOf(c); return j >= 0 ? Array.from(FLIP)[j] : i >= 0 ? Array.from(FLIPUP)[i] : ({ '?': '\u00bf', '!': '\u00a1', '.': '\u02d9', ',': '\'', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '&': '\u214b', '_': '\u203e', '1': '\u0196', '2': '\u1105', '3': '\u0190', '4': '\u3123', '5': '\u03db', '6': '9', '7': '\u3125', '9': '6' })[c] || c; }).join('');
/* a text in the style with this name. Signs with marks go sign by sign, so a letter with a vowel sign stays whole */
export const style = (name, s) => { const st = STYLES.find(x => x[0] === name); if (!st) return s; if (!st[1]) return flip(s); return (st[2] ? signs(s) : Array.from(s)).map(st[1]).join(''); };
export const tests = [
  [() => style('Bold', 'Hello 42'), '\ud835\udc07\ud835\udc1e\ud835\udc25\ud835\udc25\ud835\udc28 \ud835\udfd2\ud835\udfd0'], [() => style('Italic', 'hi'), '\u210e\ud835\udc56'], [() => style('Script', 'Be'), '\u212c\u212f'], [() => style('Double line', 'CR7'), '\u2102\u211d\ud835\udfdf'], [() => style('Old letters', 'HZa'), '\u210c\u2128\ud835\udd1e'],
  [() => style('Circles', 'a1Z0'), '\u24d0\u2460\u24cf\u24ea'], [() => style('Wide', 'a b!'), '\uff41\u3000\uff42\uff01'], [() => style('Small capitals', 'fancy x'), '\ua730\u1d00\u0274\u1d04\u028f x'],
  [() => style('Crossed out', 'ab c'), 'a\u0336b\u0336 c\u0336'], [() => style('Crossed out', '\u0928\u092e\u0938\u094d\u0924\u0947').endsWith('\u0947\u0336'), true], [() => style('Upside down', 'Hello!'), '\u00a1oll\u01ddH'],
  [() => style('Bold', '\u0928\u092e\u0938\u094d\u0924\u0947 \u4f60\u597d \ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67'), '\u0928\u092e\u0938\u094d\u0924\u0947 \u4f60\u597d \ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67'], [() => style('Bold', ''), ''],
  [() => STYLES.slice(0, 13).every(([n]) => style(n, AZ + az + '0123456789').normalize('NFKC') === AZ + az + '0123456789'), true],
  [() => ['Circles', 'Wide', 'High letters', 'Brackets'].map(n => style(n, 'abc').normalize('NFKC')), ['abc', 'abc', 'abc', '(a)(b)(c)']]
];
const SAMPLE = 'Hello, world 2026';
export default {
  slug: 'fancy-text-generator', name: 'Fancy text generator', group: 'text', top: 7, icon: '<path d="M5 19 10 5l5 14M7 14h6"/><path d="M17 9.500c1.500-1.500 4-.800 4 1.500V15M21 12.500c-3 0-4.500.800-4.500 2s3 1.800 4.500-.500"/>',
  title: 'Fancy text generator: stylish fonts to copy & paste',
  desc: 'Turn your text into bold, italic, script, circled & other stylish letters that you can paste into a bio, a post or a chat. 24 styles at once, one tap copies.',
  lead: 'Bold, italic, script & circled letters to copy & paste anywhere.',
  words: 'fancy text generator stylish fonts copy paste cool text bio fonts bold italic text cursive letters font changer stylish name nickname',
  how: ['Type your text in English letters.', 'Look at the cards: your text stands there in every style.', 'Tap a card to copy that style, then paste it where you want it.'],
  text: '<h2>These are not fonts</h2><p>A real font changes only how letters are drawn. This page swaps each letter for another sign of Unicode, the world list of all signs, that looks like a bold, slanted or circled letter. Most of them were made for mathematics. So the style travels with the text, also to places where you cannot choose a font.</p><p><b>Please use them with care.</b> A screen reader, the program that reads the screen aloud for people who cannot see it, reads these signs one by one as \u201cmathematical bold capital H\u201d or skips them. Search does not find such words either. Use a style for a short name or one word, & keep important text in normal letters.</p><p>Only the 26 English letters & the digits have such look-alikes. Letters of Hindi, Arabic, Chinese & other scripts stay as they are.</p>',
  faq: [['Where can I paste these letters?', 'Nearly everywhere that takes text: a profile, a post, a chat, a file name. A few websites remove unusual signs or show empty boxes. Old phones may lack some styles, most often the squares & the dark circles.'], ['Why do some letters look different from the rest?', 'Unicode has no look-alike for every letter in every style. Small capitals have no own q & x, the upside down style has only some capitals, & the styles with circles have no small letters in dark. The page then keeps the normal letter.'], ['Can I make Hindi or other scripts fancy?', 'No. Unicode holds these look-alike signs only for English letters & digits. Your Hindi text stays unchanged, & only the lines \u201cCrossed out\u201d, \u201cUnderlined\u201d & \u201cDots above\u201d add a mark to it.'], ['Is a name in these letters safe for a password or a user name?', 'No. Many systems cannot store these signs or change them back to normal letters without telling you. Use normal letters for everything that you must type again.'], ['Is my text sent anywhere?', 'No. The page changes the text in your browser, & nothing is kept.']],
  near: ['case-converter', 'emoji-picker', 'symbol-picker', 'text-repeater', 'reverse-text'],
  css: '.ft-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(236px,1fr));gap:10px}.ft-c{display:grid;gap:5px;align-content:start;min-height:76px;padding:11px 14px 12px;border-radius:18px;background:var(--wash);border:1.5px solid var(--line);transition:transform .14s,border-color .2s,background .2s}.ft-c:active{transform:scale(.97)}.ft-c.on{border-color:var(--c1);background:var(--card)}.ft-c b{font:700 14px/1.2 var(--round);color:var(--soft)}.ft-c span{font-size:19px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}.ft-c.eg span{color:var(--soft)}',
  example: K => K.fields.find(f => f.key === 't').set('Asha Rao 2026'),
  go(K) {
    const text = K.text('Your text', { key: 't', place: SAMPLE, max: 2000, big: 1 }), grid = K.h('div.ft-g'), note = K.note('Screen readers cannot read these letters well. Use them for a name or a word, not for whole sentences.'); let on = null;
    const cards = STYLES.map(([n]) => { const p = K.h('span', { dir: 'auto' }), b = K.h('button.ft-c', { type: 'button', onclick: () => { const s = text.v; if (!s.trim()) return K.toast('Type your text first'); K.copy(style(n, s), n + ' copied'); if (on) on.classList.remove('on'); on = b; b.classList.add('on'); } }, K.h('b', n), p); b._p = p; b._n = n; grid.append(b); return b; });
    K.live(() => { const s = text.v, has = !!s.trim(), cut = short(has ? s : SAMPLE, 120); for (const b of cards) { b._p.textContent = style(b._n, cut); b.setAttribute('aria-label', b._n + (has ? ': copy' : ', example')); b.classList.toggle('eg', !has); } });
    return [K.wide(text, note), K.wide(grid)];
  }
};

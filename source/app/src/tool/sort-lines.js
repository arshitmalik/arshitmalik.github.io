/* Sorts the lines of a list: by the alphabet with numbers in their right order, by length, by number, by the last word, by chance or turned around */
import { inOut, boxCss, linesOf, signCount } from './_W_text.js';
/* a number at the start of a line: "12.5 kg" gives 12.5, "1,250" gives 1250. No number = null */
export const numOf = l => { const m = /^\s*([-+\u2212]?\d[\d,]*(?:\.\d+)?|[-+\u2212]?\.\d+)/.exec(l); return m ? +m[1].replace(/,/g, '').replace('\u2212', '-') : null; };
/* how: az, za, num, len, last (by the last word), rev (turn the list around), mix (rnd gives a whole number below n). o: nocase, blank (empty lines go), unique, lang */
export const sort = (s, how = 'az', o = {}, rnd) => { let L = linesOf(s); if (o.blank) L = L.filter(l => l.trim()); const C = new Intl.Collator(o.lang || undefined, { numeric: true, sensitivity: o.nocase === false ? 'variant' : 'accent', caseFirst: o.nocase === false ? 'upper' : 'false' }), cmp = (a, b) => C.compare(a.trim(), b.trim()), last = l => { const w = l.trim().split(/\s+/); return w[w.length - 1]; };
  if (o.unique) { const seen = new Set(); L = L.filter(l => { const k = o.nocase === false ? l.trim() : l.trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
  if (how === 'az') L.sort(cmp); else if (how === 'za') L.sort((a, b) => cmp(b, a)); else if (how === 'len') { const n = new Map(L.map(l => [l, signCount(l)])); L.sort((a, b) => n.get(a) - n.get(b) || cmp(a, b)); } else if (how === 'num') L.sort((a, b) => { const x = numOf(a), y = numOf(b); return x == null ? y == null ? cmp(a, b) : 1 : y == null ? -1 : x - y || cmp(a, b); }); else if (how === 'last') L.sort((a, b) => C.compare(last(a), last(b)) || cmp(a, b)); else if (how === 'rev') L.reverse(); else if (how === 'mix') for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L.join('\n'); };
const fair = n => { const lim = Math.floor(4294967296 / n) * n; let x; do x = crypto.getRandomValues(new Uint32Array(1))[0]; while (x >= lim); return x % n; };
export const tests = [
  [() => sort('file10\nfile2\nFile1\napple\n\u00c4pfel\nzebra', 'az', { lang: 'en' }), '\u00c4pfel\napple\nFile1\nfile2\nfile10\nzebra'], [() => sort('b\na\nc', 'za', { lang: 'en' }), 'c\nb\na'],
  [() => sort('10 kg\n9 kg\n-2\n1,250\nabc\n3.5', 'num', { lang: 'en' }), '-2\n3.5\n9 kg\n10 kg\n1,250\nabc'], [() => sort('ccc\na\nbb\n\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67', 'len', { lang: 'en' }), '\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67\na\nbb\nccc'],
  [() => sort('Asha Rao\nRavi Kumar\nMeera Iyer', 'last', { lang: 'en' }), 'Meera Iyer\nRavi Kumar\nAsha Rao'], [() => sort('1\n2\n3', 'rev'), '3\n2\n1'], [() => sort('a\nb\nc\nd', 'mix', {}, n => 0), 'b\nc\nd\na'],
  [() => sort('b\n\nA\nb\n a', 'az', { blank: 1, unique: 1, lang: 'en' }), 'A\nb'], [() => sort('b\nB\na\nA', 'az', { nocase: false, lang: 'en' }), 'A\na\nB\nb'],
  [() => sort('\u0916\n\u0915\n\u0917\n\u0905', 'az', { lang: 'hi' }), '\u0905\n\u0915\n\u0916\n\u0917'], [() => sort('', 'az'), ''], [() => numOf('  \u22123.5 C'), -3.5], [() => numOf('x1'), null]
];
export default {
  slug: 'sort-lines', name: 'Sort lines', group: 'text', top: 6, icon: '<path d="M4 6.500h8M4 12h6M4 17.500h4"/><path d="M17 5v14M13.500 15.500 17 19l3.500-3.500"/>',
  title: 'Sort lines: alphabetical order, numbers, length, random',
  desc: 'Put a list in alphabetical order, from A to Z or Z to A. Numbers sort by their value, names by the last word. Also by length, turned around or shuffled.',
  lead: 'A list in alphabetical order, by number, by length or shuffled.',
  words: 'sort lines alphabetical order alphabetize a to z z to a sort list sort names sort numbers random order shuffle list reverse list natural sort kram',
  how: ['Paste your list, one entry in each line.', 'Choose the order: A to Z, Z to A, by number, by length, by the last word, turned around or by chance.', 'Copy the sorted list.'],
  text: '<h2>Numbers in their right order</h2><p>A plain computer sort puts \u201cfile10\u201d before \u201cfile2\u201d, because it compares sign by sign & 1 comes before 2. This page reads the digits as a number, so file2 comes before file10, as people expect.</p><p>The alphabet follows the language of your browser. Letters with marks, such as \u00e9 & \u00e4, stand beside their plain letter & not at the end. Hindi words are sorted in the order of the Hindi alphabet.</p><p>\u201cBy chance\u201d shuffles with the safe chance source of your device, so every order is equally likely. It is fair enough for a draw among friends.</p>',
  faq: [['How do I sort names by the family name?', 'Choose \u201cLast word\u201d. The page then compares the last word of every line, so \u201cAsha Rao\u201d is sorted under R. The lines themselves are not changed.'], ['How are numbers with units sorted?', 'Choose \u201cNumber\u201d. The page reads the number at the start of each line, such as 9 in \u201c9 kg\u201d or 1,250 in \u201c1,250 rupees\u201d, & sorts by its value. Lines without a number go to the end.'], ['Do capital letters come first?', 'No, not by default: apple, Banana & cherry are sorted as in a dictionary. Switch on \u201cCapital letters first\u201d if A must come before a.'], ['Is my list sent anywhere?', 'No. The list is sorted in your browser & is gone when you close the page.']],
  near: ['remove-duplicate-lines', 'text-compare', 'reverse-text', 'text-cleaner'],
  css: boxCss,
  example: K => K.setText('Ravi Kumar\nasha Rao\nMeera Iyer\nfile10.pdf\nfile2.pdf\n\u00c9mile Zola\nZoya Khan\n\nfile1.pdf\nRavi Kumar'),
  go(K) {
    const how = K.pick('Order', [['az', 'A to Z'], ['za', 'Z to A'], ['num', 'Number'], ['len', 'Length'], ['last', 'Last word'], ['rev', 'Turned around'], ['mix', 'By chance']], { key: 'how', chips: 1 }), caps = K.check('Capital letters first', { key: 'caps', hint: 'A before a' }), blank = K.check('Take out empty lines', { key: 'blank', value: 1 }), unique = K.check('Take out double lines', { key: 'uniq' }), again = K.button('Shuffle again', () => K.changed(), { small: 1, icon: 'redo' });
    const io = inOut(K, { label: 'Your list', place: 'One entry in each line', file: 'sorted.txt', work: s => { again.hidden = how.v !== 'mix'; const t = sort(s, how.v, { nocase: !caps.v, blank: blank.v, unique: unique.v }, fair), n = t ? linesOf(t).length : 0; return { big: n, show: v => K.plural(Math.round(v), 'line'), sub: how.v === 'mix' ? 'In an order chosen by chance' : t === s ? 'The list already had this order.' : '', text: t, after: how.v === 'mix' ? K.row(again) : null }; } });
    return [K.form(io.text, K.row(io.open), how, K.h('div', caps, blank, unique)), io.out];
  }
};

/* Turns a text around: sign by sign, word by word or line by line. Letters with vowel signs & emoji stay whole */
import { inOut, boxCss, signs, linesOf } from './_W_text.js';
/* how: 'signs' (the whole text backwards), 'words' (the order of the words in each line), 'each' (each word backwards, the order stays), 'lines' (the order of the lines) */
export const turn = (s, how = 'signs') => { const back = x => signs(x).reverse().join(''), L = s.replace(/\r\n?/g, '\n'); return how === 'lines' ? L.split('\n').reverse().join('\n') : how === 'words' ? L.split('\n').map(l => l.split(/(\s+)/).reverse().join('')).join('\n') : how === 'each' ? L.replace(/\S+/g, back) : L.split('\n').reverse().map(back).join('\n'); };
/* reads the same from both ends? Spaces, signs & capital letters do not count */
export const same = s => { const A = signs(s.normalize('NFC').toLowerCase()).filter(c => /[\p{L}\p{N}]/u.test(c)); return A.length > 1 && A.every((c, i) => c === A[A.length - 1 - i]); };
export const tests = [
  [() => turn('Hello, world!'), '!dlrow ,olleH'], [() => turn('one two  three', 'words'), 'three  two one'], [() => turn('one two', 'each'), 'eno owt'], [() => turn('a\nb\nc', 'lines'), 'c\nb\na'], [() => turn('ab\ncd'), 'dc\nba'],
  [() => turn('\u0928\u092e\u0938\u094d\u0924\u0947'), [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment('\u0928\u092e\u0938\u094d\u0924\u0947')].map(x => x.segment).reverse().join('')], [() => turn('\u0915\u093f\u0924\u093e\u092c'), '\u092c\u0924\u093e\u0915\u093f'],
  [() => turn('a\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67b\ud83d\udc4d\ud83c\udffd'), '\ud83d\udc4d\ud83c\udffdb\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67a'], [() => turn('e\u0301a'), 'ae\u0301'], [() => turn(turn('Mixed \u0645\u0631\u062d\u0628\u0627 \u4f60\u597d text')), 'Mixed \u0645\u0631\u062d\u0628\u0627 \u4f60\u597d text'], [() => turn(''), ''],
  [() => same('A man, a plan, a canal: Panama'), true], [() => same('Hello'), false], [() => same('\u0928\u092f\u0928'), true], [() => same('a'), false]
];
export default {
  slug: 'reverse-text', name: 'Reverse text', group: 'text', top: 5, icon: '<path d="M4 8h13M13.500 4.500 17 8l-3.500 3.500M20 16H7M10.500 12.500 7 16l3.500 3.500"/>',
  title: 'Reverse text: backwards letters, words & lines',
  desc: 'Write a text backwards, turn the order of its words or lines, or flip each word. Hindi letters with vowel signs & emoji stay whole. With a palindrome check.',
  lead: 'A text backwards: by letters, by words or by lines.',
  words: 'reverse text backwards text mirror text flip words reverse words reverse lines reverse string palindrome checker ulta text backward writing',
  how: ['Type or paste your text.', 'Choose what to turn: the letters, the words, each word, or the lines.', 'Copy the turned text.'],
  text: '<h2>Turning without breaking letters</h2><p>A plain computer reverse turns the stored pieces of a text around. That tears an emoji into halves, puts an accent on the wrong letter, & moves a Hindi vowel sign away from its letter. This page turns the text sign by sign as you see it: a letter with its vowel sign, a letter with its accent or a whole family emoji stays one piece.</p><p>A <b>palindrome</b> is a word or a sentence that reads the same from both ends, such as \u201clevel\u201d or \u201cA man, a plan, a canal: Panama\u201d. The page tells you when your text is one. Spaces, signs & capital letters do not count for that.</p>',
  faq: [['What is the difference between the four ways?', '\u201cLetters\u201d writes the whole text backwards. \u201cOrder of words\u201d keeps each word readable but puts the last word first. \u201cEach word\u201d turns every word on its place. \u201cOrder of lines\u201d puts the last line first.'], ['Does it work with Hindi, Arabic & emoji?', 'Yes. Signs that belong together stay together. Arabic & Hebrew are written from right to left, so a turned text can look unusual on the screen, but the order of the signs is exactly turned.'], ['Why would I turn a text?', 'For puzzles & games, to check a palindrome, to turn a list around so the newest line comes first, or to test how a program handles text.'], ['Is my text sent anywhere?', 'No. The text is turned in your browser.']],
  near: ['fancy-text-generator', 'sort-lines', 'case-converter', 'text-repeater'],
  css: boxCss,
  example: K => { K.fields.find(x => x.key === 'how').set('signs'); K.setText('Was it a car or a cat I saw?'); },
  go(K) {
    const how = K.pick('Turn', [['signs', 'Letters'], ['words', 'Order of words'], ['each', 'Each word'], ['lines', 'Order of lines']], { key: 'how', chips: 1 });
    const io = inOut(K, { file: 'reversed.txt', work: s => { const t = turn(s, how.v), p = s.length < 5000 && same(s); return { big: '', sub: p ? 'This text is a palindrome: it reads the same from both ends.' : how.v === 'lines' ? K.plural(linesOf(s).length, 'line') + ' turned around' : '', text: t }; } });
    return [K.form(io.text, K.row(io.open), how), io.out];
  }
};

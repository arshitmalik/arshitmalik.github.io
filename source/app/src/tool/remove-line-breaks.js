/* Joins lines that were cut by a PDF or an e-mail. Paragraphs can stay, & words cut by a hyphen are put together again */
import { inOut, boxCss } from './_W_text.js';
/* how: 'para' = join the lines of each paragraph (an empty line stays a break), 'all' = one single line, 'own' = put the text `put` in place of each break. o.hyphen: "exam-\nple" becomes "example" */
export const join = (s, how = 'para', o = {}) => { let t = s.replace(/\r\n?/g, '\n'), n = (t.match(/\n/g) || []).length; if (o.hyphen) t = t.replace(/([\p{Ll}])[-\u2010\u00ad]\n[ \t]*(?=\p{Ll})/gu, '$1'); const gap = o.put == null ? ' ' : o.put, one = x => x.split('\n').map(l => l.trim()).filter(Boolean).join(how === 'own' ? gap : ' ');
  /* scripts without spaces between words (Chinese, Japanese) are joined without a space */
  const fix = x => x.replace(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]) (?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef])/gu, '$1');
  const out = how === 'para' ? t.split(/\n[ \t]*(?:\n[ \t]*)+/).map(one).filter(Boolean).map(fix).join('\n\n') : how === 'all' ? fix(one(t)) : one(t); return { text: out, gone: n - (out.match(/\n/g) || []).length }; };
export const tests = [
  [() => join('This is a line\nthat was cut by\na PDF.\n\nA new para-\ngraph starts here.', 'para', { hyphen: 1 }).text, 'This is a line that was cut by a PDF.\n\nA new paragraph starts here.'],
  [() => join('a\nb\n\n\nc', 'all').text, 'a b c'], [() => join('a\r\nb\rc', 'all'), { text: 'a b c', gone: 2 }], [() => join('a\nb\n\nc', 'own', { put: ', ' }).text, 'a, b, c'], [() => join('a\nb', 'own', { put: '' }).text, 'ab'],
  [() => join('well-\nknown Self-\nHelp', 'all', { hyphen: 1 }).text, 'wellknown Self- Help'], [() => join('  a  \n   b ', 'para').text, 'a b'], [() => join('\u4f60\u597d\n\u4e16\u754c\u3002\nok', 'all').text, '\u4f60\u597d\u4e16\u754c\u3002 ok'],
  [() => join('\u0928\u092e\u0938\u094d\u0924\u0947\n\u0926\u0941\u0928\u093f\u092f\u093e', 'para').text, '\u0928\u092e\u0938\u094d\u0924\u0947 \u0926\u0941\u0928\u093f\u092f\u093e'], [() => join('', 'para').text, ''], [() => join('one line', 'para').gone, 0], [() => join('a\n \n\t\nb', 'para').text, 'a\n\nb']
];
export default {
  slug: 'remove-line-breaks', name: 'Remove line breaks', group: 'text', top: 6, icon: '<path d="M4 7h16M4 12h11a3 3 0 0 1 0 6h-3"/><path d="M14 15.500 11.500 18l2.500 2.500M4 17h4"/>',
  title: 'Remove line breaks from text copied from a PDF',
  desc: 'Text from a PDF or an e-mail breaks in the middle of sentences. Join the lines again, keep the paragraphs & repair words that a hyphen cut in two.',
  lead: 'Join lines that a PDF or an e-mail cut in the middle of a sentence.',
  words: 'remove line breaks join lines pdf text fix line break remover paragraph enter remove newline delete line breaks text copied from pdf unwrap',
  how: ['Paste the text with the unwanted line breaks.', 'Choose whether paragraphs stay or everything becomes one line.', 'Copy the joined text.'],
  text: '<h2>Why copied text has wrong line breaks</h2><p>A PDF stores every printed line on its own. When you copy a paragraph, each of its lines ends with a break, & a long word that the page cut in two keeps its hyphen. E-mails & old text files often break after about 72 signs.</p><p>\u201cKeep paragraphs\u201d joins the lines of each paragraph with a space & keeps an empty line as the border between paragraphs. \u201cRepair cut words\u201d joins a word only if a small letter stands before the hyphen & the next line starts with a small letter. So \u201cexam-ple\u201d becomes \u201cexample\u201d, but check words such as \u201cwell-known\u201d, which lose their hyphen too.</p>',
  faq: [['How do I keep my paragraphs?', 'Leave \u201cKeep paragraphs\u201d chosen. It needs an empty line between two paragraphs. If your text has none, the page cannot know where a paragraph ends, & joins everything.'], ['Can I put a comma or another sign in place of each break?', 'Yes. Choose \u201cOwn sign\u201d & type what must stand there, for example a comma & a space. That turns a list of lines into one line with commas.'], ['Does it work for Hindi, Chinese & Japanese?', 'Yes. Hindi lines are joined with a space. Chinese & Japanese lines are joined without a space, because these scripts use none between words.'], ['Is my text sent anywhere?', 'No. The lines are joined in your browser.']],
  near: ['text-cleaner', 'find-and-replace', 'word-counter', 'remove-duplicate-lines', 'case-converter'],
  css: boxCss,
  example: K => K.setText('Reading every day makes a mind strong. A per-\nson who reads for twenty minutes before\nschool learns about 1.8 million words\nin a year.\n\nThe second paragraph was also cut\nin the middle of its sentences,\nas every PDF does.'),
  go(K) {
    const how = K.pick('Result', [['para', 'Keep paragraphs'], ['all', 'One single line'], ['own', 'Own sign']], { key: 'how', chips: 1 }), put = K.text('In place of each break', { key: 'put', value: ', ', hint: 'For example a comma & a space' }), hyphen = K.check('Repair cut words', { key: 'hy', value: 1, hint: 'exam- ple becomes example' });
    const io = inOut(K, { file: 'text.txt', work: s => { put.hidden = how.v !== 'own'; const r = join(s, how.v, { hyphen: hyphen.v, put: put.v }); return { big: r.gone, show: n => K.plural(Math.round(n), 'line break') + ' removed', sub: r.gone ? '' : 'The text has no line break that this setting removes.', text: r.text }; } });
    return [K.form(io.text, K.row(io.open), how, put, hyphen), io.out];
  }
};

/* Repeats a text many times, with a new line, a space or an own sign between the copies */
import { box, boxCss, signCount } from './_W_text.js';
const MOST = 2000000;
/* o: sep (what stands between two copies), count (each copy gets its number in front). Stops before the result gets longer than MOST signs. Gives { text, done } */
export const repeat = (s, n, o = {}) => { n = Math.max(0, Math.floor(n) || 0); if (!s || !n) return { text: '', done: 0 }; const sep = o.sep == null ? '\n' : o.sep; if (!o.count) { const fit = Math.max(1, Math.floor((MOST + sep.length) / (s.length + sep.length))), k = Math.min(n, fit); return { text: (s + sep).repeat(k - 1) + s, done: k }; } const P = []; let len = 0, i = 1; for (; i <= n; i++) { const p = i + '. ' + s; len += p.length + sep.length; if (len > MOST && i > 1) break; P.push(p); } return { text: P.join(sep), done: P.length }; };
export const tests = [
  [() => repeat('ab', 3).text, 'ab\nab\nab'], [() => repeat('ab', 3, { sep: '' }).text, 'ababab'], [() => repeat('hi', 2, { sep: ', ', count: 1 }).text, '1. hi, 2. hi'], [() => repeat('x', 0).text, ''], [() => repeat('', 5).text, ''], [() => repeat('x', -3).done, 0], [() => repeat('x', 2.9).text, 'x\nx'],
  [() => repeat('\ud83d\udc4d\ud83c\udffd', 3, { sep: ' ' }).text, '\ud83d\udc4d\ud83c\udffd \ud83d\udc4d\ud83c\udffd \ud83d\udc4d\ud83c\udffd'], [() => repeat('\u0928\u092e\u0938\u094d\u0924\u0947', 2, { sep: ' ' }).text, '\u0928\u092e\u0938\u094d\u0924\u0947 \u0928\u092e\u0938\u094d\u0924\u0947'],
  [() => { const r = repeat('x'.repeat(999), 100000, { sep: '\n' }); return [r.done, r.text.length]; }, [2000, 1999999]], [() => repeat('abc', 1000000, { sep: '' }).done, 666666], [() => repeat('y', 3000000, { sep: '', count: 1 }).text.length <= MOST, true]
];
export default {
  slug: 'text-repeater', name: 'Text repeater', group: 'text', top: 5, icon: '<rect x="4" y="4" width="11" height="11" rx="2.500"/><path d="M9 18.500V19a1.500 1.500 0 0 0 1.500 1.500H18.500A1.500 1.500 0 0 0 20 19v-8A1.500 1.500 0 0 0 18.500 9.500H18M7.500 9.500h4"/>',
  title: 'Text repeater: repeat a word or text many times',
  desc: 'Repeat a word, a sentence or an emoji up to 100,000 times. Each copy on a new line, with a space, a comma or numbered. One tap copies the result.',
  lead: 'Repeat a word, a sentence or an emoji as often as you like.',
  words: 'text repeater repeat text repeat word multiple times copy paste repeat message emoji repeater 1000 times i love you 100 times text multiplier',
  how: ['Type the text to repeat.', 'Set how often & what stands between the copies.', 'Copy the result or share it.'],
  text: '<h2>Good to know</h2><p>The result may be up to 2 million signs long. That is far more than a chat or a form accepts: many chats cut a message after a few thousand signs. The page tells you the length, so you can stay below the limit of the place where you paste it.</p><p>Please do not use repeated text to flood other people with messages.</p>',
  faq: [['How often can I repeat a text?', 'Up to 100,000 times, as long as the result stays below 2 million signs. A longer result would make your phone slow, so the page stops there & tells you how many copies fit.'], ['Can each copy stand on its own line?', 'Yes, that is the first choice. You can also put a space, nothing, or your own text such as a comma between the copies.'], ['Can I number the copies?', 'Yes. Switch on \u201cNumber the copies\u201d & each one starts with 1., 2., 3. & so on.'], ['Is my text sent anywhere?', 'No. The copies are made in your browser.']],
  near: ['lorem-ipsum-generator', 'fancy-text-generator', 'emoji-picker', 'reverse-text'],
  css: boxCss,
  example: K => { const f = k => K.fields.find(x => x.key === k); f('t').set('Happy birthday! \ud83c\udf82'); f('n').set(12); f('sep').set('\n'); f('count').set(1); },
  go(K) {
    const text = K.area('Text to repeat', { key: 't', rows: 3, value: 'I will do my homework.' }), n = K.num('How often', { key: 'n', value: 10, slider: [1, 500, 1], whole: 1, min: 1, max: 100000 }), sep = K.pick('Between the copies', [['\n', 'New line'], [' ', 'Space'], ['', 'Nothing'], ['own', 'Own text']], { key: 'sep', chips: 1 }), own = K.text('Own text between the copies', { key: 'own', value: ', ' }), count = K.check('Number the copies', { key: 'count' }), out = K.result({ title: 'Result', acts: false }), bx = box(K, { name: 'The repeated text', file: 'repeated.txt' }); text.input.dir = 'auto';
    K.live(() => { own.hidden = sep.v !== 'own'; const s = text.v, k = Math.round(n.v); if (!s) { out.empty('Type the text to repeat.'); return; } if (!(k >= 1)) { out.empty('Type how often, from 1 to 100,000.'); return; } const r = repeat(s, k, { sep: sep.v === 'own' ? own.v : sep.v, count: count.v }); out.big(r.done, v => K.plural(Math.round(v), 'copy', 'copies')); out.sub(K.plural(r.text.length > 20000 ? r.text.length : signCount(r.text), 'sign') + (r.done < k ? '. Only ' + K.fmt(r.done) + ' of ' + K.fmt(k) + ' copies fit into 2 million signs.' : '')); out.body(bx.put(r.text)); });
    return [K.form(text, n, sep, own, count), out];
  }
};

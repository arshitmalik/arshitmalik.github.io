/* Takes double lines out of a list & tells which lines were there more than once */
import { inOut, boxCss, linesOf } from './_W_text.js';
/* o: nocase, trim (spaces around do not count), keep ('first' | 'last'), mode ('unique' = each line once, 'once' = only lines that came one time, 'dups' = only lines that came more often), blank (empty lines stay) */
export const dedupe = (s, o = {}) => { const L = linesOf(s), key = l => { let k = o.trim ? l.trim().replace(/\s+/g, ' ') : l; if (o.nocase) k = k.toLowerCase(); return k.normalize('NFC'); }, M = new Map(); L.forEach((l, i) => { if (!l.trim() && o.blank !== false) return; const k = key(l), e = M.get(k); if (e) { e.n++; e.last = i; } else M.set(k, { n: 1, first: i, last: i, t: l }); });
  const keep = L.map((l, i) => { if (!l.trim() && o.blank !== false) return true; const e = M.get(key(l)); return o.mode === 'once' ? e.n === 1 : (o.mode === 'dups' ? e.n > 1 : true) && i === (o.keep === 'last' ? e.last : e.first); }), out = L.filter((_, i) => keep[i]), twice = [...M.values()].filter(e => e.n > 1).sort((a, b) => b.n - a.n || a.first - b.first);
  return { text: out.join('\n'), lines: L.length, left: out.length, gone: L.length - out.length, twice: twice.map(e => [e.t, e.n]) }; };
export const tests = [
  [() => dedupe('a\nb\na\nc\nb\na').text, 'a\nb\nc'], [() => dedupe('a\nb\na\nc\nb\na', { keep: 'last' }).text, 'c\nb\na'], [() => dedupe('a\nb\na\nc\nb\na').twice, [['a', 3], ['b', 2]]], [() => dedupe('a\nb\na\nc', { mode: 'once' }).text, 'b\nc'], [() => dedupe('a\nb\na\nc', { mode: 'dups' }).text, 'a'],
  [() => dedupe('Apple\napple \n APPLE', { nocase: 1, trim: 1 }).text, 'Apple'], [() => dedupe('Apple\napple').gone, 0], [() => dedupe('x\n\ny\n\nx\n').text, 'x\n\ny\n\n'], [() => dedupe('x\n\ny\n\nx\n', { blank: false }).text, 'x\n\ny'],
  [() => dedupe('\u00e9\ne\u0301\n\u0928\u092e\u0938\u094d\u0924\u0947\n\u0928\u092e\u0938\u094d\u0924\u0947').left, 2], [() => dedupe('a\r\na\r\nb').text, 'a\nb'], [() => dedupe('').gone, 0],
  [() => dedupe(Array.from({ length: 50000 }, (_, i) => 'line ' + i % 1000).join('\n')).left, 1000]
];
export default {
  slug: 'remove-duplicate-lines', name: 'Remove duplicate lines', group: 'text', top: 6, icon: '<path d="M4 6h16M4 10.500h16M4 15h10"/><path d="M15.500 16.500l4 4M19.500 16.500l-4 4"/>',
  title: 'Remove duplicate lines from a list or text',
  desc: 'Paste a list & get every line only once. See which lines were double & how often. Capital letters & spaces can be ignored. For e-mails, names & numbers.',
  lead: 'Every line of your list only once, with a count of the doubles.',
  words: 'remove duplicate lines duplicates dedupe unique lines delete repeated lines list cleaner duplicate remover double entries email list unique values',
  how: ['Paste your list, one entry in each line.', 'Choose whether capital letters & spaces around an entry count as a difference.', 'Copy the clean list. Below it you see which entries were there more than once.'],
  text: '<h2>What counts as the same line</h2><p>Without any switch two lines are the same only if every sign matches. With \u201cIgnore capitals\u201d the lines Apple & apple are the same. With \u201cIgnore spaces around\u201d a space at the start or the end & double spaces do not count, which helps with lists copied from a table.</p><p>The order of your list stays. The page keeps the first place where an entry stands, or the last one if you choose so.</p>',
  faq: [['Does the order of my list change?', 'No. The lines stay in their order. Only the later copies of a line are taken out. To sort the list too, use the tool \u201cSort lines\u201d.'], ['Can I see only the entries that were double?', 'Yes. Choose \u201cOnly the doubles\u201d to get each entry that stood there more than once. \u201cOnly single ones\u201d gives the entries that stood there exactly one time.'], ['How long may the list be?', 'Hundreds of thousands of lines work. The page needs a moment for a very long list.'], ['Is my list sent anywhere?', 'No. The list is cleaned in your browser & is gone when you close the page. So it is safe for addresses & phone numbers.']],
  near: ['sort-lines', 'text-compare', 'text-cleaner', 'find-and-replace', 'remove-line-breaks'],
  css: '#tool>.k-out{position:static}' + boxCss,
  example: K => K.setText('asha@example.com\nravi@example.com\nAsha@example.com \nmeera@example.com\nravi@example.com\nravi@example.com\njohn@example.com'),
  go(K) {
    const mode = K.pick('Keep', [['unique', 'Each line once'], ['dups', 'Only the doubles'], ['once', 'Only single ones']], { key: 'mode', chips: 1 }), nocase = K.check('Ignore capitals', { key: 'nc', value: 1, hint: 'Apple = apple' }), trim = K.check('Ignore spaces around', { key: 'tr', value: 1 }), last = K.check('Keep the last copy, not the first', { key: 'last' }), wide = K.wide();
    const io = inOut(K, { label: 'Your list', place: 'One entry in each line', file: 'list.txt', work: s => { const r = dedupe(s, { nocase: nocase.v, trim: trim.v, keep: last.v ? 'last' : 'first', mode: mode.v }); wide.replaceChildren(...(r.twice.length ? [K.more(K.plural(r.twice.length, 'entry', 'entries') + ' stood there more than once', K.table(['Entry', 'Times'], r.twice.slice(0, 300).map(([t, n]) => [t.trim() || '(empty)', K.fmt(n)])))] : [])); return { big: r.gone, show: n => K.plural(Math.round(n), 'line') + ' taken out', sub: K.fmt(r.left) + ' of ' + K.fmt(r.lines) + ' lines are left', text: r.text }; } });
    return [K.form(io.text, K.row(io.open), mode, K.h('div', nocase, trim, last)), io.out, wide];
  }
};

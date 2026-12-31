/* Takes the text out of a PDF: as joined paragraphs in the order of reading (columns, lists & tables are understood) or as lines of the page. Hindi, Arabic & other scripts come out in true letters. All on the device */
import { stem, pages } from './_P_file.js';
import { CSS as UI, progress, nice } from './_P_ui.js';
import { CSS as PG, PDF, locker, openPdf, demoPdf } from './_P_pdf.js';
import { words } from './_P_text.js';
import { reader } from './_P_read.js';
import { layout, pack, plainOf, asLines } from './_P_layout.js';
import { repeated } from './_P_docx.js';

/* letters for the tests, each half as wide as it is high */
const put = (t, x, y) => [...t].map((u, i) => ({ u, x0: x + i * 5, x1: x + i * 5 + 5, y0: y, y1: y, s: 10, a: 0, f: 'f', c: '#000000' })), one = (G, keep) => { const p = layout({ G, pics: [], paths: [] }, 400, 500); return keep ? asLines(p.S) : plainOf(pack(p.blocks, new Set())); }, col = (T, x) => T.flatMap((t, i) => put(t, x, 60 + i * 14));
/* page marks between the pages. L = [[number of the page, text], ...] */
export const joinPages = (L, marks) => L.map(([n, t]) => (marks ? '--- Page ' + n + ' ---\n' : '') + t).join('\n\n').trim();
export const tests = [[() => one([...put('Second line', 20, 64), ...put('First line', 20, 50)], true), 'First line\nSecond line'], [() => one([...put('Name', 20, 50), ...put('Price', 220, 50), ...put('Bread', 20, 64), ...put('40', 220, 64)], true), 'Name' + ' '.repeat(36) + 'Price\nBread' + ' '.repeat(35) + '40'],
  [() => one([...put('A long line that ends with a word like extra-', 20, 50), ...put('ordinary must be mended in the middle of it.', 20, 64), ...put('New part', 20, 100)]), 'A long line that ends with a word like extraordinary must be mended in the middle of it.\n\nNew part'],
  [() => one([...col(['The left side of the page', 'tells the first half of a', 'story, line after line, &', 'the reader goes on down.'], 20), ...col(['Then the right side comes', 'with the second half of it', 'until the story ends, as it', 'does in every newspaper.'], 220)]), 'The left side of the page tells the first half of a story, line after line, & the reader goes on down.\n\nThen the right side comes with the second half of it until the story ends, as it does in every newspaper.'],
  [() => joinPages([[1, 'a'], [2, 'b']], true), '--- Page 1 ---\na\n\n--- Page 2 ---\nb'], [() => words('Hello, world! It\u2019s 5 km.'), 5]];

export default {
  slug: 'pdf-to-text', name: 'PDF to text', group: 'pdf', top: 7, icon: '<path d="M7 3.500h7l4.500 4.500v10.500a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM14 3.500V8h4.500"/><path d="M8.500 12h7M8.500 14.500h7M8.500 17h4"/>',
  title: 'PDF to text: copy the text out of a PDF file',
  desc: 'Take the text out of a PDF to copy it or save it as TXT. Joins paragraphs, reads columns, works with Hindi & Arabic. Free. The file stays on your device.',
  lead: 'The text of your PDF, ready to copy or to save.',
  words: 'pdf to text extract text from pdf pdf to txt copy text pdf se text nikalna convert pdf text file get words from pdf hindi',
  near: ['pdf-to-word', 'image-to-text', 'pdf-to-jpg', 'word-counter'],
  how: ['Choose your PDF.', 'Choose if paragraphs shall be joined for editing, or if every line shall stay as on the page.', 'Copy the text, or save it as a TXT file.'],
  faq: [['Is my PDF uploaded?', 'No. Your browser reads the text on your own device.'],
    ['Why do I get no text from my PDF?', 'Then the PDF is a scan: its pages are photos of paper, & photos hold no letters. The tool tells you so. The tool \u201cImage to text\u201d can read such pages: first turn them into pictures with \u201cPDF to JPG\u201d.'],
    ['What is the difference between the two ways?', '\u201cJoined paragraphs\u201d puts the lines of a paragraph together, mends words that were split with a hyphen & reads the left column before the right one. That is right when you want to edit the text. \u201cAs on the page\u201d keeps every line & the gaps in it, which is right for tables, forms & poems.'],
    ['Do tables stay tables?', 'With \u201cJoined paragraphs\u201d the fields of a row are parted by a tab, so you can paste them into Excel or Google Sheets. With \u201cAs on the page\u201d they stand below each other, with gaps of spaces.'],
    ['Does it work for Hindi, Arabic & other scripts?', 'Yes, when the PDF holds real text. Many PDF files store joined letters in a broken order: copying from a PDF reader then gives wrong words. This tool looks for the true text beside them. A few old files use a private order of letters: there the text is wrong in every program, also here.'],
    ['Can page numbers be left out?', 'Yes. With \u201cLeave out headers & footers\u201d the lines that come back on every page are taken out, together with the page numbers.']],
  css: UI + PG + '#tool>.k-out{position:static}',
  go(K) {
    let S = null, T = '', turn = 0, R = null; const lock = locker(K), P = progress(K), out = K.result({ title: 'Text', link: false, acts: false }), box = K.area('', { key: false, read: 1, rows: 16, place: 'The text appears here' }), how = K.pick('Lines', [['para', 'Joined paragraphs'], ['keep', 'As on the page']], { key: 'how', chips: 1 }), marks = K.check('Mark where a page starts', { key: 'marks', value: 1 }), bare = K.check('Leave out headers & footers', { key: 'bare', value: 1, hint: 'Lines & page numbers that come back on every page' }), only = K.text('Only these pages', { key: false, place: 'all, or 1-3, 8' }); box.input.setAttribute('aria-label', 'The text of the PDF');
    /* one time through the file gives both kinds of text; the switches only choose between them */
    const read = async () => { const my = ++turn; if (!S) return; let L = Array.from({ length: S.n }, (_, i) => i); if (only.v.trim()) { const r = pages(only.v, S.n); if (r.bad) { R = null; box.input.value = ''; return out.empty(r.bad); } L = [...new Set(r.parts.flat())].sort((a, b) => a - b); }
      R = null; out.big('Reading').sub(S.name).rows([]).body(P); P.start('Reading page ' + (L[0] + 1)); const res = { L: [], want: L.length, empty: 0 }, dict = new Set();
      try { const rd = await reader(K, S); for (const [j, i] of L.entries()) { if (my !== turn) return; if (P.off) break; if (j % 3 === 0) { P.set(j / L.length, 'Reading page ' + (i + 1) + (L.length > 1 ? ', ' + (j + 1) + ' of ' + L.length : '')); await K.wait(0); } let p; try { p = await rd.page(i); } catch (e) { console.warn(e); res.L.push({ no: i + 1, keep: '', blocks: [], H: 800 }); res.empty++; continue; } const keep = [asLines(p.S), ...p.side].filter(Boolean).join('\n\n'); if (!keep.trim()) res.empty++; res.L.push({ no: i + 1, keep, blocks: pack(p.blocks, dict), side: p.side, H: p.H }); p.pg.cleanup(); } }
      catch (e) { if (my !== turn) return; P.done(); console.warn(e); out.big('Not read').sub(nice(e)); return; }
      if (my !== turn) return; P.done(); /* lines that come back on most pages: known from the paragraphs, taken out of both kinds of text */ const Q = res.L.map(p => ({ blocks: p.blocks.map(b => b), H: p.H })), hf = repeated(Q), gone = new Map(); for (const h of [...hf.header, ...hf.footer]) h.on.forEach(i => { if (!gone.has(i)) gone.set(i, []); gone.get(i).push(h.p.text); });
      const small = t => t.replace(/\d+/g, '#').replace(/\s+/g, ' ').trim(); res.L.forEach((p, i) => { p.short = Q[i].blocks; const G = (gone.get(i) || []).map(small); let l = p.keep.split('\n'); if (G.length) { const cut = k => { if (G.includes(small(l[k] || ''))) l[k] = null; }; for (let k = 0; k < 4; k++) { cut(k); cut(l.length - 1 - k); } } p.bare = l.filter(x => x != null).join('\n').replace(/^\n+|\n+$/g, ''); }); res.head = gone.size > 0; R = res; paint(); };
    const paint = () => { if (!R) return; const no = bare.v && R.head; T = joinPages(R.L.map(p => [p.no, how.v === 'keep' ? (no ? p.bare : p.keep) : [plainOf(no ? p.short : p.blocks), ...(p.side || [])].filter(Boolean).join('\n\n')]), marks.v && S.n > 1); const plain = T.replace(/^--- Page \d+ ---$/gm, ''), n = words(plain); /* not with set(): that would call this again & again */ if (box.input.value !== T) { box.input.value = T; box.input.scrollTop = 0; }
      if (!n) { out.big('No text').sub('This PDF is a scan: its pages are pictures. Turn them into pictures with \u201cPDF to JPG\u201d & read them with \u201cImage to text\u201d.').rows([]); return out.body(); }
      out.big(n, v => K.plural(Math.round(v), 'word')).sub(K.fmt(plain.replace(/\s/g, '').length) + ' letters on ' + K.plural(R.L.length, 'page') + (R.L.length < R.want ? '. Stopped before the end' : '') + (R.empty ? '. ' + K.plural(R.empty, 'page') + ' without text: probably scanned' : '')); out.body(K.row(K.button('Copy all', () => K.copy(T), { main: 1, icon: 'copy' }), K.button('Save as TXT', () => K.give(new Blob(['\ufeff' + T.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }), stem(S.name) + '.txt'), { icon: 'down' })), P); };
    const soon = K.debounce(read, 350); let sig = '', seen = '';
    const add = async F => { const f = [].concat(F)[0]; try { const o = await openPdf(K, f, lock); if (S) S.doc.destroy(); S = o; only.set(''); sig = ''; K.changed(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e), 5000); } };
    K.take = add; K.live(() => { if (!S) return out.empty('Choose a PDF.'); const s = [S.name, S.size, only.v].join(); if (s !== sig) { sig = s; if (only.v) soon(); else read(); } else { const w = [how.v, marks.v, bare.v].join(); if (w !== seen) { seen = w; paint(); } } }); K.stop(() => { turn++; if (S) S.doc.destroy(); }); K.sample = async () => add(await demoPdf(K, 2, 'Example'));
    return [K.drop(add, { accept: PDF, label: 'Choose a PDF' }), lock, K.form(how, marks, bare, only), out, K.wide(box)];
  },
  example: K => K.sample()
};

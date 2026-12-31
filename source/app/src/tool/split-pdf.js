/* Cuts one PDF into several: named pages, tapped pages, every page, every few pages, or parts below a size. All on the device */
import { pages, pagesText, stem } from './_P_file.js';
import { CSS as UI, progress, once, row, giveAll, nice } from './_P_ui.js';
import { CSS as PG, PDF, locker, openPdf, thumbs, lazy, card, pdflib, load, takePages, bytesOf, pdfBlob, demoPdf } from './_P_pdf.js';

/* which pages go into which new file. Pages are counted from 0. mode: name (o.text), tap (o.sel), each, every (o.k pages) */
export const plan = (mode, n, o = {}) => {
  if (mode === 'each') return Array.from({ length: n }, (_, i) => [i]);
  if (mode === 'every') { const k = Math.max(1, Math.floor(o.k) || 1), R = []; for (let i = 0; i < n; i += k) R.push(Array.from({ length: Math.min(k, n - i) }, (_, j) => i + j)); return R; }
  if (mode === 'tap') return o.sel && o.sel.length ? [o.sel.slice().sort((a, b) => a - b)] : [];
  if (mode === 'name') { const r = pages(o.text, n); return r.bad ? [] : r.parts; } return [];
};
export const partName = (name, L, n) => stem(name) + (L.length === n ? ' copy' : ' page' + (L.length > 1 ? 's ' : ' ') + pagesText(L)) + '.pdf';
export const tests = [[() => plan('every', 7, { k: 3 }), [[0, 1, 2], [3, 4, 5], [6]]], [() => plan('each', 3), [[0], [1], [2]]], [() => plan('name', 10, { text: '1-2, 9-' }), [[0, 1], [8, 9]]], [() => plan('tap', 9, { sel: [5, 1, 3] }), [[1, 3, 5]]], [() => plan('name', 4, { text: '6' }), []], [() => partName('My file.pdf', [0, 1, 2, 6], 9), 'My file pages 1-3, 7.pdf'], [() => plan('every', 5, { k: 0 }).length, 5]];

export default {
  slug: 'split-pdf', name: 'Split PDF', group: 'pdf', top: 8, icon: '<path d="M6 3.500h12v6.500H6zM6 14h12v6.500H6z"/><path d="M3.500 12h2M8 12h2M12.500 12h2M17 12h3.500"/>',
  title: 'Split PDF: take pages out or cut a PDF into parts',
  desc: 'Take pages out of a PDF, cut it into single pages, equal parts or parts below a size in MB. Free, without an account. The file never leaves your device.',
  lead: 'Take pages out of a PDF, or cut it into several smaller files.',
  words: 'split pdf extract pages separate pdf cut pdf divide pdf pages alag karna remove pages pdf splitter by size mb',
  near: ['merge-pdf', 'organize-pdf', 'compress-pdf', 'pdf-to-jpg'],
  how: ['Choose your PDF. You see all its pages as small pictures.', 'Say how to cut: name pages such as 1-3, 8-, tap pages, or choose parts of equal length or below a size.', 'Press \u201cSplit & save\u201d. One file is saved as a PDF, several files as one ZIP.'],
  faq: [['Is my PDF uploaded?', 'No. The pages are cut in your browser on your own device. Nothing is sent anywhere.'],
    ['How do I write the pages?', 'Write single pages & ranges with commas: 1-3, 5, 8-. Every part between two commas becomes one new file. \u201c8-\u201d means from page 8 to the end, \u201clast\u201d is the last page, \u201codd\u201d & \u201ceven\u201d work too.'],
    ['What is \u201cparts below a size\u201d for?', 'E-mail & many forms accept only files up to a certain size. Type the limit in MB, & the PDF is cut into as few parts as possible that all stay below it.'],
    ['Does the quality change?', 'No. Pages are copied as they are: text stays text & pictures stay sharp. Only bookmarks & links to pages that are no longer in the file are removed.'],
    ['Can I split a locked PDF?', 'Yes, when you know its password. The tool asks for it. The new files have no password.']],
  css: UI + PG,
  go(K) {
    let S = null, sel = new Set(), made = null; const see = lazy(K), lock = locker(K), P = progress(K), grid = K.h('div.pgg'), list = K.h('div'), box = K.wide(grid, list), out = K.result({ title: 'New files', link: false, acts: false });
    const mode = K.pick('How to split', [['name', 'Pages that I name'], ['tap', 'Pages that I tap'], ['each', 'Every page alone'], ['every', 'Parts of equal length'], ['size', 'Parts below a size']], { key: 'mode', list: 1 }), text = K.text('Pages', { key: 'pages', place: '1-3, 5, 8-', hint: 'Every part between two commas becomes one file' }), every = K.num('Pages in each part', { key: 'every', value: 2, min: 1, whole: 1 }), mb = K.num('Each part at most', { key: 'mb', value: 5, unit: 'MB', min: 0.05 });
    const parts = () => S ? plan(mode.v, S.n, { text: text.v, k: every.v, sel: [...sel] }) : [];
    const mark = () => { if (!S) return; const Q = parts(), of = new Map(); Q.forEach((L, i) => L.forEach(p => { if (!of.has(p)) of.set(p, i); })); [...grid.children].forEach((c, i) => { const on = mode.v === 'tap' ? sel.has(i) : false; c.classList.toggle('on', on); c.classList.toggle('off', mode.v !== 'size' && mode.v !== 'tap' && Q.length > 0 && !of.has(i)); c.firstChild.setAttribute('aria-pressed', String(on)); c.children[1].textContent = 'Page ' + (i + 1) + (of.has(i) && Q.length > 1 ? ', file ' + (of.get(i) + 1) : ''); }); };
    const sum = () => { made = null; list.replaceChildren(); text.hidden = mode.v !== 'name'; every.hidden = mode.v !== 'every'; mb.hidden = mode.v !== 'size'; if (!S) return out.empty('Choose a PDF. Its pages appear here.'); mark(); const Q = parts(), r = mode.v === 'name' && text.v ? pages(text.v, S.n) : null;
      if (mode.v === 'size') { if (!(mb.v > 0)) return out.empty('Type the largest size of one part.'); out.big('Below ' + K.fmt(mb.v) + ' MB').sub('The file has ' + K.size(S.size) + ' & ' + K.plural(S.n, 'page') + '.'); }
      else if (r && r.bad) return out.empty(r.bad); else if (!Q.length) return out.empty(mode.v === 'tap' ? 'Tap the pages that you want.' : 'Write the pages that you want, for example 1-3, 5.'); else out.big(Q.length, v => K.plural(Math.round(v), 'file')).sub(K.plural(Q.reduce((a, L) => a + L.length, 0), 'page') + ' of ' + S.n + (Q.length === 1 ? ': ' + pagesText(Q[0]).slice(0, 60) : ''));
      out.body(K.button('Split & save', split, { main: 1, icon: 'down' }), P); };
    const split = once(K, P, async () => {
      P.start('Opening the file'); const lib = await pdflib(K), src = await load(K, S.bytes, S.pass), n = src.getPageCount(), F = [], one = async L => { const d = await lib.PDFDocument.create(); for (const p of await takePages(lib, d, src, L.filter(i => i < n))) d.addPage(p); d.setProducer('Pocket AI'); return pdfBlob(await bytesOf(d)); };
      if (mode.v === 'size') { const lim = mb.v * 1e6; let a = 0; while (a < n) { if (P.off) return; P.set(a / n, 'Measuring from page ' + (a + 1)); await K.wait(0); /* the longest run of pages from a that stays below the limit: first in doubling steps, then by halving */ let lo = 1, hi = 1, best = await one([a]); const run = k => one(Array.from({ length: k }, (_, j) => a + j)); while (a + hi < n) { const k = Math.min(n - a, hi * 2), b = await run(k); if (P.off) return; if (b.size <= lim) { lo = hi = k; best = b; if (k === n - a) break; } else { hi = k; break; } } while (hi - lo > 1) { const m = (lo + hi) >> 1, b = await run(m); if (P.off) return; if (b.size <= lim) { lo = m; best = b; } else hi = m; } const L = Array.from({ length: lo }, (_, j) => a + j); F.push({ name: partName(S.name, L, n), blob: best, over: best.size > lim }); a += lo; } }
      else { const Q = parts(); for (const [i, L] of Q.entries()) { if (P.off) return; P.set(i / Q.length, 'File ' + (i + 1) + ' of ' + Q.length); F.push({ name: partName(S.name, L, n), blob: await one(L) }); if (i % 4 === 3) await K.wait(0); } }
      P.done(); made = F; const all = F.reduce((a, f) => a + f.blob.size, 0), over = F.filter(f => f.over).length, zip = stem(S.name) + ' split.zip'; out.big(K.plural(F.length, 'file')).sub(K.size(all) + ' together' + (over ? '. ' + K.plural(over, 'page') + ' alone is larger than the limit: the tool \u201cCompress PDF\u201d makes it smaller' : '') + '.'); out.body(K.button(F.length > 1 ? 'Save again as ZIP' : 'Save again', () => giveAll(K, F, zip, P), { icon: 'down' }), P);
      list.replaceChildren(...F.slice(0, 60).map(f => row(K, { name: f.name, note: K.size(f.blob.size), acts: K.button('Save', () => K.give(f.blob, f.name), { small: 1 }) })), F.length > 60 ? K.note('The other ' + (F.length - 60) + ' files are in the ZIP.') : ''); K.cheer(out); await giveAll(K, F, zip, P);
    });
    const add = async F => { const f = [].concat(F)[0]; try { const o = await openPdf(K, f, lock); if (S) { S.T.free(); S.doc.destroy(); } S = o; S.T = thumbs(o.doc); sel = new Set(); grid.replaceChildren(...Array.from({ length: o.n }, (_, i) => { const c = card(K, { name: 'Page ' + (i + 1), tap: () => { if (mode.v !== 'tap') mode.set('tap'); sel.has(i) ? sel.delete(i) : sel.add(i); sum(); } }); see(c, () => S === o && o.T.thumb(i).then(c.fill)); return c; })); sum(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e), 5000); } };
    K.take = add; K.live(sum); K.stop(() => { if (S) { S.T.free(); S.doc.destroy(); } }); K.sample = async () => { await add(await demoPdf(K, 6, 'Example')); mode.set('name'); text.set('1-2, 4-'); };
    return [K.drop(add, { accept: PDF, label: 'Choose a PDF' }), lock, K.form(mode, text, every, mb), out, box];
  },
  example: K => K.sample()
};

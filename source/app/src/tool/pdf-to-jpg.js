/* Turns the pages of a PDF into JPG or PNG pictures, also as one long picture. All on the device */
import { pages, stem } from './_P_file.js';
import { CSS as UI, progress, once, row, giveAll, nice, tell } from './_P_ui.js';
import { CSS as PG, PDF, locker, openPdf, render, thumbs, lazy, card, demoPdf } from './_P_pdf.js';

/* pixels of a page: points are 1/72 inch, so pixels = points / 72 x dots per inch */
export const px = (pt, dpi) => Math.max(1, Math.round(pt / 72 * dpi));
/* the name of picture i (from 0) of n: the numbers get zeros in front, so the files sort right */
export const picName = (name, i, n, ext) => stem(name) + (n > 1 ? ' page ' + String(i + 1).padStart(String(n).length, '0') : '') + '.' + ext;
export const tests = [[() => px(595.28, 150), 1240], [() => px(841.89, 300), 3508], [() => px(612, 72), 612], [() => picName('Bill.pdf', 4, 120, 'jpg'), 'Bill page 005.jpg'], [() => picName('Bill.pdf', 0, 1, 'png'), 'Bill.png']];

export default {
  slug: 'pdf-to-jpg', name: 'PDF to JPG', group: 'pdf', top: 9, icon: '<path d="M7 3.500h7l4.500 4.500v10.500a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM14 3.500V8h4.500"/><path d="M7.500 17.500l3-3.500 2.500 2.500 1.500-1.500 2 2.500M9.500 11h.01"/>',
  title: 'PDF to JPG: turn PDF pages into pictures (JPG, PNG)',
  desc: 'Turn every page of a PDF into a sharp JPG or PNG picture, or all pages into one long picture. Free, without an account. The file stays on your device.',
  lead: 'Every page of your PDF becomes a picture.',
  words: 'pdf to jpg pdf to jpeg pdf to png pdf to image convert pdf page picture pdf se photo pdf ko jpg',
  near: ['image-to-pdf', 'split-pdf', 'compress-pdf', 'image-converter'],
  how: ['Choose your PDF.', 'Choose JPG or PNG & how sharp the pictures shall be. Tap pages if you want only some of them.', 'Press \u201cMake pictures\u201d. One picture is saved directly, several come as one ZIP file.'],
  faq: [['Is my PDF uploaded?', 'No. Your browser draws the pages on your own device. The file is not sent anywhere.'],
    ['Which sharpness do I need?', 'Dots per inch (dpi) say how many pixels one inch of paper gets. 96 dpi is enough for a screen or a chat. 150 dpi is good for reading & e-mail. 300 dpi is for printing: an A4 page then has 2,480 \u00d7 3,508 pixels.'],
    ['JPG or PNG?', 'JPG files are small & fit photos & scans. PNG keeps letters & lines perfectly sharp, but the files are larger.'],
    ['What is the long picture?', 'All chosen pages are set below each other in one picture. That is handy for a chat or a website, where people scroll. Very long files are made narrower, so that they fit the memory.'],
    ['Can I get the photos that are inside the PDF?', 'This tool makes a picture of the whole page as you see it. A photo on a page is part of that picture.']],
  css: UI + PG,
  go(K) {
    let S = null, sel = new Set(); const see = lazy(K), lock = locker(K), P = progress(K), grid = K.h('div.pgg'), list = K.h('div'), box = K.wide(grid, list), out = K.result({ title: 'Pictures', link: false, acts: false });
    const kind = K.pick('Kind of picture', [['jpg', 'JPG'], ['png', 'PNG']], { key: 'kind' }), dpi = K.pick('Sharpness', [[96, '96 dpi: screen'], [150, '150 dpi: reading'], [200, '200 dpi: fine'], [300, '300 dpi: print']], { key: 'dpi', value: 150, list: 1 }), q = K.num('Quality', { key: 'q', value: 88, unit: '%', slider: [30, 100, 1], min: 10, max: 100 }), long = K.check('One long picture', { key: 'long', hint: 'All pages below each other' });
    const want = () => S ? (sel.size ? [...sel].sort((a, b) => a - b) : Array.from({ length: S.n }, (_, i) => i)) : [];
    const sum = () => { list.replaceChildren(); q.hidden = kind.v !== 'jpg'; if (!S) return out.empty('Choose a PDF. Its pages appear here.'); const L = want(); [...grid.children].forEach((c, i) => { c.classList.toggle('on', sel.has(i)); c.firstChild.setAttribute('aria-pressed', String(sel.has(i))); }); out.big(long.v && L.length > 1 ? '1 long picture' : K.plural(L.length, 'picture')).sub((sel.size ? K.plural(L.length, 'chosen page') : 'All ' + K.plural(S.n, 'page')) + ' at ' + dpi.v + ' dpi. Tap pages to choose only some.'); out.body(K.button('Make pictures', make, { main: 1, icon: 'down' }), P); };
    const blob = c => K.blob(c, kind.v === 'jpg' ? 'image/jpeg' : 'image/png', q.v / 100);
    const make = once(K, P, async () => {
      const L = want(), F = [], o = S; P.start('Drawing page ' + (L[0] + 1)); let small = false;
      if (long.v && L.length > 1) { /* first the sizes, then one canvas for all: its pixels are limited, so many pages get narrower */ const V = []; for (const i of L) { const p = await o.doc.getPage(i + 1), v = p.getViewport({ scale: 1 }); V.push([v.width, v.height]); } const W = Math.max(...V.map(v => v[0])), H = V.reduce((a, v) => a + v[1] * W / v[0], 0), most = K.touch() ? 16e6 : 60e6; let k = +dpi.v / 72; if (W * H * k * k > most) { k = Math.sqrt(most / (W * H)); small = true; } if (H * k > 32000) { k = 32000 / H; small = true; } const c = K.canvas(W * k, H * k), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); let y = 0; for (const [j, i] of L.entries()) { if (P.off) return; P.set(j / L.length, 'Drawing page ' + (i + 1)); const p = await o.doc.getPage(i + 1), pc = await render(p, { width: W * k }); g.drawImage(pc, 0, Math.round(y)); y += pc.height; pc.width = pc.height = 0; p.cleanup(); await K.wait(0); } F.push({ name: stem(o.name) + ' long.' + kind.v, blob: await blob(c) }); c.width = c.height = 0; }
      else for (const [j, i] of L.entries()) { if (P.off) return; P.set(j / L.length, 'Drawing page ' + (i + 1) + (L.length > 1 ? ', ' + (j + 1) + ' of ' + L.length : '')); const p = await o.doc.getPage(i + 1), c = await render(p, { dpi: +dpi.v, most: K.touch() ? 16e6 : 40e6 }); if (c.k < +dpi.v / 72 - 0.01) small = true; F.push({ name: picName(o.name, i, o.n, kind.v), blob: await blob(c) }); c.width = c.height = 0; p.cleanup(); await K.wait(0); }
      P.done(); const all = F.reduce((a, f) => a + f.blob.size, 0), zip = stem(o.name) + ' pictures.zip'; out.big(K.plural(F.length, 'picture')).sub(K.size(all) + ' together' + (small ? '. Very large pages were drawn with fewer pixels, so that they fit the memory' : '') + '.'); out.body(K.button(F.length > 1 ? 'Save again as ZIP' : 'Save again', () => giveAll(K, F, zip, P), { icon: 'down' }), P);
      const U = []; list.replaceChildren(...F.slice(0, 24).map(f => { const u = URL.createObjectURL(f.blob); U.push(u); return row(K, { pic: u, name: f.name, note: K.size(f.blob.size), acts: K.button('Save', () => K.give(f.blob, f.name), { small: 1 }) }); }), F.length > 24 ? K.note('The other ' + (F.length - 24) + ' pictures are in the ZIP.') : ''); setTimeout(() => U.forEach(u => URL.revokeObjectURL(u)), 60000); K.cheer(out); await giveAll(K, F, zip, P);
    });
    const add = async F => { const f = [].concat(F)[0]; try { const o = await openPdf(K, f, lock); if (S) { S.T.free(); S.doc.destroy(); } S = o; S.T = thumbs(o.doc); sel = new Set(); grid.replaceChildren(...Array.from({ length: o.n }, (_, i) => { const c = card(K, { name: 'Page ' + (i + 1), tap: () => { sel.has(i) ? sel.delete(i) : sel.add(i); sum(); } }); see(c, () => S === o && o.T.thumb(i).then(c.fill)); return c; })); sum(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e), 5000); } };
    K.take = add; K.live(sum); K.stop(() => { if (S) { S.T.free(); S.doc.destroy(); } }); K.sample = async () => add(await demoPdf(K, 4, 'Example'));
    return [K.drop(add, { accept: PDF, label: 'Choose a PDF' }), lock, K.form(kind, dpi, q, long), out, box];
  },
  example: K => K.sample()
};

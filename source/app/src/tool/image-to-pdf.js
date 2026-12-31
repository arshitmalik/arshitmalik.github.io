/* Photos become the pages of one PDF: order, paper, border, a clean look for photographed papers & a size limit. All on the device */
import { pdfOf } from '../desk/pdf.js';
import { stem, dims } from './_P_file.js';
import { CSS as UI, progress, once, sortable, nice, tell } from './_P_ui.js';
import { CSS as PG, card } from './_P_pdf.js';
import { PICS, open, write, wholeJpg, clean, demo, demoPage } from './_P_img.js';

/* the paper in points (1 point = 1/72 inch): A4 is 210 x 297 mm, Letter is 8.5 x 11 inch. null = the page takes the form of the photo */
export const paper = k => k === 'a4' ? [210 / 25.4 * 72, 297 / 25.4 * 72] : k === 'letter' ? [612, 792] : null;
/* the next try when the PDF is too large: fewer pixels & a lower quality. Gives [longest side, quality] */
export const lower = (side, q, total, limit) => [Math.max(480, Math.round(side * Math.min(0.9, Math.sqrt(limit / total) * 0.94))), Math.max(0.3, +(q - 0.1).toFixed(2))];
export const tests = [[() => paper('a4').map(x => +x.toFixed(2)), [595.28, 841.89]], [() => paper('letter'), [612, 792]], [() => paper('fit'), null], [() => lower(2000, 0.8, 4e6, 1e6), [940, 0.7]], [() => lower(600, 0.32, 2e6, 1.9e6), [540, 0.3]], [() => lower(500, 0.3, 9e6, 1e5)[0], 480]];

export default {
  slug: 'image-to-pdf', name: 'Image to PDF', group: 'pdf', top: 9, icon: '<rect x="3.500" y="5" width="11" height="9" rx="2"/><path d="M4 12l2.500-2.500 2 2 1.500-1.500 4 3.500M12 17.500h6.500a2 2 0 0 0 2-2V8.500L18 6"/>',
  title: 'Image to PDF: JPG & photos to one PDF file',
  desc: 'Turn JPG, PNG & HEIC photos into one PDF: sort the pages, choose A4, clean up photos of papers, set a size limit in KB or MB. Nothing is uploaded.',
  lead: 'Photos & scans become the pages of one PDF.',
  words: 'image to pdf jpg to pdf photo to pdf png to pdf jpeg to pdf picture to pdf convert photo ko pdf scan to pdf heic to pdf',
  near: ['pdf-to-jpg', 'merge-pdf', 'compress-pdf', 'image-compressor'],
  how: ['Choose your photos, or take them with the camera.', 'Pull the pages into the right order & turn them if needed. Choose the paper & the look.', 'Press \u201cMake the PDF\u201d. It is written on your device & saved.'],
  faq: [['Are my photos uploaded?', 'No. The PDF is written by your browser on your own device. This tool does not even load an extra program for it, so it also works on a slow connection.'],
    ['Do my photos lose quality?', 'With the look \u201cPhoto\u201d & the size \u201cAs sharp as the photo\u201d, JPG photos go into the PDF untouched, byte for byte. Other kinds of pictures are saved once as JPG in high quality.'],
    ['What does \u201cClean page\u201d do?', 'It is for photos of papers, bills & notes. The grey shadow of the paper becomes white & the writing becomes dark, as if a scanner had made the page.'],
    ['How do I get a PDF below 200 KB or 1 MB?', 'Choose \u201cBelow a limit\u201d & type the size. The tool lowers pixels & quality step by step until the whole file fits, & says so if a limit is too small for readable pages.'],
    ['Which paper shall I choose?', 'A4 is the usual paper in India, Europe & most countries. Letter is used in the USA & Canada. \u201cAs the photo\u201d makes each page exactly as wide & high as its picture, without white borders.']],
  css: UI + PG,
  go(K) {
    const L = [], grid = K.h('div.pgg'), box = K.wide(grid), P = progress(K), out = K.result({ title: 'Your PDF', link: false, acts: false }); let last = null;
    const size = K.pick('Paper', [['a4', 'A4'], ['letter', 'Letter'], ['fit', 'As the photo']], { key: 'paper' }), edge = K.pick('White border', [[0, 'None'], [20, 'Small'], [42, 'Wide']], { key: 'edge' }), look = K.pick('Look', [['photo', 'Photo'], ['colour', 'Clean page'], ['grey', 'Black & white']], { key: 'look', hint: 'Clean page: for photos of papers. Shadows become white' }), how = K.pick('Size of the file', [['full', 'As sharp as the photo'], ['small', 'Small'], ['limit', 'Below a limit']], { key: 'how', list: 1 }), lim = K.num('At most', { key: 'lim', value: 1, units: [['MB', 1e6], ['KB', 1000]], min: 0.01 }), name = K.text('Name of the file', { key: 'name', place: 'Photos', max: 60 });
    const free = p => { if (p.u) URL.revokeObjectURL(p.u); };
    const paint = () => { grid.replaceChildren(...L.map((p, i) => { const c = card(K, { name: 'Page ' + (i + 1), turn: p.turn * 90, acts: [['swap', 'Move page ' + (i + 1) + '. Pull it, or use the arrow keys', null, 'pxh'], ['redo', 'Turn page ' + (i + 1), () => { p.turn = (p.turn + 1) % 4; paint(); }], ['trash', 'Take out page ' + (i + 1), () => { free(p); L.splice(i, 1); paint(); }]] }); c.fill(p.u); c.p = p; return c; })); sum(); };
    const sum = () => { last = null; lim.hidden = how.v !== 'limit'; edge.hidden = size.v === 'fit'; if (!L.length) return out.empty('Choose photos. Each one becomes a page.'); out.big(L.length, v => K.plural(Math.round(v), 'page')).sub(how.v === 'limit' && !(lim.base > 0) ? 'Type the largest size of the file.' : 'Photos together: ' + K.size(L.reduce((a, p) => a + p.size, 0)) + '.'); out.body(how.v === 'limit' && !(lim.base > 0) ? null : K.button('Make the PDF', make, { main: 1, icon: 'down' }), P); };
    /* one page as a JPEG. JPG photos that need no change go in as they are */
    const page = async (p, side, q) => { if (look.v === 'photo' && !p.turn && how.v === 'full') { const d = dims(new Uint8Array(await p.f.slice(0, 262144).arrayBuffer())); if (d && (d.colours === 3 || d.colours === 1) && d.turn === 1 && d.w * d.h <= 40e6 && await wholeJpg(p.f)) return { b: p.f, w: d.w, h: d.h, grey: d.colours === 1 }; } const o = await open(K, p.f, { most: side * side }); let c = o.c; if (p.turn) { const n = K.canvas(p.turn % 2 ? c.height : c.width, p.turn % 2 ? c.width : c.height), g = n.getContext('2d'); g.translate(n.width / 2, n.height / 2); g.rotate(p.turn * Math.PI / 2); g.drawImage(c, -c.width / 2, -c.height / 2); c = n; } const k = Math.min(1, side / Math.max(c.width, c.height)); if (k < 1) { const n = K.canvas(c.width * k, c.height * k), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n.width, n.height); c = n; } if (look.v !== 'photo') { const w = K.canvas(c.width, c.height), g = w.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height); g.drawImage(c, 0, 0); c = clean(w, look.v === 'grey'); } const b = await write(K, c, 'jpg', { q }); return { b, w: c.width, h: c.height }; };
    const make = once(K, P, async () => {
      P.start('Page 1'); const limit = how.v === 'limit' ? lim.base : Infinity, title = name.v.trim() || 'Photos'; let side = how.v === 'full' ? 4600 : how.v === 'small' ? 1500 : 2200, q = how.v === 'full' ? 0.92 : how.v === 'small' ? 0.68 : 0.82, b = null, tries = 0, floor = false;
      for (;;) { const J = []; for (const [i, p] of L.entries()) { if (P.off) return; P.set(i / L.length, 'Page ' + (i + 1) + ' of ' + L.length + (tries ? ', try ' + (tries + 1) : '')); try { J.push(await page(p, side, q)); } catch (e) { throw tell('Page ' + (i + 1) + ' (' + p.name + ') could not be read. Take it out & try again.'); } await K.wait(0); } b = await pdfOf(J, Object.assign({ title, border: size.v === 'fit' ? 0 : +edge.v }, paper(size.v) ? { page: paper(size.v), turn: 1 } : {})); if (b.size <= limit || floor || ++tries > 7) break; if (side <= 480 && q <= 0.3) { floor = true; break; } [side, q] = lower(side, q, b.size, limit); }
      P.done(); const file = (stem(title + '.x') || 'Photos') + '.pdf'; last = { b, file }; out.big(K.size(b.size)).sub(K.plural(L.length, 'page') + (b.size > limit ? '. A file below ' + K.size(limit) + ' is not possible with pages that can still be read. This is the smallest one' : tries ? '. Pixels & quality were lowered to fit the limit' : '') + '.'); out.body(K.button('Save again', () => K.give(b, file), { icon: 'down' }), P); K.cheer(out); await K.give(b, file);
    });
    const add = async F => { let bad = 0; for (const f of [].concat(F)) { if (L.length >= 150) { K.toast('At most 150 photos in one PDF'); break; } try { const o = await open(K, f, { most: 9e4 }); L.push({ f, name: f.name, size: f.size, turn: 0, u: URL.createObjectURL(await write(K, o.c, 'jpg', { q: 0.72 })) }); paint(); } catch (e) { bad++; if (!e || !e.say) console.warn(e); K.toast(nice(e), 4500); } await K.wait(0); } };
    sortable(K, grid, () => { const order = [...grid.children].map(e => e.p); L.sort((a, b) => order.indexOf(a) - order.indexOf(b)); paint(); });
    K.take = add; K.live(sum); K.stop(() => L.forEach(free)); const fileOf = async (c, n) => new File([await write(K, c, 'jpg', { q: 0.9 })], n, { type: 'image/jpeg' });
    K.sample = async () => { for (const p of L.splice(0)) free(p); await add([await fileOf(demoPage(), 'Paper.jpg'), await fileOf(demo(1500, 1000, 1), 'Photo 1.jpg'), await fileOf(demo(1000, 1400, 2), 'Photo 2.jpg')]); };
    return [K.drop(add, { accept: PICS, many: 1, cam: 1, label: 'Choose your photos', icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 15.500l4-4 3.500 3.500 2.500-2.500 5 4.500M9 9.500h.01"/>' }), box, K.form(size, edge, look, how, lim, name), out];
  },
  example: K => K.sample()
};

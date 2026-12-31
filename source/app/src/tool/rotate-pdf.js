/* Turns pages of a PDF: all, some, or by itself until the writing stands upright. Bookmarks, links & forms stay. All on the device */
import { stem, pages } from './_P_file.js';
import { CSS as UI, progress, once, nice, history } from './_P_ui.js';
import { CSS as PG, PDF, locker, openPdf, pdfjs, thumbs, lazy, card, load, bytesOf, pdfBlob, pdflib, demoPdf } from './_P_pdf.js';

/* a turn as 0, 90, 180 or 270 degrees to the right */
export const norm = d => ((Math.round(d / 90) * 90) % 360 + 360) % 360;
/* How far a page must be turned so that its writing stands upright. dirs = [[angle of a piece of text in degrees, as it is seen now, number of letters], ...].
   The direction with the most letters wins; 0 when there is too little text to say */
export const upright = dirs => { const n = [0, 0, 0, 0]; for (const [a, w] of dirs) n[norm(a) / 90] += w; const all = n[0] + n[1] + n[2] + n[3], best = n.indexOf(Math.max(...n)); return all < 12 || n[best] < all * 0.6 ? 0 : norm(360 - best * 90); };
export const tests = [[() => norm(-90), 270], [() => norm(450), 90], [() => norm(44), 0], [() => upright([[90, 300], [0, 20]]), 270], [() => upright([[0, 500]]), 0], [() => upright([[180, 90], [179, 40]]), 180], [() => upright([[270, 5]]), 0], [() => upright([[0, 50], [90, 50]]), 0]];

export default {
  slug: 'rotate-pdf', name: 'Rotate PDF', group: 'pdf', top: 7, icon: '<path d="M8 8.500h7.500l3 3V20H8z"/><path d="M5 13V7a2.500 2.500 0 0 1 2.500-2.500H13M10.500 2l2.500 2.500L10.500 7"/>',
  title: 'Rotate PDF: turn pages & save them for good',
  desc: 'Turn all pages of a PDF or only some, left, right or upside down. One tap sets pages upright by their writing. Free. The file stays on your device.',
  lead: 'Turn the pages of a PDF so that everybody can read them.',
  words: 'rotate pdf turn pdf pages rotate pdf permanently flip pdf sideways upside down pdf seedha karna landscape portrait page ghumana',
  near: ['organize-pdf', 'merge-pdf', 'split-pdf', 'compress-pdf'],
  how: ['Choose your PDF.', 'Tap the pages that lie wrong, or tap none to turn all. Then press a turn button, or \u201cUpright by itself\u201d.', 'Press \u201cSave\u201d. The turn stays in the file for every reader.'],
  faq: [['Is my PDF uploaded?', 'No. The pages are turned by your browser on your own device.'],
    ['How does \u201cUpright by itself\u201d work?', 'The tool looks in which direction the letters of each page run. A page whose writing runs downwards or stands on its head is turned back. Pages that are only pictures, such as scans, have no letters to look at: turn them by hand.'],
    ['Does turning change the quality?', 'No. Nothing is drawn anew. The file only gets a note for each page that says how it shall be shown. Text stays text, & bookmarks, links & filled forms stay as they are.'],
    ['Can I turn only one page?', 'Yes. Tap that page, so it gets a mark, & press a turn button. Each page also has its own small turn button. In a long file you can type the page numbers, for example 2, 5-9 or odd.'],
    ['Does it work with a locked PDF?', 'Yes, when you know the password. The saved file has no password.']],
  css: UI + PG,
  go(K) {
    let S = null, R = [], sel = new Set(); const see = lazy(K), lock = locker(K), P = progress(K), grid = K.h('div.pgg'), out = K.result({ title: 'Turned pages', link: false, acts: false });
    const paint = () => { [...grid.children].forEach((c, i) => { c.classList.toggle('on', sel.has(i)); c.firstChild.setAttribute('aria-pressed', String(sel.has(i))); c.img.style.transform = 'rotate(' + R[i] + 'deg)'; c.children[1].textContent = 'Page ' + (i + 1) + (norm(R[i]) ? ', turned' : ''); }); const n = R.filter(r => norm(r)).length; if (!S) return out.empty('Choose a PDF.'); out.big(n ? K.plural(n, 'page') + ' turned' : 'Nothing turned yet').sub(sel.size ? 'The buttons turn the ' + K.plural(sel.size, 'chosen page') + '.' : 'The buttons turn all ' + K.plural(S.n, 'page') + '. Tap pages to turn only some.'); out.body(n ? K.button('Save', save, { main: 1, icon: 'down' }) : null, P); };
    const turn = d => { if (!S) return; for (let i = 0; i < S.n; i++) if (!sel.size || sel.has(i)) R[i] += d; paint(); H.mark(); }, H = history(K, () => R, a => { R = a; paint(); });
    const auto = once(K, P, async () => { if (!S) return; const pj = await pdfjs(K); P.start('Looking at page 1'); let n = 0, none = 0; for (let i = 0; i < S.n; i++) { if (P.off) break; if (i % 4 === 0) { P.set(i / S.n, 'Looking at page ' + (i + 1)); await K.wait(0); } const pg = await S.doc.getPage(i + 1), v = pg.getViewport({ scale: 1, rotation: norm(pg.rotate + R[i]) }), tc = await pg.getTextContent(), D = []; for (const it of tc.items) { const w = (it.str || '').trim().length; if (!w) continue; const m = pj.Util.transform(v.transform, it.transform); D.push([Math.atan2(m[1], m[0]) * 180 / Math.PI, w]); } pg.cleanup(); if (!D.length) none++; const t = upright(D); if (t) { R[i] += t; n++; } } P.done(); paint(); H.mark(); K.toast(n ? K.plural(n, 'page') + ' set upright' + (none ? '. ' + K.plural(none, 'page') + ' without letters: turn them by hand' : '') : none === S.n ? 'These pages are pictures without letters. Turn them by hand' : 'All pages with writing stand upright already', 5000); });
    const save = once(K, P, async () => { P.start('Writing the file', true); await K.wait(20); const lib = await pdflib(K), doc = await load(K, S.bytes, S.pass); doc.getPages().forEach((p, i) => { if (i < R.length && norm(R[i])) p.setRotation(lib.degrees(norm(p.getRotation().angle + R[i]))); }); const b = pdfBlob(await bytesOf(doc)), name = stem(S.name) + ' turned.pdf'; P.done(); K.cheer(out); await K.give(b, name); });
    /* pages chosen by their numbers: quicker than tapping in a long file */ const which = K.text('Choose pages by number', { key: false, place: '2, 5-9, odd, last' }); let typed = ''; const byNo = () => { if (!S || which.v === typed) return; typed = which.v; const r = pages(typed, S.n); say.textContent = r.bad || ''; if (!r.bad) { sel = new Set(r.parts.flat()); paint(); } }, say = K.h('small.k-w', { role: 'status' });
    const tools = K.h('div.k-row', { hidden: true }, H.el, K.button('Left', () => turn(-90), { small: 1 }), K.button('Right', () => turn(90), { small: 1, icon: 'redo' }), K.button('Upside down', () => turn(180), { small: 1 }), K.button('Upright by itself', auto, { small: 1, icon: 'spark' }), K.button('Choose none', () => { which.set(''); sel.clear(); paint(); }, { small: 1 })), pickBox = K.h('div', { hidden: true }, which, say);
    const add = async F => { const f = [].concat(F)[0]; try { const o = await openPdf(K, f, lock); if (S) { S.T.free(); S.doc.destroy(); } S = o; S.T = thumbs(o.doc); R = Array(o.n).fill(0); sel = new Set(); which.set(''); tools.hidden = pickBox.hidden = false; grid.replaceChildren(...R.map((_, i) => { const c = card(K, { name: 'Page ' + (i + 1), tap: () => { sel.has(i) ? sel.delete(i) : sel.add(i); paint(); }, acts: [['redo', 'Turn page ' + (i + 1) + ' to the right', () => { R[i] += 90; paint(); H.mark(); }]] }); see(c, () => S === o && o.T.thumb(i).then(c.fill)); return c; })); paint(); H.reset(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e), 5000); } };
    K.take = add; K.live(() => { byNo(); paint(); }); K.stop(() => { if (S) { S.T.free(); S.doc.destroy(); } });
    K.sample = async () => { const lib = await pdflib(K), d = await lib.PDFDocument.load(await (await demoPdf(K, 4, 'Example')).arrayBuffer()); d.getPage(1).setRotation(lib.degrees(90)); d.getPage(2).setRotation(lib.degrees(180)); await add(new File([await d.save()], 'Example.pdf', { type: 'application/pdf' })); };
    return [K.drop(add, { accept: PDF, label: 'Choose a PDF' }), lock, K.wide(tools, pickBox, grid), out];
  },
  example: K => K.sample()
};

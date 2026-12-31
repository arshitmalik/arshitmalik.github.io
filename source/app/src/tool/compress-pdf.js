/* Makes a PDF smaller. Gentle: the pictures inside get fewer pixels, text stays text. Strong: pages become pictures (text can still be searched). Or a goal in KB. All on the device */
import { less, stem, dims } from './_P_file.js';
import { CSS as UI, progress, once, nice, tell } from './_P_ui.js';
import { CSS as PG, PDF, locker, openPdf, render, pdfjs, pdflib, load, bytesOf, pdfBlob, demoPdf } from './_P_pdf.js';
import { demo, write } from './_P_img.js';

/* the steps of both ways: [quality of the pictures, dots per inch] */
export const GENTLE = [[0.82, 200], [0.7, 150], [0.55, 110], [0.4, 80]], STRONG = [[0.78, 150], [0.62, 120], [0.5, 96], [0.4, 72]];
/* how wide a picture inside may stay: the page in points / 72 x dots per inch. Never larger than it is */
export const keep = (w, h, pagePt, dpi) => Math.min(1, pagePt / 72 * dpi / Math.max(w, h));
/* PNG lines inside a PDF: every row has one byte that says how it was written (0 to 4). Gives the plain rows. bpp = bytes of one pixel */
export const unrow = (d, w, h, bpp) => { const n = w * bpp, o = new Uint8Array(n * h); for (let y = 0, p = 0; y < h; y++) { const t = d[p++], r = y * n; for (let x = 0; x < n; x++, p++) { const a = x >= bpp ? o[r + x - bpp] : 0, b = y ? o[r + x - n] : 0, c = y && x >= bpp ? o[r + x - n - bpp] : 0; let v = d[p]; if (t === 1) v += a; else if (t === 2) v += b; else if (t === 3) v += (a + b) >> 1; else if (t === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } o[r + x] = v; } } return o; };
/* the next try of the strong way when the goal is not reached yet */
export const tighter = (dpi, q, size, goal) => { const f = Math.min(0.92, Math.sqrt(goal / size) * 0.95); return [Math.max(40, Math.round(dpi * f)), Math.max(0.22, +(q * Math.sqrt(f)).toFixed(2))]; };
export const tests = [[() => keep(3000, 2000, 841.89, 150), 0.584645833333], [() => keep(800, 600, 841.89, 150), 1], [() => [...unrow(new Uint8Array([0, 10, 20, 1, 5, 5, 2, 1, 1, 3, 4, 6, 4, 2, 3]), 2, 5, 1)], [10, 20, 5, 10, 6, 11, 7, 15, 9, 18]], [() => tighter(110, 0.6, 4e6, 1e6), [52, 0.41]], [() => tighter(72, 0.4, 1.05e6, 1e6), [66, 0.38]], [() => less(2000, 500), 75]];

export default {
  slug: 'compress-pdf', name: 'Compress PDF', group: 'pdf', top: 9, icon: '<path d="M7 3.500h7l4.500 4.500v10.500a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM14 3.500V8h4.500"/><path d="M12 10v2.500M10.500 11.500 12 13l1.500-1.500M12 19v-2.500M10.500 17.500 12 16l1.500 1.500"/>',
  title: 'Compress PDF: make a PDF smaller, to 100 KB, 200 KB, 1 MB',
  desc: 'Make a PDF smaller for e-mail & forms: gentle with sharp text, strong, or down to a size in KB that you type. Free, no account. The file stays on your device.',
  lead: 'A smaller PDF for e-mail & online forms, down to the size you need.',
  words: 'compress pdf reduce pdf size pdf smaller 100kb 200kb 500kb 1mb shrink pdf size kam karna pdf chota karna',
  near: ['merge-pdf', 'split-pdf', 'image-compressor', 'pdf-to-jpg'],
  how: ['Choose your PDF.', 'Choose \u201cGentle\u201d, \u201cStrong\u201d or a size in KB that the file must not pass.', 'Press \u201cMake it smaller\u201d, look at the result & save it.'],
  faq: [['Is my PDF uploaded?', 'No. The smaller file is made by your browser on your own device. Nothing is sent to a server.'],
    ['What is the difference between gentle & strong?', 'Gentle makes only the pictures inside the PDF smaller. Text stays real text, sharp at every zoom. Strong turns every page into one picture. That shrinks scans & heavy files much more, but letters get a little softer. The text can still be searched & copied where it uses Latin letters.'],
    ['How does the goal in KB work?', 'Type the limit of your form, for example 200 KB. The tool first tries the gentle way in four steps. Only if that is not enough, & you allow it, pages become pictures, with fewer & fewer pixels until the file fits.'],
    ['Why did my file not get smaller?', 'A PDF with only text & no pictures is small already: there is almost nothing to take away. The tool then tells you so & keeps your file as it is.'],
    ['Is 1 KB counted as 1,000 or 1,024 bytes?', 'As 1,000 bytes. So the file also fits where a form counts 1,024.'],
    ['Does it work with a locked PDF?', 'Yes, when you know the password. The smaller file has no password.']],
  text: '<h2>What makes a PDF large</h2><p>Almost always it is the pictures: a scan or a phone photo has far more pixels than a screen or a printer needs. A page of 12 million pixels can be shown well with 2 million. Text & lines need very little room, so a file without pictures can hardly shrink.</p>',
  css: UI + PG,
  go(K) {
    let S = null, done = null; const lock = locker(K), P = progress(K), out = K.result({ title: 'Smaller PDF', link: false, acts: false }), mode = K.pick('How', [['gentle', 'Gentle'], ['strong', 'Strong'], ['goal', 'To a size']], { key: 'mode' }), step = K.pick('How much', [[0, 'A little'], [1, 'Medium'], [2, 'Much'], [3, 'Most']], { key: 'step', value: 1 }), goal = K.num('At most', { key: 'goal', value: 200, units: [['KB', 1000], ['MB', 1e6]], min: 1 }), may = K.check('Pages may become pictures', { key: 'may', value: 1, hint: 'Only when the size cannot be reached with sharp text' }), tip = K.note('');
    const sum = () => { step.hidden = mode.v === 'goal'; goal.hidden = may.hidden = mode.v !== 'goal'; tip.textContent = mode.v === 'gentle' ? 'Pictures inside get smaller. Text stays sharp text.' : mode.v === 'strong' ? 'Every page becomes a picture. Good for scans. Latin text can still be searched.' : 'The gentle way is tried first.'; if (done) return; if (!S) return out.empty('Choose a PDF.'); out.big(K.size(S.size)).sub(S.name + ', ' + K.plural(S.n, 'page')); out.body(mode.v === 'goal' && !(goal.base > 0) ? null : K.button('Make it smaller', run, { main: 1 }), P); };
    /* gentle: every picture inside is drawn smaller & saved as JPEG, when that is really smaller */
    const gentle = async (lib, lv, part) => {
      const [q, dpi] = lv, doc = await load(K, S.bytes, S.pass), cx = doc.context, N = s => lib.PDFName.of(s), look = o => o instanceof lib.PDFRef ? cx.lookup(o) : o, num = o => { o = look(o); return o instanceof lib.PDFNumber ? o.asNumber() : NaN; };
      /* which page shows which picture, & pictures that are only the clear layer of another one stay as they are */
      const big = new Map(), mask = new Set(); let top = 0; const walk = (res, pt, deep) => { const xo = look(res && look(res).get && look(res).get(N('XObject'))); if (!(xo instanceof lib.PDFDict)) return; for (const [, r] of xo.entries()) { const o = look(r); if (!o || !o.dict) continue; const st = String(o.dict.get(N('Subtype'))); if (st === '/Image' && r instanceof lib.PDFRef) big.set(r.toString(), Math.max(big.get(r.toString()) || 0, pt)); else if (st === '/Form' && deep < 4) walk(o.dict.get(N('Resources')), pt, deep + 1); } };
      for (const p of doc.getPages()) { const s = p.getSize(), pt = Math.max(s.width, s.height); top = Math.max(top, pt); try { walk(p.node.Resources(), pt, 0); } catch (e) {} }
      const All = cx.enumerateIndirectObjects().filter(([, o]) => o instanceof lib.PDFRawStream && String(o.dict.get(N('Subtype'))) === '/Image'); for (const [, o] of All) for (const k of ['SMask', 'Mask']) { const m = o.dict.get(N(k)); if (m instanceof lib.PDFRef) mask.add(m.toString()); }
      let i = 0, saved = 0; for (const [ref, o] of All) { if (P.off) return null; i++; if (i % 3 === 0) { part(i / All.length, 'Picture ' + i + ' of ' + All.length); await K.wait(0); } try {
        const d = o.dict, w = num(d.get(N('Width'))), h = num(d.get(N('Height'))); if (mask.has(ref.toString()) || !(w > 0 && h > 0) || o.contents.length < 4000 || d.get(N('Decode')) || String(look(d.get(N('ImageMask')))) === 'true') continue;
        let F = look(d.get(N('Filter'))); if (F instanceof lib.PDFArray) { if (F.size() !== 1) continue; F = look(F.get(0)); } F = String(F); let cs = look(d.get(N('ColorSpace'))), comps = 0; if (cs instanceof lib.PDFArray) { const k = String(look(cs.get(0))); if (k === '/ICCBased') { const st = look(cs.get(1)); comps = st && st.dict ? num(st.dict.get(N('N'))) : 0; } else if (k === '/CalRGB') comps = 3; else if (k === '/CalGray') comps = 1; } else comps = String(cs) === '/DeviceRGB' ? 3 : String(cs) === '/DeviceGray' ? 1 : 0; if (comps !== 1 && comps !== 3) continue;
        let src; if (F === '/DCTDecode') { const dd = dims(o.contents.subarray(0, 262144)); if (dd && dd.colours !== comps) continue; src = await createImageBitmap(new Blob([o.contents], { type: 'image/jpeg' })); }
        else if (F === '/FlateDecode' && num(d.get(N('BitsPerComponent'))) === 8) { const dp = look(d.get(N('DecodeParms'))), pr = dp instanceof lib.PDFDict ? num(dp.get(N('Predictor'))) : 1; if (pr === 2 || w * h > 40e6) continue; let raw = new Uint8Array(await new Response(new Blob([o.contents]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); if (pr >= 10) raw = unrow(raw, w, h, comps); if (raw.length < w * h * comps) continue; const im = new ImageData(w, h), t = im.data; if (comps === 3) for (let a = 0, b = 0; a < w * h * 3; a += 3, b += 4) { t[b] = raw[a]; t[b + 1] = raw[a + 1]; t[b + 2] = raw[a + 2]; t[b + 3] = 255; } else for (let a = 0, b = 0; a < w * h; a++, b += 4) { t[b] = t[b + 1] = t[b + 2] = raw[a]; t[b + 3] = 255; } src = K.canvas(w, h); src.getContext('2d').putImageData(im, 0, 0); }
        else continue;
        const k = keep(w, h, big.get(ref.toString()) || top, dpi), c = K.canvas(w * k, h * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); if (src.close) src.close(); const jb = new Uint8Array(await (await write(K, c, 'jpg', { q, opaque: 1 })).arrayBuffer()); c.width = c.height = 0; if (jb.length > o.contents.length * 0.88) continue;
        const nd = { Type: 'XObject', Subtype: 'Image', Width: c.width || Math.max(1, Math.round(w * k)), Height: Math.max(1, Math.round(h * k)), BitsPerComponent: 8, Filter: 'DCTDecode', ColorSpace: comps === 3 ? d.get(N('ColorSpace')) : N('DeviceRGB') }; nd.Width = Math.max(1, Math.round(w * k)); for (const key of ['SMask', 'Mask', 'Interpolate', 'Intent', 'OC', 'Name']) { const v = d.get(N(key)); if (v) nd[key] = v; } saved += o.contents.length - jb.length; cx.assign(ref, cx.stream(jb, nd));
      } catch (e) { /* a picture that cannot be read stays as it is */ } }
      return pdfBlob(await bytesOf(doc));
    };
    /* strong: every page as one JPEG, with the Latin text laid unseen on top, so that searching & copying still work */
    const strong = async (lib, lv, part) => {
      const [q, dpi] = lv, pj = await pjs, doc = await lib.PDFDocument.create(), font = await doc.embedFont(lib.StandardFonts.Helvetica), has = new Set(font.getCharacterSet());
      for (let i = 1; i <= S.n; i++) { if (P.off) return null; part((i - 1) / S.n, 'Page ' + i + ' of ' + S.n); const p = await S.doc.getPage(i), c = await render(p, { dpi, most: 16e6 }), v = p.getViewport({ scale: 1 }), page = doc.addPage([v.width, v.height]), im = await doc.embedJpg(await (await write(K, c, 'jpg', { q, opaque: 1 })).arrayBuffer()); c.width = c.height = 0; page.drawImage(im, { x: 0, y: 0, width: v.width, height: v.height });
        try { const tc = await p.getTextContent(), key = page.node.newFontDictionary('F', font.ref), ops = []; for (const it of tc.items) { const s = [...(it.str || '')].filter(ch => has.has(ch.codePointAt(0))).join(''); if (!s.trim()) continue; const m = pj.Util.transform(v.transform, it.transform), fh = Math.hypot(m[2], m[3]); if (!(fh > 0.5)) continue; const a = -Math.atan2(m[1], m[0]), cw = font.widthOfTextAtSize(s, fh), hs = cw > 0 && it.width > 0 ? Math.max(0.2, Math.min(5, it.width / cw)) : 1, co = Math.cos(a), si = Math.sin(a); ops.push(lib.setFontAndSize(key, fh), lib.setTextMatrix(hs * co, hs * si, -si, co, m[4], v.height - m[5]), lib.showText(font.encodeText(s))); } if (ops.length) page.pushOperators(lib.beginText(), lib.setTextRenderingMode(lib.TextRenderingMode.Invisible), ...ops, lib.endText()); } catch (e) {} p.cleanup(); await K.wait(0); }
      doc.setProducer('Pocket AI'); return pdfBlob(await bytesOf(doc));
    };
    let pjs = null;
    const run = once(K, P, async () => {
      P.start('Opening the file'); const lib = await pdflib(K); pjs = pdfjs(K); let b = null, way = '', pics = false; const lim = goal.base;
      if (mode.v === 'gentle') { b = await gentle(lib, GENTLE[+step.v], (p, t) => P.set(p, t)); way = 'Gentle: text stayed sharp text'; }
      else if (mode.v === 'strong') { b = await strong(lib, STRONG[+step.v], (p, t) => P.set(p, t)); way = 'Strong: pages are pictures now'; pics = true; }
      else { for (const [i, lv] of GENTLE.entries()) { const x = await gentle(lib, lv, (p, t) => P.set((i + p) / 5, 'Gentle, step ' + (i + 1) + ': ' + t)); if (!x) return; if (!b || x.size < b.size) b = x; if (x.size <= lim) break; if (i && x.size > S.size * 0.97) break; } way = 'Gentle: text stayed sharp text';
        if (b.size > lim && may.v) { let dpi = 110, q = 0.62; for (let i = 0; i < 6; i++) { const x = await strong(lib, [q, dpi], (p, t) => P.set(0.8 + p / 5, 'Pages as pictures, ' + dpi + ' dpi: ' + t)); if (!x) return; if (x.size < b.size) { b = x; pics = true; way = 'Pages are pictures now, ' + dpi + ' dpi'; } if (x.size <= lim || dpi <= 40) break; [dpi, q] = tighter(dpi, q, x.size, lim); } } }
      if (!b || P.off) return; P.done(); const name = stem(S.name) + ' small.pdf', gain = b.size < S.size * 0.985; done = 1;
      if (!gain) { out.big('Already small').sub('This file has ' + K.size(S.size) + '. ' + (mode.v === 'gentle' ? 'It holds no pictures that could shrink. The strong way can still help with scans.' : 'This way does not make it smaller.')); out.rows([]); out.body(K.button('Try another way', () => { done = null; sum(); }), P); return; }
      out.big(less(S.size, b.size), x => K.fmt(Math.max(0, x), 0) + ' % less'); out.sub(K.size(S.size) + ' became ' + K.size(b.size)); out.rows([['How', way], mode.v === 'goal' && ['Your limit', K.size(lim) + (b.size <= lim ? ': reached' : ': not reached'), 'strong'], S.pass != null && ['Password', 'The new file has none']]);
      const pv = K.h('img', { alt: 'Page 1 of the smaller file', style: { width: '100%', borderRadius: '12px', background: '#fff' } }); try { const d = await (await pjs).getDocument({ data: new Uint8Array(await b.arrayBuffer()), verbosity: 0 }).promise, c = await render(await d.getPage(1), { width: 900 }); pv.src = URL.createObjectURL(await K.blob(c, 'image/jpeg', 0.9)); d.destroy(); } catch (e) { pv.hidden = true; }
      out.body(mode.v === 'goal' && b.size > lim ? K.note(may.v ? 'This is the smallest file with pages that can still be read.' : 'Sharp text does not fit into this size. Switch on \u201cPages may become pictures\u201d to go lower.') : null, K.row(K.button('Save', () => K.give(b, name), { main: 1, icon: 'down' }), K.button('Try another way', () => { done = null; sum(); })), K.more('Look at page 1', pv), P); K.cheer(out);
    });
    const add = async F => { const f = [].concat(F)[0]; try { const o = await openPdf(K, f, lock); if (S) S.doc.destroy(); S = o; done = null; sum(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e), 5000); } };
    K.take = add; K.live(sum); K.stop(() => S && S.doc.destroy());
    K.sample = async () => { const lib = await pdflib(K), d = await lib.PDFDocument.load(await (await demoPdf(K, 2, 'Example')).arrayBuffer()), im = await d.embedJpg(await (await write(K, demo(2400, 1650, 2), 'jpg', { q: 0.95 })).arrayBuffer()); d.getPages().forEach(p => p.drawImage(im, { x: 48, y: 60, width: 320, height: 220 })); await add(new File([await d.save()], 'Example.pdf', { type: 'application/pdf' })); };
    return [K.drop(add, { accept: PDF, label: 'Choose a PDF' }), lock, K.form(mode, step, goal, may, tip), out];
  },
  example: K => K.sample()
};

/* A small writer of A4 pages on top of pdf-lib. Text stays real text that can be marked & searched.
   Letters that the built-in font does not have (Hindi, Tamil, Arabic, Chinese, the rupee sign) are drawn as a small sharp picture of the same words, so no boxes appear */
export const sheet = async K => {
  const L = await K.lib('pdflib'), doc = await L.PDFDocument.create(), F = [await doc.embedFont(L.StandardFonts.Helvetica), await doc.embedFont(L.StandardFonts.HelveticaBold)], has = new Set(F[0].getCharacterSet()), W = 595.28, H = 841.89, cv = K.canvas(8, 8), g = cv.getContext('2d'), pics = new Map(); let page = null;
  const fam = b => (b ? '700 ' : '400 ') + '40px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari","Noto Sans Tamil","Noto Sans Arabic","Noto Sans CJK SC",sans-serif', okc = c => has.has(c.codePointAt(0));
  /* a line cut into runs: [is real text, words] */
  const runs = t => { const R = []; for (const c of String(t).replace(/[\n\r\t]/g, ' ')) { const k = okc(c) || c === ' ' && R.length && R[R.length - 1][0]; if (R.length && R[R.length - 1][0] === k) R[R.length - 1][1] += c; else R.push([k, c]); } return R; };
  const wid = (t, size, b) => runs(t).reduce((s, r) => s + (r[0] ? F[b ? 1 : 0].widthOfTextAtSize(r[1], size) : (g.font = fam(b), g.measureText(r[1]).width * size / 40)), 0);
  const pic = async (t, b, col) => { const k = t + '|' + b + '|' + col; if (pics.has(k)) return pics.get(k); g.font = fam(b); const w = Math.ceil(g.measureText(t).width) + 8, c = K.canvas(w * 2, 112), q = c.getContext('2d'); q.scale(2, 2); q.font = fam(b); q.textBaseline = 'alphabetic'; q.fillStyle = 'rgb(' + col.map(v => Math.round(v * 255)).join() + ')'; q.fillText(t, 2, 42); const im = await doc.embedPng(new Uint8Array(await (await K.blob(c, 'image/png')).arrayBuffer())), o = { im, w }; pics.set(k, o); return o; };
  const S = { doc, W, H, wid, add() { page = doc.addPage([W, H]); return S; }, get page() { return page; },
    /* one line; y = the top of the letters, counted from the top of the page. o: size, bold, col [r, g, b] from 0 to 1, align 'right' | 'center' (then x is the right edge or the middle) */
    async text(t, x, y, o = {}) { t = String(t == null ? '' : t); if (!t.trim()) return 0; const size = o.size || 10, b = !!o.bold, col = o.col || [0.07, 0.07, 0.09], w = wid(t, size, b); let at = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x; for (const r of runs(t)) { if (r[0]) { page.drawText(r[1], { x: at, y: H - y - size * 0.78, size, font: F[b ? 1 : 0], color: L.rgb(col[0], col[1], col[2]) }); at += F[b ? 1 : 0].widthOfTextAtSize(r[1], size); } else { const p = await pic(r[1], b, col), k = size / 40; page.drawImage(p.im, { x: at - 2 * k, y: H - y - size * 0.78 - 14 * k, width: p.w * k, height: 56 * k }); at += (p.w - 8) * k; } } return w; },
    /* cuts words into lines that fit the width w */
    wrap(t, w, size = 10, b = false) { const out = []; for (const par of String(t == null ? '' : t).split('\n')) { let l = ''; for (const word of par.split(/\s+/)) { const n = l ? l + ' ' + word : word; if (l && wid(n, size, b) > w) { out.push(l); l = word; } else l = n; while (wid(l, size, b) > w && l.length > 1) { let k = l.length - 1; while (k > 1 && wid(l.slice(0, k), size, b) > w) k--; out.push(l.slice(0, k)); l = l.slice(k); } } out.push(l); } return out; },
    /* a block of lines; gives the y below it */
    async para(t, x, y, w, o = {}) { const size = o.size || 10, lh = o.lh || size * 1.38; for (const l of S.wrap(t, w, size, o.bold)) { await S.text(l, o.align === 'right' ? x + w : x, y, o); y += lh; } return y; },
    line(x1, y1, x2, y2, col = [0.8, 0.82, 0.87], th = 0.8) { page.drawLine({ start: { x: x1, y: H - y1 }, end: { x: x2, y: H - y2 }, thickness: th, color: L.rgb(col[0], col[1], col[2]) }); },
    rect(x, y, w, h, col) { page.drawRectangle({ x, y: H - y - h, width: w, height: h, color: L.rgb(col[0], col[1], col[2]) }); },
    /* a picture from a data address, fitted into the box w × h */
    async image(url, x, y, w, h, round) { try { const u = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0)), im = /^data:image\/png/.test(url) ? await doc.embedPng(u) : await doc.embedJpg(u), k = Math.min(w / im.width, h / im.height); page.drawImage(im, { x, y: H - y - im.height * k, width: im.width * k, height: im.height * k }); return [im.width * k, im.height * k]; } catch (e) { return [0, 0]; } },
    async blob(title) { doc.setTitle(title || 'Document'); doc.setCreator('Pocket AI'); doc.setProducer('Pocket AI'); return new Blob([await doc.save()], { type: 'application/pdf' }); } };
  return S.add();
};
/* a colour '#rrggbb' as [r, g, b] from 0 to 1 */
export const rgb = h => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h || ''); return m ? [1, 2, 3].map(i => parseInt(m[i], 16) / 255) : [0.2, 0.3, 0.6]; };

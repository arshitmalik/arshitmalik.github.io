/* Reads the pages of a PDF one after the other for "PDF to Word" & "PDF to text": letters, fonts, links & pictures from pdf.js, the true text of joined letters from pdf-lib */
import { pdfjs, pdflib, load } from './_P_pdf.js';
import { scan, actualTexts, useActual } from './_P_scan.js';
import { layout, fontName } from './_P_layout.js';

const latin = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return s; };
/* the drawing steps of a page as text. L = pdf-lib, page = its page */
export const stepsOf = (L, page) => { const cx = page.doc.context, look = o => o instanceof L.PDFRef ? cx.lookup(o) : o, c = look(page.node.get(L.PDFName.of('Contents'))), one = s => { try { return latin(s instanceof L.PDFRawStream ? L.decodePDFRawStream(s).decode() : s.getUnencodedContents ? s.getUnencodedContents() : new Uint8Array()); } catch (e) { return ''; } }; return c instanceof L.PDFArray ? Array.from({ length: c.size() }, (_, i) => one(look(c.get(i)))).join('\n') : c ? one(c) : ''; };
const JOINED = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u0590-\u109f\u1780-\u17ff\ue000-\uf8ff\ufb00-\ufdff\ufe70-\ufefc]/;
/* S = an open file from openPdf(). Gives { font(id), page(number from 0) } */
export const reader = async (K, S) => {
  const pj = await pdfjs(K), F = new Map(), raw = new Map(); let W = null, tried = false;
  const get = (pg, id) => { if (!raw.has(id)) { let o = null; try { o = pg.commonObjs.has(id) ? pg.commonObjs.get(id) : null; } catch (e) {} if (!o) return null; raw.set(id, { name: o.name, fontMatrix: o.fontMatrix, vertical: o.vertical }); F.set(id, Object.assign(fontName(o.name, { bold: o.bold, black: o.black, italic: o.italic, mono: o.isMonospace, serif: o.isSerifFont }), { raw: o.name || '' })); } return raw.get(id); };
  const font = id => F.get(id) || { name: 'Arial', raw: '' }, bold = g => !!font(g.f).bold, math = g => /cmsy|cmex|cmmi|math|msam|msbm|mtmi|mtsy|mtex|^([A-Z]{6}\+)?symbol/i.test(font(g.f).raw);
  const page = async i => { const pg = await S.doc.getPage(i + 1), v = pg.getViewport({ scale: 1 }), ol = await pg.getOperatorList(), go = acts => scan(ol, pj.OPS, v.transform, id => get(pg, id), acts); let r = go(null);
    if (ol.fnArray.includes(pj.OPS.beginMarkedContentProps) && r.G.some(g => JOINED.test(g.u))) { try { const L = await pdflib(K); if (!W && !tried) { tried = true; W = await load(K, S.bytes, S.pass); } if (W) { const t = stepsOf(L, W.getPages()[i]); if (/ActualText/.test(t)) r = go(actualTexts(t)); } } catch (e) { console.warn(e); } } r.G = useActual(r.G);
    /* ticked boxes of a form are drawn by hand: they become a sign */ let notes = []; try { notes = await pg.getAnnotations(); } catch (e) {} for (const a of notes) if (a.subtype === 'Widget' && (a.checkBox || a.radioButton) && a.rect && !a.hidden) { const q = v.convertToViewportRectangle(a.rect), x0 = Math.min(q[0], q[2]), x1 = Math.max(q[0], q[2]), y0 = Math.min(q[1], q[3]), y1 = Math.max(q[1], q[3]), on = a.radioButton ? a.fieldValue === a.buttonValue : a.fieldValue && a.fieldValue !== 'Off'; r.G.push({ x0, y0: y1 - (y1 - y0) * 0.2, x1, y1: y1 - (y1 - y0) * 0.2, s: Math.max(7, Math.min(14, (y1 - y0) * 0.95)), a: 0, u: on ? '\u2611' : '\u2610', f: '', c: '#000000', mc: null }); }
    try { r.links = notes.filter(a => a.subtype === 'Link' && a.url).map(a => { const q = v.convertToViewportRectangle(a.rect); return { x0: Math.min(q[0], q[2]), y0: Math.min(q[1], q[3]), x1: Math.max(q[0], q[2]), y1: Math.max(q[1], q[3]), url: a.url }; }); } catch (e) { r.links = []; }
    const p = layout(r, v.width, v.height, { bold, math }); return Object.assign(p, { pg, view: v, ol, OPS: pj.OPS }); };
  return { font, page };
};

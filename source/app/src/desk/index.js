/* The lazy part "desk": loaded only when somebody needs one of these. */
import { h } from '../core.js';
import { I } from '../icons.js';
import * as word from './word.js';
import { xlsx } from './sheet.js';
import * as slides from './slides.js';
import * as draw from './draw.js';
import * as snap from './snap.js';
import * as photo from './photo.js';
import * as qr from './qr.js';
import { importAny } from './importer.js';
import { IDEAS } from './ideas.js';
import { NEWS } from './news.js';
import css from './desk.css';
let K = null; export const init = k => { if (K === k) return; K = k; for (const m of [word, draw, snap, photo, qr]) m.init(k); if (!document.getElementById('deskcss')) document.head.append(h('style#deskcss', css)); };
export const docx = (...a) => word.docx(...a), snapSheet = (...a) => snap.snapSheet(...a), block = (...a) => draw.block(...a);
export { xlsx, slides, importAny, IDEAS, NEWS, snap, draw, photo, qr };
/* the tools of the group "Everyday" */
export const open = (kind, o = {}) => {
  if (kind === 'qr') return qr.qrSheet(o.t); const A = K.att().filter(a => a.k === 'pic'), src = a => a && (a.file || a.full || a.d);
  if (kind === 'form') return photo.formSheet(o.src || src(A[0])); if (kind === 'pdf') return photo.pdfSheet(o.files || (A.length ? A.map(src) : null));
  if (kind === 'crop') { const a = o.a; if (!a) return photo.editSheet(o.src || null); return photo.editSheet(src(a), async f => { const L = K.att(), i = L.indexOf(a), p = await K.photo(f), n = { k: 'pic', n: a.n, d: p.d, full: p.full, file: f }; if (i >= 0) L.splice(i, 1, n); else L.push(n); K.paint(); }); }
};
export const newsSheet = () => { const close = K.sheet('What is new', NEWS.flatMap(n => [h('h3.grp', 'Version ' + n.v), h('small', n.d), ...n.l.map(([ic, t, d, go]) => { const kids = [h('span', { style: { display: 'contents', color: 'var(--link)' }, html: I(ic) }), h('div', h('b', t), h('small', d))]; return go ? h('button.opt', { type: 'button', onclick: () => { close(); if (go === 'ideas') K.put('/'); else K.start(go); } }, kids) : h('div.opt', kids); })]), { tall: true }); };

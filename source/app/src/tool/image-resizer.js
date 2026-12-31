/* New pixel sizes for photos: by pixels, by percent or by the longest side, with or without the old form. Many at once, all on the device */
import { rename } from './_P_file.js';
import { CSS as UI, batch, tell } from './_P_ui.js';
import { PICS, open, write, shrink, clear, fitBox, demoFile } from './_P_img.js';

/* The new size of a picture of w x h. o.mode: px (o.w, o.h, o.keep = the form stays), pc (o.pc percent), side (o.side = longest side). o.grow = small pictures may get larger.
   Gives [width, height] or null when numbers are missing */
export const target = (w, h, o) => {
  let W, H; const ok = x => x > 0 && isFinite(x);
  if (o.mode === 'pc') { if (!ok(o.pc)) return null; W = w * o.pc / 100; H = h * o.pc / 100; }
  else if (o.mode === 'side') { if (!ok(o.side)) return null; const k = o.side / Math.max(w, h); W = w * k; H = h * k; }
  else if (o.keep) { if (!ok(o.w) && !ok(o.h)) return null; const k = Math.min(ok(o.w) ? o.w / w : Infinity, ok(o.h) ? o.h / h : Infinity); W = w * k; H = h * k; }
  else { if (!ok(o.w) || !ok(o.h)) return null; W = o.w; H = o.h; }
  if (!o.grow && (W > w || H > h) && (o.mode !== 'px' || o.keep)) { W = w; H = h; }
  return [Math.max(1, Math.min(16384, Math.round(W))), Math.max(1, Math.min(16384, Math.round(H)))];
};
export const tests = [[() => target(4000, 3000, { mode: 'px', w: 800, keep: 1 }), [800, 600]], [() => target(4000, 3000, { mode: 'px', w: 800, h: 300, keep: 1 }), [400, 300]], [() => target(4000, 3000, { mode: 'px', w: 800, h: 800 }), [800, 800]], [() => target(4000, 3000, { mode: 'pc', pc: 25 }), [1000, 750]], [() => target(3000, 4000, { mode: 'side', side: 1280 }), [960, 1280]], [() => target(400, 300, { mode: 'side', side: 1280 }), [400, 300]], [() => target(400, 300, { mode: 'side', side: 1280, grow: 1 }), [1280, 960]], [() => target(400, 300, { mode: 'px', keep: 1 }), null], [() => target(1001, 667, { mode: 'pc', pc: 50 }), [501, 334]]];

export default {
  slug: 'image-resizer', name: 'Image resizer', group: 'photo', top: 9, icon: '<rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M8 16l8-8M12 8h4v4M8 12v4h4"/>',
  title: 'Image resizer: change the pixels of photos, many at once',
  desc: 'Resize photos to exact pixels, by percent or by the longest side. Keep the form, cut or add bars. Many at once, free. The photos stay on your device.',
  lead: 'Give your photos a new size in pixels, many at once.',
  words: 'resize image photo resizer change pixels width height percent 1280 1920 reduce dimensions photo size badalna bulk resize',
  near: ['image-compressor', 'image-cropper', 'image-converter', 'photo-resizer'],
  how: ['Choose one photo or many.', 'Type the new width & height, a percent, or the longest side.', 'Save each photo, or all of them as one ZIP file.'],
  faq: [['Are my photos uploaded?', 'No. The new sizes are made by your browser on your own device.'],
    ['What does \u201cKeep the form\u201d mean?', 'The picture is not pulled wide or high. If you give a width & a height, the photo gets as large as fits into both. Without it the photo gets exactly your pixels: stretched, cut at the edges, or with bars in your colour.'],
    ['Does a smaller photo stay sharp?', 'Yes. The tool makes the picture smaller in several steps, which keeps fine lines clean. Making a small photo larger never adds detail, so that is off unless you switch it on.'],
    ['I need a size in KB, not in pixels. What now?', 'Use the tool \u201cImage compressor\u201d: there you type the KB, & it finds the quality & the pixels by itself.'],
    ['Which numbers are common?', 'Full HD screens show 1,920 \u00d7 1,080 pixels. For e-mail & chats a longest side of 1,280 to 1,600 pixels is plenty. A print of 10 \u00d7 15 cm needs about 1,200 \u00d7 1,800 pixels.']],
  css: UI,
  go(K) {
    const mode = K.pick('Size by', [['px', 'Pixels'], ['pc', 'Percent'], ['side', 'Longest side']], { key: 'mode' }), w = K.num('Width', { key: 'w', value: 1280, unit: 'px', min: 1, max: 16384, whole: 1 }), h = K.num('Height', { key: 'h', value: '', unit: 'px', min: 1, max: 16384, whole: 1, place: 'by itself' }), keep = K.check('Keep the form', { key: 'keep', value: 1 }), fit = K.pick('When the form changes', [['cut', 'Fill & cut'], ['bars', 'Bars'], ['pull', 'Stretch']], { key: 'fit' }), bg = K.color('Colour of the bars', { key: 'bg', value: '#ffffff' }), pc = K.num('Percent', { key: 'pc', value: 50, unit: '%', slider: [5, 200, 5], min: 1, max: 1000 }), side = K.num('Longest side', { key: 'side', value: 1600, unit: 'px', min: 1, max: 16384, whole: 1 }), fast = K.pick('Common', [[0, 'Own'], [800, '800'], [1280, '1,280'], [1920, '1,920'], [2560, '2,560']], { key: false, chips: 1 }), grow = K.check('Make small photos larger too', { key: 'grow' }), to = K.pick('Kind of file', [['same', 'As it is'], ['jpg', 'JPG'], ['png', 'PNG'], ['webp', 'WebP']], { key: 'to' }), q = K.num('Quality', { key: 'q', value: 90, unit: '%', slider: [30, 100, 1], min: 5, max: 100 }); let lastFast = 0;
    const opt = () => ({ mode: mode.v, w: w.v, h: h.v, keep: keep.v, pc: pc.v, side: side.v, grow: grow.v });
    const B = batch(K, { accept: PICS, label: 'Choose your photos', thing: 'photo', zip: 'resized photos.zip', icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 15.500l4-4 3.500 3.500 2.500-2.500 5 4.500M9 9.500h.01"/>', empty: 'Your photos in the new size appear here.', sig: () => JSON.stringify([opt(), fit.v, bg.v, to.v, q.v]),
      make: async p => { const o = opt(), r = await open(K, p.f), T = target(r.c.width, r.c.height, o); if (!T) throw tell(o.mode === 'px' ? (o.keep ? 'Type a width or a height.' : 'Type a width & a height.') : 'Type the new size.'); const [W, H] = T, src = r.c; let c; const same = Math.abs(W / H - src.width / src.height) < 0.01 || mode.v !== 'px' || keep.v;
        if (same || fit.v === 'pull') { if (W <= src.width && H <= src.height) c = shrink(src, W, H); else { c = K.canvas(W, H); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, W, H); } }
        else { const [x, y, a, b] = fitBox(src.width, src.height, W, H, fit.v === 'cut'), s = a < src.width ? shrink(src, a, b) : src; c = K.canvas(W, H); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (fit.v === 'bars') { g.fillStyle = bg.v; g.fillRect(0, 0, W, H); } g.drawImage(s, x, y, a, b); }
        const k0 = r.kind === 'png' || r.kind === 'webp' ? r.kind : (r.kind === 'gif' || r.kind === 'svg' || r.kind === 'ico') && clear(c) ? 'png' : 'jpg', k = to.v === 'same' ? k0 : to.v, b = await write(K, c, k, { q: q.v / 100, bg: bg.v }), out = { blob: b, name: rename(p.f.name, k, ' ' + W + 'x' + H), note: K.fmt(r.w0) + ' \u00d7 ' + K.fmt(r.h0) + ' \u2192 ' + K.fmt(W) + ' \u00d7 ' + K.fmt(H) + ' pixels, ' + K.size(b.size) + (W === r.c.width && H === r.c.height && !r.small ? '. It was not larger than that' : '') }; if (c !== src) c.width = c.height = 0; src.width = src.height = 0; return out; } });
    K.live(() => { const m = mode.v, px = m === 'px'; w.hidden = h.hidden = keep.hidden = !px; fit.hidden = !px || keep.v; bg.hidden = fit.hidden || fit.v !== 'bars'; pc.hidden = m !== 'pc'; side.hidden = fast.hidden = m !== 'side'; if (+fast.v !== lastFast) { lastFast = +fast.v; if (lastFast) side.set(lastFast); } else if (lastFast && side.v !== lastFast) { lastFast = 0; fast.set(0); } q.hidden = to.v === 'png'; });
    K.sample = async () => B.add([await demoFile('Evening.jpg', 2400, 1600, 2), await demoFile('Tower.jpg', 1200, 1800, 5)]);
    return [B.drop, K.form(mode, K.two(w, h), keep, fit, bg, pc, side, fast, grow, to, q), B.out, B.box];
  },
  example: K => K.sample()
};

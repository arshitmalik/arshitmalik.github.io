/* Photos, signatures & papers for online forms: what well-known forms ask for, & the small helpers. The app & the page photo-resizer.html use the same file. */
const canvas = (w, ht) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(ht)); return c; };

/* ---------- the forms ---------- */
/* the day on which the sources were read. A notice can change every year, so the page says it */
export const READ = '31 December 2026';
export const PARTS = { photo: 'Photo', sign: 'Signature', thumb: 'Thumb print', text: 'Handwriting' };
/* w & h = pixels. mm = millimetres, they become pixels with dpi. lo & hi = KB. s = sources. Where sources differ, the numbers here fit all of them, & x says so */
export const FORMS = [
  { k: 'own', n: 'My own numbers', p: { photo: { hi: 50 }, sign: { hi: 20 }, thumb: { hi: 50 }, text: { hi: 100 } } },
  { k: 'bank', n: 'Bank exams (IBPS pattern)', y: 'Notices of 2024 to 2026', p: { photo: { w: 200, h: 230, dpi: 200, lo: 20, hi: 50 }, sign: { w: 140, h: 60, dpi: 200, lo: 10, hi: 20 }, thumb: { w: 240, h: 240, dpi: 200, lo: 20, hi: 50 }, text: { w: 800, h: 400, dpi: 200, lo: 50, hi: 100 } }, x: 'Sign with a black pen on white paper. The thumb is the left one. Write the declaration by hand, not in capital letters.', s: [['India Post Payments Bank: guidelines for scanning', 'https://ippbonline.bank.in/documents/20133/133019/1762777396948.pdf'], ['Punjab & Sind Bank: guidelines for scanning', 'https://punjabandsind.bank.in/system/uploads/document/2150_2024101518104187881.pdf'], ['Careers360: IBPS PO 2026', 'https://competition.careers360.com/articles/ibps-po-application-form']] },
  { k: 'neet', n: 'NEET (UG)', y: 'Rules of 2026', p: { photo: { mm: [35, 45], dpi: 300, lo: 10, hi: 200 }, sign: { mm: [35, 15], dpi: 300, lo: 10, hi: 100 } }, x: 'The bulletin asked for a recent passport-size photo with a light background. The finger prints have their own rule there.', s: [['Collegedunia, from the bulletin of NEET (UG) 2026', 'https://collegedunia.com/news/e-457-neet-photosize-and-signature-details'], ['Physics Wallah: NEET 2026', 'https://www.pw.live/neet/exams/neet-2026-photo-and-signature-guideline']] },
  { k: 'jee', n: 'JEE Main', y: 'Rules of 2026', p: { photo: { mm: [35, 45], dpi: 300, lo: 10, hi: 200 }, sign: { mm: [35, 15], dpi: 300, lo: 10, hi: 100 } }, x: 'One source names 300 KB as the limit of the photo, two name 200 KB. A file below 200 KB fits both.', s: [['Careers360: JEE Main 2026', 'https://engineering.careers360.com/articles/jee-main-photo-and-signature-guidelines'], ['Collegedunia: JEE Main 2026', 'https://collegedunia.com/exams/jee-main/photo-size-and-signature-guidelines']] },
  { k: 'upsc', n: 'UPSC', y: 'Rules of 2026', p: { photo: { w: 500, h: 500, dpi: 300, lo: 20, hi: 200 }, sign: { w: 500, h: 500, dpi: 300, lo: 20, hi: 100 } }, x: 'White background. Sign three times on one white sheet & take one picture of it. Sources name different limits (350 to 1,000 pixels, up to 200 or 300 KB): these numbers fit all of them.', s: [['Shiksha: UPSC 2026', 'https://www.shiksha.com/news/sarkari-exams-upsc-ias-2024-applications-closing-tomorrow-check-details-here-blogId-157361'], ['Vision IAS: rules of 2026', 'https://www.visionias.in/blog/english/upsc-new-photo-signature-rules-2026-dos-and-donts']] },
  { k: 'ssc', n: 'SSC CGL', y: 'Rules of 2026', p: { sign: { mm: [40, 20], dpi: 200, lo: 10, hi: 20 } }, x: 'The photo is taken live with the camera there, so only the signature is a file.', s: [['Physics Wallah: SSC CGL 2026', 'https://www.pw.live/ssc/exams/ssc-cgl-photo-and-signature-size-2026']] },
  { k: 'us', n: 'US visa (DS-160)', y: 'The rule of the State Department', p: { photo: { w: 600, h: 600, dpi: 300, hi: 240 } }, x: 'In colour, square, no glasses. 600 to 1,200 pixels are allowed.', s: [['U.S. Department of State: digital image requirements', 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html']] },
  { k: 'p35', n: '35 \u00d7 45 mm (passport size)', p: { photo: { mm: [35, 45], dpi: 300, hi: 100 } } },
  { k: 'p2', n: '2 \u00d7 2 inch', p: { photo: { mm: [50.8, 50.8], dpi: 300, hi: 200 } } }
];
export const formOf = k => FORMS.find(f => f.k === k) || FORMS[0];

/* ---------- units ---------- */
export const UNITS = { px: ['pixels', 0], cm: ['cm', 10], mm: ['mm', 1], in: ['inches', 25.4] };
export const toPx = (v, u, dpi) => { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); if (!(v > 0)) return 0; return Math.round(u === 'px' ? v : v * UNITS[u][1] / 25.4 * (dpi || 300)); };
export const fromPx = (p, u, dpi) => !p ? '' : u === 'px' ? String(Math.round(p)) : String(+(p * 25.4 / (dpi || 300) / UNITS[u][1]).toFixed(u === 'mm' ? 1 : 2));
/* the pixels that a part of a form asks for */
export const pixOf = q => q.w ? [q.w, q.h] : q.mm ? [toPx(q.mm[0], 'mm', q.dpi), toPx(q.mm[1], 'mm', q.dpi)] : [0, 0];
/* one line in plain words */
export const words = q => { const [w, h] = pixOf(q); return [w ? w + ' \u00d7 ' + h + ' pixels' : '', q.mm ? (q.mm[0] / 10) + ' \u00d7 ' + (q.mm[1] / 10) + ' cm' : '', q.lo ? q.lo + ' to ' + q.hi + ' KB' : q.hi ? 'at most ' + q.hi + ' KB' : ''].filter(Boolean).join(', '); };

/* ---------- a signature, a thumb print or a text on paper ---------- */
/* where is the ink? Single dark points (dust, noise) do not count. The answer is a box in the picture, or null */
export const inkBox = c => {
  const k = Math.min(1, 480 / Math.max(c.width, c.height)), s = canvas(c.width * k, c.height * k), g = s.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, s.width, s.height); g.drawImage(c, 0, 0, s.width, s.height);
  const W = s.width, H = s.height, d = g.getImageData(0, 0, W, H).data, on = new Uint8Array(W * H); let n = 0; for (let i = 0; i < on.length; i++) if (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11 < 172) { on[i] = 1; n++; } if (n < 12) return null;
  const col = new Uint32Array(W), row = new Uint32Array(H); let m = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!on[i]) continue; const near = on[i - 1] + on[i + 1] + on[i - W] + on[i + W] + on[i - W - 1] + on[i - W + 1] + on[i + W - 1] + on[i + W + 1]; if (near < 2) continue; col[x]++; row[y]++; m++; } if (m < 10) return null;
  /* the outer half percent on every side is cut off: a line at the edge of the paper, a shadow in the corner */
  const span = a => { const t = m * 0.004; let q = 0, lo = 0, hi = a.length - 1; for (let i = 0; i < a.length; i++) { q += a[i]; if (q > t) { lo = i; break; } } q = 0; for (let i = a.length - 1; i >= 0; i--) { q += a[i]; if (q > t) { hi = i; break; } } return [lo, hi + 1]; }, [x0, x1] = span(col), [y0, y1] = span(row); return { x: x0 / k, y: y0 / k, w: (x1 - x0) / k, h: (y1 - y0) / k };
};
/* white paper around the picture, so that the frame may lie beyond its edge */
export const roomy = (c, m) => { const n = canvas(c.width + 2 * m, c.height + 2 * m), g = n.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n.width, n.height); g.drawImage(c, m, m); return n; };

/* ---------- name & date below the photo, as many Indian forms want it ---------- */
export const lineHigh = (h, n) => n ? Math.max(11, Math.round(h * 0.075)) * n * 1.24 + Math.max(4, h * 0.02) : 0;
export const named = (c, L, H) => { const n = L.length, sh = Math.round(lineHigh(H, n)), out = canvas(c.width, c.height + sh), g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, out.width, out.height); g.drawImage(c, 0, 0); g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; const each = (sh - Math.max(2, H * 0.01)) / n; L.forEach((t, i) => { let s = Math.max(11, Math.round(H * 0.075)); do { g.font = '700 ' + s + 'px -apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",Arial,sans-serif'; s -= 0.5; } while (s > 5 && g.measureText(t).width > c.width * 0.96); g.fillText(t, c.width / 2, c.height + each * (i + 0.56)); }); return out; };

/* ---------- many small photos on one paper ---------- */
export const PAPER = { '4x6': ['4 \u00d7 6 inch', 101.6, 152.4], a4: ['A4', 210, 297], letter: ['Letter', 215.9, 279.4] };
/* mm = [width, height] of one photo. The paper lies the way that takes more photos */
export const lay = (mm, pw, ph, tight) => { const edge = tight ? 0 : 3, gap = tight ? 0 : 2, fit = (a, b) => [Math.max(0, Math.floor((a - 2 * edge + gap) / (mm[0] + gap) + 1e-6)), Math.max(0, Math.floor((b - 2 * edge + gap) / (mm[1] + gap) + 1e-6))], A = fit(pw, ph), B = fit(ph, pw), wide = B[0] * B[1] > A[0] * A[1]; return { nx: (wide ? B : A)[0], ny: (wide ? B : A)[1], W: wide ? ph : pw, H: wide ? pw : ph, gap }; };
export const sheetOf = (c, mm, paper, tight) => {
  const [, pw, ph] = PAPER[paper], D = 300 / 25.4, { nx, ny, W, H, gap } = lay(mm, pw, ph, tight); if (nx < 1 || ny < 1) return null;
  const o = canvas(W * D, H * D), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.height); const x0 = (W - nx * mm[0] - (nx - 1) * gap) / 2, y0 = (H - ny * mm[1] - (ny - 1) * gap) / 2;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (x0 + i * (mm[0] + gap)) * D, y = (y0 + j * (mm[1] + gap)) * D, w = mm[0] * D, ht = mm[1] * D; g.drawImage(c, x, y, w, ht); g.strokeStyle = '#b9bec9'; g.lineWidth = 1; g.strokeRect(x - 0.5, y - 0.5, w + 1, ht + 1); }
  return { c: o, n: nx * ny, page: [W / 25.4 * 72, H / 25.4 * 72] };
};

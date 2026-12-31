/* PNG pictures become JPG files: clear parts get a colour, the quality can be set, many at once. All on the device */
import { rename, less } from './_P_file.js';
import { CSS as UI, batch } from './_P_ui.js';
import { open, write, clear, demo } from './_P_img.js';

/* a colour such as #1a2b3c as three numbers */
export const rgb = h => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(h).trim()); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; };
/* black or white letters on this colour? By the brightness that the eye sees */
export const dark = h => { const [r, g, b] = rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b < 140; };
export const tests = [[() => rgb('#1a2b3c'), [26, 43, 60]], [() => rgb('nonsense'), [255, 255, 255]], [() => dark('#000000'), true], [() => dark('#ffee00'), false], [() => rename('Screen Shot.png', 'jpg'), 'Screen Shot.jpg'], [() => less(900, 300), 67]];

export default {
  slug: 'png-to-jpg', name: 'PNG to JPG', group: 'photo', top: 8, icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 12h4l2-2 2 4 2-2h6M8 8.500h.01"/>',
  title: 'PNG to JPG converter: smaller files, many at once',
  desc: 'Turn PNG pictures & screenshots into small JPG files. Choose the colour for clear parts & the quality. Many at once, free. Nothing is uploaded.',
  lead: 'PNG pictures become small JPG files that every form accepts.',
  words: 'png to jpg png to jpeg convert png jpg screenshot to jpg png ko jpg transparent background white png2jpg',
  near: ['image-converter', 'image-compressor', 'webp-to-jpg', 'heic-to-jpg'],
  how: ['Choose your PNG pictures.', 'Choose the colour that clear parts get, & the quality.', 'Save each JPG, or all of them as one ZIP file.'],
  faq: [['Why do forms ask for JPG & not PNG?', 'A JPG of a photo is often 5 to 10 times smaller than the same PNG. Many forms accept only JPG for that reason.'],
    ['What happens to the clear background of my PNG?', 'JPG knows no clear parts. So they are filled with one colour. White is the usual choice. For a logo on a dark page choose black or your own colour. The list shows which pictures had clear parts.'],
    ['Which quality is right?', '90 % looks like the original & is much smaller. For screenshots with small letters stay at 90 % or above: at low quality, JPG draws grey shadows around letters. For photos 75 % is often enough.'],
    ['When is PNG the better choice?', 'For drawings, signs & screenshots with few colours a PNG can be smaller than a JPG, & it stays perfectly sharp. The list tells you when the JPG got larger than your PNG.'],
    ['Are my pictures uploaded?', 'No. Everything happens in your browser on your own device.']],
  css: UI,
  go(K) {
    const bg = K.color('Colour for clear parts', { key: 'bg', value: '#ffffff' }), q = K.num('Quality', { key: 'q', value: 90, unit: '%', slider: [30, 100, 1], min: 5, max: 100 });
    const B = batch(K, { accept: 'image/png,.png,image/*', label: 'Choose PNG pictures', thing: 'picture', zip: 'jpg pictures.zip', small: 1, icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 15.500l4-4 3.500 3.500 2.500-2.500 5 4.500M9 9.500h.01"/>', empty: 'Your JPG files appear here.', sig: () => [bg.v, q.v].join(),
      make: async p => { const r = await open(K, p.f), see = clear(r.c), b = await write(K, r.c, 'jpg', { q: q.v / 100, bg: bg.v, opaque: !see }), n = less(p.f.size, b.size), out = { blob: b, name: rename(p.f.name, 'jpg'), note: K.size(p.f.size) + ' \u2192 ' + K.size(b.size) + (n > 0 ? ' (' + n + ' % less)' : ' (larger: for this picture PNG is the better kind)') + ', ' + K.fmt(r.c.width) + ' \u00d7 ' + K.fmt(r.c.height) + (see ? '. Clear parts were filled' : '') }; r.c.width = r.c.height = 0; return out; } });
    K.sample = async () => { const c = demo(1200, 800, 3), g = c.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.ellipse(600, 400, 560, 370, 0, 0, 7); g.fill(); B.add([new File([await K.blob(c, 'image/png')], 'Round picture.png', { type: 'image/png' })]); };
    return [B.drop, K.form(bg, q), B.out, B.box];
  },
  example: K => K.sample()
};

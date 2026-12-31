/* Changes the kind of pictures: JPG, PNG, WebP, AVIF, GIF, BMP, ICO & TIFF, from almost every kind that exists, many at once. All on the device */
import { rename, less, ext } from './_P_file.js';
import { CSS as UI, batch } from './_P_ui.js';
import { KINDS, PICS, canWrite, turnInto, demoFile } from './_P_img.js';

/* which kinds know clear (see-through) parts, & which lose a little quality to get small */
export const CLEAR = { png: 1, webp: 1, avif: 1, gif: 1, ico: 1 }, LOSSY = { jpg: 1, webp: 1, avif: 1 };
/* the sizes inside an ICO file for a wished largest one */
export const icoSizes = top => [16, 32, 48, 64, 128, 256].filter(s => s <= top);
export const tests = [[() => rename('Holiday.photo.HEIC', 'jpg'), 'Holiday.photo.jpg'], [() => icoSizes(48), [16, 32, 48]], [() => icoSizes(256).length, 6], [() => !!CLEAR.jpg, false], [() => ext('a.b.WebP'), 'webp'], [() => less(400, 100), 75]];

export default {
  slug: 'image-converter', name: 'Image converter', group: 'photo', top: 9, icon: '<rect x="3.500" y="4" width="9" height="8" rx="2"/><rect x="11.500" y="12" width="9" height="8" rx="2"/><path d="M16 4.500a4 4 0 0 1 2.500 5.500M17 10.500l1.500-.500.500-1.500M8 19.500A4 4 0 0 1 5.500 14M7 13.500 5.500 14 5 15.500"/>',
  title: 'Image converter: JPG, PNG, WebP, HEIC, SVG, BMP, ICO',
  desc: 'Convert photos between JPG, PNG, WebP, AVIF, GIF, BMP, ICO & TIFF. Opens HEIC & SVG too. Many at once, free, no account. Nothing is uploaded.',
  lead: 'Change the kind of your pictures, many at once.',
  words: 'image converter convert photo format jpg png webp heic svg to png bmp ico tiff avif gif jpeg change photo type photo format badalna',
  near: ['image-compressor', 'heic-to-jpg', 'png-to-jpg', 'webp-to-jpg', 'image-resizer'],
  how: ['Choose your pictures. Almost every kind works, also HEIC photos of an iPhone & SVG drawings.', 'Choose the new kind. For JPG, WebP & AVIF you can set the quality.', 'Save each picture, or all of them as one ZIP file.'],
  faq: [['Are my pictures uploaded?', 'No. Your browser changes the pictures on your own device. They are not sent anywhere.'],
    ['Which kind shall I choose?', 'JPG for photos: small & accepted everywhere. PNG for screenshots, drawings & pictures with clear parts: no loss, but larger. WebP is smaller than both & fits websites. ICO is the small sign of a website. BMP & TIFF are large & only needed for old programs or printers.'],
    ['What happens to clear (see-through) parts?', 'PNG, WebP, AVIF, GIF & ICO keep them. JPG, BMP & TIFF cannot: there the clear parts get the background colour that you choose.'],
    ['Why is AVIF missing in my list?', 'Only some browsers can write AVIF. The tool asks your browser at the start & shows AVIF only when it works. Every current browser can open AVIF.'],
    ['How large is a picture from an SVG drawing?', 'An SVG has no pixels: it is drawn anew at every size. So you choose the width in pixels, & the picture is sharp at exactly that size.'],
    ['Does the place where a photo was taken stay in the file?', 'No. The new file holds only the picture. Camera data such as place & time are left out.']],
  css: UI,
  async go(K) {
    const L = [['jpg', 'JPG'], ['png', 'PNG'], ['webp', 'WebP']]; if (await canWrite('avif').catch(() => false)) L.push(['avif', 'AVIF']); L.push(['gif', 'GIF'], ['bmp', 'BMP'], ['ico', 'ICO'], ['tiff', 'TIFF']);
    const to = K.pick('New kind', L, { key: 'to', chips: 1 }), q = K.num('Quality', { key: 'q', value: 90, unit: '%', slider: [20, 100, 1], min: 5, max: 100 }), bg = K.color('Colour under clear parts', { key: 'bg', value: '#ffffff' }), sw = K.num('Width of SVG drawings', { key: 'svg', value: 1024, unit: 'pixels', min: 16, max: 8000, whole: 1 }), top = K.pick('Largest size in the ICO', [[48, '48'], [64, '64'], [128, '128'], [256, '256']], { key: 'ico' }), tip = K.note('');
    const B = batch(K, { accept: PICS, label: 'Choose your pictures', thing: 'picture', zip: 'pictures.zip', icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 15.500l4-4 3.500 3.500 2.500-2.500 5 4.500M9 9.500h.01"/>', empty: 'Your new pictures appear here.', sig: () => [to.v, q.v, bg.v, sw.v, top.v].join(),
      make: async p => { const k = to.v, r = await turnInto(K, p.f, k, { q: q.v / 100, bg: bg.v, svg: /\.svg$/i.test(p.f.name) || p.f.type === 'image/svg+xml' ? sw.v || 1024 : 0, sizes: icoSizes(+top.v), most: k === 'gif' ? 4e6 : 0 }); if (r.blob.size > p.f.size * 1.3 && LOSSY[ext(p.f.name) === 'jpeg' ? 'jpg' : ext(p.f.name)] && !LOSSY[k]) r.note += '. Larger than before: ' + KINDS[k][1] + ' saves photos without loss'; return r; } });
    K.live(() => { const k = to.v; q.hidden = !LOSSY[k]; bg.hidden = !!CLEAR[k]; top.hidden = k !== 'ico'; sw.hidden = !B.items.some(p => /\.svg$/i.test(p.f.name)); tip.textContent = k === 'gif' ? 'GIF knows only 256 colours. Photos look grainy; drawings look fine.' : k === 'ico' ? 'The picture is fitted into squares. Clear parts stay clear.' : k === 'bmp' || k === 'tiff' ? 'These files are not packed, so they are large.' : ''; tip.hidden = !tip.textContent; });
    K.sample = async () => B.add([await demoFile('Evening.jpg', 1600, 1100, 0), await demoFile('Lake.png', 900, 700, 1)]);
    return [B.drop, K.form(to, q, bg, top, sw, tip), B.out, B.box];
  },
  example: K => K.sample()
};

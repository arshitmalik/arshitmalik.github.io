/* HEIC photos of an iPhone become JPG files that open everywhere. Date, camera & place can stay in the photo. Many at once, all on the device */
import { rename } from './_P_file.js';
import { CSS as UI, batch } from './_P_ui.js';
import { open, write, demo } from './_P_img.js';
import { heicExif, upright, withExif } from './_P_exif.js';

const be = (...a) => a, box = (t, ...kids) => { const b = kids.flat(), n = b.length + 8; return [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255, ...[...t].map(c => c.charCodeAt(0)), ...b]; };
/* a tiny file in the form of a HEIC with only an Exif block inside, for the tests */
const TIFF = [0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0], tiny = () => { const ftyp = box('ftyp', ...'heic'.split('').map(c => c.charCodeAt(0)), 0, 0, 0, 0), iinf = box('iinf', 0, 0, 0, 0, 0, 1, box('infe', 2, 0, 0, 0, 0, 7, 0, 0, ...'Exif'.split('').map(c => c.charCodeAt(0)), 0)), at = ftyp.length + 8 + 4 + iinf.length + 8 + 4 + 2 + 2 + 2 + 2 + 2 + 4 + 4 + 8, iloc = box('iloc', 0, 0, 0, 0, 0x44, 0, 0, 1, 0, 7, 0, 0, 0, 1, ...be(at >>> 24, at >> 16 & 255, at >> 8 & 255, at & 255), 0, 0, 0, 4 + TIFF.length), meta = box('meta', 0, 0, 0, 0, iinf, iloc), mdat = box('mdat', 0, 0, 0, 0, TIFF); return new Uint8Array([...ftyp, ...meta, ...mdat]); };
export const tests = [[() => [...(heicExif(tiny()) || [])].slice(0, 4), [0x49, 0x49, 42, 0]], [() => upright(new Uint8Array(TIFF))[18], 1], [() => new Uint8Array(TIFF)[18], 6], [() => heicExif(new Uint8Array(40)), null], [() => [...withExif(new Uint8Array([0xff, 0xd8, 0xff, 0xdb]), new Uint8Array([1, 2]))], [0xff, 0xd8, 0xff, 0xe1, 0, 10, 0x45, 0x78, 0x69, 0x66, 0, 0, 1, 2, 0xff, 0xdb]], [() => rename('IMG_2031.HEIC', 'jpg'), 'IMG_2031.jpg']];

export default {
  slug: 'heic-to-jpg', name: 'HEIC to JPG', group: 'photo', top: 8, icon: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M10.500 5h3M9.500 15l2-2.500 1.500 1.500 1-1 1 1.500M10.500 9.500h.01"/>',
  title: 'HEIC to JPG converter: iPhone photos, many at once',
  desc: 'Turn HEIC photos of an iPhone into JPG files that open on Windows, Android & in every form. Keeps the date & place if you want. Nothing is uploaded.',
  lead: 'iPhone photos (HEIC) become JPG files that open everywhere.',
  words: 'heic to jpg heic to jpeg heif convert iphone photo open heic windows android heic ko jpg apple photo to jpg',
  near: ['image-converter', 'image-compressor', 'png-to-jpg', 'exif-viewer-remover'],
  how: ['Choose your HEIC photos, as many as you like.', 'Set the quality. Decide if the date, the camera & the place shall stay inside the photos.', 'Save each JPG, or all of them as one ZIP file.'],
  faq: [['What is HEIC?', 'HEIC is the kind of photo that iPhones save. It needs about half the room of a JPG, but Windows, many Android phones, websites & forms cannot open it.'],
    ['Are my photos uploaded?', 'No. The photos are changed on your own device. Browsers that cannot read HEIC by themselves load a reading program of about 2 MB from this website once. Your photos are never sent.'],
    ['Does the date & the place of the photo stay?', 'Yes, if the switch is on: the camera data (Exif) are copied into the JPG, so your photo app still sorts by date. Switch it off before you share photos with strangers, because the data can hold the place where you stood.'],
    ['Which quality shall I take?', '92 % looks like the original. The JPG is then about twice as large as the HEIC, because HEIC packs better. For e-mail 80 % is fine.'],
    ['Why does my iPhone sometimes give a JPG by itself?', 'When you choose a photo for a website on the iPhone, it often changes it to JPG before the site gets it. Then there is nothing left to do: the tool passes such a photo through in the wished quality.'],
    ['One of my files has several photos inside. What happens?', 'A HEIC can hold a row of photos, for example a burst. The tool takes the main photo.']],
  css: UI,
  go(K) {
    const q = K.num('Quality', { key: 'q', value: 92, unit: '%', slider: [40, 100, 1], min: 10, max: 100 }), keep = K.check('Keep date, camera & place', { key: 'keep', value: 1, hint: 'The camera data stay inside the JPG' });
    const B = batch(K, { accept: '.heic,.heif,image/heic,image/heif,image/*', label: 'Choose HEIC photos', thing: 'photo', zip: 'jpg photos.zip', icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 15.500l4-4 3.500 3.500 2.500-2.500 5 4.500M9 9.500h.01"/>', empty: 'Your JPG files appear here.', sig: () => [q.v, keep.v].join(),
      make: async p => { const r = await open(K, p.f); let b = await write(K, r.c, 'jpg', { q: q.v / 100 }), data = false; if (keep.v && r.kind === 'heic') { const t = heicExif(new Uint8Array(await p.f.arrayBuffer())); if (t) { const u = withExif(new Uint8Array(await b.arrayBuffer()), upright(t)); if (u.length > b.size) { b = new Blob([u], { type: 'image/jpeg' }); data = true; } } }
        const out = { blob: b, name: rename(p.f.name, 'jpg'), note: K.size(p.f.size) + ' \u2192 ' + K.size(b.size) + ', ' + K.fmt(r.c.width) + ' \u00d7 ' + K.fmt(r.c.height) + (data ? '. Camera data kept' : '') + (r.kind !== 'heic' ? '. This file was no HEIC, but it works too' : '') + (r.small ? '. Made smaller to fit the memory' : '') }; r.c.width = r.c.height = 0; return out; } });
    K.sample = async () => B.add([new File([await K.blob(demo(1600, 1200, 5), 'image/jpeg', 0.95)], 'IMG_2031.jpg', { type: 'image/jpeg' })]);
    return [B.drop, K.form(q, keep), B.out, B.box];
  },
  example: K => K.sample()
};

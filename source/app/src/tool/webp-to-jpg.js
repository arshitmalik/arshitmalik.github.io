/* WebP pictures become JPG (or PNG when they have clear parts). Moving WebP pictures give all their single pictures. All on the device */
import { rename, zipOf, stem } from './_P_file.js';
import { CSS as UI, batch, tell } from './_P_ui.js';
import { open, write, clear, demo } from './_P_img.js';

/* is a WebP file a moving one? Its head (VP8X) has a mark for that: bit 2 of byte 20 */
export const moving = u => u.length > 21 && u[12] === 0x56 && u[13] === 0x50 && u[14] === 0x38 && u[15] === 0x58 && (u[20] & 2) === 2;
/* which kind a picture gets: by the wish, or JPG & only for clear pictures PNG */
export const kindFor = (wish, see) => wish === 'auto' ? (see ? 'png' : 'jpg') : wish;
/* the name of one single picture of a moving one */
export const frameName = (name, i, n) => stem(name) + ' ' + String(i + 1).padStart(String(n).length, '0');
const HEAD = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x58, 10, 0, 0, 0];
export const tests = [[() => moving(new Uint8Array([...HEAD, 0x02, 0, 0, 0])), true], [() => moving(new Uint8Array([...HEAD, 0x10, 0, 0, 0])), false], [() => kindFor('auto', true), 'png'], [() => kindFor('auto', false), 'jpg'], [() => kindFor('jpg', true), 'jpg'], [() => frameName('Cat.webp', 4, 120), 'Cat 005']];

export default {
  slug: 'webp-to-jpg', name: 'WebP to JPG', group: 'photo', top: 7, icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M7 9.500l1.500 5 1.500-4 1.500 4 1.500-5M15.500 9.500h2M15.500 12h1.500M15.500 9.500v5h2"/>',
  title: 'WebP to JPG converter, also PNG, many at once',
  desc: 'Turn WebP pictures from websites into JPG or PNG files that every program opens. Moving WebP gives all its pictures. Free, nothing is uploaded.',
  lead: 'WebP pictures from the web become JPG or PNG files that open everywhere.',
  words: 'webp to jpg webp to jpeg webp to png convert webp image open webp file webp ko jpg animated webp frames',
  near: ['image-converter', 'png-to-jpg', 'heic-to-jpg', 'image-compressor'],
  how: ['Choose your WebP pictures.', 'Choose JPG, PNG, or \u201cBy itself\u201d: then pictures with clear parts become PNG & all others JPG.', 'Save each picture, or all of them as one ZIP file.'],
  faq: [['What is WebP?', 'WebP is a kind of picture that websites use, because its files are small. Many older programs, printers & forms cannot open it. JPG & PNG open everywhere.'],
    ['Why \u201cBy itself\u201d?', 'A WebP can have clear (see-through) parts, for example a logo without background. JPG cannot keep them, PNG can. With \u201cBy itself\u201d each picture gets the kind that keeps all of it.'],
    ['What happens with a moving WebP?', 'A JPG cannot move. Switch on \u201cAll pictures of a moving WebP\u201d, & you get every single picture, packed in one ZIP file. Without the switch you get the first picture. This needs a current Chrome, Edge, Firefox or Safari.'],
    ['Does the quality suffer?', 'At 92 % you will not see a difference. PNG keeps every pixel exactly, but the file is larger.'],
    ['Are my pictures uploaded?', 'No. Your browser does the work on your own device.']],
  css: UI,
  go(K) {
    const to = K.pick('New kind', [['auto', 'By itself'], ['jpg', 'JPG'], ['png', 'PNG']], { key: 'to' }), q = K.num('Quality of JPG', { key: 'q', value: 92, unit: '%', slider: [30, 100, 1], min: 5, max: 100 }), bg = K.color('Colour under clear parts in a JPG', { key: 'bg', value: '#ffffff' }), all = K.check('All pictures of a moving WebP', { key: 'all', hint: 'As one ZIP file for each moving picture' });
    const save = async (c, see) => { const k = kindFor(to.v, see); return [await write(K, c, k, { q: q.v / 100, bg: bg.v, opaque: !see }), k]; };
    const B = batch(K, { accept: 'image/webp,.webp,image/*', label: 'Choose WebP pictures', thing: 'picture', zip: 'pictures.zip', icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4.500 15.500l4-4 3.500 3.500 2.500-2.500 5 4.500M9 9.500h.01"/>', empty: 'Your new pictures appear here.', sig: () => [to.v, q.v, bg.v, all.v].join(),
      make: async (p, ctl) => { const mv = moving(new Uint8Array(await p.f.slice(0, 32).arrayBuffer()));
        if (mv && all.v) { if (typeof ImageDecoder !== 'function') throw tell('This browser cannot take a moving WebP apart. The first picture works: switch off \u201cAll pictures\u201d.'); const d = new ImageDecoder({ data: await p.f.arrayBuffer(), type: 'image/webp' }); await d.tracks.ready; await d.completed; const n = d.tracks.selectedTrack.frameCount, F = []; let see = null; for (let i = 0; i < Math.min(n, 600); i++) { if (ctl.off) break; const fr = (await d.decode({ frameIndex: i })).image, c = K.canvas(fr.displayWidth, fr.displayHeight); c.getContext('2d').drawImage(fr, 0, 0); fr.close(); if (see == null) see = clear(c); const [b, k] = await save(c, see); F.push({ name: frameName(p.f.name, i, n) + '.' + k, blob: b }); c.width = c.height = 0; if (i % 5 === 4) await K.wait(0); } d.close(); const z = await zipOf(F); return { blob: z, name: stem(p.f.name) + ' pictures.zip', note: K.plural(F.length, 'picture') + ' of a moving WebP, ' + K.size(z.size) }; }
        const r = await open(K, p.f), see = clear(r.c), [b, k] = await save(r.c, see), out = { blob: b, name: rename(p.f.name, k), note: K.size(p.f.size) + ' \u2192 ' + K.size(b.size) + ', ' + K.fmt(r.c.width) + ' \u00d7 ' + K.fmt(r.c.height) + (see ? (k === 'png' ? '. Clear parts kept' : '. Clear parts were filled') : '') + (mv ? '. First picture of a moving WebP' : '') }; r.c.width = r.c.height = 0; return out; } });
    K.live(() => { q.hidden = to.v === 'png'; bg.hidden = to.v !== 'jpg'; });
    K.sample = async () => B.add([new File([await K.blob(demo(1400, 900, 4), 'image/webp', 0.9)], 'From a website.webp', { type: 'image/webp' })]);
    return [B.drop, K.form(to, q, bg, all), B.out, B.box];
  },
  example: K => K.sample()
};

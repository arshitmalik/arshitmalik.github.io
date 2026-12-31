/* Passport size photos: the right form, name & date below it, & many photos on one paper for the printer */
import { bench, css, face, asFile } from './_R_bench.js';
import { lay } from '../desk/forms.js';
const count = (a, b, W, H, t) => { const x = lay([a, b], W, H, t); return x.nx * x.ny; };
export const tests = [[() => count(35, 45, 101.6, 152.4), 8], [() => count(50.8, 50.8, 101.6, 152.4), 2], [() => count(50.8, 50.8, 101.6, 152.4, 1), 6], [() => count(35, 45, 210, 297), 30], [() => count(300, 300, 210, 297), 0], [() => count(25, 35, 101.6, 152.4), 12]];
export default {
  slug: 'passport-photo-maker', name: 'Passport size photo maker', group: 'photo', top: 8, h: 208, g: 282,
  icon: '<rect x="4" y="4" width="7" height="7.500" rx="1.200"/><rect x="13" y="4" width="7" height="7.500" rx="1.200"/><rect x="4" y="13.500" width="7" height="7" rx="1.200"/><rect x="13" y="13.500" width="7" height="7" rx="1.200"/><circle cx="7.500" cy="7" r="1.100"/><circle cx="16.500" cy="7" r="1.100"/>',
  title: 'Passport size photo maker, free: 35 × 45 mm & 2 × 2 inch', desc: 'Make passport size photos at home: right size, name & date below, many photos on one 4 × 6 or A4 paper. Free, & nothing is uploaded.',
  lead: 'One photo becomes a full sheet for the printer. Your photo never leaves this device.',
  words: 'passport size photo maker print passport photo 35x45 2x2 inch visa id card photo sheet 4x6 a4 name date stamp size passport photo banana',
  how: ['Choose the size, for example 35 × 45 mm.', 'Choose a photo & put the frame around head & shoulders.', 'Save one photo, or a paper with many of them for the printer.'],
  faq: [
    ['How large is a passport size photo?', 'In India & in many other countries 35 × 45 mm. In the United States 2 × 2 inch (51 × 51 mm). Your office can ask for another size, so read its rules first.'],
    ['How do I print it in the right size?', 'Save the paper as a PDF or a picture & print it at 100 %, without "fit to page". A photo shop can print the 4 × 6 inch file as a normal photo.'],
    ['How many photos fit on one paper?', 'On a 4 × 6 inch paper 8 photos of 35 × 45 mm, on an A4 paper 30. Of 2 × 2 inch photos 6 fit on 4 × 6 inch, if you choose "Use the whole paper".'],
    ['How must the photo look?', 'Most offices want a plain light background, even light, open eyes, no smile with teeth & the face straight to the camera. The exact rules stand on the page of your office.'],
    ['Is my photo uploaded?', 'No. It is cut & arranged in your browser.']
  ],
  near: ['photo-resizer', 'signature-resizer', 'image-compressor', 'image-cropper', 'image-to-pdf'], css,
  async example(K) { K.bench.take([await asFile(K, face(K), 'example.jpg')]); },
  go: K => bench(K, { first: 'p35', parts: ['photo'], sheet: 1 })
};

/* A photo, a signature, a thumb print or a handwritten line with the exact KB & the exact size that an online form asks for */
import { bench, css, table, face, asFile, place, photoHigh, fits } from './_R_bench.js';
import { toPx, words, formOf } from '../desk/forms.js';
export const tests = [
  [() => toPx(3.5, 'cm', 300), 413], [() => toPx(4.5, 'cm', 300), 531], [() => toPx('2', 'in', 300), 600], [() => toPx('3,5', 'cm', 200), 276], [() => toPx('', 'cm', 300), 0], [() => toPx(25.4, 'mm', 96), 96],
  [() => +place(20, 20, 50).toFixed(3), 0.24], [() => +place(50, 20, 50).toFixed(3), 0.8], [() => +place(35, 20, 50).toFixed(3), 0.52], [() => place(0, 20, 50), 0], [() => place(100, 0, 50) > 0.8 && place(100, 0, 50) <= 1, true], [() => +place(25, 0, 50).toFixed(3), 0.4],
  [() => photoHigh(531, 0), 531], [() => photoHigh(531, 2) < 460 && photoHigh(531, 2) > 420, true], [() => fits(43000, 20, 50), true], [() => fits(19999, 20, 50), false], [() => fits(50001, 20, 50), false],
  [() => words(formOf('bank').p.photo), '200 \u00d7 230 pixels, 20 to 50 KB'], [() => words(formOf('neet').p.sign), '413 \u00d7 177 pixels, 3.5 \u00d7 1.5 cm, 10 to 100 KB']
];
export default {
  slug: 'photo-resizer', name: 'Photo & signature resizer', group: 'photo', top: 9, h: 286, g: 216,
  icon: '<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/><circle cx="12" cy="10.300" r="2.300"/><path d="M7.800 16.500c.900-2 2.400-3 4.200-3s3.300 1 4.200 3"/>',
  title: 'Resize photo to 20 KB, 50 KB or 100 KB, exact pixels & cm', desc: 'Photo, signature & thumb print in the exact KB, pixels or cm of your online form. Works on your phone, nothing is uploaded, no account.',
  lead: 'Exact KB, pixels or cm for online forms. Your photo never leaves this device.',
  words: 'photo resizer image resize photo size kb 20kb 50kb 100kb 200kb signature resizer sign size passport pixels cm mm dpi online form exam bank ibps ssc upsc neet jee thumb impression handwritten declaration photo ka size kam karna chhota karna exact kb',
  how: ['Choose your form, or type the KB & the size that it asks for.', 'Choose your photo & move the frame.', 'Look at the gauge: green means that it fits. Save the file.'],
  faq: [
    ['How do I make a photo smaller than 50 KB?', 'Type 50 at "At most" & choose your photo. The tool looks for the highest quality that stays below 50 KB. If you type no width & no height, the photo keeps its form.'],
    ['The form says "between 20 KB & 50 KB". What do I do?', 'Type 50 at "At most" & 20 at "At least". If the file would be too small, the tool adds empty bytes inside the file. The picture stays the same.'],
    ['Is 1 KB 1,000 or 1,024 bytes?', 'Both are in use. This tool counts 1,000 for the upper limit & 1,024 for the lower one, so your file fits in both cases.'],
    ['Which size is 3.5 cm × 4.5 cm in pixels?', 'With 300 dots per inch it is 413 × 531 pixels. With 200 dots per inch it is 276 × 354 pixels.'],
    ['Can I use it for my signature?', 'Yes. Sign on white paper, take a photo & choose "Signature". The tool finds the ink, puts the frame around it & makes the paper white.'],
    ['Is my photo uploaded?', 'No. The whole work happens in your browser. You can switch the internet off after the page is open, & it still works.']
  ],
  near: ['passport-photo-maker', 'signature-resizer', 'image-compressor', 'image-to-pdf', 'image-cropper'], css, text: table(),
  ask: 'I need help with the photo for an online form. My question: ',
  async example(K) { K.bench.take([await asFile(K, face(K), 'example.jpg')]); },
  go: K => bench(K, {})
};

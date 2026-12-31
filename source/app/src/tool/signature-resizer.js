/* A signature for online forms: photo of the paper in, white background, exact KB & size out */
import { bench, css, scribble, asFile } from './_R_bench.js';
import { toPx, words, formOf } from '../desk/forms.js';
export const tests = [[() => toPx(3.5, 'cm', 300), 413], [() => toPx(1.5, 'cm', 300), 177], [() => words(formOf('bank').p.sign), '140 \u00d7 60 pixels, 10 to 20 KB'], [() => words(formOf('ssc').p.sign), '315 \u00d7 157 pixels, 4 \u00d7 2 cm, 10 to 20 KB']];
export default {
  slug: 'signature-resizer', name: 'Signature resizer', group: 'photo', top: 7, h: 236, g: 176,
  icon: '<path d="M4 16.500c2.500-6 4.500-9 5.500-8.300 1.400 1-3.500 7.500-1.700 8 1.500.400 2.500-3.200 3.700-3 1 .200-.300 2.700.900 2.900 1.300.200 1.800-1.900 3-1.900.900 0 .700 1.600 1.700 1.700 1 .100 1.700-.500 2.900-1.400M4 20h16"/>',
  title: 'Resize signature to 10 KB, 20 KB or 50 KB for online forms', desc: 'Take a photo of your signature: white paper, dark ink, exact KB, pixels or cm for your online form. Free, on your device, no upload.',
  lead: 'White paper, dark ink, exact KB. Your signature never leaves this device.',
  words: 'signature resizer resize signature sign 10kb 20kb 50kb signature size pixels cm online form ssc bank ibps neet jee upsc scan signature white background thumb impression hastakshar sign ka size',
  how: ['Sign with a dark pen on white paper & take a photo.', 'Choose your form, or type the KB & the size.', 'The frame finds the ink by itself. Save the file.'],
  faq: [
    ['How do I make my signature 20 KB?', 'Type 20 at "At most" & choose the photo of your signature. The tool finds the highest quality below 20 KB.'],
    ['The paper looks grey in my photo. What helps?', 'Leave "Clean white paper" on. It takes away shadows & makes the ink darker. Light from a window gives the clearest photo.'],
    ['Which pen is right?', 'Most forms ask for a black or dark blue pen on white paper. The rules of your form decide.'],
    ['Can I use it for a thumb print or a handwritten text?', 'Yes. Choose "Thumb print" or "Handwriting" above the numbers.'],
    ['Is my signature uploaded?', 'No. A signature is private. The whole work happens in your browser, & nothing is kept after you close the page.']
  ],
  near: ['photo-resizer', 'passport-photo-maker', 'sign-pdf', 'image-compressor'], css,
  async example(K) { K.bench.take([await asFile(K, scribble(K), 'example.jpg')]); },
  go: K => bench(K, { parts: ['sign', 'thumb', 'text'], label: 'Choose a photo of your signature' })
};

/* Bits, bytes, MB & GB with steps of 1,000 & of 1,024, & why a disk looks smaller in the computer */
import { DATA, val, unit, say, num } from './_T_units.js';
import { bench, UC } from './_T_conv.js';
/* a number of bytes as most computers show it: steps of 1,024, but written KB, MB, GB, TB */
export const shown = b => { const U = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB']; let i = 0, v = Math.abs(b); while (v >= 1024 && i < 5) { v /= 1024; i++; } return (Math.round(v * 100) / 100) + ' ' + U[i]; };
/* seconds to load bits at a line of mbit megabits a second */
export const load = (bits, mbit) => mbit > 0 ? bits / (mbit * 1e6) : NaN;
const t = (a, b, x) => say(unit(DATA, a), unit(DATA, b), num(x), 8, 'en').t;
export const tests = [[() => t('gb', 'mb', 1), '1,000'], [() => t('gib', 'mib', 1), '1,024'], [() => t('tb', 'gib', 1), '931.32257'], [() => t('gb', 'gib', 1), '0.93132257'], [() => t('b', 'bit', 1), '8'], [() => t('mbit', 'mb', 100), '12.5'], [() => t('mib', 'b', 1), '1,048,576'], [() => shown(1e12), '931.32 GB'], [() => shown(500e9), '465.66 GB'], [() => shown(1000), '1000 bytes'], [() => load(8e9, 100), 80], [() => load(1, 0), NaN]];
export default {
  slug: 'data-storage-converter', name: 'Data storage converter', group: 'units', top: 6, icon: '<ellipse cx="12" cy="6.500" rx="7.500" ry="3"/><path d="M4.500 6.500v11c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3v-11M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>',
  title: 'MB to GB converter: bytes, KB, MB, GB, TB (1000 & 1024)',
  desc: 'Convert MB to GB, GB to TB, bits to bytes & MiB to GiB. See why a 1 TB disk shows 931 GB, & how long a file needs at your internet speed.',
  lead: 'Bytes, KB, MB, GB & TB in both counts: steps of 1,000 & steps of 1,024.',
  words: 'mb to gb gb to mb kb to mb data storage converter bytes kilobyte megabyte gigabyte terabyte gib mib bits mbps 1024 1000 file size',
  how: ['Type a size & choose its unit.', 'Choose the unit you want. Units with \u201ci\u201d such as GiB count in steps of 1,024.', 'Read below what a computer shows for this size, & type the speed of your line to see the time to load it.'],
  text: '<h2>1,000 or 1,024?</h2><p>Makers of disks, phones & memory cards count as the metric system does: 1 kB = 1,000 bytes, 1 MB = 1,000 kB, 1 GB = 1,000 MB. Computers work with powers of 2, so many systems count in steps of 1,024 & still write \u201cGB\u201d. To end the mix, a standard of 1998 gave the steps of 1,024 their own names: <b>KiB, MiB, GiB, TiB</b> (kibibyte, mebibyte, gibibyte, tebibyte).</p><p>That is why a new disk of 1 TB shows about 931 GB: it holds 1,000,000,000,000 bytes, & the computer divides three times by 1,024. No space is missing.</p><h2>Bits & bytes</h2><p>1 byte is 8 bits. The speed of a line is sold in megabits a second (Mbit/s or Mbps), files are counted in megabytes. So a line of 100 Mbit/s loads 12.5 MB in a second at most.</p>',
  faq: [['How many MB are 1 GB?', '1,000 MB in the metric count that makers use. 1 GiB has 1,024 MiB: many computers show this count & write GB too.'], ['Why does my 1 TB disk show only 931 GB?', 'The maker counts 1 TB as 1,000,000,000,000 bytes. The computer counts in steps of 1,024: that gives 931.32. It is the same space, counted in two ways.'], ['What is the difference between MB & Mb?', 'MB is a megabyte, Mb or Mbit is a megabit. A byte has 8 bits, so 1 MB is 8 Mbit.'], ['How long does a file of 1 GB need at 50 Mbit/s?', 'At least 160 seconds: 8,000 megabits divided by 50. Real lines are a little slower than their name.'], ['Is anything sent to a server?', 'No. The page calculates in your browser.']],
  near: ['unit-converter', 'number-base-converter', 'image-compressor', 'time-unit-converter', 'speed-converter'],
  css: UC, example: K => K.sample(),
  go(K) {
    const h = K.h, line = K.num('Speed of your line', { key: 'mb', value: 50, min: 0, unit: 'Mbit/s', hint: 'To see how long this size needs to load' }), span = s => s < 1 ? 'less than 1 second' : s < 90 ? K.fmt(s, 0) + ' seconds' : s < 5400 ? K.fmt(s / 60, 1) + ' minutes' : s < 172800 ? K.fmt(s / 3600, 1) + ' hours' : K.fmt(s / 86400, 1) + ' days';
    const B = bench(K, { units: DATA, a: 'gb', b: 'mb', x: 1, fields: [line], table: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1000], rows: c => { const bits = val(c.base), s = load(bits, line.v); return bits > 0 ? [['A computer that counts in 1,024 shows', shown(bits / 8)], ['In bytes', K.fmt(bits / 8, 0)], isFinite(s) ? ['Time to load at ' + K.fmt(line.v, 1) + ' Mbit/s', 'at least ' + span(s), 'strong'] : null] : []; },
      more: () => [h('h3.uc-h', 'The two counts side by side'), K.table(['Step', 'Steps of 1,000', 'Steps of 1,024'], [['1', '1 kB = 1,000 bytes', '1 KiB = 1,024 bytes'], ['2', '1 MB = 1,000,000', '1 MiB = 1,048,576'], ['3', '1 GB = 1,000,000,000', '1 GiB = 1,073,741,824'], ['4', '1 TB = 1,000,000,000,000', '1 TiB = 1,099,511,627,776']]), h('p.k-note', 'The gap grows with every step: 2.4 % at kilo, 4.9 % at mega, 7.4 % at giga & 10 % at tera.')] });
    K.sample = () => { B.x.set(1); B.from.set('tb'); B.to.set('gib'); line.set(100); }; return [B.form, B.out, B.wide];
  }
};

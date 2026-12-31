/* Small helpers for the tools that work with files: names, lists of pages, times, kinds of files & zip. Nothing here touches the page */
export const ext = n => (/\.([a-z0-9]{1,5})$/i.exec(String(n || '')) || ['', ''])[1].toLowerCase();
/* the name of a file without its ending & without signs that a file system refuses */
export const stem = n => String(n || '').replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'file';
export const rename = (n, e, add = '') => stem(n) + add + '.' + e;
/* how many percent smaller is b than a? */
export const less = (a, b) => a > 0 ? Math.round((1 - b / a) * 100) : 0;
/* seconds as 1:15 or 1:02:05; d = digits behind the point */
export const clock = (s, d = 0) => { if (!isFinite(s) || s < 0) s = 0; const k = Math.pow(10, d), t = Math.round(s * k) / k, h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), x = t - h * 3600 - m * 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + (d ? x.toFixed(d) : String(Math.floor(x + 1e-9))).padStart(d ? 3 + d : 2, '0'); };
/* "1:15.5", "75", "1:02:05" as seconds; NaN when it is no time */
export const secs = t => { const p = String(t == null ? '' : t).trim().replace(',', '.').split(':'); if (!p.length || p.length > 3 || p.some(x => !/^\d+(\.\d+)?$/.test(x))) return NaN; return p.reduce((a, x) => a * 60 + +x, 0); };

/* the pages that a person names: "1-3, 5, 8-", "odd", "even", "last", "all". n = pages of the file.
   Gives { parts: [[0, 1, 2], [4], ...], bad: '' }: every part between two commas is one list, pages are counted from 0 */
export const pages = (text, n) => {
  const parts = [], say = raw => ({ parts: [], bad: 'This file has ' + n + (n === 1 ? ' page' : ' pages') + ', so "' + raw + '" does not fit.' }), t = String(text || '').toLowerCase().replace(/[\u2013\u2014\u2212]/g, '-').replace(/\bto\b/g, '-').replace(/\s*-\s*/g, '-');
  for (const raw of t.split(/[,;\s]+/).filter(Boolean)) {
    let m, L = [];
    if (raw === 'all') L = Array.from({ length: n }, (_, i) => i);
    else if (raw === 'odd' || raw === 'even') { for (let i = raw === 'odd' ? 0 : 1; i < n; i += 2) L.push(i); }
    else if (raw === 'last') L = [n - 1];
    else if ((m = /^(\d+|last)?-(\d+|last)?$/.exec(raw)) && (m[1] || m[2])) { const a = m[1] === 'last' ? n : m[1] ? +m[1] : 1, b = m[2] === 'last' ? n : m[2] ? +m[2] : n; if (a < 1 || b < 1 || a > n || b > n) return say(raw); for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) L.push(i - 1); }
    else if (/^\d+$/.test(raw)) { if (+raw < 1 || +raw > n) return say(raw); L = [+raw - 1]; }
    else return { parts: [], bad: 'I cannot read "' + raw + '". Write pages like this: 1-3, 5, 8-' };
    if (L.length) parts.push(L);
  }
  return { parts, bad: '' };
};
/* a list of pages as short text: [0, 1, 2, 4] → "1-3, 5" */
export const pagesText = L => { const o = []; for (let i = 0; i < L.length; i++) { let j = i; while (j + 1 < L.length && L[j + 1] === L[j] + 1) j++; o.push(j > i ? (L[i] + 1) + '-' + (L[j] + 1) : String(L[i] + 1)); i = j; } return o.join(', '); };

/* what a file really is, read from its first bytes: the ending of a name can be wrong */
export const sniff = u => {
  const s = (a, t) => { for (let i = 0; i < t.length; i++) if (u[a + i] !== t.charCodeAt(i)) return false; return u.length >= a + t.length; };
  if (u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) return 'jpg'; if (u[0] === 0x89 && s(1, 'PNG')) return 'png'; if (s(0, 'GIF8')) return 'gif'; if (s(0, 'RIFF') && s(8, 'WEBP')) return 'webp'; if (s(0, 'RIFF') && s(8, 'WAVE')) return 'wav'; if (s(0, 'RIFF') && s(8, 'AVI ')) return 'avi';
  if (s(4, 'ftyp')) { const b = String.fromCharCode(u[8], u[9], u[10], u[11]); return /^(hei[cxms]|hev[cxms]|mif1|msf1)$/.test(b) ? 'heic' : /^avi[fs]$/.test(b) ? 'avif' : /^M4A/.test(b) ? 'm4a' : /^qt/.test(b) ? 'mov' : 'mp4'; }
  if (s(0, 'BM') && u.length > 26 && u[6] + u[7] + u[8] + u[9] === 0) return 'bmp'; if (u[0] === 0 && u[1] === 0 && u[2] === 1 && u[3] === 0 && u[4] > 0 && u[5] === 0) return 'ico'; if (s(0, 'II*\u0000') || s(0, 'MM\u0000*')) return 'tiff';
  if (s(0, 'PK\u0003\u0004')) return 'zip'; if (u[0] === 0x1a && u[1] === 0x45 && u[2] === 0xdf && u[3] === 0xa3) return 'webm'; if (s(0, 'OggS')) return 'ogg'; if (s(0, 'fLaC')) return 'flac'; if (s(0, 'ID3') || u[0] === 0xff && (u[1] & 0xe6) === 0xe2) return 'mp3'; if (u[0] === 0xff && (u[1] & 0xf6) === 0xf0) return 'aac';
  let t = ''; for (let i = 0; i < Math.min(u.length, 1024); i++) t += String.fromCharCode(u[i]); if (t.includes('%PDF-')) return 'pdf'; if (/<svg[\s>]/i.test(t) || /^\ufeff?\s*<\?xml/.test(t) && /<!DOCTYPE svg/i.test(t)) return 'svg'; return '';
};
/* width & height of a picture from its first bytes, without opening it. JPEG: also how it is turned (1 to 8) & its number of colours. null = not found in these bytes */
export const dims = u => {
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength), k = sniff(u);
  if (k === 'png' && u.length >= 24) return { w: v.getUint32(16), h: v.getUint32(20) }; if (k === 'gif' && u.length >= 10) return { w: v.getUint16(6, true), h: v.getUint16(8, true) }; if (k === 'bmp') return { w: Math.abs(v.getInt32(18, true)), h: Math.abs(v.getInt32(22, true)) };
  if (k === 'webp' && u.length >= 30) { const c = String.fromCharCode(u[12], u[13], u[14], u[15]); if (c === 'VP8X') return { w: 1 + (u[24] | u[25] << 8 | u[26] << 16), h: 1 + (u[27] | u[28] << 8 | u[29] << 16) }; if (c === 'VP8 ') return { w: v.getUint16(26, true) & 0x3fff, h: v.getUint16(28, true) & 0x3fff }; if (c === 'VP8L') { const b = v.getUint32(21, true); return { w: 1 + (b & 0x3fff), h: 1 + (b >>> 14 & 0x3fff) }; } return null; }
  if (k === 'jpg') { let p = 2, turn = 1; while (p + 9 < u.length) { if (u[p] !== 0xff) { p++; continue; } const m = u[p + 1]; if (m === 0xff) { p++; continue; } if (m >= 0xd0 && m <= 0xd9 || m === 1) { p += 2; continue; } const n = v.getUint16(p + 2); if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: v.getUint16(p + 7), h: v.getUint16(p + 5), turn, colours: u[p + 9], flow: m === 0xc2 }; if (m === 0xe1 && n > 16 && u[p + 4] === 0x45 && u[p + 5] === 0x78 && u[p + 6] === 0x69 && u[p + 7] === 0x66) { const t = p + 10, le = u[t] === 0x49, g2 = o => v.getUint16(o, le), g4 = o => v.getUint32(o, le); if (t + 8 < u.length) { const d = t + g4(t + 4); if (d + 2 <= u.length) { const c = g2(d); for (let i = 0; i < c && d + 14 + i * 12 <= u.length; i++) if (g2(d + 2 + i * 12) === 0x112) { const x = g2(d + 10 + i * 12); if (x >= 1 && x <= 8) turn = x; } } } } if (m === 0xda) return null; p += 2 + n; } return null; }
  return null;
};

/* ---------- zip: many files as one, without packing (photos & PDF files are packed already). files = [{ name, blob }] ---------- */
const T = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
export const crc32 = (u, c = 0) => { c = ~c; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
/* two files in one zip must not have the same name */
export const names = L => { const seen = new Set(); return L.map(n => { let x = n; for (let k = 2; seen.has(x.toLowerCase()); k++) x = stem(n) + ' (' + k + ')' + (ext(n) ? '.' + ext(n) : ''); seen.add(x.toLowerCase()); return x; }); };
/* the files are read in pieces of 4 MB, so even large ones do not fill the memory */
export const zipOf = async (files, step) => {
  const out = [], dir = [], N = names(files.map(f => f.name)), enc = new TextEncoder(), d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(); let at = 0;
  for (const [i, f] of files.entries()) {
    const n = enc.encode(N[i]), b = f.blob; let c = 0; for (let p = 0; p < b.size; p += 4194304) c = crc32(new Uint8Array(await b.slice(p, p + 4194304).arrayBuffer()), c);
    const head = (sig, extra) => { const x = new Uint8Array((extra ? 46 : 30) + n.length), v = new DataView(x.buffer); let p = 0; const s = y => { v.setUint16(p, y, true); p += 2; }, l = y => { v.setUint32(p, y, true); p += 4; }; l(sig); if (extra) s(20); s(20); s(0x0800); s(0); s(time); s(date); l(c); l(b.size); l(b.size); s(n.length); s(0); if (extra) { s(0); s(0); s(0); l(0); l(at); } x.set(n, p); return x; };
    dir.push(head(0x02014b50, true)); const h = head(0x04034b50); out.push(h, b); at += h.length + b.size; if (step) step(i + 1, files.length);
  }
  const size = dir.reduce((a, x) => a + x.length, 0), e = new Uint8Array(22), v = new DataView(e.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); return new Blob([...out, ...dir, e], { type: 'application/zip' });
};

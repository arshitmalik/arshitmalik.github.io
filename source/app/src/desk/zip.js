/* Zip files without a library: writing (Word, Excel, PowerPoint) & reading (chats from other apps). */
const T = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc = u => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const pipe = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
/* files = [[name, text or bytes]]. The first file of an Office document must stay the list of contents */
export const zip = async (files, type) => {
  const out = [], dir = []; let at = 0; const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const [name, body] of files) {
    const n = new TextEncoder().encode(name), raw = typeof body === 'string' ? new TextEncoder().encode(body) : body, c = crc(raw), z = raw.length > 120 && !/\.(jpe?g|png)$/i.test(name) ? await pipe(raw, new CompressionStream('deflate-raw')) : raw, m = z === raw ? 0 : 8;
    const head = (sig, extra) => { const b = new Uint8Array((extra ? 46 : 30) + n.length), v = new DataView(b.buffer); let p = 0; const s = x => { v.setUint16(p, x, true); p += 2; }, l = x => { v.setUint32(p, x, true); p += 4; }; l(sig); if (extra) s(20); s(20); s(0x0800); s(m); s(time); s(date); l(c); l(z.length); l(raw.length); s(n.length); s(0); if (extra) { s(0); s(0); s(0); l(0); l(at); } b.set(n, p); return b; };
    dir.push(head(0x02014b50, true)); const h = head(0x04034b50); out.push(h, z); at += h.length + z.length;
  }
  const size = dir.reduce((a, b) => a + b.length, 0), e = new Uint8Array(22), v = new DataView(e.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); return new Blob([...out, ...dir, e], { type });
};
/* gives the text of all files whose name fits */
export const unzip = async (blob, want) => {
  const buf = await blob.arrayBuffer(), v = new DataView(buf), u = new Uint8Array(buf), out = {}; let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('not a zip file'); let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true);
  for (let i = 0; i < n && p + 46 < buf.byteLength; i++) { const cm = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl; if (!want.test(name)) continue; const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), d = u.subarray(s, s + cs); out[name] = new TextDecoder().decode(cm ? await pipe(d, new DecompressionStream('deflate-raw')) : d); }
  return out;
};
export const xe = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

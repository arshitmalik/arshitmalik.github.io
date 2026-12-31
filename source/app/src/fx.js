/* How much can this device draw without a jerk? The calculated glass, blurred layers & long animations run only where they stay smooth.
   A weak phone gets still pictures of the same glass, so nobody waits for decoration. By hand: Settings, Look, Effects. */
const BOX = 'pocketai.fx', nav = globalThis.navigator || {}, ANDROID = /Android/.test(nav.userAgent || ''), L = new Set(); let K = null;
const read = () => { if (!K) { try { K = JSON.parse(localStorage.getItem(BOX)); } catch (e) {} if (!K || typeof K !== 'object') K = {}; /* a new system or a cooler phone can be faster: after a month it is measured again */ if (K.slow && Date.now() - K.slow > 30 * 864e5) delete K.slow; } return K; };
/* Android tells the memory (in GB) & the number of cores. Little of both = a cheap phone: it is not even tried. All other devices are measured while they draw */
const poor = ANDROID && ((nav.deviceMemory || 4) <= 4 || (nav.hardwareConcurrency || 4) <= 4);
export const few = () => { const o = read(); return o.want === 'few' || o.want !== 'all' && (poor || !!o.slow); };
const tell = () => { if (globalThis.document) document.documentElement.toggleAttribute('data-few', few()); for (const f of L) f(few()); };
const write = o => { Object.assign(read(), o); try { localStorage.setItem(BOX, JSON.stringify(K)); } catch (e) {} tell(); };
export const wish = v => v === undefined ? read().want || '' : write({ want: v });
/* called by a drawing that jerked, or by a start that took too long */
export const slow = why => { if (!read().slow && read().want !== 'all') write({ slow: Date.now(), why }); };
export const onChange = f => { L.add(f); return () => L.delete(f); };
if (globalThis.document) tell();

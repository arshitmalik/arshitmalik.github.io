/* Camera & microphone: asked only after a tap, explained in plain words when the browser says no, & always switched off again */
/* why did it not work? what = 'microphone' | 'camera' */
export const why = (e, what) => { const n = e && e.name; return n === 'NotAllowedError' || n === 'SecurityError' ? 'The browser did not allow the ' + what + '. Tap the lock or the small sign beside the address of the page, allow the ' + what + ' & tap the button again. On a phone the permission can also be off in the settings of the browser app.' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'No ' + what + ' was found. Plug one in or switch it on, then tap the button again.' : n === 'NotReadableError' || n === 'AbortError' ? 'The ' + what + ' is there, but it does not answer. Often another program uses it: close video calls & other pages with a ' + what + ', then try again.' : 'The ' + what + ' could not be opened. ' + (e && e.message ? e.message : ''); };
export const ask = async c => { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { const e = new Error('This browser gives a page no camera or microphone. It works only on safe pages whose address starts with https.'); e.name = 'NoMedia'; throw e; } return navigator.mediaDevices.getUserMedia(c); };
export const off = s => { if (s) for (const t of s.getTracks()) t.stop(); };
/* the loudest point & the mean strength (RMS) of a piece of sound. 1 = the loudest that fits */
export const level = b => { let p = 0, q = 0; for (let i = 0; i < b.length; i++) { const v = b[i] < 0 ? -b[i] : b[i]; if (v > p) p = v; q += v * v; } return { peak: p, rms: b.length ? Math.sqrt(q / b.length) : 0 }; };
/* strength in decibels below the loudest that fits: 1 = 0 dB, 0.1 = -20 dB. Silence is given as -100 */
export const db = x => x > 1e-5 ? 20 * Math.log10(x) : -100;
/* the cameras or microphones of the device. Names are known only after the permission */
export const list = async kind => { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === kind); } catch (e) { return []; } };

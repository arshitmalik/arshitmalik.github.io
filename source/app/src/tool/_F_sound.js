/* The sound of the tools. One audio engine, made at the first tap, with one volume for everything */
let C = null, M = null, V = 0.7, NB = null;
export const ac = () => { if (!C) { C = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); M = C.createGain(); M.gain.value = V; M.connect(C.destination); } if (C.state !== 'running') C.resume().catch(() => {}); return C; };
export const out = () => (ac(), M);
export const live = () => C;
/* the volume, 0 to 1. Without a number it tells the volume */
export const vol = v => { if (v == null) return V; V = Math.max(0, Math.min(1, v)); if (M) M.gain.setTargetAtTime(V, C.currentTime, 0.015); return V; };
/* a short tone with a soft start & a fading end. o: type, v (loudness), at (moment on the audio clock), to (pitch at the end), a (seconds of the start), dest */
export const tone = (f, ms = 120, o = {}) => { if (!V && !o.dest) return null; const c = ac(), t = Math.max(c.currentTime, o.at || 0), d = ms / 1000, os = c.createOscillator(), g = c.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v == null ? 0.3 : o.v, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); os.connect(g); g.connect(o.dest || M); os.start(t); os.stop(t + d + 0.03); return os; };
/* one second of hiss, made once */
export const hiss = c => { if (!NB || NB.sampleRate !== c.sampleRate) { NB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NB; };
/* a short burst of hiss through a filter: clicks, drums, rattles. o: v, at, kind ('highpass' | 'lowpass' | 'bandpass'), f, q, dest */
export const puff = (ms = 60, o = {}) => { if (!V && !o.dest) return null; const c = ac(), t = Math.max(c.currentTime, o.at || 0), d = ms / 1000, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); fl.type = o.kind || 'highpass'; fl.frequency.value = o.f || 3000; fl.Q.value = o.q || 0.8; g.gain.setValueAtTime(o.v == null ? 0.3 : o.v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(o.dest || M); s.start(t, Math.random() * 0.8, d + 0.05); return s; };
/* several tones one after the other: a small tune. notes = [[hz, ms], ...] */
export const tune = (notes, o = {}) => { if (!V) return; const c = ac(); let t = c.currentTime + 0.01; for (const [f, ms] of notes) { if (f) tone(f, ms * 1.6, Object.assign({}, o, { at: t })); t += ms / 1000; } };
/* An exact beat. f(moment, number of the step) is called a little before each step. The sound is then put on the audio clock, which does not slip like a timer of the page.
   gap(n) gives the seconds to the next step & may change while it runs */
export const beat = (gap, f) => { const c = ac(); let n = 0, t = c.currentTime + 0.08, id = 0; const run = () => { const far = c.currentTime + (document.hidden ? 1.7 : 0.14); while (t < far) { f(t, n); t += gap(n++); } }; run(); id = setInterval(run, 25); document.addEventListener('visibilitychange', run); return { stop() { clearInterval(id); document.removeEventListener('visibilitychange', run); }, get next() { return t; } }; };

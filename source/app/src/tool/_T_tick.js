/* Shared parts of the timers. Time is always read from the clock of the device (Date.now), never counted in ticks:
   a page that the phone slows down in the background still shows the right time when it wakes up */
const two = n => String(n).padStart(2, '0');
/* seconds as 05:00 or 1:05:00 */
export const hms = (s, long) => { s = Math.max(0, Math.round(s)); const H = Math.floor(s / 3600), M = Math.floor(s % 3600 / 60); return (H || long ? H + ':' + two(M) : two(M)) + ':' + two(s % 60); };
/* a time that a person typed, in seconds: "5m", "1h 20m", "90s", "2:30" (minutes & seconds), "1:02:03", "1.5 h". A bare number means minutes. NaN when not understood */
export const dur = t => { t = String(t == null ? '' : t).trim().toLowerCase().replace(/,/g, '.'); if (!t) return NaN; let m = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(t); if (m) return m[3] != null ? +m[1] * 3600 + +m[2] * 60 + +m[3] : +m[1] * 60 + +m[2]; if (/^\d*\.?\d+$/.test(t)) return Math.round(+t * 60); let s = 0, hit = false; const rest = t.replace(/(\d*\.?\d+)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/g, (_, n, u) => { hit = true; s += +n * (u[0] === 'h' ? 3600 : u[0] === 'm' ? 60 : 1); return ''; }); return hit && !/\S/.test(rest.replace(/&|and/g, '')) ? Math.round(s) : NaN; };
/* '1 h 20 min' for people */
export const span = s => { s = Math.round(s); const H = Math.floor(s / 3600), M = Math.floor(s % 3600 / 60), S = s % 60; return [H ? H + ' h' : '', M ? M + ' min' : '', S || !H && !M ? S + ' s' : ''].filter(Boolean).join(' '); };
/* the time of day of a moment on this device: 14:05 */
export const clock = (ms, sec) => { const d = new Date(ms); return two(d.getHours()) + ':' + two(d.getMinutes()) + (sec ? ':' + two(d.getSeconds()) : ''); };
/* tones of a ring: [hertz, start in s, length in s, loudness] */
export const RING = n => { const L = []; for (let i = 0; i < n; i++) L.push([880, i * 1.2, 0.16, 0.3], [1175, i * 1.2 + 0.2, 0.16, 0.3], [880, i * 1.2 + 0.4, 0.16, 0.3], [1175, i * 1.2 + 0.6, 0.3, 0.3]); return L; };
/* The bell. plan(moment, tones) books the tones on the clock of the sound card, which runs on while the page sleeps. It needs one tap first (browsers allow sound only then) */
export const bell = K => {
  let c = null; const jobs = new Set(), open = () => { try { c = c || new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); } catch (e) { c = null; } return c; };
  const plan = (when, tones) => { const j = { off() { for (const o of j.N) try { o.stop(); o.disconnect(); } catch (e) {} j.N = []; jobs.delete(j); }, N: [], heard: () => !!c && c.state === 'running' && j.N.length > 0 }; if (!open()) return j; const t0 = c.currentTime + Math.max(0, (when - Date.now()) / 1000);
    for (const [f, a0, d, v = 0.3] of tones) try { const a = Math.max(0, a0), o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + a); g.gain.linearRampToValueAtTime(v, t0 + a + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t0 + a + d); o.connect(g); g.connect(c.destination); o.start(t0 + a); o.stop(t0 + a + d + 0.03); j.N.push(o); } catch (e) {} jobs.add(j); return j; };
  K.stop(() => { for (const j of [...jobs]) j.off(); if (c) try { c.close(); } catch (e) {} });
  return { open, plan, ready: () => !!c && c.state === 'running',
    /* rings now. job = what was booked for this moment: if the sound card played it, nothing is played twice */
    now(job, n = 3) { if (job && job.heard()) return job; if (open() && c.state === 'running') return plan(Date.now(), RING(n)); for (let i = 0; i < n * 2; i++) setTimeout(() => K.beep(i % 2 ? 1175 : 880, 220, 0.3, 'triangle'), i * 260); return null; } };
};
/* runs f about 4 times a second while on, & once when the page is shown again */
export const pulse = (K, f, ms = 250) => { let t = 0; const see = () => { if (!document.hidden && t) f(); }, P = { on() { if (!t) { t = setInterval(f, ms); document.addEventListener('visibilitychange', see); } }, off() { if (t) { clearInterval(t); t = 0; document.removeEventListener('visibilitychange', see); } }, get live() { return !!t; } }; K.stop(P.off); return P; };
/* writes the running time into the title of the page, so the tab shows it; gives the old title back */
export const head = K => { let old = null; const H = t => { if (old == null) old = document.title; document.title = t; }; H.back = () => { if (old != null) { document.title = old; old = null; } }; K.stop(H.back); return H; };
export const TK = '.tk-d{font:850 clamp(54px,19vw,112px)/1 var(--round);letter-spacing:-.03em;font-variant-numeric:tabular-nums;text-align:center}.tk-b{display:flex;flex-wrap:wrap;gap:9px;justify-content:center}.tk-bar{height:9px;border-radius:5px;background:var(--wash2);overflow:hidden}.tk-bar i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--c1),var(--c2));transform-origin:0 50%;transform:scaleX(var(--p,0))}'
  + '.tk-w{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:16px;background:hsl(42 100% 60%/.16);box-shadow:inset 0 0 0 1.5px hsl(40 90% 50%/.5);font-size:14.5px;line-height:1.45}.tk-w b{display:block}@keyframes tk-r{50%{opacity:.45}}.tk-ring{animation:tk-r .9s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.tk-ring{animation:none;outline:3px solid var(--c5)}}';

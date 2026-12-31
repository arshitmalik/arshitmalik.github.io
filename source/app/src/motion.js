/* Soft motion for the whole app. The rules: a touch is answered at once, a motion takes 140 to 460 ms, things leave faster than they come,
   only transform & opacity move, & nobody has to wait for it: what leaves is already gone for the program, only its picture fades.
   Weak phones get short, plain fades; whoever switched motion off in the system gets none. */
import { h } from './core.js';
import { few } from './fx.js';
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SOFT = 'cubic-bezier(.22,1,.36,1)', BACK = 'cubic-bezier(.3,1.42,.5,1)', AWAY = 'cubic-bezier(.4,0,1,1)';
const run = (e, k, o) => { try { return e.animate(k, o); } catch (x) { return null; } };
/* a list of things comes in, one a little after the other */
export const come = (L, o = {}) => {
  L = [].concat(L).flatMap(x => x && x.length !== undefined && !x.tagName ? [...x] : [x]).filter(x => x && x.animate && !x.hidden); if (!L.length || still()) return;
  if (few()) { for (const e of L.slice(0, 14)) run(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' }); return; }
  const n = L.length, step = Math.min(o.step == null ? 32 : o.step, 420 / n); L.forEach((e, i) => run(e, [{ opacity: 0, transform: 'translate(' + (o.dx || 0) + 'px,' + (o.dy == null ? 14 : o.dy) + 'px) scale(' + (o.scale || 0.97) + ')' }, { opacity: 1, offset: 0.55 }, { opacity: 1, transform: 'none' }], { duration: o.ms || 420, delay: (o.wait || 0) + i * step, easing: o.back ? BACK : SOFT, fill: 'backwards' }));
};
/* one thing appears with a small jump: a result, a chip, a badge */
export const pop = (e, from = 0.86) => { if (!e || still()) return; run(e, few() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(' + from + ')' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], { duration: few() ? 150 : 440, easing: few() ? 'ease-out' : BACK }); };
/* a light runs once over a finished result */
export const shine = e => { if (!e || still() || few()) return; const s = h('span.shine', { 'aria-hidden': 'true' }); e.append(s); setTimeout(() => s.remove(), 1200); };
/* the words of a line change: the new ones rise from below */
export const say = (e, t) => { if (e.textContent === t) return; const first = !e.textContent; e.textContent = t; if (!first && !still()) run(e, [{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: few() ? 120 : 240, easing: SOFT }); };
/* what leaves. The real thing is taken out of the page at once; its picture lies in a box above everything that nobody can touch */
const box = host => h('div.gone', { 'aria-hidden': 'true', inert: true });
const heavy = e => !!e.querySelector('iframe,video,audio,canvas.live');
export const leave = (e, host, o = {}) => {
  const top = o.scroll ? (e.querySelector(o.scroll) || {}).scrollTop || 0 : 0, r = o.at && e.getBoundingClientRect(), H = o.at && host.getBoundingClientRect(), R = o.clip ? o.clip.getBoundingClientRect() : H; if (still() || few() || document.hidden || heavy(e) || !host) { e.remove(); return; }
  const g = box(); if (o.cls) g.classList.add(o.cls); if (o.z) g.style.zIndex = o.z; if (o.clip) Object.assign(g.style, { inset: 'auto', left: R.left - H.left + 'px', top: R.top - H.top + 'px', width: R.width + 'px', height: R.height + 'px' }); if (o.at) Object.assign(e.style, { position: 'absolute', left: r.left - R.left + 'px', top: r.top - R.top + 'px', width: r.width + 'px', height: r.height + 'px', right: 'auto', bottom: 'auto', transform: 'none', maxWidth: 'none', boxSizing: 'border-box', margin: 0 });
  e.remove(); for (const x of e.querySelectorAll('[id]')) x.removeAttribute('id'); g.append(e); host.append(g); if (top) e.querySelector(o.scroll).scrollTop = top;
  const ms = o.ms || 190, a = run(e, o.keys || [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(' + (o.dy == null ? 26 : o.dy) + 'px) scale(' + (o.scale || 0.99) + ')' }], { duration: ms, easing: AWAY, fill: 'forwards' }); if (o.veil) run(g, [{ backgroundColor: 'rgba(10,14,24,.42)' }, { backgroundColor: 'rgba(10,14,24,0)' }], { duration: ms, easing: 'linear', fill: 'forwards' }); setTimeout(() => g.remove(), ms + 40); return a;
};
/* the robot says goodbye at its place, although its line is gone already */
export const farewell = (b, host) => { const r = b.getBoundingClientRect(), R = host.getBoundingClientRect(); if (still() || !r.width || document.hidden || r.bottom < R.top || r.top > R.bottom) { b.stop(); b.remove(); return; } const g = box(); b.style.position = 'absolute'; b.style.left = r.left - R.left + 'px'; b.style.top = r.top - R.top + 'px'; b.style.margin = '0'; g.append(b); host.append(g); b.bye(); setTimeout(() => g.remove(), 560); };
/* a thing glides from one place to another (the robot from the first picture to its place on the home screen) */
export const glide = (e, r) => { const q = e.getBoundingClientRect(); if (still() || !q.width || !r || !r.width) return; run(e, [{ transform: 'translate(' + (r.left + r.width / 2 - q.left - q.width / 2) + 'px,' + (r.top + r.height / 2 - q.top - q.height / 2) + 'px) scale(' + r.width / q.width + ')' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.5,0,.1,1)' }); };
/* other colours melt into each other */
export const melt = f => { if (still() || few() || !document.startViewTransition || document.hidden) { f(); return; } try { document.startViewTransition(f); } catch (e) { f(); } };
/* a window on a phone can be pulled down by its head */
export const pull = (pane, head, close) => {
  let y0 = 0, dy = 0, t0 = 0, id = null; const end = e => { if (id == null || e && e.pointerId !== id) return; id = null; const v = dy / Math.max(1, performance.now() - t0); pane.style.transition = 'transform .3s ' + SOFT; if (dy > 110 || dy > 26 && v > 0.55) { close(dy); return; } pane.style.transform = ''; setTimeout(() => { pane.style.transition = ''; }, 320); dy = 0; };
  head.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.target.closest('button,input,a') || innerWidth >= 880) return; id = e.pointerId; y0 = e.clientY; dy = 0; t0 = performance.now(); pane.style.transition = 'none'; try { head.setPointerCapture(id); } catch (x) {} });
  head.addEventListener('pointermove', e => { if (e.pointerId !== id) return; dy = Math.max(0, e.clientY - y0); pane.style.transform = 'translateY(' + dy + 'px)'; }); head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
};

/* The small robots that look out of the jeans pocket: one for each person who is here, & a leather patch with the number.
   They climb out when somebody comes & duck when somebody goes. Only transform & opacity move, & nothing moves without end: after a while they rest.
   A weak phone gets at most four that stand still, & "less motion" gets a still picture. */
import { h, clamp } from './core.js';
import { few } from './fx.js';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, BACK = 'cubic-bezier(.3,1.5,.5,1)', rnd = (a, b) => a + Math.random() * (b - a), any = L => L[Math.floor(Math.random() * L.length)];
/* robots behind the edge (back) & their hands in front of it (front). s = size in px */
export const row = (s = 36, mid = false) => {
  const back = h('div.cr-b', { style: { '--s': s + 'px' } }), front = h('div.cr-f', { style: { '--s': s + 'px' } }), L = []; let hue = Math.floor(Date.now() / 864e5) * 41 % 360, max = 7, width = 0, timer = 0, rest = 0, hold = 0;
  const go = (e, k, t) => still() || !e || !e.animate ? null : e.animate(k, t);
  const hop = (o, high = 34) => go(o.b, [{ transform: 'none' }, { transform: 'scale(1.12,.86) translateY(7%)', offset: 0.18 }, { transform: 'translateY(-' + high + '%) scale(.94,1.08)', offset: 0.48 }, { transform: 'scale(1.1,.9)', offset: 0.82 }, { transform: 'none' }], { duration: 620 });
  const wave = (o, late = 0) => go(o.h.lastChild, [{ transform: 'none' }, { transform: 'translate(12%,-190%)', offset: 0.2 }, { transform: 'translate(-34%,-215%)', offset: 0.4 }, { transform: 'translate(26%,-200%)', offset: 0.6 }, { transform: 'translate(-30%,-205%)', offset: 0.8 }, { transform: 'none' }], { duration: 1050, delay: late });
  const blink = o => { for (const e of o.b.querySelectorAll('.cr-e')) go(e, [{ transform: 'none' }, { transform: 'scaleY(.08)' }, { transform: 'none' }], { duration: 170, iterations: Math.random() < 0.2 ? 2 : 1 }); };
  const look = (x, y, o) => { for (const q of o ? [o] : L) { q.b.style.setProperty('--lx', x + '%'); q.b.style.setProperty('--ly', y + '%'); } };
  const place = () => { const w = L.length, gap = w < 2 ? 0 : Math.min(s * 1.09, (width - s) / (w - 1)), x0 = mid ? (width - s - gap * (w - 1)) / 2 : 0; L.forEach((o, i) => { const x = (x0 + s / 2 + i * gap).toFixed(1) + 'px'; o.b.style.setProperty('--x', x); o.h.style.setProperty('--x', x); }); };
  const come = (late = 0) => {
    hue = (hue + 67) % 360; const o = { b: h('button.cr-m', { type: 'button', tabindex: -1, 'aria-hidden': 'true', html: '<i class="cr-a"></i><i class="cr-o"></i><i class="cr-e l"><i></i></i><i class="cr-e r"><i></i></i>', style: { '--h': hue } }), h: h('div.cr-h', { html: '<i></i><i></i>', style: { '--h': hue } }) };
    o.b.addEventListener('click', () => { hop(o, 44); if (!few()) { wave(o, 120); const i = L.indexOf(o); for (const q of [L[i - 1], L[i + 1]]) if (q) look(L.indexOf(q) < i ? 26 : -26, 0, q); setTimeout(() => Date.now() > hold && look(0, 0), 900); } wake(); });
    back.append(o.b); front.append(o.h); L.push(o); place();
    go(o.b, [{ transform: 'translateY(118%)' }, { transform: 'none' }], few() ? { duration: 240, delay: late, fill: 'backwards', easing: 'ease-out' } : { duration: 640, delay: late, fill: 'backwards', easing: BACK });
    go(o.h, [{ transform: 'translateY(90%) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: few() ? 200 : 360, delay: late + (few() ? 60 : 260), fill: 'backwards', easing: few() ? 'ease-out' : BACK }); if (!few()) wave(o, late + 640);
  };
  const leave = (o, late = 0) => { const end = () => { o.b.remove(); o.h.remove(); }, a = go(o.b, [{ transform: 'none' }, { transform: 'translateY(-11%)', offset: 0.3 }, { transform: 'translateY(128%)' }], { duration: few() ? 200 : 400, delay: late, fill: 'both', easing: 'ease-in' }); go(o.h, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(70%) scale(.4)' }], { duration: 220, delay: late, fill: 'both' }); if (a) a.finished.then(end, end); else end(); };
  /* small life: one blinks, one jumps, two look at each other. After 40 seconds they only stand there, so that the battery lasts */
  const act = () => { clearTimeout(timer); if (still() || few() || !L.length || Date.now() > rest || !back.isConnected) return; if (!document.hidden && Date.now() > hold) { const o = any(L), k = Math.random(); if (k < 0.55) blink(o); else if (k < 0.7) hop(o, 20); else if (k < 0.82) wave(o); else { const i = L.indexOf(o), q = L[i + 1] || L[i - 1]; if (q) { const d = L.indexOf(q) > i ? 1 : -1; look(26 * d, 2, o); look(-26 * d, 2, q); setTimeout(() => { hop(q, 14); }, 350); setTimeout(() => { if (Date.now() > hold) { look(0, 0, o); look(0, 0, q); } }, 1300); } } } timer = setTimeout(act, rnd(700, 2300)); };
  const wake = () => { rest = Date.now() + 40000; clearTimeout(timer); timer = setTimeout(act, 1500); };
  const set = (n, first) => { const want = clamp1(n, few() ? Math.min(4, max) : max); let k = 0; while (L.length < want) come((first || want - L.length > 1 ? 90 : 0) * k++); k = 0; while (L.length > want) leave(L.pop(), 40 * k++); place(); if (L.length) wake(); };
  const clamp1 = (n, m) => Math.max(0, Math.min(m, n));
  return { back, front, set, look: (x, y) => { hold = Date.now() + (x || y ? 1700 : 0); look(x, y); }, wake, size: (w, m = 7) => { width = w; max = Math.max(1, Math.min(m, Math.floor((w + s * 0.2) / (s * 0.9)))); if (L.length > max) set(max); else place(); }, jump: () => L.forEach((o, i) => setTimeout(() => hop(o, 40), i * 45)), dive: () => { const D = L.splice(0); D.forEach((o, i) => leave(o, i * 38)); clearTimeout(timer); }, get count() { return L.length; } };
};
/* digits that roll to the new number */
export const roll = (e, n) => { const t = n > 999 ? '999+' : String(n), old = e.textContent; if (t === old) return; e.textContent = t; if (old && !still() && e.animate) e.animate([{ transform: 'translateY(' + (parseInt(t) > parseInt(old) ? '' : '-') + '55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: BACK }); };
/* on the pocket of the first screen */
export const crew = o => {
  const r = row(36), num = h('b'), led = h('i.cr-l'), patch = h('button.cr-p', { type: 'button', onclick: o.open }, h('span', led, num, h('span', 'people')), h('small', 'in the last 10 min')), el = h('div.crew', { hidden: true }, r.back, patch, r.front); let n = 0, up = false;
  const fit = () => { const w = o.host.clientWidth; if (w) r.size(w - (patch.offsetWidth || 118) - 44); };
  const show = v => { if (v === up) return; up = v; o.up(v); if (v) { el.hidden = false; el.classList.remove('off'); fit(); r.set(n, true); if (!still()) patch.animate([{ transform: 'translateY(16px) scale(.6) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: few() ? 220 : 520, delay: few() ? 0 : 90 * r.count, fill: 'backwards', easing: BACK }); } else { r.dive(); el.classList.add('off'); setTimeout(() => { if (!up) el.hidden = true; }, 620); } };
  addEventListener('resize', () => { if (up) fit(); });
  Object.defineProperty(el, 'up', { get: () => up });
  return Object.assign(el, { set: v => { const more = v > n; n = v; roll(num, v); patch.setAttribute('aria-label', v + ' people in the last 10 minutes. More about it'); if (up) { fit(); r.set(v); if (more && !few() && !still()) led.animate([{ boxShadow: '0 0 0 0 rgba(87,242,160,.8)' }, { boxShadow: '0 0 0 9px rgba(87,242,160,0)' }], { duration: 1100, iterations: 2 }); } }, show, look: r.look, wake: r.wake });
};
/* the large picture of the page "People here": a whole pocket */
export const scene = () => { const r = row(46, true), num = h('b'), word = h('span'), el = h('div.cr-scene', { 'aria-hidden': 'true' }, r.back, h('div.cr-pk', h('div', num), word), r.front); return Object.assign(el, { set: (n, first) => { r.size((el.clientWidth || 320) - 24, 7); r.set(Math.max(1, n), first); roll(num, n); word.textContent = n === 1 ? 'person in the last 10 minutes' : 'people in the last 10 minutes'; } }); };

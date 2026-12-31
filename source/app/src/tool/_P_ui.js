/* Parts of the page that the file tools share: progress with Stop, rows of files, many files at once, sorting with a finger, moving with fingers.
   Everything gets K (the kit of the tool) & touches the page only when it is called */
import { stem, less, zipOf } from './_P_file.js';

/* an error with a sentence that the person may read */
export const tell = m => Object.assign(new Error(m), { say: 1 });
export const nice = (e, t) => e && e.say ? e.message : t || 'This file could not be opened. It may be damaged or of another kind.';

export const CSS = '.pxp{display:flex;align-items:center;gap:12px;padding:11px 12px 11px 15px;border-radius:17px;background:var(--wash);border:1.5px solid var(--line)}.pxp>div{flex:1;min-width:0;display:grid;gap:7px}.pxp b{display:block;height:9px;border-radius:5px;background:var(--wash2);overflow:hidden}.pxp i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--c1),var(--c2));transform-origin:0 50%;transition:transform .25s var(--out)}.pxp span{font-size:14.5px;color:var(--soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  + '.pxr{display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid var(--line);min-width:0}.pxr:first-child{border-top:0}.pxr>img,.pxi{width:58px;height:58px;flex:none;border-radius:13px;object-fit:cover;background:var(--wash)}.pxi{display:grid;place-items:center;color:var(--soft)}.pxr>div{flex:1;min-width:0}.pxr b{display:block;font-weight:640;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pxr small{display:block;color:var(--soft);font-size:14px;line-height:1.35;overflow-wrap:anywhere}.pxr small.bad{color:var(--bad)}.pxx{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:12px;color:var(--soft)}@media(hover:hover){.pxx:hover{background:var(--wash2);color:var(--ink)}}'
  + '.pxc{background:repeating-conic-gradient(var(--wash2) 0 25%,var(--card) 0 50%) 0 0/18px 18px}';

/* a line that fills, a text & a Stop button. start(text) shows it; set(part from 0 to 1, text); off = the person pressed Stop */
export const progress = K => {
  const fill = K.h('i'), text = K.h('span'), stop = K.button('Stop', () => { el.off = true; text.textContent = 'Stopping'; if (el.onstop) el.onstop(); }, { small: 1, icon: 'stop' }), el = K.h('div.pxp', { hidden: true, role: 'status' }, K.h('div', K.h('b', fill), text), stop);
  el.start = (t, noStop) => { el.off = false; el.hidden = false; stop.hidden = !!noStop; el.set(0, t); return el; }; el.set = (p, t) => { fill.style.transform = 'scaleX(' + Math.max(0.015, Math.min(1, p || 0)) + ')'; if (t != null && !el.off) text.textContent = t; }; el.done = () => { el.hidden = true; el.onstop = null; }; return el;
};
/* runs one piece of work at a time, shows a kind sentence when it breaks, & always hides the progress again */
export const once = (K, P, f) => { let busy = false; return async (...a) => { if (busy) return; busy = true; try { await f(...a); } catch (e) { if (!e || e.name !== 'AbortError') { if (!e || !e.say) console.warn(e); K.toast(nice(e, 'That did not work. Try again, or try a smaller file'), 5000); } } finally { busy = false; if (P) P.done(); } }; };

/* one line of a list of files. o: pic (address of a picture), icon, name, note, bad, acts [buttons], x (function: take it out) */
export const row = (K, o) => K.h('div.pxr', o.pic ? K.h('img' + (o.clear ? '.pxc' : ''), { src: o.pic, alt: '', loading: 'lazy' }) : K.h('span.pxi', { html: K.sign(o.icon || 'file', 26) }), K.h('div', K.h('b', o.name), o.bad ? K.h('small.bad', o.bad) : K.h('small', o.note || '')), o.acts || null, o.x ? K.h('button.pxx', { type: 'button', 'aria-label': 'Take out ' + o.name, onclick: o.x, html: K.sign('x', 19) }) : null);

/* hands over one file, or several of them as one zip file */
export const giveAll = async (K, files, zipName, P) => { if (!files.length) return; if (files.length === 1) return K.give(files[0].blob, files[0].name); if (P) P.start('Packing ' + files.length + ' files', true); try { const z = await zipOf(files, (i, n) => P && P.set(i / n)); await K.give(z, zipName); } finally { if (P) P.done(); } };

/* Many files at once: a place for the files, a list & a summary. Every change of a setting makes all results again; a run that is out of date stops by itself.
   o: accept, label, icon, cam, most (files), thing ('photo'), zip (name), sig() → text of the settings, make(item, ctl) → { blob, name, note, pic }, title, hint */
export const batch = (K, o) => {
  const L = [], box = K.wide(), P = progress(K), out = K.result({ title: o.title || 'Together', link: false, acts: false }), thing = o.thing || 'file'; let turn = 0, sig = null;
  const free = p => { if (p.u) { URL.revokeObjectURL(p.u); p.u = null; } }, done = () => L.filter(p => p.r);
  const paint = () => {
    box.replaceChildren(...L.map(p => { const r = p.r, isPic = r && /^image\/(jpeg|png|webp|gif|avif|bmp|svg)/.test(r.blob.type); if (isPic && !p.u) p.u = URL.createObjectURL(r.blob); return row(K, { pic: isPic ? p.u : null, clear: isPic && r.blob.type !== 'image/jpeg', icon: o.icon, name: r ? r.name : p.f.name, bad: p.bad, note: r ? (r.note != null ? r.note : K.size(p.f.size) + ' \u2192 ' + K.size(r.blob.size)) : p.say || 'Waiting', acts: r ? K.button('Save', () => K.give(r.blob, r.name), { small: 1, main: 1 }) : null, x: () => { const i = L.indexOf(p); if (i >= 0) { free(p); L.splice(i, 1); paint(); } } }); }));
    const D = done(), a = D.reduce((s, p) => s + p.f.size, 0), b = D.reduce((s, p) => s + p.r.blob.size, 0), bad = L.filter(p => p.bad).length, wait = L.length - D.length - bad;
    if (!L.length) { out.empty(o.empty || 'Your files appear here.'); return; } if (!D.length) { out.big('').sub(wait ? 'Working: ' + K.plural(L.length, thing) : 'None of these files could be read.').body(); return; }
    if (o.sum) o.sum(out, D, a, b); else if (o.small && b < a) out.big(less(a, b), x => K.fmt(Math.max(0, x), 0) + ' % less'); else out.big(K.plural(D.length, thing) + ' ready');
    out.sub((wait ? 'Working: ' + wait + ' more. ' : '') + K.size(a) + ' became ' + K.size(b) + (bad ? '. ' + K.plural(bad, thing) + ' could not be read' : ''));
    out.body(D.length > 1 ? K.row(K.button('Save all as ZIP', () => giveAll(K, D.map(p => ({ name: p.r.name, blob: p.r.blob })), o.zip || 'pocket-ai.zip', P), { main: 1, icon: 'down' }), D.length <= 12 ? K.button('One by one', async () => { for (const p of D) { await K.give(p.r.blob, p.r.name); await K.wait(400); } }) : null) : K.button('Save', () => K.give(D[0].r.blob, D[0].r.name), { main: 1, icon: 'down' }), P);
  };
  const run = async () => { const n = ++turn, ctl = { get off() { return n !== turn; } }; for (const p of L) { free(p); p.r = null; p.bad = ''; p.say = ''; } paint(); for (const p of L.slice()) { if (n !== turn) return; if (!L.includes(p)) continue; p.say = 'Working'; paint(); try { const r = await o.make(p, ctl); if (n !== turn) return; p.r = r; } catch (e) { if (n !== turn) return; if (!e || !e.say) console.warn(e); p.bad = nice(e); } paint(); await K.wait(0); } }, soon = K.debounce(run, o.wait || 280);
  const add = F => { F = [].concat(F); const most = o.most || 60, room = most - L.length; for (const f of F.slice(0, Math.max(0, room))) L.push({ f }); if (F.length > room) K.toast('At most ' + most + ' files at once. The first ' + most + ' were taken', 4000); paint(); soon(); };
  K.take = add; const drop = K.drop(add, { accept: o.accept, many: 1, label: o.label, icon: o.icon, cam: o.cam, hint: o.hint }); K.live(() => { const s = o.sig ? o.sig() : ''; if (s !== sig) { sig = s; if (L.length) soon(); } }); K.stop(() => { turn++; L.forEach(free); }); paint();
  return { drop, box, out, add, items: L, P, again: soon };
};

/* Sorting with a finger or the mouse. Every child of box holds a button with the class pxh as its handle; the arrow keys move it too. done() is called after each move */
export const sortable = (K, box, done) => {
  const kids = () => [...box.children].filter(e => e.querySelector('.pxh')); let drag = null;
  const move = (el, to) => { const L = kids(), i = L.indexOf(el); if (to < 0 || to >= L.length || to === i) return false; if (to > i) L[to].after(el); else L[to].before(el); return true; };
  box.addEventListener('keydown', e => { const hnd = e.target.closest && e.target.closest('.pxh'); if (!hnd) return; const d = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0; if (!d) return; e.preventDefault(); const el = kids().find(x => x.contains(hnd)); if (move(el, kids().indexOf(el) + d)) { done(); const again = kids().find(x => x === el); if (again) again.querySelector('.pxh').focus(); } });
  box.addEventListener('pointerdown', e => { const hnd = e.target.closest && e.target.closest('.pxh'); if (!hnd || e.button > 0) return; const el = kids().find(x => x.contains(hnd)); if (!el) return; e.preventDefault(); const r = el.getBoundingClientRect(), ghost = el.cloneNode(true); for (const c of el.querySelectorAll('canvas')) { const g = ghost.querySelectorAll('canvas')[[...el.querySelectorAll('canvas')].indexOf(c)]; try { g.getContext('2d').drawImage(c, 0, 0); } catch (x) {} } Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 70, pointerEvents: 'none', transform: 'scale(1.05)', boxShadow: '0 18px 40px -10px rgba(10,10,50,.5)', transition: 'transform .15s', opacity: 0.96 }); document.body.append(ghost); el.style.opacity = '0.25'; drag = { el, ghost, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId, moved: false, y: e.clientY }; try { hnd.setPointerCapture(e.pointerId); } catch (x) {} });
  const at = e => { if (!drag || e.pointerId !== drag.id) return; e.preventDefault(); drag.y = e.clientY; drag.ghost.style.left = e.clientX - drag.dx + 'px'; drag.ghost.style.top = e.clientY - drag.dy + 'px'; const L = kids(), i = L.indexOf(drag.el); for (const [j, o] of L.entries()) { if (o === drag.el) continue; const q = o.getBoundingClientRect(); if (e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom) { if (move(drag.el, j)) drag.moved = true; break; } } };
  const end = e => { if (!drag || e.pointerId !== drag.id) return; drag.ghost.remove(); drag.el.style.opacity = ''; const m = drag.moved; drag = null; if (m) done(); };
  box.addEventListener('pointermove', at); box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  /* near the upper or lower edge of the screen the page moves on, so a long list can be sorted */
  const t = setInterval(() => { if (!drag) return; const y = drag.y; if (y < 70) scrollBy(0, -14); else if (y > innerHeight - 70) scrollBy(0, 14); }, 30); K.stop(() => clearInterval(t));
};

/* One or two fingers, the mouse & its wheel on an element. on.start(point) may give false to refuse; on.move({ dx, dy, k (zoom since the last call), turn (radians), x, y, n (fingers) }); on.end(); on.tap(point) */
export const fingers = (el, on) => {
  const P = new Map(); let last = null, far = 0; const pt = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; }, mid = () => { const A = [...P.values()]; if (A.length < 2) return Object.assign({ d: 0, a: 0 }, A[0]); const [a, b] = A; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), w: a.w, h: a.h }; };
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; const p = pt(e); if (!P.size && on.start && on.start(p, e) === false) return; try { el.setPointerCapture(e.pointerId); } catch (x) {} P.set(e.pointerId, p); last = mid(); if (P.size === 1) far = 0; });
  el.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, pt(e)); const m = mid(), two = P.size > 1 && last.d > 0 && m.d > 0; far += Math.abs(m.x - last.x) + Math.abs(m.y - last.y); if (on.move) on.move({ dx: m.x - last.x, dy: m.y - last.y, k: two ? m.d / last.d : 1, turn: two ? m.a - last.a : 0, x: m.x, y: m.y, w: m.w, h: m.h, n: P.size }); last = m; });
  const end = e => { if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); if (P.size) { last = mid(); return; } if (far < 6 && on.tap && e.type === 'pointerup') on.tap(p, e); if (on.end) on.end(p); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  if (on.wheel !== false) el.addEventListener('wheel', e => { if (!on.move || !(e.ctrlKey || e.metaKey || document.activeElement === el)) return; e.preventDefault(); const p = pt(e); on.move({ dx: 0, dy: 0, k: Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), turn: 0, x: p.x, y: p.y, w: p.w, h: p.h, n: 0 }); if (on.end) on.end(p); }, { passive: false });
};
export { stem };

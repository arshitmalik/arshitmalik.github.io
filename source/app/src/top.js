/* Windows that lie on top of each other: settings, menus, the chat list, a preview, Talk. For all of them the same three things hold:
   the system's Back closes only the upper one, the Tab key stays inside it, & what lies below can be neither touched nor read aloud */
const W = []; let armed = false, skip = false, on = false, dim = [];
const arm = () => { if (!on || armed) return; try { history.pushState({ over: 1 }, ''); armed = true; } catch (e) {} };
/* everything beside the upper window rests. Messages at the bottom (.toast) keep working, because some of them hold a button */
const FREE = e => e.id === 'layer' || e.id === 'scrim' || e.id === 'spoken' || e.classList.contains('toast'), shade = () => {
  for (const e of dim) e.inert = false; dim = []; const t = W[W.length - 1]; if (!t || !t.el.isConnected) return; const rest = e => { if (e.inert || FREE(e)) return; e.inert = true; dim.push(e); };
  for (let n = t.el; n.parentElement && n.id !== 'app' && n !== document.body; n = n.parentElement) for (const s of n.parentElement.children) if (s !== n) { if (s.tagName === 'MAIN') for (const c of s.children) { if (c.id === 'pocket') [...c.children].forEach(rest); else rest(c); } else rest(s); }
};
/* el = the window, close = closes it. Gives back a function for the moment when it is closed in any other way */
export const hold = (el, close) => { const x = { el, close }; W.push(x); arm(); shade(); return () => { const i = W.indexOf(x); if (i < 0) return; W.splice(i, 1); shade(); setTimeout(() => { if (!W.length && armed && !skip) { skip = true; history.back(); } }, 150); }; };
export const open = () => W.length;
export const init = web => { on = web; if (on) addEventListener('popstate', () => { if (!armed) return; armed = false; if (skip) { skip = false; if (W.length) arm(); return; } const t = W[W.length - 1]; if (t) t.close(); if (W.length) arm(); }); };

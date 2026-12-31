/* Shared parts of the code tools: the place of a fault in words, & colours for code */
import { esc } from './_W_text.js';
/* where a place in a text lies: { line, col, say: "Line 3, column 14" } */
export const place = (s, i) => { const b = s.slice(0, i), line = b.split('\n').length, col = i - b.lastIndexOf('\n'); return { line, col, say: 'Line ' + line + ', column ' + col }; };
/* the line of a fault with a mark under the place */
export const pointer = (s, i) => { const a = s.lastIndexOf('\n', i - 1) + 1; let e = s.indexOf('\n', i); if (e < 0) e = s.length; const from = Math.max(a, i - 40), to = Math.min(e, i + 30); return (from > a ? '\u2026' : '') + s.slice(from, to) + (to < e ? '\u2026' : '') + '\n' + ' '.repeat(i - from + (from > a ? 1 : 0)) + '^'; };
export const codeCss = '.wk-k{color:var(--c1);font-weight:600}.wk-s{color:var(--good)}.wk-n{color:var(--warn)}.wk-b{color:var(--bad);font-weight:600}.wk-c{color:color-mix(in srgb,var(--ink) 55%,transparent);font-style:italic}.wk-e{display:grid;gap:8px;padding:13px 15px;border-radius:16px;background:#fff;color:#7a1710;font-weight:600;font-size:15.5px;line-height:1.45;text-shadow:none}.wk-e pre{margin:0;font:13.5px/1.45 var(--mono);white-space:pre;overflow-x:auto;color:#1c2333;font-weight:500}';
/* JSON with colours: names, texts, numbers & the words true, false, null */
export const paintJson = s => esc(s).replace(/(&quot;(?:\\.|(?!&quot;)[^\\\n])*&quot;)(\s*:)?|\b(true|false|null)\b|(-?\b\d[\d.eE+-]*)/g, (m, q, c, w, n) => q ? '<span class="' + (c ? 'wk-k' : 'wk-s') + '">' + q + '</span>' + (c || '') : w ? '<span class="wk-b">' + w + '</span>' : '<span class="wk-n">' + n + '</span>');
/* a box that tells a fault: the place in words, what is wrong, & the line with a mark */
export const fault = (K, where, what, line) => K.h('div.wk-e', { role: 'alert' }, K.h('span', where ? where + ': ' + what : what), line ? K.h('pre', { 'data-scroll': 1 }, line) : null);
/* a locked room for HTML that a person typed: a frame without access to this page, filled through the empty page box.html of the app.
   Gives an element with show(html) & on(f): f gets the messages that the page in the frame sends with parent.postMessage */
export const roomCss = '.wk-r{position:relative;border-radius:17px;overflow:hidden;background:#fff;box-shadow:inset 0 0 0 1px var(--line),0 10px 22px -14px rgba(10,0,50,.55);min-height:120px}.wk-r iframe{display:block;width:100%;border:0;background:#fff}.wk-r iframe+iframe{position:absolute;inset:0;visibility:hidden}';
export const room = (K, o = {}) => { const el = K.h('div.wk-r'), L = []; let cur = null, tall = o.tall || 320; const size = f => { f.style.height = tall + 'px'; };
  addEventListener('message', e => { if (!cur || e.source !== cur.contentWindow || !e.data || typeof e.data !== 'object') return; if (typeof e.data.tall === 'number' && o.grow) { tall = Math.max(120, Math.min(o.most || 4000, Math.ceil(e.data.tall))); size(cur); } for (const f of L) f(e.data); });
  el.show = html => { const f = K.h('iframe', { sandbox: 'allow-scripts', title: o.title || 'Preview', referrerpolicy: 'no-referrer' }), old = cur; size(f); f.addEventListener('load', () => { if (!f.contentWindow) return; f.contentWindow.postMessage({ box: html }, '*'); cur = f; setTimeout(() => { if (old && old !== f) old.remove(); f.style.visibility = 'visible'; }, old ? 90 : 0); }, { once: true }); f.src = new URL('../box.html', location.href).href; el.append(f); if (!old) cur = f; };
  el.on = f => { L.push(f); }; el.height = h => { tall = h; if (cur) size(cur); }; return el; };

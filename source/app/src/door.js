/* The nameless door. A browser tells every service the address of the page that asks, & the address of a hosted page holds an account name.
   So all requests leave through a hidden frame without an address: the services see only "null". Pages inside the shortcut never had an address. */
/* the builder of the tool pages reads some files without a browser: there no place exists */
export const WEB = typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && !window.PAI;
const CODE = '@@DOOR@@'; let box = null, frame = null; export const door = { state: 'closed', used: 0, bare: 0 };
const open = () => box = box || new Promise(ok => {
  const f = frame = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;left:-9px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
  const end = w => { clearTimeout(t); removeEventListener('message', on); door.state = w ? 'open' : 'no'; ok(w); }, on = e => { if (e.source === f.contentWindow && e.data === 'pai-door') end(f.contentWindow); }, t = setTimeout(() => { f.remove(); end(null); }, 5000);
  addEventListener('message', on); f.srcdoc = '<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><script>' + CODE + '</scr' + 'ipt>'; document.documentElement.append(f);
});
const stopped = () => new DOMException('stopped', 'AbortError');
/* the API page of the shortcut can put its own way of asking here */
export const hook = { ask: null };
export const via = async (u, o = {}, again = 0) => {
  if (hook.ask) return hook.ask(u, o);
  if (!WEB || new URL(u, location.href).origin === location.origin || /^(blob|data):/.test(u)) return fetch(u, o);
  const sig = o.signal; if (sig && sig.aborted) throw stopped(); const w = await open(); if (!w) { door.bare++; return fetch(u, o); } if (sig && sig.aborted) throw stopped(); door.used++;
  return new Promise((ok, no) => {
    const line = new MessageChannel(), p = line.port1, rest = {}; for (const k in o) if (k !== 'signal' && k !== 'body') rest[k] = o[k]; let ctl = null, over = false, heard = false; const body = o.body, f = typeof FormData !== 'undefined' && body instanceof FormData ? [...body].map(([k, v]) => v instanceof Blob ? [k, v, v.name || 'file'] : [k, v]) : null; if (body != null && !f) rest.body = body;
    const close = () => { over = true; clearTimeout(t); sig && sig.removeEventListener('abort', stop); setTimeout(() => p.close(), 50); }, fail = e => { if (over) return; close(); if (ctl) try { ctl.error(e); } catch (x) {} else no(e); }, stop = () => { if (over) return; p.postMessage('stop'); fail(stopped()); };
    /* no sign of life from the frame: it is thrown away & a new one is tried once. The plain way would tell the service the address of the page, & the silent frame may still send the same question */
    const t = setTimeout(() => { if (heard || over) return; p.postMessage('stop'); close(); if (frame) frame.remove(); frame = box = null; if (again) no(new TypeError('The request could not leave the page')); else via(u, o, 1).then(ok, no); }, 5000);
    p.onmessage = ({ data: d }) => {
      if (over) return; heard = true; if (d.ok) return;
      if (d.s) { const none = d.s === 204 || d.s === 205 || d.s === 304; ok(new Response(none ? null : new ReadableStream({ start(c) { ctl = c; }, cancel() { if (!over) { p.postMessage('stop'); close(); } } }), { status: d.s, statusText: d.t, headers: d.h })); }
      else if (d.c) ctl && ctl.enqueue(d.c); else if (d.end) { close(); if (ctl) try { ctl.close(); } catch (e) {} } else if (d.x != null) fail(d.n === 'TypeError' || !d.n ? new TypeError(d.x) : new DOMException(d.x, d.n));
    };
    sig && sig.addEventListener('abort', stop, { once: true }); w.postMessage({ u: new URL(u, location.href).href, o: rest, f }, '*', [line.port2]);
  });
};
/* a frame for programs & previews from answers. On the hosted page it comes from box.html, because the page itself allows no foreign scripts */
export const fillFrame = (f, html) => { if (!WEB) { f.srcdoc = html; return; } f.addEventListener('load', () => f.contentWindow && f.contentWindow.postMessage({ box: html }, '*'), { once: true }); f.src = 'box.html'; };

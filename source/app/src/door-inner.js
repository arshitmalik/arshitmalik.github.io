/* runs inside the hidden frame. It has no address of its own ("null"), & it only does what the app asks through a private line */
addEventListener('message', async e => {
  const p = e.ports[0], d = e.data; if (e.source !== parent || !p || !d || !d.u) return; const c = new AbortController(); p.onmessage = m => { if (m.data === 'stop') c.abort(); }; p.postMessage({ ok: 1 });
  try {
    const o = Object.assign({}, d.o, { signal: c.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (d.f) { o.body = new FormData(); for (const [k, v, n] of d.f) n ? o.body.append(k, v, n) : o.body.append(k, v); }
    const r = await fetch(d.u, o); p.postMessage({ s: r.status, t: r.statusText, h: [...r.headers] });
    if (r.body) { const b = r.body.getReader(); for (;;) { const x = await b.read(); if (x.done) break; p.postMessage({ c: x.value }); } } p.postMessage({ end: 1 });
  } catch (x) { p.postMessage({ x: String(x && x.message || x), n: x && x.name || '' }); }
});
parent.postMessage('pai-door', '*');

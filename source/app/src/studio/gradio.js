/* Asks the public demos of Hugging Face ("Spaces"). Their graphics cards ("ZeroGPU") are free: about 2 minutes a day for each internet connection, 5 minutes with a free key of one's own.
   Hugging Face says: every demo that works in the browser may also be called as an API. */
import { via } from '../door.js';
import { env } from '../net.js';
export const slug = sp => String(sp).toLowerCase().replace(/[^a-z0-9]+/g, '-'), base = sp => env.test ? env.test + '/space/' + slug(sp) : 'https://' + slug(sp) + '.hf.space';
export const fault = (code, msg, more) => Object.assign(new Error(msg || code), { code }, more);
const tidy = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/https?:\S+/g, '').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').replace(/\s*-\s*$/, '').trim().slice(0, 260);
/* what does the demo's complaint mean? */
export const judge = (text, title) => {
  const t = String(text || '') + ' ' + String(title || ''), w = /try again in (\d+):(\d\d):(\d\d)/i.exec(t), left = /(\d+)s left/i.exec(t);
  if (/quota|runs limit|ZeroGPU[^.]{0,30}limit|exceeded your/i.test(t)) return fault('quota', tidy(text), { wait: w ? +w[1] * 3600 + +w[2] * 60 + +w[3] : 0, left: left ? +left[1] : 0 });
  if (/no gpu|capacity|too many|queue is full|\bbusy\b|gpu task aborted|timed? ?out|expired|try again (later|shortly|soon)|retry shortly|still loading|cuda|out of memory/i.test(t)) return fault('busy', tidy(text));
  if (/safety|nsfw|moderat|not allowed|classifier|policy|refused|violat|inappropriate|harmful|not permitted|flagged/i.test(t)) return fault('refused', tidy(text));
  return fault('demo', tidy(text) || 'the demo reported an error');
};
const dead = r => r.status === 429 ? fault('busy', 'too many requests') : r.status === 422 || r.status === 400 ? fault('changed', 'the demo changed its rules') : fault('down', 'the demo does not run now (' + r.status + ')');
const keyed = key => key ? { 'X-HF-Authorization': 'Bearer ' + key } : {};
const plain = signal => ({ signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
const go = async (u, o, signal) => { try { return await via(u, o); } catch (e) { if (signal && signal.aborted) throw e; throw fault('net', 'no connection'); } };
/* a picture goes up first; the demo then gets its place */
export const upload = async (sp, blob, name, { signal, key } = {}) => { const f = new FormData(); f.append('files', blob, name); const r = await go(base(sp) + '/gradio_api/upload', Object.assign({ method: 'POST', headers: keyed(key), body: f }, plain(signal)), signal); if (!r.ok) throw dead(r); const p = (await r.json())[0]; return { path: p, url: base(sp) + '/gradio_api/file=' + p, orig_name: name, mime_type: blob.type || 'image/jpeg', size: blob.size, meta: { _type: 'gradio.FileData' } }; };
/* one order: hand it in, watch the queue, read the news until the result comes. on({ queue, part, beat, start }) */
export const order = async (sp, api, data, { signal, key, on = () => {} } = {}) => {
  const b = base(sp), r = await go(b + '/gradio_api/call/' + api, Object.assign({ method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, keyed(key)), body: JSON.stringify({ data }) }, plain(signal)), signal); if (!r.ok) throw dead(r);
  let id; try { id = (await r.json()).event_id; } catch (e) {} if (!id) throw fault('changed', 'the demo gave no number'); on({ start: 1 });
  let seen = 0; const look = async () => { if (seen) return; try { const j = await (await via(b + '/gradio_api/queue/status', plain(signal))).json(); if (!seen && typeof j.queue_size === 'number') on({ queue: j.queue_size }); } catch (e) {} }, tick = setInterval(look, 8000); look();
  try {
    const s = await go(b + '/gradio_api/call/' + api + '/' + id, Object.assign({ headers: keyed(key) }, plain(signal)), signal); if (!s.ok || !s.body) throw dead(s);
    const rd = s.body.getReader(), dec = new TextDecoder(); let buf = '', kind = '', last = null; for (;;) {
      let x; try { x = await rd.read(); } catch (e) { if (signal && signal.aborted) throw e; throw fault('cut', 'the line broke before the result came'); } if (x.done) break; buf += dec.decode(x.value, { stream: true }); let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1); if (l.startsWith('event:')) { kind = l.slice(6).trim(); continue; } if (!l.startsWith('data:')) continue; let d = null; try { d = JSON.parse(l.slice(5)); } catch (e) {}
        if (kind === 'heartbeat') { on({ beat: 1 }); continue; } if (kind === 'error') { rd.cancel().catch(() => {}); const m = d && typeof d === 'object' ? d.error || d.message || '' : typeof d === 'string' ? d : ''; throw judge(m, d && d.title); } if (d == null) continue; seen = 1; last = d; if (kind === 'complete') { rd.cancel().catch(() => {}); return d; } on({ part: d });
      }
    } throw fault('cut', 'the line broke before the result came', { last });
  } finally { clearInterval(tick); }
};
/* the first file of the wanted kind, wherever the demo puts it */
export const ENDS = { video: /\.(mp4|webm|mov|m4v)(\?|$)/i, audio: /\.(mp3|m4a|flac|ogg|opus|wav)(\?|$)/i, image: /\.(webp|png|jpe?g|avif)(\?|$)/i, model: /\.(glb|gltf)(\?|$)/i };
export const files = (x, kind, out = []) => { if (x == null) return out; if (typeof x === 'string') { if (/^(https?:|\/gradio_api\/|\/file=)/.test(x) && ENDS[kind].test(x)) out.push({ url: x }); return out; } if (Array.isArray(x)) { x.forEach(y => files(y, kind, out)); return out; } if (typeof x === 'object') { const p = x.path || x.name || '', u = x.url || ''; if ((typeof p === 'string' && ENDS[kind].test(p)) || (typeof u === 'string' && ENDS[kind].test(u))) out.push({ url: u || '/gradio_api/file=' + p, name: x.orig_name || '' }); else for (const k in x) files(x[k], kind, out); } return out; };
/* fetches a result. A strange address is never followed: only the demo's own files */
export const fetchFile = async (sp, f, signal) => { const b = base(sp); let u = f.url; if (u[0] === '/') u = b + u; if (!env.test && new URL(u).hostname !== new URL(b).hostname) throw fault('changed', 'the result lies in a strange place'); if (env.test) u = b + '/gradio_api/file=' + u.split('/gradio_api/file=').pop(); const r = await go(u, plain(signal), signal); if (!r.ok) throw fault('cut', 'the result could not be fetched (' + r.status + ')'); return r.blob(); };

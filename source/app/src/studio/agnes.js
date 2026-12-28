/* Agnes AI: an own free key opens its video model & its picture model. Read in the maker's own papers on 28 December 2026:
   prices  wiki.agnes-ai.com/en/docs/pricing  ("only items priced at zero are free": the two models that stand in kinds.js cost $0)
   orders  wiki.agnes-ai.com/en/docs/agnes-video-25-flash  &  /agnes-image-25-flash
   rules   wiki.agnes-ai.com/en/docs/terms-of-service  (from 18 years, one key for one person; texts of free users can be used for training)
   The robot reads the price list every day. As soon as a price is not 0 any more, the live list switches the model off.
   Only words go there. Photos never do: I could not check its filter for pictures of people. */
import { via } from '../door.js';
import { env } from '../net.js';
import { sleep, now } from '../core.js';
import { fault, judge } from './gradio.js';
const KEY = 'pocketai.agnes', BASE = () => env.test ? env.test + '/agnes' : 'https://apihub.agnes-ai.com', E = encodeURIComponent, STEP = () => env.test ? 250 : 3000;
export const key = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }, setKey = k => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch (e) {} };
const go = async (path, body, signal, k = key()) => { try { return await via(BASE() + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + k }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined, signal, referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store' }); } catch (e) { if (signal && signal.aborted) throw e; throw fault('net', 'no connection'); } };
/* what does a refusal mean? Never an order that costs money: "pay first" switches to another maker */
const mean = (t, status, code = '') => { t = String(t || '').replace(/\s*\(request id[^)]*\)/gi, '').trim(); if (status === 429) return fault('busy', 'too many orders in one minute'); if (status === 402 || /insufficient|balance|top.?up|payment|quota is not enough|pre.?consume|\u989d\u5ea6\u4e0d\u8db3/i.test(code + ' ' + t)) return fault('paid', t || 'this model costs money now'); if (status === 401) return fault('key', 'it does not know the key'); if (status === 403) return fault('key', t || 'the key is not allowed to use this model'); const x = judge(t); return x.code === 'refused' ? x : fault(status >= 500 ? 'down' : status === 400 || status === 404 ? 'changed' : 'demo', t.slice(0, 200) || 'error ' + status); };
const bad = async r => { let j = null; try { j = await r.json(); } catch (e) {} const e = j && j.error; return mean((e && (e.message || (typeof e === 'string' ? e : ''))) || (j && (typeof j.detail === 'string' ? j.detail : j.message)), r.status, (e && e.code) || ''); };
/* true: works. null: unknown key */
export const test = async k => { const r = await go('/v1/models', null, null, k); if (r.status === 401 || r.status === 403) return null; if (!r.ok) throw fault('net'); return true; };
/* "too many in one minute" is normal for free users: wait & hand it in again, three times */
const hand = async (path, body, signal, on) => { for (let i = 0; ; i++) { const r = await go(path, body, signal); if (r.ok) return r.json(); if (r.status !== 429 || i > 2) throw await bad(r); let w = Math.min(90, +(r.headers.get('retry-after') || 0) || [15, 30, 60][i]); if (env.test) w = 1; while (w > 0) { on({ rest: w }); await sleep(1000, signal); w--; } } };
const RATIO = { wide: '16:9', tall: '9:16', square: '1:1', portrait: '3:4', landscape: '4:3' };

/* a video: hand in the order, then ask every 3 seconds. The order lies on their server, so a locked screen does no harm */
export const video = async (m, { p, shape, sec, seed }, { signal, on = () => {} }) => {
  const j = await hand('/v1/videos', { model: m, prompt: p, mode: 'text', seconds: String(Math.max(4, Math.min(12, Math.round(sec || 5)))), size: '720P', aspect_ratio: RATIO[shape] || '16:9', seed }, signal, on), id = j.video_id || j.id; if (!id) throw fault('changed', 'it gave no number for the order');
  const t0 = now(); let miss = 0; for (;;) {
    await sleep(STEP(), signal); let r; try { r = await go('/agnesapi?video_id=' + E(id) + '&model_name=' + E(m), null, signal); } catch (e) { if (signal && signal.aborted) throw e; if (++miss > 25) throw fault('cut', 'the line broke before the video was ready'); continue; }
    if (r.status === 429 || r.status >= 500) { if (++miss > 25) throw await bad(r); await sleep(STEP() * 2, signal); continue; } if (!r.ok) throw await bad(r); let q = null; try { q = await r.json(); } catch (e) {} if (!q) { if (++miss > 25) throw fault('changed', 'its answer was no data'); continue; } miss = 0;
    if (q.status === 'failed') throw mean((q.error && (q.error.message || q.error)) || 'the video could not be made', 0); if (q.status === 'completed' && /^https?:/.test(q.url || '')) return q.url;
    on({ p: Math.max(0, Math.min(99, +q.progress || 0)), wait: q.status === 'queued' }); if (now() - t0 > 25 * 6e4) throw fault('busy', 'the video was not ready after 25 minutes');
  }
};
/* the finished file. If its server lets no web page read it, the app shows it from there: then this gives null */
export const file = async (u, signal) => { if (!env.test && !/^https:/.test(u)) return null; try { const r = await via(u, { signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) return null; const b = await r.blob(); return b.size > 5000 ? (/^video\//.test(b.type) ? b : new Blob([b], { type: 'video/mp4' })) : null; } catch (e) { if (signal && signal.aborted) throw e; return null; } };

const kindOf = u => u[0] === 0x89 ? 'image/png' : u[0] === 0xff ? 'image/jpeg' : u[8] === 0x57 && u[9] === 0x45 ? 'image/webp' : 'image/png';
export const picture = async (m, { p, shape, size = '2K' }, { signal, on = () => {} }) => {
  const j = await hand('/v1/images/generations', { model: m, prompt: p, size, ratio: RATIO[shape] || '1:1', return_base64: true }, signal, on), d = (j.data || [])[0] || {}, b = String(d.b64_json || '').replace(/^data:[^,]*,/, '');
  if (b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: kindOf(u) }); }
  if (/^https?:/.test(d.url || '')) try { const r = await via(d.url, { signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (r.ok) return await r.blob(); } catch (e) { if (signal && signal.aborted) throw e; } throw fault('changed', 'it sent no picture');
};

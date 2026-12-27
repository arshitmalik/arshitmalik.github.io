/* Reads help pages as plain text, & finds the page of a service that names its address. */
import { get, allowed } from './engine.mjs';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '-', mdash: '-', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', times: 'x', middot: '.', bull: '-' };
const chars = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, k) => { if (k[0] === '#') { const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' '; } return NAMED[k.toLowerCase()] ?? m; });
export const plain = t => {
  t = String(t || ''); if (!/<(html|body|div|p|head)\b/i.test(t.slice(0, 30000))) return t;
  t = t.replace(/<(script|style|svg|noscript|head|template)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<\/(p|div|li|h\d|tr|pre|section|dt|dd|td|th)>|<br[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ');
  return chars(t).replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
};
export const readPage = async u => { try { const r = await get(u, {}, 25000); return r.status === 200 ? plain(await r.text()) : ''; } catch (e) { return ''; } };

/* a long page is shortened to the parts around the words that matter */
export const pick = (t, n = 24000) => {
  if (t.length <= n) return t; const w = 700, score = new Float64Array(Math.ceil(t.length / w) + 1), keep = new Uint8Array(score.length); let hits = 0;
  for (const m of t.matchAll(/chat\/completions|base[_ ]?url|\bfree\b|\banonymous|rate limits?|requests? (per|\/)|no (credit )?card|api key|supported models|model id/gi)) { score[Math.floor(m.index / w)] += /completions|base/i.test(m[0]) ? 5 : /anonymous|per|\//i.test(m[0]) ? 3 : 1; if (++hits > 5000) break; }
  keep[0] = 1; let room = Math.floor(n / w) - 1; for (const i of [...score.keys()].sort((a, b) => score[b] - score[a])) { if (!room) break; if (!keep[i]) { keep[i] = 1; room--; } }
  let o = ''; for (let i = 0; i < keep.length; i++) if (keep[i]) o += (i && !keep[i - 1] ? '\n[...]\n' : '') + t.slice(i * w, i * w + w); return o;
};

const second = /\.(co|com|net|org|ac|gov|ai|in)\.[a-z]{2}$/i, root = h => h.split('.').slice(second.test(h) ? -3 : -2).join('.');
/* the page on which the address of the service stands. Up to 8 usual places are tried */
export const helpPage = async (site, base) => {
  const key = String(base).replace(/^https?:\/\//, '').replace(/\/+$/, '').toLowerCase(), api = key.split('/')[0], r = root(api); let home = ''; try { home = new URL(site).hostname; } catch (e) {} if (/github\.com|huggingface\.co/.test(home)) home = '';
  const tries = [...new Set([site, home && 'https://' + home + '/docs', home && 'https://' + home + '/llms.txt', 'https://docs.' + r + '/', 'https://' + r + '/llms.txt', 'https://' + r + '/docs', 'https://' + r + '/', 'https://' + api + '/'].filter(u => u && allowed(u)))].slice(0, 8); let best = null;
  for (const u of tries) { const t = await readPage(u); if (t.length < 300) continue; const low = t.toLowerCase(), n = low.split(key).length - 1, q = (n ? 4 : 0) + (low.includes('chat/completions') ? 2 : 0) + (/rate limit|per minute|per day|a minute/.test(low) ? 2 : 0) + (/no (api )?key|without (an? )?(api )?key|anonymous/.test(low) ? 1 : 0); if (!best || q > best.q) best = { q, u, t }; if (q >= 8) break; }
  return best && best.q >= 4 ? { url: best.u, text: best.t } : null;
};

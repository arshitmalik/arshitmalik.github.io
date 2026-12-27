/* Looks through public lists on the web for free AI services that need no key, & tests every new one right here.
   No chat is ever sent: only two small sums. The user decides about each service. This file runs in the app & in the robot. */
export const SOURCES = [
  { n: 'Free-LLM', u: 'https://free-llm.com/catalog.json', home: 'https://free-llm.com' },
  { n: 'Awesome Free AI', u: 'https://raw.githubusercontent.com/yanstd888/awesome-free-ai/main/dist/free-ai.json', home: 'https://github.com/yanstd888/awesome-free-ai' },
  { n: 'Free LLM Atlas', u: 'https://raw.githubusercontent.com/happyyboxx/free-llm-atlas/main/data/providers.json', home: 'https://github.com/happyyboxx/free-llm-atlas' },
  { n: 'Awesome Free AI (142 services)', u: 'https://raw.githubusercontent.com/KhairallahA/awesome-free-ai/main/data/providers.json', home: 'https://github.com/KhairallahA/awesome-free-ai' },
  { n: 'Free LLM List', u: 'https://raw.githubusercontent.com/dexterresurrection/free-llm-list/main/data/free-llm.json', home: 'https://github.com/dexterresurrection/free-llm-list' },
  { n: 'Awesome Free LLM APIs', u: 'https://raw.githubusercontent.com/mnfst/awesome-free-llm-apis/main/data.json', home: 'https://github.com/mnfst/awesome-free-llm-apis' }
];
/* looked at by hand & left out for good reasons. The online list can change this */
export const SKIP = {
  'gen.pollinations.ai': 'needs a key', 'api.llm7.io': 'needs a token since December 2026', 'www.grexlabs.in': 'checks for robots', 'api.apillmfree.com': 'without safety rules', 'std.ai.id': 'one key shared by everybody', 'hermes.ai.unturf.com': 'needs a key', 'qwen.ai.unturf.com': 'needs a key', 'ch.at': 'broken', 'omni-hub-api.vercel.app': 'refuses programs', 'openrouter.ai': 'needs a key', 'api.groq.com': 'needs a key', 'generativelanguage.googleapis.com': 'needs a key', 'api.cohere.ai': 'needs a key', 'api.openai.com': 'needs a key', 'api.mistral.ai': 'needs a key', 'integrate.api.nvidia.com': 'needs a key', 'models.github.ai': 'needs a key', 'api.cerebras.ai': 'needs a key', 'api.sambanova.ai': 'needs a key', 'router.huggingface.co': 'needs a key'
};
const FREEKEY = /\bkey-?less\b|\banonymous(ly)?\b|\bno[ -](api[ -]?)?key\b|\bno (sign-?up|registration|login|account)\b|\bwithout (an?y? )?(free )?(api[ -]?)?(key|account|sign-?up|signup|login|registration)\b|\bno account, (no )?key\b/i;
const HOME = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|192\.168|\[?::1)|\{|</i, BAD = /embed|whisper|tts|speech|audio|image|rerank|guard|moderat|flux|stable-?diff|sdxl|ocr|vision-?only|asr|video|transcrib|translate/i;
export const hostOf = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
export const baseOf = u => String(u).trim().replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/\/(chat\/completions|completions|models|responses|messages)$/i, '');

/* the entries of any list: objects with an address for programs, in themselves or in a part named "api" */
export const entries = j => {
  const out = [], look = (o, deep) => {
    if (!o || typeof o !== 'object' || deep > 7) return; if (Array.isArray(o)) { for (const x of o) look(x, deep + 1); return; }
    const urls = []; for (const p of [o, o.api, o.endpoint, o.access_info]) if (p && typeof p === 'object' && !Array.isArray(p)) for (const [k, v] of Object.entries(p)) if (typeof v === 'string' && /^https:\/\//.test(v) && /base|endpoint|api_?url|openai/i.test(k) && !/doc|help|page|site|rate|key/i.test(k)) urls.push(v);
    if (urls.length && (o.name || o.id || o.title || o.slug || o.provider)) { out.push([o, urls]); return; } for (const v of Object.values(o)) look(v, deep + 1);
  }; look(j, 0); return out;
};
/* does the entry say that no key is needed? A clear mark counts, or the words */
const saysFree = o => { const a = o.api || {}, flat = Object.assign({}, a, o); if (a.keyless === true || o.keyless === true || o.requires_key === false || o.needs_key === false || o.key_required === false || o.anonymous === true || (o.requires && o.requires.account === false && a.base_url)) return 2; if (typeof o.anonymous_key === 'string') return 2; let t = ''; for (const [k, v] of Object.entries(flat)) if (typeof v === 'string' && !/url|slug|website/i.test(k)) t += ' \n ' + v; return FREEKEY.test(t) ? 1 : 0; };
const text = (o, keys, n) => { for (const k of keys) { const v = k.split('.').reduce((x, y) => x && x[y], o); if (typeof v === 'string' && v.trim()) { const s = v.replace(/\bRPM\b/g, 'questions a minute').replace(/\bRPS\b/g, 'questions a second').replace(/\bRPH\b/g, 'questions an hour').replace(/\bRPD\b/g, 'questions a day').replace(/\bTPM\b/g, 'tokens a minute').replace(/\bTPD\b/g, 'tokens a day').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : s; } } return ''; };
const ids = o => { const L = o.models || o.free_models || o.models_free || []; return (Array.isArray(L) ? L : Object.values(L)).map(m => typeof m === 'string' ? m : m && (m.id || m.model || m.name)).filter(x => typeof x === 'string' && x.length < 120); };

export const candidates = (lists, known = []) => {
  const by = new Map(), had = new Set(known); for (const { src, j } of lists) for (const [o, urls] of entries(j)) { const free = saysFree(o); if (!free) continue; for (const u of urls) { const b = baseOf(u), h = hostOf(b); if (!h || HOME.test(u) || had.has(h) || /github\.com$|huggingface\.co$/.test(h) && !/router/.test(h)) continue; const c = by.get(h) || { h, bases: [], n: '', src: [], sure: 0, models: [], limits: '', data: '', site: '' }; if (!c.bases.includes(b)) c.bases.push(b); if (!c.src.includes(src)) c.src.push(src); c.sure = Math.max(c.sure, free); c.n = c.n || text(o, ['name', 'title', 'provider', 'id', 'slug'], 40); c.limits = c.limits || text(o, ['limits', 'rate_limit', 'rate_limits', 'free_tier', 'free', 'limit', 'daily_limit'], 170); c.data = c.data || text(o, ['data_use', 'privacy', 'data_policy', 'training', 'prompts'], 170); c.site = c.site || text(o, ['website', 'url', 'homepage', 'site'], 200); for (const m of ids(o)) if (!c.models.includes(m)) c.models.push(m); by.set(h, c); } }
  return [...by.values()].sort((a, b) => b.sure - a.sure || b.src.length - a.src.length);
};

/* ---------- the test ---------- */
const SUMS = [['What is 17 + 25? Reply with the number only.', /\b42\b/], ['A shirt costs Rs 800. It is sold at 15% discount, & then 5% GST is added. What is the final price in rupees? End with the number only.', /\b714\b/]];
const plain = t => String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
/* get(url, options, ms) must return { status, json(), text() } & throw when a web page may not read the answer */
export const probe = async (c, get, wait = ms => new Promise(r => setTimeout(r, ms))) => {
  let why = 'no answer'; for (const b of c.bases.slice(0, 3)) {
    let list = null; try { const r = await get(b + '/models', {}, 9000); if (r.status === 200) { const j = await r.json(); list = (Array.isArray(j) ? j : j.data || j.models || []).map(m => typeof m === 'string' ? { id: m } : m).filter(m => m && m.id); } else if (r.status === 401 || r.status === 403) why = 'needs a key'; } catch (e) { why = e.name === 'AbortError' ? 'no answer' : 'closed for web pages'; continue; }
    const all = (list || []).map(m => m.id), free = (list || []).filter(m => m.isFree || m.free === true || /[:/-]free\b|^free|\bfree$/i.test(m.id) || (m.pricing && [m.pricing.prompt, m.pricing.input].some(x => x != null && +x === 0) && [m.pricing.completion, m.pricing.output].some(x => x != null && +x === 0))).map(m => m.id), told = c.models.filter(x => !all.length || all.includes(x));
    const q = [...new Set([...told.filter(x => free.includes(x)), ...free, ...told, ...all.filter(x => /^auto|default/i.test(x)), ...all])].filter(x => !BAD.test(x)).slice(0, 3); if (!q.length) q.push('auto');
    for (const m of q) {
      let good = 0, ms = 0, real = ''; for (const [s, want] of SUMS) {
        const t = Date.now(); try { const r = await get(b + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: m, messages: [{ role: 'user', content: s }], max_tokens: 900 }) }, 45000); if (r.status !== 200) { why = r.status === 401 || r.status === 403 ? 'needs a key' : r.status === 402 ? 'costs money' : r.status === 429 ? 'its limit is reached now' : 'error ' + r.status; break; } const j = await r.json(), x = plain((((j.choices || [])[0] || {}).message || {}).content); real = j.model || real; if (!want.test(x.slice(-160))) { why = x ? 'wrong sums' : 'empty answer'; break; } good++; ms = Math.max(ms, Date.now() - t); } catch (e) { why = e.name === 'AbortError' ? 'too slow' : 'closed for web pages'; break; }
        await wait(1300);
      }
      if (good === SUMS.length) return { ok: true, base: b, model: m, real, ms, more: all.length }; if (/key|money|limit|closed/.test(why)) break;
    }
  } return { ok: false, why };
};

/* free services that want an own (free) key. Only those that a web page can use: tested with requests without a key on 27 December 2026 */
const PAGES_OK = ['api.groq.com', 'openrouter.ai', 'generativelanguage.googleapis.com', 'api.mistral.ai', 'api.cohere.ai', 'api.siliconflow.com', 'gen.pollinations.ai', 'api.arliai.com'];
export const keyed = (lists, more = []) => {
  const good = PAGES_OK.concat(more);
  const by = new Map(); for (const { j } of lists) for (const [o, urls] of entries(j)) { const u = o.openai_base_url || (o.api && o.api.openai_compatible && o.api.base_url) || (o.openai_compatible && o.base_url) || ''; if (!/^https:/.test(u) || HOME.test(u)) continue; const base = baseOf(u), hst = hostOf(base); if (!good.includes(hst)) continue; const models = ids(o).filter(m => !BAD.test(m)), c = by.get(hst); if (c) { if (models.length > c.models.length) c.models = models; continue; } const site = text(o, ['website', 'url', 'homepage'], 200), help = text(o, ['key_url', 'key_help_url', 'signup_url', 'website', 'url'], 200); by.set(hst, { h: hst, n: text(o, ['name', 'title', 'id'], 40), base, models, limits: text(o, ['rate_limit', 'limits', 'daily_limit', 'free_tier'], 150), data: text(o, ['data_use', 'privacy', 'data_policy'], 170), help: /^https:/.test(help) ? help : site, site: hostOf(site || base).replace(/^www\./, '') }); }
  return [...by.values()].filter(c => c.models.length).sort((a, b) => good.indexOf(a.h) - good.indexOf(b.h));
};

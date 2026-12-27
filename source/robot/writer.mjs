/* Free AI models write the settings of a service with the prompt in prompt.txt. The checker decides, never the AI. */
import fs from 'fs'; import { env, get, request, HOSTS } from './engine.mjs'; import { check, settle, tidy, grab, fill } from './check.mjs'; import { pick } from './pages.mjs';
const PROMPT = fs.readFileSync(new URL('./prompt.txt', import.meta.url), 'utf8');
export const LIMITS = ['per_minute', 'per_hour', 'per_day', 'at_once', 'input_characters', 'input_tokens', 'output_tokens'];

/* the models that wrote best in my test of 27 December 2026 (65 real help pages). Behind them: strong free models of other services, if the main service is gone */
const BEST = ['gem26', 'solar', 'beam', 'glyph', 'super', 'light', 'flint'];
const OTHERS = [
  { n: 'Nemotron 3.5 Super at BlockRun', u: 'https://blockrun.ai/api/v1/chat/completions', m: 'nvidia/nemotron-3-super-120b' },
  { n: 'free-ai at APIsFreeLLM', u: 'https://api.apisfreellm.com/v1/chat/completions', m: 'free-ai' }
];
const viaApp = m => ({ n: m.n, host: m.h, room: (HOSTS[m.h] || {}).max || 60000, ask: async t => (await request(m, [{ role: 'user', content: t }], { max: 9000, temp: 0.1, think: false, signal: AbortSignal.timeout(170000) })).text });
const plainAsk = o => ({ n: o.n, host: o.u, room: 60000, ask: async t => { const r = await get(o.u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: o.m, messages: [{ role: 'user', content: t }], temperature: 0.1, max_tokens: 9000 }) }, 170000); if (r.status !== 200) throw new Error('HTTP ' + r.status); return (await r.json()).choices[0].message.content || ''; } });
/* only models that passed today's test may write. When all known writers are gone, any other strong model takes over */
export const writers = (models, today) => {
  const ok = m => m && ['ok'].includes((today[m.id] || {}).s) && !(HOSTS[m.h] || {}).chars && ((HOSTS[m.h] || {}).max || 1e6) >= 20000, main = BEST.map(id => models.find(m => m.id === id)).filter(ok);
  const rest = models.filter(m => ok(m) && !main.includes(m)).sort((a, b) => (b.q || 0) / (b.qn || 20) - (a.q || 0) / (a.qn || 20) || (a.s || 99) - (b.s || 99));
  return [...main.map(viaApp), ...OTHERS.map(plainAsk), ...rest.slice(0, 4).map(viaApp)];
};

const one = async (w, job, log) => {
  let last = 'none', a = null, bad = []; for (let i = 0; i < 3; i++) {
    try {
      const text = fill(PROMPT, { TODAY: job.today, SERVICE_NAME: job.name, REPORT_SOURCE: job.source, CHANGE_REPORT: job.report, OLD_ENTRY: job.old ? JSON.stringify(job.old) : 'none', LAST_ERROR: last, LIVE_MODELS: job.liveText, PAGE_ADDRESS: job.address, PAGE_TEXT: pick(job.page, Math.min(24000, Math.max(4000, w.room - 7500 - job.liveText.length))) });
      a = settle(grab(await w.ask(text)), job.old); bad = check(a, { old: job.old, page: job.page, report: job.report, address: job.address, hosts: job.hosts, live: job.live, dead: job.dead || [] });
    } catch (e) { log('  ' + w.n + ': ' + (e.code || e.name) + ' ' + String(e.message).slice(0, 90)); return null; }
    if (!bad.length) return tidy(a, job.page); last = (a ? 'Your last answer was: ' + JSON.stringify(a) + '\nThe program found: ' : 'Your last answer was not one complete JSON object. ') + bad.map((x, k) => (k + 1) + ') ' + x).join(' ');
  } log('  ' + w.n + ': stopped by the checker: ' + bad.join(' | ').slice(0, 260)); return null;
};
const core = a => a.action === 'add' || a.action === 'change' ? JSON.stringify([a.action, a.call_url, a.key]) : a.action;
/* two different models must agree. If not, the next ones decide; without two equal answers nothing is taken over */
export const write = async (job, W, log = () => {}) => {
  const got = []; for (let i = 0; i < Math.min(W.length, 6); i += i ? 1 : 2) {
    const part = await Promise.all(W.slice(i, i ? i + 1 : 2).map(async w => { env.S.cool = {}; const a = await one(w, job, log); if (a) log('  ' + w.n + ': ' + a.action); return a && { w, a }; })); got.push(...part.filter(Boolean));
    for (let x = 0; x < got.length; x++) for (let y = x + 1; y < got.length; y++) if (core(got[x].a) === core(got[y].a)) {
      const a = structuredClone(got[x].a), b = got[y].a; a.limits = a.limits || {}; for (const k of LIMITS) { const v = [a.limits[k], (b.limits || {})[k]].filter(n => n != null); a.limits[k] = v.length ? Math.min(...v) : null; }   // the smaller limit is the safe one
      a.both = {}; for (const k of LIMITS) a.both[k] = got[x].a.limits && got[x].a.limits[k] != null && got[x].a.limits[k] === (b.limits || {})[k];
      a.models = [...(a.models || []), ...(b.models || []).filter(m => !(a.models || []).some(z => z.id === m.id))]; a.refused_settings = [...new Set([...(a.refused_settings || []), ...(b.refused_settings || [])])]; a.by = [got[x].w.n, got[y].w.n]; return a;
    }
  } return null;
};

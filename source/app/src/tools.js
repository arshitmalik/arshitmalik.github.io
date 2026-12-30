/* Live facts, web search, page reading, pictures, files & running code. Nothing here needs a key. */
import { getJson, env } from './net.js';
import { b64, unb64, sleep, india } from './core.js';
import { via, fillFrame, WEB } from './door.js';

const E = encodeURIComponent, one = s => String(s || '').replace(/\s+/g, ' ').trim(), IN = india(), LOC = IN ? 'hl=en-IN&gl=IN&ceid=IN:en' : 'hl=en-US&gl=US&ceid=US:en';
/* addresses of the helpers: the online list can repair these without a new install */
export const CFG = { reader: 'https://defuddle.md/', jsub: 'svngoku-jina-search-mcp', japi: 'predict', dsub: 'fole1007-web-search-mcp', dapi: 'web_search', dpage: 'web_fetch', rss: 'https://api.rss2json.com/v1/api.json?rss_url=', pic: 'https://image.pollinations.ai/prompt/', papers: null };
const site = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const dayOf = d => { const x = new Date(String(d).includes('T') || /GMT|[+-]\d{4}/.test(d) ? d : String(d).replace(' ', 'T') + 'Z'); return isNaN(x) ? '' : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
const md2 = s => one(String(s).replace(/!\[[^\]]*\]\((?:\\.|[^)\\])*\)/g, '').replace(/\[([^\]]*)\]\((?:\\.|[^)\\])*\)/g, '$1').replace(/[*_`\\]/g, '').replace(/^#+\s*/gm, ''));

/* ---------- the page reader: 1,000 pages a month for each internet connection ---------- */
const month = () => new Date().toISOString().slice(0, 7);
export const reads = () => { const u = env.S.use.pages; return u && u.m === month() ? u.n : 0; };
const reader = async (u, ms = 14000) => { const S = env.S; if (!S.use.pages || S.use.pages.m !== month()) S.use.pages = { m: month(), n: 0 }; S.use.pages.n++; const t = await getJson(CFG.reader + u, ms, { text: 1 }); if (/^\s*\{"error"/.test(t)) throw new Error('page not readable'); return t; };
const front = t => { const m = /^---\n([\s\S]*?)\n---\n?/.exec(t), o = {}; if (m) { m[1].split('\n').forEach(l => { const k = /^(\w+):\s*(.*)$/.exec(l); if (k) o[k[1]] = k[2].replace(/^"|"$/g, '').replace(/\\"/g, '"'); }); t = t.slice(m[0].length); } return [o, t]; };

/* results page of Bing, as Markdown */
export const parseBing = t => {
  const o = []; for (const p of front(t)[1].split(/\n(?=\d+\. \[)/)) {
    const m = /^\s*\d+\. \[([\s\S]*?)\]\((\S+?)\)([\s\S]*)$/.exec(p); if (!m) continue; let u = m[2]; const k = /[?&]u=a1([\w-]+)/.exec(u); if (k) try { u = new TextDecoder().decode(unb64(k[1])); } catch (e) {}
    const b = m[3].split('\n').map(x => x.trim()).filter(Boolean), i = b.findIndex(x => /^#+ /.test(x)); if (i < 0) continue; const title = md2(b[i]); let s = md2(b.slice(i + 1).filter(x => !/^\[|^!\[|^\d+\. /.test(x)).join(' ')).slice(0, 420), d = ''; const w = /^((?:\w{3} \d{1,2}, \d{4})|\d+ \w+ ago)\s*[·-]\s*/.exec(s); if (w) { d = w[1]; s = s.slice(w[0].length); } s = s.replace(/^[·\s]+/, '');
    if (title && /^https?:/.test(u)) o.push({ t: title, u, s, d, h: site(u) });
  } return o;
};
/* results page of Brave Search, as Markdown: links with the title inside, then "date - text"; below a line come short questions & answers */
export const parseBrave = t => {
  const b = front(t)[1].replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, ''), o = [], cut = b.search(/\n---\s*\n/), main = cut < 0 ? b : b.slice(0, cut), re = /\[(?:!\[[^\]]*\]\([^)]*\))?\s*\n+([^\n]+)\n+(?:([^\n]+)\n+([^\n]+)\n+)?\]\((\S+?)\)\s*([\s\S]*?)(?=\n\s*\[|\n---|\n#+ |$)/g; let m;
  while ((m = re.exec(main))) {
    const old = !!m[3], title = md2(old ? m[3] : m[1]), path = old ? md2(m[2]) : ''; let u = m[4][0] === '/' ? 'https://search.brave.com' + m[4] : m[4], s = md2(m[5].trim().split(/\n\n/)[0]).slice(0, 420), d = ''; const w = /^(\w+ \d{1,2}, \d{4}|\d+ \w+ ago)\s*(?:-\s*|$)/.exec(s); if (w) { d = w[1]; s = s.slice(w[0].length); } const ago = /\n\s*(\d+ \w+ ago)\s*$/.exec(m[5].trim()); if (ago && !d) d = ago[1];
    const last = title.split(/\s[|\u2013\u2014-]\s/).pop(), h = /brave\.com/.test(u) ? (/^(?:https?:\/\/)?(?:www\.)?([\w.-]+\.\w+)/.exec(path) || [])[1] || (last && last !== title && last.length < 40 ? last : 'Brave Search') : site(u); if (title && !/\/(images|videos|news)\?/.test(u)) o.push({ t: title, u, s, d, h });
  }
  const qa = cut < 0 ? '' : md2(b.slice(cut).replace(/\[\s*\n+[^\]]*\]\([^)]*\)/g, ' ').replace(/^\s*---\s*/, '')); const best = qa || (o.length ? '' : md2(main)); return Object.assign(o, { top: /reddit|discord|subreddit/i.test(best.slice(0, 1100)) ? '' : best.slice(0, 1100) });
};
/* headlines: every "## headline" with the link whose address fits it best, & the first line of text below */
export const parseHeads = t => {
  const b = front(t)[1], P = b.split(/\n(?=## )/), o = [], links = s => [...s.matchAll(/\]\((https?:[^\s)]+)(?:\s+"[^"]*")?\)/g)].map(m => m[1]).filter(u => !/\.(jpe?g|png|webp|gif|svg)(\?|$)/i.test(u));
  P.slice(1).forEach((p, i) => { const m = /^## (?:\[([\s\S]*?)\]\((\S+?)(?:\s+"[^"]*")?\)|([^\n]+))\s*([\s\S]*)$/.exec(p); if (!m) return; const title = md2(m[1] || m[3]); if (title.length < 24) return; const w = title.toLowerCase().match(/[a-z0-9]{4,}/g) || [], fits = u => w.filter(x => u.toLowerCase().includes(x)).length; const u = m[2] || links(p).concat(links(P[i]).slice(-2)).sort((x, y) => fits(y) - fits(x))[0] || ''; if (!u || (!m[2] && fits(u) < 2)) return;
    const L = m[4].split(/\n+/).map(x => x.trim()).filter(Boolean), dt = /(?:Updated|Published) on (\w+ \d{1,2}, \d{4})/.exec(m[4]), s = md2(L.find(x => !/^[[!]|^(Updated|Published) on|on MSN$/.test(x)) || ''); o.push({ t: title, u: u.replace(/[?&]ocid=\w+/, ''), s: s === title ? '' : s.slice(0, 320), d: dt ? dt[1] : '', h: site(u) }); });
  return o;
};
const DEAD = /^(access denied|attention required|just a moment|are you a human|page not found|error|40[34]|robot check|captcha)/i, uniq = a => { const s = new Set(); return a.filter(x => { if (DEAD.test(x.t)) return false; const k = (x.h + x.t).toLowerCase().replace(/\W/g, '').slice(0, 60); return s.has(k) ? false : s.add(k); }); };
const within = (ps, ms) => Promise.all(ps.map(p => globalThis.PAI_SYNC ? Promise.resolve(p).catch(() => []) : Promise.race([Promise.resolve(p).catch(() => []), sleep(ms).then(() => [])])));

/* the lines of a long text that have to do with the question (numbers count extra) */
export const excerpt = (t, q, n = 1700) => {
  const w = [...new Set((keys(q).toLowerCase().match(/[a-z]{3,}|\d+|[\u0900-\u097f]{2,}/g) || []))].filter(x => !/^20\d\d$/.test(x)), L = String(t).split(/\n+|(?<=[.!?])\s+(?=[A-Z\u20b9\d])/).map(x => md2(x)).filter(x => x.length > 12 && !/cookie|subscribe|sign in|log ?in|newsletter|advertisement/i.test(x.slice(0, 160)));
  const P = L.map((x, i) => { const l = x.toLowerCase(); return { i, x: x.slice(0, 420), s: w.filter(k => l.includes(k)).length + (/\d/.test(x) ? 0.6 : 0) + (/\u20b9|rs\.?\s?\d|\$|%|\bpm\b|\bam\b|:\d\d/i.test(x) ? 0.5 : 0) - i / 400 }; }).filter(x => x.s > 1).sort((x, y) => y.s - x.s), out = []; let c = 0; for (const x of P) { if (c + x.x.length > n) continue; if (out.some(y => y.x === x.x)) continue; out.push(x); c += x.x.length + 1; } return out.sort((x, y) => x.i - y.i).map(x => x.x).join('\n');
};
/* small public search tools on Hugging Face (they speak "Gradio"). They help out when Bing is weak */
const space = async (key, sub, api, data, ms) => { const base = env.test ? env.test + '/' + key : 'https://' + sub + '.hf.space', c = new AbortController(), k = setTimeout(() => c.abort(), ms), o = { signal: c.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }; try { const r = await via(base + '/gradio_api/call/' + api, Object.assign({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }, o)); if (!r.ok) throw new Error('HTTP ' + r.status); const id = (await r.json()).event_id, t = await (await via(base + '/gradio_api/call/' + api + '/' + id, o)).text(), m = /event: complete\s*\ndata: (.*)/.exec(t); if (!m) throw new Error('no result'); return JSON.parse(m[1])[0]; } finally { clearTimeout(k); } };
const jina = async q => ((await space('jsearch', CFG.jsub, CFG.japi, [q, 7], 10000)) || []).filter(x => x.link).map(x => ({ t: one(x.title), u: x.link, s: String(x.snippet || '').length > 500 ? one(excerpt(String(x.snippet).slice(0, 60000), q, 420)) : md2(x.snippet || '').slice(0, 420), d: '', h: site(x.link) }));
export const parseDuck = t => [...String(t).matchAll(/^\d+\. (.+)\n\s+URL: (\S+)(?:\n\s+Summary: (.+))?/gm)].map(m => { let s = one(m[3]), d = ''; const w = /^(\w{3} \d{1,2}, \d{4}|\d+ \w+ ago)\s*[\u00b7-]\s*/.exec(s); if (w) { d = w[1]; s = s.slice(w[0].length); } return { t: one(m[1]), u: m[2], s: s.slice(0, 420), d, h: site(m[2]) }; });
const duckText = async q => parseDuck(await space('dsearch', CFG.dsub, CFG.dapi, [q, 8], 9000));

/* ---------- news ---------- */
const google = async rss => { const j = await getJson(CFG.rss + E(rss), 7000); return (j.items || []).slice(0, 10).map(x => { const i = x.title.lastIndexOf(' - '); return { t: one(i > 0 ? x.title.slice(0, i) : x.title), u: x.link, s: '', d: dayOf(x.pubDate), h: i > 0 ? x.title.slice(i + 3) : 'Google News' }; }); };
const wikiNews = async () => { const d = new Date(), z = n => String(n).padStart(2, '0'), j = await getJson('https://en.wikipedia.org/api/rest_v1/feed/featured/' + d.getUTCFullYear() + '/' + z(d.getUTCMonth() + 1) + '/' + z(d.getUTCDate()), 7000); return (j.news || []).map(x => ({ t: md2(String(x.story || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '')).replace(/&\w+;/g, ' '), u: ((((x.links || [])[0] || {}).content_urls || {}).desktop || {}).page || 'https://en.wikipedia.org/wiki/Portal:Current_events', s: '', d: '', h: 'Wikipedia, in the news' })).filter(x => x.t.length > 20); };
const papers = () => CFG.papers || (IN ? ['https://indianexpress.com/latest-news/', 'https://www.hindustantimes.com/latest-news'] : ['https://apnews.com/world-news']);
export const news = async q => {
  const bare = !q.replace(/\b(top|latest|breaking|today|todays|current|recent|main|major|big|news|headlines?|stories|india|indian|world|national|this|week|now|of|the|in|from|about|on|what|whats|s|is|are|there|any|show|give|me|some|happening|happened|aaj|kya|taaza|khabar|\d{1,2}|20\d\d)\b/gi, '').replace(/[^\w\u0900-\u097f]/g, ''), world = /world|international|global/i.test(q);
  if (bare) { const [g, h, h2, w] = await within([google(world ? 'https://news.google.com/rss/headlines/section/topic/WORLD?' + LOC : 'https://news.google.com/rss?' + LOC), reader(papers()[0], 8000).then(parseHeads), papers()[1] ? reader(papers()[1], 8000).then(parseHeads) : [], wikiNews()], 8000); return uniq(world ? w.concat(g, h) : g.slice(0, 8).concat(h.slice(0, 8), h2.slice(0, 5), w.slice(0, 4))).slice(0, 16); }
  const topic = one(q.replace(/\b(news|latest|headlines?|today|todays|current|khabar|taaza|about|the|on|of|for|any|what|whats|is|are)\b/gi, ' ')) || q;
  const [b, g] = await within([reader('https://www.bing.com/news/search?q=' + E(topic).replace(/%20/g, '+') + (IN ? '&setlang=en&cc=IN' : '&setlang=en'), 8000).then(parseHeads), google('https://news.google.com/rss/search?q=' + E(topic + ' when:14d') + '&' + LOC)], 8000); return uniq(b.slice(0, 8).concat(g.slice(0, 8)));
};
/* Wikipedia: find pages, then their first lines */
const wiki = async q => {
  const j = await getJson('https://en.wikipedia.org/w/rest.php/v1/search/page?q=' + E(keys(q)) + '&limit=3', 5000), P = (j.pages || []).slice(0, 3);
  return (await within(P.map(async (x, i) => { const u = 'https://en.wikipedia.org/wiki/' + E(x.key).replace(/%2C/g, ','), s = i < 2 ? await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + E(x.key), 4000).then(y => y.extract).catch(() => '') : ''; return [{ t: x.title, u, s: (s || md2(String(x.excerpt || '').replace(/<[^>]+>/g, '')).replace(/&\w+;/g, ' ')).slice(0, 600), d: '', h: 'wikipedia.org' }]; }), 4500)).flat();
};
const duck = async q => { const j = JSON.parse(await getJson('https://api.duckduckgo.com/?q=' + E(q) + '&format=json&no_html=1&skip_disambig=1', 5000, { text: 1 })), a = typeof j.Answer === 'string' && j.Answer || j.AbstractText || ''; return a ? [{ t: j.Heading || q, u: j.AbstractURL || 'https://duckduckgo.com/?q=' + E(q), s: a.slice(0, 700), d: '', h: j.AbstractSource || 'DuckDuckGo' }] : []; };

/* ---------- web search ---------- */
const STOP = /^(who|what|when|where|why|how|which|is|are|was|were|did|does|do|the|a|an|of|in|on|at|to|for|and|or|me|my|i|you|please|tell|about|can|will|would|should|could|it|this|that|there|has|have|had|be|been|much|many|now|kya|hai|hain|ka|ki|ke|ko|kab|kaun|kahan|kitna|kitne|batao)$/i;
export const keys = q => { const w = one(q.replace(/[?!"\u201c\u201d]/g, ' ')).split(' '), k = w.filter(x => !STOP.test(x)); let s = (k.length > 1 ? k : w).join(' '); if (/^\s*who (won|wins)\b/i.test(q)) s = s.replace(/^won\s+/i, '') + ' winner'; return s; };
/* which results have to do with the question at all? Bing sometimes answers with general home pages */
export const fit = (r, q) => { const w = (keys(q).toLowerCase().match(/[a-z0-9]{2,}|[\u0900-\u097f]{2,}/g) || []).filter(x => !/^(20\d\d|latest|today|news|new|price|live|current|india|indian)$/.test(x)), all = w.length ? w : q.toLowerCase().match(/[a-z0-9\u0900-\u097f]{3,}/g) || [], need = Math.min(2, Math.ceil(all.length * 0.6)); return r.filter(x => { const t = (x.t + ' ' + x.s + ' ' + x.u).toLowerCase(); return all.filter(y => t.includes(y)).length >= need; }); };
/* titles of error pages that a search tool took for the real page */
const BROKEN = /^\s*(the request could not be satisfied|access denied|just a moment|attention required|(error )?(403|404|429|5\d\d)\b|page not found|forbidden|are you a robot|verify you are human|security check)/i;
export const search = async (q, o = {}) => {
  const say = o.say || (() => {}), isNews = /\b(news|headlines?|khabar|samachar|breaking)\b/i.test(q), fresh = /\b(today|now|latest|current|live|yesterday|this week|won|winner|launch|release|20\d\d|price|score|result)\b/i.test(q); let top = '';
  const bing = () => reader('https://www.bing.com/search?q=' + E(keys(q)).replace(/%20/g, '+') + (IN ? '&setlang=en&cc=IN' : '&setlang=en'), 8000).then(parseBing), brave = () => reader('https://search.brave.com/search?q=' + E(q).replace(/%20/g, '+'), 8000).then(parseBrave);
  const [w0, n, k, d] = await within([isNews ? [] : bing(), isNews ? news(q) : [], isNews ? [] : wiki(q), isNews ? [] : duck(q)], isNews ? 9000 : 8500); let w = fit(w0, q);
  if (isNews ? n.length < 3 : w.length < 3) {
    /* second round: three other ways at the same time, & the first good one ends it */
    const got = []; await new Promise(ok => { let left = 3; const t = setTimeout(ok, 10500), one1 = p => p.then(r => { if (r.top) top = r.top; const g = fit(r, q); got.push(g.length >= 3 ? g : r.length ? g.concat(r.filter(x => !g.includes(x)).slice(0, 4)) : []); if (g.length >= 4) { clearTimeout(t); setTimeout(ok, 350); } }, () => {}).finally(() => { if (!--left) { clearTimeout(t); ok(); } }); one1(jina(q)); one1(brave()); one1(sleep(2500).then(() => got.some(g => g.length >= 4) ? [] : duckText(q))); });
    got.sort((x, y) => y.length - x.length); w = w.concat(...got); if (!isNews && fresh && w.length < 4) n.push(...await news(q).catch(() => [])); if (!w.length && !n.length) w = w0;
  }
  const items = uniq(isNews ? n.concat(w.slice(0, 8)) : w.slice(0, 9).concat(d, k.slice(0, fresh ? 2 : 3), n.slice(0, 5))).filter(x => !BROKEN.test(x.t)).slice(0, 14); say(items.length); return { q, items, top };
};
export const asContext = (f, from = 0) => f.items.map((x, i) => '[' + (from + i + 1) + '] ' + x.t + ' (' + x.h + (x.d ? ', ' + x.d : '') + ')' + (x.s ? ': ' + x.s : '')).join('\n') + (f.top ? '\nFrom the top of the results page: ' + f.top : '');

/* one page or one YouTube video as text */
export const page = async (u, max = 14000) => {
  u = u.trim(); if (!/^https?:/i.test(u)) u = 'https://' + u; const clean = t => t.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\n{3,}/g, '\n\n').trim(), out = (f, x) => ({ t: f.title || site(u), u, h: f.site || site(u), d: (f.published || '').slice(0, 10), x: x.length > max ? x.slice(0, max) + '\n[\u2026]' : x, len: x.length });
  try { const [f, t] = front(await reader(u, 18000)), x = clean(t); if (x.length >= 40) return out(f, x); } catch (e) {}
  /* the second reader, for days when the first one has reached its limit */
  const x = one(await space('dsearch', CFG.dsub, CFG.dpage, [u, Math.min(max, 20000)], 15000)); if (x.length < 200 || /^(Fetch failed|Unsupported|Blocked|Rate limit|\(page has no)/.test(x)) throw new Error('page not readable'); return out({}, x);
};

/* ---------- weather, money, coins ---------- */
const WX = { 0: 'clear', 1: 'mostly clear', 2: 'partly cloudy', 3: 'cloudy', 45: 'fog', 48: 'fog', 51: 'light drizzle', 53: 'drizzle', 55: 'heavy drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 71: 'light snow', 73: 'snow', 75: 'heavy snow', 80: 'light showers', 81: 'showers', 82: 'violent showers', 95: 'thunderstorm', 96: 'thunderstorm with hail', 99: 'thunderstorm with hail' };
export const facts = async all => {
  const out = [], src = [];
  const air = /air quality|\baqi\b|pollution|pradushan/i.test(all);
  if (air || /weather|temperature|forecast|mausam|barish|baarish|humid|\brain(ing|y)?\b|umbrella/i.test(all)) {
    const place = all.split('\n')[0].replace(/\b(what|whats|how|is|are|s|the|weather|temperature|forecast|today|tomorrow|tonight|now|current|currently|rain|raining|rainy|will|it|be|in|for|this|week|weekend|humidity|mausam|barish|baarish|hogi|hoga|aqi|air|quality|pollution|level|of|at|next|days?|ka|ki|ke|mein|me|kaisa|kaisi|kya|rahega|rahegi|hai|aaj|kal|parso|batao|bata|do|like|right|going|to|carry|should|i|an|umbrella|please|there|live|index|\d+)\b/gi, ' ').replace(/[^\w\s\u0900-\u097f,-]/g, ' ').replace(/\s+/g, ' ').trim(); let near = '';
    const aqi = async (la, lo, name) => { const q = await getJson('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + la + '&longitude=' + lo + '&current=us_aqi,pm2_5,pm10&timezone=auto', 6000), c = q.current, v = c.us_aqi; out.push('AIR QUALITY in ' + name + ' now (US scale, calculated by a model, so official stations can differ): AQI ' + v + ' = ' + (v <= 50 ? 'good' : v <= 100 ? 'moderate' : v <= 150 ? 'unhealthy for sensitive people' : v <= 200 ? 'unhealthy' : v <= 300 ? 'very unhealthy' : 'hazardous') + ', PM2.5 ' + c.pm2_5 + ' \u00b5g/m\u00b3, PM10 ' + c.pm10 + ' \u00b5g/m\u00b3'); src.push({ t: 'Air quality in ' + name, u: 'https://open-meteo.com/en/docs/air-quality-api', h: 'open-meteo.com', s: '', d: '' }); };
    try { const g = place && ((await getJson('https://geocoding-api.open-meteo.com/v1/search?name=' + E(place) + '&count=1', 6000)).results || [])[0]; if (g) {
      if (air) await aqi(g.latitude, g.longitude, g.name).catch(() => {}); if (!air) {
      const w = await getJson('https://api.open-meteo.com/v1/forecast?latitude=' + g.latitude + '&longitude=' + g.longitude + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=6', 6000), c = w.current, d = w.daily;
      out.push('WEATHER in ' + g.name + ', ' + (g.admin1 || g.country) + '. Now: ' + c.temperature_2m + ' °C (feels like ' + c.apparent_temperature + ' °C), ' + (WX[c.weather_code] || '') + ', humidity ' + c.relative_humidity_2m + '%, wind ' + c.wind_speed_10m + ' km/h.\n' + d.time.map((t, i) => t + ': ' + d.temperature_2m_min[i] + ' to ' + d.temperature_2m_max[i] + ' °C, ' + (WX[d.weather_code[i]] || '') + ', rain chance ' + d.precipitation_probability_max[i] + '%').join('\n')); src.push({ t: 'Weather in ' + g.name, u: 'https://open-meteo.com/', h: 'open-meteo.com', s: '', d: '' }); } } } catch (e) {}
    /* without a city, wttr.in uses the rough place of the internet connection */
    if (!out.length && !air) try { const w = await getJson('https://wttr.in/' + E(place) + '?format=j1', 7000), c = w.current_condition[0], a = ((w.nearest_area || [])[0] || {}); near = place || ((a.areaName || [])[0] || {}).value || 'your area'; out.push('WEATHER in ' + near + (place ? '' : ' (guessed from the internet connection, so say which place it is)') + '. Now: ' + c.temp_C + ' °C (feels like ' + c.FeelsLikeC + ' °C), ' + c.weatherDesc[0].value.trim() + ', humidity ' + c.humidity + '%, wind ' + c.windspeedKmph + ' km/h.\n' + (w.weather || []).map(d => d.date + ': ' + d.mintempC + ' to ' + d.maxtempC + ' °C, rain chance ' + Math.max(0, ...(d.hourly || []).map(h => +h.chanceofrain || 0)) + '%').join('\n')); src.push({ t: 'Weather in ' + near, u: 'https://wttr.in/' + E(place), h: 'wttr.in', s: '', d: '' }); } catch (e) {}
  }
  if (/\b(usd|inr|eur|gbp|aed|jpy|dollars?|rupees?|rupaye|euros?|pounds?|dirhams?|yen|currency|exchange rate|forex)\b/i.test(all) && /\b(rate|exchange|convert|in inr|to inr|in usd|to usd|in rupees|rupaye|kitne|how much is|value|today|price|worth|to|in|kitna|=)\b/i.test(all)) try { const j = await getJson('https://open.er-api.com/v6/latest/USD', 7000), R = j.rates; out.push('EXCHANGE RATES (' + j.time_last_update_utc.slice(5, 16) + '): ' + ['USD', 'EUR', 'GBP', 'AED', 'JPY', 'AUD', 'CAD', 'SGD', 'CNY', 'SAR'].filter(x => R[x]).map(x => '1 ' + x + ' = ' + (R.INR / R[x]).toFixed(x === 'JPY' ? 4 : 2) + ' INR').join(', ')); src.push({ t: 'Exchange rates', u: 'https://www.exchangerate-api.com/', h: 'exchangerate-api.com', s: '', d: '' }); } catch (e) {}
  if (/\b(bitcoin|btc|ethereum|eth|crypto|solana|dogecoin)\b/i.test(all)) try { const j = await getJson('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,dogecoin&vs_currencies=inr,usd&include_24hr_change=true', 7000); out.push('CRYPTO PRICES NOW: ' + Object.keys(j).map(k => k + ' ' + j[k].inr + ' INR, ' + j[k].usd + ' USD, 24 h change ' + (+j[k].inr_24h_change).toFixed(1) + '%').join('; ')); src.push({ t: 'Crypto prices', u: 'https://www.coingecko.com/', h: 'coingecko.com', s: '', d: '' }); } catch (e) {}
  return { text: out.join('\n\n'), src };
};

/* ---------- pictures ---------- */
export const SHAPES = { square: [768, 768], portrait: [576, 768], tall: [432, 768], landscape: [768, 576], wide: [768, 432] };
export const picUrl = (prompt, shape, seed) => { const [w, h] = SHAPES[shape] || SHAPES.square; return CFG.pic + E(prompt.replace(/\s+/g, ' ').slice(0, 900)) + '?width=' + w + '&height=' + h + '&seed=' + seed + '&nologo=true'; };
export const loadPic = async (u, sig, say = () => {}, tries = 6) => {
  let bad = 0; for (let i = 0; i < tries; i++) {
    let r; try { r = await via(env.test ? env.test + '/pic?u=' + E(u) : u, { signal: sig, referrerPolicy: 'no-referrer' }); } catch (e) { if (sig && sig.aborted) throw e; if (i > 1) throw new Error('no connection to the picture service'); await sleep(2500, sig); continue; }
    if (r.ok && /image/.test(r.headers.get('content-type') || '')) return await r.blob();
    const t = await r.text().catch(() => ''); const m = /retry after (\d+)\s*s/i.exec(t); let w = m ? +m[1] + 1 : +(r.headers.get('retry-after') || 0) || (r.status === 402 || r.status === 429 ? 46 : 6); /* "wait 45 seconds" is normal. Any other fault may come only a few times */ if (r.status !== 402 && r.status !== 429 && ++bad > (tries > 6 ? 5 : 2)) i = tries - 1; if (w > 100 || i === tries - 1) throw new Error(r.status === 402 || r.status === 429 ? 'the free limit of the picture service is used up for now' : 'the picture service did not answer');
    /* its turn has not come yet, or it has too many orders just now */ const full = r.status !== 402 && r.status !== 429; while (w > 0) { say(w, full, i); await sleep(1000, sig); w--; } say(0);
  } throw new Error('the picture service did not answer');
};

/* ---------- photos & files ---------- */
const bitmap = async f => { try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; } };
export const shrink = async (src, max, q = 0.84) => { const b = src instanceof Blob ? await bitmap(src) : src, w = b.width || b.naturalWidth, h = b.height || b.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
export const photo = async f => ({ n: f.name || 'photo', full: await shrink(f, 1280), d: await shrink(f, 360, 0.7) });

/* zip files (Word, PowerPoint, Excel) without any library */
const unzip = async (buf, want) => {
  const v = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('not a zip file'); let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), out = {};
  for (let i = 0; i < n; i++) { const cm = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl; if (!want.test(name)) continue; const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), d = u.subarray(s, s + cs); out[name] = new TextDecoder().decode(cm ? new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : d); }
  return out;
};
const xml = s => new DOMParser().parseFromString(s, 'text/xml'), kids = (n, t) => [...n.getElementsByTagName(t)];
const byNum = (a, b) => (+(/(\d+)\./.exec(a) || [0, 0])[1]) - (+(/(\d+)\./.exec(b) || [0, 0])[1]);
const office = async (buf, ext) => {
  if (ext === 'docx') { const z = await unzip(buf, /^word\/document\.xml$/), d = xml(z['word/document.xml'] || ''); return { text: kids(d, 'w:p').map(p => kids(p, 'w:t').map(t => t.textContent).join('')).join('\n').replace(/\n{3,}/g, '\n\n') }; }
  if (ext === 'pptx') { const z = await unzip(buf, /^ppt\/slides\/slide\d+\.xml$/), k = Object.keys(z).sort(byNum); return { text: k.map((n, i) => 'SLIDE ' + (i + 1) + '\n' + kids(xml(z[n]), 'a:p').map(p => kids(p, 'a:t').map(t => t.textContent).join('')).filter(Boolean).join('\n')).join('\n\n'), pages: k.length, unit: 'slide' }; }
  const z = await unzip(buf, /^xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml$/), ss = z['xl/sharedStrings.xml'] ? kids(xml(z['xl/sharedStrings.xml']), 'si').map(s => kids(s, 't').map(t => t.textContent).join('')) : [], names = z['xl/workbook.xml'] ? kids(xml(z['xl/workbook.xml']), 'sheet').map(s => s.getAttribute('name')) : [], k = Object.keys(z).filter(n => /sheet\d+\.xml$/.test(n)).sort(byNum), col = r => [...r.replace(/\d+/g, '')].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;
  return { text: k.map((n, i) => 'SHEET ' + (names[i] || i + 1) + '\n' + kids(xml(z[n]), 'row').slice(0, 1500).map(r => { const a = []; kids(r, 'c').forEach(c => { const v = kids(c, 'v')[0], t = c.getAttribute('t'); a[col(c.getAttribute('r') || 'A1')] = t === 's' && v ? ss[+v.textContent] : t === 'inlineStr' ? kids(c, 't').map(x => x.textContent).join('') : v ? v.textContent : ''; }); return Array.from(a, x => x == null ? '' : /[",\n]/.test(x) ? '"' + String(x).replace(/"/g, '""') + '"' : x).join(','); }).join('\n')).join('\n\n'), pages: k.length, unit: 'sheet' };
};
export const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.624/legacy/build/'; let pdfLib = null;
/* the hosted app brings its own PDF reader */
const PDFOWN = WEB ? new URL('lib/pdf-5.4.624', location.href).href : '';
const pdf = async (buf, say) => {
  if (!pdfLib) { say('Loading the PDF reader'); pdfLib = await import(/* @vite-ignore */ PDFOWN ? PDFOWN + '.min.mjs' : PDFJS + 'pdf.min.mjs'); pdfLib.GlobalWorkerOptions.workerSrc = PDFOWN ? PDFOWN + '.worker.min.mjs' : PDFJS + 'pdf.worker.min.mjs'; }
  const d = await pdfLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, cMapUrl: PDFJS.replace('legacy/build/', 'cmaps/'), cMapPacked: true, standardFontDataUrl: PDFJS.replace('legacy/build/', 'standard_fonts/') }).promise, out = []; let chars = 0; const n = d.numPages;
  for (let i = 1; i <= Math.min(n, 300); i++) { say('Reading page ' + i + ' of ' + n); const p = await d.getPage(i), c = await p.getTextContent(); let y = null, s = ''; for (const it of c.items) { if (it.str == null) continue; if (y !== null && Math.abs(it.transform[5] - y) > 3) s += '\n'; else if (s && !/\s$/.test(s) && it.str && !/^\s/.test(it.str) && it.hasEOL === false && it.width > 0 && s.length) s += ''; s += it.str + (it.hasEOL ? '\n' : ''); y = it.transform[5]; } s = s.replace(/\n{2,}/g, '\n').trim(); chars += s.length; out.push('PAGE ' + i + '\n' + s); if (chars > 4e5) break; }
  const pics = []; if (chars < n * 40) for (let i = 1; i <= Math.min(n, 4); i++) { say('Taking a picture of page ' + i); const p = await d.getPage(i), v = p.getViewport({ scale: 1 }), k = 1280 / Math.max(v.width, v.height), w = p.getViewport({ scale: k }), c = document.createElement('canvas'); c.width = w.width; c.height = w.height; await p.render({ canvasContext: c.getContext('2d'), viewport: w, canvas: c }).promise; pics.push({ n: 'page ' + i, full: c.toDataURL('image/jpeg', 0.8), d: await shrink(c, 360, 0.7) }); }
  return { text: chars < n * 40 ? '' : out.join('\n\n'), pages: n, unit: 'page', pics };
};
export const file = async (f, say = () => {}) => {
  const ext = (/\.([a-z0-9]+)$/i.exec(f.name || '') || ['', ''])[1].toLowerCase(), t = f.type || '';
  if (/^image\//.test(t) || /^(jpe?g|png|heic|heif|webp|gif|bmp|avif)$/.test(ext)) return { pics: [await photo(f)] };
  if (t === 'application/pdf' || ext === 'pdf') return Object.assign({ n: f.name }, await pdf(await f.arrayBuffer(), say)); if (/^(docx|pptx|xlsx)$/.test(ext)) return Object.assign({ n: f.name }, await office(await f.arrayBuffer(), ext));
  if (/^(audio|video)\//.test(t) || /^(mp3|m4a|wav|mp4|mov|avi|zip|rar|7z|doc|xls|ppt|exe|dmg|apk|ipa|pages|numbers|key)$/.test(ext)) throw new Error('Pocket AI cannot read .' + (ext || 'this') + ' files. Try a PDF, a photo, a Word, Excel or PowerPoint file (.docx, .xlsx, .pptx) or plain text');
  const s = await f.text(); if (/\u0000/.test(s.slice(0, 2000))) throw new Error('This file is not readable text'); return { n: f.name, text: s.slice(0, 4e5) };
};

/* ---------- running code ---------- */
export const runJs = (code, ms = 12000) => new Promise(ok => {
  const f = document.createElement('iframe'), id = Math.random().toString(36).slice(2); f.setAttribute('sandbox', 'allow-scripts'); f.style.display = 'none'; const out = []; let t; const end = why => { removeEventListener('message', on); clearTimeout(t); f.remove(); ok({ text: out.join('\n'), err: why }); };
  const on = e => { const d = e.data; if (e.source !== f.contentWindow || !d || d.id !== id) return; if (d.k === 'log') out.length < 500 && out.push(d.x); else if (d.k === 'end') end(d.x || ''); }; addEventListener('message', on);
  const boot = `const P=(k,x)=>parent.postMessage({id:${JSON.stringify(id)},k,x},'*'),S=v=>{if(typeof v==='string')return v;if(v instanceof Error)return v.stack&&!String(v.stack).includes(v.message)?v.name+': '+v.message:String(v);try{return typeof v==='object'&&v!==null?(Array.isArray(v)||v.constructor===Object?JSON.stringify(v,(k,x)=>typeof x==='bigint'?x+'n':typeof x==='function'?'[function]':x,1).replace(/\\n\\s*/g,' '):v instanceof Map?'Map '+JSON.stringify([...v]):v instanceof Set?'Set '+JSON.stringify([...v]):String(v)):String(v)}catch(e){return String(v)}};for(const k of['log','info','warn','error','debug','table'])console[k]=(...a)=>P('log',a.map(S).join(' '));onerror=(m,u,l)=>{P('end',m);return true};onunhandledrejection=e=>P('end',S(e.reason));window.prompt=(q,d)=>{P('log',(q||'')+' '+(d||''));return d||''};window.alert=x=>P('log',S(x));window.confirm=()=>true;`;
  fillFrame(f, '<!doctype html><meta charset=utf-8><script>' + boot.replace(/<\/script/gi, '<\\/script') + '</scr' + 'ipt><script type=module>try{const AF=Object.getPrototypeOf(async function(){}).constructor;await new AF(' + JSON.stringify(code).replace(/</g, '\\u003c') + ')();await new Promise(r=>setTimeout(r,60));P("end","")}catch(e){P("end",S(e))}</scr' + 'ipt>');
  t = setTimeout(() => end('Stopped after ' + ms / 1000 + ' seconds'), ms); document.body.append(f);
});
export const PYV = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/'; let py = null;
const PYW = `let P=null;const say=x=>postMessage({k:'say',x});
onmessage=async e=>{const{id,code,input,kind}=e.data;try{
if(!P){say('Loading Python (about 6 MB, only the first time)');importScripts(${JSON.stringify(PYV)}+'pyodide.js');P=await loadPyodide({indexURL:${JSON.stringify(PYV)}});}
let out='';const w=s=>{out+=s+'\\n';if(out.length<60000)postMessage({k:'out',id,x:out})};P.setStdout({batched:w});P.setStderr({batched:w});
const L=(input||'').split('\\n');P.setStdin({stdin:()=>{const v=L.length?L.shift():'';return v+'\\n'}});
if(kind==='sql'){say('Loading the database');await P.loadPackage('sqlite3',{messageCallback:()=>{}});P.globals.set('_sql',code);await P.runPythonAsync(SQL);}
else{const im=code.match(/^\\s*(?:import|from)\\s+[\\w., ]+/gm);if(im)say('Loading what the program needs');await P.loadPackagesFromImports(code,{messageCallback:()=>{}});say('Running');
if(/matplotlib|seaborn|pandas/.test(code)){await P.runPythonAsync("import os,warnings\\nos.environ['MPLBACKEND']='AGG'\\nwarnings.filterwarnings('ignore',message='.*non-interactive.*')");}
P.runPython("import builtins\\ndef _inp(p=''):\\n    import sys\\n    v=sys.stdin.readline().rstrip('\\\\n')\\n    print(str(p)+v)\\n    return v\\nbuiltins.input=_inp");
const g=P.globals.get('dict')();g.set('__name__','__main__');const v=await P.runPythonAsync(code,{globals:g});if(v!==undefined&&v!==null){const r=v.toString?String(v):'';if(r&&r!=='None')w(r);v&&v.destroy&&v.destroy();}
const im2=P.runPython("import sys\\n_o=[]\\nif 'matplotlib.pyplot' in sys.modules:\\n    import matplotlib.pyplot as _p,io,base64\\n    for _n in _p.get_fignums():\\n        _b=io.BytesIO(); _p.figure(_n).savefig(_b,format='png',dpi=130,bbox_inches='tight'); _o.append(base64.b64encode(_b.getvalue()).decode())\\n    _p.close('all')\\n_o").toJs();for(const x of im2)postMessage({k:'img',id,x});g.destroy();}
postMessage({k:'end',id,x:''});}catch(x){let m=String(x.message||x);const i=m.lastIndexOf('File "<exec>"');if(i>0)m='Error in your program:\\n'+m.slice(i).replace(/File "<exec>", /g,'');postMessage({k:'end',id,x:m.trim()})}};
const SQL=\`
import sqlite3,re
def _t(cur):
    if not cur.description: return
    h=[d[0] for d in cur.description]; R=[['NULL' if v is None else str(v) for v in r] for r in cur.fetchmany(500)]
    if not R: print('Empty set\\\\n'); return
    w=[max(len(x) for x in [h[i]]+[r[i] for r in R]) for i in range(len(h))]; L='+'+'+'.join('-'*(x+2) for x in w)+'+'
    print(L); print('|'+'|'.join(' '+h[i].ljust(w[i])+' ' for i in range(len(h)))+'|'); print(L)
    for r in R: print('|'+'|'.join(' '+r[i].ljust(w[i])+' ' for i in range(len(h)))+'|')
    print(L); print(str(len(R))+(' row' if len(R)==1 else ' rows')+' in set\\\\n')
_c=sqlite3.connect(':memory:')
for _n,_f in {'CONCAT':lambda *a:''.join('' if x is None else str(x) for x in a),'UCASE':lambda s:s and str(s).upper(),'LCASE':lambda s:s and str(s).lower(),'LEFT':lambda s,n:str(s)[:n],'RIGHT':lambda s,n:str(s)[-n:],'MID':lambda s,a,n=None:str(s)[a-1:] if n is None else str(s)[a-1:a-1+n],'YEAR':lambda d:d and int(str(d)[:4]),'MONTH':lambda d:d and int(str(d)[5:7]),'DAY':lambda d:d and int(str(d)[8:10]),'DAYOFMONTH':lambda d:d and int(str(d)[8:10]),'POWER':lambda a,b:a**b,'POW':lambda a,b:a**b,'MOD':lambda a,b:a%b,'NOW':lambda:__import__('datetime').datetime.now().strftime('%Y-%m-%d %H:%M:%S'),'CURDATE':lambda:__import__('datetime').date.today().isoformat(),'MONTHNAME':lambda d:__import__('calendar').month_name[int(str(d)[5:7])],'DAYNAME':lambda d:__import__('datetime').date.fromisoformat(str(d)[:10]).strftime('%A')}.items():
    try: _c.create_function(_n,-1,_f)
    except Exception: pass
_s=re.sub(r'(?m)^\\\\s*(--|#).*$','',_sql)
for _q in [x.strip() for x in re.split(r';(?=(?:[^\\\\']*\\\\'[^\\\\']*\\\\')*[^\\\\']*$)',_s) if x.strip()]:
    _u=_q.upper()
    if re.match(r'(CREATE|USE|DROP)\\\\s+DATABASE|USE\\\\s',_u): print('Database ready\\\\n'); continue
    if _u.startswith('SHOW TABLES'): _q="SELECT name AS 'Tables' FROM sqlite_master WHERE type='table'"
    _m=re.match(r'(?i)(?:DESC|DESCRIBE)\\\\s+(\\\\w+)',_q)
    if _m: _q="SELECT name AS Field, type AS Type, CASE \\\\"notnull\\\\" WHEN 1 THEN 'NO' ELSE 'YES' END AS 'Null', CASE pk WHEN 0 THEN '' ELSE 'PRI' END AS 'Key', dflt_value AS 'Default' FROM pragma_table_info('"+_m[1]+"')"
    _q=re.sub(r'(?i)\\\\bAUTO_INCREMENT\\\\b','',_q); _q=re.sub(r'(?i)\\\\s*ENGINE\\\\s*=\\\\s*\\\\w+','',_q); _q=re.sub(r'(?i)\\\\bINT\\\\s*(\\\\(\\\\d+\\\\))?\\\\s+PRIMARY','INTEGER PRIMARY',_q)
    _k=_c.execute(_q)
    if _k.description: _t(_k)
    else: _c.commit(); print('Query OK'+(', '+str(_k.rowcount)+(' row' if _k.rowcount==1 else ' rows')+' affected' if _k.rowcount>=0 else '')+'\\\\n')
\`;`;
export const runPy = (code, kind, input, on) => new Promise(ok => {
  if (!py) py = new Worker(URL.createObjectURL(new Blob([PYW], { type: 'text/javascript' }))); const id = Math.random().toString(36), imgs = []; let text = '', t;
  const end = e => { clearTimeout(t); py && py.removeEventListener('message', m); ok({ text, imgs, err: e }); }, stop = w => { py && py.terminate(); py = null; end(w); };
  const m = e => { const d = e.data; if (d.k === 'say') { on && on(d.x); return; } if (d.id !== id) return; if (d.k === 'out') text = d.x; else if (d.k === 'img') imgs.push(d.x); else if (d.k === 'end') end(d.x); };
  py.addEventListener('message', m); py.onerror = e => { e.preventDefault && e.preventDefault(); stop('Python could not start. Check the internet connection. ' + (e.message || '')); }; t = setTimeout(() => stop('Stopped after 2 minutes'), 120000); py.postMessage({ id, code, input, kind });
});
export { b64 };

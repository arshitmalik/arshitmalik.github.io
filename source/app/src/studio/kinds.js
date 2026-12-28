/* The new kinds of models. Every engine is only data: the live list can repair a changed demo or add a new one without a new app (cfg.studio).
   gpu = seconds of the free allowance that the demo asks for (a big card counts double). x = what the demo wants, in its order; words with $ are filled in.
   Photos of people: only demos with a filter that nobody can switch off get a photo to change or to move.
   own = needs a free key of the person's own; without this key nobody sees the maker. They come first, because they use up no shared graphics time. */
export const ENGINES = {
  agv: { k: 'video', own: 'agnes', n: 'Agnes Video 2.5 Flash', by: 'Agnes AI', m: 'agnes-video-2.5-flash', gpu: 0, sec: 5, d: '5, 8 or 12 seconds, 720p, with sound. With your own free key' },
  sana: { k: 'video', n: 'SANA-Video 2.5', by: 'NVIDIA', sp: 'Efficient-Large-Model/SANA-Video-2.5', api: 'generate', gpu: 120, sec: 5, d: '5 seconds, 768p, with sound', x: ['$p', 5, 8, '$seed', true, '$frame', 'tae'] },
  ltx: { k: 'video', n: 'LTX 2.5', by: 'Lightricks', sp: 'Lightricks/LTX-2.5', api: 'run', gpu: 120, sec: 3, d: '3 seconds, with sound', x: ['$p', null, '$hs', '$ws', 3.3, '$seed', 'conv', false, true, true] },
  h3: { k: 'video', n: 'MiniMax H3 Turbo', by: 'MiniMax', sp: 'MiniMaxAI/MiniMax-H3-Turbo-Lora', api: 'output_video', gpu: 120, sec: 4, photo: 1, d: '4 seconds, with sound, also from a photo', x: ['$p', '$img', null, '$h3', 3.7, 4, '$seed', false, 'larry'] },
  flux: { k: 'edit', n: 'FLUX.3 Klein', by: 'Black Forest Labs', sp: 'black-forest-labs/flux-3-image-klein', api: 'generate', gpu: 46, d: 'Changes one or more photos', x: ['$p', '$imgs', 'Distilled (16 steps)', '$seed', true, '$w16', '$h16', 16, 1, true] },
  qwen: { k: 'edit', n: 'Qwen Image 2.1 Turbo', by: 'Alibaba', sp: 'hugging-apps/qwen-qwen-image-2-1-turbo', api: 'generate', gpu: 12, d: 'Changes one or more photos', x: ['$p', '$imgs', '$seed', '1024', 'Auto'] },
  agp: { k: 'pic', own: 'agnes', n: 'Agnes Image 2.5 Flash', by: 'Agnes AI', m: 'agnes-image-2.5-flash', gpu: 0, d: 'Large & full of details. With your own free key' },
  qpic: { k: 'pic', n: 'Qwen Image 2.1 Turbo', by: 'Alibaba', sp: 'hugging-apps/qwen-qwen-image-2-1-turbo', api: 'generate', gpu: 8, d: 'Very exact, writes words correctly', x: ['$p', [], '$seed', '1024', '$ratio'] },
  zimg: { k: 'pic', n: 'Z-Image Turbo', by: 'Alibaba', sp: 'mrfakename/Z-Image-Turbo', api: 'generate_image', gpu: 60, d: 'Looks like a real photo', x: ['$p', '$h16', '$w16', 9, '$seed', true] },
  ace: { k: 'music', n: 'ACE Music 1', by: 'ACE Studio', sp: 'ACE-Music/ACE-Music-V1-Flash', api: 'compose', gpu: 86, sec: 60, d: 'A song with singing, or only instruments', x: ['$p', '$lyrics', 60, -1, false, ''] },
  sa: { k: 'music', n: 'Stable Audio 3', by: 'Stability AI', sp: 'stabilityai/stable-audio-3', api: 'infer', gpu: 60, sec: 60, mute: 1, d: 'Only instruments', x: ['medium', '$p', 60, 8, 1, 'pingpong', '$seed'] },
  sfx: { k: 'sound', n: 'Stable Audio 3 small', by: 'Stability AI', sp: 'stabilityai/stable-audio-3', api: 'infer', gpu: 60, sec: 7, d: 'Sound effects', x: ['small-sfx', '$p', 7, 8, 1, 'pingpong', '$seed'] },
  trellis: { k: 'three', n: 'TRELLIS 2 Turbo', by: 'Microsoft', sp: 'hugging-apps/trellis-2-turbo', api: 'generate', gpu: 60, d: 'A 3-D object with colours', x: ['$img', '512', '$seed', false, 200000, 2048, 12, 7.5, 4, 1, 12, 1] }
};
/* decision models: they write no text, they give every allowed answer a probability. The first one that answers is taken */
export const JUDGES = [{ id: 'valen4', n: 'Valen Decision 1.5', size: '4B', by: 'Valen', u: 'https://api.valen-team.workers.dev/v1/decisions', m: 'valen-4b' }, { id: 'valen2', n: 'Valen Decision 1.5', size: '2B', by: 'Valen', u: 'https://api.valen-team.workers.dev/v1/decisions', m: 'valen-2b' }];
/* the live list: { studio: { engines: { sana: { off: 1 } }, judges: [ ... ] } } */
export const patch = o => { if (!o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o.engines || {})) if (v && typeof v === 'object') { if (ENGINES[k]) Object.assign(ENGINES[k], v); else if (v.k && v.sp && v.api && Array.isArray(v.x)) ENGINES[k] = Object.assign({ gpu: 60, d: '' }, v); } if (Array.isArray(o.judges) && o.judges.length) JUDGES.splice(0, 9, ...o.judges); };
/* which own keys are there? The app tells it; the robot has none */
let has = () => ''; export const keysBy = f => { has = f; };
export const enginesOf = (k, o = {}) => Object.entries(ENGINES).filter(([, e]) => e.k === k && (!e.own || has(e.own)) && (!o.photo || e.photo) && (!o.sing || !e.mute)).map(([id, e]) => Object.assign({ id }, e));

/* ---------- filling a recipe ---------- */
const round = (n, m) => Math.max(m, Math.round(n / m) * m);
export const fill = (x, v) => {
  const wide = v.shape !== 'tall' && v.shape !== 'portrait', sq = v.shape === 'square', V = Object.assign({ frame: wide ? 'landscape' : 'portrait', h3: v.shape === 'square' ? '544x544 \u00b7 1:1 fast' : wide ? '960x544 \u00b7 16:9 fast' : '544x960 \u00b7 9:16 fast', ws: sq ? 640 : wide ? 768 : 512, hs: sq ? 640 : wide ? 512 : 768, ratio: { square: '1:1', portrait: '3:4', tall: '9:16', landscape: '4:3', wide: '16:9' }[v.shape] || '1:1', w16: round(v.w || 1024, 16), h16: round(v.h || 1024, 16) }, v);
  return x.map(a => typeof a === 'string' && /^\$\w+$/.test(a) ? (V[a.slice(1)] === undefined ? null : V[a.slice(1)]) : a);
};

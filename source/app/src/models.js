/* The free services & models. Every model here answered a real question without a key before it got in (see the date).
   The online list can switch models off or add new ones, without a new install. */
export const CHECKED = '27 December 2026';
const K = 'https://api.kilo.ai/api/gateway/';
export const HOSTS = {
  kilo:   { n: 'Kilo', u: K + 'chat/completions', list: K + 'models', lim: [150, 36e5], tk: 'or', log: 'Some models here record chats' },
  ovh:    { n: 'OVHcloud', u: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', lim: [2, 61e3], tk: 'effort', chars: 990, out: 500, log: 'Says that it does not store chats' },
  free:   { n: 'Free.ai', u: 'https://api.free.ai/v1/chat/completions', max: 9000, out: 1500, log: 'Can keep usage data' },
  jarvis: { n: 'JarvisClaw', u: 'https://api.jarvisclaw.ai/v1/chat/completions', max: 24000, log: 'Privacy rules not published' },
  tensor: { n: 'TensorNet', u: 'https://api.tensornet.app/v1/chat/completions', lim: [6, 61e3], max: 20000, out: 1024, bare: 1, log: 'Says that it does not store chats' },
  flm:    { n: 'flm', u: 'https://flm.stonech.at/v1/chat/completions', max: 60000, log: 'Community project without a privacy page' },
  poll:   { n: 'Pollinations', u: 'https://text.pollinations.ai/openai', list: 'https://text.pollinations.ai/models', lim: [1, 46e3], max: 11000, out: 1500, log: 'Can keep chats for a while' },
  llm7:   { n: 'LLM7', u: 'https://api.llm7.io/v1/chat/completions', max: 20000, log: 'Privacy unclear' },
  grex:   { n: 'GrexLabs', u: 'https://www.grexlabs.in/api/v1/chat/completions', max: 30000, log: 'Says that it does not store chats' },
  horde:  { n: 'AI Horde', u: 'https://oai.aihorde.net/v1/chat/completions', list: 'https://aihorde.net/api/v2/status/models?type=text', h: { Authorization: 'Bearer 0000000000' }, max: 9000, out: 700, slow: 1, log: 'Volunteers run it, & they can see the text' },
  mini:   { n: 'OpenBMB demo', u: 'https://openbmb-minicpm5-15b-a2-5b-demo.hf.space', g: 'mini5', max: 24000, log: 'Public demo on Hugging Face' },
  miniv:  { n: 'OpenBMB demo', u: 'https://openbmb-minicpm-v-4-7-demo.hf.space', g: 'miniv', max: 16000, log: 'Public demo on Hugging Face' },
  step:   { n: 'StepFun demo', u: 'https://stepfun-ai-step-3-7-flash-dev.hf.space', g: 'step', max: 24000, log: 'Public demo on Hugging Face' }
};
/* LLM7 & GrexLabs are prepared as services only: LLM7 wants a token now, & GrexLabs checks for robots. Their models can come back with the online list.
   id, name, maker, host, model name at the host; see = photos; tk = thinking: 1 on or off, 2 always, 0 never; q = right answers in my test with hard sums, qn = answered sums, s = usual seconds for one of them */
const EVERY = [
  { id: 'super',  trial: 1, n: 'Nemotron 3.5 Super', by: 'NVIDIA', h: 'kilo', m: 'nvidia/nemotron-3.5-super-vl:free', size: '120B', see: 1, tk: 1, g: 'best', d: 'The strongest all-rounder: study, reasoning & long texts', q: 20, qn: 20, s: 3.9 },
  { id: 'ultra',  trial: 1, n: 'Nemotron 3 Ultra', by: 'NVIDIA', h: 'kilo', m: 'nvidia/nemotron-3-ultra-550b-a55b:free', size: '550B', tk: 1, g: 'best', d: 'The largest one of NVIDIA. Often silent' },
  { id: 'int4',   n: 'INTELLECT-4', by: 'Prime Intellect', h: 'kilo', m: 'prime-intellect/intellect-4:free', size: '284B', tk: 2, g: 'best', d: 'A very large model, good at code. Often busy', q: 16, qn: 16, s: 3 },
  { id: 'part',   n: 'Particle 1', by: 'Particle AI', h: 'kilo', m: 'particle-ai/particle-1:free', size: '', see: 1, tk: 2, g: 'best', d: 'Science questions & photos. Often busy', q: 14, qn: 14, s: 5.5 },
  { id: 'step',   n: 'Step 3.7 Flash', by: 'StepFun', h: 'step', m: 'step', size: '', tk: 1, g: 'best', d: 'Careful reasoning, from the maker\u2019s own demo', q: 19, qn: 19, s: 7.1 },
  { id: 'glyph',  n: 'Glyph Cluster', by: 'unnamed maker', h: 'kilo', m: 'stealth/glyph-cluster', size: '', tk: 2, g: 'best', d: 'Careful reasoning. The maker is not public', q: 20, qn: 20, s: 16.8 },
  { id: 'beam',   n: 'Beam 1.0', by: 'Reflection', h: 'kilo', m: 'reflection/beam-contributor', size: '', tk: 2, g: 'best', d: 'Thinks quickly: sums & code in a few seconds', q: 20, qn: 20, s: 2.6 },
  { id: 'qwen38', n: 'Qwen 3.8', by: 'Alibaba', h: 'ovh', m: 'Qwen3.8-27B', size: '27B', see: 1, tk: 0, g: 'fast', d: 'Quick chats & photos. Long answers are cut, so Auto uses it only for short ones', q: 3, qn: 12, s: 3 },
  { id: 'gem26',  n: 'Gemma 4', by: 'Google', h: 'kilo', m: 'kilo-auto/small', size: '26B', see: 1, tk: 0, g: 'fast', d: 'Very quick, with photos & many languages', q: 20, qn: 20, s: 7.1 },
  { id: 'solar',  n: 'Solar Mini 4.5', by: 'Upstage', h: 'kilo', m: 'upstage/solar-mini-4-5-free', size: '', tk: 0, g: 'fast', d: 'Very quick everyday answers', q: 19, qn: 20, s: 1.3 },
  { id: 'light',  trial: 1, n: 'Nemotron 3.5 Lightning', by: 'NVIDIA', h: 'kilo', m: 'nvidia/nemotron-3.5-lightning:free', size: '30B', tk: 1, g: 'fast', d: 'Long texts. With thinking it is slow', q: 20, qn: 20, s: 22 },
  { id: 'omni',   trial: 1, n: 'Nemotron 3 Nano Omni', by: 'NVIDIA', h: 'kilo', m: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free', size: '30B', see: 1, tk: 1, g: 'fast', d: 'Photos & reasoning', q: 20, qn: 20, s: 9.6 },
  { id: 'flint',  n: 'Flint 1.1', by: 'Recursive', h: 'kilo', m: 'recursive/flint-v1.1:free', size: '', tk: 2, g: 'fast', d: 'Code & short reasoning', q: 19, qn: 19, s: 20.1 },
  { id: 'qwen30', n: 'Qwen 3', by: 'Alibaba', h: 'free', m: 'mistral', size: '30B', tk: 0, g: 'fast', d: 'Everyday answers, small daily limit', q: 18, qn: 20, s: 16.1 },
  { id: 'glm4',   n: 'GLM-4 Flash', by: 'Z.ai', h: 'jarvis', m: 'auto/free', size: '', tk: 0, g: 'fast', d: 'Everyday answers. The service can send another open model instead', q: 18, qn: 20, s: 12.8 },
  { id: 'qwen14', n: 'Qwen 3', by: 'Alibaba', h: 'tensor', m: 'qwen/qwen3-14b', size: '14B', tk: 0, g: 'fast', d: 'Everyday answers, not stored. Slow', q: 16, qn: 20, s: 51 },
  { id: 'mini5',  n: 'MiniCPM5', by: 'OpenBMB', h: 'mini', m: 'mini5', size: '15B', tk: 1, g: 'fast', d: 'Small, quick model from the maker\u2019s own demo', q: 20, qn: 20, s: 11.4 },
  { id: 'miniv',  n: 'MiniCPM-V 4.7', by: 'OpenBMB', h: 'miniv', m: 'miniv', size: '', see: 1, tk: 1, g: 'fast', d: 'Reads photos, pages & handwriting', q: 19, qn: 20, s: 9.6 },
  { id: 'lfm3',   n: 'LFM3', by: 'Liquid AI', h: 'kilo', m: 'liquid/lfm-3-1.7b:free', size: '1.7B', tk: 2, g: 'fast', d: 'Tiny, but good at sums', q: 20, qn: 20, s: 6.9 },
  { id: 'kauto',  trial: 1, n: 'Kilo Auto Free', by: 'Kilo', h: 'kilo', m: 'kilo-auto/free', size: '', tk: 2, g: 'mix', d: 'Kilo chooses one of its free models' },
  { id: 'orfree', trial: 1, n: 'OpenRouter Free', by: 'OpenRouter', h: 'kilo', m: 'openrouter/free', size: '', tk: 2, g: 'mix', d: 'A different free model each time' },
  { id: 'pollin', n: 'Nemotron 3.5 Lightning', by: 'NVIDIA', h: 'poll', m: 'openai', size: '30B', tk: 0, g: 'mix', d: 'Through Pollinations: one question every 45 seconds, 100 a day', q: 19, qn: 20, s: 5 },
  { id: 'flm',    n: 'flm', by: 'community', h: 'flm', m: 'auto', size: '', tk: 0, g: 'mix', d: 'Community service. It chooses the model', q: 19, qn: 20, s: 6.8 }
];
/* "Trial use only - do not submit personal or confidential data" stands at the models of NVIDIA in Kilo's list, & "not suitable for production" at Kilo's own mix.
   OpenRouter's mix can choose one of them too. So they stand in the list with the tag "Trial": everybody can pick one & try it, but Auto never uses them by itself */
export const TRIAL = EVERY.filter(m => m.trial), MODELS = EVERY.filter(m => !m.trial), TRY = /trial use only|for trials? only|trial purposes|not (suitable|intended|meant|recommended|allowed) for production|(do not|don.t|never) use (it |this )?(for|in) production|evaluation (use |purposes )?only/i;
export const trials = on => { for (const t of TRIAL) { const i = MODELS.indexOf(t); if (on && i < 0) MODELS.splice(Math.max(0, MODELS.findIndex(m => m.g === t.g)), 0, t); else if (!on && i >= 0) MODELS.splice(i, 1); } };
/* AI Horde: which volunteer models are sensible for everybody. Role-play & "uncensored" versions stay out. */
export const HORDE_NO = /heretic|abliterat|uncensor|stheno|lumimaid|lunaris|magnum|cydonia|skyfall|bizkit|\brp\b|-rp-|goliath|nocturne|eclipse|super-?nova|rocinante|meromero|mythomax|tiefighter|noromaid|erebus|pygmal|nsfw|debug|0\.[56]b|270m|behemoth|euryale|fimbul|kunoichi|estopian|psyfighter|unslop|dirty|slut|lewd|erotic/i;
/* only models under their maker's own name, so no unknown re-trained versions */
export const HORDE_OK = /^(?:[\w.-]+\/)?(?:qwen|qwq|gemma|(?:meta-)?llama-\d|mistral|ministral|magistral|devstral|codestral|(?:nvidia-)?nemotron|gpt-oss|phi-?\d|glm-\d|deepseek|granite|lfm\d|mimo|minicpm|smollm|olmo|hermes-\d|ernie|kimi|solar|exaone|internlm|seed-)/i;
export const HORDE_NAME = x => x.replace(/^.*\//, '').replace(/^(Qwen_|NVIDIA-)/, '').replace(/-0*\d+-of-\d+$/i, '').replace(/[-_.](?:UD-)?(?:i1-)?(IQ?\d[\w]*|Q\d[\w]*|GGUF|fp\d+|bnb|exl\d|awq|gptq|\d+(?:\.\d+)?bpw).*$/i, '').replace(/[-_](instruct|it|chat)(?=[-_]|$)/i, '').replace(/[-_](\d{4})$/, '').replace(/[-_]+/g, ' ').replace(/(\d+(?:\.\d+)?)b\b/gi, '$1B').replace(/^\w/, c => c.toUpperCase()).trim();

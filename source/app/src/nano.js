/* Chrome on a computer brings its own small model (Gemini Nano). It works without internet & nothing leaves the computer. Safari & Firefox do not have it. */
const LM = () => globalThis.LanguageModel; export const nano = { state: 'no', p: 0 };
const OPT = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
export const lookNano = async () => { try { if (!LM() || !LM().availability) return nano.state = 'no'; const a = await LM().availability(OPT); nano.state = a === 'available' || a === 'readily' ? 'here' : a === 'downloadable' || a === 'downloading' || a === 'after-download' ? 'load' : 'no'; } catch (e) { nano.state = 'no'; } return nano.state; };
/* Chrome loads the model itself, once, only after a tap */
export const loadNano = async on => { const s = await LM().create(Object.assign({ monitor: m => m.addEventListener('downloadprogress', e => on(e.total ? e.loaded / e.total : e.loaded)) }, OPT)); s.destroy && s.destroy(); nano.state = 'here'; };
const text = c => typeof c === 'string' ? c : c.filter(x => x.type === 'text').map(x => x.text).join('\n');
export const askNano = async (msgs, o) => {
  const sys = msgs.filter(m => m.role === 'system').map(m => text(m.content)).join('\n'), L = msgs.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: text(m.content) })), last = L.pop(), s = await LM().create(Object.assign({ initialPrompts: [...(sys ? [{ role: 'system', content: sys }] : []), ...L], signal: o.signal }, OPT)); let t = '';
  try { for await (const c of s.promptStreaming(last.content, { signal: o.signal })) { t = c.length > t.length && c.startsWith(t) && t ? c : t + c; o.on && o.on.text && o.on.text(t); } } finally { try { s.destroy(); } catch (e) {} } return t;
};

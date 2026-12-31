/* Cuts a part out of a video: fast & without loss, or exact to the picture. All on the device */
import { rename, clock } from './_P_file.js';
import { CSS as UI, progress, once, nice, tell } from './_P_ui.js';
import { CSS as MC, VID, probe, convert, videoOut, need, trimBar, trimFields, strip, demoVideo, sunFilm } from './_P_media.js';

export const boxFor = c => c === 'avc' || c === 'hevc' ? 'mp4' : c === 'vp8' || c === 'vp9' || c === 'av1' ? 'webm' : '';
/* the times of a part as a piece of a file name: 75.5 → 1m15s */
export const stamp = s => { const t = Math.max(0, Math.round(s)); return (t >= 3600 ? Math.floor(t / 3600) + 'h' : '') + (t >= 60 ? Math.floor(t % 3600 / 60) + 'm' : '') + (t % 60) + 's'; };
export const tests = [[() => stamp(75.5), '1m16s'], [() => stamp(0), '0s'], [() => stamp(3725), '1h2m5s'], [() => boxFor('hevc'), 'mp4'], [() => clock(83.44, 1), '1:23.4'], [() => rename('My film.MOV', 'mp4', ' ' + stamp(5) + '-' + stamp(65)), 'My film 5s-1m5s.mp4']];

export default {
  slug: 'trim-video', name: 'Trim video', group: 'media', top: 8, icon: '<rect x="3" y="6" width="18" height="12" rx="2.500"/><path d="M8 3.500v17M16 3.500v17M10.500 10v4l3-2z"/>',
  title: 'Trim video: cut a part out of a video, free & private',
  desc: 'Cut the start & the end off a video. Fast without loss of quality, or exact to the picture. MP4, MOV & WebM. Free, the video never leaves your device.',
  lead: 'Keep only the part of your video that you want.',
  words: 'trim video cut video video cutter shorten video clip mp4 cutter video kaatna remove start end crop length video trimmer',
  near: ['compress-video', 'video-to-gif', 'mute-video', 'video-to-mp3'],
  how: ['Choose your video.', 'Pull the two white handles to the start & the end of the part, or type the times.', 'Press \u201cCut & save\u201d.'],
  faq: [['Is my video uploaded?', 'No. The video is cut by your browser on your own device. That also works with large files, because the file is read piece by piece.'],
    ['What is the difference between \u201cFast\u201d & \u201cExact\u201d?', 'Fast copies the pictures & the sound as they are: no loss of quality & done in seconds. A video can only begin with a full picture (a key picture), so the part may start up to a few seconds before your mark. Exact codes the part anew: it starts exactly at your mark, but takes longer.'],
    ['How do I set the marks exactly?', 'Type the times as minutes:seconds, for example 1:23.5. Or tap a handle & use the arrow keys: one step is a tenth of a second, with Shift a whole second.'],
    ['Does the quality change?', 'With Fast not at all. With Exact the picture is coded once more at about the same data rate, so the difference is hard to see.'],
    ['Which videos work?', 'MP4, MOV, M4V, WebM & MKV files, as phones, cameras & screen recorders make them. A few codings cannot be read by every browser. Chrome & Edge read the most.']],
  css: UI + MC,
  go(K) {
    let S = null, made = null, url = ''; const P = progress(K), out = K.result({ title: 'Your part', link: false, acts: false }), vid = K.h('video.mtv', { controls: true, playsInline: true, hidden: true, 'aria-label': 'Your video' }), how = K.pick('How to cut', [['fast', 'Fast, no loss'], ['exact', 'Exact']], { key: 'how' });
    const bar = trimBar(K, { on: (a, b, i) => { F.show(); if (isFinite(vid.duration)) vid.currentTime = i ? b : a; sum(); }, seek: t => { if (isFinite(vid.duration)) vid.currentTime = t; } }), F = trimFields(K, bar, () => sum()), tools = K.h('div', { hidden: true, style: { display: 'grid', gap: '12px' } }, bar, K.two(F.A, F.B), K.row(K.button('Start here', () => { bar.set(S.dur, Math.min(vid.currentTime, bar.b - 0.1), bar.b); F.show(); sum(); }, { small: 1 }), K.button('End here', () => { bar.set(S.dur, bar.a, Math.max(vid.currentTime, bar.a + 0.1)); F.show(); sum(); }, { small: 1 }), K.button('Play the part', () => { vid.currentTime = bar.a; vid.play().catch(() => {}); }, { small: 1, icon: 'play' })));
    vid.addEventListener('timeupdate', () => { bar.head(vid.currentTime); if (!vid.paused && vid.currentTime >= bar.b) vid.pause(); });
    const sum = () => { if (made) return; if (!S) return out.empty('Choose a video.'); const len = bar.b - bar.a; out.big(clock(len, 1)).sub('from ' + clock(bar.a, 1) + ' to ' + clock(bar.b, 1) + ' of ' + clock(S.dur, 1)); out.rows([['Picture', K.fmt(S.w) + ' \u00d7 ' + K.fmt(S.h) + ', ' + (S.v.codec || '').toUpperCase()], ['About', K.size(S.size * len / S.dur)]]); out.body(how.v === 'fast' ? K.note('The part can begin a little before your start mark, at the last full picture.') : null, K.button('Cut & save', run, { main: 1, icon: 'down' }), P); };
    const run = once(K, P, async () => { P.start('Starting'); K.awake(true); try { const M = S.M, trim = { start: bar.a, end: bar.b }; let b, k;
        if (how.v === 'fast') { k = boxFor(S.v.codec); if (!k) throw tell('The coding of this video cannot be copied. Choose \u201cExact\u201d.'); b = await convert(K, P, S, k, { trim, copy: { mode: 'forced' } }, p => 'Copying: ' + Math.round(p * 100) + ' %'); }
        else { const vo = await videoOut(M, S.w, S.h); if (!vo) throw tell('This browser cannot write video. Choose \u201cFast\u201d, or use a current Chrome, Edge, Firefox or Safari.'); k = vo.kind; const ac = k === 'mp4' && S.a && await need(K, M, 'aac', { numberOfChannels: Math.min(2, S.a.numberOfChannels), sampleRate: S.a.sampleRate }) ? 'aac' : 'opus'; b = await convert(K, P, S, k, { trim, copy: false, video: { codec: vo.codec, bitrate: Math.round(Math.max(400000, (S.vbit || 2500000) * 1.15)), forceTranscode: true }, audio: { codec: ac, bitrate: 128000, numberOfChannels: S.a ? Math.min(2, S.a.numberOfChannels) : 2 } }, p => 'Coding the part: ' + Math.round(p * 100) + ' %'); }
        if (!b) return; const name = rename(S.name, k, ' ' + stamp(bar.a) + '-' + stamp(bar.b)), u = URL.createObjectURL(b); made = { u }; P.done(); vid.pause(); out.big(K.size(b.size)).sub(name + (b.lostSound ? '. The sound could not be taken along: its coding is not readable here' : '')); out.rows([]); out.body(K.h('video.mtv', { controls: true, src: u, playsInline: true, 'aria-label': 'The cut part' }), K.row(K.button('Save again', () => K.give(b, name), { icon: 'down' }), K.button('Cut another part', () => { URL.revokeObjectURL(u); made = null; sum(); })), P); K.cheer(out); await K.give(b, name); } finally { K.awake(false); } });
    const add = async X => { const f = [].concat(X)[0]; try { const o = await probe(K, f); if (!o.v) throw tell('This file has no picture. For sound use the tool \u201cAudio cutter\u201d.'); if (made) URL.revokeObjectURL(made.u); if (url) URL.revokeObjectURL(url); S = o; made = null; url = URL.createObjectURL(f); vid.src = url; vid.hidden = false; tools.hidden = false; bar.back.replaceChildren(); bar.set(o.dur, 0, o.dur); F.dur(o.dur); sum(); if (!K.few()) strip(url, o.dur, bar.back); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e, 'This file could not be read.'), 5000); } };
    K.take = add; K.live(sum); K.stop(() => { vid.pause(); if (url) URL.revokeObjectURL(url); if (made) URL.revokeObjectURL(made.u); }); K.sample = async () => { out.empty('Making a short example film.'); await add(await demoVideo(K, sunFilm)); bar.set(S.dur, 1, 3); F.show(); sum(); };
    return [K.drop(add, { accept: VID, label: 'Choose a video', icon: 'play' }), K.wide(vid, tools), K.form(how), out];
  },
  example: K => K.sample()
};

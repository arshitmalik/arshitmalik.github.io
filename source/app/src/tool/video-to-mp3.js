/* Takes the sound out of a video: as MP3, as WAV, or exactly as it lies in the file, without any loss. All on the device */
import { rename, clock } from './_P_file.js';
import { CSS as UI, progress, once, nice, tell } from './_P_ui.js';
import { CSS as MC, VID, AUD, probe, convert, cutSound, demoVideo, sunFilm } from './_P_media.js';

/* the kind of file that can hold a sound coding as it is */
export const boxFor = c => c === 'aac' ? 'm4a' : c === 'mp3' ? 'mp3' : c === 'opus' || c === 'vorbis' ? 'ogg' : c === 'flac' ? 'flac' : /^pcm/.test(c || '') ? 'wav' : '';
/* about how large an MP3 gets: kilobits in a second x seconds / 8 */
export const mp3Size = (dur, kbps) => Math.round(dur * kbps * 1000 / 8);
export const tests = [[() => boxFor('aac'), 'm4a'], [() => boxFor('opus'), 'ogg'], [() => boxFor('pcm-s16'), 'wav'], [() => boxFor('ac3'), ''], [() => mp3Size(180, 192), 4320000], [() => mp3Size(1, 320), 40000], [() => rename('Holiday film.MP4', 'mp3'), 'Holiday film.mp3']];

export default {
  slug: 'video-to-mp3', name: 'Video to MP3', group: 'media', top: 9, icon: '<rect x="3" y="5" width="12" height="14" rx="2.500"/><path d="M8 9.500v5l3.500-2.500zM18 9.500v5a1.500 1.500 0 1 1-1.500-1.500M18 9.500l3-1"/>',
  title: 'Video to MP3: take the sound out of a video',
  desc: 'Turn MP4, MOV & WebM videos into MP3 sound, or take the sound out without any loss. Free, without an account. The video never leaves your device.',
  lead: 'The sound of your video as an MP3 file.',
  words: 'video to mp3 mp4 to mp3 extract audio from video sound from video mov to mp3 video se gana audio nikalna video to audio converter',
  near: ['audio-cutter', 'audio-converter', 'trim-video', 'mute-video'],
  how: ['Choose your video. A sound file works too.', 'Choose MP3 & its quality, or \u201cAs it is\u201d to get the sound without any loss.', 'Press \u201cTake the sound out\u201d, listen & save the file.'],
  faq: [['Is my video uploaded?', 'No. Your browser reads the video on your own device & writes the sound file there. Even a video of several hundred MB is never sent anywhere.'],
    ['Which quality shall I choose for MP3?', '192 kbit/s sounds very good for music & speech. 128 is enough for speech & saves room. 320 is the highest that MP3 knows. A higher number cannot make the sound better than it is in the video.'],
    ['What does \u201cAs it is\u201d do?', 'The sound inside a video is packed already, mostly as AAC. \u201cAs it is\u201d lifts it out unchanged into an M4A file: no loss at all, & done in a second. Choose MP3 when a device or a program asks for MP3.'],
    ['How large will the MP3 be?', 'About 1.4 MB for every minute at 192 kbit/s, & about 1 MB at 128. The tool shows the size before you start.'],
    ['My video gives an error. Why?', 'Some videos use a sound coding that browsers cannot read, for example AC-3 from a camera or a film disc. Then try \u201cAs it is\u201d, or another browser such as Chrome.'],
    ['May I take the music out of any video?', 'Use only videos that are yours or that you are allowed to use. The rights of music & films stay with their owners.']],
  css: UI + MC,
  go(K) {
    let S = null, made = null; const P = progress(K), out = K.result({ title: 'Sound', link: false, acts: false }), kind = K.pick('New file', [['mp3', 'MP3'], ['same', 'As it is'], ['wav', 'WAV']], { key: 'kind' }), rate = K.pick('Quality of MP3', [[96, '96'], [128, '128'], [192, '192'], [256, '256'], [320, '320']], { key: 'rate', value: 192, hint: 'Kilobits in a second. More sounds better & needs more room' });
    const sum = () => { rate.hidden = kind.v !== 'mp3'; if (made) return; if (!S) return out.empty('Choose a video.'); const box = boxFor(S.a.codec), k = kind.v === 'same' ? box : kind.v; out.big(clock(S.dur)).sub(S.name + ', ' + K.size(S.size)); out.rows([['Sound in the file', (S.a.codec || 'unknown').toUpperCase() + ', ' + (S.a.numberOfChannels > 1 ? 'stereo' : 'mono') + ', ' + K.fmt(S.a.sampleRate / 1000, 1) + ' kHz'], ['New file', kind.v === 'same' && !box ? 'Not possible for this coding' : k.toUpperCase() + (kind.v === 'mp3' ? ', about ' + K.size(mp3Size(S.dur, +rate.v)) : kind.v === 'wav' ? ', about ' + K.size(S.dur * S.a.sampleRate * Math.min(2, S.a.numberOfChannels) * 2) : ', no loss')]]); out.body(kind.v === 'same' && !box ? K.note('This sound coding has no own kind of file. Choose MP3 or WAV.') : K.button('Take the sound out', run, { main: 1 }), P); };
    const run = once(K, P, async () => { P.start('Starting'); K.awake(true); try { const k = kind.v === 'same' ? boxFor(S.a.codec) : kind.v, b = kind.v === 'same' ? await convert(K, P, S, k, { video: { discard: true }, copy: { mode: 'forced' } }, p => 'Lifting the sound out') : await cutSound(K, P, [[S, 0, S.dur]], { kind: k, bitrate: +rate.v }); if (!b) return; const name = rename(S.name, k), u = URL.createObjectURL(b); made = { b, name, u }; P.done(); out.big(K.size(b.size)).sub(name); out.rows([['Length', clock(S.dur)], ['Kind', k.toUpperCase() + (kind.v === 'mp3' ? ', ' + rate.v + ' kbit/s' : kind.v === 'same' ? ', unchanged' : '')]]); out.body(K.h('audio.mta', { controls: true, src: u, 'aria-label': 'Listen to the new file' }), K.row(K.button('Save', () => K.give(b, name), { main: 1, icon: 'down' }), K.button('Other settings', () => { URL.revokeObjectURL(u); made = null; sum(); })), P); K.cheer(out); } finally { K.awake(false); } });
    const add = async F => { const f = [].concat(F)[0]; try { const o = await probe(K, f); if (!o.a) throw tell('This video has no sound.'); if (S) S.input.dispose && S.input.dispose(); if (made) URL.revokeObjectURL(made.u); S = o; made = null; sum(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e, 'This file could not be read.'), 5000); } };
    K.take = add; K.live(sum); K.stop(() => made && URL.revokeObjectURL(made.u)); K.sample = async () => { out.empty('Making a short example film.'); await add(await demoVideo(K, sunFilm)); };
    return [K.drop(add, { accept: VID + ',' + AUD, label: 'Choose a video', icon: 'play' }), K.form(kind, rate), out];
  },
  example: K => K.sample()
};

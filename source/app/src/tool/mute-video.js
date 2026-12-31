/* Takes the sound off a video. The picture is copied as it is: no loss & done in seconds. All on the device */
import { rename, clock, less } from './_P_file.js';
import { CSS as UI, progress, once, nice, tell } from './_P_ui.js';
import { CSS as MC, VID, probe, convert, demoVideo, sunFilm } from './_P_media.js';

/* the kind of file for a picture coding that is copied as it is */
export const boxFor = c => c === 'avc' || c === 'hevc' ? 'mp4' : c === 'vp8' || c === 'vp9' || c === 'av1' ? 'webm' : '';
export const tests = [[() => boxFor('avc'), 'mp4'], [() => boxFor('vp9'), 'webm'], [() => boxFor('prores'), ''], [() => rename('Clip.mov', 'mp4', ' silent'), 'Clip silent.mp4'], [() => less(50e6, 46e6), 8]];

export default {
  slug: 'mute-video', name: 'Mute video', group: 'media', top: 6, icon: '<path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/><path d="M15.500 9.500l5 5M20.500 9.500l-5 5"/>',
  title: 'Mute video: remove the sound from a video, no loss',
  desc: 'Remove the sound from an MP4, MOV or WebM video in seconds. The picture stays exactly as it is. Free, without an account. Nothing is uploaded.',
  lead: 'Your video without its sound, with the picture untouched.',
  words: 'mute video remove audio from video remove sound silent video no sound video ki awaaz hatana delete audio track mp4',
  near: ['video-to-mp3', 'trim-video', 'compress-video', 'video-to-gif'],
  how: ['Choose your video.', 'Press \u201cTake the sound off\u201d.', 'Watch the silent video & save it.'],
  faq: [['Is my video uploaded?', 'No. The silent copy is made by your browser on your own device.'],
    ['Does the picture lose quality?', 'No. The picture is not coded again. Its data are copied byte for byte into the new file, only the sound is left out. That is also why it takes seconds & not minutes.'],
    ['How much smaller does the file get?', 'Only a little: sound is a small part of a video, often 3 to 10 percent. To make a video much smaller use the tool \u201cCompress video\u201d.'],
    ['Can I keep the sound as an own file?', 'Yes, with the tool \u201cVideo to MP3\u201d. It takes the sound out, & this tool gives the silent picture.'],
    ['Which videos work?', 'MP4, MOV & M4V files with H.264 or H.265 picture, & WebM or MKV files with VP8, VP9 or AV1. These are nearly all videos of phones, cameras & screen recorders.']],
  css: UI + MC,
  go(K) {
    let S = null, made = null; const P = progress(K), out = K.result({ title: 'Silent video', link: false, acts: false });
    const sum = () => { if (made) return; if (!S) return out.empty('Choose a video.'); out.big(clock(S.dur)).sub(S.name + ', ' + K.size(S.size)); out.rows([['Picture', K.fmt(S.w) + ' \u00d7 ' + K.fmt(S.h) + ', ' + (S.v.codec || '').toUpperCase()], ['Sound', S.a ? (S.a.codec || 'unknown').toUpperCase() : 'This video has no sound']]); out.body(S.a ? K.button('Take the sound off', run, { main: 1 }) : K.note('There is nothing to take off: this video is silent already.'), P); };
    const run = once(K, P, async () => { P.start('Copying the picture'); const k = boxFor(S.v.codec); if (!k) throw tell('The picture of this video has a coding that cannot be copied into a new file here.'); const b = await convert(K, P, S, k, { audio: { discard: true }, copy: { mode: 'forced' } }, p => 'Copying the picture: ' + Math.round(p * 100) + ' %'); if (!b) return; const name = rename(S.name, k, ' silent'), u = URL.createObjectURL(b); made = { u }; P.done(); out.big(K.size(b.size)).sub(less(S.size, b.size) + ' % smaller. The picture is unchanged.'); out.rows([]); out.body(K.h('video.mtv', { controls: true, src: u, playsInline: true, 'aria-label': 'The silent video' }), K.button('Save', () => K.give(b, name), { main: 1, icon: 'down' }), P); K.cheer(out); });
    const add = async F => { const f = [].concat(F)[0]; try { const o = await probe(K, f); if (!o.v) throw tell('This file has no picture. It is a sound file.'); if (made) URL.revokeObjectURL(made.u); S = o; made = null; sum(); } catch (e) { if (!e || !e.say) console.warn(e); K.toast(nice(e, 'This file could not be read.'), 5000); } };
    K.take = add; K.live(sum); K.stop(() => made && URL.revokeObjectURL(made.u)); K.sample = async () => { out.empty('Making a short example film.'); await add(await demoVideo(K, sunFilm)); };
    return [K.drop(add, { accept: VID, label: 'Choose a video', icon: 'play' }), out];
  },
  example: K => K.sample()
};

/* Writes MP3 sound: @mediabunny/mp3-encoder (MPL-2.0) with LAME (LGPL) as WebAssembly, in an own file. Load the part "media" first */
import E from '../../node_modules/@mediabunny/mp3-encoder/dist/bundles/mediabunny-mp3-encoder.min.js';
export const registerMp3Encoder = E.registerMp3Encoder;

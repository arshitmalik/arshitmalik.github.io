/* Writes AAC sound where the browser cannot: @mediabunny/aac-encoder (MPL-2.0) with the AAC coder of FFmpeg (LGPL) as WebAssembly, in an own file. Load the part "media" first */
import E from '../../node_modules/@mediabunny/aac-encoder/dist/bundles/mediabunny-aac-encoder.min.js';
export const registerAacEncoder = E.registerAacEncoder;

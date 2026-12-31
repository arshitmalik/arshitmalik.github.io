/* Reads & writes PDF files, also locked ones: @cantoo/pdf-lib (MIT) */
export * from '@cantoo/pdf-lib';
/* for the tools that lock & unlock: tells the password of the maker from the password of a reader */
export { CipherTransformFactory, PDF17, PDF20, encodeRevision6Password } from '../../node_modules/@cantoo/pdf-lib/es/core/crypto.js';

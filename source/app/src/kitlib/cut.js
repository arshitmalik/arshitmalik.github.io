/* The background remover of the app for the pages of the tools: the same model, kept in the same box of the browser. A model that was loaded in one of them is there for the other too */
import * as phone from '../studio/phone.js';
import { env } from '../net.js';
if (typeof window !== 'undefined' && __TEST__ && window.__test) env.test = window.__test;
export const able = () => phone.able(), has = () => phone.sure('cut'), size = () => phone.size('cut'), load = (on, signal) => phone.get('cut', on, signal);
/* gives a canvas with a clear background */
export const cut = (im, signal) => phone.cutOut(im, { signal, whole: 'tool' + Date.now() });

/* Cleaning of answers for places that show no Markdown. */
const SUP = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '+': '\u207a', '-': '\u207b', 'n': '\u207f' };
const SUB = { '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084', '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089', '+': '\u208a', '-': '\u208b' };
const TEX = { times: '\u00d7', div: '\u00f7', cdot: '\u00b7', pm: '\u00b1', approx: '\u2248', neq: '\u2260', ne: '\u2260', leq: '\u2264', le: '\u2264', geq: '\u2265', ge: '\u2265', infty: '\u221e', rightarrow: '\u2192', to: '\u2192', leftarrow: '\u2190', Rightarrow: '\u21d2', therefore: '\u2234', because: '\u2235', degree: '\u00b0', circ: '\u00b0', alpha: '\u03b1', beta: '\u03b2', gamma: '\u03b3', delta: '\u03b4', epsilon: '\u03b5', theta: '\u03b8', lambda: '\u03bb', mu: '\u03bc', nu: '\u03bd', pi: '\u03c0', rho: '\u03c1', sigma: '\u03c3', tau: '\u03c4', phi: '\u03c6', omega: '\u03c9', Delta: '\u0394', Sigma: '\u03a3', Omega: '\u03a9', Phi: '\u03a6', sum: '\u03a3', int: '\u222b', partial: '\u2202', propto: '\u221d', rightleftharpoons: '\u21cc' };
const conv = (s, M) => [...s].every(c => M[c]) ? [...s].map(c => M[c]).join('') : null;
const tex = s => {
  if (!/\\[(\[]|\\(?:d?t?frac|sqrt|times|div|cdot|text|math[a-z]+|boxed|approx|neq?|leq?|geq?|infty|pm|(?:right|left)arrow|to|theta|alpha|beta|gamma|delta|lambda|mu|pi|rho|sigma|omega|Delta|Omega|circ|sum|int|propto|therefore)(?![a-zA-Z])|\$\$|\$[^$\n]{0,80}[\\^_=][^$\n]{0,80}\$/.test(s)) return s;
  s = s.replace(/\\[()\[\]] ?/g, '').replace(/\$\$/g, '').replace(/\$([^$\n]{1,160})\$/g, (a, b) => /[\\^_=]|^[A-Za-z]$/.test(b) && !/^\d[\d,.]*\s/.test(b) ? b : a);
  for (let i = 0; i < 4; i++) s = s.replace(/\\d?t?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (a, b, c) => (/[+\- ]/.test(b.trim()) ? '(' + b + ')' : b) + '/' + (/[+\-* ]/.test(c.trim()) ? '(' + c + ')' : c)).replace(/\\sqrt\s*\{([^{}]*)\}/g, '\u221a($1)').replace(/\\(?:text|mathrm|mathbf|boxed|textbf|operatorname|ce|vec|bar)\s*\{([^{}]*)\}/g, '$1');
  s = s.replace(/\^\s*\{?\\circ\}?/g, '\u00b0').replace(/\\([a-zA-Z]+)/g, (a, b) => TEX[b] || ({ quad: ' ', qquad: ' ', ln: 'ln', log: 'log', sin: 'sin', cos: 'cos', tan: 'tan', lim: 'lim' })[b] || (b === 'left' || b === 'right' ? '' : a)).replace(/\\[,;:! ]/g, ' ').replace(/\\\\/g, '\n');
  s = s.replace(/\^\{([^{}]{1,12})\}/g, (a, b) => conv(b, SUP) || '^(' + b + ')').replace(/_\{([^{}]{1,12})\}/g, (a, b) => conv(b, SUB) || '_' + b);
  return s.replace(/ +([,;:!?]|\.(?!\d))/g, '$1').replace(/([A-Za-z)\]\d])\^(-?\d+)/g, (a, b, c) => b + conv(c, SUP)).replace(/([A-Za-z\u0370-\u03ff)\]])_(\d+)/g, (a, b, c) => b + conv(c, SUB));
};
/* x^2 -> x with a raised 2, & arrows, but never inside lines that look like program code */
const signs = s => s.split('\n').map(l => /^\s*(=|(def|print|import|from|return|select|for|while|if|elif|else|class|public|int|var|let|const)\b)|[{};]\s*$|\*\*|\)\s*->|===?/i.test(l) ? l : l.replace(/([A-Za-z)\]\d])\^\(?(-?\d{1,3})\)?/g, (a, b, c) => b + conv(c, SUP)).replace(/([^-<\s]|\s)\s*(?:-{1,2}>|=>)\s*(?=\S)/g, (a, b) => b.trim() + ' \u2192 ')).join('\n');
/* Markdown & LaTeX -> plain text that reads well in notifications, Siri & messages */
export const plain = s => {
  s = String(s).replace(/\r/g, '').replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '').replace(/^[\s\S]*?<\/think(?:ing)?>/i, '').replace(/<think(?:ing)?>[\s\S]*$/i, '');
  const rows = p => p.split('\n').filter(l => !(/\|/.test(l) && /^[\s|:-]+$/.test(l) && /-/.test(l))).map(l => /^\s*\|.*\|\s*$/.test(l) ? l.trim().slice(1, -1).split('|').map(x => x.trim()).join(', ') : l).join('\n');
  s = s.split(/(```[\s\S]*?(?:```|$))/).map((p, i) => i & 1 ? p.replace(/^```[^\n]*\n?/, '').replace(/```$/, '') :
    signs(tex(rows(p).replace(/\$([A-Za-z])\$/g, '$1'))).replace(/^[ \t]{0,3}(?:\x23){1,6}[ \t]+(.+?)[ \t]*(?:\x23)*$/gm, '$1').replace(/\*\*([^*\n]+?)\*\*/g, '$1').replace(/__([^_\n]+?)__/g, '$1').replace(/(^|[\s(])\*([^\s*][^*\n]*?)\*(?=[\s).,;:!?]|$)/g, '$1$2').replace(/`([^`\n]+)`/g, '$1').replace(/^([ \t]*)[*\-+][ \t]+(?=\S)/gm, '$1\u2022 ').replace(/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, '').replace(/!?\[([^\]\n]+)\]\((https?:[^)\s]+)[^)]*\)/g, '$1 ($2)').replace(/^[ \t]*>[ \t]?/gm, '').replace(/~~([^~\n]+)~~/g, '$1').replace(/\$(\d[\d.,]*)\$/g, '$1')).join('');
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
};

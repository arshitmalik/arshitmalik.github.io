/* Markdown, maths & code for answers. Everything is escaped first, so text from a model can never become live HTML. */

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const safeUrl = u => /^(https?:|mailto:|tel:)/i.test(u.trim()) ? u.trim() : '';
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };

/* ---------- maths ---------- */
const mathCache = new Map(); let temml = null, job = null;
/* the writer of formulas is a file of its own (200 KB): it comes with the first formula. Until then a formula is a soft grey line of about the same width */
const FROM = () => typeof __LIBS__ !== 'undefined' && __LIBS__.math ? 'lib/' + __LIBS__.math : typeof __KITLIBS__ !== 'undefined' && __KITLIBS__.math ? '../lib/' + __KITLIBS__.math : '';
export const mathReady = () => temml ? Promise.resolve(true) : job = job || (FROM() ? import(/* @vite-ignore */ new URL(FROM(), location.href).href).then(m => { temml = m.default; if (typeof document !== 'undefined') for (const e of document.querySelectorAll('.mwait')) { const t = document.createElement('div'); t.innerHTML = math(e.dataset.t, e.dataset.d === '1'); if (t.firstElementChild) e.replaceWith(t.firstElementChild); } if (typeof dispatchEvent === 'function') dispatchEvent(new Event('pai-math')); return true; }) : Promise.reject(new Error('no writer'))).catch(() => { setTimeout(() => { job = null; }, 4000); return false; });
export const math = (tex, display) => {
  const key = (display ? 'D' : 'I') + tex; if (mathCache.has(key)) return mathCache.get(key);
  if (!temml) { if (typeof document !== 'undefined') mathReady(); return '<span class="' + (display ? 'mblock' : 'minline') + ' mwait" data-t="' + esc(tex) + '" data-d="' + (display ? 1 : 0) + '"><span>' + esc(tex.trim().replace(/\\[a-zA-Z]+|[{}$]/g, ' ').replace(/\s+/g, ' ').slice(0, 60)) + '</span></span>'; }
  let src = tex.trim(), out;
  if (/\\begin\{(align|gather|equation|eqnarray|multline)\*?\}/.test(src)) src = src.replace(/\\(begin|end)\{(align|eqnarray|multline)\*?\}/g, '\\$1{aligned}').replace(/\\(begin|end)\{gather\*?\}/g, '\\$1{gathered}').replace(/\\(begin|end)\{equation\*?\}/g, '').replace(/&\s*=\s*&/g, '&=');
  src = src.replace(/\\(label|nonumber|notag)(\{[^}]*\})?/g, '').replace(/\u20b9/g, '\\text{\u20b9}').replace(/(^|[^\\])%/g, '$1\\%').replace(/\\degree(?![a-zA-Z])/g, '^{\\circ}').replace(/\\mathchar"[0-9A-F]+/g, '');
  try { out = temml.renderToString(src, { displayMode: !!display, throwOnError: true, strict: false, trust: false, maxSize: [20, 200], maxExpand: 400, wrap: display ? 'none' : 'tex' }); }
  catch (e) { out = '<code class="tex">' + esc(tex.trim()) + '</code>'; }
  /* a span, because models also write a large formula in the middle of a sentence: a div would end the paragraph there & the rest would be lost */
  out = display ? '<span class="mblock">' + out + '</span>' : '<span class="minline">' + out + '</span>';
  if (mathCache.size > 600) mathCache.clear(); mathCache.set(key, out); return out;
};
/* decides if $...$ is maths or money */
const dollar = (a, prev, next) => {
  if (!a || /^\s|\s$/.test(a) || /\d/.test(next || '') || /[\w$]/.test(prev || '')) return false;
  if (/[\\^_{}=<>]/.test(a)) return true;
  if (/^[-+\d.,\s%×]+$/.test(a)) return true;   // $1.33$ is maths; "$5 & $10" ends with a space, & "$5-$10" is followed by a digit
  return /^[-+]?[\d.]*\s*[A-Za-z]('|\d)?$/.test(a) || /^[A-Za-z\d\s()+\-*/.,|!'°]{1,40}$/.test(a) && !/[A-Za-z]{4,}/.test(a);
};

/* ---------- code colours ---------- */
const KW = {
  py: 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self',
  js: 'async await break case catch class const continue debugger default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield interface type enum implements public private readonly',
  sql: 'select from where and or not null insert into values update set delete create table database use show describe desc alter add drop primary key foreign references join left right inner outer full natural on group by order having limit distinct as between like in is union all count sum avg min max int integer varchar char date decimal float default unique check index view if exists asc commit rollback grant revoke case when then else end mod round ucase lcase upper lower mid substr substring length instr ltrim rtrim trim curdate now month year day dayname monthname power',
  c: 'auto bool break case catch char class const constexpr continue default delete do double else enum explicit extern false final float for friend goto if implements import include inline instanceof int interface long namespace new null nullptr operator override package private protected public register return short signed sizeof static std string struct super switch template this throw throws true try typedef typename union unsigned using var virtual void volatile while func let guard defer extension protocol self fn mut pub impl use mod match trait where range map chan go',
  sh: 'if then else elif fi for while do done case esac function in return export local echo cd ls cat grep sed awk sudo apt npm pip git mkdir rm cp mv chmod curl wget exit set source'
};
const LANG = { python: 'py', py: 'py', python3: 'py', ipython: 'py', javascript: 'js', js: 'js', jsx: 'js', ts: 'js', tsx: 'js', typescript: 'js', node: 'js', json: 'js', sql: 'sql', mysql: 'sql', sqlite: 'sql', c: 'c', cpp: 'c', 'c++': 'c', csharp: 'c', cs: 'c', java: 'c', kotlin: 'c', swift: 'c', go: 'c', rust: 'c', php: 'c', dart: 'c', bash: 'sh', sh: 'sh', shell: 'sh', zsh: 'sh', terminal: 'sh', html: 'html', xml: 'html', svg: 'html', css: 'css', scss: 'css' };
export const NAMES = { py: 'Python', js: 'JavaScript', sql: 'SQL', html: 'HTML', css: 'CSS', sh: 'Shell' };
export const langOf = l => LANG[(l || '').toLowerCase().trim().split(/[\s{,:]/)[0]] || '';
const sp = (c, t) => '<i class="' + c + '">' + esc(t) + '</i>';
export const paint = (code, lang) => {
  const L = langOf(lang); if (!L || code.length > 40000) return esc(code);
  if (L === 'html') return esc(code).replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w:-]+)|([\w:-]+)(=)(&quot;[\s\S]*?&quot;|&#39;[\s\S]*?&#39;)/g, (m, c, a, t, n, e, v) => c ? '<i class="cm">' + c + '</i>' : t ? a + '<i class="kw">' + t + '</i>' : '<i class="fn">' + n + '</i>' + e + '<i class="st">' + v + '</i>');
  if (L === 'css') return esc(code).replace(/(\/\*[\s\S]*?\*\/)|([\w-]+)(\s*:)(?=[^{}]*[;}])|(#[0-9a-f]{3,8}\b|\b\d[\d.]*(?:px|em|rem|%|s|ms|vh|vw|deg)?)/gi, (m, c, p, s, n) => c ? '<i class="cm">' + c + '</i>' : p ? '<i class="kw">' + p + '</i>' + s : '<i class="nm">' + n + '</i>');
  const kw = new Set(KW[L].split(' ')), ci = L === 'sql';
  const re = L === 'py' ? /(#[^\n]*)|((?:\b[rbfuRBFU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\w.]*)|([A-Za-z_]\w*)(?=(\s*\()?)/g
    : L === 'sql' ? /(--[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"?|'(?:''|[^'])*'?|`[^`]*`?)|(\b\d[\w.]*)|([A-Za-z_]\w*)(?=(\s*\()?)/g
      : L === 'sh' ? /((?:^|(?<=\s))#[^\n]*)|("(?:\\.|[^"\\])*"?|'[^']*'?)|(\b\d[\w.]*)|([A-Za-z_][\w-]*)(?=(\s*\()?)/g
        : /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|^\s*#\s*(?:include|define)[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?)|(\b\d[\w.]*)|([A-Za-z_$][\w$]*)(?=(\s*\()?)/gm;
  let o = '', i = 0, m;
  while ((m = re.exec(code))) {
    o += esc(code.slice(i, m.index)); i = re.lastIndex;
    if (m[1]) o += sp('cm', m[1]); else if (m[2]) o += sp('st', m[2]); else if (m[3]) o += sp('nm', m[3]);
    else o += kw.has(ci ? m[4].toLowerCase() : m[4]) ? sp('kw', m[4]) : m[5] ? sp('fn', m[4]) : esc(m[4]);
    if (re.lastIndex === m.index) re.lastIndex++;
  }
  return o + esc(code.slice(i));
};

/* ---------- inline text ---------- */
const TAGS = /&lt;(\/?)(br|sub|sup|u|b|i|strong|em|kbd|mark|s|small)\s*(\/?)&gt;/gi;
export const inline = (t, ctx = {}) => {
  /* the list of kept pieces is shared with the texts of links inside (ctx.keep), so a code word in a link text is found again.
     The two marker letters are taken out of the text first: with them a text could point at other pieces & break an attribute open */
  const keep = ctx.keep || Object.assign([], { raw: [] }), put = (h, r = '') => { keep.raw[keep.length] = r; return '\u0001' + (keep.push(h) - 1) + '\u0002'; }, /* an address gets back the letters as they were typed, never the HTML of a kept piece */ back = u => u.replace(/\u0001(\d+)\u0002/g, (m, n) => keep.raw[+n] || '');
  if (!ctx.keep) t = t.replace(/[\u0001\u0002]/g, '');
  t = t.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (m, a, c) => put('<code>' + esc(c.replace(/^ (.*) $/, '$1')) + '</code>', m));
  t = t.replace(/\\\(([\s\S]+?)\\\)/g, (m, a) => put(math(a, false), m)).replace(/\\\[([\s\S]+?)\\\]/g, (m, a) => put(math(a, true), m)).replace(/\$\$([\s\S]+?)\$\$/g, (m, a) => put(math(a, true), m));
  t = t.replace(/(^|[^\\])\$([^$\n]{1,400}?[^\\$\n]|[^$\s\\])\$(?=(.?))/g, (m, p, a, n) => dollar(a, p, n) ? p + put(math(a, false), '$' + a + '$') : m);
  t = t.replace(/\\([\\`*_{}\[\]()#+\-.!$|~>])/g, (m, c) => put(esc(c), c));
  t = t.replace(/!?\[([^\[\]\n]*(?:\[[^\]\n]*\][^\[\]\n]*)?)\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+["'(][^\n)]*["')])?\s*\)/g, (m, a, u) => { const s = safeUrl(back(u)); return s ? put('<a href="' + esc(s) + '" target="_blank" rel="noopener noreferrer">' + inline(a || hostOf(s), { noLink: 1, keep }) + '</a>') : a; });
  if (!ctx.noLink) t = t.replace(/(^|[\s(<])(https?:\/\/[^\s<>()\u0001]+(?:\([^\s<>()]*\)[^\s<>()\u0001]*)?)/g, (m, p, u) => { const tail = (/[.,;:!?'"\u201d\]]+$/.exec(u) || [''])[0]; u = tail ? u.slice(0, -tail.length) : u; return p + put('<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.length > 60 ? hostOf(u) + '/\u2026' : u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a>') + tail; });
  if (ctx.src && ctx.src.length) t = t.replace(/\s?(?:\[|\u3010)\s*(\d{1,2}(?:\s*[,&]\s*\d{1,2})*)(?:\u2020[^\]\u3011]*)?\s*(?:\]|\u3011)(?!\()/g, (m, a) => { const n = a.split(/\s*[,&]\s*/).map(Number).filter(x => ctx.src[x - 1]); return n.length ? put(n.map(x => '<a class="cite" href="' + esc(safeUrl(String(ctx.src[x - 1].u || '').replace(/[\u0001\u0002]/g, '')) || '#') + '" target="_blank" rel="noopener noreferrer" aria-label="Source ' + x + '">' + x + '</a>').join('')) : m; });
  t = esc(t).replace(TAGS, (m, a, n) => n.toLowerCase() === 'br' ? '<br>' : '<' + a + n.toLowerCase() + '>');
  t = t.replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, '<strong><em>$1</em></strong>').replace(/\*\*(?=\S)([\s\S]*?\S)\*\*(?!\*)/g, '<strong>$1</strong>').replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?!\w)/g, '$1<strong>$2</strong>');
  t = t.replace(/(^|[^*\w])\*(?=[^\s*])([^*]*?[^\s*])\*(?![*\w])/g, '$1<em>$2</em>').replace(/(^|[^\w_])_(?=[^\s_])([^_]*?[^\s_])_(?![\w_])/g, '$1<em>$2</em>').replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<s>$1</s>');
  t = t.replace(/\n/g, '<br>');
  /* close tags that the text left open */
  for (const n of ['sub', 'sup', 'u', 'b', 'i', 'strong', 'em', 'kbd', 'mark', 's', 'small']) { const a = (t.match(new RegExp('<' + n + '>', 'g')) || []).length, b = (t.match(new RegExp('</' + n + '>', 'g')) || []).length; if (a > b) t += ('</' + n + '>').repeat(a - b); else if (b > a) t = ('<' + n + '>').repeat(b - a) + t; }
  for (let i = 0; i < 4 && t.includes('\u0001'); i++) t = t.replace(/\u0001(\d+)\u0002/g, (m, n) => keep[+n] || '');
  return t;
};

/* ---------- blocks: the text is cut into top-level blocks, so that live typing redraws only the last one ---------- */
const FENCE = /^( {0,12})(`{3,}|~{3,})([^\n`]*)$/, ITEM = /^(\s*)([-*+\u2022\u25e6\u25aa]|\d{1,4}[.)])(\s+)(.*)$/, HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/, HEAD = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/, TDEL = /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/;
const isMathOpen = l => /^\s*(\$\$|\\\[)/.test(l);
export const split = text => {
  const L = text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n'), B = []; let i = 0;
  const push = (k, a, b, x) => B.push(Object.assign({ k, s: L.slice(a, b).join('\n') }, x));
  while (i < L.length) {
    const l = L[i]; if (!l.trim()) { i++; continue; }
    let m = FENCE.exec(l);
    if (m) { const a = i, ind = m[1].length, f = m[2]; i++; const st = i; while (i < L.length && !(new RegExp('^ {0,' + (ind + 3) + '}' + (f[0] === '`' ? '`' : '~') + '{' + f.length + ',}\\s*$')).test(L[i])) i++; const closed = i < L.length; B.push({ k: 'code', s: L.slice(a, closed ? i + 1 : i).join('\n'), lang: m[3].trim(), code: L.slice(st, i).map(x => x.slice(0, ind).trim() ? x : x.slice(ind)).join('\n'), open: !closed }); i++; continue; }
    if (isMathOpen(l)) {
      const d = /^\s*\$\$/.test(l), end = d ? /\$\$\s*[.,;]?\s*$/ : /\\\]\s*[.,;]?\s*$/, a = i, one = l.replace(/^\s*(\$\$|\\\[)/, ''); let ok = end.test(one) && one.trim().length > 2;
      if (!ok) { let j = i + 1; while (j < L.length && !end.test(L[j]) && j - i < 60) j++; ok = j < L.length && end.test(L[j]); if (ok) i = j; }
      if (ok) { const raw = L.slice(a, i + 1).join('\n').trim().replace(/[.,;]\s*$/, ''); B.push({ k: 'math', s: raw, tex: raw.replace(/^(\$\$|\\\[)/, '').replace(/(\$\$|\\\])$/, '') }); i++; continue; }
      i = a;
    }
    if ((m = HEAD.exec(l))) { B.push({ k: 'h', s: l, n: m[1].length, t: m[2] }); i++; continue; }
    if (HR.test(l) && !(ITEM.exec(l) && /[^\s*_-]/.test(l))) { B.push({ k: 'hr', s: l }); i++; continue; }
    if (/^ {0,3}>/.test(l)) { const a = i; while (i < L.length && (/^ {0,3}>/.test(L[i]) || (L[i].trim() && !FENCE.test(L[i]) && !HEAD.test(L[i]) && !ITEM.test(L[i])))) i++; push('quote', a, i); continue; }
    if (l.includes('|') && i + 1 < L.length && TDEL.test(L[i + 1]) && L[i + 1].includes('-') && (L[i + 1].includes('|') || l.trim().startsWith('|'))) { const a = i; i += 2; while (i < L.length && L[i].trim() && L[i].includes('|')) i++; push('table', a, i); continue; }
    if (ITEM.test(l)) {
      const a = i, base = ITEM.exec(l)[1].length; i++;
      while (i < L.length) {
        const x = L[i]; if (!x.trim()) { let j = i + 1; while (j < L.length && !L[j].trim()) j++; if (j < L.length && (/^\s{2,}\S/.test(L[j]) || (ITEM.test(L[j]) && sameKind(l, L[j], base)))) { i = j; continue; } break; }
        const ind = /^\s*/.exec(x)[0].length; if (HEAD.test(x) || (HR.test(x) && !ITEM.test(x)) || (ind <= base && (FENCE.test(x) || /^\s*>/.test(x) || isMathOpen(x)))) break;
        if (ind <= base && ITEM.test(x) && !sameKind(l, x, base)) break;
        const fm = FENCE.exec(x); if (fm) { i++; while (i < L.length && !(new RegExp('^\\s*' + (fm[2][0] === '`' ? '`' : '~') + '{' + fm[2].length + ',}\\s*$')).test(L[i])) i++; i++; continue; }
        i++;
      }
      push('list', a, Math.min(i, L.length)); continue;
    }
    const a = i; i++;
    while (i < L.length && L[i].trim() && !FENCE.test(L[i]) && !HEAD.test(L[i]) && !HR.test(L[i]) && !/^ {0,3}>/.test(L[i]) && !isMathOpen(L[i]) && !(ITEM.test(L[i]) && !/^\s*\d{2,}[.)]/.test(L[i])) && !(L[i].includes('|') && i + 1 < L.length && TDEL.test(L[i + 1]) && L[i + 1].includes('|'))) i++;
    push('p', a, i);
  }
  return B;
};
const sameKind = (a, b, base) => { const x = ITEM.exec(a), y = ITEM.exec(b); return !!x && !!y && y[1].length >= base && (y[1].length > base || /\d/.test(x[2]) === /\d/.test(y[2])); };

const list = (s, ctx) => {
  const L = s.split('\n'), first = ITEM.exec(L[0]), base = first[1].length, ol = /\d/.test(first[2]), items = []; let cur = null;
  for (const l of L) {
    const m = ITEM.exec(l), ind = /^\s*/.exec(l)[0].length;
    if (m && ind <= base + 1 && !(cur && cur.fence)) { cur = { l: [m[4]], pad: m[1].length + m[2].length + Math.min(m[3].length, 4), fence: FENCE.test(m[4]) ? 1 : 0 }; items.push(cur); continue; }
    if (!cur) continue; const x = l.slice(0, cur.pad).trim() ? l.replace(/^\s+/, '') : l.slice(cur.pad); if (FENCE.test(l)) cur.fence = !cur.fence; cur.l.push(x);
  }
  const li = items.map(it => {
    let t = it.l.join('\n').replace(/\s+$/, ''), box = ''; const k = /^\[([ xX])\]\s+/.exec(t); if (k) { t = t.slice(k[0].length); box = '<button type="button" class="box' + (k[1] === ' ' ? '' : ' on') + '" data-act="tick" role="checkbox" aria-checked="' + (k[1] !== ' ') + '" aria-label="' + esc(t.split('\n')[0].replace(/[*_`~]/g, '').slice(0, 80)) + '"></button>'; }
    const B = split(t); let h = ''; B.forEach((b, i) => { h += b.k === 'p' && (i === 0 || B.length === 1) ? '<span class="lt">' + inline(b.s, ctx) + '</span>' : render(b, ctx); });
    return '<li' + (box ? ' class="task"' : '') + '>' + box + '<div>' + h + '</div></li>';
  }).join('');
  const st = ol ? parseInt(first[2], 10) : 0; return ol ? '<ol' + (st !== 1 ? ' start="' + st + '" style="counter-reset:n ' + (st - 1) + '"' : '') + '>' + li + '</ol>' : '<ul>' + li + '</ul>';
};
export const cells = r => { r = r.trim().replace(/^\|/, '').replace(/\|$/, ''); const o = []; let c = '', code = 0, mth = 0; for (let i = 0; i < r.length; i++) { const x = r[i]; if (x === '\\' && r[i + 1] === '|') { c += '|'; i++; continue; } if (x === '`') code ^= 1; if (x === '$') mth ^= 1; if (x === '|' && !code && !(mth && /\$/.test(r.slice(i)) && !/\|\s*$/.test(r.slice(0, i + 1).trim() + ' '))) { o.push(c.trim()); c = ''; } else c += x; } o.push(c.trim()); return o; };
const table = (s, ctx) => {
  const R = s.split('\n'), H = cells(R[0]), al = cells(R[1]).map(c => /^:.*:$/.test(c) ? 'center' : /:$/.test(c) ? 'right' : '');
  /* a row with more cells than the head keeps all of them (models count wrongly) */
  const T = [H, ...R.slice(2).map(cells)], n = Math.min(12, Math.max(...T.map(r => r.length))), big = R.length > 4 || n > 2 && R.length > 3, num = x => /\d/.test(x) && !/[A-Za-z]{4,}/.test(x), nice = big && H.some((_, i) => i && T.slice(1).filter(x => num(x[i] || '')).length > (T.length - 1) * 0.65);
  /* a very long table: the first 200 rows are drawn, a button shows the rest (1,500 rows took a minute) */
  const MANY = 200, lot = T.length > MANY + 1 && !ctx.all, row = (r, tag) => '<tr>' + Array.from({ length: n }, (_, i) => '<' + tag + (tag === 'th' && R.length > 4 ? ' data-act="tsort" tabindex="0"' : '') + (al[i] ? ' style="text-align:' + al[i] + '"' : '') + '>' + inline(r[i] || '', ctx) + '</' + tag + '>').join('') + '</tr>';
  return '<div class="tbl"><div class="tw"><table><thead>' + row(H, 'th') + '</thead><tbody>' + T.slice(1, lot ? MANY + 1 : undefined).map(r => row(r, 'td')).join('') + '</tbody></table></div>' + (lot ? '<button type="button" class="allrows" data-act="tall" data-md="' + esc(s) + '">Show all ' + (T.length - 1).toLocaleString('en-GB') + ' rows</button>' : '') + (big ? '<div class="tact"><button type="button" data-act="tcopy">Copy</button><button type="button" data-act="txls">Excel</button>' + (nice ? '<button type="button" data-act="tchart">Chart</button>' : '') + '</div>' : '') + '</div>';
};
export const tableAll = s => table(s, { all: 1 });
export const render = (b, ctx = {}) => {
  /* quotes in quotes & lists in lists: after 24 levels the rest is drawn as plain lines (3,000 ">" in a row broke the drawing, & 400 levels of lists took seconds) */
  if (b.k === 'list' || b.k === 'quote') { if ((ctx.deep || 0) > 24) return '<p>' + inline(b.s.slice(0, 20000), ctx) + '</p>'; ctx = Object.assign({}, ctx, { deep: (ctx.deep || 0) + 1 }); }
  if (b.k === 'p') return '<p>' + inline(b.s.replace(/^\s+/gm, ''), ctx) + '</p>';
  if (b.k === 'h') { const n = Math.min(b.n + 1, 6); return '<h' + n + '>' + inline(b.t, ctx) + '</h' + n + '>'; }
  if (b.k === 'hr') return '<hr>'; if (b.k === 'math') return math(b.tex, true); if (b.k === 'list') return list(b.s, ctx); if (b.k === 'table') return table(b.s, ctx);
  if (b.k === 'quote') return '<blockquote>' + split(b.s.replace(/^ {0,3}> ?/gm, '')).map(x => render(x, ctx)).join('') + '</blockquote>';
  if (b.k === 'code') {
    const L = langOf(b.lang), name = NAMES[L] || b.lang.split(/[\s{]/)[0] || 'Text', word = (b.lang || '').toLowerCase().split(/[\s{]/)[0];
    if (word === 'math' || word === 'latex' || word === 'tex') { if (!b.open && !/\\documentclass|\\usepackage/.test(b.code)) return math(b.code.replace(/^\s*(\$\$|\\\[)|(\$\$|\\\])\s*$/g, ''), true); }
    if (/^(chart|quiz|cards|flashcards|mindmap|mermaid|diagram|calendar|ics)$/.test(word)) return '<div class="special" data-kind="' + word + '" data-open="' + (b.open ? 1 : 0) + '" data-raw="' + esc(b.code) + '"></div>';
    const run = !b.open && (L === 'py' || L === 'js' && !/^json/i.test(b.lang) || L === 'sql' || L === 'html');
    return '<figure class="code" data-lang="' + L + '" data-word="' + esc(word.slice(0, 20)) + '"><figcaption><span>' + esc(name) + '</span>' + (run ? '<button type="button" data-act="run">' + (L === 'html' ? 'Preview' : 'Run') + '</button>' : '') + '<button type="button" data-act="copycode">Copy</button>' + (b.open ? '' : '<button type="button" class="dots" data-act="morecode" aria-label="More for this program">\u2022\u2022\u2022</button>') + '</figcaption><pre tabindex="0"><code>' + paint(b.code, b.lang) + '</code></pre></figure>';
  }
  return '';
};
export const toHtml = (t, ctx) => split(t).map(b => render(b, ctx)).join('');

/* text for reading aloud & for copying as plain text */
const SIGN = { alpha: '\u03b1', beta: '\u03b2', gamma: '\u03b3', delta: '\u03b4', epsilon: '\u03b5', varepsilon: '\u03b5', zeta: '\u03b6', eta: '\u03b7', theta: '\u03b8', kappa: '\u03ba', lambda: '\u03bb', mu: '\u03bc', nu: '\u03bd', xi: '\u03be', pi: '\u03c0', rho: '\u03c1', sigma: '\u03c3', tau: '\u03c4', phi: '\u03c6', varphi: '\u03c6', chi: '\u03c7', psi: '\u03c8', omega: '\u03c9', Gamma: '\u0393', Delta: '\u0394', Theta: '\u0398', Lambda: '\u039b', Sigma: '\u03a3', Phi: '\u03a6', Psi: '\u03a8', Omega: '\u03a9', times: '\u00d7', div: '\u00f7', cdot: '\u00b7', pm: '\u00b1', mp: '\u2213', leq: '\u2264', le: '\u2264', geq: '\u2265', ge: '\u2265', neq: '\u2260', ne: '\u2260', approx: '\u2248', equiv: '\u2261', propto: '\u221d', infty: '\u221e', sum: '\u2211', prod: '\u220f', int: '\u222b', partial: '\u2202', nabla: '\u2207', to: '\u2192', rightarrow: '\u2192', longrightarrow: '\u2192', Rightarrow: '\u21d2', implies: '\u21d2', leftarrow: '\u2190', leftrightarrow: '\u2194', rightleftharpoons: '\u21cc', therefore: '\u2234', because: '\u2235', in: '\u2208', notin: '\u2209', cup: '\u222a', cap: '\u2229', subset: '\u2282', angle: '\u2220', perp: '\u22a5', circ: '\u00b0', degree: '\u00b0', ldots: '\u2026', dots: '\u2026', cdots: '\u2026', quad: ' ', qquad: ' ', left: '', right: '', displaystyle: '', limits: '' };
const UP = Object.fromEntries([...'0123456789+-=()ni'].map((c, i) => [c, [...'\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207a\u207b\u207c\u207d\u207e\u207f\u2071'][i]])), DOWN = Object.fromEntries([...'0123456789+-=()aeoxhklmnpst'].map((c, i) => [c, [...'\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208a\u208b\u208c\u208d\u208e\u2090\u2091\u2092\u2093\u2095\u2096\u2097\u2098\u2099\u209a\u209b\u209c'][i]]));
/* a formula as simple signs, for SMS & WhatsApp: \\frac{a}{b} becomes a/b, x^2 becomes x with a small 2 */
export const flat = s => { const part = x => /^[\w.\u00b0-\u03ff]+$/.test(x.trim()) ? x.trim() : '(' + x.trim() + ')', small = (T, sign) => (m, a, b) => { const x = (a === undefined ? b : a).trim(); return [...x].every(c => T[c]) ? [...x].map(c => T[c]).join('') : x.length === 1 && x === '\u00b0' ? x : sign + (x.length > 1 ? '(' + x + ')' : x); }; s = String(s).replace(/\\(?:ce|text|mathrm|mathbf|mathit|mathsf|operatorname|boxed|vec|hat|bar|overline)\s*\{([^{}]*)\}/g, '$1').replace(/\\[,;:! ]/g, ' ').replace(/\\\\/g, '\n').replace(/\\(?:begin|end)\{[^}]*\}/g, '').replace(/&/g, ''); for (let i = 0; i < 5; i++) s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, a, b) => part(a) + '/' + part(b)).replace(/\\sqrt\s*\{([^{}]*)\}/g, (m, a) => '\u221a' + part(a)).replace(/\\sqrt\[(\d)\]\s*\{([^{}]*)\}/g, (m, n, a) => (n === '3' ? '\u221b' : UP[n] + '\u221a') + part(a)).replace(/\\([A-Za-z]+)(\s?)/g, (m, w, sp) => /^([dt]?frac|sqrt)$/.test(w) ? m : w in SIGN ? SIGN[w] + (sp && /^[^\w\u0370-\u03ff\u00b0\u2211\u222b\u2202\u2207]$/.test(SIGN[w]) ? ' ' : '') : w + ' '); return s.replace(/\^(?:\{([^{}]*)\}|(\S))/g, small(UP, '^')).replace(/_(?:\{([^{}]*)\}|(\S))/g, small(DOWN, '_')).replace(/[{}]/g, '').replace(/ {2,}/g, ' ').trim(); };
const flatAll = t => t.replace(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g, (m, a, b) => flat(a || b)).replace(/\$([^$\n]{1,300})\$/g, (m, a, i, all) => dollar(a, all[i - 1], all[i + m.length]) ? flat(a) : m);
export const plain = t => split(t).map(b => b.k === 'code' ? b.code : b.k === 'math' ? flat(b.tex) : b.k === 'table' ? flatAll(b.s.split('\n').filter((x, i) => i !== 1).map(r => cells(r).join(', ')).join('\n')) : flatAll(b.k === 'h' ? b.t : b.s.replace(/^\s{0,3}>\s?/gm, ''))).join('\n\n').replace(/\*\*|__|~~|`/g, '').replace(/(^|[\s("\u201c])([*_])(?=\S)([^*_\n]*[^\s*_])\2(?=$|[\s).,;:!?"\u201d])/gm, '$1$3').replace(/^\s*[-*+]\s+/gm, '\u2022 ').replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s?\[\d{1,2}(,\s?\d{1,2})*\]/g, '').replace(/\\[()\[\]]/g, '');

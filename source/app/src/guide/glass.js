/* The picture at the top: a request leaves your shortcut, drops into the glass pocket, knocks at one free service after the other,
   & the answer comes back. All glass is calculated: every point is a small lens that bends the coloured light behind it, red less than blue. */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 R; uniform vec3 Y; uniform float D, T; uniform vec4 B[10], S[4], P, Q; uniform sampler2D W;
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float rnd(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float box(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
/* the shape of the pocket: five corners. s = the way along the edge, for the stitches */
float poly(vec2 p, vec2 b, out float s){
  vec2 v[5] = vec2[5](vec2(-b.x, -b.y), vec2(b.x, -b.y), vec2(b.x * .97, b.y * .44), vec2(0., b.y), vec2(-b.x * .97, b.y * .44)); float d = 1e9, g = 1., way = 0.; s = 0.;
  for (int i = 0; i < 5; i++) { vec2 q = v[(i + 1) % 5], e = q - v[i], w = p - v[i]; float l = length(e), t = clamp(dot(w, e) / dot(e, e), 0., 1.); vec2 c = w - e * t; float x = dot(c, c); if (x < d) { d = x; s = way + t * l; } way += l;
    bvec3 k = bvec3(p.y >= v[i].y, p.y < q.y, e.x * w.y > e.y * w.x); if (all(k) || all(not(k))) g = -g; }
  return g * sqrt(d); }
float pocket(vec2 p){ float s; return poly(p - P.xy, P.zw - 13., s) - 13.; }
float tile(vec2 p){ return box(p - Q.xy, vec2(Q.z - 15., Q.z - 15.)) - 15.; }
float disc(vec2 p){ float d = 1e5; for (int i = 0; i < 4; i++) d = min(d, length(p - S[i].xy) - S[i].z); return d; }
float drops(vec2 p){ float d = 1e5; for (int i = 0; i < 10; i++) if (B[i].z > .5) d = smin(d, length(p - B[i].xy) - B[i].z, 13.); return d; }
float scene(vec2 p){ return smin(min(min(pocket(p), tile(p)), disc(p)), drops(p), 24.); }
/* the light behind the glass: five colours that drift, lines of a request, small bubbles */
vec3 light(vec2 p){
  vec2 u = p / max(R.x, R.y) * 1.25; float t = T * .17; vec2 m = R / max(R.x, R.y) * 1.25; vec3 c = mix(vec3(.13, .13, .47), vec3(.30, .16, .58), smoothstep(0., m.y, u.y));
  vec2 a = m * vec2(.10 + .10 * sin(t), .52 + .12 * cos(t * 1.2)), b = m * vec2(.88 + .08 * cos(t * .9), .40 + .12 * sin(t * 1.1)), e = m * vec2(.72 + .12 * sin(t * .7), .98 + .06 * cos(t)), f = m * vec2(.22 + .1 * cos(t * .8), 1.02 + .05 * sin(t * 1.4)), g = m * vec2(.5 + .2 * sin(t * .5), .14 + .06 * cos(t));
  c = mix(c, vec3(.10, .72, .95), .88 * exp(-dot(u - a, u - a) * 11.)); c = mix(c, vec3(.93, .27, .70), .90 * exp(-dot(u - b, u - b) * 10.)); c = mix(c, vec3(1., .55, .20), .92 * exp(-dot(u - e, u - e) * 12.)); c = mix(c, vec3(.20, .36, .96), .85 * exp(-dot(u - f, u - f) * 9.)); c = mix(c, vec3(.36, .22, .84), .7 * exp(-dot(u - g, u - g) * 14.));
  float w = texture(W, vec2(p.x + 14. * sin(p.y * .012 + T * .3), p.y + T * 7.) / 512.).r; float quiet = smoothstep(Y.x - 30., Y.x + 30., p.y) * smoothstep(Y.y + 14., Y.y - 22., p.y) * smoothstep(Y.z - 70., Y.z + 30., p.x); c += vec3(.80, .90, 1.) * w * mix(.055, .27, quiet);
  for (int i = 0; i < 2; i++) { float z = i == 0 ? 74. : 47.; vec2 q = p + vec2(sin(T * .25 + p.y * .01) * 6., T * (i == 0 ? 9. : 14.)), k = floor(q / z), h = vec2(rnd(k + 3.7), rnd(k + 9.1)); float r = z * (.05 + .10 * rnd(k + 5.3)) * step(.55, rnd(k)); vec2 x = (fract(q / z) - .25 - .5 * h) * z; float l = length(x); if (r > 1.) { float n = l / r; c += vec3(1.) * (smoothstep(1.06, .96, n) * (.05 + .40 * n * n * n * n * n)) * .55; c += vec3(1.) * smoothstep(r * .34, 0., length(x + r * vec2(.36, .40))) * .6; } }
  return c; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y * D - gl_FragCoord.y) / D; float d = scene(p); vec3 c = light(p); const float E = 21.; vec2 L = normalize(vec2(-.5, -.86));
  /* soft shadow & a coloured glow on the ground */
  float sh = scene(p - vec2(3., 11.)); c *= 1. - .42 * smoothstep(20., -9., sh) * step(-1., d);
  if (d < 1.) {
    vec2 e = vec2(1.1, 0.), g = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx)); g = length(g) > 1e-4 ? normalize(g) : vec2(0.); float x = clamp(1. + d / E, 0., 1.), z = sqrt(max(1. - x * x, 0.)); vec3 n = normalize(vec3(g * x, z + .12)); float H = 30. + 42. * z; vec3 k;
    for (int i = 0; i < 3; i++) { vec3 r = refract(vec3(0., 0., -1.), n, 1. / (1.30 + .075 * float(i))); vec3 s = light(p + r.xy / max(-r.z, .3) * H); if (i == 0) k.r = s.r; else if (i == 1) k.g = s.g; else k.b = s.b; }
    float dt = tile(p), dp = pocket(p), dd = disc(p), db = drops(p), wt = smoothstep(5., -5., dt), wp = smoothstep(4., -4., dp) * (1. - wt), wd = smoothstep(4., -4., dd), wb = smoothstep(9., -7., db);
    /* the pocket: blue denim glass with gold thread & copper rivets */
    if (wp > 0.) { float s; vec2 q = p - P.xy; float a = poly(q, P.zw - 13., s) - 13.; vec3 j = mix(vec3(.17, .20, .74), vec3(.32, .18, .70), smoothstep(-P.w, P.w, q.y)) * (1. + .07 * sin((q.x + q.y) * 2.1)); k = mix(k, j, .60 * wp);
      float y = a + 13.5, f = fract(s / 12.5) - .5, th = smoothstep(2.5, 1.5, abs(y)) * smoothstep(.40, .33, abs(f)); vec3 y3 = mix(vec3(.80, .48, .12), vec3(1., .86, .47), .5 + .5 * clamp(-y * .6 + .25 * sin((f * 12.5 + y) * 3.4), -1., 1.)); k *= 1. - .35 * smoothstep(4.4, 1.5, abs(y - 1.2)) * smoothstep(.46, .36, abs(f)) * (1. - th) * wp; k = mix(k, y3, th * wp);
      for (int i = 0; i < 2; i++) { vec2 r = q - vec2(i == 0 ? -P.z + 16. : P.z - 16., -P.w + 16.); float l = length(r); vec3 m = mix(vec3(.42, .19, .08), vec3(1., .72, .48), smoothstep(6., -6., dot(r, -L) * -1. + (l > 3.6 ? 0. : 2.))); k = mix(k, m * (l > 3.2 && l < 4.3 ? .55 : 1.), smoothstep(7.4, 6.4, l) * wp); } }
    /* the card of the shortcut, with the star of the app */
    if (wt > 0.) { vec2 q = p - Q.xy; k = mix(k, vec3(.965, .972, 1.) - .10 * smoothstep(-Q.z, Q.z, q.y), .86 * wt); float u = pow(abs(q.x), .55) + pow(abs(q.y), .55); k = mix(k, mix(vec3(.28, .22, .85), vec3(.76, .20, .72), smoothstep(-16., 16., q.x + q.y)), smoothstep(4.9, 4.5, u) * wt); vec2 v = q - vec2(15., -14.); k = mix(k, vec3(.98, .56, .28), smoothstep(2.75, 2.35, pow(abs(v.x), .55) + pow(abs(v.y), .55)) * wt); k += vec3(.35, .75, .45) * Q.w * .30 * wt; }
    /* the services: clear buttons, amber when busy, green when they answer */
    if (wd > 0.) for (int i = 0; i < 4; i++) { float l = length(p - S[i].xy) - S[i].z; float w = smoothstep(3., -3., l); vec3 m = S[i].w > 0. ? vec3(1., .66, .16) : vec3(.20, .84, .48); k = mix(k, vec3(1.), .16 * w); k = mix(k, m, min(abs(S[i].w), 1.) * .62 * w); }
    /* the drops: white question, amber refusal, green answer */
    if (wb > 0.) { vec3 m = vec3(0.); float a = 0.; for (int i = 0; i < 10; i++) if (B[i].z > .5) { float w = exp(-max(length(p - B[i].xy) - B[i].z, 0.) * .28); m += w * (B[i].w < .5 ? vec3(.97, .99, 1.) : B[i].w < 1.5 ? vec3(1., .66, .16) : vec3(.22, .88, .52)); a += w; } k = mix(k, m / max(a, .001), .46 * wb); }
    /* light on the glass: a mirror picture of the room, two lamps & a bright rim */
    vec3 r = reflect(vec3(0., 0., -1.), n), room = mix(vec3(.30, .34, .75), vec3(1.), smoothstep(-.1, .9, dot(r.xy, L))) + vec3(.9, .35, .55) * smoothstep(.35, .95, dot(r.xy, vec2(.7, .7))) * .5; float F = .05 + .85 * pow(1. - n.z, 3.2); k = mix(k, room, F * .72);
    vec3 h1 = normalize(normalize(vec3(L * .95, .62)) + vec3(0., 0., 1.)), h2 = normalize(normalize(vec3(.62, .70, .5)) + vec3(0., 0., 1.)); k += pow(max(dot(n, h1), 0.), 70.) * .95 + pow(max(dot(n, h2), 0.), 90.) * vec3(1., .78, .86) * .38; float rim = smoothstep(1.7, .2, abs(d + 1.4)); k += rim * (.14 + .66 * pow(max(dot(g, L), 0.), 2.) + .32 * pow(max(dot(g, -L), 0.), 4.)); k -= .13 * smoothstep(.2, 1., x) * max(dot(g, -L), 0.);
    c = mix(c, k, smoothstep(.7, -.7, d));
  }
  c += (rnd(p + T) - .5) * .012; o = vec4(pow(clamp(c, 0., 1.), vec3(.97)), 1.);
}`;
const LINES = ['{ "prompt": "Explain gravity", "model": "auto" }', '  "temperature": 0.8,  "language": "Hindi"', '"choices": ["happy", "neutral", "angry"],', '  "search": true,  "timeout": 30', '{ "status": "ok", "model": "Gemma 4 26B" }', '  "tools": { "create_reminder": "text, time" }', '"json": { "name": "text", "age": "number" }', '  "text": "Rain falls because warm, moist air"', '{ "task": "picture", "shape": "wide" }', '  "memory": "my chat",  "seconds": 1.6'];
const words = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.scale(2, 2); x.fillStyle = '#fff'; x.font = '600 14px ui-monospace, "SF Mono", Menlo, monospace'; for (let i = 0; i < 16; i++) { const s = LINES[(i * 7) % LINES.length], dx = (i * 137) % 512; x.globalAlpha = i % 3 ? .75 : 1; for (const o of [0, -512]) x.fillText(s, dx + o, i * 32 + 21); } return c; };
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
export const glass = (hero, stage, say) => {
  const cv = hero.querySelector('canvas'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return false;
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader'); return x; }, pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); } catch (e) { console.warn('glass', e.message); return false; }
  gl.useProgram(pr); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, words()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const U = {}; for (const n of ['R', 'Y', 'D', 'T', 'B', 'S', 'P', 'Q']) U[n] = gl.getUniformLocation(pr, n);
  const names = [...stage.querySelectorAll('[data-s]')], card = stage.querySelector('[data-t]'), still = matchMedia('(prefers-reduced-motion: reduce)'); let G = null, round = null, t0 = 0, seen = true, raf = 0, last = 0, trail = [];
  const size = () => { const a = hero.getBoundingClientRect(), b = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(a.width * d); cv.height = Math.round(a.height * d); const x = b.left - a.left, y = b.top - a.top, w = b.width, cx = x + w / 2, step = Math.min(w / 4, 118), y3 = y + 276; G = { d, w: a.width, h: a.height, y0: matchMedia('(min-width:860px)').matches ? -99 : y, y1: y3 + 22, x0: x > 200 ? x : -999, tile: [cx, y + 34, 32], pocket: [cx, y + 157, 56, 60], disc: [0, 1, 2, 3].map(i => [cx + (i - 1.5) * step, y3, 25]) };
    gl.viewport(0, 0, cv.width, cv.height); names.forEach((n, i) => { n.style.left = (G.disc[i][0] - x) + 'px'; n.style.top = (y3 - y + 33) + 'px'; }); card.style.left = (cx - x + 44) + 'px'; card.style.top = '24px'; };
  /* one round: who is busy, who answers */
  const plan = () => { const o = [0, 1, 2, 3].sort(() => Math.random() - .5), miss = Math.random() < .25 ? 0 : Math.random() < .7 ? 1 : 2; const ev = []; let t = .5; ev.push({ k: 'in', a: t, b: t + 1 }); t += 1.35; for (let i = 0; i <= miss; i++) { const bad = i < miss; ev.push({ k: 'go', a: t, b: t + .85, s: o[i], from: i ? o[i - 1] : -1 }); t += .85; ev.push({ k: bad ? 'busy' : 'good', a: t, b: t + .7, s: o[i] }); t += bad ? .7 : .8; } ev.push({ k: 'back', a: t, b: t + .95, s: o[miss] }); t += .95; ev.push({ k: 'out', a: t, b: t + .9 }); t += .9; return { ev, end: t + 1.7, name: i => names[i].textContent }; };
  const path = t => { const { tile: q, pocket: p, disc: d } = G, c = [p[0], p[1] + 2]; let at = [q[0], q[1], 0, 0], S = [0, 0, 0, 0], glow = 0, msg = '';
    for (const e of round.ev) { if (t < e.a) break; const u = ease((t - e.a) / (e.b - e.a)); if (e.k === 'in') { at = [mix(q[0], c[0], u), mix(q[1], c[1], u), 15, 0]; msg = 'Your shortcut sends a Dictionary'; } if (e.k === 'go') { const s = d[e.s], f = e.from < 0 ? c : d[e.from], arc = e.from < 0 ? 0 : -58 * Math.sin(Math.PI * u); at = [mix(f[0], s[0], u), mix(f[1], s[1], u) + arc, 14, 0]; msg = 'Asking ' + round.name(e.s); } if (e.k === 'busy') { S[e.s] = Math.sin(Math.min(1, (t - e.a) * 2.4) * Math.PI / 2); at = [d[e.s][0] + 5 * Math.sin((t - e.a) * 42) * Math.exp(-(t - e.a) * 4), d[e.s][1], 13, 1]; msg = round.name(e.s) + ' is busy: next one'; } if (e.k === 'good') { S[e.s] = -u; at = [d[e.s][0], d[e.s][1], 14 + 3 * Math.sin(Math.PI * u), 2]; msg = round.name(e.s) + ' answers'; }
      if (e.k === 'back') { S[e.s] = -1 + .5 * u; at = [mix(d[e.s][0], c[0], u), mix(d[e.s][1], c[1], u), 15, 2]; } if (e.k === 'out') { S[round.ev[round.ev.length - 2].s] = -.5 * (1 - u); at = [mix(c[0], q[0], u), mix(c[1], q[1], u), 15 * (1 - .7 * ease((u - .75) * 4)), 2]; glow = ease((u - .7) * 3.4); msg = 'The answer is back in your shortcut'; } }
    const e = round.ev[round.ev.length - 1]; if (t > e.b) { at[2] = 0; glow = Math.max(0, 1 - (t - e.b) / 1.4); } return { at, S, glow, msg }; };
  const bub = Array.from({ length: 5 }, () => [Math.random(), Math.random() * 6, 3 + Math.random() * 5, .5 + Math.random()]);
  const draw = now => { raf = 0; if (!G) size(); if (!round) { round = plan(); t0 = now; trail = []; } let t = (now - t0) / 1000; if (t > round.end) { round = plan(); t0 = now; t = 0; trail = []; } if (still.matches) t = 1.2; const s = path(t), f = s.at, B = []; trail.unshift(f.slice()); if (trail.length > 24) trail.pop(); B.push(f); for (const [k, r] of [[5, .72], [10, .5], [16, .34]]) { const x = trail[Math.min(k, trail.length - 1)]; B.push([x[0], x[1], f[2] && x[2] ? x[2] * r : 0, f[3]]); }
    const p = G.pocket; bub.forEach(([x, ph, r, v]) => { const y = ((now / 1000 * .11 * v + ph) % 1); B.push([p[0] + (x - .5) * p[2] * 1.5 + 4 * Math.sin(now / 700 + ph), p[1] - p[3] - 2 - y * 25, r * Math.sin(Math.PI * y), 0]); }); while (B.length < 10) B.push([0, 0, 0, 0]);
    const wob = f[2] && Math.hypot(f[0] - p[0], f[1] - p[1]) < 34 ? Math.sin(now / 90) * 1.2 : 0; gl.uniform2f(U.R, G.w, G.h); gl.uniform3f(U.Y, G.y0, G.y1, G.x0); gl.uniform1f(U.D, G.d); gl.uniform1f(U.T, still.matches ? 9 : now / 1000); gl.uniform4fv(U.B, B.flatMap(b => [b[0], b[1], Math.max(0, b[2]), b[3]])); gl.uniform4fv(U.S, G.disc.flatMap((d, i) => [d[0], d[1], d[2] + (s.S[i] < 0 ? -s.S[i] * 1.6 : 0), s.S[i]])); gl.uniform4f(U.P, p[0], p[1], p[2] + wob, p[3] - wob); gl.uniform4f(U.Q, G.tile[0], G.tile[1], G.tile[2] + s.glow * 1.5, s.glow); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (s.msg && s.msg !== last) { last = s.msg; say(s.msg); } names.forEach((n, i) => { n.dataset.on = s.S[i] > .3 ? 'busy' : s.S[i] < -.3 ? 'good' : ''; }); if (seen && !still.matches) raf = requestAnimationFrame(draw); };
  const go = () => { if (!raf && seen) raf = requestAnimationFrame(draw); }; new ResizeObserver(() => { size(); trail = []; go(); }).observe(hero); new IntersectionObserver(e => { seen = e[0].isIntersecting && !document.hidden; go(); }).observe(hero); document.addEventListener('visibilitychange', () => { seen = !document.hidden; go(); }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); seen = false; hero.classList.remove('live'); });
  hero.classList.add('live'); go(); return { draw: ms => draw(ms), at: ms => { t0 = 0; draw(ms); } };
};

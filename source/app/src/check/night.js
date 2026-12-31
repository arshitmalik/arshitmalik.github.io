/* The glass clock at the top of "Daily check". The ring is a glass tube of 24 hours that fills with coloured liquid until the next recheck.
   Every bubble is one model: green works, amber is at its limit, red gives no answer, clear is switched off, violet is on trial.
   All glass is calculated: each point is a small lens that bends the coloured light behind it, red less than blue. */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 R; uniform vec4 Y, C; uniform float D, T, F, G; uniform int N; uniform vec4 B[44]; uniform sampler2D W;
const float TAU = 6.2831853;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/* joins two shapes like drops of water. d = distance, g = direction, e = how thick the glass is there */
void join(inout float d, inout vec2 g, inout float e, float d2, vec2 g2, float e2, float k){ float h = clamp(.5 + .5 * (d - d2) / k, 0., 1.); g = mix(g, g2, h); e = mix(e, e2, h); d = mix(d, d2, h) - k * h * (1. - h); }
float scene(vec2 p, out vec2 g, out float e){ vec2 q = p - C.xy; float l = max(length(q), .001), s = l - C.z, d = abs(s) - C.w; g = q / l * sign(s); e = C.w;
  for (int i = 0; i < N; i++) { vec2 v = p - B[i].xy; float m = max(length(v), .001), x = m - B[i].z; if (x < d + 16.) join(d, g, e, x, v / m, B[i].z, x < 12. && d < 12. ? 11. : .01); } return d; }
vec3 state(float s){ return s < .5 ? vec3(.05, .84, .38) : s < 1.5 ? vec3(1., .69, .17) : s < 2.5 ? vec3(1., .16, .22) : s < 3.5 ? vec3(.78, .82, .95) : vec3(.62, .38, 1.); }
vec3 liquid(float a){ float x = clamp(a, 0., .999) * 5.; vec3 c[6] = vec3[6](vec3(.20, 1., .92), vec3(.16, .62, 1.), vec3(.56, .32, 1.), vec3(1., .26, .74), vec3(1., .48, .26), vec3(1., .86, .34)); int i = int(x); return mix(c[i], c[i + 1], smoothstep(0., 1., fract(x))); }
/* the light behind the glass: a night sky with northern lights, & the first sun at the bottom */
vec3 light(vec2 p){
  vec2 u = p / max(R.x, R.y) * 1.25, m = R / max(R.x, R.y) * 1.25; float t = T * .16, y = u.y / m.y; vec3 c = mix(vec3(.055, .065, .26), vec3(.17, .09, .42), smoothstep(0., .8, y));
  float w = u.x * 5.2 + sin(u.y * 4.1 + t * 2.1) * 1.1 + sin(u.y * 9.3 - t * 1.3) * .35, v = pow(.5 + .5 * sin(w + t * 1.7), 2.2), h = exp(-pow((y - .30 - .07 * sin(u.x * 3. + t)) * 3.4, 2.));
  c += vec3(.04, .78, .56) * v * h * .80; c += vec3(.10, .42, .98) * pow(.5 + .5 * sin(w * .8 - t * 1.1 + 2.), 2.5) * exp(-pow((y - .50) * 3., 2.)) * .85;
  vec2 a = m * vec2(.92 + .06 * cos(t * .9), .60 + .08 * sin(t * 1.1)), b = m * vec2(.06 + .07 * sin(t), .84 + .05 * cos(t * 1.3)), e = m * vec2(.52 + .16 * sin(t * .6), 1.05);
  c = mix(c, vec3(.96, .22, .66), .92 * exp(-dot(u - a, u - a) * 11.)); c = mix(c, vec3(.42, .20, .96), .85 * exp(-dot(u - b, u - b) * 12.)); c = mix(c, vec3(1., .56, .22), .95 * exp(-pow(abs(u.x - e.x) * 1.5, 2.) - pow((u.y - e.y) * 4.6, 2.)));
  vec2 z = p / 23., k = floor(z), f = fract(z) - vec2(rnd(k), rnd(k + 5.1)) * .8 - .1; float st = step(.82, rnd(k + 9.7)) * smoothstep(.09, .0, length(f)) * (.35 + .65 * sin(T * (1. + rnd(k) * 2.) + rnd(k + 2.) * 6.)); c += vec3(.85, .92, 1.) * max(st, 0.) * smoothstep(.62, .15, y) * .8;
  float q = smoothstep(Y.x - 30., Y.x + 26., p.y) * smoothstep(Y.y + 10., Y.y - 24., p.y) * smoothstep(Y.z - 60., Y.z + 30., p.x); c += vec3(.80, .92, 1.) * texture(W, vec2(p.x + 12. * sin(p.y * .012 + T * .3), p.y + T * 6.) / 512.).r * mix(.03, .20, q);
  for (int i = 0; i < 2; i++) { float s = i == 0 ? 82. : 51.; vec2 x = p + vec2(sin(T * .25 + p.y * .01) * 6., T * (i == 0 ? 8. : 13.)), n = floor(x / s), j = vec2(rnd(n + 3.7), rnd(n + 9.1)); float r = s * (.04 + .08 * rnd(n + 5.3)) * step(.62, rnd(n)); vec2 g = (fract(x / s) - .25 - .5 * j) * s; float l = length(g); if (r > 1.) { float n1 = l / r; c += vec3(1.) * smoothstep(1.06, .96, n1) * (.04 + .36 * n1 * n1 * n1 * n1 * n1) * .5; c += vec3(1.) * smoothstep(r * .34, 0., length(g + r * vec2(.36, .40))) * .5; } }
  return c; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y * D - gl_FragCoord.y) / D, g, g0; float e, e0, d = scene(p, g, e); vec3 c = light(p); vec2 L = normalize(vec2(-.5, -.86)), q = p - C.xy; float l = length(q);
  /* it is darker inside the ring, so that the time is easy to read */
  c *= mix(1., .40, smoothstep(C.z - C.w + 3., C.z - C.w - 34., l)); float sh = scene(p - vec2(3., 11.), g0, e0); c *= 1. - .46 * smoothstep(18., -8., sh) * step(-1., d);
  float a = fract(atan(q.x, -q.y) / TAU + 1.), along = (F - a) * TAU * C.z, near = exp(-pow(max(abs(l - C.z) - C.w, 0.) / 26., 2.)); c += liquid(a) * near * .50 * smoothstep(-26., 6., along) * smoothstep(0., 46., a * TAU * C.z);   // the liquid shines on the sky
  if (d < 1.) {
    float E = max(e, 5.), x = clamp(1. + d / E, 0., 1.), z = sqrt(max(1. - x * x, 0.)); g = length(g) > 1e-4 ? normalize(g) : vec2(0.); vec3 n = normalize(vec3(g * x, z + .12)); float H = 22. + 40. * z; vec3 k;
    for (int i = 0; i < 3; i++) { vec3 r = refract(vec3(0., 0., -1.), n, 1. / (1.30 + .080 * float(i))); vec3 s = light(p + r.xy / max(-r.z, .3) * H); if (i == 0) k.r = s.r; else if (i == 1) k.g = s.g; else k.b = s.b; }
    float ring = abs(l - C.z) - C.w, wr = smoothstep(3., -3., ring);
    /* the liquid in the tube, with a small wave at its front & 24 marks for the hours */
    if (wr > 0.) { float r = (l - C.z) / C.w, front = along + 5. * cos(r * 1.5) + 2.2 * sin(T * 2.2 + r * 3.), wet = smoothstep(-1.2, 1.2, front) * smoothstep(1., .86, abs(r)); vec3 m = liquid(a + .012 * sin(T * .7 + a * 40.)); m *= .92 + .34 * (1. - r * r) + .09 * sin(a * 150. + T * 1.4 + r * 2.); k = mix(k, k * .52 + vec3(.02, .03, .12), wr * (1. - wet)); k = mix(k, m, wet * .94 * wr); k += vec3(1.) * exp(-pow(front - 1.5, 2.) / 5.) * .50 * wr * smoothstep(1., .7, abs(r));
      for (int i = 0; i < 9; i++) { float f = float(i), at = fract(rnd(vec2(f, 3.)) + T * (.004 + .006 * rnd(vec2(f, 8.)))); if (at < F - .01) { vec2 b = C.xy + (C.z + C.w * .55 * sin(T * .8 + f * 2.)) * vec2(sin(at * TAU), -cos(at * TAU)); float s = 1.3 + 2.2 * rnd(vec2(f, 5.)), w = length(p - b); k += vec3(1.) * smoothstep(s + .7, s - .3, w) * (.12 + .5 * smoothstep(s * .4, s, w)) * wet; } }
      float hr = abs(fract(a * 24. + .5) - .5) / 24. * TAU * C.z; k += vec3(1.) * smoothstep(1., .3, hr) * smoothstep(.96, .72, abs(r)) * step(.42, abs(r)) * .34 * wr; }
    /* the bubbles take the colour of their model */
    vec3 m = vec3(0.); float s = 0., top = 0.; for (int i = 0; i < N; i++) { float y = length(p - B[i].xy) - B[i].z; if (y < 9.) { float w = exp(-max(y, 0.) * .55) * smoothstep(9., -2., y); m += state(B[i].w) * w; s += w; if (float(i) == G) top = smoothstep(2., -3., y); } }
    if (s > 0.) { float w = min(s, 1.) * (1. - wr); k = mix(k, m / s, .70 * w); k += m / s * .24 * z * w; k += vec3(1.) * top * .20; }
    /* light on the glass: a mirror picture of the room, two lamps & a bright rim */
    vec3 r = reflect(vec3(0., 0., -1.), n), room = mix(vec3(.16, .24, .62), vec3(1.), smoothstep(-.1, .9, dot(r.xy, L))) + vec3(.95, .45, .30) * smoothstep(.35, .95, dot(r.xy, vec2(.55, .80))) * .6; float f = .05 + .85 * pow(1. - n.z, 3.2); k = mix(k, room, f * .70);
    vec3 h1 = normalize(normalize(vec3(L * .95, .62)) + vec3(0., 0., 1.)), h2 = normalize(normalize(vec3(.62, .70, .5)) + vec3(0., 0., 1.)); k += pow(max(dot(n, h1), 0.), 70.) * .98 + pow(max(dot(n, h2), 0.), 90.) * vec3(1., .80, .70) * .42; float rim = smoothstep(1.7, .2, abs(d + 1.4)); k += rim * (.14 + .66 * pow(max(dot(g, L), 0.), 2.) + .34 * pow(max(dot(g, -L), 0.), 4.)); k -= .12 * smoothstep(.2, 1., x) * max(dot(g, -L), 0.);
    c = mix(c, k, smoothstep(.7, -.7, d));
  }
  c += (rnd(p + T) - .5) * .012; o = vec4(pow(clamp(c, 0., 1.), vec3(.97)), 1.);
}`;
const words = L => { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.scale(2, 2); x.fillStyle = '#fff'; x.font = '600 14px ui-monospace, "SF Mono", Menlo, monospace'; for (let i = 0; i < 16; i++) { const s = L[(i * 7) % L.length], dx = (i * 137) % 512; x.globalAlpha = i % 3 ? .75 : 1; for (const o of [0, -512]) x.fillText(s, dx + o, i * 32 + 21); } return c; };

/* get() gives { part: 0 to 1, marbles: [{ id, r, s }] }. tap(id) is called when a bubble is touched */
export const clock = (hero, face, get, lines, tap) => {
  const cv = hero.querySelector('canvas'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader'); return x; }, pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'link'); } catch (e) { console.warn('glass', e.message); return null; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, words(lines)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const U = {}; for (const n of ['R', 'Y', 'C', 'D', 'T', 'F', 'G', 'N', 'B']) U[n] = gl.getUniformLocation(pr, n);
  const still = matchMedia('(prefers-reduced-motion: reduce)'); let S = null, M = [], seen = true, raf = 0, prev = 0, part = 0, pick = '', finger = null, scale = 1, slow = 0;
  const size = () => { const a = hero.getBoundingClientRect(), b = face.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2) * scale; cv.width = Math.round(a.width * d); cv.height = Math.round(a.height * d); const x = b.left - a.left, y = b.top - a.top, wide = matchMedia('(min-width:860px)').matches; S = { d, w: a.width, h: a.height, cx: x + b.width / 2, cy: y + b.height / 2, r: Math.min(b.width, b.height) / 2 - 15, tube: 14.5, top: wide ? 16 : Math.max(16, y - 46), foot: wide ? a.height - 16 : y + b.height + 48, left: wide ? Math.max(8, x - 90) : 8 }; gl.viewport(0, 0, cv.width, cv.height); };
  /* every bubble has its own way around the ring; they push each other softly, & a finger pushes them away */
  const fill = () => { const L = get().marbles.slice(0, 44), old = new Map(M.map(m => [m.id, m])); M = L.map((x, i) => { const o = old.get(x.id); if (o) { o.goal = x.r; o.s = x.s; o.i = i; return o; } const a = i / L.length * 6.283 + 1.2, far = S.r + S.tube + 30 + (i * 37 % 34); return { id: x.id, i, s: x.s, goal: x.r, r: .5, a, v: (i % 2 ? 1 : -.7) * (.018 + (i * 53 % 17) / 900), f: (i * 29 % 13) / 13 * 6, x: S.cx + Math.sin(a) * far, y: S.cy - Math.cos(a) * far, vx: 0, vy: 0, lane: i * 61 % 3 }; }); };
  const step = (dt, t) => {
    for (const m of M) { m.r += (m.goal * (m.id === pick ? 1.28 : 1) - m.r) * Math.min(1, dt * 5); m.a += m.v * dt * 6; const roomX = Math.min(S.w - S.cx, S.cx - S.left), side = Math.abs(Math.sin(m.a)), want = S.r + S.tube + m.r + 9 + m.lane * 17 + 9 * Math.sin(t * .6 + m.f), far = side > .001 ? Math.min(want, (roomX - m.r - 4) / side) : want, gx = S.cx + Math.sin(m.a) * Math.max(far, S.r + S.tube + m.r + 2), gy = S.cy - Math.cos(m.a) * Math.max(want, S.r + S.tube + m.r + 2);
      m.vx += (gx - m.x) * dt * 2.4; m.vy += (gy - m.y) * dt * 2.4; if (finger) { const dx = m.x - finger.x, dy = m.y - finger.y, l = Math.hypot(dx, dy) || 1; if (l < 74) { m.vx += dx / l * (74 - l) * dt * 22; m.vy += dy / l * (74 - l) * dt * 22; } } }
    for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || .01, o = a.r + b.r + 1 - l; if (o > 0) { const f = o * dt * 13 / l; a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f; } }
    for (const m of M) { const k = Math.exp(-dt * 2.6); m.vx *= k; m.vy *= k; m.x += m.vx * dt * 3; m.y += m.vy * dt * 3; const dx = m.x - S.cx, dy = m.y - S.cy, l = Math.hypot(dx, dy) || 1, near = S.r + S.tube + m.r - 3; if (l < near) { m.x = S.cx + dx / l * near; m.y = S.cy + dy / l * near; } m.x = Math.max(S.left + m.r, Math.min(S.w - m.r - 6, m.x)); m.y = Math.max(S.top + m.r, Math.min(S.foot - m.r, m.y)); }
  };
  const draw = now => {
    raf = 0; if (!S) size(); if (!M.length || M.length !== Math.min(44, get().marbles.length)) fill(); const dt = Math.min(.05, prev ? (now - prev) / 1000 : .016), t = now / 1000; if (prev && now - prev > 45) { if (++slow > 40 && scale > .55) { scale *= .8; slow = 0; size(); } } else slow = Math.max(0, slow - 1); prev = now; const goal = get().part;
    if (still.matches) { part = goal; if (!M.done) { for (let i = 0; i < 400; i++) step(.03, 9); M.done = 1; } } else { part += (goal - part) * Math.min(1, dt * 1.6); step(dt, t); }
    gl.uniform2f(U.R, S.w, S.h); gl.uniform4f(U.Y, S.top, S.foot, S.left > 8 ? S.left : -999, 0); gl.uniform4f(U.C, S.cx, S.cy, S.r, S.tube); gl.uniform1f(U.D, S.d); gl.uniform1f(U.T, still.matches ? 9 : t % 4000); gl.uniform1f(U.F, part); gl.uniform1f(U.G, M.findIndex(m => m.id === pick)); gl.uniform1i(U.N, M.length); if (M.length) gl.uniform4fv(U.B, M.flatMap(m => [m.x, m.y, m.r, m.s])); gl.drawArrays(gl.TRIANGLES, 0, 3); if (seen && !still.matches) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (!raf && seen) { prev = 0; raf = requestAnimationFrame(draw); } }, where = e => { const a = cv.getBoundingClientRect(); return { x: e.clientX - a.left, y: e.clientY - a.top }; };
  new ResizeObserver(() => { size(); go(); }).observe(hero); new IntersectionObserver(e => { seen = e[0].isIntersecting && !document.hidden; go(); }).observe(hero); document.addEventListener('visibilitychange', () => { seen = !document.hidden; go(); }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); seen = false; hero.classList.remove('live'); });
  hero.addEventListener('pointermove', e => { finger = where(e); }, { passive: true }); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) hero.addEventListener(n, () => { finger = null; });
  hero.addEventListener('click', e => { if (e.target.closest('a,button')) return; const w = where(e); let b = null, best = 16; for (const m of M) { const l = Math.hypot(m.x - w.x, m.y - w.y) - m.r; if (l < best) { best = l; b = m; } } if (b) tap(b.id); });
  hero.classList.add('live'); go(); return { select: id => { pick = id; go(); }, refresh: () => { if (S) { fill(); M.done = 0; } go(); }, draw: ms => draw(ms), get M() { return M; }, get S() { return S; } };
};

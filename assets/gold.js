/* The gold wall: one 3D candle chart that the homepage flies along. Plain WebGL2, no libraries. */
window.GoldWall = function GoldWall(canvas, options) {
  'use strict';
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is not available');
  const calm = options.calm, STEP = 1.32, HALF = .5, DEPTH = .17, FRONT = .52;

  /* ---------- shaders ---------- */
  const COMMON = `precision highp float;
uniform sampler2D noise;uniform vec3 eye;uniform vec4 focus;
vec3 film(vec3 c,vec2 px){c*=focus.w;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 return c+(fract(sin(dot(px,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;}`;
  const BAR_VS = `#version 300 es
in vec3 core,nrm;in vec3 ic,ih;in vec3 im;uniform mat4 vp;out vec3 N,W,L,H;flat out vec3 M;
void main(){float r=min(.055,min(ih.x,ih.y)*.55);L=core*(ih-r)+nrm*r;N=nrm;W=ic+L;H=ih;M=im;gl_Position=vp*vec4(W,1.);}`;
  const BAR_FS = `#version 300 es
${COMMON}
uniform sampler2D stamps;uniform vec2 key;uniform float time;in vec3 N,W,L,H;flat in vec3 M;out vec4 o;
float slab(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
/* a dark photo studio: one big softbox, one strip, a top bank and a cool kicker */
vec3 studio(vec3 r,float b){
 vec2 a=vec2(atan(r.x,max(r.z,-.999)+.0001),asin(clamp(r.y,-1.,1.)));
 vec3 c=mix(vec3(.012,.012,.014),vec3(.075,.073,.075),smoothstep(-.9,1.1,a.y));
 vec2 k=vec2(-.60+key.x,.42+key.y);
 float s=slab(a,k,vec2(.42,.42),.06+b);float grid=mix(1.,.86,step(.965,cos((a.x-k.x)*31.))*(1.-min(1.,b*5.)));
 c+=vec3(3.1,2.9,2.6)*s*grid*(.72+.55*(a.y-k.y));
 c+=vec3(2.3,2.15,1.95)*slab(a,vec2(.62+key.x,.40),vec2(.26,.40),.08+b)*(.7+.6*(a.y-.4));
 c+=vec3(2.1,2.05,2.)*slab(a,vec2(1.22,.12),vec2(.06,.75),.04+b);
 c+=vec3(1.3,1.25,1.2)*smoothstep(1.02-b,1.32+b,a.y);
 c+=vec3(.06,.5,.42)*slab(a,vec2(-1.62,-.1),vec2(.14,.8),.1+b);
 c+=vec3(.20,.13,.06)*smoothstep(-.25,-1.1,a.y);
 return c;}
vec4 cell(vec2 p){float i=M.y;vec2 g=vec2(mod(i,4.),floor(i/4.));vec2 u=(p/vec2(${HALF.toFixed(2)},1.25))*.5+.5;
 if(M.y<-.5||u.x<.01||u.x>.99||u.y<.01||u.y>.99)return vec4(0.);
 u=(g+vec2(u.x,1.-u.y))/vec2(4.,2.);vec2 e=vec2(1.2/1536.,1.2/1920.);
 float h=texture(stamps,u).r;
 return vec4(texture(stamps,u+vec2(e.x,0.)).r-texture(stamps,u-vec2(e.x,0.)).r,-(texture(stamps,u+vec2(0.,e.y)).r-texture(stamps,u-vec2(0.,e.y)).r),h,1.);}
void main(){
 float metal=M.x;vec3 n=normalize(N);vec3 V=normalize(eye-W);
 vec2 q=W.xy+W.z*vec2(.7,.3);
 vec3 w1=texture(noise,q*.055).rgb-.5,w2=texture(noise,q*.31+.4).rgb-.5,sc=texture(noise,q*vec2(2.6,.16)).rgb-.5,fine=texture(noise,q*2.1).rgb;
 float front=smoothstep(.9,.99,n.z);
 vec4 st=cell(L.xy)*front*step(.5,metal)*(1.-smoothstep(.02,.35,M.z));
 n=normalize(n+vec3(w1.xy*.16+w2.xy*.045+sc.xy*.018,0.)*(.35+.65*front));
 n=normalize(n+vec3(L.xy/H.xy*vec2(.10,.05),0.)*front);
 n=normalize(n-vec3(st.xy,0.)*2.6);
 float smudge=smoothstep(.45,.72,texture(noise,q*.17+.2).g);
 float b=mix(.05,.13,smudge)+fine.r*.03;b=mix(b,.42,st.z);b=mix(.16,b,metal);
 float nv=clamp(dot(n,V),0.,1.);vec3 R=reflect(-V,n);R=normalize(R+vec3((W.x-focus.x)*.035,(W.y-focus.y)*.05,0.));
 vec3 F0=mix(vec3(.10,.105,.115),vec3(1.,.70,.265),metal);vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*mix(.55,1.,metal);
 vec3 e=studio(R,b);
 vec3 dif=mix(vec3(.020,.021,.024),vec3(.34,.205,.055),metal)*(.12+.88*max(0.,dot(n,normalize(vec3(-.55+key.x,.7+key.y,.75)))));
 dif*=mix(1.,.45,metal)*(1.+st.z*1.5);
 vec3 c=e*F*mix(1.,.62,st.z)+dif;
 float side=smoothstep(.35,.95,abs(n.x)*(1.-front));c*=mix(1.,.42,side);
 c*=mix(.5,1.,smoothstep(${(FRONT - DEPTH).toFixed(2)}-.05,${(FRONT + DEPTH).toFixed(2)},W.z));
 float crease=1.-smoothstep(.0,.6,abs(st.x)+abs(st.y));c*=mix(.72,1.,crease);
 float d=length(W.xy-focus.xy)/focus.z;c*=mix(1.,.16,smoothstep(.45,1.5,d));
 if(M.z>.03){ /* molten: a bright core under a moving, cooling crust */
  float f1=texture(noise,q*.22+vec2(time*.021,-time*.034)).r,f2=texture(noise,q*.63+vec2(-time*.03,time*.017)).g;
  float crust=smoothstep(.30,.72,f1*.65+f2*.35);float edge=max(smoothstep(.35,1.,abs(L.x)/H.x)*.35,smoothstep(.55,1.,abs(L.y)/H.y)*.2);
  float T=clamp(M.z*1.18-(1.-M.z)*crust*1.1-crust*.62-edge*.55,0.,1.);
  vec3 g=vec3(.26,.030,.0)*smoothstep(.02,.34,T)+vec3(.95,.20,.004)*smoothstep(.20,.58,T)+vec3(1.25,.78,.07)*smoothstep(.50,.86,T)+vec3(1.1,1.35,.55)*smoothstep(.84,1.08,T);
  c*=1.-.9*smoothstep(.0,.22,T);c=c+g*smoothstep(.03,.16,M.z);}
 o=vec4(film(c,gl_FragCoord.xy),1.);}`;
  const WALL_VS = `#version 300 es
in vec2 p;in vec4 rect;in vec3 kind;uniform mat4 vp;out vec2 P,U,S;flat out vec3 K;out vec3 W;
void main(){float g=kind.x<.5?0.:kind.y;S=rect.zw;P=p*(S+g);U=p;K=kind;W=vec3(rect.xy+P,kind.x<.5?0.:.004*kind.x);gl_Position=vp*vec4(W,1.);}`;
  const WALL_FS = `#version 300 es
${COMMON}
uniform vec2 key;in vec2 P,U,S;flat in vec3 K;in vec3 W;out vec4 o;
void main(){
 if(K.x<.5){ /* plaster */
  vec2 q=W.xy;float a=texture(noise,q*.021).r,b=texture(noise,q*.13).g,c=texture(noise,q*.7).b;
  vec2 g=vec2(texture(noise,q*.35+.01).r-texture(noise,q*.35).r,texture(noise,q*.35+vec2(0.,.01)).r-texture(noise,q*.35).r);
  float rel=.85+.9*dot(g,vec2(-1.,1.));
  float d=length((W.xy-focus.xy)*vec2(.85,1.)+vec2(.18,-.22)*focus.z)/focus.z;
  float l=exp(-d*d*1.35);
  vec3 col=vec3(.066,.0645,.064)*(.62+.42*a+.22*b+.12*c)*rel*(l*1.25+.05);
  o=vec4(film(col,gl_FragCoord.xy),1.);return;}
 if(K.x<1.5){ /* soft shadow of a bar */
  vec2 d=abs(P)-S;float b=K.y;float a=(1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));o=vec4(0.,0.,0.,a*K.z);return;}
 if(K.x<2.5){ /* light line */
  float y=abs(P.y);float e=1.-smoothstep(.72,1.,abs(U.x));float a=(exp(-y*y*900.)*1.1+exp(-y*7.)*.20)*e*K.z;
  o=vec4(vec3(.30,.95,.82)*a+vec3(.6)*exp(-y*y*2600.)*e*K.z*.5,a*.4);return;}
 if(K.x>3.5){float g=length(U);o=vec4(vec3(.92,.36,.02)*pow(max(0.,1.-g),2.4)*K.z,.10*pow(max(0.,1.-g),2.)*K.z);return;} /* heat */
 /* warm light thrown back by the gold */
 float r=length(U);o=vec4(vec3(.42,.27,.09)*pow(max(0.,1.-r),2.)*K.z,0.);}`;
  const program = (vs, fs, names) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const bar = program(BAR_VS, BAR_FS, ['core', 'nrm', 'ic', 'ih', 'im']), wall = program(WALL_VS, WALL_FS, ['p', 'rect', 'kind']);

  /* ---------- geometry: a box with truly rounded edges ---------- */
  const g = [[-1, -1], [-.5, -1], [0, -1], [0, 1], [.5, 1], [1, 1]], mesh = [];
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
    const at = (i, j) => { const q = [0, 0, 0], k = [0, 0, 0]; q[ax] = s; k[ax] = s; q[(ax + 1) % 3] = g[i][0]; k[(ax + 1) % 3] = g[i][1]; q[(ax + 2) % 3] = g[j][0]; k[(ax + 2) % 3] = g[j][1]; const l = Math.hypot(...q); return [...k, q[0] / l, q[1] / l, q[2] / l]; };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); mesh.push(...(s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).flat()); }
  }
  const attribs = (buffer, data, list, stride, divisor) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); list.forEach(([loc, size, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, divisor); }); };
  const barVao = gl.createVertexArray(), barBuf = gl.createBuffer(); gl.bindVertexArray(barVao);
  attribs(gl.createBuffer(), new Float32Array(mesh), [[0, 3, 0], [1, 3, 12]], 24, 0); attribs(barBuf, null, [[2, 3, 0], [3, 3, 12], [4, 3, 24]], 36, 1);
  const wallVao = gl.createVertexArray(), wallBuf = gl.createBuffer(); gl.bindVertexArray(wallVao);
  attribs(gl.createBuffer(), new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), [[0, 2, 0]], 8, 0); attribs(wallBuf, null, [[1, 4, 0], [2, 3, 16]], 28, 1);

  /* ---------- textures ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const texture = (unit, source, repeat) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    if (source.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, source.size, source.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, source.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  };
  { /* tiling fractal noise, three independent channels */
    const n = 256, out = new Uint8Array(n * n * 4).fill(255);
    for (let ch = 0; ch < 3; ch++) {
      const sum = new Float32Array(n * n);
      for (let cells = 4, amp = 1; cells <= 128; cells *= 2, amp *= .55) {
        const lat = Float32Array.from({ length: cells * cells }, rnd), k = cells / n;
        for (let y = 0; y < n; y++) { const fy = y * k, iy = fy | 0, ty = (fy - iy) ** 2 * (3 - 2 * (fy - iy)), y0 = iy * cells, y1 = (iy + 1) % cells * cells; for (let x = 0; x < n; x++) { const fx = x * k, ix = fx | 0, tx = (fx - ix) ** 2 * (3 - 2 * (fx - ix)), jx = (ix + 1) % cells, a = lat[y0 + ix], b = lat[y1 + ix]; sum[y * n + x] += amp * ((a + (lat[y0 + jx] - a) * tx) * (1 - ty) + (b + (lat[y1 + jx] - b) * tx) * ty); } }
      }
      let lo = 9, hi = -9; for (const v of sum) { if (v < lo) lo = v; if (v > hi) hi = v; }
      sum.forEach((v, i) => { out[i * 4 + ch] = (v - lo) / (hi - lo) * 255; });
    }
    texture(0, { data: out, size: n }, true);
  }
  function stamps(words) {
    const c = document.createElement('canvas'); c.width = 1536; c.height = 1920; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 1536, 1920); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const mark = (cx, cy, r) => { x.lineWidth = r * .13; x.setLineDash([]); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.lineWidth = r * .1; x.setLineDash([r * .24, r * .2]); x.beginPath(); x.arc(cx, cy, r * .62, 0, 7); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(cx, cy, r * .24, 0, 7); x.fill(); };
    const fit = (text, cx, y, width, max, face) => { let s = max; do { x.font = face.replace('$', s); if (!x.font.includes('Archivo')) x.font = face.replace('$', s).replace('expanded ', ''); s -= 2; } while (x.measureText(text).width > width && s > 10); x.fillText(text, cx, y); };
    x.filter = 'blur(1.6px)'; x.fillStyle = x.strokeStyle = '#fff';
    words.forEach((w, i) => {
      const cx = i % 4 * 384 + 192, top = Math.floor(i / 4) * 960;
      if (!w) { mark(cx, top + 480, 62); return; }
      mark(cx, top + 178, 74);
      fit(w[0], cx, top + 520, 300, 150, 'expanded 800 $px Archivo, sans-serif');
      x.lineWidth = 5; x.strokeRect(cx - 146, top + 590, 292, 3);
      fit(w[1], cx, top + 690, 290, 60, 'expanded 700 $px Archivo, sans-serif');
      fit(w[2], cx, top + 868, 200, 100, 'expanded 800 $px Archivo, sans-serif');
    });
    if (!('filter' in x)) { /* older Safari: soften the edges by hand */ const s = document.createElement('canvas'); s.width = 768; s.height = 960; const y = s.getContext('2d'); y.drawImage(c, 0, 0, 768, 960); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, 1536, 1920); }
    texture(1, c, false);
  }
  stamps(options.words);

  /* ---------- the invented market. World units, never prices ----------
     It casts itself: the open candle is molten and still moving; once it closes, it sets. */
  const NOW = 14, SPAN = 16, OPEN = 3600, CAST = 105, scale = v => (v - 38) * .235;
  let age = 0, head = 0, slide = 0; const market = [];
  let mseed = 90210, drift = 0; const mr = () => (mseed = (mseed * 48271) % 2147483647) / 2147483647;
  function next() {
    const o = market.length ? market[market.length - 1].c : 30; drift = drift * .55 + (mr() - .5) * 13 + (50 - o) * .11;
    let c = Math.max(24, Math.min(76, o + drift)); if (Math.abs(c - o) < 1.8) c = o + (drift < 0 ? -2.2 : 2.2);
    market.push({ o, c, h: Math.max(o, c) + .8 + mr() * mr() * 11, l: Math.min(o, c) - .8 - mr() * mr() * 11, seed: mr() * 9 });
  }
  for (let i = 0; i <= SPAN; i++) next();
  market.forEach((m, i) => { m.at = 250 + i * CAST; m.span = i === SPAN ? OPEN : 520; }); head = slide = SPAN;
  const live = () => market[head];
  function forming(m, t) { /* visits its low and high before it closes, with small ticks */
    if (t >= 1) return [m.o, m.h, m.l, m.c];
    const stops = m.c >= m.o ? [m.o, m.l, m.h, m.c] : [m.o, m.h, m.l, m.c], q = t * 3, i = Math.min(2, Math.floor(q)), f = q - i, e = f * f * (3 - 2 * f);
    const tick = (Math.sin(t * 43 + m.seed) + Math.sin(t * 97 + m.seed * 3) * .6) * Math.min(1, t * 8) * (1 - t);
    const p = Math.max(m.l, Math.min(m.h, stops[i] + (stops[i + 1] - stops[i]) * e + tick)), seen = stops.slice(0, i + 1).concat(p);
    return [m.o, Math.max(...seen), Math.min(...seen), p];
  }
  function advance(dt) {
    age += dt; const m = live();
    if (age > m.at + m.span) { next(); head++; Object.assign(live(), { at: age, span: OPEN * (.8 + mr() * .5) }); if (market.length > 60) { market.splice(0, 30); head -= 30; slide -= 30; } }
    slide += (head - slide) * (1 - Math.exp(-dt / 420));
  }
  const heat = m => calm && m !== live() ? 0 : age < m.at + m.span ? 1 : Math.exp(-(age - m.at - m.span) / 1500);

  /* the lesson stretch: every seventh candle is a stamped bar */
  const FIRST = 24, lessons = [], bars = [], lines = [];
  { let y = 0; seed = 4242;
    for (let i = 0; i < 46; i++) {
      const k = (i - 5) / 7, stop = Number.isInteger(k) && k < 6;
      let c = stop ? y + 2.5 : y + (rnd() * 2.7 - 1.78); if (!stop && Math.abs(c - y) < .22) c = y - .34;
      const up = stop ? (k === 2 ? 1.75 : .22 + rnd() * .3) : .12 + rnd() * rnd() * 1.3, dn = stop ? .3 : .12 + rnd() * rnd() * 1.2;
      const e = [y, Math.max(y, c) + up, Math.min(y, c) - dn, c, stop ? k + 1 : 0]; lessons.push(e);
      if (stop) bars.push({ x: (FIRST + i) * STEP, y: y + 1.25 }); y = c;
      if (stop && (k === 2 || k === 3)) { const L = k === 2 ? c + .42 : c - .95; lines.push({ x: (FIRST + i - .4) * STEP, y: L, half: 3.4 * STEP }); for (let j = Math.max(0, i - 6); j < i; j++) { const b = lessons[j]; b[1] = Math.max(Math.max(b[0], b[3]) + .05, Math.min(b[1], L - .04)); } if (lessons[i - 5]) lessons[i - 5][1] = Math.max(lessons[i - 5][1], Math.min(L, lessons[i - 5][1] + 2)); }
    } }

  /* ---------- camera ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a + (b - a) * t, ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (6 * t - 15) + 10); };
  const spots = (tall, as) => [
    { x: (tall ? 12 : 10.6) * STEP, y: tall ? 3.1 : 2.7, d: tall ? 39 * Math.max(1, .46 / as) : 25 * Math.max(1, 1.56 / as), yaw: tall ? .3 : .44, pitch: -.09 },
    ...bars.map((b, i) => ({ x: b.x, y: b.y + (i === 2 ? .45 : 0), d: tall ? (i === 2 ? 12.4 : 11.2) : (i === 2 ? 10.6 : 9.4), yaw: [.42, -.4, .36, -.44, .3, .5][i], pitch: [-.05, -.1, -.14, -.06, -.08, -.04][i] })),
    { x: (FIRST + 33) * STEP, y: bars[5].y - 1, d: tall ? 46 : 32, yaw: -.62, pitch: -.1 }
  ];
  let place = 0, want = 0, zoom = 0, wantZoom = 0, px = 0, py = 0, aimX = 0, aimY = 0, vp = new Float32Array(16), eye = [0, 0, 0], ratio = 1, slow = 16;
  function render(now, dt) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2) * ratio, W = Math.round(w * dpr), H = Math.round(h * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const k = calm ? 1 : 1 - Math.exp(-dt / 130); place += (want - place) * k; zoom += (wantZoom - zoom) * (calm ? 1 : 1 - Math.exp(-dt / 320)); px += (aimX - px) * k * .5; py += (aimY - py) * k * .5;
    const tall = w / h < 1, s = spots(tall, w / h), i = Math.max(0, Math.min(s.length - 2, Math.floor(place))), f = calm ? Math.round(place - i) : ease((place - i - .1) / .8), A = s[i], B = s[i + 1], v = n => mix(A[n], B[n], f);
    const lift = Math.sin(Math.PI * f), wide = zoom * (tall ? 26 : 17);
    const d = v('d') + lift * (tall ? 7 : 5) + wide, breathe = calm ? 0 : Math.sin(now / 4300), yaw = v('yaw') + breathe * .035 + px * .13, pitch = v('pitch') + (calm ? 0 : Math.cos(now / 5700) * .015) + py * .07 + zoom * .08, look = [v('x'), v('y'), .4];
    eye = [look[0] + Math.sin(yaw) * Math.cos(pitch) * d, look[1] + Math.sin(pitch) * d, look[2] + Math.cos(yaw) * Math.cos(pitch) * d];
    const Z = unit(sub(eye, look)), X = unit(cross([0, 1, 0], Z)), Y = cross(Z, X), F = 1 / Math.tan(.262), as = w / h, n = .5, r = 140, sx = tall ? 0 : .34, sy = tall ? .35 : .02;
    const Vm = [X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, -dot(X, eye), -dot(Y, eye), -dot(Z, eye), 1], P = [F / as, 0, 0, 0, 0, F, 0, 0, -sx, -sy, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0];
    vp.fill(0); for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) for (let m = 0; m < 4; m++) vp[c * 4 + q] += P[m * 4 + q] * Vm[c * 4 + m];

    /* the clock stop turns the lamp like a sundial */
    const dial = Math.max(0, 1 - Math.abs(place - 5) * 1.6), hour = options.hour(), ang = (hour / 24) * Math.PI * 2, idle = calm ? 0 : Math.sin(now / 6100) * .05;
    const shx = mix(.5, -Math.sin(ang) * 2.1, dial) + idle - px * .3, shy = mix(-.72, -Math.max(.35, Math.abs(Math.cos(ang))) * 1.5, dial), keyX = mix(0, Math.sin(ang) * .5, dial) + idle * 2 + px * .34, keyY = mix(0, .12, dial) - py * .2;

    const inst = [], back = [], glow = [], reach = d * Math.tan(.262) * Math.max(1, as) * 1.9 + 4;
    const put = (x, o, hi, lo, c, id, hot = 0) => {
      if (Math.abs(x - look[0]) > reach) return; const up = c >= o ? 1 : 0, a = Math.min(o, c), b = Math.max(o, c), my = (a + b) / 2, hh = Math.max(.06, (b - a) / 2), wm = (hi + lo) / 2, wh = Math.max(.02, (hi - lo) / 2);
      inst.push(x, wm, FRONT, .05, wh, .05, up, -1, hot * .8, x, my, FRONT, HALF, hh, DEPTH, up, id ? id : hh > .3 ? 0 : -1, hot);
      if (hot > .02) glow.push(x, my, HALF + 3.1, hh + 3.1, 4, 0, hot * .55, x, my, HALF + .9, hh + .9, 4, 0, hot * .7);
      back.push(x + shx * FRONT, wm + shy * FRONT, .05, wh, 1, .13, .5, x + shx * FRONT, my + shy * FRONT, HALF, hh, 1, .26 + dial * .1, .82, x + shx * .12, my + shy * .12, HALF, hh, 1, .14, .55);
      if (up) glow.push(x - .5, my - .1, 1.5, hh + 1, 3, 0, Math.min(1, hh) * .15);
    };
    let price = null;
    if (place < 1.6) {
      if (calm) age = live().at + live().span * .62; else advance(dt);
      for (let j = Math.max(0, head - SPAN); j <= head; j++) {
        const m = market[j]; if (age < m.at) continue; const c = forming(m, (age - m.at) / m.span), f = Math.min(1, (j - slide + SPAN) * 1.2 + .001);
        if (f <= 0) continue; put((NOW + j - slide) * STEP, ...c.map(scale), 0, heat(m)); price = scale(c[3]);
      }
    }
    if (place > .1) lessons.forEach((c, j) => put((FIRST + j) * STEP, c[0], c[1], c[2], c[3], c[4]));
    const rays = [...(price === null ? [] : [{ x: 10 * STEP, y: price, half: 14 * STEP }]), ...lines].filter(l => Math.abs(l.x - look[0]) < reach + l.half).flatMap(l => [l.x, l.y, l.half, .001, 2, d > 20 ? .9 : .6, 1]);
    const sheet = new Float32Array([look[0], look[1], reach * 3, reach * 3, 0, 0, 0, ...glow, ...back, ...rays]);

    gl.viewport(0, 0, W, H); gl.clearColor(.02, .02, .022, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const span = d * .262 * (tall ? 1.25 : 1.9) + .6;
    for (const q of [wall, bar]) { gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniform1i(q.u.noise, 0); if (q.u.stamps) gl.uniform1i(q.u.stamps, 1); if (q.u.eye) gl.uniform3fv(q.u.eye, eye); if (q.u.key) gl.uniform2f(q.u.key, keyX, keyY); if (q.u.time) gl.uniform1f(q.u.time, calm ? 0 : now / 1000 % 3600); gl.uniform4f(q.u.focus, look[0], look[1], span, 1.12); }
    gl.disable(gl.DEPTH_TEST); gl.useProgram(wall.p); gl.bindVertexArray(wallVao); gl.bindBuffer(gl.ARRAY_BUFFER, wallBuf); gl.bufferData(gl.ARRAY_BUFFER, sheet, gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, sheet.length / 7);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(bar.p); gl.bindVertexArray(barVao); gl.bindBuffer(gl.ARRAY_BUFFER, barBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(inst), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 6, inst.length / 9);
    gl.disable(gl.CULL_FACE);
  }

  let frame = 0, visible = true, before = 0, birth = 0, lazy = false;
  const moving = now => Math.abs(want - place) > .002 || Math.abs(wantZoom - zoom) > .004 || (place < 1 && now - birth < 9000);
  const tick = now => {
    frame = 0; if (!visible || document.hidden) { before = 0; return; }
    const dt = before ? Math.min(80, now - before) : 16; if (!birth) birth = now; if (before && !calm && now - birth > 2500) { slow = slow * .95 + Math.min(120, now - before) * .05; if (slow > 34 && ratio > .55) { ratio *= .85; slow = 16; } else if (slow > 48) lazy = true; } before = now;
    render(now, dt); if (calm || (lazy && !moving(now))) before = 0; else frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake); addEventListener('resize', wake);
  return {
    go(p) { want = p; wake(); }, jump(p) { want = place = p; wake(); }, zoom(on) { wantZoom = on ? 1 : 0; wake(); }, aim(x, y) { aimX = x; aimY = y; },
    stamps, wake
  };
};

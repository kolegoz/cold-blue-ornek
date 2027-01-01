// Arka plandaki dal gölgeleri: televizyon videolarındaki gün ışığı temasının aynısı, canlı çizilir.
// Yakın dalın gölgesi keskin, uzaktakinin yumuşak. Kaydırınca hafif bir esinti olur. Ekran kartı desteklemezse yalnız düz zemin kalır.
window.Yaprak = (() => {
  const c = document.querySelector('.yaprak'), gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return { ciz() { } };
  const TAU = Math.PI * 2, PAY = 60, az = matchMedia('(prefers-reduced-motion:reduce)').matches, mix = (a, b, u) => a + (b - a) * u;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // [katman, x, y (ekran oranı), kayma x, kayma y, açı°, boy, kavis, yaprak boyu, tohum]   katman: 0 uzak, 1 orta, 2 yakın
  const GENIS = [
    [0, 0, 0, -60, -90, 38, 760, .35, 250, 1], [0, 1, 0, 70, -90, 142, 820, -.30, 250, 2], [0, 1, 1, 100, -120, 196, 520, .30, 235, 4], [0, 0, 1, -100, -150, -18, 480, .35, 235, 7],
    [1, 1, .30, 100, 0, 170, 470, -.38, 215, 21], [1, 0, .56, -100, 0, 14, 380, .42, 205, 22], [1, 0, 0, 330, -110, 70, 330, .35, 205, 25],
    [2, 1, 0, -150, -90, 118, 360, -.40, 195, 41], [2, 0, 1, -70, 30, -46, 330, .35, 185, 46]];
  const DAR = [
    [0, 0, 0, -70, -90, 58, 980, .35, 225, 1], [0, 1, 0, 70, -90, 130, 1050, -.25, 230, 2], [0, 1, .53, 90, 0, 190, 520, .35, 215, 4], [0, 0, .81, -80, 0, -22, 430, .40, 210, 7],
    [1, 1, .14, 110, 0, 168, 560, -.40, 195, 21], [1, 0, .40, -90, 0, 14, 360, .45, 185, 22], [1, 1, .85, 105, 0, 206, 360, .30, 185, 23],
    [2, 1, 0, 90, -70, 146, 400, -.40, 172, 41], [2, 0, .94, -60, 0, -34, 250, .35, 165, 46]];
  const RENK = { soguk: [.004, .016, .115, .66], sicak: [.40, .50, .78, .35] };

  const der = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, der(gl.VERTEX_SHADER, v)); gl.attachShader(p, der(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; };
  const pM = prog('layout(location=0)in vec3 a;uniform vec2 z;out float g;void main(){g=a.z;gl_Position=vec4((a.x+60.)/z.x*2.-1.,1.-(a.y+60.)/z.y*2.,0,1);}', 'in float g;out vec4 o;void main(){o=vec4(g);}');
  const pB = prog('out vec2 p;void main(){p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(p*2.-1.,0,1);}', `in vec2 p;out vec4 o;uniform sampler2D m;uniform vec2 z,e;uniform vec3 r;uniform vec4 k;uniform float q;
float d(vec2 u,float R,int c){float L=max(0.,log2(R*q*1.77/sqrt(30.))+.35),s=0.;for(int i=0;i<30;i++){float g=float(i)*2.39996,f=sqrt((float(i)+.5)/30.)*R;s+=textureLod(m,(u+vec2(cos(g),sin(g))*f)/z,L)[c];}return s/30.;}
float gr(vec2 v){return fract(52.9829189*fract(dot(v,vec2(.06711056,.00583715))));}
void main(){vec2 u=vec2(p.x*e.x+60.,z.y-(p.y*e.y+60.));float l=d(u,r.x,0)*d(u,r.y,1)*d(u,r.z,2),a=clamp((1.-l)*k.a+(gr(gl_FragCoord.xy)-.5)/255.,0.,1.);o=vec4(k.rgb*a,a);}`);
  const yer = {}; for (const [ad, p, L] of [['M', pM, ['z']], ['B', pB, ['m', 'z', 'e', 'r', 'k', 'q']]]) for (const n of L) yer[ad + n] = gl.getUniformLocation(p, n);
  const vb = gl.createBuffer(), va = gl.createVertexArray(), bos = gl.createVertexArray(), fb = gl.createFramebuffer(); let doku, buf = new Float32Array(240000);
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  let W = 0, H = 0, MW, MH, Q, U, dal = [];
  function kur() {
    const w = c.clientWidth, h = c.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; const genis = W / H > .85; U = Math.sqrt(W * H) / 1440 * (genis ? 1.12 : 1.06);
    const k = Math.min(1, Math.sqrt((genis ? 330000 : 170000) / (W * H))); c.width = Math.round(W * k); c.height = Math.round(H * k); Q = Math.min(1, Math.sqrt(900000 / (W * H))); MW = Math.round((W + 2 * PAY) * Q); MH = Math.round((H + 2 * PAY) * Q);
    if (doku) gl.deleteTexture(doku); doku = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, doku); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(MW, MH))), gl.RGBA8, MW, MH);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, doku, 0);
    dal = (genis ? GENIS : DAR).map(([k, fx, fy, ox, oy, ac, boy, kav, yb, t]) => {
      const r = rng(t * 7919), f = (a, b) => mix(a, b, r()) * TAU, b = { k, x: fx * W + ox * U, y: fy * H + oy * U, ac: ac * TAU / 360, boy: boy * U, kav, yb: yb * U, s: [[f(.05, .075), r() * TAU, .60], [f(.12, .17), r() * TAU, .28], [f(.27, .36), r() * TAU, .12]], A: mix(.045, .075, r()) * (k ? 1 : 1.15), bog: [] };
      const n = Math.max(4, Math.round(boy / (yb * .5))); for (let j = 0; j <= n; j++) {
        const u = (j + .55) / (n + .55), tip = j === n, B = j % 2; for (const yon of [-1, 1]) b.bog.push({ u, yon, lf: (B ? mix(.50, .72, r()) : mix(.88, 1.06, r())) * (.62 + .38 * Math.sin(Math.PI * (u * .72 + .16))), wf: B ? mix(.35, .62, r()) : mix(.80, 1.05, r()), sp: (tip ? .30 : B ? mix(.35, .6, r()) : mix(.85, 1.10, r())) * (1 - .28 * u), bk: mix(-.10, .55, r()), dg: r() * TAU, f: [f(.20, .34), r() * TAU, f(.42, .62), r() * TAU] });
      } return b;
    });
  }

  // sahnede tam, menüde daha hafif: fiyatlar her zaman önde
  const guc = () => { const u = Math.min(1, Math.max(0, (scrollY - (window.Sahne?.son || 0) - H * .25) / (H * .6))); return 1 - .42 * u * u * (3 - 2 * u); };
  let esinti = 0, sonY = scrollY, saat = 0;
  function sekil(t) {
    let n = 0; const ara = [], N = 18, M = 11, ruz = .55 + .45 * Math.sin(TAU * t * .033 - 1.2) + esinti;
    for (let k = 0; k < 3; k++) {
      const bas = n / 3, G = [.36, .26, .18][k], v = (x, y, g) => { buf[n++] = x; buf[n++] = y; buf[n++] = g; };
      for (const b of dal) {
        if (b.k !== k) continue; const sal = b.s.reduce((m, [f, p, g]) => m + g * Math.sin(f * t + p), 0) * b.A * (.75 + .5 * ruz) + esinti * .035, P = [[b.x, b.y, b.ac]]; let x = b.x, y = b.y; const ds = b.boy / N;
        for (let i = 1; i <= N; i++) { const u = i / N, an = b.ac + b.kav * u + sal * Math.pow(u, 1.15) * 2.2; x += Math.cos(an) * ds; y += Math.sin(an) * ds; P.push([x, y, an]); }
        const al = u => { const q = Math.min(N - .001, u * N), i = Math.floor(q), f = q - i, A = P[i], B = P[i + 1]; return [mix(A[0], B[0], f), mix(A[1], B[1], f), mix(A[2], B[2], f)]; };
        for (let i = 0; i < N; i++) { const A = P[i], B = P[i + 1], r0 = b.yb * (.020 - .013 * i / N), r1 = b.yb * (.020 - .013 * (i + 1) / N), nx = -Math.sin(A[2]) * r0, ny = Math.cos(A[2]) * r0, mx = -Math.sin(B[2]) * r1, my = Math.cos(B[2]) * r1; v(A[0] + nx, A[1] + ny, .05); v(A[0] - nx, A[1] - ny, .05); v(B[0] + mx, B[1] + my, .05); v(B[0] + mx, B[1] + my, .05); v(A[0] - nx, A[1] - ny, .05); v(B[0] - mx, B[1] - my, .05); }
        for (const g of b.bog) {
          const [bx, by, ba] = al(g.u), kip = (Math.sin(g.f[0] * t + g.f[1] + g.u * 2) * .65 + Math.sin(g.f[2] * t + g.f[3]) * .35) * (.35 + .65 * ruz), L = b.yb * g.lf * (1 - .03 * kip), Wd = b.yb * .215 * g.wf * (1 + .13 * kip), a0 = ba + g.yon * (g.sp + .055 * kip); let px = bx, py = by, an = a0, x1, y1, x2, y2; const as = Math.cos(a0) * .5 * g.bk;
          for (let i = 0; i <= M; i++) {
            const u = i / M, f = u < .84 ? Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, .84))), .86) : .6 * Math.pow((1 - u) / .16, 1.5), hw = Wd * f * (1 + .045 * Math.sin(u * 24 + g.dg)), nx = -Math.sin(an) * hw, ny = Math.cos(an) * hw, a1 = px + nx, b1 = py + ny, a2 = px - nx, b2 = py - ny;
            if (i) { v(x1, y1, G); v(x2, y2, G); v(a1, b1, G); v(a1, b1, G); v(x2, y2, G); v(a2, b2, G); } x1 = a1; y1 = b1; x2 = a2; y2 = b2; an += (as - g.yon * .18 * g.bk) / M * 1.6; px += Math.cos(an) * L / M; py += Math.sin(an) * L / M;
          }
        }
      }
      ara.push([bas, n / 3 - bas]);
    } return [n, ara];
  }
  function ciz() {
    kur(); if (!W) return; const [n, ara] = sekil(40 + saat);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, MW, MH); gl.colorMask(true, true, true, true); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
    gl.useProgram(pM); gl.uniform2f(yer.Mz, W + 2 * PAY, H + 2 * PAY); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf, 0, n);
    ara.forEach(([b, s], k) => { gl.colorMask(k === 0, k === 1, k === 2, false); gl.drawArrays(gl.TRIANGLES, b, s); });
    gl.colorMask(true, true, true, true); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, doku); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.useProgram(pB); gl.bindVertexArray(bos); gl.uniform1i(yer.Bm, 0); gl.uniform2f(yer.Bz, W + 2 * PAY, H + 2 * PAY); gl.uniform2f(yer.Be, W, H); gl.uniform1f(yer.Bq, Q); gl.uniform3f(yer.Br, 30 * U, 13 * U, 5.5 * U); const [r, g, b, a] = RENK[document.documentElement.dataset.mod]; gl.uniform4f(yer.Bk, r, g, b, a * guc()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // saniyede 30 çizim yeter (gölge yavaş salınır), sekme gizliyken durur
  // açılıştaki düşüş sırasında yapraklar sabit durur (telefon bütün gücünü bardağa versin), sonra yavaşça salınmaya başlar
  let on = 0, can = 0, ilk = true; function don(z) {
    requestAnimationFrame(don); const dt = z - on; if (dt < 30) return; on = z; const dur = !!window.Sahne?.dusuyor; can += ((dur ? 0 : 1) - can) * Math.min(1, dt / 1000 * (dur ? 6 : 1.2)); if (dur && can < .02 && !ilk) return; ilk = false; const s = Math.min(.1, dt / 1000) * can, hiz = Math.min(1, Math.abs(scrollY - sonY) / Math.max(1, H) * 6); sonY = scrollY; esinti += (hiz - esinti) * (hiz > esinti ? .10 : .025); saat += s * (1 + esinti * .8); ciz(); }
  addEventListener('resize', () => { if (az) ciz(); });
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); c.style.display = 'none'; });
  az ? requestAnimationFrame(ciz) : requestAnimationFrame(don);
  return { ciz };
})();

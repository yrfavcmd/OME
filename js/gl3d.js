/* OME — tiny WebGL 3D engine (no dependencies)
 * Geometry builders (lathe, tube, sphere, box, extrude), a two-sided lit
 * textured shader, a blob shadow and a turntable camera.
 */
(function () {
  const AL = (window.AL = window.AL || {});
  const G3 = (AL.G3 = {});

  // ── small vector helpers ─────────────────────────────────────────────
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mulS = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  G3.v = { sub, add, mulS, cross, len, norm };

  // geometry = { p: [], n: [], u: [] } as flat triangle lists
  const geo = () => ({ p: [], n: [], u: [] });
  const pushV = (g, p, n, u) => { g.p.push(p[0], p[1], p[2]); g.n.push(n[0], n[1], n[2]); g.u.push(u[0], u[1]); };

  // a grid of points → triangles, normals from neighbours.
  // wrap: the first and last columns are the same seam (closed loop)
  function grid(P, U, wrap) {
    const g = geo();
    const rows = P.length, cols = P[0].length;
    const N = P.map((row, i) => row.map((p, j) => {
      let jm = j - 1, jp = j + 1;
      if (wrap) { if (jm < 0) jm = cols - 2; if (jp > cols - 1) jp = 1; } else { jm = Math.max(0, jm); jp = Math.min(cols - 1, jp); }
      const im = Math.max(0, i - 1), ip = Math.min(rows - 1, i + 1);
      const du = sub(P[i][jp], P[i][jm]), dv = sub(P[ip][j], P[im][j]);
      return norm(cross(du, dv));
    }));
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < cols - 1; j++) {
        const v = (a, b) => [P[a][b], N[a][b], U[a][b]];
        const A = v(i, j), B = v(i, j + 1), C = v(i + 1, j), D = v(i + 1, j + 1);
        for (const q of [A, C, B, B, C, D]) pushV(g, q[0], q[1], q[2]);
      }
    }
    return g;
  }

  /* lathe around the Y axis. profile: [[r, y], …] top→bottom.
     o: { seg, sz (depth scale), t0, t1 (angle range), cx, cz } */
  G3.lathe = function (profile, o = {}) {
    const seg = o.seg || 48, sz = o.sz || 1, t0 = o.t0 || 0, t1 = o.t1 == null ? Math.PI * 2 : o.t1;
    const full = Math.abs(t1 - t0 - Math.PI * 2) < 1e-6;
    const cols = seg + 1;
    let vAcc = 0;
    const P = [], U = [];
    profile.forEach(([r, y], i) => {
      if (i) vAcc += Math.hypot(r - profile[i - 1][0], y - profile[i - 1][1]);
      const row = [], urow = [];
      for (let j = 0; j < cols; j++) {
        const t = t0 + ((t1 - t0) * j) / seg;
        row.push([(o.cx || 0) + r * Math.cos(t), y, (o.cz || 0) + r * Math.sin(t) * sz]);
        const circ = 2 * Math.PI * Math.max(r, 0.02);
        urow.push([(t / (Math.PI * 2)) * circ, vAcc]);
      }
      P.push(row); U.push(urow);
    });
    return grid(P, U, full);
  };

  /* tube along a polyline. radius: number or (k:0..1) => r */
  G3.tube = function (pts, radius, o = {}) {
    const seg = o.seg || 16;
    const rf = typeof radius === 'function' ? radius : () => radius;
    const P = [], U = [];
    let vAcc = 0, prevN = null;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const T = norm(sub(b, a));
      let N;
      if (prevN) { N = norm(sub(prevN, mulS(T, prevN[0] * T[0] + prevN[1] * T[1] + prevN[2] * T[2]))); }
      else { const ref = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; N = norm(cross(T, ref)); }
      prevN = N;
      const B = cross(T, N);
      if (i) vAcc += len(sub(p, pts[i - 1]));
      const r = rf(i / (pts.length - 1));
      const row = [], urow = [];
      for (let j = 0; j <= seg; j++) {
        const t = (j / seg) * Math.PI * 2;
        row.push(add(p, add(mulS(N, r * Math.cos(t)), mulS(B, r * Math.sin(t)))));
        urow.push([(j / seg) * 2 * Math.PI * r, vAcc]);
      }
      P.push(row); U.push(urow);
    });
    return grid(P, U, true);
  };

  G3.sphere = function (c, r, o = {}) {
    const rings = o.rings || 12, prof = [];
    for (let i = 0; i <= rings; i++) { const a = (i / rings) * Math.PI; prof.push([Math.sin(a) * r * (o.sx || 1), c[1] + Math.cos(a) * r * (o.sy || 1)]); }
    prof[0][0] = 0.00001; prof[rings][0] = 0.00001;
    const g = G3.lathe(prof, { seg: o.seg || 16, sz: (o.sz || 1) / (o.sx || 1), cx: c[0], cz: c[2] });
    // spheres show the whole tile once
    if (o.wholeUV) { for (let i = 0; i < g.u.length; i += 2) { g.u[i] = g.u[i] / (2 * Math.PI * r) ; g.u[i + 1] = g.u[i + 1] / (Math.PI * r); } }
    return g;
  };

  G3.box = function (c, w, h, d) {
    const g = geo();
    const x0 = c[0] - w / 2, x1 = c[0] + w / 2, y0 = c[1] - h / 2, y1 = c[1] + h / 2, z0 = c[2] - d / 2, z1 = c[2] + d / 2;
    const quad = (a, b, cc, dd, n, uw, vh) => {
      pushV(g, a, n, [0, 0]); pushV(g, b, n, [uw, 0]); pushV(g, cc, n, [uw, vh]);
      pushV(g, a, n, [0, 0]); pushV(g, cc, n, [uw, vh]); pushV(g, dd, n, [0, vh]);
    };
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], w, h);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], w, h);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], d, h);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], d, h);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], w, d);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], w, d);
    return g;
  };

  // ear-clipping triangulation for a simple polygon [[x,y],…]
  function triangulate(poly) {
    const pts = poly.slice();
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0) pts.reverse();
    const idx = pts.map((_, i) => i), tris = [];
    const inside = (p, a, b, c) => {
      const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
      const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
      return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
    };
    let guard = 0;
    while (idx.length > 3 && guard++ < 5000) {
      let cut = false;
      for (let k = 0; k < idx.length; k++) {
        const ia = idx[(k + idx.length - 1) % idx.length], ib = idx[k], ic = idx[(k + 1) % idx.length];
        const a = pts[ia], b = pts[ib], c = pts[ic];
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) continue;
        if (idx.some((j) => j !== ia && j !== ib && j !== ic && inside(pts[j], a, b, c))) continue;
        tris.push([a, b, c]); idx.splice(k, 1); cut = true; break;
      }
      if (!cut) break;
    }
    if (idx.length === 3) tris.push(idx.map((i) => pts[i]));
    return tris;
  }

  /* extrude a 2D polygon (x right, y up) along z, depth d, rounded with taper(x) */
  G3.extrude = function (poly, d, taper) {
    const g = geo();
    const zf = (x) => (taper ? taper(x) : 1) * d / 2;
    const tris = triangulate(poly);
    for (const [a, b, c] of tris) {
      pushV(g, [a[0], a[1], zf(a[0])], [0, 0, 1], a); pushV(g, [b[0], b[1], zf(b[0])], [0, 0, 1], b); pushV(g, [c[0], c[1], zf(c[0])], [0, 0, 1], c);
      pushV(g, [a[0], a[1], -zf(a[0])], [0, 0, -1], a); pushV(g, [c[0], c[1], -zf(c[0])], [0, 0, -1], c); pushV(g, [b[0], b[1], -zf(b[0])], [0, 0, -1], b);
    }
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const n = norm([b[1] - a[1], -(b[0] - a[0]), 0]);
      const A0 = [a[0], a[1], -zf(a[0])], A1 = [a[0], a[1], zf(a[0])], B0 = [b[0], b[1], -zf(b[0])], B1 = [b[0], b[1], zf(b[0])];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      pushV(g, A0, n, [0, 0]); pushV(g, B0, n, [L, 0]); pushV(g, B1, n, [L, d]);
      pushV(g, A0, n, [0, 0]); pushV(g, B1, n, [L, d]); pushV(g, A1, n, [0, d]);
    }
    return g;
  };

  // transform a geometry: fn(p) → p', rotation for normals given as 3×3 (row-major) or null
  G3.xf = function (g, fn, R) {
    for (let i = 0; i < g.p.length; i += 3) {
      const q = fn([g.p[i], g.p[i + 1], g.p[i + 2]]);
      g.p[i] = q[0]; g.p[i + 1] = q[1]; g.p[i + 2] = q[2];
      if (R) {
        const n = [g.n[i], g.n[i + 1], g.n[i + 2]];
        g.n[i] = R[0] * n[0] + R[1] * n[1] + R[2] * n[2];
        g.n[i + 1] = R[3] * n[0] + R[4] * n[1] + R[5] * n[2];
        g.n[i + 2] = R[6] * n[0] + R[7] * n[1] + R[8] * n[2];
      }
    }
    return g;
  };
  G3.rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  G3.rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  G3.rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  G3.apply = (R, p) => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
  G3.place = (g, R, t, s = 1) => G3.xf(g, (p) => add(mulS(G3.apply(R, p), s), t), R);

  // ── renderer ─────────────────────────────────────────────────────────
  const VS = `attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;
uniform mat4 uVP;uniform mat3 uR;varying vec3 vN;varying vec3 vW;varying vec2 vU;
void main(){vec3 w=uR*aP;vW=w;vN=uR*aN;vU=aU;gl_Position=uVP*vec4(w,1.0);}`;
  const FS = `precision highp float;
uniform vec3 uColor;uniform float uTex;uniform sampler2D uS;uniform vec2 uRep;uniform vec3 uEye;uniform float uSpec;uniform float uShadow;uniform float uDark;uniform float uTint;uniform float uImg;
varying vec3 vN;varying vec3 vW;varying vec2 vU;
void main(){
 if(uShadow>0.5){float d=length(vU*2.0-1.0);float a=(1.0-smoothstep(0.15,1.0,d))*0.42;gl_FragColor=vec4(0.0,0.0,0.0,a);return;}
 vec3 N=normalize(vN);vec3 V=normalize(uEye-vW);if(dot(N,V)<0.0)N=-N;
 if(uImg>0.5){vec4 t=texture2D(uS,vU);if(t.a<0.45)discard;float l=max(dot(N,normalize(vec3(-0.45,0.8,0.7))),0.0);gl_FragColor=vec4(t.rgb*(0.86+0.2*l),1.0);return;}
 vec3 base=(uTex>0.5?texture2D(uS,vU*uRep).rgb:uColor)*uTint;
 vec3 L1=normalize(vec3(-0.45,0.8,0.7));vec3 L2=normalize(vec3(0.7,0.25,0.45));vec3 L3=normalize(vec3(0.0,0.4,-1.0));
 float d1=max(dot(N,L1),0.0),d2=max(dot(N,L2),0.0),d3=max(dot(N,L3),0.0);
 float hemi=0.5+0.5*N.y;
 vec3 col=base*(0.34+0.2*hemi+0.62*d1+0.2*d2+0.12*d3);
 vec3 H=normalize(L1+V);col+=uSpec*pow(max(dot(N,H),0.0),32.0)*0.45;
 float rim=pow(1.0-max(dot(N,V),0.0),3.0);col+=rim*(0.05+0.05*uDark);
 gl_FragColor=vec4(col,1.0);}`;

  G3.create = function (canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    gl.useProgram(prog);
    const A = { p: gl.getAttribLocation(prog, 'aP'), n: gl.getAttribLocation(prog, 'aN'), u: gl.getAttribLocation(prog, 'aU') };
    const Uf = {};
    ['uVP', 'uR', 'uColor', 'uTex', 'uS', 'uRep', 'uEye', 'uSpec', 'uShadow', 'uDark', 'uTint', 'uImg'].forEach((k) => (Uf[k] = gl.getUniformLocation(prog, k)));
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    let tex = null, meshes = [], bounds = null;
    // photos of pieces people upload: one texture each, made on first use
    const photoTex = new Map();
    const photo = (id) => {
      if (photoTex.has(id)) return photoTex.get(id);
      const img = AL.userImg && AL.userImg(id);
      if (!img || !img.complete || !img.naturalWidth) return null;
      const c = document.createElement('canvas'); c.width = c.height = 512;
      c.getContext('2d').drawImage(img, 0, 0, 512, 512);
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      photoTex.set(id, t);
      return t;
    };

    const api = {
      gl,
      setTextureImage(img) {
        const c = document.createElement('canvas'); c.width = c.height = 512;
        c.getContext('2d').drawImage(img, 0, 0, 512, 512);
        if (!tex) tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      },
      /* parts: [{ g, m: { color:[r,g,b], tex:bool, rep:[u,v], spec } }] */
      setScene(parts) {
        meshes.forEach((m) => gl.deleteBuffer(m.buf));
        let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        meshes = parts.filter((pt) => pt.g.p.length).map(({ g, m }) => {
          const n = g.p.length / 3, data = new Float32Array(n * 8);
          for (let i = 0; i < n; i++) {
            data.set([g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2], g.n[i * 3], g.n[i * 3 + 1], g.n[i * 3 + 2], g.u[i * 2], g.u[i * 2 + 1]], i * 8);
            for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], g.p[i * 3 + k]); mx[k] = Math.max(mx[k], g.p[i * 3 + k]); }
          }
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
          return { buf, n, m };
        });
        bounds = { mn, mx };
        // blob shadow on the floor
        const sw = Math.max(mx[0] - mn[0], mx[2] - mn[2]) * 0.75 + 0.08;
        const sg = { p: [], n: [], u: [] };
        const q = [[-sw, 0.001, -sw * 0.7, 0, 0], [sw, 0.001, -sw * 0.7, 1, 0], [sw, 0.001, sw * 0.7, 1, 1], [-sw, 0.001, sw * 0.7, 0, 1]];
        [0, 1, 2, 0, 2, 3].forEach((i) => { sg.p.push(q[i][0] + (mn[0] + mx[0]) / 2, q[i][1] + Math.max(0, mn[1]), q[i][2]); sg.n.push(0, 1, 0); sg.u.push(q[i][3], q[i][4]); });
        const data = new Float32Array(48);
        for (let i = 0; i < 6; i++) data.set([sg.p[i * 3], sg.p[i * 3 + 1], sg.p[i * 3 + 2], 0, 1, 0, sg.u[i * 2], sg.u[i * 2 + 1]], i * 8);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        meshes.push({ buf, n: 6, shadow: true });
      },
      bounds: () => bounds,
      forgetPhoto(id) { if (photoTex.has(id)) { gl.deleteTexture(photoTex.get(id)); photoTex.delete(id); } },
      /* angle in degrees; view: { target:[x,y,z], dist, elev } */
      draw(angle, view, dark) {
        const W = canvas.width, H = canvas.height;
        gl.viewport(0, 0, W, H);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        const fov = 0.42, asp = W / H, near = 0.05, far = 30, f = 1 / Math.tan(fov / 2);
        const Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
        const el = view.elev, t = view.target;
        const eye = [t[0], t[1] + Math.sin(el) * view.dist, t[2] + Math.cos(el) * view.dist];
        const zA = norm(sub(eye, t)), xA = norm(cross([0, 1, 0], zA)), yA = cross(zA, xA);
        const Vm = [xA[0], yA[0], zA[0], 0, xA[1], yA[1], zA[1], 0, xA[2], yA[2], zA[2], 0,
          -(xA[0] * eye[0] + xA[1] * eye[1] + xA[2] * eye[2]), -(yA[0] * eye[0] + yA[1] * eye[1] + yA[2] * eye[2]), -(zA[0] * eye[0] + zA[1] * eye[1] + zA[2] * eye[2]), 1];
        const VP = new Array(16).fill(0);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) VP[c * 4 + r] += Pm[k * 4 + r] * Vm[c * 4 + k];
        const a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
        // rotate the model about the vertical axis through the target
        gl.uniformMatrix4fv(Uf.uVP, false, new Float32Array(VP));
        gl.uniformMatrix3fv(Uf.uR, false, new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]));
        gl.uniform3fv(Uf.uEye, eye);
        gl.uniform1f(Uf.uDark, dark ? 1 : 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(Uf.uS, 0);
        const bindBuf = (b) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 32, 0);
          gl.enableVertexAttribArray(A.n); gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 32, 12);
          gl.enableVertexAttribArray(A.u); gl.vertexAttribPointer(A.u, 2, gl.FLOAT, false, 32, 24);
        };
        for (const m of meshes) {
          if (m.shadow) continue;
          bindBuf(m.buf);
          gl.uniform1f(Uf.uShadow, 0);
          gl.uniform3fv(Uf.uColor, m.m.color || [0.8, 0.8, 0.8]);
          gl.uniform1f(Uf.uTex, m.m.tex && tex ? 1 : 0);
          gl.uniform2fv(Uf.uRep, m.m.rep || [1, 1]);
          gl.uniform1f(Uf.uSpec, m.m.spec || 0.15);
          gl.uniform1f(Uf.uTint, m.m.tint || 1);
          if (m.m.img) {
            const t = photo(m.m.img);
            if (!t) continue;
            gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1f(Uf.uImg, 1);
            gl.drawArrays(gl.TRIANGLES, 0, m.n);
            gl.uniform1f(Uf.uImg, 0); gl.bindTexture(gl.TEXTURE_2D, tex);
            continue;
          }
          gl.uniform1f(Uf.uImg, 0);
          gl.drawArrays(gl.TRIANGLES, 0, m.n);
        }
        // shadow last, blended, without writing depth
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        gl.uniformMatrix3fv(Uf.uR, false, new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]));
        for (const m of meshes) { if (!m.shadow) continue; bindBuf(m.buf); gl.uniform1f(Uf.uShadow, 1); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
        gl.depthMask(true); gl.disable(gl.BLEND);
      },
    };
    return api;
  };
})();

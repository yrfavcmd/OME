/* OME — 3D products (metres, y up, front = +z)
 * AL.build3D(kind, opts) → { parts, view } for the tiny engine in gl3d.js
 */
(function () {
  const AL = (window.AL = window.AL || {});
  const G = AL.G3;
  const { add, sub, mulS, cross, norm, len } = G.v;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const GOLD = { color: [0.8, 0.64, 0.28], spec: 0.9 };

  // ── mannequin body ───────────────────────────────────────────────────
  const TORSO = [[0.055, 1.42], [0.1, 1.405], [0.16, 1.385], [0.185, 1.35], [0.18, 1.28], [0.17, 1.2], [0.15, 1.1], [0.135, 1.03], [0.15, 0.96], [0.175, 0.9], [0.17, 0.84], [0.15, 0.81], [0.06, 0.79], [0.001, 0.785]];
  const DZ = 0.62;
  const rAt = (y) => {
    if (y >= TORSO[0][1]) return TORSO[0][0];
    for (let i = 0; i < TORSO.length - 1; i++) {
      const [r1, y1] = TORSO[i], [r2, y2] = TORSO[i + 1];
      if (y <= y1 && y >= y2) return r1 + ((r2 - r1) * (y1 - y)) / (y1 - y2);
    }
    return 0.17;
  };
  const rG = (y) => (y >= 0.86 ? rAt(y) : 0.175);
  const ARM = [[0.17, 1.37, 0], [0.2, 1.24, 0.01], [0.215, 1.1, 0.02], [0.228, 0.98, 0.03], [0.235, 0.86, 0.04]];
  const mir = (pts) => pts.map((p) => [-p[0], p[1], p[2]]);
  const LEG = [[0.088, 0.86, 0], [0.084, 0.48, 0.012], [0.074, 0.1, 0]];

  const sliceProf = (prof, yTop, yBot) => {
    const out = [];
    for (let i = 0; i < prof.length; i++) {
      const [r, y] = prof[i];
      const prev = prof[i - 1];
      if (prev) {
        for (const yc of [yTop, yBot]) {
          if ((prev[1] > yc && y < yc)) out.push([prev[0] + ((r - prev[0]) * (prev[1] - yc)) / (prev[1] - y), yc]);
        }
      }
      if (y <= yTop + 1e-6 && y >= yBot - 1e-6) out.push([r, y]);
    }
    return out.sort((a, b) => b[1] - a[1]);
  };

  function mannequinParts(F, which = 'full', noFeet = false) {
    if (!F) return [];
    const m = { color: F === 'black' ? [0.17, 0.16, 0.2] : [0.92, 0.88, 0.81], spec: 0.35 };
    const parts = [
      { g: G.sphere([0, 1.625, 0], 0.1, { sy: 1.2, sz: 0.95, seg: 28, rings: 18 }), m },
      { g: G.lathe([[0.048, 1.53], [0.052, 1.46], [0.058, 1.4]], { seg: 24 }), m },
    ];
    if (which === 'head') {
      parts.push({ g: G.lathe([[0.058, 1.42], [0.1, 1.39], [0.12, 1.36], [0.001, 1.355]], { seg: 32, sz: 0.7 }), m });
      parts.push({ g: G.tube([[0, 1.36, 0], [0, 0.03, 0]], 0.012), m: { color: [0.18, 0.16, 0.15] } });
      parts.push({ g: G.lathe([[0.001, 0.03], [0.12, 0.03], [0.13, 0.0]], { seg: 36 }), m: { color: [0.18, 0.16, 0.15], spec: 0.5 } });
      return parts;
    }
    const torsoTo = which === 'bust' ? 1.08 : which === 'top' ? 0.8 : 0.785;
    const prof = sliceProf(TORSO, 1.42, Math.max(torsoTo, 0.785));
    if (which !== 'full') prof.push([0.001, prof[prof.length - 1][1] - 0.001]);
    parts.push({ g: G.lathe(prof, { seg: 40, sz: DZ }), m });
    if (which === 'bust' || which === 'top') {
      parts.push({ g: G.tube([[0, torsoTo, 0], [0, 0.03, 0]], 0.014), m: { color: [0.18, 0.16, 0.15] } });
      parts.push({ g: G.lathe([[0.001, 0.03], [0.14, 0.03], [0.15, 0.0]], { seg: 36 }), m: { color: [0.18, 0.16, 0.15], spec: 0.5 } });
    }
    if (which === 'top' || which === 'full') {
      for (const A of [ARM, mir(ARM)]) {
        parts.push({ g: G.tube(A, (k) => 0.046 - k * 0.016, { seg: 16 }), m });
        const h = A[A.length - 1];
        parts.push({ g: G.sphere([h[0] * 1.01, 0.81, h[2] + 0.005], 0.03, { sy: 1.45, sz: 0.7, seg: 14, rings: 10 }), m });
      }
    }
    if (which === 'full' || which === 'legs') {
      for (const L of [LEG, mir(LEG)]) {
        parts.push({ g: G.tube(L, (k) => 0.086 - k * 0.04, { seg: 18 }), m });
        if (!noFeet) parts.push({ g: G.sphere([L[2][0], 0.04, 0.045], 0.045, { sy: 0.55, sz: 2.3, seg: 14, rings: 10 }), m });
      }
    }
    if (which === 'legs') {
      parts.push({ g: G.lathe([[0.001, 1.1], ...sliceProf(TORSO, 1.1, 0.785)], { seg: 40, sz: DZ }), m });
    }
    return parts;
  }

  // ── helpers for clothes ──────────────────────────────────────────────
  function bodyProf(yTop, yHem, ease, flare = () => 0, neckR = 0.082) {
    const pts = [[neckR, yTop + 0.006]];
    for (let y = yTop - 0.012; y > yHem; y -= 0.02) pts.push([rG(y) + ease + flare(y), y]);
    pts.push([rG(yHem) + ease + flare(yHem), yHem]);
    return pts;
  }
  const ringY = (y, r, sz, tubeR, mat) => {
    const pts = [];
    for (let i = 0; i <= 48; i++) { const t = (i / 48) * Math.PI * 2; pts.push([r * Math.cos(t), y, r * Math.sin(t) * sz]); }
    return { g: G.tube(pts, tubeR, { seg: 10 }), m: mat };
  };
  const ringAt = (c, r, tubeR, mat, plane = 'xz') => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      pts.push(plane === 'xz' ? [c[0] + r * Math.cos(t), c[1], c[2] + r * Math.sin(t)] : [c[0], c[1] + r * Math.cos(t), c[2] + r * Math.sin(t)]);
    }
    return { g: G.tube(pts, tubeR, { seg: 8 }), m: mat };
  };
  const arc = (x0, x1, y0, h, z, n = 24) => {
    const pts = [];
    for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI; pts.push([x0 + ((x1 - x0) * (1 - Math.cos(t))) / 2, y0 + Math.sin(t) * h, z]); }
    return pts;
  };
  // split a body profile into horizontal bands of different materials
  function banded(prof, bands, main, sz) {
    const ys = prof.map((p) => p[1]), top = Math.max(...ys), bot = Math.min(...ys);
    const cuts = [top];
    bands.forEach(([y1, y2]) => cuts.push(y1, y2));
    cuts.push(bot);
    const uniq = [...new Set(cuts.map((y) => +Math.min(top, Math.max(bot, y)).toFixed(4)))].sort((a, b) => b - a);
    const out = [];
    for (let i = 0; i < uniq.length - 1; i++) {
      const y1 = uniq[i], y2 = uniq[i + 1];
      const band = bands.find(([a, b]) => y1 <= a + 1e-6 && y2 >= b - 1e-6);
      const sp = sliceProf(prof, y1, y2);
      if (sp.length > 1) out.push({ g: G.lathe(sp, { seg: 56, sz }), m: band ? band[2] : main });
    }
    return out;
  }
  // a patch on the front of a body (angle range around +z)
  const panel = (prof, y1, y2, t0, t1, off, mat, sz) => ({ g: G.lathe(sliceProf(prof, y1, y2).map(([r, y]) => [r + off, y]), { seg: 16, t0, t1, sz }), m: mat });
  const FRONT = Math.PI / 2;
  const sleeve = (kind, mat, side) => {
    const A = side < 0 ? mir(ARM) : ARM;
    if (kind === 'short') return { g: G.tube([A[0], A[1], [A[1][0] + 0.004 * side, 1.19, 0.012]], (k) => 0.074 - k * 0.004, { seg: 20 }), m: mat };
    if (kind === 'bell') return { g: G.tube(A.slice(0, 4), (k) => 0.064 + k * k * 0.1, { seg: 24 }), m: mat };
    if (kind === 'wide') return { g: G.tube([A[0], A[1], [A[1][0] + 0.03 * side, 1.12, 0.02]], (k) => 0.08 + k * 0.03, { seg: 20 }), m: mat };
    const end = add(A[3], mulS(sub(A[4], A[3]), 0.62));
    return { g: G.tube([...A.slice(0, 4), end], (k) => 0.06 - k * 0.012, { seg: 20 }), m: mat };
  };
  const sleeves = (kind, mat) => (kind === 'none' ? [] : [sleeve(kind, mat, 1), sleeve(kind, mat, -1)]);

  // ── clothes ──────────────────────────────────────────────────────────
  // a strip that follows the front of the body from one point to another (wrap ties, sashes)
  const frontStrip = (x0, y0, x1, y1, ease, r, mat, sz = 0.7) => {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, R = rG(y) + ease;
      pts.push([x, y, sz * Math.sqrt(Math.max(0, R * R - x * x)) + r * 0.6]);
    }
    return { g: G.tube(pts, r, { seg: 8 }), m: mat };
  };
  const buttons = (ys, x, ease, mat, sz = 0.7, r = 0.008) => ys.map((y) => ({ g: G.sphere([x, y, sz * Math.sqrt(Math.max(0, (rG(y) + ease) ** 2 - x * x)) + 0.004], r, { seg: 10, rings: 6 }), m: mat }));
  const cuffs = (mat, a = 0.2, b = 0.62, r = 0.052) => [ARM, mir(ARM)].map((A) => ({ g: G.tube([add(A[3], mulS(sub(A[4], A[3]), a)), add(A[3], mulS(sub(A[4], A[3]), b))], r, { seg: 16 }), m: mat }));

  const TOPS = {
    shirt(e) {
      const v = e.v, sz = 0.7;
      if (v === 'button' || v === 'camp' || v === 'grandad') {
        const prof = bodyProf(1.41, 0.8, 0.02);
        const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }, ...sleeves(v === 'camp' ? 'short' : 'long', e.TEX)];
        if (v !== 'camp') p.push(...cuffs(v === 'grandad' ? e.BASE : e.TEX, 0.45, 0.62, 0.05));
        p.push(panel(prof, 1.4, 0.81, FRONT - 0.05, FRONT + 0.05, 0.004, e.BASE, sz));
        p.push(...buttons([1.33, 1.24, 1.15, 1.06, 0.97, 0.88], 0, 0.028, { color: [0.95, 0.94, 0.9], spec: 0.6 }, sz, 0.006));
        if (v === 'grandad') p.push(ringY(1.405, 0.092, 0.8, 0.012, e.BASE), ringY(1.425, 0.084, 0.82, 0.012, e.BASE));
        else p.push(ringY(1.4, 0.094, 0.8, v === 'button' ? 0.016 : 0.012, e.BASE));
        if (v === 'camp') for (const sx of [1, -1]) p.push(frontStrip(sx * 0.03, 1.405, sx * 0.075, 1.33, 0.03, 0.012, e.BASE, sz));
        return p;
      }
      if (v === 'ringer') {
        const prof = bodyProf(1.41, 0.84, 0.016);
        return [...banded(prof, [[0.88, 0.84, e.TEX]], e.BASE, sz), ...sleeves('short', e.BASE), ringY(1.405, 0.09, 0.78, 0.016, e.TEX),
          ...[ARM, mir(ARM)].map((A) => ({ g: G.tube([add(A[1], mulS(sub(A[2], A[1]), 0.62)), add(A[1], mulS(sub(A[2], A[1]), 0.8))], 0.066, { seg: 18 }), m: e.TEX }))];
      }
      const prof = bodyProf(1.41, 0.84, 0.016);
      const full = v === 'full' || v === 'sleeves' || v === 'split';
      const main = full && v !== 'split' ? e.TEX : e.BASE;
      const bands = v === 'band' ? [[1.22, 1.12, e.TEX]] : v === 'yoke' ? [[1.41, 1.3, e.TEX]] : v === 'hem' ? [[0.96, 0.84, e.TEX]] : [];
      const p = banded(prof, bands, main, sz);
      if (v === 'split') {
        p.push({ g: G.lathe(prof.map(([r, y]) => [r + 0.003, y]), { seg: 28, t0: -Math.PI / 2, t1: Math.PI / 2, sz }), m: e.TEX });
        p.push(sleeve('short', e.TEX, 1), sleeve('short', e.BASE, -1));
      } else p.push(...sleeves('short', v === 'sleeves' ? e.BASE : main));
      p.push(ringY(1.408, 0.088, 0.78, 0.009, e.TRIM));
      if (v === 'pocket') p.push(panel(prof, 1.27, 1.18, FRONT - 0.62, FRONT - 0.32, 0.004, e.TEX, sz));
      return p;
    },
    hoodie(e) {
      const v = e.v, sz = 0.7, prof = bodyProf(1.41, 0.82, 0.026);
      const bodyM = v === 'full' || v === 'sleeves' ? e.TEX : e.BASE;
      const sleeveM = v === 'full' ? e.TEX : e.BASE;
      const accM = v === 'band' ? e.BASE : e.TEX;
      const p = banded(prof, v === 'band' ? [[1.22, 1.13, e.TEX]] : [], bodyM, sz);
      p.push(...sleeves('long', sleeveM));
      for (const A of [ARM, mir(ARM)]) p.push({ g: G.tube([add(A[3], mulS(sub(A[4], A[3]), 0.35)), add(A[3], mulS(sub(A[4], A[3]), 0.62))], 0.05, { seg: 16 }), m: e.TRIM });
      p.push(ringY(0.83, rG(0.83) + 0.026, sz, 0.018, e.TRIM));
      p.push(panel(prof, 1.02, 0.88, FRONT - 0.6, FRONT + 0.6, 0.006, accM, sz));
      p.push({ g: G.lathe([[0.001, 1.75], [0.08, 1.73], [0.13, 1.66], [0.145, 1.57], [0.12, 1.47], [0.09, 1.42]], { seg: 24, t0: Math.PI * 0.95, t1: Math.PI * 2.05, cz: -0.02 }), m: accM });
      p.push({ g: G.tube([[0.035, 1.4, 0.115], [0.04, 1.28, 0.12]], 0.004), m: e.LIGHT }, { g: G.tube([[-0.035, 1.4, 0.115], [-0.04, 1.28, 0.12]], 0.004), m: e.LIGHT });
      return p;
    },
    blazer(e) {
      const v = e.v, sz = 0.7;
      const hem = v === 'cropped' ? 1.0 : v === 'waistcoat' ? 0.86 : 0.8;
      const prof = bodyProf(1.41, hem, v === 'waistcoat' ? 0.016 : 0.024);
      const bodyM = v === 'lapels' ? e.BASE : e.TEX;
      const sleeveM = v === 'sleeves' ? e.BASE : bodyM;
      const lapelM = v === 'lapels' ? e.TEX : e.BASE;
      const SHIRT = { color: [0.95, 0.94, 0.91] };
      const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: bodyM }];
      if (v === 'waistcoat') p.push(...sleeves('long', SHIRT), ...cuffs(SHIRT, 0.45, 0.62, 0.05));
      else p.push(...sleeves('long', sleeveM));
      const vw = v === 'waistcoat' ? 0.22 : 0.16, vlow = v === 'waistcoat' ? 1.12 : 1.17;
      p.push(panel(prof, 1.41, vlow, FRONT - vw, FRONT + vw, 0.003, SHIRT, sz));
      p.push(panel(prof, 1.38, vlow + 0.03, FRONT - 0.035, FRONT + 0.035, 0.006, e.TRIM, sz));
      if (v !== 'waistcoat') {
        const lw = v === 'double' ? 0.5 : 0.42;
        p.push(panel(prof, 1.41, 1.18, FRONT + 0.16, FRONT + lw, 0.006, lapelM, sz), panel(prof, 1.41, 1.18, FRONT - lw, FRONT - 0.16, 0.006, lapelM, sz));
        p.push({ g: G.box([0.1, 1.25, (rG(1.25) + 0.03) * sz], 0.05, 0.018, 0.006), m: v === 'lapels' ? e.TEX : SHIRT });
      }
      if (v === 'double') for (const x of [-0.045, 0.045]) p.push(...buttons([1.12, 1.04, 0.96], x, 0.026, e.TRIM, sz));
      else if (v === 'waistcoat') p.push(...buttons([1.08, 1.02, 0.96, 0.9], 0, 0.018, GOLD, sz, 0.007));
      else p.push(...buttons(v === 'cropped' ? [1.1] : [1.1, 1.02], 0, 0.026, e.TRIM, sz));
      if (v === 'waistcoat') p.push(ringY(0.87, rG(0.87) + 0.018, sz, 0.006, e.TRIM));
      return p;
    },
    blouse(e) {
      const v = e.v, sz = 0.7;
      if (v === 'office' || v === 'wrap') {
        const prof = bodyProf(1.41, 0.86, 0.016);
        const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }, ...sleeves('long', e.TEX), ...cuffs(e.BASE)];
        if (v === 'wrap') {
          p.push(frontStrip(-0.07, 1.405, 0.13, 1.02, 0.02, 0.017, e.BASE, sz), frontStrip(0.07, 1.405, 0.0, 1.3, 0.02, 0.01, e.BASE, sz));
          p.push({ g: G.sphere([0.14, 1.0, (rG(1.0) + 0.03) * sz * 0.9 + 0.02], 0.022, { sy: 0.8, seg: 12, rings: 8 }), m: e.BASE });
          p.push({ g: G.tube([[0.14, 0.99, (rG(1.0) + 0.03) * sz * 0.9 + 0.02], [0.16, 0.86, (rG(0.9) + 0.03) * sz * 0.9 + 0.02]], 0.01), m: e.BASE });
          return p;
        }
        p.push(panel(prof, 1.41, 0.87, FRONT - 0.045, FRONT + 0.045, 0.004, e.BASE, sz));
        p.push(ringY(1.405, 0.09, 0.8, 0.012, e.BASE));
        return p;
      }
      if (v === 'crop') {
        const prof = bodyProf(1.41, 1.07, 0.012);
        return [...banded(prof, [[1.1, 1.07, e.BASE]], e.TEX, sz), ringY(1.408, 0.088, 0.78, 0.008, e.BASE)];
      }
      if (v === 'puff') {
        const prof = bodyProf(1.41, 0.95, 0.014);
        const p = banded(prof, [[0.98, 0.95, e.BASE]], e.TEX, sz);
        for (const A of [ARM, mir(ARM)]) p.push({ g: G.sphere(add(A[0], mulS(sub(A[1], A[0]), 0.7)), 0.074, { sy: 1.15, seg: 22, rings: 14 }), m: e.TEX });
        p.push(ringY(1.408, 0.088, 0.78, 0.008, e.BASE));
        return p;
      }
      if (v === 'corset') {
        const prof = bodyProf(1.34, 1.0, 0.006, () => 0, rG(1.34) + 0.006);
        const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }, ringY(1.338, rG(1.34) + 0.01, sz, 0.008, e.BASE), ringY(1.0, rG(1.0) + 0.01, sz, 0.008, e.BASE)];
        for (const sx of [1, -1]) p.push({ g: G.tube([[sx * 0.07, 1.335, (rG(1.335) + 0.006) * sz * 0.9], [sx * 0.075, 1.405, 0.035], [sx * 0.08, 1.405, -0.035], [sx * 0.07, 1.335, -(rG(1.335) + 0.006) * sz * 0.9]], 0.006, { seg: 8 }), m: e.BASE });
        for (let k = 0; k < 7; k++) { const y = 1.3 - k * 0.04; p.push(frontStrip(-0.018, y, 0.018, y - 0.04, 0.008, 0.0035, e.BASE, sz), frontStrip(0.018, y, -0.018, y - 0.04, 0.008, 0.0035, e.BASE, sz)); }
        return p;
      }
      if (v === 'peplum') {
        const prof = bodyProf(1.41, 0.9, 0.014, (y) => (y < 1.05 ? Math.min(0.16, (1.05 - y) * 1.1) : 0));
        return [...banded(prof, [[1.06, 1.03, e.BASE]], e.TEX, sz), ...sleeves('short', e.TEX), ringY(1.408, 0.088, 0.78, 0.008, e.BASE)];
      }
      if (v === 'offshoulder') {
        const prof = bodyProf(1.31, 0.9, 0.018, () => 0, rG(1.31) + 0.03);
        const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }];
        p.push(ringY(1.3, rG(1.3) + 0.034, sz, 0.02, e.BASE));
        for (const A of [ARM, mir(ARM)]) p.push({ g: G.tube([add(A[1], mulS(sub(A[0], A[1]), 0.2)), add(A[1], mulS(sub(A[2], A[1]), 0.5))], 0.062, { seg: 18 }), m: e.TEX });
        return p;
      }
      const prof = bodyProf(1.41, 0.9, 0.045, (y) => (y < 1.1 ? (1.1 - y) * 0.15 : 0));
      return [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }, ...sleeves('bell', e.TEX), ringY(1.408, 0.09, 0.8, 0.008, e.BASE)];
    },
    kaftan(e) {
      const v = e.v, sz = 0.7;
      if (v === 'senator') {
        const prof = bodyProf(1.41, 0.12, 0.022, (y) => (y < 0.8 ? (0.8 - y) * 0.06 : 0));
        const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.BASE }, ...sleeves('long', e.BASE)];
        p.push(...cuffs(e.TEX, 0.15, 0.62, 0.064));
        p.push(panel(prof, 1.41, 1.14, FRONT - 0.07, FRONT + 0.07, 0.004, e.TEX, sz));
        p.push(ringY(1.408, 0.09, 0.8, 0.01, e.TEX));
        return p;
      }
      if (v === 'agbada' || v === 'boubou') {
        const robe = v === 'boubou'
          ? [[0.085, 1.415], [0.22, 1.4], [0.4, 1.32], [0.46, 1.16], [0.44, 0.9], [0.34, 0.6], [0.3, 0.32], [0.29, 0.12]]
          : [[0.085, 1.415], [0.2, 1.4], [0.36, 1.34], [0.42, 1.2], [0.43, 0.98], [0.36, 0.7], [0.3, 0.4], [0.28, 0.16]];
        const p = [];
        if (v === 'agbada') p.push({ g: G.lathe(bodyProf(1.41, 0.12, 0.02), { seg: 48, sz }), m: e.BASE });
        p.push({ g: G.lathe(robe, { seg: 64, sz: 0.42 }), m: e.TEX });
        if (v === 'agbada') p.push(panel(robe, 1.41, 1.12, FRONT - 0.45, FRONT + 0.45, 0.005, e.BASE, 0.42));
        else {
          p.push(panel(robe, 1.415, 1.37, FRONT - 0.5, FRONT + 0.5, 0.005, e.BASE, 0.42));
          p.push(panel(robe, 1.37, 1.2, FRONT - 0.1, FRONT + 0.1, 0.005, e.BASE, 0.42));
        }
        p.push(ringY(1.41, 0.088, 0.8, 0.01, GOLD));
        return p;
      }
      if (v === 'isiagu') {
        const prof = bodyProf(1.41, 0.76, 0.03);
        const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }, ...sleeves('long', e.TEX), ...cuffs(e.BASE, 0.5, 0.62, 0.05)];
        p.push(ringY(1.405, 0.094, 0.8, 0.015, e.BASE));
        p.push(panel(prof, 1.4, 1.1, FRONT - 0.05, FRONT + 0.05, 0.004, e.BASE, sz));
        p.push(...buttons([1.34, 1.27, 1.2, 1.13], 0, 0.036, GOLD, sz, 0.008));
        p.push(ringY(0.77, rG(0.77) + 0.03, sz, 0.008, e.BASE));
        return p;
      }
      const prof = bodyProf(1.41, 0.74, 0.045, (y) => (y < 0.95 ? (0.95 - y) * 0.12 : 0));
      const p = [{ g: G.lathe(prof, { seg: 56, sz }), m: e.TEX }, ...sleeves('wide', e.TEX)];
      p.push(panel(prof, 1.41, 1.2, FRONT - 0.5, FRONT + 0.5, 0.005, e.BASE, sz));
      p.push(ringY(1.408, 0.092, 0.8, 0.006, GOLD));
      return p;
    },
    dress(e) {
      const v = e.v, sz = 0.72;
      if (v === 'mermaid' || v === 'shift' || v === 'maxi') {
        const prof = v === 'mermaid' ? bodyProf(1.41, 0.08, 0.012, (y) => (y < 0.46 ? Math.pow((0.46 - y) / 0.38, 1.6) * 0.2 : 0))
          : v === 'shift' ? bodyProf(1.41, 0.6, 0.03, (y) => (y < 1.0 ? (1.0 - y) * 0.05 : 0))
            : bodyProf(1.41, 0.08, 0.012, (y) => (y < 1.03 ? (1.03 - y) * 0.16 : 0));
        const p = banded(prof, v === 'mermaid' ? [[0.46, 0.4, e.BASE]] : v === 'shift' ? [[0.66, 0.6, e.BASE]] : [], e.TEX, sz);
        if (v === 'maxi') p.push(ringY(1.03, rG(1.03) + 0.016, sz, 0.016, e.TRIM));
        p.push(ringY(1.408, 0.088, 0.78, 0.006, e.TRIM));
        if (v === 'shift') p.push(...sleeves('short', e.TEX));
        return p;
      }
      const prof = bodyProf(1.41, 0.5, 0.012, (y) => (y < 1.03 ? (1.03 - y) * 0.42 : 0));
      const main = v === 'full' || v === 'bodice' ? e.TEX : e.BASE;
      const bands = v === 'bodice' ? [[1.41, 1.03, e.BASE]] : v === 'hem' ? [[0.62, 0.5, e.TEX]] : v === 'yoke' ? [[1.41, 1.28, e.TEX]] : [];
      const p = banded(prof, bands, main, sz);
      p.push(ringY(1.03, rG(1.03) + 0.02, sz, 0.013, e.TRIM));
      p.push(ringY(1.408, 0.088, 0.78, 0.006, e.TRIM));
      return p;
    },
  };
  const TOP_LONG = (kind, v) => (kind === 'kaftan' && (v === 'senator' || v === 'agbada' || v === 'boubou')) || (kind === 'dress' && v !== 'shift');

  // ── bottoms ──────────────────────────────────────────────────────────
  function bottoms(kind, e) {
    const style = e.v, sz = 0.68;
    const main = e.bmode === 'full' ? e.TEX : e.BASE2;
    const acc = e.bmode === 'plain' ? main : e.bmode === 'full' ? e.BASE2 : e.TEX;
    const p = [];
    if (kind === 'skirt') {
      const PROF = {
        pencil: [[0.142, 1.045], [0.16, 0.96], [0.19, 0.88], [0.185, 0.72], [0.17, 0.52]],
        flared: [[0.142, 1.045], [0.18, 0.95], [0.27, 0.78], [0.4, 0.52]],
        mini: [[0.142, 1.045], [0.17, 0.95], [0.2, 0.86], [0.22, 0.76]],
        maxi: [[0.142, 1.045], [0.17, 0.95], [0.21, 0.75], [0.26, 0.4], [0.29, 0.1]],
        mermaid: [[0.142, 1.045], [0.165, 0.95], [0.19, 0.86], [0.175, 0.62], [0.155, 0.44], [0.2, 0.3], [0.31, 0.1]],
        pleated: [[0.142, 1.045], [0.19, 0.94], [0.27, 0.72], [0.33, 0.44]],
        wrapper: [[0.142, 1.045], [0.18, 0.92], [0.21, 0.7], [0.25, 0.4], [0.27, 0.12]],
        aline: [[0.142, 1.045], [0.18, 0.95], [0.25, 0.72], [0.29, 0.58]],
        tiered: [[0.142, 1.045], [0.18, 0.93], [0.205, 0.8], [0.222, 0.796], [0.245, 0.56], [0.264, 0.556], [0.29, 0.31], [0.31, 0.306], [0.33, 0.1]],
      };
      const prof = PROF[style] || PROF.wrapper;
      const BANDS = { aline: [[0.62, 0.58, acc]], tiered: [[1.045, 1.0, acc]], pencil: [[1.045, 0.99, acc]], flared: [[0.62, 0.52, acc]], mini: [[0.8, 0.76, acc]], maxi: [[1.045, 1.0, acc]], mermaid: [[0.44, 0.38, acc]], pleated: [[1.045, 1.0, acc]] };
      if (style === 'pleated') {
        // knife pleats: alternate panels catch the light differently
        p.push(...banded(sliceProf(prof, 1.045, 0.99), [[1.045, 0.99, acc]], acc, sz));
        const body = sliceProf(prof, 0.99, 0.44), N = 28;
        for (let k = 0; k < N; k++) {
          const t0 = (k / N) * Math.PI * 2, t1 = ((k + 1) / N) * Math.PI * 2;
          p.push({ g: G.lathe(body, { seg: 3, t0, t1, sz }), m: { ...main, tint: k % 2 ? 0.78 : 1.04 } });
        }
        return p;
      }
      const parts = banded(prof, BANDS[style] || [[0.3, 0.12, acc]], main, sz);
      if (style === 'flared') parts.forEach((pt) => G.xf(pt.g, (q) => { const a = Math.atan2(q[2], q[0]); const k = 1 + 0.045 * Math.sin(a * 26) * Math.min(1, (1.0 - q[1]) / 0.35); return q[1] < 1.0 ? [q[0] * k, q[1], q[2] * k] : q; }, null));
      p.push(...parts);
      if (style === 'wrapper') p.push(panel(prof, 1.045, 0.12, FRONT - 0.5, FRONT - 0.38, 0.004, acc, sz));
      if (style === 'tiered') [[0.798, 0.214], [0.558, 0.256], [0.308, 0.3]].forEach(([y, r]) => p.push(ringY(y, r, sz, 0.008, acc)));
      return p;
    }
    const pelvis = [[0.142, 1.045], [0.152, 0.96], [0.18, 0.9], [0.19, 0.84], [0.165, 0.8], [0.06, 0.78], [0.001, 0.775]];
    const wide = style === 'sokoto' ? 0.03 : 0;
    p.push({ g: G.lathe(pelvis.map(([r, y]) => [r > 0.01 ? r + wide * Math.min(1, (1.045 - y) / 0.15) : r, y]), { seg: 48, sz }), m: main });
    if (!e.tucked) p.push(ringY(1.035, 0.148, sz, 0.016, e.bmode === 'plain' ? main : acc));
    if (style === 'paperbag') p.push(ringY(1.07, 0.158, sz, 0.022, main), ringY(1.04, 0.152, sz, 0.012, acc));
    const END = { cigarette: 0.2, chinos: 0.08, shorts: 0.54, wshorts: 0.66, joggers: 0.14, bermuda: 0.4, culottes: 0.3, sokoto: 0.12 };
    const end = END[style] ?? 0.06;
    const r0 = 0.105 + wide;
    // leg radius along the leg (k: 0 at hip → 1 at hem)
    const RAD = {
      wideleg: (k) => r0 + (0.17 - r0) * k, palazzo: (k) => r0 + (0.22 - r0) * k, culottes: (k) => r0 + (0.18 - r0) * k,
      joggers: (k) => r0 + (0.064 - r0) * k, shorts: (k) => r0 + (0.11 - r0) * k, wshorts: (k) => r0 + (0.11 - r0) * k, bermuda: (k) => r0 + (0.1 - r0) * k,
      slim: (k) => r0 + (0.066 - r0) * k, chinos: (k) => r0 + (0.07 - r0) * k, cigarette: (k) => r0 + (0.062 - r0) * k,
      mwide: (k) => r0 + (0.15 - r0) * k, paperbag: (k) => r0 + (0.16 - r0) * k, sokoto: (k) => r0 + 0.02 * Math.sin(k * Math.PI * 0.9) + (0.07 - r0) * k * k,
      flare: (k) => (k < 0.55 ? r0 + (0.076 - r0) * (k / 0.55) : 0.076 + (0.135 - 0.076) * ((k - 0.55) / 0.45)),
    };
    const rad = RAD[style] || ((k) => r0 + (0.084 - r0) * k);
    const spread = style === 'wideleg' ? 0.03 : style === 'palazzo' ? 0.06 : style === 'culottes' ? 0.04 : 0;
    const legPts = (L) => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const k = i / 16, y = 0.86 + (end - 0.86) * k;
        const kk = (0.86 - y) / 0.76;
        const x = L[0][0] + (L[2][0] - L[0][0]) * kk + kk * spread * Math.sign(L[0][0]);
        pts.push([x, y, 0.01 * Math.sin(kk * Math.PI)]);
      }
      return pts;
    };
    for (const L of [LEG, mir(LEG)]) {
      const pts = legPts(L), last = pts[pts.length - 1];
      p.push({ g: G.tube(pts, rad, { seg: 24 }), m: main });
      if (style === 'joggers') p.push({ g: G.tube([last, [last[0], 0.06, 0]], 0.066, { seg: 20 }), m: acc });
      if (style === 'chinos') p.push({ g: G.tube([add(last, [0, 0.045, 0]), last], rad(1) + 0.006, { seg: 20 }), m: acc });
      if (style === 'sokoto') p.push({ g: G.tube([last, [last[0], 0.06, 0]], 0.074, { seg: 20 }), m: acc });
      if (['shorts', 'wshorts', 'bermuda', 'culottes'].includes(style)) p.push({ g: G.tube([add(last, [0, 0.05, 0]), last], rad(1) + 0.004, { seg: 24 }), m: acc });
      if (style === 'cargo') p.push({ g: G.box([pts[7][0] + Math.sign(L[0][0]) * 0.09, 0.56, 0.02], 0.03, 0.14, 0.11), m: acc });
      if (e.bmode !== 'plain' && ['straight', 'wstraight', 'wideleg', 'joggers', 'slim', 'palazzo', 'flare', 'mwide', 'cigarette', 'paperbag'].includes(style)) {
        const sgn = Math.sign(L[0][0]);
        const stripe = pts.map((q, i) => [q[0] + sgn * (rad(i / 16) + 0.002), q[1], q[2]]);
        p.push({ g: G.tube(stripe, 0.012, { seg: 8 }), m: acc });
      }
    }
    return p;
  }

  // ── shoes (side profiles, toe → +x, metres) ──────────────────────────
  const S = 0.00092;
  const poly = (pts) => pts.map(([x, y]) => [x * S, -y * S]);
  const taper = (x) => (x > 0.06 ? 1 - Math.pow((x - 0.06) / 0.085, 2) * 0.45 : x < -0.1 ? 0.88 : 1);
  const SHOE_P = {
    sneakers: { sole: [[-142, -10], [-140, 14], [142, 14], [152, 0], [136, -14], [-128, -16]], upper: [[-138, -14], [-146, -60], [-126, -86], [-104, -100], [-74, -96], [-50, -92], [-30, -78], [10, -60], [70, -50], [122, -42], [140, -24], [136, -14]], panels: [[[60, -52], [120, -44], [140, -24], [136, -14], [80, -14]], [[-138, -14], [-146, -60], [-126, -86], [-108, -94], [-118, -50], [-100, -14]], [[-86, -30], [-10, -70], [62, -58], [0, -38], [-74, -16]]], soleCol: 'light' },
    heels: { sole: [[-122, -70], [-60, -36], [20, 0], [138, 4], [136, 12], [20, 10], [-60, -26], [-122, -62]], heel: [[-126, -66], [-104, -58], [-110, 14], [-119, 14]], upper: [[-128, -115], [-60, -62], [10, -40], [90, -36], [136, -14], [138, 4], [20, 0], [-60, -36], [-122, -70]], upperTex: true },
    flats: { sole: [[-136, -6], [138, -6], [146, -2], [140, 6], [-134, 6], [-142, 0]], upper: [[-134, -50], [-138, -24], [-134, -6], [136, -6], [146, -14], [130, -36], [60, -44], [0, -44], [-40, -40], [-80, -56], [-110, -60]], upperTex: true },
    sandals: { sole: [[-138, -10], [136, -10], [146, -4], [138, 14], [-134, 14], [-144, 2]], straps: true },
    loafers: { sole: [[-140, -14], [140, -14], [148, 0], [134, 12], [-130, 12], [-142, 0]], upper: [[-138, -14], [-146, -50], [-128, -66], [-90, -74], [-40, -62], [20, -56], [80, -48], [130, -40], [142, -22], [136, -14]], panels: [[[-26, -60], [40, -60], [90, -48], [122, -40], [132, -24], [60, -26], [-16, -34]]] },
    boots: { sole: [[-140, -12], [140, -12], [150, 2], [134, 16], [-130, 16], [-144, 2]], upper: [[-130, -12], [-140, -60], [-132, -170], [-70, -170], [-60, -100], [-30, -72], [40, -56], [100, -46], [138, -38], [142, -20], [136, -12]], panels: [[[-112, -170], [-80, -170], [-90, -78], [-108, -78]]] },
    oxfords: { sole: [[-140, -14], [140, -14], [148, 0], [134, 12], [-130, 12], [-142, 0]], upper: [[-138, -14], [-146, -54], [-126, -72], [-96, -82], [-60, -74], [-10, -62], [60, -50], [122, -42], [140, -24], [136, -14]], panels: [[[68, -50], [124, -42], [142, -22], [136, -14], [74, -14]], [[-138, -14], [-146, -54], [-126, -72], [-104, -74], [-112, -40], [-96, -14]]] },
    mules: { sole: [[-136, -6], [138, -6], [146, -2], [140, 6], [-134, 6], [-142, 0]], heel: [[-136, 6], [-104, 6], [-106, 14], [-132, 14]], upper: [[-30, -6], [-6, -46], [60, -50], [130, -38], [146, -14], [136, -6]], upperTex: true },
    wedges: { sole: [[-136, -58], [-60, -42], [40, -14], [138, -4], [146, 4], [140, 14], [-134, 14], [-140, -20]], soleCol: 'cork', upper: [[-128, -112], [-96, -92], [-60, -62], [0, -40], [90, -34], [136, -12], [138, -4], [40, -14], [-60, -42], [-136, -58]], upperTex: true },
    wboots: { sole: [[-138, -12], [140, -12], [150, 2], [134, 14], [-128, 14], [-142, 2]], heel: [[-140, 2], [-100, 2], [-102, 22], [-136, 22]], lift: 0.008, upper: [[-130, -12], [-140, -60], [-134, -140], [-76, -140], [-62, -96], [-30, -70], [40, -56], [100, -46], [138, -38], [142, -20], [136, -12]], panels: [[[-20, -66], [40, -56], [100, -46], [138, -38], [142, -20], [136, -12], [-20, -12]]] },
    monk: { sole: [[-140, -14], [140, -14], [148, 0], [134, 12], [-130, 12], [-142, 0]], upper: [[-138, -14], [-146, -54], [-126, -72], [-96, -82], [-60, -74], [-10, -62], [60, -50], [122, -42], [140, -24], [136, -14]], panels: [[[-10, -62], [60, -50], [122, -42], [142, -22], [136, -14], [-6, -14]]], buckle: true },
    slingback: { sole: [[-122, -70], [-60, -36], [20, 0], [150, 2], [146, 12], [20, 10], [-60, -26], [-122, -62]], heel: [[-126, -66], [-104, -58], [-110, 14], [-119, 14]], upper: [[-20, -44], [20, -38], [96, -34], [152, -4], [146, 4], [20, 0], [-24, -22]], upperTex: true, sling: true },
    espadrilles: { sole: [[-136, -14], [138, -14], [148, -4], [140, 14], [-134, 14], [-144, 0]], soleCol: 'jute', upper: [[-134, -50], [-138, -24], [-134, -14], [136, -14], [146, -20], [130, -40], [60, -50], [0, -50], [-40, -44], [-80, -56], [-110, -60]], upperTex: true },
    babouche: { sole: [[-138, -6], [150, -6], [158, -2], [146, 6], [-134, 6], [-142, 0]], upper: [[-132, -6], [-126, -22], [-60, -30], [20, -46], [100, -42], [158, -6], [146, -6]], upperTex: true },
    brogues: { sole: [[-140, -14], [140, -14], [148, 0], [134, 12], [-130, 12], [-142, 0]], upper: [[-138, -14], [-146, -54], [-126, -72], [-96, -82], [-60, -74], [-10, -62], [60, -50], [122, -42], [140, -24], [136, -14]], panels: [[[30, -56], [90, -48], [124, -42], [142, -22], [136, -14], [96, -14], [70, -34]], [[-138, -14], [-146, -54], [-126, -72], [-104, -74], [-112, -40], [-96, -14]]], perf: true },
    slides: { sole: [[-138, -12], [136, -12], [146, -4], [138, 14], [-134, 14], [-144, 2]], band: true },
    hightops: { sole: [[-142, -12], [-140, 14], [142, 14], [152, 0], [136, -14], [-128, -16]], upper: [[-138, -14], [-148, -80], [-142, -160], [-88, -160], [-70, -104], [-30, -80], [10, -62], [70, -50], [122, -42], [140, -24], [136, -14]], panels: [[[60, -52], [120, -44], [140, -24], [136, -14], [80, -14]], [[-142, -160], [-88, -160], [-84, -130], [-144, -130]], [[-86, -30], [-10, -72], [62, -58], [0, -38], [-74, -16]]], soleCol: 'light', laces: true },
    msandals: { sole: [[-140, -12], [138, -12], [148, -4], [140, 14], [-136, 14], [-146, 2]], straps: true, mens: true },
  };
  function shoe(style, e, platform) {
    const d = SHOE_P[style] || SHOE_P.sneakers;
    const p = [];
    const lift = platform ? 0.013 : 0;
    const up = (g) => G.xf(g, (q) => [q[0], q[1] + lift, q[2]], null);
    const solePts = poly(d.sole);
    const soleM = d.soleCol === 'light' || style === 'sneakers' ? { color: [0.95, 0.94, 0.9] } : d.soleCol === 'jute' ? { color: [0.78, 0.66, 0.46], spec: 0.1 } : d.soleCol === 'cork' ? { color: [0.7, 0.53, 0.33], spec: 0.15 } : { color: [0.1, 0.1, 0.11], spec: 0.4 };
    const raise = d.lift ? (g) => G.xf(g, (q) => [q[0], q[1] + d.lift, q[2]], null) : (g) => g;
    p.push({ g: raise(G.extrude(platform ? poly([[-144, -26], [-142, 14], [142, 14], [154, -6], [136, -28], [-128, -30]]) : solePts, 0.1, taper)), m: soleM });
    if (d.heel) p.push({ g: d.lift ? G.xf(G.extrude(poly(d.heel), 0.06), (q) => [q[0], q[1] + d.lift + 0.0, q[2]], null) : G.extrude(poly(d.heel), 0.03), m: { color: [0.1, 0.1, 0.11], spec: 0.5 } });
    if (d.upper) p.push({ g: raise(up(G.extrude(poly(d.upper), 0.084, taper))), m: d.upperTex ? e.TEX : e.BASE });
    (d.panels || []).forEach((pp) => p.push({ g: raise(up(G.extrude(poly(pp), 0.088, taper))), m: e.TEX }));
    if (d.sling) {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const t = (i / 14) * Math.PI; pts.push([-0.112 - 0.016 * Math.sin(t), 0.1, 0.03 * Math.cos(t)]); }
      p.push({ g: G.tube(pts, 0.004, { seg: 8 }), m: e.BASE });
    }
    if (d.perf) for (let i = 0; i < 9; i++) { const t = i / 8; p.push({ g: G.sphere([0.035 + t * 0.09, 0.05 - t * 0.03, 0.044 - t * 0.004], 0.0028, { seg: 6, rings: 4 }), m: { color: [0.08, 0.07, 0.07] } }); }
    if (d.buckle) p.push({ g: G.box([-0.035, 0.05, 0.044], 0.05, 0.016, 0.006), m: e.BASE }, { g: G.box([-0.045, 0.05, 0.048], 0.016, 0.02, 0.004), m: GOLD });
    if (d.band) for (let i = 0; i < 6; i++) {
      const xc = -0.005 + i * 0.016, pts = [];
      for (let j = 0; j <= 12; j++) { const t = (j / 12) * Math.PI; pts.push([xc, 0.012 + Math.sin(t) * 0.04, Math.cos(t) * 0.048]); }
      p.push({ g: G.tube(pts, 0.0095, { seg: 8 }), m: i === 0 || i === 5 ? e.BASE : e.TEX });
    }
    if (d.straps) {
      for (const [x0, x1, h] of [[0.06, 0.12, 0.03], [-0.01, 0.05, 0.035], [-0.11, -0.07, 0.05]]) {
        const pts = [];
        for (let i = 0; i <= 12; i++) { const t = (i / 12) * Math.PI; pts.push([(x0 + x1) / 2, 0.01 + Math.sin(t) * h, Math.cos(t) * 0.045]); }
        p.push({ g: G.tube(pts, d.mens ? 0.011 : 0.008, { seg: 8 }), m: d.mens && x0 < 0 ? e.BASE : e.TEX });
      }
    }
    if (style === 'sneakers' || d.laces) for (let i = 0; i < (d.laces ? 6 : 4); i++) p.push({ g: G.tube([[-0.04 + i * 0.017, 0.082 - i * 0.006 + lift, 0.03], [-0.04 + i * 0.017, 0.082 - i * 0.006 + lift, -0.03]], 0.0025), m: { color: [0.96, 0.95, 0.92] } });
    if (style === 'flats') p.push({ g: G.sphere([0.02, 0.045, 0], 0.012, { sz: 3 }), m: e.BASE });
    return p;
  }
  const shoesPair = (style, e, platform, layout) => {
    const one = shoe(style, e, platform);
    const out = [];
    const place = (R, t, s) => one.forEach((pt) => {
      const g = { p: pt.g.p.slice(), n: pt.g.n.slice(), u: pt.g.u.slice() };
      out.push({ g: G.place(g, R, t, s), m: pt.m });
    });
    if (layout === 'feet') { place(G.rotY(-Math.PI / 2), [0.075, 0, 0.03], 0.95); place(G.rotY(-Math.PI / 2), [-0.075, 0, 0.03], 0.95); }
    else { place(G.rotY(0), [0, 0, 0.075], 1); place(G.rotY(0), [-0.04, 0, -0.085], 1); }
    return out;
  };

  // ── bags (sitting on the floor) ──────────────────────────────────────
  function bag(kind, e) {
    const v = e.v, p = [];
    const handle = (x0, x1, y0, h, z, m, r = 0.009) => ({ g: G.tube(arc(x0, x1, y0, h, z), r, { seg: 10 }), m });
    if (kind === 'tote') {
      const W = 0.38, H = 0.4, D = 0.11;
      if (v === 'basket') {
        p.push({ g: G.lathe([[0.001, 0.0], [0.15, 0.0], [0.17, 0.03], [0.19, 0.3], [0.188, 0.32]], { seg: 48, sz: 0.62 }), m: e.TEX });
        p.push(ringY(0.315, 0.19, 0.62, 0.012, e.LEATHER), ringY(0.02, 0.16, 0.62, 0.01, e.LEATHER));
        p.push(handle(-0.09, 0.09, 0.32, 0.17, 0.07, e.LEATHER, 0.011), handle(-0.09, 0.09, 0.32, 0.17, -0.07, e.LEATHER, 0.011));
        return p;
      }
      if (v === 'trim') {
        p.push({ g: G.box([0, H / 2, 0], W, H, D), m: e.TEX });
        p.push({ g: G.box([0, H - 0.03, 0], W + 0.004, 0.06, D + 0.004), m: e.LEATHER }, { g: G.box([0, 0.025, 0], W + 0.004, 0.05, D + 0.004), m: e.LEATHER });
        for (const x of [-W / 2, W / 2]) p.push({ g: G.box([x, H / 2, 0], 0.012, H, D + 0.006), m: e.LEATHER });
        p.push(handle(-0.1, 0.1, 0.4, 0.17, D / 2 - 0.01, e.LEATHER, 0.011), handle(-0.1, 0.1, 0.4, 0.15, -D / 2 + 0.01, e.LEATHER, 0.011));
        return p;
      }
      if (v === 'twotone') { p.push({ g: G.box([0, 0.3, 0], W, 0.2, D), m: e.BASE }, { g: G.box([0, 0.1, 0], W, 0.2, D), m: e.TEX }); }
      else p.push({ g: G.box([0, H / 2, 0], W, H, D), m: v === 'full' ? e.TEX : e.BASE });
      if (v === 'band') p.push({ g: G.box([0, 0.2, 0], W + 0.003, 0.11, D + 0.003), m: e.TEX });
      if (v === 'pocket') p.push({ g: G.box([0, 0.14, D / 2 + 0.003], 0.27, 0.2, 0.006), m: e.TEX });
      p.push(handle(-0.1, 0.1, 0.4, 0.17, D / 2 - 0.01, e.HANDLE, 0.011), handle(-0.1, 0.1, 0.4, 0.15, -D / 2 + 0.01, e.HANDLE, 0.011));
      return p;
    }
    if (kind === 'crossbag') {
      // the strap is always the last part (the outfit drops it and draws its own)
      const strap = (w, y) => ({ g: G.tube(arc(-w, w, y, 0.45, 0, 30), 0.007, { seg: 8 }), m: e.LEATHER });
      if (v === 'saddle') {
        const dshape = (r, y0, yMin = -1) => [[-r, y0], [r, y0], ...Array.from({ length: 23 }, (_, i) => { const t = ((i + 1) / 24) * Math.PI; return [r * Math.cos(t), Math.max(yMin, y0 - r * 1.1 * Math.sin(t))]; })];
        p.push({ g: G.extrude(dshape(0.13, 0.17), 0.06), m: e.LEATHER });
        p.push({ g: G.place(G.extrude(dshape(0.124, 0.172, 0.07), 0.006), G.rotY(0), [0, 0, 0.033]), m: e.TEX });
        p.push({ g: G.box([0, 0.075, 0.038], 0.02, 0.02, 0.006), m: GOLD });
        p.push(strap(0.125, 0.17));
        return p;
      }
      if (v === 'belt') {
        const g = G.lathe([[0.001, 0.15], [0.04, 0.145], [0.055, 0.11], [0.06, 0.0], [0.055, -0.11], [0.04, -0.145], [0.001, -0.15]], { seg: 36 });
        G.place(g, G.rotZ(Math.PI / 2), [0, 0.07, 0]);
        G.xf(g, (q) => [q[0], q[1], q[2] * 0.55], null);
        p.push({ g, m: e.TEX });
        p.push({ g: G.tube(Array.from({ length: 21 }, (_, i) => { const x = -0.12 + (i / 20) * 0.24; return [x, 0.105, 0.022]; }), 0.003), m: GOLD });
        p.push({ g: G.box([0.1, 0.103, 0.026], 0.012, 0.018, 0.004), m: GOLD });
        p.push(strap(0.15, 0.07));
        return p;
      }
      if (v === 'barrel') {
        const g = G.lathe([[0.001, 0.13], [0.06, 0.13], [0.07, 0.11], [0.07, -0.11], [0.06, -0.13], [0.001, -0.13]], { seg: 36 });
        G.place(g, G.rotZ(Math.PI / 2), [0, 0.075, 0]);
        p.push({ g, m: e.TEX });
        for (const x of [-0.131, 0.131]) p.push({ g: G.place(G.extrude(Array.from({ length: 30 }, (_, i) => [0.068 * Math.cos((i / 30) * Math.PI * 2), 0.068 * Math.sin((i / 30) * Math.PI * 2)]), 0.006), G.rotY(Math.PI / 2), [x, 0.075, 0]), m: e.LEATHER });
        p.push({ g: G.tube(Array.from({ length: 21 }, (_, i) => [-0.12 + (i / 20) * 0.24, 0.142, 0.012]), 0.003), m: GOLD });
        p.push(strap(0.13, 0.08));
        return p;
      }
      if (v === 'phone') {
        p.push({ g: G.box([0, 0.095, 0], 0.11, 0.19, 0.035), m: e.TEX });
        p.push({ g: G.box([0, 0.165, 0.019], 0.112, 0.05, 0.004), m: e.LEATHER }, { g: G.box([0, 0.145, 0.022], 0.016, 0.014, 0.004), m: GOLD });
        p.push(strap(0.055, 0.19));
        return p;
      }
      p.push({ g: G.box([0, 0.08, 0], 0.24, 0.16, 0.07), m: v === 'full' ? e.TEX : e.LEATHER });
      p.push({ g: G.box([0, 0.12, 0.037], 0.244, 0.08, 0.006), m: v === 'stripe' ? e.BASE : e.TEX });
      p.push({ g: G.box([0, 0.165, 0], 0.244, 0.006, 0.074), m: v === 'stripe' ? e.BASE : e.TEX });
      if (v === 'stripe') p.push({ g: G.box([0, 0.125, 0.041], 0.246, 0.024, 0.002), m: e.TEX });
      p.push({ g: G.box([0, 0.085, 0.041], 0.022, 0.02, 0.006), m: GOLD });
      p.push({ g: G.tube(arc(-0.115, 0.115, 0.16, 0.45, 0, 30), 0.007, { seg: 8 }), m: e.LEATHER });
      return p;
    }
    if (kind === 'womenbag') {
      if (v === 'clutch') {
        p.push({ g: G.box([0, 0.08, 0], 0.3, 0.16, 0.04), m: e.TEX }, { g: G.box([0, 0.125, 0.022], 0.302, 0.07, 0.004), m: e.BASE }, { g: G.sphere([0, 0.09, 0.026], 0.008, { seg: 10, rings: 6 }), m: GOLD });
        return p;
      }
      if (v === 'bucket') {
        p.push({ g: G.lathe([[0.001, 0.0], [0.11, 0.0], [0.12, 0.04], [0.12, 0.24], [0.112, 0.28]], { seg: 40 }), m: e.TEX });
        p.push(ringY(0.27, 0.116, 1, 0.012, e.BASE), handle(-0.11, 0.11, 0.28, 0.2, 0, e.BASE, 0.008));
        return p;
      }
      if (v === 'baguette') {
        p.push({ g: G.box([0, 0.06, 0], 0.27, 0.12, 0.06), m: e.TEX }, { g: G.box([0, 0.098, 0.032], 0.272, 0.048, 0.005), m: e.BASE });
        p.push({ g: G.box([0, 0.085, 0.036], 0.035, 0.018, 0.004), m: GOLD });
        p.push({ g: G.tube(arc(-0.1, 0.1, 0.12, 0.06, 0, 26), 0.008, { seg: 8 }), m: e.BASE });
        return p;
      }
      if (v === 'kiondo') {
        p.push({ g: G.lathe([[0.001, 0.0], [0.12, 0.0], [0.14, 0.03], [0.15, 0.22], [0.146, 0.25]], { seg: 48, sz: 0.75 }), m: e.TEX });
        p.push(ringY(0.245, 0.147, 0.75, 0.01, e.BASE), ringY(0.12, 0.15, 0.75, 0.005, e.BASE));
        p.push({ g: G.tube(arc(-0.1, 0.1, 0.25, 0.26, 0.06, 26), 0.009, { seg: 8 }), m: e.BASE }, { g: G.tube(arc(-0.1, 0.1, 0.25, 0.26, -0.06, 26), 0.009, { seg: 8 }), m: e.BASE });
        return p;
      }
      if (v === 'hobo') {
        const pts = [];
        for (let i = 0; i <= 20; i++) { const t = Math.PI + (i / 20) * Math.PI; pts.push([0.17 * Math.cos(t), 0.15 + 0.14 * Math.sin(t)]); }
        for (let i = 19; i >= 1; i--) { const t = (i / 20) * Math.PI; pts.push([0.17 * Math.cos(t), 0.15 - 0.035 * Math.sin(t)]); }
        p.push({ g: G.extrude(pts, 0.1, (x) => 1 - Math.pow(x / 0.18, 2) * 0.6), m: e.TEX });
        p.push({ g: G.tube(arc(-0.155, 0.155, 0.15, 0.24, 0, 30), 0.012, { seg: 10 }), m: e.BASE });
        p.push({ g: G.box([0, 0.12, 0.05], 0.03, 0.02, 0.006), m: GOLD });
        return p;
      }
      if (v === 'boxbag') {
        p.push({ g: G.box([0, 0.08, 0], 0.22, 0.16, 0.12), m: e.TEX }, { g: G.box([0, 0.175, 0], 0.226, 0.035, 0.126), m: e.BASE });
        p.push({ g: G.box([0, 0.15, 0.064], 0.03, 0.03, 0.006), m: GOLD });
        p.push(handle(-0.05, 0.05, 0.19, 0.08, 0, e.BASE, 0.008));
        return p;
      }
      if (v === 'round') {
        const circ = (r) => Array.from({ length: 40 }, (_, i) => [r * Math.cos((i / 40) * Math.PI * 2), r * Math.sin((i / 40) * Math.PI * 2)]);
        p.push({ g: G.place(G.extrude(circ(0.12), 0.055), G.rotY(0), [0, 0.125, 0]), m: e.TEX });
        p.push({ g: G.tube(Array.from({ length: 41 }, (_, i) => [0.121 * Math.cos((i / 40) * Math.PI * 2), 0.125 + 0.121 * Math.sin((i / 40) * Math.PI * 2), 0]), 0.03, { seg: 14 }), m: e.BASE });
        p.push({ g: G.tube(arc(-0.06, 0.06, 0.24, 0.09, 0, 20), 0.008, { seg: 8 }), m: GOLD });
        return p;
      }
      if (v === 'shoulder') {
        p.push({ g: G.box([0, 0.09, 0], 0.26, 0.16, 0.07), m: e.TEX }, { g: G.box([0, 0.1, 0.036], 0.262, 0.035, 0.004), m: e.BASE }, { g: G.box([0, 0.1, 0.04], 0.03, 0.045, 0.004), m: GOLD });
        p.push({ g: G.tube(arc(-0.12, 0.12, 0.17, 0.26, 0, 30), 0.004, { seg: 8 }), m: GOLD });
        return p;
      }
      p.push({ g: G.box([0, 0.11, 0], 0.3, 0.22, 0.13), m: e.TEX }, { g: G.box([0, 0.19, 0.066], 0.302, 0.07, 0.004), m: e.BASE }, { g: G.box([0, 0.155, 0.07], 0.026, 0.02, 0.006), m: GOLD });
      p.push(handle(-0.06, 0.06, 0.22, 0.1, 0, e.BASE, 0.01));
      return p;
    }
    // men's bags
    if (v === 'camera') {
      p.push({ g: G.box([0, 0.09, 0], 0.22, 0.18, 0.11), m: e.TEX }, { g: G.box([0, 0.165, 0.004], 0.224, 0.05, 0.116), m: e.BASE });
      p.push({ g: G.box([0, 0.075, 0.062], 0.15, 0.09, 0.016), m: e.BASE }, { g: G.box([0, 0.11, 0.072], 0.02, 0.016, 0.004), m: GOLD });
      p.push({ g: G.tube(arc(-0.11, 0.11, 0.17, 0.32, 0, 30), 0.009, { seg: 8 }), m: e.BASE });
      return p;
    }
    if (v === 'backpack') {
      p.push({ g: G.box([0, 0.21, 0], 0.3, 0.42, 0.14), m: e.BASE });
      p.push({ g: G.box([0, 0.12, 0.08], 0.24, 0.17, 0.03), m: e.TEX }, { g: G.box([0, 0.36, 0.004], 0.304, 0.12, 0.146), m: e.TEX });
      for (const x of [-0.08, 0.08]) {
        p.push({ g: G.tube([[x, 0.4, -0.075], [x * 1.2, 0.25, -0.11], [x * 1.3, 0.05, -0.08]], 0.014, { seg: 8 }), m: e.BASE });
        p.push({ g: G.box([x, 0.33, 0.075], 0.025, 0.08, 0.004), m: e.BASE });
      }
      p.push(handle(-0.04, 0.04, 0.42, 0.05, -0.02, e.BASE, 0.009));
      return p;
    }
    if (v === 'sling') {
      const g = G.lathe([[0.001, 0.17], [0.06, 0.16], [0.075, 0.1], [0.075, -0.1], [0.06, -0.16], [0.001, -0.17]], { seg: 36 });
      G.xf(g, (q) => [q[0], q[1], q[2] * 0.6], null);
      G.place(g, G.rotZ(Math.PI / 2 - 0.3), [0, 0.1, 0]);
      p.push({ g, m: e.TEX });
      p.push({ g: G.tube(arc(-0.16, 0.14, 0.05, 0.5, 0, 30), 0.012, { seg: 8 }), m: e.BASE });
      p.push({ g: G.box([0.0, 0.1, 0.048], 0.18, 0.012, 0.004), m: e.BASE });
      return p;
    }
    if (v === 'pouch') {
      p.push({ g: G.box([0, 0.12, 0], 0.34, 0.24, 0.03), m: e.TEX }, { g: G.box([0, 0.228, 0], 0.342, 0.03, 0.034), m: e.BASE });
      p.push({ g: G.box([0.13, 0.228, 0.018], 0.02, 0.02, 0.004), m: GOLD });
      p.push({ g: G.tube(Array.from({ length: 17 }, (_, i) => { const t = (i / 16) * Math.PI; return [0.17 + Math.sin(t) * 0.07, 0.21 - (1 - Math.cos(t)) * 0.05, 0]; }), 0.006, { seg: 8 }), m: e.BASE });
      return p;
    }
    if (v === 'messenger') {
      p.push({ g: G.box([0, 0.13, 0], 0.38, 0.26, 0.11), m: e.BASE }, { g: G.box([0, 0.17, 0.057], 0.384, 0.18, 0.006), m: e.TEX }, { g: G.box([0, 0.262, 0], 0.384, 0.006, 0.114), m: e.TEX });
      for (const x of [-0.08, 0.08]) p.push({ g: G.box([x, 0.12, 0.062], 0.022, 0.12, 0.004), m: e.BASE });
      p.push({ g: G.tube(arc(-0.18, 0.18, 0.2, 0.5, 0, 30), 0.012, { seg: 8 }), m: e.BASE });
      return p;
    }
    if (v === 'duffel') {
      const g = G.lathe([[0.001, 0.27], [0.12, 0.26], [0.14, 0.2], [0.14, -0.2], [0.12, -0.26], [0.001, -0.27]], { seg: 40 });
      G.place(g, G.rotZ(Math.PI / 2), [0, 0.14, 0]);
      p.push({ g, m: e.TEX });
      for (const x of [-0.22, 0.22]) p.push({ g: G.place(G.lathe([[0.142, 0.02], [0.142, -0.02]], { seg: 40 }), G.rotZ(Math.PI / 2), [x, 0.14, 0]), m: e.BASE });
      p.push(handle(-0.08, 0.08, 0.27, 0.12, 0.02, e.BASE, 0.012), handle(-0.08, 0.08, 0.27, 0.12, -0.02, e.BASE, 0.012));
      return p;
    }
    p.push({ g: G.box([0, 0.15, 0], 0.42, 0.3, 0.1), m: e.BASE }, { g: G.box([0, 0.13, 0.051], 0.38, 0.2, 0.004), m: e.TEX });
    for (const x of [-0.12, 0.12]) p.push({ g: G.box([x, 0.27, 0.051], 0.035, 0.025, 0.006), m: GOLD });
    p.push(handle(-0.055, 0.055, 0.3, 0.06, 0, e.BASE, 0.011));
    return p;
  }

  // ── beads ────────────────────────────────────────────────────────────
  const unitBead = G.sphere([0, 0, 0], 1, { seg: 12, rings: 8, wholeUV: true });
  function bead(c, r, m, kind, T) {
    T = T ? norm(T) : [1, 0, 0];
    const ref = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const N = norm(cross(T, ref)), B = cross(T, N);
    const sT = kind === 'oval' ? 1.45 : kind === 'tube' ? 1.7 : kind === 'disc' ? 0.38 : 1;
    const sR = kind === 'disc' ? 1.15 : kind === 'tube' ? 0.78 : kind === 'oval' ? 0.95 : 1;
    const g = { p: [], n: unitBead.n.slice(), u: unitBead.u.slice() };
    for (let i = 0; i < unitBead.p.length; i += 3) {
      const x = unitBead.p[i], y = unitBead.p[i + 1], z = unitBead.p[i + 2];
      const q = add(c, add(mulS(T, y * r * sT), add(mulS(N, x * r * sR), mulS(B, z * r * sR))));
      g.p.push(q[0], q[1], q[2]);
      const nx = unitBead.n[i], ny = unitBead.n[i + 1], nz = unitBead.n[i + 2];
      const nn = norm(add(mulS(T, ny / sT), add(mulS(N, nx / sR), mulS(B, nz / sR))));
      g.n[i] = nn[0]; g.n[i + 1] = nn[1]; g.n[i + 2] = nn[2];
    }
    return { g, m };
  }
  // a strand following 3D points; look(i) → {kind, r, m}
  const strand = (pts, look, closed = true) => pts.map((q, i) => {
    const a = pts[closed ? (i - 1 + pts.length) % pts.length : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % pts.length : Math.min(pts.length - 1, i + 1)];
    const L = look(i);
    return bead(q, L.r, L.m, L.kind, sub(b, a));
  });
  // a necklace ring that lies on the chest (centre 0, neck at y0)
  const necklaceRing = (R, Rz, y0, drop, n, br, over = 0) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, c = Math.cos(t);
      const x = R * Math.sin(t);
      const y = y0 - drop * Math.pow((1 + c) / 2, 2);
      let z = Rz * c;
      const rr = rAt(y);
      const re = rr + over;
      const surf = (DZ + over * 0.8) * Math.sqrt(Math.max(0, re * re - x * x)) + br * 1.05;
      z = c >= 0 ? Math.max(z, surf) : Math.min(z, -surf);
      // over the shoulders the body is nearly flat, so pushing sideways is not enough:
      // lift the bead until it rests on top of the body instead of sinking into it
      let yy = y;
      const rho = Math.sqrt(x * x + (z / (DZ + over * 0.8)) ** 2);
      for (let k = 0; k < 80 && yy > 1.3 && rho < rAt(yy) + over + br * 1.2; k++) yy += 0.0012;
      pts.push([x, yy, z]);
    }
    return pts;
  };
  const COWRIE = { color: [0.95, 0.92, 0.84], spec: 0.7 };
  function necklace(style, e, over = 0) {
    const NR = (R, Rz, y0, drop, n, br) => necklaceRing(R + over * 0.6, Rz + over * 0.6, y0, drop, n, br, over);
    const ink = (i) => e.INKS[((i % e.INKS.length) + e.INKS.length) % e.INKS.length];
    const p = [];
    if (style === 'collar') {
      for (let j = 0; j < 9; j++) {
        const R = 0.072 + j * 0.0095, r = 0.0052; const necklaceRing = NR;
        p.push(...strand(necklaceRing(R, R * 0.85, 1.396 - j * 0.002, j * 0.009, Math.round((2 * Math.PI * R) / (2.1 * r)), r), (i) => ({ kind: 'round', r, m: j === 4 ? e.BEADTEX : j % 3 === 1 && i % 8 < 4 ? ink(j + 2) : ink(j) })));
      }
    } else if (style === 'coral') {
      for (let j = 0; j < 6; j++) {
        const R = 0.07 + j * 0.0075, r = 0.0065; const necklaceRing = NR;
        p.push(...strand(necklaceRing(R, R * 0.85, 1.398 - j * 0.012, 0.012 + j * 0.012, Math.round((2 * Math.PI * R) / (2.9 * r)), r), (i) => (i % 3 === 0 ? { kind: 'round', r: r * 1.2, m: i % 6 === 0 ? e.BEADTEX : ink(0) } : { kind: 'tube', r: r * 0.85, m: ink(j + 1) })));
      }
    } else if (style === 'chunky') {
      p.push(...strand(NR(0.086, 0.075, 1.396, 0.065, 22, 0.014), (i) => ({ kind: i % 2 ? 'disc' : 'round', r: i % 2 ? 0.011 : 0.016, m: i % 4 === 0 ? e.BEADTEX : i % 2 ? GOLD : ink(i >> 1) })));
    } else if (style === 'tiered') {
      [[0.074, 0.03], [0.084, 0.07], [0.094, 0.11]].forEach(([R, drop], j) => {
        const pts = NR(R, R * 0.86, 1.396 - j * 0.004, drop, Math.round((2 * Math.PI * R) / 0.011), 0.005);
        p.push(...strand(pts, (i) => ({ kind: 'round', r: 0.005, m: j === 1 ? GOLD : ink(j) })));
        pts.forEach((q, i) => {
          if (q[2] < 0.03 || i % 3) return;
          for (let k = 1; k <= 2; k++) {
            const y = q[1] - k * 0.012, z = (DZ + over * 0.8) * Math.sqrt(Math.max(0, (rAt(y) + over) ** 2 - q[0] * q[0])) + 0.007;
            p.push(bead([q[0], y, Math.max(z, q[2])], k === 2 ? 0.0065 : 0.004, k === 2 ? e.BEADTEX : GOLD, k === 2 ? 'oval' : 'round', [0, 1, 0]));
          }
        });
      });
    } else if (style === 'choker') {
      [1.425, 1.442, 1.459].forEach((y, j) => {
        const r = j === 1 ? 0.0058 : 0.0042, R = 0.056 + r + over * 0.3, n = Math.round((2 * Math.PI * R) / (2.1 * r));
        p.push(...strand(hring([0, 0, 0], R, y, n), (i) => (j === 1 ? { kind: i % 4 === 0 ? 'round' : 'oval', r, m: i % 4 === 0 ? e.BEADTEX : ink(i >> 2) } : { kind: 'round', r, m: i % 2 ? GOLD : ink(j) })));
      });
    } else if (style === 'rope') {
      const pts = NR(0.086, 0.074, 1.395, 0.36, 130, 0.0045);
      p.push(...strand(pts, (i) => ({ kind: i % 10 === 0 ? 'round' : 'oval', r: i % 10 === 0 ? 0.006 : 0.0042, m: i % 10 === 0 ? e.BEADTEX : ink(i >> 1) })));
      const lo = pts[0];
      [0, 1, 2].forEach((k) => p.push(bead([lo[0], lo[1] - 0.02 - k * 0.022, lo[2] + 0.004], k === 2 ? 0.013 : 0.008, k === 2 ? e.BEADTEX : GOLD, k === 1 ? 'disc' : 'round', [0, 1, 0])));
    } else if (style === 'bib') {
      let last = [];
      for (let j = 0; j < 6; j++) {
        const R = 0.074 + j * 0.008, r = 0.0045 + j * 0.0006;
        last = NR(R, R * 0.86, 1.396 - j * 0.004, 0.014 + j * 0.019, Math.round((2 * Math.PI * R) / (2.2 * r)), r);
        p.push(...strand(last, (i) => ({ kind: 'round', r, m: j === 5 ? GOLD : (i + j) % 6 === 0 ? e.BEADTEX : ink(j) })));
      }
      last.forEach((q, i) => {
        if (q[2] < 0.05 || Math.abs(q[0]) > 0.09 || i % 2) return;
        const n = Math.round(4 - Math.abs(q[0]) * 30);
        for (let k = 1; k <= n; k++) {
          const y = q[1] - k * 0.014, z = (DZ + over * 0.8) * Math.sqrt(Math.max(0, (rAt(y) + over) ** 2 - q[0] * q[0])) + 0.007;
          p.push(bead([q[0], y, Math.max(z, q[2])], k === n ? 0.0068 : 0.0045, k === n ? e.BEADTEX : ink(i + k), k === n ? 'round' : 'oval', [0, 1, 0]));
        }
      });
    } else if (style === 'cowrie') {
      p.push(...strand(NR(0.08, 0.07, 1.394, 0.12, 38, 0.01), (i) => (i % 2 ? { kind: 'oval', r: 0.0095, m: COWRIE } : { kind: 'round', r: 0.0055, m: i % 4 === 0 ? e.BEADTEX : ink(i >> 1) })));
    } else if (style === 'pendant') {
      p.push(...strand(NR(0.08, 0.07, 1.395, 0.15, 84, 0.0035), (i) => ({ kind: 'round', r: 0.0035, m: i % 2 ? GOLD : ink(i >> 1) })));
      const y = 1.395 - 0.15 - 0.05, z = (DZ + over * 0.8) * (rAt(y) + over) + 0.012;
      const disc = G.extrude(Array.from({ length: 32 }, (_, i) => [0.045 * Math.cos((i / 32) * Math.PI * 2), 0.045 * Math.sin((i / 32) * Math.PI * 2)]), 0.008);
      p.push({ g: G.place(disc, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, y, z]), m: { ...e.BEADTEX, rep: [1 / 0.09, 1 / 0.09] } });
      p.push(ringAt([0, y, z], 0.047, 0.004, GOLD, 'yz'), { g: G.tube(Array.from({ length: 41 }, (_, i) => [0.047 * Math.cos((i / 40) * Math.PI * 2), y + 0.047 * Math.sin((i / 40) * Math.PI * 2), z + 0.004]), 0.004, { seg: 8 }), m: GOLD });
    } else {
      p.push(...strand(NR(0.074, 0.066, 1.396, 0.06, 56, 0.0055), (i) => ({ kind: 'round', r: 0.0055, m: ink(i) })));
      p.push(...strand(NR(0.084, 0.072, 1.39, 0.12, 46, 0.009), (i) => (i % 2 ? { kind: 'disc', r: 0.008, m: GOLD } : { kind: 'oval', r: 0.0085, m: i % 4 === 0 ? e.BEADTEX : ink((i >> 1) + 1) })));
      p.push(...strand(NR(0.094, 0.08, 1.385, 0.19, 40, 0.012), (i) => (i % 2 ? { kind: 'tube', r: 0.0075, m: ink((i >> 1) + 2) } : { kind: 'round', r: 0.012, m: e.BEADTEX })));
    }
    return p;
  }
  // rings around a vertical axis (bracelets): centre c, inner radius
  const hring = (c, R, y, n) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [c[0] + R * Math.cos(t), y, c[2] + R * Math.sin(t)]; });
  function bracelets(style, e, c = [0, 0, 0], core = 0.042, y0 = 0.28, sp = 1) {
    const ink = (i) => e.INKS[((i % e.INKS.length) + e.INKS.length) % e.INKS.length];
    const p = [];
    const ring = (y, r, look, gap) => { const R = core + r + 0.002; p.push(...strand(hring(c, R, y, Math.round((2 * Math.PI * R) / (gap * r))), look)); };
    if (style === 'cuff') {
      for (let j = 0; j < 6; j++) ring(y0 - 0.02 + j * 0.0085, 0.0042, (i) => ({ kind: 'round', r: 0.0042, m: j === 0 || j === 5 ? GOLD : j === 2 || j === 3 ? (i % 2 ? e.BEADTEX : ink(j)) : ink(j + (i % 2)) }), 2.05);
    } else if (style === 'charm') {
      ring(y0, 0.004, (i) => ({ kind: 'round', r: 0.004, m: ink(i) }), 2.1);
      ring(y0 - 0.02, 0.003, () => ({ kind: 'round', r: 0.003, m: GOLD }), 2.1);
      const R = core + 0.006, y = y0 - 0.035;
      const disc = G.extrude(Array.from({ length: 24 }, (_, i) => [0.016 * Math.cos((i / 24) * Math.PI * 2), 0.016 * Math.sin((i / 24) * Math.PI * 2)]), 0.004);
      p.push({ g: G.place(disc, [1, 0, 0, 0, 1, 0, 0, 0, 1], [c[0], y, c[2] + R + 0.004]), m: { ...e.BEADTEX, rep: [1 / 0.032, 1 / 0.032] } });
    } else if (style === 'brass') {
      const pts = [], N = 220, turns = 9;
      for (let i = 0; i <= N; i++) { const t = (i / N) * turns * Math.PI * 2; pts.push([c[0] + (core + 0.006) * Math.cos(t), y0 - 0.04 * Math.max(sp, 0.5) + (i / N) * 0.08 * Math.max(sp, 0.5), c[2] + (core + 0.006) * Math.sin(t)]); }
      p.push({ g: G.tube(pts, 0.0036, { seg: 6 }), m: GOLD });
    } else if (style === 'bangles') {
      const mats = [GOLD, { ...e.BEADTEX, rep: [6, 1] }, ink(0), GOLD, ink(1)];
      mats.forEach((m, j) => p.push(ringAt([c[0], y0 + (j - 2) * 0.022 * Math.max(sp, 0.5), c[2]], core + 0.007, 0.0055, m, 'xz')));
    } else if (style === 'double') {
      ring(y0 + 0.008, 0.006, (i) => ({ kind: 'round', r: 0.006, m: i % 3 === 0 ? e.BEADTEX : ink(0) }), 2.05);
      ring(y0 - 0.008, 0.006, (i) => ({ kind: 'round', r: 0.006, m: i % 3 === 1 ? GOLD : ink(1) }), 2.05);
    } else if (style === 'cowrie') {
      const R = core + 0.012, n = 14;
      p.push(...strand(hring(c, R, y0, n * 2), (i) => (i % 2 ? { kind: 'oval', r: 0.0085, m: COWRIE } : { kind: 'round', r: 0.0045, m: i % 4 === 0 ? e.BEADTEX : GOLD })));
    } else if (style === 'wrap') {
      const pts = [], turns = 4, N = 160;
      for (let i = 0; i < N; i++) { const t = (i / N) * turns * Math.PI * 2, R = core + 0.006; pts.push([c[0] + R * Math.cos(t), y0 - 0.06 * sp + (0.12 * sp * i) / N, c[2] + R * Math.sin(t)]); }
      p.push(...strand(pts, (i) => ({ kind: i % 6 === 0 ? 'round' : 'oval', r: i % 6 === 0 ? 0.0055 : 0.0038, m: i % 6 === 0 ? e.BEADTEX : ink(i >> 1) }), false));
    } else {
      ring(y0 + 0.05 * sp, 0.0055, (i) => ({ kind: 'round', r: 0.0055, m: ink(i) }), 2.1);
      ring(y0, 0.008, (i) => (i % 2 ? { kind: 'disc', r: 0.008, m: GOLD } : { kind: 'oval', r: 0.0075, m: i % 4 === 0 ? e.BEADTEX : ink(i >> 1) }), 1.7);
      ring(y0 - 0.05 * sp, 0.0085, (i) => (i % 2 ? { kind: 'tube', r: 0.0055, m: ink(i >> 1) } : { kind: 'round', r: 0.0085, m: e.BEADTEX }), 2.6);
    }
    return p;
  }
  // head (centre 0,1.625; rx .1, ry .12, rz .095)
  const headR = (y) => Math.sqrt(Math.max(0, 1 - Math.pow((y - 1.625) / 0.12, 2)));
  const headRing = (y, br, n) => { const h = headR(y); return Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [(0.1 * h + br) * Math.sin(t), y, (0.095 * h + br) * Math.cos(t)]; }); };
  function headBeads(style, e) {
    const ink = (i) => e.INKS[((i % e.INKS.length) + e.INKS.length) % e.INKS.length];
    const p = [];
    const dangles = (pts, every, lenN, gap, r, all) => pts.forEach((q, i) => {
      if (i % every) return;
      if (!all && q[2] < 0.04) return;
      for (let k = 1; k <= lenN; k++) p.push(bead([q[0], q[1] - k * gap, q[2] + 0.006], k === lenN ? r * 1.3 : r * 0.8, k === lenN ? e.BEADTEX : ink(i + k), k === lenN ? 'round' : 'oval', [0, 1, 0]));
    });
    if (style === 'band') {
      for (let j = 0; j < 5; j++) { const r = 0.0045, y = 1.66 + j * 0.0088, pts = headRing(y, r + 0.001, Math.round((2 * Math.PI * 0.1 * headR(y)) / (2.1 * r))); p.push(...strand(pts, (i) => ({ kind: 'round', r, m: j === 0 || j === 4 ? GOLD : j === 2 ? (i % 3 ? ink(i) : e.BEADTEX) : ink(j + (i % 4 < 2 ? 0 : 1)) }))); }
    } else if (style === 'veil') {
      const pts = headRing(1.7, 0.008, 34);
      p.push(...strand(pts, (i) => ({ kind: 'round', r: 0.0065, m: i % 2 ? GOLD : ink(i >> 1) })));
      dangles(pts, 1, 7, 0.013, 0.005, true);
    } else if (style === 'fulani') {
      // a line of beads over the crown, front to back, with cowries hanging at the temples
      for (let k = 0; k <= 22; k++) {
        const a = -0.15 + (k / 22) * 2.0, y = 1.625 + 0.122 * Math.sin(a + 0.6), z = 0.105 * Math.cos(a + 0.6);
        p.push(bead([0, y + 0.006, z + Math.sign(z) * 0.004], k % 4 === 0 ? 0.008 : 0.005, k % 4 === 0 ? e.BEADTEX : k % 2 ? GOLD : ink(k)));
      }
      for (const sx of [1, -1]) for (let k = 0; k < 6; k++) {
        const y = 1.68 - k * 0.018, x = sx * (0.1 * headR(Math.max(y, 1.56)) + 0.012);
        p.push(bead([x, y, 0.02], k === 5 ? 0.009 : 0.005, k === 5 ? COWRIE : k % 2 ? GOLD : e.BEADTEX, k === 5 ? 'oval' : 'round', [0, 1, 0]));
      }
    } else if (style === 'okuru') {
      // a cap of coral beads, row upon row up to the crown
      for (let j = 0; j < 9; j++) {
        const y = 1.655 + j * 0.0105, r = 0.0052, hr = headR(y), R = 0.1 * hr;
        if (R < 0.012) break;
        const pts = headRing(y, r + 0.001, Math.max(6, Math.round((2 * Math.PI * R) / (2.1 * r))));
        p.push(...strand(pts, (i) => ({ kind: 'round', r, m: j % 3 === 2 ? (i % 2 ? GOLD : e.BEADTEX) : ink(0) })));
      }
      p.push(bead([0, 1.752, 0], 0.012, e.BEADTEX), bead([0, 1.768, 0], 0.008, GOLD));
      const pts = headRing(1.655, 0.006, 40);
      dangles(pts, 4, 3, 0.014, 0.005, true);
    } else if (style === 'forehead') {
      const pts = headRing(1.69, 0.006, 44);
      p.push(...strand(pts, (i) => ({ kind: 'round', r: 0.0045, m: i % 2 ? GOLD : ink(i >> 1) })));
      for (let k = 1; k <= 5; k++) {
        const y = 1.69 - k * 0.012, z = 0.095 * headR(y) + 0.008;
        p.push(bead([0, y, z], k === 5 ? 0.009 : 0.0045, k === 5 ? e.BEADTEX : k % 2 ? GOLD : ink(k), k === 5 ? 'round' : 'oval', [0, 1, 0]));
      }
    } else if (style === 'braids') {
      const pts = headRing(1.69, 0.006, 36);
      p.push(...strand(pts, (i) => ({ kind: 'round', r: 0.0055, m: i % 3 ? ink(i) : GOLD })));
      pts.forEach((q, i) => {
        if (q[2] > 0.02 || i % 2) return;
        const a = Math.atan2(q[0], q[2]);
        for (let k = 1; k <= 11; k++) {
          const y = 1.69 - k * 0.016, hr = headR(Math.max(y, 1.53)), R = Math.max(0.07, 0.1 * hr) + 0.012, Rz = Math.max(0.065, 0.095 * hr) + 0.012;
          p.push(bead([R * Math.sin(a), y, Rz * Math.cos(a)], k === 11 ? 0.007 : 0.0048, k === 11 ? e.BEADTEX : ink(i + k), k === 11 ? 'round' : 'oval', [0, 1, 0]));
        }
      });
    } else if (style === 'tiara') {
      const pts = headRing(1.675, 0.008, 40);
      p.push(...strand(pts, (i) => ({ kind: 'round', r: 0.006, m: i % 2 ? GOLD : ink(i) })));
      pts.forEach((q, i) => {
        const c = q[2] / (0.095 * headR(1.675) + 0.008);
        if (c < 0.15) return;
        const h = Math.round(1 + 6 * c * c);
        for (let k = 1; k <= h; k++) p.push(bead([q[0], q[1] + k * 0.011, q[2]], k === h ? 0.0065 : 0.005, k === h ? e.BEADTEX : ink(i + k), k === h ? 'round' : 'oval', [0, 1, 0]));
      });
    } else {
      const pts = headRing(1.665, 0.009, 40);
      p.push(...strand(pts, (i) => ({ kind: 'round', r: i % 5 === 0 ? 0.011 : 0.0085, m: i % 5 === 0 ? e.BEADTEX : ink(i) })));
      dangles(pts, 2, 4, 0.015, 0.0055, false);
      p.push(...strand(headRing(1.698, 0.007, 26), (i) => (i % 2 ? { kind: 'tube', r: 0.0055, m: ink(i >> 1) } : { kind: 'round', r: 0.007, m: GOLD })));
      p.push(...strand(headRing(1.725, 0.0075, 16), (i) => ({ kind: 'round', r: 0.0075, m: i % 2 ? e.BEADTEX : ink(i + 2) })));
    }
    return p;
  }
  function earrings(style, e) {
    const ink = (i) => e.INKS[i % e.INKS.length];
    const p = [];
    for (const sx of [1, -1]) {
      const ear = [sx * 0.102, 1.6, 0];
      if (style === 'hoops') {
        p.push(ringAt([ear[0] + sx * 0.004, ear[1] - 0.032, ear[2]], 0.03, 0.0025, GOLD, 'yz'));
        [-0.5, 0, 0.5].forEach((a, i) => p.push(bead([ear[0] + sx * 0.004, ear[1] - 0.032 - 0.03 * Math.cos(a), 0.03 * Math.sin(a)], i === 1 ? 0.007 : 0.005, i === 1 ? e.BEADTEX : ink(i))));
      } else if (style === 'studs') {
        p.push(bead([ear[0] + sx * 0.006, ear[1] - 0.005, 0.004], 0.011, e.BEADTEX, 'disc', [sx, 0, 0]));
        p.push(ringAt([ear[0] + sx * 0.008, ear[1] - 0.005, 0.004], 0.011, 0.0018, GOLD, 'yz'));
      } else if (style === 'fulani') {
        const x = ear[0] + sx * 0.01;
        const pts = Array.from({ length: 25 }, (_, i) => { const t = Math.PI * (0.15 + (i / 24) * 1.7); return [x, ear[1] - 0.03 + 0.032 * Math.cos(t), 0.032 * Math.sin(t)]; });
        p.push({ g: G.tube(pts, (k) => 0.003 + 0.009 * Math.sin(Math.PI * k), { seg: 12 }), m: GOLD });
        p.push({ g: G.tube(pts.map((q) => [q[0] + sx * 0.002, q[1], q[2] * 0.9]), (k) => 0.002 + 0.004 * Math.sin(Math.PI * k), { seg: 8 }), m: { color: [0.8, 0.6, 0.18], spec: 1 } });
      } else if (style === 'beadhoop') {
        const x = ear[0] + sx * 0.006, n = 20;
        for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; p.push(bead([x, ear[1] - 0.026 + 0.026 * Math.cos(t), 0.026 * Math.sin(t)], 0.0042, i % 4 === 0 ? e.BEADTEX : i % 2 ? GOLD : ink(i))); }
      } else if (style === 'cowrie') {
        const x = ear[0] + sx * 0.006;
        p.push({ g: G.tube([[x, ear[1], 0], [x, ear[1] - 0.075, 0]], 0.0012), m: GOLD });
        [0, 1, 2].forEach((k) => p.push(bead([x, ear[1] - 0.016 - k * 0.026, 0], 0.011 - k * 0.001, COWRIE, 'oval', [0, 1, 0])));
        p.push(bead([x, ear[1] - 0.088, 0], 0.006, e.BEADTEX));
      } else if (style === 'fan') {
        const x = ear[0] + sx * 0.008;
        const fan = Array.from({ length: 21 }, (_, i) => { const t = Math.PI + (i / 20) * Math.PI; return [0.034 * Math.cos(t), 0.034 * Math.sin(t)]; });
        const R = G.rotY(sx * 0.6), at = [x + sx * 0.006, ear[1] - 0.022, 0.006];
        p.push({ g: G.place(G.extrude([[0, 0], ...fan.slice().reverse()], 0.004), R, at), m: { ...e.BEADTEX, rep: [1 / 0.07, 1 / 0.07] } });
        p.push({ g: G.tube(fan.map(([a, b]) => add(G.apply(R, [a, b, 0.0025]), at)), 0.0022, { seg: 6 }), m: GOLD });
        p.push(bead([x, ear[1] - 0.008, 0], 0.005, GOLD));
      } else if (style === 'tassel') {
        const x = ear[0] + sx * 0.006;
        p.push(bead([x, ear[1] - 0.012, 0], 0.008, GOLD, 'oval', [0, 1, 0]));
        [-0.008, -0.004, 0, 0.004, 0.008].forEach((z, i) => { for (let k = 0; k < 6; k++) p.push(bead([x, ear[1] - 0.025 - k * 0.009, z], 0.0032, k === 5 ? e.BEADTEX : ink(i + k), 'round')); });
      } else if (style === 'chandelier') {
        const top = [ear[0] + sx * 0.006, ear[1] - 0.02, 0];
        p.push({ g: G.tube(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * Math.PI; return [top[0], top[1] - Math.sin(t) * 0.012, Math.cos(t) * 0.028]; }), 0.0025, { seg: 8 }), m: GOLD });
        [-0.024, -0.012, 0, 0.012, 0.024].forEach((z, i) => { const n = i === 2 ? 5 : 3 + (i % 2); for (let k = 0; k < n; k++) p.push(bead([top[0], top[1] - 0.014 - k * 0.01 - (0.012 - Math.abs(z) * 0.4), z], k === n - 1 ? 0.005 : 0.0035, k === n - 1 ? e.BEADTEX : ink(i + k), k === n - 1 ? 'round' : 'oval', [0, 1, 0])); });
      } else {
        const x = ear[0] + sx * 0.006;
        p.push({ g: G.tube([[x, ear[1], 0], [x, ear[1] - 0.09, 0]], 0.0012), m: GOLD });
        p.push(bead([x, ear[1] - 0.02, 0], 0.0085, ink(0), 'oval', [0, 1, 0]), bead([x, ear[1] - 0.04, 0], 0.0065, ink(1)), bead([x, ear[1] - 0.053, 0], 0.008, GOLD, 'disc', [0, 1, 0]), bead([x, ear[1] - 0.072, 0], 0.012, e.BEADTEX));
      }
    }
    return p;
  }
  const pleat = (g, n, amt, y0, span) => G.xf(g, (q) => { const a = Math.atan2(q[2], q[0]); const pl = 1 + amt * Math.sin(a * n) * Math.max(0, Math.min(1, (q[1] - y0) / span)); return [q[0] * pl, q[1], q[2] * pl]; }, null);
  const aboutHead = (g, R, c = [0, 1.64, 0]) => G.xf(g, (q) => add(G.apply(R, sub(q, c)), c), R);
  function headwear(style, e) {
    const p = [];
    const band = (y = 1.648, mat = e.TEX) => ringY(y, 0.112, 0.92, 0.014, mat);
    if (style === 'fila' || style === 'kufi' || style === 'redcap') {
      const prof = style === 'fila' ? [[0.106, 1.655], [0.112, 1.7], [0.118, 1.76], [0.095, 1.8], [0.001, 1.812]]
        : style === 'kufi' ? [[0.105, 1.66], [0.108, 1.71], [0.098, 1.75], [0.06, 1.772], [0.001, 1.778]]
          : [[0.106, 1.655], [0.108, 1.75], [0.104, 1.762], [0.001, 1.766]];
      const g = G.lathe(prof, { seg: 40, sz: 0.97 });
      if (style === 'fila') aboutHead(g, G.rotZ(-0.12), [0, 1.66, 0]);
      const RED = { color: [0.62, 0.07, 0.08], spec: 0.25 };
      p.push({ g, m: style === 'redcap' ? RED : e.TEX }, ringY(1.66, 0.108, 0.96, 0.009, style === 'redcap' ? e.TEX : e.BASE));
      if (style === 'redcap') p.push(ringY(1.675, 0.108, 0.96, 0.004, GOLD));
      if (style === 'kufi') p.push(ringY(1.7, 0.108, 0.97, 0.003, e.BASE));
      return p;
    }
    if (style === 'gobi') {
      const g = G.lathe([[0.106, 1.655], [0.11, 1.72], [0.112, 1.83], [0.1, 1.87], [0.001, 1.875]], { seg: 40, sz: 0.97 });
      G.xf(g, (q) => (q[1] > 1.76 ? [q[0], 1.76 + (q[1] - 1.76) * 0.55, q[2] + (q[1] - 1.76) * 0.9] : q), null);
      p.push({ g, m: e.TEX }, ringY(1.66, 0.108, 0.96, 0.009, e.BASE));
      return p;
    }
    if (style === 'gelerose') {
      p.push({ g: G.lathe([[0.106, 1.64], [0.12, 1.7], [0.112, 1.76], [0.06, 1.785], [0.001, 1.79]], { seg: 48, sz: 0.95 }), m: e.TEX }, band());
      const c0 = [0, 1.79, -0.01];
      for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + ring * 0.4, r = ring ? 0.04 : 0.075;
        const g = G.sphere([0, 0, 0], ring ? 0.035 : 0.05, { sy: 0.45, sz: 0.75, seg: 14, rings: 8 });
        p.push({ g: G.place(g, G.rotY(-a), [c0[0] + r * Math.cos(a), c0[1] + (ring ? 0.03 : 0.012), c0[2] + r * Math.sin(a)]), m: e.TEX });
      }
      p.push({ g: G.sphere([0, 1.845, -0.01], 0.03, { seg: 14, rings: 10 }), m: e.TEX });
      return p;
    }
    if (style === 'abeti') {
      const g = G.lathe([[0.106, 1.655], [0.112, 1.71], [0.11, 1.78], [0.07, 1.82], [0.001, 1.83]], { seg: 40, sz: 0.97 });
      aboutHead(g, G.rotZ(0.1), [0, 1.66, 0]);
      p.push({ g, m: e.TEX }, ringY(1.66, 0.108, 0.96, 0.009, e.BASE));
      for (const sx of [1, -1]) p.push({ g: G.place(G.extrude([[0, 0], [0.055, 0.0], [0.0, -0.075]], 0.008), G.rotY(sx * Math.PI / 2), [sx * 0.112, 1.705, 0.0]), m: e.TEX });
      return p;
    }
    if (style === 'turban') {
      for (let i = 0; i < 4; i++) { const y = 1.655 + i * 0.033, h = headR(Math.min(y, 1.72)); p.push(ringY(y, 0.1 * h + 0.03 - i * 0.008, 0.95, 0.028, e.TEX)); }
      p.push({ g: G.sphere([0, 1.76, 0], 0.085, { sy: 0.6, sz: 0.95 }), m: e.TEX }, { g: G.sphere([0, 1.71, 0.115], 0.022, { seg: 12, rings: 8 }), m: e.BASE });
      return p;
    }
    if (style === 'headwrap') {
      for (let i = 0; i < 3; i++) { const y = 1.66 + i * 0.03, h = headR(Math.min(y, 1.72)); p.push(ringY(y, 0.1 * h + 0.018 - i * 0.004, 0.95, 0.022, e.TEX)); }
      p.push({ g: G.sphere([0, 1.745, -0.005], 0.1, { sy: 0.55, sz: 0.95 }), m: e.TEX });
      p.push({ g: G.sphere([0, 1.77, 0.07], 0.03, { seg: 14, rings: 10 }), m: e.TEX });
      for (const sx of [1, -1]) p.push({ g: G.sphere([sx * 0.045, 1.815, 0.06], 0.026, { sy: 1.7, sz: 0.6, seg: 14, rings: 10 }), m: e.TEX });
      return p;
    }
    // gele family: pleated wraps, each with its own silhouette
    const PROF = {
      gele: [[0.106, 1.64], [0.115, 1.68], [0.15, 1.73], [0.19, 1.79], [0.205, 1.83], [0.17, 1.87], [0.09, 1.895], [0.001, 1.9]],
      gelesweep: [[0.106, 1.64], [0.118, 1.69], [0.16, 1.75], [0.2, 1.8], [0.21, 1.84], [0.15, 1.88], [0.06, 1.9], [0.001, 1.905]],
      geledouble: [[0.106, 1.64], [0.115, 1.68], [0.14, 1.73], [0.17, 1.78], [0.18, 1.82], [0.14, 1.86], [0.07, 1.88], [0.001, 1.885]],
      gelehalo: [[0.106, 1.64], [0.13, 1.69], [0.2, 1.75], [0.27, 1.79], [0.29, 1.81], [0.24, 1.83], [0.12, 1.845], [0.001, 1.85]],
      geletower: [[0.106, 1.64], [0.118, 1.7], [0.13, 1.8], [0.125, 1.9], [0.1, 1.97], [0.05, 2.0], [0.001, 2.005]],
    };
    const g = G.lathe(PROF[style] || PROF.gele, { seg: 72, sz: style === 'gelehalo' ? 0.7 : 0.85 });
    pleat(g, style === 'geletower' ? 14 : style === 'gelehalo' ? 18 : 9, style === 'gelehalo' ? 0.05 : 0.06, 1.68, 0.2);
    if (style === 'gelesweep') aboutHead(g, G.rotZ(-0.32));
    if (style === 'gelehalo') aboutHead(g, G.rotX(-0.45));
    p.push({ g, m: e.TEX }, band());
    if (style === 'geledouble') for (const sw of [1, -1]) {
      const wing = G.extrude([[0, 0], [0.1, 0.05], [0.16, 0.14], [0.13, 0.19], [0.05, 0.1]].map(([x, y]) => [x * sw, y]), 0.012);
      p.push({ g: G.place(wing, G.rotY(-0.5 * sw), [0.12 * sw, 1.7, -0.02], 1.1), m: e.TEX });
    }
    if (style === 'gele' || style === 'gelesweep') {
      const sw = style === 'gelesweep' ? -1 : 1;
      const wing = G.extrude([[0, 0], [0.1, 0.05], [0.16, 0.14], [0.13, 0.19], [0.05, 0.1]].map(([x, y]) => [x * sw, y]), 0.012);
      p.push({ g: G.place(wing, G.rotY(-0.5 * sw), sw < 0 ? [-0.1, 1.69, 0.0] : [0.13, 1.71, -0.02], sw < 0 ? 1.2 : 1), m: e.TEX });
    }
    if (style === 'geletower') p.push({ g: G.sphere([0, 1.7, 0.1], 0.03, { sy: 0.8, seg: 14, rings: 10 }), m: e.TEX });
    return p;
  }

  // ── outfit ───────────────────────────────────────────────────────────
  const clone = (pt) => ({ g: { p: pt.g.p.slice(), n: pt.g.n.slice(), u: pt.g.u.slice() }, m: pt.m });
  const moved = (parts, R, t, s = 1) => parts.map((pt) => ({ g: G.place(clone(pt).g, R, t, s), m: pt.m }));
  const topOf = (parts) => { let mx = -1e9; parts.forEach((pt) => { for (let i = 1; i < pt.g.p.length; i += 3) mx = Math.max(mx, pt.g.p[i]); }); return mx; };

  // where is the outside of the clothes? a coarse map of the dressed body
  function clearance(parts) {
    const front = new Map(), back = new Map(), left = new Map(), right = new Map();
    const B = 0.025, k = (v) => Math.round(v / B);
    for (const pt of parts) {
      const P = pt.g.p;
      for (let i = 0; i < P.length; i += 3) {
        const x = P[i], y = P[i + 1], z = P[i + 2];
        const key = k(x) + ',' + k(y), ky = k(y);
        if (z > (front.get(key) ?? -1)) front.set(key, z);
        if (z < (back.get(key) ?? 1)) back.set(key, z);
        if (x < (left.get(ky) ?? 1)) left.set(ky, x);
        if (x > (right.get(ky) ?? -1)) right.set(ky, x);
      }
    }
    const near = (map, x, y, pick, dflt) => {
      let v = dflt;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const w = map.get((k(x) + dx) + ',' + (k(y) + dy));
        if (w !== undefined) v = pick(v, w);
      }
      return v;
    };
    const span = (map, y0, y1, pick, dflt) => { let v = dflt; for (let y = y0; y <= y1; y += B) { const w = map.get(k(y)); if (w !== undefined) v = pick(v, w); } return v; };
    return {
      front: (x, y) => near(front, x, y, Math.max, 0),
      back: (x, y) => near(back, x, y, Math.min, 0),
      left: (y0, y1) => span(left, y0, y1, Math.min, 0),
      right: (y0, y1) => span(right, y0, y1, Math.max, 0),
    };
  }
  // keep a path outside the clothes
  const hugPath = (pts, C, gap) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 1; t += 0.125) out.push(add(pts[i], mulS(sub(pts[i + 1], pts[i]), t)));
    out.push(pts[pts.length - 1]);
    return out.map(([x, y, z]) => (z >= 0 ? [x, y, Math.max(z, C.front(x, y) + gap)] : [x, y, Math.min(z, C.back(x, y) - gap)]));
  };
  // accessories get their own tone and pattern scale so they read apart from the clothes
  const accent = (parts) => parts.map((pt) => ({ g: pt.g, m: pt.m.tex && pt.m.rep && pt.m.rep[0] !== 1 ? { ...pt.m, rep: [pt.m.rep[0] * 1.7, pt.m.rep[1] * 1.7], tint: 0.82 } : { ...pt.m, tint: (pt.m.tint || 1) * 0.92 } }));

  // ── uploaded pieces: the photo, cut out, standing where that piece is worn ──
  function photoCard(u, cx, cy, cz, maxW, maxH) {
    const img = AL.userImg && AL.userImg(u.id);
    const asp = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : u.ar || 1;
    let w = maxW, h = w / asp;
    if (h > maxH) { h = maxH; w = h * asp; }
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    const P = [[x0, y1, cz, 0, 0], [x1, y1, cz, 1, 0], [x1, y0, cz, 1, 1], [x0, y0, cz, 0, 1]];
    const g = { p: [], n: [], u: [] };
    [0, 1, 2, 0, 2, 3].forEach((i) => { g.p.push(P[i][0], P[i][1], P[i][2]); g.n.push(0, 0, 1); g.u.push(P[i][3], P[i][4]); });
    return { g, m: { img: u.id, spec: 0.1 } };
  }
  // where each kind of piece sits on the figure: [centre x, top y, z in front, max width, max height]
  const SPOT = {
    necklace: [0, 1.405, 0.13, 0.3, 0.34], bracelet: [ARM[4][0], 0.92, 0.075, 0.11, 0.12], earrings: [0, 1.63, 0.0, 0.05, 0.09],
    headbeads: [0, 1.78, 0.105, 0.24, 0.16], headwear: [0, 1.98, 0.1, 0.34, 0.36],
    shirt: [0, 1.45, 0.15, 0.56, 0.68], blouse: [0, 1.45, 0.15, 0.56, 0.68], hoodie: [0, 1.5, 0.15, 0.58, 0.72], blazer: [0, 1.45, 0.15, 0.58, 0.72], kaftan: [0, 1.45, 0.15, 0.72, 1.35], dress: [0, 1.45, 0.15, 0.6, 1.36],
    skirt: [0, 1.06, 0.15, 0.5, 1.0], womenpants: [0, 1.06, 0.15, 0.46, 1.0], menpants: [0, 1.06, 0.15, 0.46, 1.0],
    womenbag: [-0.3, 0.86, 0.06, 0.3, 0.32], menbag: [-0.3, 0.86, 0.06, 0.34, 0.36], tote: [-0.3, 0.86, 0.06, 0.32, 0.42], crossbag: [0.16, 0.98, 0.17, 0.26, 0.22],
    womenshoes: [0, 0.16, 0.1, 0.36, 0.16], menshoes: [0, 0.16, 0.1, 0.38, 0.16],
  };
  const photoAt = (kind, u, zMin = 0) => {
    const [x, top, z, w, h] = SPOT[kind];
    if (kind === 'earrings') return [1, -1].map((sx) => { const c = photoCard(u, sx * 0.108, top - h / 2, 0, w, h); G.place(c.g, G.rotY(sx * Math.PI / 2), [0, 0, 0]); return c; });
    const c = photoCard(u, x, 0, Math.max(z, zMin), w, h);
    const hh = c.g.p.reduce((m, v, i) => (i % 3 === 1 ? Math.max(m, v) : m), -1e9) * 2;
    G.xf(c.g, (q) => [q[0], q[1] + top - hh / 2, q[2]], null);
    return [c];
  };

  function outfit(e) {
    const o = { ...e.outfit };
    const sub = (kind) => e.envFor(kind);
    const has = (k) => o[k] && o[k] !== 'none';
    const dressed = [...mannequinParts(e.F || 'white', 'full')];
    const worn = [];
    if (has('top') && AL.isSuit(o.top)) {
      // a suit dresses top and bottom together
      const sp = AL.suitParts(o.top, e.variants[o.top]), base = sub(o.top);
      worn.push(...bottoms(sp.bottom, { ...base, v: sp.bv, bmode: sp.bmode, tucked: true }));
      worn.push(...TOPS.blazer({ ...base, v: sp.topV }));
    } else {
      const up = (k) => AL.userPiece(e.variants[k]);
      if (has('bottom') && up(o.bottom)) o._upBottom = true;
      if (has('top') && up(o.top)) o._upTop = true;
      if (has('bottom') && !o._upBottom && !(has('top') && TOP_LONG(o.top, AL.variantOf(o.top, e.variants[o.top])))) worn.push(...bottoms(o.bottom, { ...sub(o.bottom), tucked: has('top') && !(o.top === 'blouse' && AL.variantOf('blouse', e.variants.blouse) === 'crop') }));
      if (has('top') && TOPS[o.top] && !o._upTop) worn.push(...TOPS[o.top](sub(o.top)));
    }
    dressed.push(...worn);
    // shoes first: long clothes must finish above them, so the shoes show on their own
    let shoeParts = [];
    const upShoe = has('shoes') && AL.userPiece(e.variants[o.shoes]);
    if (has('shoes') && !upShoe) { const se = sub(o.shoes); shoeParts = shoesPair(se.v, se, o.shoes === 'womenshoes' && se.v === 'sneakers', 'feet'); }
    if (shoeParts.length) {
      const hemMin = topOf(shoeParts) + 0.018;
      worn.forEach((pt) => G.xf(pt.g, (q) => [q[0], Math.max(q[1], hemMin), q[2]], null));
    }
    const C = clearance(dressed);
    const p = [...mannequinParts(e.F, 'full', shoeParts.length > 0), ...worn, ...accent(shoeParts)];
    // uploaded photos take the place of the built pieces in their slot
    const U = (slot) => (has(slot) ? AL.userPiece(e.variants[o[slot]]) : null);
    const frontAt = (y) => C.front(0, y) + 0.02;
    if (o._upBottom) p.push(...photoAt(o.bottom, U('bottom'), frontAt(0.9)));
    if (o._upTop) p.push(...photoAt(o.top, U('top'), frontAt(1.2)));
    if (upShoe) p.push(...photoAt(o.shoes, upShoe));
    const skip = {};
    for (const slot of ['neck', 'head', 'ears', 'hand', 'bag']) {
      const u = U(slot);
      if (!u) continue;
      skip[slot] = true;
      const k = o[slot];
      if (slot === 'neck') p.push(...photoAt(k, u, frontAt(1.3) + 0.01));
      else if (slot === 'hand') p.push(...photoAt(k, u, C.front(ARM[4][0], 0.9) + 0.03));
      else if (slot === 'bag' && k === 'crossbag') p.push(...photoAt(k, u, Math.max(C.front(0.1, 0.9), C.front(0.2, 0.9)) + 0.04));
      else p.push(...photoAt(k, u));
    }
    if (has('neck') && !skip.neck) p.push(...necklace(AL.variantOf('necklace', e.variants.necklace), sub('necklace'), has('top') ? Math.max(0, C.front(0, 1.3) - DZ * rAt(1.3) - 0.004) : 0));
    if (o.head === 'headbeads' && !skip.head) p.push(...headBeads(AL.variantOf('headbeads', e.variants.headbeads), sub('headbeads')));
    if (o.head === 'headwear' && !skip.head) p.push(...accent(headwear(AL.variantOf('headwear', e.variants.headwear), sub('headwear'))));
    if (has('ears') && !skip.ears) p.push(...earrings(AL.variantOf('earrings', e.variants.earrings), sub('earrings')));
    if (has('hand') && !skip.hand) {
      // bracelets go on the bare wrist; if a wide robe covers the arm, the hand comes out at its edge
      let wx = ARM[4][0], wz = ARM[4][2];
      const edge = C.right(0.8, 0.9);
      if (edge > wx + 0.05) {
        wx = edge + 0.01; wz = 0.05;
        if (e.F) p.push({ g: G.tube([[wx - 0.03, 0.9, wz], [wx, 0.86, wz]], 0.03, { seg: 14 }), m: { color: e.F === 'black' ? [0.17, 0.16, 0.2] : [0.92, 0.88, 0.81], spec: 0.35 } }, { g: G.sphere([wx, 0.81, wz + 0.005], 0.03, { sy: 1.45, sz: 0.7, seg: 14, rings: 10 }), m: { color: e.F === 'black' ? [0.17, 0.16, 0.2] : [0.92, 0.88, 0.81], spec: 0.35 } });
      }
      const bl = bracelets(AL.variantOf('bracelet', e.variants.bracelet), sub('bracelet'), [wx, 0, wz], 0.031, 0.868, 0.38);
      // shine them up a touch so they read as jewellery, not cloth
      p.push(...bl.map((pt) => ({ g: pt.g, m: { ...pt.m, spec: Math.max(pt.m.spec || 0, 0.9), tint: 1.08 } })));
    }
    if (has('bag') && !skip.bag) {
      const be = sub(o.bag);
      if (o.bag === 'crossbag') {
        const b = bag('crossbag', be).slice(0, -1);
        const bx = 0.15, by = 0.84;
        const bz = Math.max(C.front(bx - 0.1, by), C.front(bx, by), C.front(bx + 0.1, by), C.front(bx, by + 0.08)) + 0.04;
        p.push(...accent(moved(b, G.rotY(0), [bx, by, bz], 0.95)));
        const top = [bx - 0.1, by + 0.16, bz - 0.01];
        p.push({ g: G.tube(hugPath([[-0.12, 1.4, 0.0], [-0.1, 1.38, 0.08], [-0.02, 1.26, 0.15], top], C, 0.012), 0.007, { seg: 8 }), m: be.LEATHER });
        p.push({ g: G.tube(hugPath([[-0.12, 1.4, -0.01], [-0.04, 1.28, -0.12], [0.12, 1.05, -0.1], [bx + 0.12, by + 0.12, -0.02], [bx + 0.12, by + 0.16, bz - 0.02]], C, 0.012), 0.007, { seg: 8 }), m: be.LEATHER });
      } else {
        const kind = o.bag;
        const b = bag(kind, be);
        const s = kind === 'tote' ? 0.72 : 0.78;
        const top = topOf(b) * s;
        // half-thickness of the bag once turned sideways
        let mnz = 1e9, mxz = -1e9;
        b.forEach((pt) => { for (let i = 2; i < pt.g.p.length; i += 3) { mnz = Math.min(mnz, pt.g.p[i]); mxz = Math.max(mxz, pt.g.p[i]); } });
        const half = ((mxz - mnz) / 2) * s;
        const handY = 0.79;
        const clothesX = C.left(handY - top - 0.02, handY);
        const x = Math.min(-ARM[4][0] - 0.02, clothesX - half - 0.02);
        p.push(...accent(moved(b, G.rotY(Math.PI / 2), [x, handY - top + 0.02, ARM[4][2] + 0.02], s)));
        if (x < -ARM[4][0] - 0.04) p.push({ g: G.tube([[-ARM[4][0], 0.8, ARM[4][2]], [x, handY + 0.01, ARM[4][2] + 0.02]], 0.006), m: be.LEATHER || { color: [0.35, 0.23, 0.14] } });
      }
    }
    return p;
  }

  // ── public ───────────────────────────────────────────────────────────
  /* opts: { variants, base, base2, bmode, form, outfit, palette, tileM } */
  AL.build3D = function (kind, opts) {
    const pal = opts.palette;
    const lum = (h) => { const [r, g, b] = rgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const byLum = pal.slice().sort((a, b) => lum(a) - lum(b));
    const T = opts.tileM || 0.17;
    const e = {
      v: AL.variantOf(kind, (opts.variants || {})[kind]), variants: opts.variants || {},
      TEX: { tex: true, rep: [1 / T, 1 / T], spec: 0.1 },
      BEADTEX: { tex: true, rep: [1, 1], spec: 0.8 },
      BASE: { color: rgb(opts.base || '#151417'), spec: 0.25 },
      BASE2: { color: rgb(opts.base2 || '#1f2a44'), spec: 0.15 },
      TRIM: { color: rgb(byLum[0]), spec: 0.2 },
      LIGHT: { color: rgb(byLum[byLum.length - 1]) },
      LEATHER: { color: [0.35, 0.23, 0.14], spec: 0.45 },
      HANDLE: { color: [0.85, 0.79, 0.65], spec: 0.2 },
      INKS: pal.slice(1).map((h) => ({ color: rgb(h), spec: 0.85 })),
      bmode: opts.bmode || 'accent', F: opts.form === 'none' ? null : opts.form || 'white',
      outfit: { ...AL.OUTFIT_DEFAULT, ...(opts.outfit || {}) },
    };
    // every piece carries its own settings: texture or plain colour, its colour, its details
    const pieces = opts.pieces || {};
    e.envFor = (k) => {
      const pd = pieces[k] || {};
      const o = { ...e, v: AL.variantOf(k, e.variants[k]) };
      if (pd.detail) { o.BASE = { color: rgb(pd.detail), spec: 0.25 }; o.BASE2 = { color: rgb(pd.detail), spec: 0.15 }; o.TRIM = { color: rgb(pd.detail), spec: 0.2 }; }
      if (pd.bmode) o.bmode = pd.bmode;
      if (pd.fill === 'plain') { const c = rgb(pd.color || '#f4f1ea'); o.TEX = { color: c, spec: 0.15 }; o.BEADTEX = { color: c, spec: 0.8 }; }
      return o;
    };
    if (kind !== 'outfit') Object.assign(e, e.envFor(kind));
    let parts = [];
    let frame = null;
    const mine = kind !== 'outfit' && AL.userPiece(e.v);
    if (mine) {
      // an uploaded piece on its own: shown on the same stand or mannequin as the built ones
      const F = e.F;
      if (['necklace'].includes(kind)) { parts = [...mannequinParts(F, 'bust'), ...photoAt(kind, mine)]; frame = { y: [1.05, 1.78] }; }
      else if (['headbeads', 'earrings', 'headwear'].includes(kind)) { parts = [...mannequinParts(F, 'head'), ...photoAt(kind, mine)]; frame = { y: [1.4, kind === 'headwear' ? 2.02 : 1.84] }; }
      else if (TOPS[kind]) { parts = [...mannequinParts(F, 'top'), ...photoAt(kind, mine)]; frame = { y: [kind === 'dress' || kind === 'kaftan' ? 0.08 : 0.62, 1.8] }; }
      else if (['skirt', 'womenpants', 'menpants'].includes(kind)) { parts = [...mannequinParts(F, 'legs'), ...photoAt(kind, mine)]; frame = { y: [0, 1.12] }; }
      else if (kind === 'bracelet') {
        if (F) parts.push({ g: G.lathe([[0.001, 0.46], [0.04, 0.455], [0.042, 0.42], [0.048, 0.05], [0.09, 0.03], [0.095, 0.0]], { seg: 36 }), m: { color: F === 'black' ? [0.17, 0.16, 0.2] : [0.92, 0.88, 0.81], spec: 0.3 } });
        const c = photoCard(mine, 0, 0.3, 0.05, 0.16, 0.16); parts.push(c); frame = { y: [0.12, 0.48] };
      } else { const c = photoCard(mine, 0, 0.2, 0, 0.42, 0.4); parts = [c]; frame = { y: [0, 0.42], wide: 0.46 }; }
      return { parts, frame };
    }
    if (kind === 'outfit') { parts = outfit(e); frame = { y: [0, 1.95] }; }
    else if (AL.isSuit(kind)) { parts = outfit({ ...e, outfit: { top: kind, bottom: 'none', head: 'none', ears: 'none', neck: 'none', hand: 'none', bag: 'none', shoes: 'none' } }); frame = { y: [0, 1.86] }; }
    else if (TOPS[kind]) { parts = [...mannequinParts(e.F, 'top'), ...TOPS[kind](e)]; frame = { y: [TOP_LONG(kind, e.v) ? 0.08 : 0.62, 1.8] }; }
    else if (kind === 'menpants' || kind === 'womenpants' || kind === 'skirt') { parts = [...mannequinParts(e.F, 'legs'), ...bottoms(kind, e)]; frame = { y: [0, 1.12] }; }
    else if (kind === 'necklace') { parts = [...mannequinParts(e.F, 'bust'), ...necklace(e.v, e)]; frame = { y: [1.05, 1.78] }; }
    else if (kind === 'headbeads') { parts = [...mannequinParts(e.F, 'head'), ...headBeads(e.v, e)]; frame = { y: [1.4, 1.82] }; }
    else if (kind === 'earrings') { parts = [...mannequinParts(e.F, 'head'), ...earrings(e.v, e)]; frame = { y: [1.42, 1.78] }; }
    else if (kind === 'headwear') { parts = [...mannequinParts(e.F, 'head'), ...headwear(e.v, e)]; frame = { y: [1.4, e.v === 'geletower' ? 2.06 : 1.95] }; }
    else if (kind === 'bracelet') {
      if (e.F) parts.push({ g: G.lathe([[0.001, 0.46], [0.04, 0.455], [0.042, 0.42], [0.048, 0.05], [0.09, 0.03], [0.095, 0.0]], { seg: 36 }), m: { color: e.F === 'black' ? [0.17, 0.16, 0.2] : [0.92, 0.88, 0.81], spec: 0.3 } });
      parts.push(...bracelets(e.v, e, [0, 0, 0], 0.043, 0.3));
      frame = { y: [0.12, 0.48] };
    } else if (kind === 'womenshoes' || kind === 'menshoes') { parts = shoesPair(e.v, e, kind === 'womenshoes' && e.v === 'sneakers', 'pair'); frame = { y: [0, 0.22], wide: 0.34 }; }
    else { parts = bag(kind, e); frame = null; }
    return { parts, frame };
  };
})();

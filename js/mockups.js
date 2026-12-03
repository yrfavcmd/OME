/* OME — interactive product mockups
 * Canvas 600 × 720. Every product can be turned around (angle in degrees):
 * bags and cases turn as real boxes with side panels, clothes turn on a
 * mannequin, beads are placed in true 3D and depth-sorted, shoes come as
 * a pair. "Outfit" dresses a full-body mannequin in any mix of products.
 */
(function () {
  const AL = (window.AL = window.AL || {});
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f2 = (n) => +n.toFixed(2);
  const TEX = 'url(#cl)';
  const GOLD = '#c9a24a';
  const SOLE_DARK = '#18171b';
  const SOLE_LIGHT = '#f1eee6';

  AL.CATEGORIES = [
    { id: 'outfit', name: 'Outfit', items: [['outfit', 'Full outfit']] },
    { id: 'tops', name: 'Tops', items: [['shirt', 'Shirts & tees'], ['hoodie', 'Hoodie'], ['blouse', 'Blouse & buba'], ['kaftan', 'Kaftan & agbada'], ['blazer', 'Blazer'], ['dress', 'Dress']] },
    { id: 'suits', name: 'Suits', items: [['mensuit', 'Men’s suit'], ['womensuit', 'Women’s suit']] },
    { id: 'bottoms', name: 'Bottoms', items: [['menpants', 'Men’s trousers'], ['womenpants', 'Women’s trousers'], ['skirt', 'Skirts']] },
    { id: 'bags', name: 'Bags', items: [['tote', 'Tote'], ['crossbag', 'Cross bag'], ['womenbag', 'Women’s bag'], ['menbag', 'Men’s bag']] },
    { id: 'shoes', name: 'Shoes', items: [['womenshoes', 'Women’s shoes'], ['menshoes', 'Men’s shoes']] },
    { id: 'jewellery', name: 'Beads & jewellery', items: [['necklace', 'Neck beads'], ['bracelet', 'Hand beads'], ['earrings', 'Earrings'], ['headbeads', 'Head beads']] },
    { id: 'headwear', name: 'Headwear', items: [['headwear', 'Gele, caps & wraps']] },
  ];
  AL.GARMENTS = AL.CATEGORIES.flatMap((c) => c.items.map(([id, name]) => ({ id, name, cat: c.id })));
  AL.categoryOf = (id) => (AL.GARMENTS.find((x) => x.id === id) || AL.GARMENTS[0]).cat;
  AL.isBeads = (id) => id === 'necklace' || id === 'bracelet' || id === 'headbeads' || id === 'earrings';
  AL.usesBottomColour = (id) => id === 'menpants' || id === 'womenpants' || id === 'skirt' || id === 'outfit';

  // design types for each product
  AL.VARIANTS = {
    tote: [['full', 'All-over'], ['band', 'Band'], ['pocket', 'Pocket'], ['twotone', 'Two-tone'], ['trim', 'Leather trim'], ['basket', 'Basket']],
    crossbag: [['flap', 'Texture flap'], ['full', 'All-over'], ['stripe', 'Stripe'], ['saddle', 'Saddle'], ['belt', 'Belt bag'], ['phone', 'Phone pouch'], ['barrel', 'Barrel']],
    womenbag: [['tophandle', 'Top handle'], ['clutch', 'Clutch'], ['shoulder', 'Chain shoulder'], ['bucket', 'Bucket'], ['hobo', 'Hobo'], ['boxbag', 'Box bag'], ['round', 'Round bag'], ['baguette', 'Baguette'], ['kiondo', 'Kiondo basket']],
    menbag: [['briefcase', 'Briefcase'], ['messenger', 'Messenger'], ['duffel', 'Duffel'], ['backpack', 'Backpack'], ['sling', 'Sling'], ['pouch', 'Document pouch'], ['camera', 'Camera bag']],
    shirt: [['full', 'All-over tee'], ['sleeves', 'Plain sleeves'], ['band', 'Chest band'], ['yoke', 'Yoke'], ['pocket', 'Pocket'], ['hem', 'Hem band'], ['split', 'Half & half'], ['button', 'Button-up shirt'], ['camp', 'Camp-collar shirt'], ['grandad', 'Band-collar shirt'], ['ringer', 'Ringer tee']],
    hoodie: [['full', 'All-over'], ['sleeves', 'Plain sleeves'], ['band', 'Chest band'], ['accent', 'Hood & pocket']],
    dress: [['full', 'All-over'], ['bodice', 'Plain bodice'], ['hem', 'Hem band'], ['yoke', 'Yoke'], ['mermaid', 'Mermaid'], ['shift', 'Shift'], ['maxi', 'Maxi']],
    womenshoes: [['heels', 'Heels'], ['sneakers', 'Sneakers'], ['sandals', 'Sandals'], ['flats', 'Flats'], ['mules', 'Mules'], ['wedges', 'Wedges'], ['wboots', 'Ankle boots'], ['slingback', 'Slingbacks'], ['espadrilles', 'Espadrilles']],
    menshoes: [['sneakers', 'Sneakers'], ['loafers', 'Loafers'], ['boots', 'Chelsea boots'], ['oxfords', 'Oxfords'], ['monk', 'Monk straps'], ['slides', 'Slides'], ['hightops', 'High-tops'], ['msandals', 'Sandals'], ['babouche', 'Babouche'], ['brogues', 'Brogues']],
    necklace: [['layered', 'Layered'], ['collar', 'Collar'], ['coral', 'Coral rows'], ['pendant', 'Pendant'], ['choker', 'Choker'], ['rope', 'Long rope'], ['bib', 'Bib'], ['cowrie', 'Cowrie'], ['chunky', 'Chunky statement'], ['tiered', 'Tiered drops']],
    bracelet: [['stack', 'Stack'], ['cuff', 'Cuff'], ['charm', 'Charm'], ['wrap', 'Wrap'], ['bangles', 'Bangles'], ['double', 'Double strand'], ['cowrie', 'Cowrie'], ['brass', 'Brass coil']],
    headbeads: [['crown', 'Crown'], ['band', 'Headband'], ['veil', 'Veil'], ['tiara', 'Tiara'], ['okuru', 'Coral bead cap'], ['forehead', 'Forehead drop'], ['braids', 'Hair-bead strands'], ['fulani', 'Fulani braid beads']],
  };

  // pieces people upload (photos of their own beads, shoes, wrappers…) live beside the built-in designs
  AL.USER = AL.USER || [];
  AL.UPLOAD_KINDS = [['necklace', 'Neck beads'], ['bracelet', 'Hand beads'], ['earrings', 'Earrings'], ['headbeads', 'Head beads'], ['headwear', 'Gele, cap or wrap'],
    ['shirt', 'Shirt or tee'], ['blouse', 'Blouse or buba'], ['kaftan', 'Kaftan or agbada'], ['dress', 'Dress'], ['blazer', 'Jacket'], ['hoodie', 'Hoodie'],
    ['skirt', 'Wrapper or skirt'], ['womenpants', 'Women’s trousers'], ['menpants', 'Men’s trousers'],
    ['womenbag', 'Women’s bag'], ['menbag', 'Men’s bag'], ['tote', 'Tote'], ['crossbag', 'Cross bag'], ['womenshoes', 'Women’s shoes'], ['menshoes', 'Men’s shoes']];
  AL.userPiece = (v) => (typeof v === 'string' && v.startsWith('u:') ? AL.USER.find((u) => 'u:' + u.id === v) || null : null);
  AL.variantsFor = (kind) => (AL.VARIANTS[kind] || []).concat(AL.USER.filter((u) => u.kind === kind).map((u) => ['u:' + u.id, '★ ' + u.name]));
  AL.variantOf = (kind, v) => {
    const up = AL.userPiece(v);
    if (up && up.kind === kind) return v;
    const list = AL.VARIANTS[kind];
    if (!list) return '';
    return list.some((x) => x[0] === v) ? v : list[0][0];
  };

  // ── affine helpers: [a b c d e f] as in SVG matrix() ──────────────────
  const I = [1, 0, 0, 1, 0, 0];
  const mul = (A, B) => [
    A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
    A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
    A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5],
  ];
  const mstr = (m) => `matrix(${m.map(f2).join(' ')})`;
  const sx = (k, cx, off = 0) => [k, 0, 0, 1, cx - k * cx + off, 0];
  const at = (x, y, s) => [s, 0, 0, s, x - s * x, y - s * y];
  const g = (m, inner) => `<g transform="${mstr(m)}">${inner}</g>`;

  // ── surfaces ──────────────────────────────────────────────────────────
  const OUT = 'stroke="rgba(0,0,0,.38)" stroke-width="2" stroke-linejoin="round"';
  const surf = (d, fill = TEX) => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#shade)"/><path d="${d}" fill="none" ${OUT}/>`;
  const fold = (d, o = 0.13, w = 3) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="5" stroke-linecap="round"/>`;
  const stitch = (d, col = 'rgba(255,255,255,.55)') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
  // a colour-blocked panel: main fill, bands of another fill clipped to it, extra parts, then shading
  const block = (id, B, main, bands = [], parts = '') =>
    `<defs><clipPath id="${id}"><path d="${B}"/></clipPath></defs><path d="${B}" fill="${main}"/>` +
    bands.map(([y1, y2, fl]) => `<rect x="-100" y="${y1}" width="800" height="${y2 - y1}" fill="${fl}" clip-path="url(#${id})"/>` +
      `<g clip-path="url(#${id})"><path d="M-100 ${y1}H700M-100 ${y2}H700" stroke="rgba(0,0,0,.35)" stroke-width="2"/></g>`).join('') +
    parts + `<path d="${B}" fill="url(#shade)"/><path d="${B}" fill="none" ${OUT}/>`;

  // ── mannequin pieces ──────────────────────────────────────────────────
  const stand = (top, t) =>
    `<rect x="295" y="${top}" width="10" height="${690 - top}" fill="${t.pole}"/>` +
    `<ellipse cx="300" cy="694" rx="92" ry="13" fill="${t.pole}"/><ellipse cx="300" cy="690" rx="86" ry="10" fill="#fff" fill-opacity=".12"/>`;
  const head = (cy, rx, ry, k, fill, cx = 300) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${f2(rx * k)}" ry="${ry}" fill="${fill}"/>` +
    `<ellipse cx="${f2(cx - rx * k * 0.3)}" cy="${cy - ry * 0.35}" rx="${f2(rx * k * 0.35)}" ry="${f2(ry * 0.3)}" fill="#fff" fill-opacity=".14"/>`;

  // ── beads ─────────────────────────────────────────────────────────────
  function core(kind, X, Y, r, ang, fill, extra) {
    const rot = ` transform="rotate(${f2(ang)} ${f2(X)} ${f2(Y)})"`;
    if (kind === 'oval') return `<ellipse cx="${f2(X)}" cy="${f2(Y)}" rx="${f2(r * 1.45)}" ry="${f2(r * 0.95)}"${rot} fill="${fill}"${extra}/>`;
    if (kind === 'tube') return `<rect x="${f2(X - r * 1.6)}" y="${f2(Y - r * 0.78)}" width="${f2(r * 3.2)}" height="${f2(r * 1.56)}" rx="${f2(r * 0.55)}"${rot} fill="${fill}"${extra}/>`;
    if (kind === 'disc') return `<ellipse cx="${f2(X)}" cy="${f2(Y)}" rx="${f2(r * 0.38)}" ry="${f2(r * 1.15)}"${rot} fill="${fill}"${extra}/>`;
    return `<circle cx="${f2(X)}" cy="${f2(Y)}" r="${f2(r)}" fill="${fill}"${extra}/>`;
  }
  // shadow + bead + highlight, so beads sit ON the form instead of melting into it
  const shape = (kind, X, Y, r, ang, fill) =>
    core(kind, X + r * 0.28, Y + r * 0.5, r * 1.04, ang, '#000', ' fill-opacity=".32"') +
    core(kind, X, Y, r, ang, fill, ` stroke="rgba(0,0,0,.45)" stroke-width="${f2(Math.max(0.7, r * 0.1))}"`) +
    core(kind, X, Y, r, ang, 'url(#bhi)', '');

  /* beads along a 3D path; pts: [{x,y,z,c}] (c = facing, for dangles) */
  function strand(pts3, { cs, sn, tilt = 0.12, look, closed = true, dangle = null }) {
    const n = pts3.length;
    const P = pts3.map((p) => {
      const xr = p.x * cs + p.z * sn, zr = -p.x * sn + p.z * cs;
      return { X: 300 + xr, Y: p.y + zr * tilt, z: zr, s: 1 + zr / 800, c: p.c };
    });
    return P.map((p, i) => {
      const a = P[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const ang = (Math.atan2(b.Y - a.Y, b.X - a.X) * 180) / Math.PI;
      const L = look(i);
      let svg = shape(L.kind, p.X, p.Y, L.r * p.s, ang, L.fill);
      if (dangle && (dangle.all || p.c > 0.25) && i % (dangle.every || 2) === 0) {
        let d = '';
        for (let k = 1; k <= dangle.len; k++) {
          d = `<line x1="${f2(p.X)}" y1="${f2(p.Y + (k - 1) * dangle.gap * p.s)}" x2="${f2(p.X)}" y2="${f2(p.Y + k * dangle.gap * p.s)}" stroke="rgba(0,0,0,.45)" stroke-width="1"/>` + d;
          const last = k === dangle.len;
          d += shape(last ? 'round' : 'oval', p.X, p.Y + k * dangle.gap * p.s, dangle.r * p.s * (last ? 1.3 : 0.8), 90, last ? 'url(#bp)' : dangle.inks[(i + k) % dangle.inks.length]);
        }
        svg = d + svg;
      }
      return { z: p.z, svg };
    });
  }
  function ring({ R, Rz = R, y0, drop = 0, n, ...o }) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const tt = (i / n) * Math.PI * 2;
      pts.push({ x: R * Math.sin(tt), z: Rz * Math.cos(tt), y: y0 + drop * Math.pow((1 + Math.cos(tt)) / 2, 2), c: Math.cos(tt) });
    }
    return strand(pts, o);
  }
  const paint = (list) => list.sort((a, b) => a.z - b.z).map((b) => b.svg).join('');
  const split = (all) => [all.filter((b) => b.z < 0), all.filter((b) => b.z >= 0)];
  const inkF = (inks) => (i) => inks[((i % inks.length) + inks.length) % inks.length];

  // a flat disc (pendant / charm) hanging at a 3D point
  function charm(x, z, yTop, rr, cs, sn, tilt) {
    const xr = x * cs + z * sn, zr = -x * sn + z * cs;
    const X = 300 + xr, Yt = yTop + zr * tilt, face = Math.abs(cs), cy = Yt + rr + 10;
    const svg =
      `<rect x="${f2(X - rr * 0.14)}" y="${f2(Yt - 2)}" width="${f2(rr * 0.28)}" height="${f2(rr * 0.36)}" rx="3" fill="${GOLD}" stroke="rgba(0,0,0,.4)"/>` +
      `<ellipse cx="${f2(X + 3)}" cy="${f2(cy + 5)}" rx="${f2(Math.max(4, (rr + 6) * face))}" ry="${rr + 6}" fill="#000" fill-opacity=".3"/>` +
      `<ellipse cx="${f2(X)}" cy="${f2(cy)}" rx="${f2(Math.max(4, (rr + 6) * face))}" ry="${rr + 6}" fill="${GOLD}" stroke="rgba(0,0,0,.45)" stroke-width="1.5"/>` +
      (cs >= 0
        ? `<ellipse cx="${f2(X)}" cy="${f2(cy)}" rx="${f2(Math.max(2, rr * face))}" ry="${rr}" fill="url(#bp)"/><ellipse cx="${f2(X)}" cy="${f2(cy)}" rx="${f2(Math.max(2, rr * face))}" ry="${rr}" fill="url(#bhi)" opacity=".6"/>`
        : `<ellipse cx="${f2(X)}" cy="${f2(cy)}" rx="${f2(Math.max(2, rr * 0.7 * face))}" ry="${rr * 0.7}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`);
    return { z: zr + 1, svg };
  }

  // neck beads (bust coordinates: neck at y≈205)
  function necklaceBeads(style, cs, sn, inks) {
    const ink = inkF(inks);
    let all = [];
    const add = (o) => { all = all.concat(ring({ cs, sn, tilt: 0.08, ...o })); };
    if (style === 'collar') {
      for (let j = 0; j < 9; j++) {
        const R = 58 + j * 7.4, r = 4.3;
        add({ R, Rz: R * 0.8, y0: 210 + j * 2, drop: j * 7, n: Math.round((2 * Math.PI * R) / (2.15 * r)),
          look: (i) => ({ kind: 'round', r, fill: j === 4 ? 'url(#bp)' : j % 3 === 1 && i % 8 < 4 ? ink(j + 2) : ink(j) }) });
      }
    } else if (style === 'coral') {
      for (let j = 0; j < 6; j++) {
        const R = 56 + j * 6.4, r = 5.2;
        add({ R, Rz: R * 0.8, y0: 206 + j * 9, drop: 14 + j * 11, n: Math.round((2 * Math.PI * R) / (2.9 * r)),
          look: (i) => (i % 3 === 0 ? { kind: 'round', r: r * 1.2, fill: i % 6 === 0 ? 'url(#bp)' : ink(0) } : { kind: 'tube', r: r * 0.85, fill: ink(j + 1) }) });
      }
    } else if (style === 'chunky') {
      add({ R: 66, Rz: 50, y0: 208, drop: 58, n: 22, look: (i) => ({ kind: i % 2 ? 'disc' : 'round', r: i % 2 ? 10 : 14, fill: i % 4 === 0 ? 'url(#bp)' : i % 2 ? GOLD : ink(i >> 1) }) });
    } else if (style === 'tiered') {
      [[56, 24], [64, 56], [72, 88]].forEach(([R, drop], j) => add({ R, Rz: R * 0.8, y0: 208, drop, n: Math.round((2 * Math.PI * R) / 10), look: () => ({ kind: 'round', r: 4.6, fill: j === 1 ? GOLD : ink(j) }), dangle: { len: 2, gap: 11, r: 5, inks, every: 3 } }));
    } else if (style === 'choker') {
      [180, 192, 204].forEach((y, j) => { const r = j === 1 ? 5 : 3.8, R = 25 + r; add({ R, Rz: R, y0: y, n: Math.round((2 * Math.PI * R) / (2.1 * r)), look: (i) => (j === 1 ? { kind: i % 4 === 0 ? 'round' : 'oval', r, fill: i % 4 === 0 ? 'url(#bp)' : ink(i >> 2) } : { kind: 'round', r, fill: i % 2 ? GOLD : ink(j) }) }); });
    } else if (style === 'rope') {
      add({ R: 66, Rz: 50, y0: 208, drop: 300, n: 150, look: (i) => ({ kind: i % 10 === 0 ? 'round' : 'oval', r: i % 10 === 0 ? 5.5 : 3.6, fill: i % 10 === 0 ? 'url(#bp)' : ink(i >> 1) }), dangle: { len: 3, gap: 16, r: 6, inks, every: 150 } });
    } else if (style === 'bib') {
      for (let j = 0; j < 6; j++) {
        const R = 58 + j * 7, r = 4 + j * 0.5;
        add({ R, Rz: R * 0.8, y0: 208 + j * 3, drop: 12 + j * 17, n: Math.round((2 * Math.PI * R) / (2.2 * r)), look: (i) => ({ kind: 'round', r, fill: j === 5 ? GOLD : (i + j) % 6 === 0 ? 'url(#bp)' : ink(j) }),
          dangle: j === 5 ? { len: 3, gap: 11, r: 4.6, inks, every: 2 } : null });
      }
    } else if (style === 'cowrie') {
      add({ R: 64, Rz: 50, y0: 208, drop: 72, n: 34, look: (i) => (i % 2 ? { kind: 'oval', r: 9, fill: '#efe7d3' } : { kind: 'round', r: 4.6, fill: i % 4 === 0 ? 'url(#bp)' : ink(i >> 1) }) });
    } else if (style === 'pendant') {
      add({ R: 64, Rz: 50, y0: 208, drop: 128, n: 78, look: (i) => ({ kind: 'round', r: 3.4, fill: i % 2 ? GOLD : ink(i >> 1) }) });
      all.push(charm(0, 50, 208 + 128, 44, cs, sn, 0.08));
    } else {
      add({ R: 60, Rz: 46, y0: 206, drop: 58, n: 56, look: (i) => ({ kind: 'round', r: 4.4, fill: ink(i) }) });
      add({ R: 72, Rz: 54, y0: 213, drop: 116, n: 46, look: (i) => (i % 2 ? { kind: 'disc', r: 7, fill: GOLD } : { kind: 'oval', r: 7, fill: i % 4 === 0 ? 'url(#bp)' : ink((i >> 1) + 1) }) });
      add({ R: 86, Rz: 64, y0: 222, drop: 176, n: 40, look: (i) => (i % 2 ? { kind: 'tube', r: 6.2, fill: ink((i >> 1) + 2) } : { kind: 'round', r: 10.5, fill: 'url(#bp)' }) });
    }
    return all;
  }

  // hand beads (stand coordinates: cylinder radius grows from 50 at y230)
  const cylR = (y) => 50 + ((y - 230) / 380) * 14;
  function braceletBeads(style, cs, sn, inks) {
    const ink = inkF(inks);
    let all = [];
    const add = (o) => { all = all.concat(ring({ cs, sn, tilt: 0.2, ...o })); };
    if (style === 'cuff') {
      for (let j = 0; j < 6; j++) {
        const y = 372 + j * 9.6, r = 4.6, R = cylR(y) + r + 1;
        add({ R, y0: y, n: Math.round((2 * Math.PI * R) / (2.1 * r)),
          look: (i) => ({ kind: 'round', r, fill: j === 0 || j === 5 ? GOLD : j === 2 || j === 3 ? (i % 2 ? 'url(#bp)' : ink(j)) : ink(j + i % 2) }) });
      }
    } else if (style === 'charm') {
      const R1 = cylR(380) + 5.5;
      add({ R: R1, y0: 380, n: Math.round((2 * Math.PI * R1) / 8.6), look: (i) => ({ kind: 'round', r: 4.2, fill: ink(i) }) });
      const R2 = cylR(412) + 4.5;
      add({ R: R2, y0: 412, n: Math.round((2 * Math.PI * R2) / 6.6), look: () => ({ kind: 'round', r: 3.2, fill: GOLD }) });
      all.push(charm(0, R1, 384, 20, cs, sn, 0.2));
    } else if (style === 'brass') {
      for (let j = 0; j < 9; j++) { const y = 366 + j * 10, r = 3.6, R = cylR(y) + r + 1; add({ R, y0: y, n: Math.round((2 * Math.PI * R) / (1.1 * r)), look: () => ({ kind: 'round', r, fill: GOLD }) }); }
    } else if (style === 'bangles') {
      const fills = [GOLD, 'url(#bp)', ink(0), GOLD, ink(1)];
      fills.forEach((fl, j) => { const y = 372 + j * 22, r = 5.5, R = cylR(y) + r + 1; add({ R, y0: y, n: Math.round((2 * Math.PI * R) / (1.1 * r)), look: () => ({ kind: 'round', r, fill: fl }) }); });
    } else if (style === 'double') {
      [396, 414].forEach((y, j) => { const r = 6.4, R = cylR(y) + r + 1; add({ R, y0: y, n: Math.round((2 * Math.PI * R) / (2.05 * r)), look: (i) => ({ kind: 'round', r, fill: i % 3 === j ? (j ? GOLD : 'url(#bp)') : ink(j) }) }); });
    } else if (style === 'cowrie') {
      const y = 404, R = cylR(y) + 10;
      add({ R, y0: y, n: 26, look: (i) => (i % 2 ? { kind: 'oval', r: 9, fill: '#efe7d3' } : { kind: 'round', r: 4.6, fill: i % 4 === 0 ? 'url(#bp)' : GOLD }) });
    } else if (style === 'wrap') {
      const pts = [], turns = 4, N = 150;
      for (let i = 0; i < N; i++) {
        const tt = (i / N) * turns * Math.PI * 2, y = 300 + (220 * i) / N, R = cylR(y) + 6;
        pts.push({ x: R * Math.sin(tt), z: R * Math.cos(tt), y, c: Math.cos(tt) });
      }
      all = strand(pts, { cs, sn, tilt: 0.2, closed: false, look: (i) => ({ kind: i % 6 === 0 ? 'round' : 'oval', r: i % 6 === 0 ? 6.5 : 4.4, fill: i % 6 === 0 ? 'url(#bp)' : ink(i >> 1) }) });
    } else {
      const rings = [{ y: 320, r: 6 }, { y: 392, r: 9 }, { y: 468, r: 8.5 }];
      const looks = [
        (i) => ({ kind: 'round', r: 6, fill: ink(i) }),
        (i) => (i % 2 ? { kind: 'disc', r: 9, fill: GOLD } : { kind: 'oval', r: 8.5, fill: i % 4 === 0 ? 'url(#bp)' : ink(i >> 1) }),
        (i) => (i % 2 ? { kind: 'tube', r: 6, fill: ink(i >> 1) } : { kind: 'round', r: 9.5, fill: 'url(#bp)' }),
      ];
      const gaps = [2.1, 1.65, 2.6];
      rings.forEach((b, j) => {
        const R = cylR(b.y) + b.r + 1.5;
        add({ R, y0: b.y, n: Math.round((2 * Math.PI * R) / (gaps[j] * b.r)), look: looks[j] });
      });
    }
    return all;
  }

  // head beads (head form centre 300,300; rx 96, ry 120)
  const hw = (y) => 96 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 300) / 120, 2)));
  function headBeads(style, cs, sn, inks) {
    const ink = inkF(inks);
    let all = [];
    const add = (o) => { all = all.concat(ring({ cs, sn, tilt: 0.24, ...o })); };
    if (style === 'band') {
      for (let j = 0; j < 5; j++) {
        const y = 226 + j * 8.6, r = 4.6, R = hw(y) + r + 1;
        add({ R, y0: y, n: Math.round((2 * Math.PI * R) / (2.1 * r)),
          look: (i) => ({ kind: 'round', r, fill: j === 0 || j === 4 ? GOLD : j === 2 ? (i % 3 ? ink(i) : 'url(#bp)') : ink(j + (i % 4 < 2 ? 0 : 1)) }) });
      }
    } else if (style === 'veil') {
      const R = hw(212) + 7;
      add({ R, y0: 212, n: 34, look: (i) => ({ kind: 'round', r: 6.5, fill: i % 2 ? GOLD : ink(i >> 1) }), dangle: { all: true, len: 7, gap: 12.5, r: 5, inks, every: 1 } });
    } else if (style === 'fulani') {
      const col = [];
      for (let k = 0; k <= 16; k++) { const y = 186 + k * 2.4, z = Math.sqrt(Math.max(0, (hw(Math.max(y, 190)) + 6) ** 2)) * (k < 8 ? 1 : 1); col.push({ x: 0, z: (hw(y) + 5) * Math.cos(k * 0.07), y: y - 40 + k * 0.1, c: 1 }); }
      const line = [];
      for (let k = 0; k < 14; k++) { const a = -0.2 + k * 0.14; line.push({ x: 0, z: 96 * Math.sin(a + 0.4), y: 300 - 120 * Math.cos(a + 0.4) - 4, c: Math.sin(a + 0.4) }); }
      all = all.concat(strand(line, { cs, sn, tilt: 0.24, closed: false, look: (k) => ({ kind: 'round', r: k % 4 === 0 ? 7 : 4.6, fill: k % 4 === 0 ? 'url(#bp)' : k % 2 ? GOLD : ink(k) }) }));
      for (const sx of [1, -1]) {
        const side = [];
        for (let k = 0; k < 6; k++) { const y = 230 + k * 16; side.push({ x: sx * (hw(Math.min(y, 300)) + 8), z: 10, y, c: 0.1 }); }
        all = all.concat(strand(side, { cs, sn, tilt: 0.24, closed: false, look: (k) => ({ kind: k === 5 ? 'oval' : 'round', r: k === 5 ? 9 : 4.6, fill: k === 5 ? '#efe7d3' : k % 2 ? GOLD : 'url(#bp)' }) }));
      }
    } else if (style === 'okuru') {
      for (let j = 0; j < 9; j++) {
        const y = 236 - j * 7.4, r = 4.8, R = hw(y) + r;
        if (R < 14) break;
        add({ R, y0: y, n: Math.max(6, Math.round((2 * Math.PI * R) / (2.1 * r))), look: (i) => ({ kind: 'round', r, fill: j % 3 === 2 ? (i % 2 ? GOLD : 'url(#bp)') : ink(0) }), dangle: j === 0 ? { len: 3, gap: 12, r: 4.4, inks, every: 4 } : null });
      }
      all = all.concat(strand([{ x: 0, z: 0, y: 176, c: 0 }, { x: 0, z: 0, y: 166, c: 0 }], { cs, sn, tilt: 0.24, closed: false, look: (k) => ({ kind: 'round', r: k ? 7 : 10, fill: k ? GOLD : 'url(#bp)' }) }));
    } else if (style === 'forehead') {
      const R = hw(214) + 6;
      add({ R, y0: 214, n: 52, look: (i) => ({ kind: 'round', r: 4.2, fill: i % 2 ? GOLD : ink(i >> 1) }) });
      const col = [];
      for (let k = 1; k <= 5; k++) { const y = 214 + k * 11; col.push({ x: 0, z: hw(y) + 7, y, c: 1 }); }
      all = all.concat(strand(col, { cs, sn, tilt: 0.24, closed: false, look: (k) => ({ kind: k === 4 ? 'round' : 'oval', r: k === 4 ? 8.5 : 4.6, fill: k === 4 ? 'url(#bp)' : k % 2 ? GOLD : ink(k) }) }));
    } else if (style === 'braids') {
      const R0 = hw(214) + 6, n = 36;
      add({ R: R0, y0: 214, n, look: (i) => ({ kind: 'round', r: 5, fill: i % 3 ? ink(i) : GOLD }) });
      for (let i = 0; i < n; i += 2) {
        const tt = (i / n) * Math.PI * 2;
        if (Math.cos(tt) > -0.05) continue;
        const col = [];
        for (let k = 1; k <= 12; k++) { const y = 214 + k * 15, R = Math.max(hw(Math.min(y, 330)), 70) + 9; col.push({ x: R * Math.sin(tt), z: R * Math.cos(tt), y, c: Math.cos(tt) }); }
        all = all.concat(strand(col, { cs, sn, tilt: 0.24, closed: false, look: (k) => ({ kind: k === 11 ? 'round' : 'oval', r: k === 11 ? 6.5 : 4.4, fill: k === 11 ? 'url(#bp)' : ink(i + k) }) }));
      }
    } else if (style === 'tiara') {
      const y0 = 222, R = hw(y0) + 8, n = 40;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const tt = (i / n) * Math.PI * 2, c = Math.cos(tt);
        pts.push({ x: R * Math.sin(tt), z: R * Math.cos(tt), y: y0, c });
      }
      all = strand(pts, { cs, sn, tilt: 0.24, look: (i) => ({ kind: 'round', r: 6, fill: i % 2 ? GOLD : ink(i) }) });
      // standing columns on the front half
      pts.forEach((p, i) => {
        if (p.c < 0.12) return;
        const h = Math.round(1 + 6 * p.c * p.c);
        const col = [];
        for (let k = 1; k <= h; k++) col.push({ x: p.x, z: p.z, y: y0 - k * 11, c: p.c });
        all = all.concat(strand(col, { cs, sn, tilt: 0.24, closed: false, look: (k) => ({ kind: k === h - 1 ? 'round' : 'oval', r: k === h - 1 ? 6.5 : 5, fill: k === h - 1 ? 'url(#bp)' : ink(i + k) }) }));
      });
    } else {
      add({ R: 96, y0: 236, n: 40, look: (i) => ({ kind: 'round', r: i % 5 === 0 ? 11 : 8.5, fill: i % 5 === 0 ? 'url(#bp)' : ink(i) }), dangle: { len: 4, gap: 15, r: 5.5, inks } });
      add({ R: 79, y0: 208, n: 26, look: (i) => (i % 2 ? { kind: 'tube', r: 5.5, fill: ink(i >> 1) } : { kind: 'round', r: 7, fill: GOLD }) });
      add({ R: 46, y0: 186, n: 16, look: (i) => ({ kind: 'round', r: 7.5, fill: i % 2 ? 'url(#bp)' : ink(i + 2) }) });
    }
    return all;
  }

  // ── clothes, front & back, with colour-blocked styles ────────────────
  const GARB = {
    shirt: (e, back, id) => {
      const t = e.t, B = 'M232 96Q300 128 368 96L470 128Q505 140 520 170L575 285L490 325L455 255L458 660Q300 678 142 660L145 255L110 325L25 285L80 170Q95 140 130 128Z';
      const SL = 'M130 128Q95 140 80 170L25 285L110 325L145 255L140 150Z', SR = 'M470 128Q505 140 520 170L575 285L490 325L455 255L460 150Z';
      const v = e.v;
      if (v === 'button' || v === 'grandad') return GARB.blouse({ ...e, v: 'office', band: v === 'grandad' }, back, id);
      const full = v === 'full' || v === 'sleeves' || v === 'camp';
      let parts = '';
      if (v === 'ringer') parts += `<path d="M240 98Q300 142 360 98" fill="none" stroke="${TEX}" stroke-width="18"/>` + ['M38 279L113 314', 'M562 279L487 314'].map((d) => `<path d="${d}" stroke="${TEX}" stroke-width="20"/>`).join('');
      if (v === 'split') parts += `<rect x="300" y="-50" width="400" height="800" fill="${TEX}" clip-path="url(#${id})"/><path d="M300 100V680" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
      if (v === 'camp' && !back) parts += `<path d="M292 112H308V664H292Z" fill="${e.base}"/>` + [200, 290, 380, 470, 560].map((y) => `<circle cx="300" cy="${y}" r="5" fill="${SHIRT_WHITE}" stroke="rgba(0,0,0,.3)"/>`).join('') +
        ['M232 96L270 170L300 120Z', 'M368 96L330 170L300 120Z'].map((d) => `<path d="${d}" fill="${e.base}"/><path d="${d}" fill="none" ${OUT}/>`).join('');
      if (v === 'sleeves') parts += [SL, SR].map((d) => `<path d="${d}" fill="${e.base}"/><path d="${d}" fill="none" ${OUT}/>`).join('');
      if (v === 'pocket' && !back) parts += `<path d="M328 272H392V334Q360 346 328 334Z" fill="${TEX}"/><path d="M328 272H392V334Q360 346 328 334Z" fill="none" ${OUT}/>` + stitch('M332 280H388');
      const bands = v === 'band' ? [[300, 372, TEX]] : v === 'yoke' ? [[0, 205, TEX]] : v === 'hem' ? [[560, 700, TEX]] : v === 'ringer' ? [[640, 700, TEX]] : [];
      return {
        behind: '',
        body: block(id, B, full ? TEX : e.base, bands, parts) +
          (back || v === 'camp' ? '' : `<path d="M240 98Q300 142 360 98Q300 116 240 98Z" fill="#000" fill-opacity=".45"/>`) +
          fold('M38 279L113 314', 0.18, 2) + fold('M562 279L487 314', 0.18, 2) +
          fold('M210 420Q230 540 208 650', 0.08, 4) + fold('M392 440Q372 540 398 652', 0.08, 4) + shine('M300 180L300 660') +
          fold('M146 640Q300 656 454 640', 0.14, 2),
        front: `<path d="${back ? 'M232 96Q300 112 368 96' : 'M232 96Q300 150 368 96'}" fill="none" stroke="${t.trim}" stroke-width="11" stroke-linecap="round"/>`,
        chest: 155, patch: [300, 250], print: [300, 250], tag: [455, 262], headY: 122, hem: 636, gNeck: 96,
        ground: full ? null : e.base,
      };
    },
    hoodie: (e, back, id) => {
      const t = e.t, v = e.v;
      const B = 'M210 118L130 150Q95 165 88 205L48 560Q46 590 70 598L118 606Q138 606 140 585L162 330L160 640Q300 660 440 640L438 330L460 585Q462 606 482 606L530 598Q554 590 552 560L512 205Q505 165 470 150L390 118Z';
      const SL = 'M130 150Q95 165 88 205L48 560Q46 590 70 598L118 606Q138 606 140 585L162 330L168 160Z';
      const SR = 'M470 150Q505 165 512 205L552 560Q554 590 530 598L482 606Q462 606 460 585L438 330L432 160Z';
      const bodyF = v === 'full' || v === 'sleeves' ? TEX : e.base;
      const sleeveF = v === 'full' ? TEX : e.base;
      const hoodF = v === 'band' ? e.base : TEX;
      const pocketF = v === 'band' ? e.base : TEX;
      const bands = v === 'band' ? [[300, 362, TEX]] : [];
      const sleeves = sleeveF !== bodyF ? [SL, SR].map((d) => `<path d="${d}" fill="${sleeveF}"/><path d="${d}" fill="none" ${OUT}/>`).join('') : '';
      const hood = 'M202 128C178 18 422 18 398 128Z';
      const pocket = 'M212 468L388 468L414 592L186 592Z';
      const ribs =
        `<path d="M52 578L138 590" stroke="${t.trim}" stroke-width="28" stroke-linecap="round"/>` +
        `<path d="M462 590L548 578" stroke="${t.trim}" stroke-width="28" stroke-linecap="round"/>` +
        `<path d="M160 624Q300 644 440 624" stroke="${t.trim}" stroke-width="30" fill="none"/>` +
        `<path d="M54 572L136 584M54 584L136 596M464 584L546 572M464 596L546 584M162 618Q300 638 438 618M162 630Q300 650 438 630" stroke="#000" stroke-opacity=".18" stroke-width="1.2" fill="none"/>`;
      if (back) {
        const flat = 'M206 122C196 50 404 50 394 122L378 266Q300 304 222 266Z';
        return {
          behind: '',
          body: block(id, B, bodyF, bands, sleeves) + fold('M150 330Q148 260 132 200', 0.12) + fold('M450 330Q452 260 468 200', 0.12) + shine('M300 300L300 640') +
            surf(flat, hoodF) + `<path d="${flat}" fill="#000" fill-opacity=".1"/>` + fold('M300 58L300 286', 0.22, 2) + fold('M228 150Q300 200 372 150', 0.1, 3),
          chest: 140, front: ribs, patch: [300, 380], print: [300, 380], tag: [438, 340], headY: 200, hem: 628, gNeck: 118, ground: bodyF === TEX ? null : e.base,
        };
      }
      return {
        behind: surf(hood, hoodF) + `<path d="${hood}" fill="#000" fill-opacity=".18"/>`,
        body: block(id, B, bodyF, bands, sleeves) +
          `<path d="M224 132C226 60 374 60 376 132C352 176 248 176 224 132Z" fill="#000" fill-opacity=".72"/>` +
          fold('M150 330Q148 260 132 200', 0.12) + fold('M450 330Q452 260 468 200', 0.12) + shine('M300 180L300 640') +
          surf(pocket, pocketF) + fold('M216 476Q232 530 196 584', 0.25, 2) + fold('M384 476Q368 530 404 584', 0.25, 2),
        afterHead: `<path d="M224 132C226 60 374 60 376 132" fill="none" stroke="${t.trim}" stroke-width="9" stroke-linecap="round"/>`,
        front: ribs +
          `<path d="M272 160L266 272M328 160L334 272" stroke="${t.light}" stroke-width="5" stroke-linecap="round"/>` +
          `<rect x="261" y="268" width="10" height="18" rx="3" fill="${t.trim}"/><rect x="329" y="268" width="10" height="18" rx="3" fill="${t.trim}"/>`,
        opening: 'M224 132C226 60 374 60 376 132C352 176 248 176 224 132Z',
        chest: 140, patch: [300, 380], print: [300, 370], tag: [438, 340], headY: 196, hem: 628, gNeck: 118, ground: bodyF === TEX ? null : e.base,
      };
    },
    dress: (e, back, id) => {
      const t = e.t, v = e.v;
      const SH = {
        mermaid: 'M238 70Q300 104 362 70L392 82Q402 150 388 210Q378 255 374 290Q394 400 368 500L470 690Q300 722 130 690L232 500Q206 400 226 290Q222 255 212 210Q198 150 208 82Z',
        shift: 'M238 70Q300 104 362 70L392 82L452 112L472 172L408 188L404 262L416 560Q300 578 184 560L196 262L192 188L128 172L148 112L208 82Z',
        maxi: 'M238 70Q300 104 362 70L392 82Q402 150 388 210Q378 255 372 290L454 700Q300 724 146 700L228 290Q222 255 212 210Q198 150 208 82Z',
      };
      const B = SH[v] || 'M238 70Q300 104 362 70L392 82Q402 150 388 210Q378 255 372 290L482 640Q300 692 118 640L228 290Q222 255 212 210Q198 150 208 82Z';
      const main = v === 'full' || v === 'bodice' || SH[v] ? TEX : e.base;
      const bands = v === 'bodice' ? [[0, 300, e.base]] : v === 'hem' ? [[560, 720, TEX]] : v === 'yoke' ? [[0, 214, TEX]] : v === 'mermaid' ? [[478, 512, e.base]] : v === 'shift' ? [[530, 600, e.base]] : [];
      return {
        behind: '',
        body: block(id, B, main, bands) +
          (back ? '' : `<path d="M238 70Q300 104 362 70Q300 86 238 70Z" fill="#000" fill-opacity=".4"/>`) +
          fold('M262 320L196 648', 0.13, 4) + fold('M300 322L300 668', 0.1, 4) + fold('M338 320L404 648', 0.13, 4) +
          shine('M282 330L250 660') + shine('M320 330L352 662') + (back ? fold('M300 80L300 290', 0.2, 2) : '') + (v === 'maxi' && !back ? fold('M356 520L378 702', 0.45, 3) : ''),
        front: v === 'shift' ? `<path d="${back ? 'M238 70Q300 84 362 70' : 'M238 70Q300 104 362 70'}" fill="none" stroke="${t.trim}" stroke-width="6" stroke-linecap="round"/>` :
          `<path d="M228 290Q300 304 372 290L377 314Q300 330 223 314Z" fill="${t.trim}"/>` +
          (back
            ? `<path d="M300 304C266 280 254 326 300 308C346 326 334 280 300 304Z" fill="${t.trim}"/><path d="M296 310L280 372M304 310L322 370" stroke="${t.trim}" stroke-width="9" stroke-linecap="round"/><circle cx="300" cy="306" r="7" fill="${t.trim}" stroke="rgba(0,0,0,.3)"/>`
            : `<path d="M352 306Q372 340 360 384M356 306Q392 336 392 372" fill="none" stroke="${t.trim}" stroke-width="9" stroke-linecap="round"/>`) +
          `<path d="${back ? 'M238 70Q300 84 362 70' : 'M238 70Q300 104 362 70'}" fill="none" stroke="${t.trim}" stroke-width="6" stroke-linecap="round"/>`,
        chest: 88, patch: [300, 560], print: [300, 200], tag: [372, 302], headY: 104, hem: SH[v] ? (v === 'shift' ? 560 : 700) : 650, gNeck: 70,
        ground: v === 'full' || v === 'yoke' || SH[v] ? null : e.base,
      };
    },
  };


  // ── more tops: blazer, blouse, kaftan ────────────────────────────────
  const SHIRT_WHITE = '#f4f1ea';
  GARB.blazer = (e, back, id) => {
    const t = e.t, v = e.v;
    const FULLB = 'M232 92L150 120Q112 134 104 172L72 560Q70 586 92 590L132 596Q150 598 152 576L170 320L168 640H432L430 320L448 576Q450 598 468 596L508 590Q530 586 528 560L496 172Q488 134 450 120L368 92Z';
    const B = v === 'cropped' ? 'M232 92L150 120Q112 134 104 172L72 560Q70 586 92 590L132 596Q150 598 152 576L170 320L172 440H428L430 320L448 576Q450 598 468 596L508 590Q530 586 528 560L496 172Q488 134 450 120L368 92Z'
      : v === 'waistcoat' ? 'M232 92L178 118Q166 200 172 320L166 604L300 640L434 604L428 320Q434 200 422 118L368 92Z' : FULLB;
    const hemY = v === 'cropped' ? 430 : 620;
    const SL = 'M150 120Q112 134 104 172L72 560Q70 586 92 590L132 596Q150 598 152 576L170 320L178 132Z';
    const SR = 'M450 120Q488 134 496 172L528 560Q530 586 508 590L468 596Q450 598 448 576L430 320L422 132Z';
    const bodyF = v === 'lapels' ? e.base : TEX;
    const sleeveF = v === 'sleeves' ? e.base : bodyF;
    const lapelF = v === 'lapels' ? TEX : v === 'sleeves' ? e.base : bodyF;
    const sleeves = sleeveF !== bodyF && v !== 'waistcoat' ? [SL, SR].map((d) => `<path d="${d}" fill="${sleeveF}"/><path d="${d}" fill="none" ${OUT}/>`).join('') : '';
    const shirtUnder = v === 'waistcoat' ? `<path d="${FULLB}" fill="${SHIRT_WHITE}"/><path d="${FULLB}" fill="url(#shade)"/><path d="${FULLB}" fill="none" ${OUT}/>` + fold('M150 330Q148 260 132 200', 0.12) + fold('M450 330Q452 260 468 200', 0.12) : '';
    let body = shirtUnder + block(id, B, bodyF, [], sleeves);
    if (v === 'waistcoat') {
      if (!back) body += `<path d="M238 92L300 380L362 92Z" fill="${SHIRT_WHITE}"/><path d="M288 108L300 150L312 108Z" fill="${t.trim}"/><path d="M300 150L290 260L300 310L310 260Z" fill="${t.trim}"/>` +
        `<path d="M238 92L300 380L362 92" fill="none" ${OUT}/>` + [410, 460, 510, 560].map((y) => `<circle cx="300" cy="${y}" r="6" fill="${GOLD}" stroke="rgba(0,0,0,.3)"/>`).join('') +
        `<path d="M196 470H256M344 470H404" stroke="rgba(0,0,0,.4)" stroke-width="3"/>`;
      else body += fold('M300 100L300 630', 0.25, 2);
      return { behind: '', body, front: '', chest: 132, patch: [222, 380], print: [222, 380], tag: [420, 330], headY: 118, hem: 620, gNeck: 92, ground: null, noPrint: true };
    }
    if (back) {
      body += fold(`M300 100L300 ${hemY + 20}`, 0.25, 2) + fold(`M300 ${hemY - 60}L300 ${hemY + 20}`, 0.4, 3) + fold('M150 330Q148 260 132 200', 0.12) + fold('M450 330Q452 260 468 200', 0.12);
      return { behind: '', body, front: `<path d="M232 92Q300 104 368 92" fill="none" stroke="${t.trim}" stroke-width="10"/>`, chest: 132, patch: [300, 300], print: [300, 300], tag: [430, 330], headY: 118, hem: hemY, gNeck: 92, ground: bodyF === TEX ? null : e.base };
    }
    body += `<path d="M236 92L300 330L364 92Z" fill="${SHIRT_WHITE}"/><path d="M286 110L300 160L314 110Z" fill="${t.trim}"/><path d="M300 160L290 250L300 300L310 250Z" fill="${t.trim}"/>` +
      [
        'M232 92L262 96L300 320L246 214L220 224Z',
        'M368 92L338 96L300 320L354 214L380 224Z',
      ].map((d) => `<path d="${d}" fill="${lapelF}"/><path d="${d}" fill="#000" fill-opacity=".12"/><path d="${d}" fill="none" ${OUT}/>`).join('') +
      fold(`M300 330L300 ${hemY + 20}`, 0.35, 2) +
      (v === 'double' ? [[270, 380], [330, 380], [270, 450], [330, 450], [270, 520], [330, 520]] : v === 'cropped' ? [[300, 395]] : [[300, 400], [300, 470]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${t.trim}" stroke="rgba(255,255,255,.25)"/>`).join('') +
      `<path d="M186 470H262M338 470H414" stroke="rgba(0,0,0,.4)" stroke-width="3"/><path d="M350 252H402" stroke="rgba(0,0,0,.4)" stroke-width="3"/>` +
      `<path d="M360 252L370 236L382 248L392 234L400 252Z" fill="${v === 'lapels' ? TEX : SHIRT_WHITE}"/>` +
      fold('M150 330Q148 260 132 200', 0.12) + fold('M450 330Q452 260 468 200', 0.12) + shine('M220 300L214 620');
    return { behind: '', body, front: '', chest: 132, patch: [222, 380], print: [222, 380], tag: [420, 330], headY: 118, hem: hemY, gNeck: 92, ground: bodyF === TEX ? null : e.base, noPrint: true };
  };

  GARB.blouse = (e, back, id) => {
    const t = e.t, v = e.v;
    if (v === 'puff') {
      const B = 'M250 100Q300 132 350 100L392 112Q402 200 398 300L404 470Q300 490 196 470L202 300Q198 200 208 112Z';
      const puffs = [[188, 150], [412, 150]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="62" ry="54" fill="${TEX}"/><ellipse cx="${x}" cy="${y}" rx="62" ry="54" fill="url(#shade)"/>` +
        [-30, 0, 30].map((dx) => fold(`M${x + dx} ${y - 46}Q${x + dx * 1.2} ${y} ${x + dx} ${y + 46}`, 0.18, 2.5)).join('') + `<ellipse cx="${x}" cy="${y}" rx="62" ry="54" fill="none" ${OUT}/>`).join('');
      const body = block(id, B, TEX, [[452, 480, e.base]]) + puffs + (back ? '' : `<path d="M256 102Q300 140 344 102Q300 118 256 102Z" fill="#000" fill-opacity=".4"/>`);
      return { behind: '', body, front: '', chest: 100, patch: [300, 260], print: [300, 260], tag: [390, 250], headY: 128, hem: 480, gNeck: 100, ground: null };
    }
    if (v === 'corset') {
      const B = 'M228 160Q300 176 372 160L384 240Q374 330 394 430Q300 450 206 430Q226 330 216 240Z';
      let lace = '';
      for (let k = 0; k < 7; k++) { const y = 196 + k * 32; lace += `<path d="M284 ${y}L316 ${y + 32}M316 ${y}L284 ${y + 32}" stroke="${e.base}" stroke-width="4"/>`; }
      const body = `<path d="M240 164L250 96M360 164L350 96" stroke="${e.base}" stroke-width="7" stroke-linecap="round"/>` + block(id, B, TEX, [[160, 178, e.base], [420, 450, e.base]]) + (back ? fold('M300 170V440', 0.3, 2) : lace);
      return { behind: '', body, front: '', chest: 92, patch: [300, 300], print: [300, 300], tag: [380, 260], headY: 122, hem: 440, gNeck: 96, ground: null };
    }
    if (v === 'peplum') {
      const B = 'M250 100Q300 132 350 100L404 116L442 198L404 222L398 324Q478 392 478 472Q300 502 122 472Q122 392 202 324L196 222L158 198L196 116Z';
      const body = block(id, B, TEX, [[322, 344, e.base]]) + (back ? '' : `<path d="M256 102Q300 140 344 102Q300 118 256 102Z" fill="#000" fill-opacity=".4"/>`) +
        [200, 260, 340, 400].map((x) => fold(`M${300 + (x - 300) * 0.5} 346L${x} 476`, 0.14, 3)).join('') + shine('M300 150L300 320');
      return { behind: '', body, front: `<path d="${back ? 'M250 100Q300 114 350 100' : 'M250 100Q300 132 350 100'}" fill="none" stroke="${e.base}" stroke-width="8"/>`, chest: 100, patch: [300, 240], print: [300, 240], tag: [396, 250], headY: 128, hem: 480, gNeck: 100, ground: null };
    }
    if (v === 'offshoulder') {
      const B = 'M150 196Q300 226 450 196L482 282L404 302L400 522Q300 538 200 522L196 302L118 282Z';
      const body = block(id, B, TEX) + fold('M210 330Q222 430 206 520', 0.08, 4) + fold('M390 330Q378 430 394 520', 0.08, 4) + shine('M300 240L300 520') +
        `<path d="M146 186Q300 216 454 186L460 218Q300 248 140 218Z" fill="${e.base}"/>` + [170, 220, 270, 330, 380, 430].map((x) => fold(`M${x} ${x < 300 ? 196 + (x - 140) * 0.1 : 196 + (460 - x) * 0.1}L${x} ${x < 300 ? 222 + (x - 140) * 0.1 : 222 + (460 - x) * 0.1}`, 0.25, 2)).join('') +
        `<path d="M146 186Q300 216 454 186L460 218Q300 248 140 218Z" fill="none" ${OUT}/>`;
      return { behind: '', body, front: '', chest: 150, patch: [300, 380], print: [300, 360], tag: [400, 330], headY: 122, hem: 520, gNeck: 148, ground: null };
    }
    if (v === 'office' || v === 'wrap') {
      const B = 'M240 96Q300 120 360 96L452 118Q488 130 494 170L520 540Q522 560 504 562L472 566Q456 566 454 548L438 290L442 560Q300 576 158 560L162 290L146 548Q144 566 128 566L96 562Q78 560 80 540L106 170Q112 130 148 118Z';
      const body = block(id, B, TEX) + fold('M150 300Q146 240 134 190', 0.12) + fold('M450 300Q454 240 466 190', 0.12) + shine('M300 160L300 560') +
        `<path d="M78 520L130 526L128 566L96 562Q78 560 80 540Z" fill="${e.base}"/><path d="M522 520L470 526L472 566L504 562Q522 560 520 540Z" fill="${e.base}"/>` +
        (back ? '' : v === 'wrap'
          ? `<path d="M246 100L424 500" stroke="rgba(0,0,0,.35)" stroke-width="27" stroke-linecap="round"/><path d="M246 100L424 500" stroke="${e.base}" stroke-width="22" stroke-linecap="round"/>` +
            `<path d="M424 500L410 586M424 500L452 580" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/><circle cx="424" cy="500" r="15" fill="${e.base}" stroke="rgba(0,0,0,.35)"/>`
          : `<path d="M292 112H308V560H292Z" fill="${e.base}"/>` + [170, 240, 310, 380, 450].map((y) => `<circle cx="300" cy="${y}" r="4.5" fill="${SHIRT_WHITE}"/>`).join(''));
      const front = e.band ? `<path d="M244 92Q300 112 356 92L358 110Q300 130 242 110Z" fill="${e.base}" ${OUT}/>` : back || v === 'wrap' ? `<path d="M240 96Q300 ${back ? 112 : 130} 360 96" fill="none" stroke="${e.base}" stroke-width="${back ? 14 : 8}"/>` : `<path d="M240 96L276 150L300 112L324 150L360 96Q300 118 240 96Z" fill="${e.base}" ${OUT}/>`;
      return { behind: '', body, front, chest: 138, patch: [380, 260], print: [380, 250], tag: [440, 300], headY: 122, hem: 540, gNeck: 96, ground: null };
    }
    if (v === 'crop') {
      const B = 'M250 100Q300 132 350 100L392 110Q404 170 396 240L400 382Q300 398 200 382L204 240Q196 170 208 110Z';
      const body = block(id, B, TEX, [[352, 400, e.base]]) + (back ? '' : `<path d="M256 102Q300 140 344 102Q300 118 256 102Z" fill="#000" fill-opacity=".4"/>`) + shine('M300 150L300 380');
      return { behind: '', body, front: `<path d="${back ? 'M250 100Q300 114 350 100' : 'M250 100Q300 132 350 100'}" fill="none" stroke="${e.base}" stroke-width="8"/>`, chest: 96, patch: [300, 250], print: [300, 250], tag: [396, 250], headY: 128, hem: 380, gNeck: 100, ground: null };
    }
    // buba: loose traditional top with wide sleeves
    const B = 'M240 96Q300 124 360 96L470 120Q540 150 568 250L586 330L480 352L452 270L456 520Q300 540 144 520L148 270L120 352L14 330L32 250Q60 150 130 120Z';
    const body = block(id, B, TEX) + (back ? '' : `<path d="M244 98Q300 140 356 98Q300 116 244 98Z" fill="#000" fill-opacity=".45"/>`) +
      fold('M22 320L124 344', 0.2, 2) + fold('M578 320L476 344', 0.2, 2) + fold('M200 300Q214 420 198 520', 0.08, 4) + fold('M400 300Q386 420 402 520', 0.08, 4) + shine('M300 160L300 520');
    const front = `<path d="${back ? 'M240 96Q300 112 360 96' : 'M240 96Q300 140 360 96'}" fill="none" stroke="${e.base}" stroke-width="9"/>` +
      (back ? '' : [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (0.12 + 0.76 * (i / 6)); return `<circle cx="${f2(300 + 66 * Math.cos(a))}" cy="${f2(100 + 30 * Math.sin(a))}" r="3" fill="${GOLD}"/>`; }).join(''));
    return { behind: '', body, front, chest: 152, patch: [300, 300], print: [300, 290], tag: [456, 280], headY: 122, hem: 520, gNeck: 96, ground: null };
  };

  GARB.kaftan = (e, back, id) => {
    const t = e.t, v = e.v;
    if (v === 'senator') {
      const B = 'M240 92Q300 116 360 92L452 116Q488 128 494 168L520 560Q522 582 502 584L470 586Q454 586 452 566L440 300L446 700Q300 712 154 700L160 300L148 566Q146 586 130 586L98 584Q78 582 80 560L106 168Q112 128 148 116Z';
      const body = block(id, B, e.base) + fold('M220 320Q234 520 214 700', 0.08, 4) + fold('M380 320Q366 520 386 700', 0.08, 4) + shine('M300 160L300 700') +
        `<path d="M78 520L128 528L130 586L98 584Q78 582 80 560Z" fill="${TEX}"/><path d="M522 520L472 528L470 586L502 584Q522 582 520 560Z" fill="${TEX}"/>` +
        (back ? '' : `<path d="M286 100H314V330H286Z" fill="${TEX}"/><path d="M286 100H314V330H286Z" fill="none" ${OUT}/>` + [150, 210, 270].map((y) => `<circle cx="300" cy="${y}" r="4" fill="${GOLD}"/>`).join('') +
          `<path d="M350 240H396V266H350Z" fill="${TEX}"/>`);
      return { behind: '', body, front: `<path d="M240 92Q300 ${back ? 104 : 116} 360 92" fill="none" stroke="${TEX}" stroke-width="10"/>`, chest: 140, patch: [210, 400], print: [210, 400], tag: [440, 320], headY: 118, hem: 690, gNeck: 92, ground: e.base, long: true };
    }
    if (v === 'isiagu') {
      const B = 'M240 96Q300 120 360 96L452 118Q488 130 494 170L520 540Q522 560 504 562L472 566Q456 566 454 548L438 290L442 590Q300 606 158 590L162 290L146 548Q144 566 128 566L96 562Q78 560 80 540L106 170Q112 130 148 118Z';
      const body = block(id, B, TEX) + fold('M150 300Q146 240 134 190', 0.12) + fold('M450 300Q454 240 466 190', 0.12) + shine('M300 160L300 590') +
        `<path d="M78 520L130 526L128 566L96 562Q78 560 80 540Z" fill="${e.base}"/><path d="M522 520L470 526L472 566L504 562Q522 560 520 540Z" fill="${e.base}"/>` +
        (back ? '' : `<path d="M290 104H310V300H290Z" fill="${e.base}"/>` + [150, 195, 240, 285].map((y) => `<circle cx="300" cy="${y}" r="5" fill="${GOLD}" stroke="rgba(0,0,0,.3)"/>`).join(''));
      return { behind: '', body, front: `<path d="M240 96Q300 ${back ? 112 : 124} 360 96" fill="none" stroke="${e.base}" stroke-width="14"/>`, chest: 140, patch: [380, 300], print: [300, 420], tag: [440, 300], headY: 122, hem: 590, gNeck: 96, ground: null };
    }
    if (v === 'boubou') {
      const robe = 'M240 92Q300 116 360 92L580 160Q602 330 588 600L470 622L446 420L452 700Q300 714 148 700L154 420L130 622L12 600Q-2 330 20 160Z';
      const body = block(id, robe, TEX) + fold('M578 170Q590 380 560 600', 0.15, 3) + fold('M22 170Q10 380 40 600', 0.15, 3) + fold('M472 620L444 420', 0.25, 2) + fold('M128 620L156 420', 0.25, 2) + shine('M300 200L300 700') +
        (back ? '' : `<path d="M232 92L300 112L368 92L392 168Q300 236 208 168Z" fill="${e.base}"/><path d="M244 110Q300 200 356 110M262 140Q300 196 338 140" fill="none" stroke="${GOLD}" stroke-width="2.5"/><path d="M232 92L300 112L368 92L392 168Q300 236 208 168Z" fill="none" ${OUT}/>`);
      return { behind: '', body, front: `<path d="M240 92Q300 ${back ? 104 : 112} 360 92" fill="none" stroke="${e.base}" stroke-width="8"/>`, chest: 150, patch: [300, 470], print: [300, 470], tag: [450, 420], headY: 118, hem: 690, gNeck: 92, ground: null, long: true };
    }
    if (v === 'agbada') {
      const robe = 'M240 92Q300 116 360 92L560 150Q592 300 580 566L468 590L446 380L446 700Q300 712 154 700L154 380L132 590L20 566Q8 300 40 150Z';
      const body = block(id, robe, TEX) + fold('M560 160Q570 360 540 570', 0.15, 3) + fold('M40 160Q30 360 60 570', 0.15, 3) + fold('M470 590L440 360', 0.25, 2) + fold('M130 590L160 360', 0.25, 2) + shine('M300 200L300 700') +
        (back ? '' : `<path d="M240 92L300 112L360 92L392 210L300 340L208 210Z" fill="${e.base}"/>` +
          `<path d="M246 110L300 330L354 110" fill="none" stroke="${GOLD}" stroke-width="3"/><path d="M262 150Q300 220 338 150M276 200Q300 260 324 200" fill="none" stroke="${GOLD}" stroke-width="2.5"/>` +
          `<path d="M240 92L300 112L360 92L392 210L300 340L208 210Z" fill="none" ${OUT}/>`);
      return { behind: '', body, front: `<path d="M240 92Q300 ${back ? 104 : 112} 360 92" fill="none" stroke="${e.base}" stroke-width="8"/>`, chest: 146, patch: [300, 470], print: [300, 470], tag: [450, 400], headY: 118, hem: 690, gNeck: 92, ground: null, long: true };
    }
    // dashiki
    const B = 'M236 96Q300 124 364 96L476 130L560 250L486 300L456 240L460 600Q300 616 140 600L144 240L114 300L40 250L124 130Z';
    const body = block(id, B, TEX) + fold('M50 245L118 294', 0.2, 2) + fold('M550 245L482 294', 0.2, 2) + fold('M210 320Q224 480 206 600', 0.08, 4) + fold('M390 320Q376 480 394 600', 0.08, 4) + shine('M300 200L300 600') +
      (back ? '' : `<path d="M236 96Q300 124 364 96L356 140Q332 236 300 258Q268 236 244 140Z" fill="${e.base}"/>` +
        `<path d="M248 112Q272 220 300 244Q328 220 352 112" fill="none" stroke="${GOLD}" stroke-width="3"/><path d="M262 120Q282 196 300 214Q318 196 338 120" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="4 3"/>` +
        [0, 1, 2].map((i) => `<circle cx="300" cy="${150 + i * 24}" r="3.5" fill="${GOLD}"/>`).join(''));
    return { behind: '', body, front: `<path d="M236 96Q300 ${back ? 108 : 124} 364 96" fill="none" stroke="${e.base}" stroke-width="8"/>`, chest: 156, patch: [300, 420], print: [300, 420], tag: [456, 280], headY: 122, hem: 600, gNeck: 96, ground: null };
  };

  // ── bottoms: trousers, shorts and skirts (waist at y = 80) ───────────
  const BOTTOMS = {
    straight: { B: 'M190 80H410L420 340L404 690H316L300 232L284 690H196L180 340Z', stripes: ['M187 110L180 340L196 688', 'M413 110L420 340L404 688'], hem: 690 },
    wstraight: { B: 'M196 80H404L414 330L398 690H314L300 236L286 690H202L186 330Z', stripes: ['M193 110L186 330L202 688', 'M407 110L414 330L398 688'], hem: 690 },
    wideleg: { B: 'M198 80H402L474 690H316L300 240L284 690H126Z', stripes: ['M199 110L128 688', 'M401 110L472 688'], hem: 690 },
    joggers: { B: 'M188 80H412L424 340L398 636H318L300 236L282 636H202L176 340Z', stripes: ['M184 110L176 340L202 634', 'M416 110L424 340L398 634'], cuffs: ['M202 636L282 636L286 688L206 688Z', 'M318 636L398 636L394 688L314 688Z'], hem: 690 },
    cargo: { B: 'M188 80H412L424 340L408 690H316L300 232L284 690H192L176 340Z', pockets: ['M168 380H222V474Q195 484 168 474Z', 'M378 380H432V474Q405 484 378 474Z'], hem: 690 },
    shorts: { B: 'M188 80H412L434 342H316L300 236L284 342H166Z', hemBand: [310, 342], hem: 342 },
    wshorts: { B: 'M196 80H404L424 292H314L300 230L286 292H176Z', hemBand: [266, 292], hem: 292 },
    wrapper: { B: 'M188 80H412L454 680Q300 702 146 680Z', hemBand: [610, 720], wrap: true, hem: 690, skirt: true },
    pencil: { B: 'M192 80H408L422 300L406 520Q300 534 194 520L178 300Z', waistBand: [80, 114], slit: true, hem: 525, skirt: true },
    flared: { B: 'M196 80H404L522 560Q300 606 78 560Z', hemBand: [500, 620], pleats: true, hem: 590, skirt: true },
    mini: { B: 'M192 80H408L438 330Q300 348 162 330Z', hemBand: [302, 350], hem: 335, skirt: true },
    maxi: { B: 'M190 80H410L470 690Q300 714 130 690Z', waistBand: [80, 112], hem: 700, skirt: true, slitR: true },
    mermaid: { B: 'M192 80H408L422 300L398 500L476 690Q300 716 124 690L202 500L178 300Z', hemBand: [480, 512], hem: 700, skirt: true },
    pleated: { B: 'M194 80H406L482 560Q300 592 118 560Z', waistBand: [80, 112], pleats: true, hem: 575, skirt: true },
    aline: { B: 'M194 80H406L470 470Q300 494 130 470Z', hemBand: [440, 500], hem: 480, skirt: true },
    tiered: { B: 'M194 80H406L428 272L452 272L476 470L500 470L526 690Q300 716 74 690L100 470L124 470L148 272L172 272Z', waistBand: [80, 112], hem: 700, skirt: true, lines: ['M150 272H450', 'M102 470H498'] },
    chinos: { B: 'M194 80H406L414 340L392 650H318L300 232L282 650H208L186 340Z', cuffs: ['M208 646L282 646L282 690L206 690Z', 'M318 646L392 646L394 690L318 690Z'], stripes: ['M191 110L186 340L208 646', 'M409 110L414 340L392 646'], hem: 690 },
    mwide: { B: 'M190 80H410L450 690H316L300 236L284 690H150Z', stripes: ['M191 110L152 688', 'M409 110L448 688'], hem: 690 },
    cigarette: { B: 'M194 80H406L410 330L390 600H318L300 232L282 600H210L190 330Z', stripes: ['M191 110L190 330L210 598', 'M409 110L410 330L390 598'], hem: 600 },
    paperbag: { B: 'M196 96H404L456 690H312L300 250L288 690H144Z', stripes: ['M197 120L146 688', 'M403 120L454 688'], hem: 690, lines: ['M196 96H404'], ruffle: true },
    slim: { B: 'M194 80H406L414 340L390 690H318L300 232L282 690H210L186 340Z', stripes: ['M191 110L186 340L210 688', 'M409 110L414 340L390 688'], hem: 690 },
    sokoto: { B: 'M180 80H420L456 360L410 640H316L300 240L284 640H190L144 360Z', cuffs: ['M190 640L284 640L280 690L198 690Z', 'M316 640L410 640L402 690L320 690Z'], hem: 690 },
    bermuda: { B: 'M188 80H412L430 404H316L300 236L284 404H170Z', hemBand: [376, 404], hem: 404 },
    palazzo: { B: 'M196 80H404L506 690H312L300 250L288 690H94Z', stripes: ['M197 110L96 688', 'M403 110L504 688'], hem: 690 },
    culottes: { B: 'M196 80H404L462 520H312L300 250L288 520H138Z', hemBand: [492, 520], hem: 520 },
    flare: { B: 'M194 80H406L414 330L394 470L434 690H314L300 236L286 690H166L206 470L186 330Z', stripes: ['M191 110L186 330L206 470L168 688', 'M409 110L414 330L394 470L432 688'], hem: 690 },
  };
  AL.VARIANTS.menpants = [['straight', 'Straight'], ['joggers', 'Joggers'], ['cargo', 'Cargo'], ['shorts', 'Shorts'], ['slim', 'Slim'], ['sokoto', 'Ṣòkòtò'], ['bermuda', 'Bermuda'], ['chinos', 'Cuffed chinos'], ['mwide', 'Wide-leg']];
  AL.VARIANTS.womenpants = [['wideleg', 'Wide-leg'], ['wstraight', 'Office straight'], ['joggers', 'Joggers'], ['wshorts', 'Shorts'], ['palazzo', 'Palazzo'], ['culottes', 'Culottes'], ['flare', 'Flared'], ['cigarette', 'Cigarette'], ['paperbag', 'Paperbag waist']];
  AL.VARIANTS.skirt = [['wrapper', 'Wrapper (iro)'], ['pencil', 'Pencil'], ['flared', 'Flared'], ['mini', 'Mini'], ['maxi', 'Maxi'], ['mermaid', 'Mermaid'], ['pleated', 'Pleated midi'], ['aline', 'A-line'], ['tiered', 'Tiered maxi']];
  AL.VARIANTS.blazer = [['full', 'All-over'], ['lapels', 'Texture lapels'], ['sleeves', 'Plain sleeves'], ['double', 'Double-breasted'], ['cropped', 'Cropped'], ['waistcoat', 'Waistcoat']];
  AL.VARIANTS.blouse = [['buba', 'Buba'], ['office', 'Office blouse'], ['crop', 'Crop top'], ['peplum', 'Peplum'], ['offshoulder', 'Off-shoulder'], ['wrap', 'Wrap blouse'], ['puff', 'Puff sleeves'], ['corset', 'Corset top']];
  AL.VARIANTS.kaftan = [['dashiki', 'Dashiki'], ['senator', 'Senator'], ['agbada', 'Agbada'], ['isiagu', 'Isiagu top'], ['boubou', 'Boubou']];
  AL.VARIANTS.earrings = [['hoops', 'Hoops'], ['drops', 'Bead drops'], ['studs', 'Studs'], ['chandelier', 'Chandelier'], ['cowrie', 'Cowrie drops'], ['fan', 'Fan'], ['tassel', 'Bead tassel'], ['fulani', 'Fulani gold twists'], ['beadhoop', 'Beaded hoops']];
  AL.VARIANTS.headwear = [['gele', 'Gele · classic fan'], ['gelesweep', 'Gele · side sweep'], ['gelehalo', 'Gele · halo'], ['geletower', 'Gele · tall pleats'], ['geledouble', 'Gele · double fan'], ['gelerose', 'Gele · rosette'], ['headwrap', 'Knotted head wrap'],
    ['fila', 'Fila cap'], ['abeti', 'Fila abetí-ajá'], ['gobi', 'Fila gobi'], ['redcap', 'Igbo red cap'], ['kufi', 'Kufi'], ['turban', 'Turban']];
  AL.VARIANTS.mensuit = [['classic', 'Classic two-piece'], ['double', 'Double-breasted'], ['contrast', 'Texture jacket · plain trousers'], ['waistcoat', 'Waistcoat & trousers'], ['shortsuit', 'Short suit'], ['slim', 'Slim fit'], ['tux', 'Tuxedo (texture lapels)']];
  AL.VARIANTS.womensuit = [['pantsuit', 'Trouser suit'], ['skirtsuit', 'Skirt suit'], ['wideleg', 'Palazzo suit'], ['cropped', 'Cropped jacket & flares'], ['contrast', 'Texture jacket · plain trousers'], ['culottes', 'Culotte suit'], ['minisuit', 'Jacket & mini skirt']];
  // a suit = a jacket style + a bottom style, sharing one set of colours
  AL.SUITS = {
    mensuit: { classic: ['full', 'menpants', 'straight', 'full'], double: ['double', 'menpants', 'straight', 'full'], contrast: ['full', 'menpants', 'straight', 'plain'], waistcoat: ['waistcoat', 'menpants', 'slim', 'full'], shortsuit: ['full', 'menpants', 'bermuda', 'full'], slim: ['full', 'menpants', 'slim', 'full'], tux: ['lapels', 'menpants', 'slim', 'plain'] },
    womensuit: { pantsuit: ['full', 'womenpants', 'wstraight', 'full'], skirtsuit: ['cropped', 'skirt', 'pencil', 'full'], wideleg: ['full', 'womenpants', 'palazzo', 'full'], cropped: ['cropped', 'womenpants', 'flare', 'full'], contrast: ['full', 'womenpants', 'wstraight', 'plain'], culottes: ['full', 'womenpants', 'culottes', 'full'], minisuit: ['cropped', 'skirt', 'mini', 'full'] },
  };
  AL.isSuit = (k) => k === 'mensuit' || k === 'womensuit';
  AL.suitParts = (kind, v) => { const m = AL.SUITS[kind][AL.variantOf(kind, v)]; return { topV: m[0], bottom: m[1], bv: m[2], bmode: m[3] }; };
  AL.BOTTOM_MODES = [['accent', 'Accents'], ['full', 'All over'], ['plain', 'None']];

  function bottomsSvg(style, e, back, id) {
    const b = BOTTOMS[style] || BOTTOMS.straight;
    const mode = e.bmode || 'accent';
    const main = mode === 'full' ? TEX : e.base2;
    const acc = mode === 'full' ? e.base2 : TEX;
    const on = mode !== 'plain';
    let parts = '';
    if (on && b.stripes) parts += b.stripes.map((d) => `<path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="15"/><path d="${d}" fill="none" stroke="${acc}" stroke-width="12"/>`).join('');
    if (on && b.pockets) parts += b.pockets.map((d) => `<path d="${d}" fill="${acc}"/><path d="${d}" fill="none" ${OUT}/>`).join('') + `<path d="M168 398H222M378 398H432" stroke="rgba(0,0,0,.4)" stroke-width="2"/>`;
    const bands = [];
    if (on && b.hemBand) bands.push([b.hemBand[0], b.hemBand[1], acc]);
    if (on && b.waistBand) bands.push([b.waistBand[0], b.waistBand[1], acc]);
    let s = block(id, b.B, main, bands, parts);
    if (b.cuffs) s += b.cuffs.map((d) => `<path d="${d}" fill="${on ? acc : main}"/><path d="${d}" fill="#000" fill-opacity=".12"/><path d="${d}" fill="none" ${OUT}/>`).join('');
    if (b.slitR && !back) s += fold('M352 520L376 702', 0.45, 3);
    if (b.lines) s += b.lines.map((d) => fold(d, 0.4, 3)).join('');
    if (b.ruffle) s += `<path d="M184 54Q300 40 416 54L404 98H196Z" fill="${main}"/><path d="M184 54Q300 40 416 54L404 98H196Z" fill="url(#shade)"/>` + [210, 250, 290, 330, 370].map((x) => fold(`M${x} 50L${x + 4} 96`, 0.25, 2)).join('') + `<path d="M196 92H404" stroke="${on ? acc : main}" stroke-width="12"/>`;
    if (!b.skirt) {
      s += `<path d="M${style === 'wideleg' ? 198 : 190} 80H${style === 'wideleg' ? 402 : 410}V108H${style === 'wideleg' ? 198 : 190}Z" fill="#000" fill-opacity=".18"/>` +
        (back ? `<path d="M222 150H272V196H222ZM328 150H378V196H328Z" fill="none" ${OUT}/>` : `<path d="M300 108V214" stroke="rgba(0,0,0,.35)" stroke-width="2"/><circle cx="300" cy="94" r="5" fill="${GOLD}"/>`) +
        fold('M244 240L240 680', 0.1, 3) + fold('M356 240L360 680', 0.1, 3);
    }
    if (style === 'joggers' && !back) s += `<path d="M290 90Q284 130 278 150M310 90Q316 130 322 150" stroke="${SHIRT_WHITE}" stroke-width="3" fill="none"/>`;
    if (b.wrap) s += back ? '' : `<path d="M412 82L336 684" stroke="#000" stroke-opacity=".3" stroke-width="3"/><path d="M372 82Q404 112 388 150L366 108Z" fill="${acc}"/><path d="M372 82Q404 112 388 150L366 108Z" fill="none" ${OUT}/>`;
    if (b.pleats) s += [150, 230, 300, 370, 450].map((x) => fold(`M${300 + (x - 300) * 0.4} 100L${x} 580`, 0.12, 3)).join('');
    if (b.slit && back) s += `<path d="M300 470V526" stroke="#000" stroke-opacity=".5" stroke-width="3"/>`;
    return s;
  }
  const BOTTOM_FORM = 'M196 70H404Q422 200 418 330L398 690H318L300 252L282 690H202L182 330Q178 200 196 70Z';

  function sceneBottoms(ang, e, kind) {
    const style = AL.variantOf(kind, e.v);
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), back = cs < 0;
    const k = 0.66 + 0.34 * Math.abs(cs);
    const M = mul(sx(k, 300), [0.92, 0, 0, 0.92, 24, 26]);
    let s = '';
    if (e.F) s += `<rect x="295" y="0" width="10" height="${f2(26 + 0.92 * 80)}" fill="${e.t.pole}"/>` + g(M, `<path d="${BOTTOM_FORM}" fill="${e.F}"/><path d="${BOTTOM_FORM}" fill="url(#shade)"/>`) +
      `<ellipse cx="300" cy="${f2(26 + 0.92 * 696)}" rx="110" ry="10" fill="${e.t.pole}"/>`;
    s += g(M, bottomsSvg(style, e, back, 'bt-' + kind));
    return s;
  }

  // ── earrings & headwear on a head form (centre 300,300; rx 96) ───────
  function earringSvg(style, e, fx) {
    const ink = inkF(e.inks);
    const W = (x) => f2(x * fx);
    if (style === 'hoops') {
      return `<ellipse cx="0" cy="34" rx="${W(30)}" ry="32" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="6"/><ellipse cx="0" cy="34" rx="${W(30)}" ry="32" fill="none" stroke="${GOLD}" stroke-width="4"/>` +
        [-0.5, 0, 0.5].map((a, i) => shape('round', 30 * Math.sin(a) * fx, 34 + 32 * Math.cos(a), i === 1 ? 7 : 5, 0, i === 1 ? 'url(#bp)' : ink(i))).join('');
    }
    if (style === 'fulani') {
      const g2 = `<path d="M-30 24A30 32 0 1 0 30 24Q20 46 0 46Q-20 46 -30 24Z" fill="${GOLD}" stroke="#8a6416" stroke-width="2"/>` +
        `<path d="M-22 28Q0 56 22 28" fill="none" stroke="#8a6416" stroke-width="2"/><path d="M-14 12Q0 40 14 12" fill="none" stroke="#f6dc8a" stroke-width="3"/>`;
      return `<path d="M0 -6Q8 -6 8 2" fill="none" stroke="${GOLD}" stroke-width="2.5"/><g transform="translate(0 4) scale(${f2(fx)} 1)">${g2}</g>`;
    }
    if (style === 'beadhoop') {
      let st = '';
      for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2; st += shape('round', 26 * Math.sin(t) * fx, 26 - 26 * Math.cos(t), 4.2, 0, i % 4 === 0 ? 'url(#bp)' : i % 2 ? GOLD : ink(i)); }
      return st;
    }
    if (style === 'cowrie') {
      const cw = (y, r) => shape('oval', 0, y, r, 90, '#efe7d3') + `<path d="M0 ${f2(y - r * 1.1)}V${f2(y + r * 1.1)}" stroke="rgba(0,0,0,.4)" stroke-width="1.4"/>`;
      return `<path d="M0 -6Q8 -6 8 2" fill="none" stroke="${GOLD}" stroke-width="2.5"/><path d="M0 0V82" stroke="${GOLD}" stroke-width="1.5"/>` + cw(18, 10) + cw(44, 9) + cw(68, 8) + shape('round', 0, 88, 6, 0, 'url(#bp)');
    }
    if (style === 'fan') {
      return `<path d="M0 -6Q8 -6 8 2" fill="none" stroke="${GOLD}" stroke-width="2.5"/>` + shape('round', 0, 6, 5, 0, GOLD) +
        `<g transform="scale(${f2(fx)} 1)"><path d="M-36 14A36 36 0 0 0 36 14Z" fill="url(#bp)" stroke="${GOLD}" stroke-width="3"/>` +
        [-0.6, -0.2, 0.2, 0.6].map((a) => `<path d="M0 14L${f2(34 * Math.sin(a))} ${f2(14 + 34 * Math.cos(a))}" stroke="${GOLD}" stroke-width="1.2"/>`).join('') + `</g>`;
    }
    if (style === 'tassel') {
      let st = `<path d="M0 -6Q8 -6 8 2" fill="none" stroke="${GOLD}" stroke-width="2.5"/>` + shape('oval', 0, 10, 8, 90, GOLD);
      [-8, -4, 0, 4, 8].forEach((x, i) => { for (let k = 0; k < 7; k++) st += shape('round', x * fx, 22 + k * 8, 3.2, 0, k === 6 ? 'url(#bp)' : ink(i + k)); });
      return st;
    }
    if (style === 'studs') return shape('round', 0, 6, 13, 0, 'url(#bp)') + `<circle cx="0" cy="6" r="13" fill="none" stroke="${GOLD}" stroke-width="3"/>`;
    if (style === 'chandelier') {
      let s = `<path d="M0 -4V10" stroke="${GOLD}" stroke-width="2"/><path d="M${W(-30)} 12Q0 44 ${W(30)} 12Q0 26 ${W(-30)} 12Z" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>`;
      [-24, -12, 0, 12, 24].forEach((x, i) => {
        const len = 3 + (i === 2 ? 2 : i % 2);
        const y0 = 18 + Math.abs(x) * -0.3 + 14;
        s += `<path d="M${W(x)} ${y0 - 8}V${y0 + len * 11}" stroke="${GOLD}" stroke-width="1.2"/>`;
        for (let k2 = 0; k2 < len; k2++) s += shape(k2 === len - 1 ? 'round' : 'oval', x * fx, y0 + k2 * 11, k2 === len - 1 ? 5 : 3.6, 90, k2 === len - 1 ? 'url(#bp)' : ink(i + k2));
      });
      return s;
    }
    // drops
    return `<path d="M0 -6Q8 -6 8 2" fill="none" stroke="${GOLD}" stroke-width="2.5"/><path d="M0 0V96" stroke="${GOLD}" stroke-width="1.5"/>` +
      shape('oval', 0, 22, 9, 90, ink(0)) + shape('round', 0, 44, 7, 0, ink(1)) + shape('disc', 0, 58, 8, 0, GOLD) + shape('round', 0, 80, 12, 0, 'url(#bp)');
  }

  function headForm(e, hk) {
    if (!e.F) return '';
    return stand(540, e.t) + `<path d="M246 520Q300 506 354 520L380 560Q300 580 220 560Z" fill="${e.F}"/>` +
      `<rect x="${f2(300 - 40 * hk)}" y="380" width="${f2(80 * hk)}" height="150" fill="${e.F}"/>`;
  }

  function sceneEarrings(ang, e, inner = false) {
    const style = AL.variantOf('earrings', e.v);
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
    const hk = 0.92 + 0.08 * Math.abs(cs);
    const items = [-1, 1].map((side) => {
      const x = side * 98, z = 6;
      const X = 300 + x * cs + z * sn, Z = -x * sn + z * cs;
      const fx = style === 'hoops' ? Math.max(0.22, Math.abs(sn)) : Math.max(0.35, Math.abs(cs));
      const ear = e.F ? `<ellipse cx="${f2(X)}" cy="300" rx="${f2(Math.max(4, 12 * Math.abs(sn)))}" ry="24" fill="${e.F}" stroke="rgba(0,0,0,.18)"/>` : '';
      return { z: Z, svg: ear + g([1, 0, 0, 1, X, 326], earringSvg(style, e, fx)) };
    });
    const [b, f] = split(items);
    if (inner) return { back: paint(b), front: paint(f) };
    return headForm(e, hk) + paint(b) + (e.F ? head(300, 96, 120, hk, e.F) : '') + paint(f);
  }

  function hatSvg(style, e, back) {
    const brow = (col = TEX) => surf('M196 268Q300 238 404 268L410 224Q300 196 190 224Z', col) + fold('M200 246Q300 222 404 246', 0.2, 2);
    const fanP = (d, cx, cy, n, R) => surf(d) + Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.08 + 0.84 * (i / (n - 1))); return fold(`M${cx} ${cy}L${f2(cx + R * Math.cos(a))} ${f2(cy + R * 0.9 * Math.sin(a))}`, 0.2, 2.5); }).join('');
    if (style === 'geledouble') {
      return surf('M190 220Q100 190 96 96Q142 168 202 190Z') + surf('M410 220Q500 190 504 96Q458 168 398 190Z') +
        fanP('M196 230Q150 160 190 96Q250 54 300 54Q350 54 410 96Q450 160 404 230Q300 206 196 230Z', 300, 226, 9, 150) + brow();
    }
    if (style === 'gelerose') {
      let ro = '';
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; ro += `<ellipse cx="${f2(300 + 46 * Math.cos(a))}" cy="${f2(118 + 20 * Math.sin(a))}" rx="30" ry="20" fill="${TEX}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`; }
      return surf('M198 232Q186 150 300 136Q414 150 402 232Q300 210 198 232Z') + ro + `<circle cx="300" cy="104" r="22" fill="${TEX}" stroke="rgba(0,0,0,.4)"/>` + brow();
    }
    if (style === 'gobi') {
      return surf('M206 216L210 120Q300 100 392 112L360 70Q300 60 214 92Z') + surf('M206 216L210 118Q300 104 392 116L394 216Q300 200 206 216Z') + fold('M300 112V206', 0.2, 3) +
        `<path d="M206 216Q300 200 394 216L396 232Q300 216 204 232Z" fill="${e.base}"/>`;
    }
    if (style === 'gelesweep') {
      return surf('M176 214Q104 180 112 96Q150 170 200 196Z') + fold('M172 210Q124 172 120 112', 0.2, 2) +
        fanP('M190 230Q130 150 176 82Q250 30 350 50Q446 92 414 230Q300 204 190 230Z', 290, 226, 10, 180) + brow() +
        (back ? `<ellipse cx="300" cy="250" rx="30" ry="20" fill="${TEX}" stroke="rgba(0,0,0,.4)"/>` : '');
    }
    if (style === 'gelehalo') {
      return fanP('M118 232Q86 96 300 44Q514 96 482 232Q300 190 118 232Z', 300, 236, 15, 170) + brow() +
        (back ? '' : `<path d="M300 230Q286 206 300 186Q314 206 300 230Z" fill="${TEX}" stroke="rgba(0,0,0,.35)"/>`);
    }
    if (style === 'geletower') {
      return surf('M206 232Q182 120 224 30Q300 -24 376 30Q418 120 394 232Q300 206 206 232Z') +
        [230, 260, 300, 340, 370].map((x) => fold(`M${x} 226Q${x + (x - 300) * 0.3} 120 ${300 + (x - 300) * 0.5} 6`, 0.2, 2.5)).join('') +
        brow() + (back ? '' : `<ellipse cx="300" cy="226" rx="26" ry="18" fill="${TEX}"/><ellipse cx="300" cy="226" rx="26" ry="18" fill="none" ${OUT}/>`);
    }
    if (style === 'headwrap') {
      const lobes = ['M268 136Q236 64 284 66Q302 98 296 136Z', 'M332 136Q364 64 316 66Q298 98 304 136Z'];
      return surf('M194 240Q180 126 300 108Q420 126 406 240Q300 214 194 240Z') + ['M206 226Q260 150 380 140', 'M214 200Q280 136 360 124'].map((d) => fold(d, 0.22, 3)).join('') +
        lobes.map((d) => surf(d)).join('') + `<ellipse cx="300" cy="138" rx="20" ry="16" fill="${TEX}"/><ellipse cx="300" cy="138" rx="20" ry="16" fill="none" ${OUT}/>`;
    }
    if (style === 'abeti') {
      return surf('M204 216Q194 120 300 98Q406 120 396 216Z') + fold('M300 98Q312 160 300 214', 0.2, 3) +
        surf('M204 214L168 210L206 274Z') + surf('M396 214L432 210L394 274Z') +
        `<path d="M204 214Q300 196 396 214L398 232Q300 214 202 232Z" fill="${e.base}"/><path d="M204 214Q300 196 396 214L398 232Q300 214 202 232Z" fill="none" ${OUT}/>`;
    }
    if (style === 'redcap') {
      const d = 'M206 220L212 118Q300 100 388 118L394 220Q300 204 206 220Z';
      return surf(d, '#9b1217') + fold('M240 120L236 214', 0.15, 3) + fold('M360 120L364 214', 0.15, 3) + `<ellipse cx="300" cy="114" rx="88" ry="12" fill="#7d0e12"/>` +
        surf('M206 220Q300 204 394 220L392 196Q300 182 208 196Z') + `<path d="M208 192Q300 178 392 192" fill="none" stroke="${GOLD}" stroke-width="2.5"/>`;
    }
    if (style === 'kufi') {
      return surf('M204 222Q198 136 300 124Q402 136 396 222Q300 206 204 222Z') + stitch('M214 190Q300 174 386 190', 'rgba(0,0,0,.35)') + stitch('M226 160Q300 146 374 160', 'rgba(0,0,0,.3)') +
        `<path d="M204 222Q300 206 396 222L396 236Q300 220 204 236Z" fill="${e.base}"/>`;
    }
    if (style === 'fila') {
      return surf('M204 214Q196 140 260 118Q340 100 410 130Q440 150 420 200Q412 214 396 214Z') + fold('M300 112Q330 160 410 190', 0.18, 3) +
        `<path d="M204 214Q300 196 396 214L398 232Q300 214 202 232Z" fill="${e.base}"/><path d="M204 214Q300 196 396 214L398 232Q300 214 202 232Z" fill="none" ${OUT}/>`;
    }
    if (style === 'turban') {
      const d = 'M192 238Q178 120 300 98Q422 120 408 238Q300 214 192 238Z';
      return surf(d) + ['M210 220Q260 130 360 112', 'M230 232Q300 140 400 150', 'M200 180Q260 120 300 104'].map((p) => fold(p, 0.22, 3)).join('') +
        (back ? '' : `<ellipse cx="300" cy="186" rx="22" ry="18" fill="${e.base}"/><ellipse cx="300" cy="186" rx="22" ry="18" fill="none" ${OUT}/><circle cx="300" cy="186" r="6" fill="${GOLD}"/>`);
    }
    // gele: pleated fan with a side wing, wrapped band at the brow
    const fan = 'M188 230Q146 120 228 66Q300 34 372 66Q454 120 412 230Q300 204 188 230Z';
    const pleats = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const a = Math.PI * (1.08 + 0.84 * (i / 8));
      return fold(`M300 226L${f2(300 + 150 * Math.cos(a))} ${f2(226 + 170 * Math.sin(a))}`, 0.2, 2.5);
    }).join('');
    return surf(fan) + pleats + surf('M404 232Q478 190 456 124Q436 184 396 212Z') + fold('M404 228Q446 196 452 140', 0.2, 2) +
      surf('M196 268Q300 238 404 268L410 224Q300 196 190 224Z') + fold('M200 246Q300 222 404 246', 0.2, 2) +
      (back ? `<ellipse cx="300" cy="250" rx="30" ry="20" fill="${TEX}" stroke="rgba(0,0,0,.4)"/>` : '');
  }

  function sceneHeadwear(ang, e) {
    const style = AL.variantOf('headwear', e.v);
    const r = (ang * Math.PI) / 180, cs = Math.cos(r);
    const hk = 0.92 + 0.08 * Math.abs(cs);
    const k = 0.7 + 0.3 * Math.abs(cs);
    return headForm(e, hk) + (e.F ? head(300, 96, 120, hk, e.F) : '') + g(sx(k, 300), hatSvg(style, e, cs < 0));
  }

  // ── fonts for labels and prints ──────────────────────────────────────
  AL.FONTS = [
    { id: 'fraunces', name: 'Fraunces', family: 'Fraunces', weight: 700, fallback: 'Georgia, serif' },
    { id: 'figtree', name: 'Figtree', family: 'Figtree', weight: 700, fallback: 'system-ui, sans-serif' },
    { id: 'bebas', name: 'Bebas Neue', family: 'Bebas Neue', weight: 400, fallback: 'Impact, sans-serif', wide: 0.42 },
    { id: 'playfair', name: 'Playfair', family: 'Playfair Display', weight: 700, fallback: 'Georgia, serif' },
    { id: 'cinzel', name: 'Cinzel', family: 'Cinzel', weight: 700, fallback: 'Georgia, serif', wide: 0.68 },
    { id: 'righteous', name: 'Righteous', family: 'Righteous', weight: 400, fallback: 'system-ui, sans-serif' },
    { id: 'marker', name: 'Marker', family: 'Permanent Marker', weight: 400, fallback: 'cursive' },
    { id: 'pacifico', name: 'Pacifico', family: 'Pacifico', weight: 400, fallback: 'cursive' },
    { id: 'mono', name: 'Space Mono', family: 'Space Mono', weight: 700, fallback: 'monospace', wide: 0.62 },
  ];
  AL.font = (id) => AL.FONTS.find((f) => f.id === id) || AL.FONTS[0];

  /* Text is collected as objects so the same label can be drawn in SVG
     (live preview) or onto a canvas (PNG export, where web fonts work). */
  function makeText(out, getM) {
    return (o) => {
      if (out) { out.push({ ...o, m: getM() }); return ''; }
      const f = AL.font(o.font);
      return `<text x="${o.x}" y="${o.y}" text-anchor="middle" font-family="'${f.family}', ${f.fallback}" font-weight="${f.weight}"` +
        (o.italic ? ' font-style="italic"' : '') +
        ` font-size="${o.size.toFixed(1)}" fill="${o.fill}"` +
        (o.opacity < 1 ? ` fill-opacity="${o.opacity}"` : '') +
        (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.strokeWidth}" stroke-linejoin="round" paint-order="stroke"` : '') +
        (o.rot ? ` transform="rotate(${o.rot[0]} ${o.rot[1]} ${o.rot[2]})"` : '') +
        `>${esc(o.text)}</text>`;
    };
  }

  const width = (s, size, f) => s.length * size * (f.wide || 0.56);

  function patch(x, y, L, t, T) {
    const f = AL.font(L.font);
    const fs = Math.max(17, Math.min(26, 360 / Math.max(6, L.title.length))) * (f.wide ? 1.15 : 1);
    const w = Math.max(150, Math.min(340, Math.max(width(L.title, fs, f), L.sub.length * 8.6) + 44));
    const h = L.sub ? 78 : 54;
    const x0 = x - w / 2, y0 = y - h / 2;
    return `<g>` +
      `<rect x="${x0 + 2}" y="${y0 + 4}" width="${w}" height="${h}" rx="8" fill="#000" fill-opacity=".25"/>` +
      `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="${t.paper}" stroke="${t.ink}" stroke-width="2"/>` +
      `<rect x="${x0 + 5}" y="${y0 + 5}" width="${w - 10}" height="${h - 10}" rx="5" fill="none" stroke="${t.ink}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="4 3"/>` +
      T({ x, y: y0 + (L.sub ? 36 : 36), text: L.title, font: L.font, size: fs, fill: t.ink, opacity: 1 }) +
      (L.sub ? T({ x, y: y0 + 61, text: L.sub, font: 'fraunces', italic: true, size: 16, fill: t.ink, opacity: 0.8 }) : '') +
      `</g>`;
  }

  function hangTag(ax, ay, L, t, T) {
    const w = 150, h = L.sub ? 150 : 124;
    const tx = ax + 44, ty = ay + 46, cx = tx + w / 2;
    const lines = [];
    let cur = '';
    for (const word of L.title.split(/\s+/)) {
      if ((cur + ' ' + word).trim().length > 12 && cur) { lines.push(cur); cur = word; } else cur = (cur + ' ' + word).trim();
    }
    if (cur) lines.push(cur);
    const rot = [-7, cx, ty];
    const sub = L.sub.length > 18 ? L.sub.slice(0, 17) + '…' : L.sub;
    return `<g>` +
      `<path d="M${ax} ${ay}Q${ax + 30} ${ay + 6} ${cx} ${ty + 16}" fill="none" stroke="${t.ink}" stroke-width="1.6"/>` +
      `<g transform="rotate(-7 ${cx} ${ty})">` +
      `<path d="M${tx + 18} ${ty}H${tx + w - 18}L${tx + w} ${ty + 18}V${ty + h}H${tx}V${ty + 18}Z" transform="translate(3 5)" fill="#000" fill-opacity=".22"/>` +
      `<path d="M${tx + 18} ${ty}H${tx + w - 18}L${tx + w} ${ty + 18}V${ty + h}H${tx}V${ty + 18}Z" fill="${t.paper}" stroke="${t.ink}" stroke-width="1.6"/>` +
      `<circle cx="${cx}" cy="${ty + 16}" r="5" fill="none" stroke="${t.ink}" stroke-width="1.6"/></g>` +
      lines.slice(0, 3).map((ln, i) => T({ x: cx, y: ty + 52 + i * 24, text: ln, font: L.font, size: 21, fill: t.ink, opacity: 1, rot })).join('') +
      (sub ? T({ x: cx, y: ty + h - 18, text: sub, font: 'fraunces', italic: true, size: 14, fill: t.ink, opacity: 0.8, rot }) : '') +
      `</g>`;
  }

  // printed straight onto the fabric: no patch, no stitching
  function print(x, y, L, pal, T) {
    const f = AL.font(L.font);
    const ground = L.ground || pal[0];
    let fill = L.color;
    if (!fill || fill === 'auto') {
      fill = pal.slice().sort((a, b) => AL.contrast(b, ground) - AL.contrast(a, ground))[0];
    }
    const outline = AL.contrast(fill, '#000000') > AL.contrast(fill, '#ffffff') ? '#111111' : '#ffffff';
    const maxW = 300;
    let fs = Math.min(64, maxW / Math.max(1, L.title.length * (f.wide || 0.56))) * (L.size / 100);
    fs = Math.max(14, fs);
    const subFs = Math.max(13, fs * 0.42);
    const yy = L.sub ? y - subFs * 0.4 : y + fs * 0.32;
    const st = L.outline ? { stroke: outline, strokeWidth: Math.max(2, fs * 0.09) } : {};
    return T({ x, y: yy, text: L.title, font: L.font, size: fs, fill, opacity: 0.96, ...st }) +
      (L.sub ? T({ x, y: yy + subFs * 1.35, text: L.sub, font: L.font, size: subFs, fill, opacity: 0.92, ...(L.outline ? { stroke: outline, strokeWidth: Math.max(1.5, subFs * 0.1) } : {}) }) : '');
  }



  // ── label placement (with scale) ──────────────────────────────────────
  function labelAt(e, pos, s, M, ground) {
    const L = e.L;
    if (!L || !L.show || !L.title || e.noLabel) return '';
    const [x, y] = pos;
    e.setM(mul(M, at(x, y, s)));
    const LL = ground ? { ...L, ground } : L;
    const st = L.style;
    const inner = st === 'tag' ? hangTag(x, y, LL, e.t, e.Tx) : st === 'print' ? print(x, y, LL, e.pal, e.Tx) : patch(x, y, LL, e.t, e.Tx);
    return s === 1 ? inner : g(at(x, y, s), inner);
  }
  const labelPos = (st, pp) => (st === 'tag' ? pp.tag : st === 'print' ? pp.print : pp.patch);

  // ── anything box-shaped turns with a real side panel ─────────────────
  function turnBox(ang, c) {
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r), sign = cs >= 0 ? 1 : -1;
    const cx = c.cx || 300;
    const Mn = sx(cs, cx, sign * c.d * sn), Mf = sx(cs, cx, -sign * c.d * sn);
    let s = c.far ? g(Mf, c.far(cs < 0)) : '';
    if (Math.abs(sn) > 0.02) {
      const sc = cx + (sn < 0 ? c.w : -c.w) * cs, h = c.d * Math.abs(sn);
      const rx = Math.min(h, c.round || 0);
      s += `<rect x="${f2(sc - h)}" y="${c.y1}" width="${f2(2 * h)}" height="${c.y2 - c.y1}" rx="${f2(rx)}" fill="${c.sideFill}"/>` +
        `<rect x="${f2(sc - h)}" y="${c.y1}" width="${f2(2 * h)}" height="${c.y2 - c.y1}" rx="${f2(rx)}" fill="#000" fill-opacity=".32" stroke="rgba(0,0,0,.4)" stroke-width="2"/>`;
    }
    s += g(Mn, c.face(cs >= 0, Mn, cs));
    return s;
  }

  // ── tote ──────────────────────────────────────────────────────────────
  function sceneTote(ang, e) {
    const v = e.v;
    const t = v === 'trim' || v === 'basket' ? { ...e.t, handle: e.t.leather, handleDark: e.t.leather } : e.t;
    const B = 'M120 262H480L498 650Q500 668 482 668H118Q100 668 102 650Z';
    const handle = (col, w) => `<path d="M196 272C196 92 404 92 404 272" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    const leathery = v === 'trim' || v === 'basket';
    const main = v === 'full' || leathery ? TEX : e.base;
    const bands = v === 'band' ? [[400, 520, TEX]] : v === 'twotone' ? [[460, 700, TEX]] : v === 'trim' ? [[262, 306, t.leather], [626, 700, t.leather]] : v === 'basket' ? [[262, 300, t.leather]] : [];
    const BB = v === 'basket' ? 'M126 300Q118 262 160 262H440Q482 262 474 300L452 640Q450 668 420 668H180Q150 668 148 640Z' : B;
    return turnBox(ang, {
      w: 180, d: v === 'basket' ? 80 : 42, round: v === 'basket' ? 60 : 0, y1: 262, y2: 666, sideFill: main,
      far: () => handle(t.handleDark, 20),
      face: (front, M, cs) => {
        const pocket = v === 'pocket' && front
          ? `<path d="M170 420H430V610Q430 626 414 626H186Q170 626 170 610Z" fill="${TEX}"/><path d="M170 420H430V610Q430 626 414 626H186Q170 626 170 610Z" fill="none" ${OUT}/>` + stitch('M176 430H424')
          : '';
        const weave = v === 'basket' ? [340, 400, 460, 520, 580, 630].map((y) => `<path d="M140 ${y}Q300 ${y + 14} 462 ${y}" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="3" stroke-dasharray="14 8" clip-path="url(#tb)"/>`).join('') : '';
        return block('tb', BB, main, bands, pocket + weave) +
          `<path d="M120 262H480L481.6 296H118.4Z" fill="#000" fill-opacity=".14"/>` + stitch('M121 288H479') +
          fold('M180 300L170 655', 0.08, 4) + fold('M420 300L432 655', 0.08, 4) + shine('M300 310L300 650') +
          handle(t.handle, 22) + `<path d="M196 272C196 92 404 92 404 272" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2" stroke-dasharray="6 5"/>` +
          `<rect x="182" y="262" width="28" height="44" rx="3" fill="${t.handle}" stroke="rgba(0,0,0,.25)"/><rect x="390" y="262" width="28" height="44" rx="3" fill="${t.handle}" stroke="rgba(0,0,0,.25)"/>` +
          `<path d="M186 300L206 268M206 300L186 268M394 300L414 268M414 300L394 268" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/>` +
          (front && cs > 0.25 ? labelAt(e, labelPos(e.L && e.L.style, { tag: [404, 300], print: [300, 360], patch: [300, 360] }), 1, M, v === 'full' ? null : e.base) : '');
      },
    });
  }

  // ── cross bag face (local coords centred on 0,0) ─────────────────────
  const BAG_BODY = 'M-72 -42Q-72 -52 -62 -52H62Q72 -52 72 -42V46Q72 56 62 56H-62Q-72 56 -72 46Z';
  const BAG_FLAP = 'M-72 -42Q-72 -52 -62 -52H62Q72 -52 72 -42V10Q0 36 -72 10Z';
  const CROSS = {
    saddle: { body: 'M-72 -52H72V-6Q72 56 0 56Q-72 56 -72 -6Z', flap: 'M-70 -52H70V-8Q60 30 0 30Q-60 30 -70 -8Z', W: 72 },
    belt: { body: 'M-84 -26Q-84 -40 -64 -40H64Q84 -40 84 -26V26Q84 40 64 40H-64Q-84 40 -84 26Z', flap: null, W: 84, top: -40 },
    barrel: { body: 'M-80 -36Q-86 -36 -86 0Q-86 36 -80 36H80Q86 36 86 0Q86 -36 80 -36Z', flap: null, W: 80, top: -36 },
    phone: { body: 'M-38 -56H38V56H-38Z', flap: 'M-38 -56H38V-14Q0 0 -38 -14Z', W: 38, top: -56 },
  };
  function crossFace(front, e, M, cs) {
    const v = e.v, leather = e.t.leather;
    const SH = CROSS[v] || { body: BAG_BODY, flap: BAG_FLAP, W: 72 };
    const W = SH.W, top = SH.top || -52;
    const bodyF = v === 'full' || v === 'belt' || v === 'phone' || v === 'barrel' ? TEX : leather;
    const flapF = v === 'stripe' ? e.base : v === 'phone' ? leather : 'url(#bagcl)';
    let s = `<defs><clipPath id="flapclip"><path d="${SH.flap || SH.body}"/></clipPath></defs>` + surf(SH.body, bodyF === TEX ? 'url(#bagcl)' : bodyF);
    if (front && v === 'barrel') s += `<ellipse cx="-80" cy="0" rx="10" ry="36" fill="${leather}"/><ellipse cx="80" cy="0" rx="10" ry="36" fill="${leather}"/>`;
    if (front && !SH.flap) {
      s += `<path d="M${-W + 10} -22H${W - 10}" stroke="${GOLD}" stroke-width="3"/><rect x="${W - 26}" y="-28" width="10" height="16" rx="2" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>` + stitch(`M${-W + 6} -34H${W - 6}`, 'rgba(255,255,255,.4)');
    } else if (front) {
      s += surf(SH.flap, flapF) +
        (v === 'stripe' ? `<rect x="-80" y="-28" width="160" height="22" fill="url(#bagcl)" clip-path="url(#flapclip)"/><path d="M-80 -28H80M-80 -6H80" stroke="rgba(0,0,0,.35)" stroke-width="1.5" clip-path="url(#flapclip)"/>` : '') +
        (CROSS[v] ? `<rect x="-8" y="${v === 'phone' ? -16 : 18}" width="16" height="14" rx="3" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>` :
        `<path d="M-66 -46H66V6Q0 30 -66 6Z" fill="none" stroke="${e.t.light}" stroke-opacity=".6" stroke-width="1.3" stroke-dasharray="5 4"/>` +
        `<rect x="-9" y="14" width="18" height="16" rx="3" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/><rect x="-4" y="18" width="8" height="8" rx="1.5" fill="#000" fill-opacity=".25"/>`);
      if (cs > 0.3 && e.L && e.L.show && !e.noLabel && !CROSS[v]) {
        const st = e.L.style;
        const lab = labelAt(e, st === 'tag' ? [-64, -52] : [0, -18], st === 'tag' ? 0.6 : st === 'print' ? 0.36 : 0.4, M, v === 'stripe' ? e.base : null);
        s += st === 'tag' ? lab : `<g clip-path="url(#flapclip)">${lab}</g>`;
      }
    } else s += `<path d="M-64 -30H64" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/>`;
    return s + `<circle cx="${-W + 8}" cy="${top}" r="6" fill="none" stroke="${GOLD}" stroke-width="3"/><circle cx="${W - 8}" cy="${top}" r="6" fill="none" stroke="${GOLD}" stroke-width="3"/>`;
  }

  // ── handbags: faces drawn in canvas coords around x = 300 ────────────
  const BAGS = {
    tophandle: (e) => ({
      w: 140, d: 40, y1: 380, y2: 612, hang: 300, round: 8,
      far: () => `<path d="M244 384C244 290 356 290 356 384" fill="none" stroke="${e.base}" stroke-width="13" stroke-linecap="round"/>`,
      face: (front) => {
        const B = 'M178 380H422L444 598Q445 614 428 614H172Q155 614 156 598Z';
        return surf(B) + fold('M210 470L204 600', 0.1, 4) + fold('M390 470L396 600', 0.1, 4) +
          (front ? surf('M176 380H424L430 456Q300 486 170 456Z', e.base) + stitch('M182 390H418') +
            `<rect x="286" y="452" width="28" height="22" rx="4" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/><circle cx="300" cy="463" r="4" fill="#000" fill-opacity=".3"/>` : '') +
          `<path d="M240 384C240 284 360 284 360 384" fill="none" stroke="${e.base}" stroke-width="14" stroke-linecap="round"/>` +
          `<rect x="228" y="372" width="24" height="18" rx="3" fill="${GOLD}"/><rect x="348" y="372" width="24" height="18" rx="3" fill="${GOLD}"/>`;
      },
    }),
    clutch: (e) => ({
      w: 160, d: 14, y1: 440, y2: 602, hang: 440, round: 6,
      face: (front) => {
        const B = 'M140 448Q140 440 148 440H452Q460 440 460 448V594Q460 602 452 602H148Q140 602 140 594Z';
        return surf(B) + (front
          ? surf('M140 448Q140 440 148 440H452Q460 440 460 448L304 548Q300 551 296 548Z', e.base) + stitch('M152 450L300 540L448 450') +
            `<circle cx="300" cy="548" r="9" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/><circle cx="300" cy="548" r="3.5" fill="#000" fill-opacity=".25"/>`
          : fold('M150 470H450', 0.12, 2));
      },
    }),
    shoulder: (e) => ({
      w: 135, d: 26, y1: 410, y2: 580, hang: 210, round: 12,
      far: () => `<path d="M182 414C182 180 418 180 418 414" fill="none" stroke="${GOLD}" stroke-width="5" stroke-dasharray="7 4" opacity=".7"/>`,
      face: (front) => {
        const B = 'M165 430Q165 410 185 410H415Q435 410 435 430V560Q435 580 415 580H185Q165 580 165 560Z';
        const chain = `<path d="M180 414C180 172 420 172 420 414" fill="none" stroke="${GOLD}" stroke-width="7" stroke-dasharray="8 4" stroke-linecap="round"/><path d="M180 414C180 172 420 172 420 414" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2" stroke-dasharray="8 4"/>`;
        return surf(B) + (front ? `<rect x="165" y="468" width="270" height="34" fill="${e.base}"/><path d="M165 468H435M165 502H435" stroke="rgba(0,0,0,.35)" stroke-width="2"/>` +
          `<rect x="284" y="462" width="32" height="46" rx="5" fill="none" stroke="${GOLD}" stroke-width="5"/>` : '') + chain;
      },
    }),
    bucket: (e) => ({
      w: 112, d: 60, y1: 370, y2: 610, hang: 250, round: 40,
      far: () => `<path d="M206 384C206 236 394 236 394 384" fill="none" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/>`,
      face: (front) => {
        const B = 'M196 372H404L424 598Q300 626 176 598Z';
        return surf(B) + fold('M240 400L226 606', 0.1, 4) + fold('M360 400L374 606', 0.1, 4) +
          `<path d="M194 372H406V404H194Z" fill="${e.base}"/><path d="M194 404H406" stroke="rgba(0,0,0,.35)" stroke-width="2"/>` +
          [210, 250, 290, 330, 370, 390].map((x) => `<circle cx="${x}" cy="388" r="4" fill="${GOLD}"/>`).join('') +
          (front ? `<path d="M290 390Q280 430 268 460M310 390Q320 432 334 456" fill="none" stroke="${GOLD}" stroke-width="3"/><path d="M262 456L256 492L276 492Z" fill="${e.base}"/><path d="M328 452L324 488L344 486Z" fill="${e.base}"/>` : '') +
          `<path d="M206 384C206 230 394 230 394 384" fill="none" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/>`;
      },
    }),
    briefcase: (e) => ({
      w: 165, d: 30, y1: 330, y2: 600, hang: 270, round: 10,
      face: (front) => {
        const B = 'M135 344Q135 330 150 330H450Q465 330 465 344V586Q465 600 450 600H150Q135 600 135 586Z';
        return surf(B, e.base) + (front
          ? surf('M155 380H445V580H155Z') + `<path d="M135 372H465" stroke="rgba(0,0,0,.4)" stroke-width="2"/>` + stitch('M160 386H440')
          : '') +
          `<path d="M256 332V300Q256 284 272 284H328Q344 284 344 300V332" fill="none" stroke="${e.base}" stroke-width="14"/>` +
          `<rect x="196" y="356" width="34" height="26" rx="4" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/><rect x="370" y="356" width="34" height="26" rx="4" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>`;
      },
    }),
    messenger: (e) => ({
      w: 155, d: 34, y1: 380, y2: 604, hang: 200, round: 10,
      far: () => `<path d="M160 392C150 150 450 150 440 392" fill="none" stroke="${e.base}" stroke-width="16" opacity=".85"/>`,
      face: (front) => {
        const B = 'M145 394Q145 380 160 380H440Q455 380 455 394V590Q455 604 440 604H160Q145 604 145 590Z';
        return surf(B, e.base) + (front
          ? surf('M141 380H459V548Q459 560 447 560H153Q141 560 141 548Z') + stitch('M150 390H450V548H150') +
            [228, 372].map((x) => `<rect x="${x - 11}" y="470" width="22" height="120" fill="${e.base}" stroke="rgba(0,0,0,.35)"/><rect x="${x - 15}" y="530" width="30" height="22" rx="3" fill="none" stroke="${GOLD}" stroke-width="4"/>`).join('')
          : '') +
          `<path d="M160 392C150 150 450 150 440 392" fill="none" stroke="${e.base}" stroke-width="16"/>` + stitch('M160 392C150 150 450 150 440 392');
      },
    }),
    duffel: (e) => ({
      w: 170, d: 70, y1: 400, y2: 604, hang: 300, round: 70,
      far: () => `<path d="M222 408C222 300 378 300 378 408" fill="none" stroke="${e.base}" stroke-width="14" stroke-linecap="round"/>`,
      face: () => {
        const B = 'M130 456Q130 400 186 400H414Q470 400 470 456V560Q470 604 426 604H174Q130 604 130 560Z';
        return surf(B) + `<path d="M130 560Q130 604 174 604H426Q470 604 470 560V548H130Z" fill="${e.base}"/>` +
          `<path d="M150 412Q300 396 450 412" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="3 2"/>` +
          [210, 390].map((x) => `<rect x="${x - 10}" y="404" width="20" height="150" fill="${e.base}" stroke="rgba(0,0,0,.3)"/>`).join('') +
          `<path d="M218 408C218 296 382 296 382 408" fill="none" stroke="${e.base}" stroke-width="14" stroke-linecap="round"/>` + fold('M140 548H460', 0.3, 2);
      },
    }),
  };

  Object.assign(BAGS, {
    baguette: (e) => ({
      w: 150, d: 34, y1: 440, y2: 560, hang: 300, round: 10,
      far: () => `<path d="M200 448C200 384 400 384 400 448" fill="none" stroke="${e.base}" stroke-width="11"/>`,
      face: (front) => surf('M150 448H450V560H150Z') + surf('M148 440H452V496Q300 508 148 496Z', e.base) + (front ? `<rect x="282" y="476" width="36" height="18" rx="3" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>` : '') +
        `<path d="M200 448C200 384 400 384 400 448" fill="none" stroke="${e.base}" stroke-width="11" stroke-linecap="round"/>`,
    }),
    kiondo: (e) => ({
      w: 140, d: 70, y1: 380, y2: 620, hang: 330, round: 60,
      far: () => `<path d="M220 384C230 180 370 180 380 384" fill="none" stroke="${e.base}" stroke-width="12"/>`,
      face: () => surf('M164 390Q300 376 436 390L452 590Q300 636 148 590Z') + [430, 470, 510, 550].map((y) => `<path d="M156 ${y}Q300 ${y + 18} 446 ${y}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-dasharray="10 6"/>`).join('') +
        `<path d="M164 390Q300 376 436 390" fill="none" stroke="${e.base}" stroke-width="12"/><path d="M200 386C210 170 390 170 400 386" fill="none" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/>`,
    }),
    camera: (e) => ({
      w: 120, d: 60, y1: 420, y2: 600, hang: 280, round: 8,
      far: () => `<path d="M186 430C190 220 410 220 414 430" fill="none" stroke="${e.base}" stroke-width="12"/>`,
      face: (front) => surf('M180 430H420V600H180Z') + surf('M176 420H424V472H176Z', e.base) + (front ? surf('M206 494H394V586H206Z', e.base) + `<rect x="288" y="500" width="24" height="16" rx="3" fill="${GOLD}"/>` : '') +
        `<path d="M186 430C190 220 410 220 414 430" fill="none" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/>`,
    }),
    hobo: (e) => ({
      w: 150, d: 40, y1: 412, y2: 600, hang: 220, round: 30,
      face: (front) => surf('M150 420Q300 470 450 420Q474 560 384 600H216Q126 560 150 420Z') + fold('M210 470Q220 540 236 596', 0.1, 4) + fold('M390 470Q380 540 364 596', 0.1, 4) +
        `<path d="M156 426C160 236 440 236 444 426" fill="none" stroke="${e.base}" stroke-width="18" stroke-linecap="round"/>` + stitch('M156 426C160 236 440 236 444 426', 'rgba(255,255,255,.3)') +
        (front ? `<rect x="288" y="452" width="24" height="18" rx="4" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>` : ''),
    }),
    boxbag: (e) => ({
      w: 110, d: 60, y1: 420, y2: 610, hang: 330, round: 4,
      far: () => `<path d="M250 424C250 356 350 356 350 424" fill="none" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/>`,
      face: (front) => surf('M190 444H410V610H190Z') + surf('M186 420H414V464H186Z', e.base) + stitch('M192 456H408') +
        (front ? `<rect x="286" y="456" width="28" height="26" rx="4" fill="${GOLD}" stroke="rgba(0,0,0,.35)"/>` : '') +
        `<path d="M250 424C250 356 350 356 350 424" fill="none" stroke="${e.base}" stroke-width="12" stroke-linecap="round"/>`,
    }),
    round: (e) => ({
      w: 120, d: 26, y1: 380, y2: 620, hang: 300, round: 26,
      far: () => `<path d="M240 392C240 320 360 320 360 392" fill="none" stroke="${GOLD}" stroke-width="7" stroke-dasharray="8 4"/>`,
      face: () => surf('M180 500A120 120 0 1 0 420 500A120 120 0 1 0 180 500Z') + `<circle cx="300" cy="500" r="114" fill="none" stroke="${e.base}" stroke-width="13"/>` + stitch('M196 500A104 104 0 1 0 404 500A104 104 0 1 0 196 500') +
        `<path d="M240 392C240 320 360 320 360 392" fill="none" stroke="${GOLD}" stroke-width="7" stroke-dasharray="8 4" stroke-linecap="round"/>`,
    }),
    backpack: (e) => ({
      w: 150, d: 70, y1: 300, y2: 620, hang: 250, round: 30,
      far: () => [240, 360].map((x) => `<path d="M${x} 310Q${x + (x - 300) * 0.6} 460 ${x + (x - 300) * 0.4} 600" fill="none" stroke="${e.base}" stroke-width="20" stroke-linecap="round"/>`).join(''),
      face: (front) => surf('M150 330Q150 300 180 300H420Q450 300 450 330V600Q450 620 430 620H170Q150 620 150 600Z', e.base) +
        (front ? surf('M190 466H410V586Q410 600 396 600H204Q190 600 190 586Z') + stitch('M196 474H404') + surf('M150 330Q150 300 180 300H420Q450 300 450 330V404Q300 436 150 404Z') +
          [240, 360].map((x) => `<rect x="${x - 12}" y="380" width="24" height="80" fill="${e.base}" stroke="rgba(0,0,0,.3)"/><rect x="${x - 15}" y="436" width="30" height="20" rx="3" fill="none" stroke="${GOLD}" stroke-width="4"/>`).join('') : '') +
        `<path d="M270 302C270 270 330 270 330 302" fill="none" stroke="${e.base}" stroke-width="10"/>`,
    }),
    sling: (e) => ({
      w: 150, d: 40, y1: 404, y2: 560, hang: 240, round: 40,
      far: () => `<path d="M176 504C120 280 430 200 446 430" fill="none" stroke="${e.base}" stroke-width="14" opacity=".85"/>`,
      face: (front) => surf('M160 520Q140 470 200 450L400 410Q460 400 450 460Q446 500 400 512L210 552Q170 560 160 520Z') +
        (front ? `<path d="M184 494L430 440" stroke="${GOLD}" stroke-width="3.5"/><rect x="404" y="436" width="12" height="20" rx="2" fill="${GOLD}" transform="rotate(-12 410 446)"/>` : '') +
        `<path d="M170 500C120 290 430 210 446 430" fill="none" stroke="${e.base}" stroke-width="14"/>`,
    }),
    pouch: (e) => ({
      w: 170, d: 10, y1: 430, y2: 600, hang: 430, round: 4,
      face: () => surf('M130 444H470V600H130Z') + surf('M128 430H472V456H128Z', e.base) + `<path d="M140 443H460" stroke="${GOLD}" stroke-width="2.5"/>` +
        `<rect x="432" y="438" width="12" height="20" rx="2" fill="${GOLD}"/><path d="M470 450Q540 470 500 540" fill="none" stroke="${e.base}" stroke-width="9" stroke-linecap="round"/>`,
    }),
  });

  // ── shoes: side profile, toe pointing to +x, ground at y = 14 ────────
  const SHOES = {
    sneakers: (e, platform) => {
      const soleD = platform ? 'M-144 -26Q-152 -8 -142 14H142Q156 14 154 -6Q152 -24 136 -28L-128 -30Q-140 -30 -144 -26Z' : 'M-142 -10Q-150 2 -140 14H142Q154 14 152 0Q150 -12 136 -14L-128 -16Q-138 -16 -142 -10Z';
      const lift = platform ? -14 : 0;
      const up = (d) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => `${x} ${+y + lift}`);
      return `<path d="${soleD}" fill="${SOLE_LIGHT}" ${OUT}/><path d="${up('M-140 -2H148')}" stroke="rgba(0,0,0,.2)" stroke-width="2"/>` +
        surf(up('M-138 -14Q-146 -60 -126 -86Q-104 -100 -74 -96Q-50 -92 -30 -78Q10 -60 70 -50Q122 -42 140 -24Q146 -16 136 -14Z'), e.base) +
        surf(up('M60 -52Q120 -44 140 -24Q146 -16 136 -14L80 -14Q60 -30 60 -52Z')) +
        surf(up('M-138 -14Q-146 -60 -126 -86L-108 -94Q-118 -50 -100 -14Z')) +
        surf(up('M-86 -30Q-10 -70 62 -58Q0 -38 -74 -16Z')) +
        `<path d="${up('M-60 -96Q-44 -116 -22 -100L-30 -80Z')}" fill="${e.base}" ${OUT}/>` +
        [0, 1, 2, 3].map((i) => `<path d="${up(`M${-40 + i * 18} ${-86 + i * 7}L${-28 + i * 18} ${-80 + i * 7}`)}" stroke="${SOLE_LIGHT}" stroke-width="4" stroke-linecap="round"/>`).join('');
    },
    heels: (e) =>
      `<path d="M-126 -66L-104 -58L-110 14L-119 14Z" fill="${SOLE_DARK}" ${OUT}/>` +
      `<path d="M-122 -70Q-60 -36 20 0L138 4Q144 8 136 12L20 10Q-60 -26 -122 -62Z" fill="${SOLE_DARK}"/>` +
      surf('M-128 -115Q-60 -62 10 -40Q90 -36 136 -14Q146 -4 138 4L20 0Q-60 -36 -122 -70Q-134 -90 -128 -115Z') +
      `<path d="M-128 -115Q-60 -62 10 -40" fill="none" stroke="${e.base}" stroke-width="5"/>`,
    sandals: (e) =>
      `<path d="M-136 4H136L138 14H-134Z" fill="${SOLE_DARK}"/><path d="M-130 4H-98L-102 14H-128Z" fill="${SOLE_DARK}"/>` +
      `<path d="M-136 -8Q-146 0 -134 4H134Q148 2 144 -8Q140 -14 128 -14H-120Q-134 -14 -136 -8Z" fill="${e.base}" ${OUT}/>` +
      ['M60 -10Q84 -44 124 -12', 'M-14 -10Q8 -50 50 -12', 'M-120 -12Q-126 -40 -116 -56', 'M-116 -52Q-90 -66 -66 -40'].map((d) =>
        `<path d="${d}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${TEX}" stroke-width="12" stroke-linecap="round"/>`).join('') +
      `<rect x="-76" y="-50" width="12" height="12" rx="2" fill="none" stroke="${GOLD}" stroke-width="3"/>`,
    flats: (e) =>
      `<path d="M-136 -6H138Q146 -4 140 6H-134Q-142 2 -136 -6Z" fill="${e.base}" ${OUT}/>` +
      surf('M-134 -50Q-142 -24 -134 -6L136 -6Q148 -8 144 -20Q130 -40 60 -44Q0 -44 -40 -40Q-60 -46 -80 -56Q-110 -62 -134 -50Z') +
      `<path d="M-128 -50Q-80 -52 -40 -40" fill="none" stroke="${e.base}" stroke-width="4"/>` +
      `<path d="M20 -44Q4 -60 0 -44Q4 -30 20 -44Q36 -60 40 -44Q36 -30 20 -44Z" fill="${e.base}" ${OUT}/>`,
    loafers: (e) =>
      `<path d="M-142 0H-96V14H-140Z" fill="${SOLE_DARK}"/><path d="M-140 -14H140Q150 -12 148 0Q146 12 134 12H-130Q-144 12 -142 0Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-138 -14Q-146 -50 -128 -66Q-90 -74 -40 -62Q20 -56 80 -48Q130 -40 142 -22Q146 -14 136 -14Z', e.base) +
      surf('M-26 -60Q40 -60 90 -48Q122 -40 132 -24Q60 -26 -16 -34Z') +
      `<path d="M-36 -60L-24 -34" stroke="${e.base}" stroke-width="12"/><path d="M-36 -60L-24 -34" stroke="${GOLD}" stroke-width="3"/>` + stitch('M-130 -20H130', 'rgba(255,255,255,.35)'),
    boots: (e) =>
      `<path d="M-144 2H-94V16H-142Z" fill="${SOLE_DARK}"/><path d="M-140 -12H140Q152 -10 150 2Q148 16 134 16H-130Q-146 16 -144 2Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-130 -12Q-140 -60 -132 -170L-70 -170Q-60 -100 -30 -72Q40 -56 100 -46Q138 -38 142 -20Q144 -12 136 -12Z', e.base) +
      surf('M-112 -170H-80L-90 -78Q-100 -70 -108 -78Z') +
      `<path d="M-132 -170Q-140 -196 -120 -192L-116 -170Z" fill="${e.base}" ${OUT}/>` + stitch('M-126 -20H130', 'rgba(255,255,255,.3)'),
    oxfords: (e) =>
      `<path d="M-142 0H-96V14H-140Z" fill="${SOLE_DARK}"/><path d="M-140 -14H140Q150 -12 148 0Q146 12 134 12H-130Q-144 12 -142 0Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-138 -14Q-146 -54 -126 -72Q-96 -82 -60 -74Q-10 -62 60 -50Q122 -42 140 -24Q146 -14 136 -14Z', e.base) +
      surf('M68 -50Q124 -42 142 -22Q146 -14 136 -14L74 -14Q58 -32 68 -50Z') +
      surf('M-138 -14Q-146 -54 -126 -72L-104 -74Q-112 -40 -96 -14Z') +
      [0, 1, 2, 3].map((i) => `<circle cx="${-50 + i * 16}" cy="${-70 + i * 4}" r="2.4" fill="${GOLD}"/>`).join('') +
      `<path d="M-50 -70L-2 -58M-34 -66L-18 -62" stroke="${SOLE_LIGHT}" stroke-width="2.5"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${72 + i * 3}" cy="${-46 + i * 6}" r="1.4" fill="#000" fill-opacity=".35"/>`).join(''),
    mules: (e) =>
      `<path d="M-136 -6H138Q146 -4 140 6H-134Q-142 2 -136 -6Z" fill="${e.base}" ${OUT}/><path d="M-134 6H-104L-106 14H-132Z" fill="${SOLE_DARK}"/>` +
      surf('M-30 -6Q-12 -46 60 -50Q130 -42 146 -16Q148 -8 136 -6Z') + `<path d="M-30 -6Q-12 -46 60 -50" fill="none" stroke="${e.base}" stroke-width="4"/>`,
    wedges: (e) =>
      `<path d="M-136 -58Q-60 -42 40 -14L138 -4Q148 4 140 14H-134Q-142 -20 -136 -58Z" fill="#b08453" ${OUT}/>` + [-110, -80, -50, -20].map((x) => `<path d="M${x} ${-40 - (x + 110) * -0.1}V12" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`).join('') +
      surf('M-128 -112Q-60 -62 0 -40Q90 -34 136 -12Q146 -4 138 -4L40 -14Q-60 -42 -136 -58Q-134 -90 -128 -112Z') +
      `<path d="M-128 -112Q-60 -62 0 -40" fill="none" stroke="${e.base}" stroke-width="5"/>`,
    wboots: (e) =>
      `<path d="M-142 -2H-98L-100 14H-138Z" fill="${SOLE_DARK}"/><path d="M-140 -12H140Q152 -10 150 2Q148 12 134 12H-130Q-146 12 -144 0Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-130 -12Q-140 -60 -134 -140L-76 -140Q-62 -96 -30 -70Q40 -56 100 -46Q138 -38 142 -20Q144 -12 136 -12Z', e.base) +
      surf('M-20 -66Q40 -56 100 -46Q138 -38 142 -20Q144 -12 136 -12H-20Z') + `<path d="M-90 -138L-96 -60" stroke="${GOLD}" stroke-width="3"/>`,
    monk: (e) =>
      `<path d="M-142 0H-96V14H-140Z" fill="${SOLE_DARK}"/><path d="M-140 -14H140Q150 -12 148 0Q146 12 134 12H-130Q-144 12 -142 0Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-138 -14Q-146 -54 -126 -72Q-96 -82 -60 -74Q-10 -62 60 -50Q122 -42 140 -24Q146 -14 136 -14Z', e.base) +
      surf('M-10 -62Q60 -50 122 -42Q146 -26 136 -14H-6Z') +
      `<path d="M-60 -74L-40 -20" stroke="${e.base}" stroke-width="16"/>` +
      `<rect x="-58" y="-52" width="16" height="16" rx="2" fill="none" stroke="${GOLD}" stroke-width="3.5" transform="rotate(20 -50 -44)"/>`,
    slides: (e) =>
      `<path d="M-138 -10Q-148 2 -136 14H138Q150 8 146 -4Q140 -12 128 -12H-120Z" fill="${SOLE_DARK}" ${OUT}/><path d="M-136 -4H140" stroke="${e.base}" stroke-width="6"/>` +
      surf('M-30 -10Q-14 -56 70 -54Q114 -44 122 -10Z') + `<path d="M-30 -10Q-14 -56 70 -54Q114 -44 122 -10" fill="none" stroke="${e.base}" stroke-width="6"/>`,
    hightops: (e) =>
      `<path d="M-142 -10Q-150 2 -140 14H142Q154 14 152 0Q150 -12 136 -14L-128 -16Q-138 -16 -142 -10Z" fill="${SOLE_LIGHT}" ${OUT}/>` +
      surf('M-138 -14Q-148 -80 -142 -160L-88 -160Q-70 -104 -30 -80Q10 -62 70 -50Q122 -42 140 -24Q146 -16 136 -14Z', e.base) +
      surf('M60 -52Q120 -44 140 -24Q146 -16 136 -14L80 -14Q60 -30 60 -52Z') + surf('M-142 -160L-88 -160L-84 -130L-144 -130Z') +
      surf('M-86 -30Q-10 -72 62 -58Q0 -38 -74 -16Z') + `<circle cx="-112" cy="-70" r="14" fill="${SOLE_LIGHT}" stroke="rgba(0,0,0,.3)"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-74 + i * 16} ${-118 + i * 11}L${-62 + i * 16} ${-112 + i * 11}" stroke="${SOLE_LIGHT}" stroke-width="4" stroke-linecap="round"/>`).join(''),
  };
  Object.assign(SHOES, {
    slingback: (e) =>
      `<path d="M-126 -66L-104 -58L-110 14H-119Z" fill="${SOLE_DARK}"/><path d="M-122 -70Q-60 -36 20 0L150 2Q154 10 146 12L20 10Q-60 -26 -122 -62Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-20 -44Q20 -40 96 -34Q140 -22 152 -4Q150 2 146 2L20 0Q-6 -10 -24 -22Z') + `<path d="M-108 -104Q-128 -92 -118 -76" fill="none" stroke="${e.base}" stroke-width="7" stroke-linecap="round"/>`,
    espadrilles: (e) =>
      `<path d="M-136 -14H138Q150 -10 148 2Q146 14 134 14H-134Q-146 12 -144 0Z" fill="#c9a56f" ${OUT}/>` + [-110, -70, -30, 10, 50, 90, 124].map((x) => `<path d="M${x} -10L${x + 12} 12" stroke="#8d6a3a" stroke-width="2.5"/>`).join('') +
      surf('M-110 -60Q-80 -56 -40 -44Q0 -50 60 -50Q130 -40 146 -20L136 -14H-134L-138 -24Q-134 -50 -110 -60Z'),
    babouche: (e) =>
      `<path d="M-138 -6H150Q160 -2 152 6H-134Q-142 2 -138 -6Z" fill="${SOLE_DARK}" ${OUT}/>` +
      surf('M-132 -6Q-128 -22 -60 -30Q20 -46 100 -42Q146 -30 160 -6Z') + `<path d="M-132 -6Q-128 -22 -60 -30" fill="none" stroke="${e.base}" stroke-width="5"/>`,
    brogues: (e) =>
      SHOES.oxfords(e) + `<path d="M30 -56Q60 -40 70 -34Q90 -22 96 -14" fill="none" stroke="${e.base}" stroke-width="5"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${40 + i * 8}" cy="${-50 + i * 4.6}" r="1.8" fill="#111"/>`).join(''),
  });
  SHOES.msandals = (e) => SHOES.sandals(e).replace(/stroke-width="12"/g, 'stroke-width="17"').replace(/stroke-width="15"/g, 'stroke-width="20"');
  const shoeSvg = (style, e, gender) => (style === 'sneakers' ? SHOES.sneakers(e, gender === 'women') : (SHOES[style] || SHOES.sneakers)(e));

  // small front-facing shoe for the outfit mannequin (local, toe towards viewer)
  function frontShoe(style, e) {
    const sole = style === 'sneakers' ? SOLE_LIGHT : SOLE_DARK;
    const upperF = ['heels', 'flats', 'mules', 'wedges', 'slingback', 'espadrilles', 'babouche'].includes(style) ? TEX : e.base;
    let s = `<path d="M-19 0Q-22 6 -16 9H16Q22 6 19 0Z" fill="${style === 'wedges' ? '#b08453' : style === 'hightops' ? SOLE_LIGHT : sole}" ${OUT}/>`;
    if (style === 'slides' || style === 'mules') s += `<path d="M-17 -2Q0 -24 17 -2Z" fill="${TEX}" ${OUT}/>`;
    else if (style === 'sandals' || style === 'msandals') s += `<path d="M-15 -2Q0 -16 15 -2" fill="none" stroke="${TEX}" stroke-width="6"/><path d="M-12 -12Q0 -20 12 -12" fill="none" stroke="${TEX}" stroke-width="5"/>`;
    else s += `<path d="M-18 0Q-20 -22 0 -26Q20 -22 18 0Z" fill="${upperF}" ${OUT}/>` +
      (style === 'boots' || style === 'wboots' || style === 'hightops' ? `<path d="M-14 -20V-52H14V-20Z" fill="${e.base}" ${OUT}/><path d="M-14 -46L-6 -30L-14 -24Z" fill="${TEX}"/>` : '') +
      (style === 'monk' ? `<path d="M-14 -14H14V-8H-14Z" fill="${TEX}"/><rect x="6" y="-15" width="6" height="8" fill="none" stroke="${GOLD}" stroke-width="1.6"/>` : '') +
      (style === 'sneakers' || style === 'oxfords' || style === 'hightops' ? `<path d="M-12 -8Q0 -2 12 -8Q10 -20 0 -22Q-10 -20 -12 -8Z" fill="${TEX}"/>` : '') +
      (style === 'loafers' ? `<path d="M-12 -14H12V-8H-12Z" fill="${TEX}"/>` : '') +
      (style === 'heels' ? `<path d="M-3 9L-2 18H2L3 9Z" fill="${SOLE_DARK}"/>` : '');
    return s;
  }

  // ── scenes ────────────────────────────────────────────────────────────
  function sceneWorn(kind, ang, e) {
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), back = cs < 0;
    const k = 0.62 + 0.38 * Math.abs(cs);
    const M = mul(sx(k, 300), [0.8, 0, 0, 0.8, 60, 110]);
    const G = GARB[kind](e, back, 'gb-' + kind);
    const hk = 0.9 + 0.1 * Math.abs(cs);
    const hd = head(G.headY, 40, 50, hk, e.F);
    const neck = `<rect x="${f2(300 - 16 * hk)}" y="${G.headY + 30}" width="${f2(32 * hk)}" height="60" fill="${e.F}"/>`;
    let s = (e.F ? stand(Math.min(G.hem, 660) - 40, e.t) : '') + g(M, G.behind);
    if (!G.opening && e.F) s += neck + hd;
    s += g(M, G.body);
    if (G.opening && e.F) {
      s += `<defs><clipPath id="hc"><path d="${G.opening}" transform="${mstr(M)}"/></clipPath></defs><g clip-path="url(#hc)">${neck}${hd}</g>` + g(M, G.afterHead || '');
    }
    if (G.opening && !e.F) s += g(M, G.afterHead || '');
    const lab = cs > 0.25 ? labelAt(e, labelPos(e.L && e.L.style, G), 1, M, G.ground) : '';
    return s + g(M, G.front + lab);
  }

  function sceneCrossbag(ang, e) {
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r), t = e.t;
    const kt = 0.78 + 0.22 * Math.abs(cs);
    const P = (x, z, y) => ({ X: 300 + x * cs + z * sn, Z: -x * sn + z * cs, Y: y });
    const torso = 'M282 172Q300 178 318 172Q340 180 392 196Q440 210 448 250L440 330Q428 400 420 450Q440 520 430 560L170 560Q160 520 180 450Q172 400 160 330L152 250Q160 210 208 196Q260 180 282 172Z';
    const form = !e.F ? '' : g(sx(kt, 300), `<path d="${torso}" fill="${e.F}"/><path d="${torso}" fill="url(#shade)"/><path d="${torso}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`) +
      `<rect x="284" y="128" width="32" height="56" fill="${e.F}"/>` + head(96, 38, 48, 0.9 + 0.1 * Math.abs(cs), e.F);
    const B = P(58, 80, 452);
    const sign = cs >= 0 ? 1 : -1, hw = 72, dd = 16;
    const Mf = [cs, 0, 0, 1, B.X + sign * dd * sn, B.Y];
    let bag = '';
    if (Math.abs(sn) > 0.02) {
      const c = B.X + (sn < 0 ? hw : -hw) * cs, h = dd * Math.abs(sn);
      bag += `<rect x="${f2(c - h)}" y="${B.Y - 52}" width="${f2(2 * h)}" height="108" rx="3" fill="${t.leather}"/><rect x="${f2(c - h)}" y="${B.Y - 52}" width="${f2(2 * h)}" height="108" rx="3" fill="#000" fill-opacity=".3"/>`;
    }
    bag += g(Mf, crossFace(cs >= 0, e, Mf, cs));
    const ringL = { X: Mf[0] * -64 + Mf[4], Y: B.Y - 52 }, ringR = { X: Mf[0] * 64 + Mf[4], Y: B.Y - 52 };
    const sF = P(-74, 26, 196), sB = P(-74, -26, 196), mB = P(40, -86, 330), sideR = P(100, 10, 420);
    const strap = (pts) => { const d = `M${pts.map((p) => f2(p.X) + ' ' + f2(p.Y)).join('L')}`; return `<path d="${d}" fill="none" stroke="${t.leather}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>` + stitch(d, 'rgba(0,0,0,.25)'); };
    const frontRun = strap([sF, P(-10, 70, 300), cs >= 0 ? ringL : ringR]);
    const backRun = strap([sB, mB, sideR, cs >= 0 ? ringR : ringL]);
    const top = strap([sF, P(-82, 0, 186), sB]);
    const behind = [], infront = [];
    (cs >= 0 ? behind : infront).push(backRun);
    (cs >= 0 ? infront : behind).push(frontRun);
    (B.Z < 0 ? behind : infront).push(bag);
    return (e.F ? stand(540, t) : '') + behind.join('') + form + top + infront.join('');
  }

  function sceneBag(ang, e, kind) {
    const style = AL.variantOf(kind, e.v);
    const cfg = BAGS[style](e);
    const face = cfg.face;
    return turnBox(ang, { ...cfg, sideFill: e.base, face: (front) => face(front) });
  }

  function sceneShoes(ang, e, gender) {
    const style = AL.variantOf(gender === 'women' ? 'womenshoes' : 'menshoes', e.v);
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
    const k = (cs >= 0 ? 1 : -1) * Math.max(Math.abs(cs), 0.3);
    const shoe = shoeSvg(style, e, gender);
    const one = (X, Y, s, dim) => {
      const M = [k * s, 0, 0, s, X, Y];
      return `<ellipse cx="${f2(X)}" cy="${f2(Y + 15 * s)}" rx="${f2(150 * s * Math.abs(k) + 30)}" ry="${f2(10 * s)}" fill="url(#floor)"/>` +
        g(M, shoe);
    };
    // a pair: the far shoe sits up and behind, so the turn shows parallax
    const far = one(300 + 58 * sn - 18 * cs, 470, 1.15, true);
    const near = one(300 - 46 * sn + 14 * cs, 590, 1.32, false);
    return far + near;
  }

  function sceneNecklace(ang, e) {
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
    const k = 0.82 + 0.18 * Math.abs(cs);
    const bust = 'M270 205Q300 212 330 205Q360 230 440 250Q500 268 505 330L505 560Q300 580 95 560L95 330Q100 268 160 250Q240 230 270 205Z';
    const [back, front] = split(necklaceBeads(AL.variantOf('necklace', e.v), cs, sn, e.inks));
    const hk = 0.9 + 0.1 * Math.abs(cs);
    if (!e.F) return paint(back) + paint(front);
    return stand(560, e.t) + paint(back) +
      g(sx(k, 300), `<path d="${bust}" fill="${e.F}"/><path d="${bust}" fill="url(#shade)"/><path d="${bust}" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`) +
      `<rect x="${f2(300 - 22 * hk)}" y="150" width="${f2(44 * hk)}" height="66" fill="${e.F}"/>` +
      head(112, 44, 54, hk, e.F) + paint(front);
  }

  function sceneBracelet(ang, e) {
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
    const [back, front] = split(braceletBeads(AL.variantOf('bracelet', e.v), cs, sn, e.inks));
    const cyl = 'M250 230L236 610A64 14 0 0 0 364 610L350 230Z';
    if (!e.F) return paint(back) + paint(front);
    return `<path d="M170 612V640A130 20 0 0 0 430 640V612Z" fill="${e.t.pole}"/><ellipse cx="300" cy="612" rx="130" ry="20" fill="#4a4540"/>` +
      paint(back) + `<path d="${cyl}" fill="${e.F}"/><path d="${cyl}" fill="url(#cylsh)"/><ellipse cx="300" cy="230" rx="50" ry="11" fill="${e.F}" stroke="rgba(0,0,0,.2)"/>` +
      paint(front);
  }

  function sceneHead(ang, e) {
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
    const hk = 0.92 + 0.08 * Math.abs(cs);
    const [back, front] = split(headBeads(AL.variantOf('headbeads', e.v), cs, sn, e.inks));
    return headForm(e, hk) + paint(back) + (e.F ? head(300, 96, 120, hk, e.F) : '') + paint(front);
  }

  // ── outfit: a full-body mannequin wearing any mix ────────────────────
  AL.OUTFIT_SLOTS = [
    { id: 'top', name: 'Top', opts: [['none', 'None'], ['shirt', 'Shirt & tee'], ['hoodie', 'Hoodie'], ['blouse', 'Blouse & buba'], ['kaftan', 'Kaftan & agbada'], ['blazer', 'Blazer'], ['dress', 'Dress'], ['mensuit', 'Men’s suit'], ['womensuit', 'Women’s suit']] },
    { id: 'bottom', name: 'Bottom', opts: [['none', 'None'], ['menpants', 'Men’s trousers'], ['womenpants', 'Women’s trousers'], ['skirt', 'Skirt']] },
    { id: 'head', name: 'Head', opts: [['none', 'None'], ['headwear', 'Gele, caps & wraps'], ['headbeads', 'Head beads']] },
    { id: 'ears', name: 'Ears', opts: [['none', 'None'], ['earrings', 'Earrings']] },
    { id: 'neck', name: 'Neck', opts: [['none', 'None'], ['necklace', 'Neck beads']] },
    { id: 'hand', name: 'Wrist', opts: [['none', 'None'], ['bracelet', 'Hand beads']] },
    { id: 'bag', name: 'Bag', opts: [['none', 'None'], ['tote', 'Tote'], ['crossbag', 'Cross bag'], ['womenbag', 'Women’s bag'], ['menbag', 'Men’s bag']] },
    { id: 'shoes', name: 'Shoes', opts: [['none', 'None'], ['womenshoes', 'Women’s shoes'], ['menshoes', 'Men’s shoes']] },
  ];
  AL.OUTFIT_DEFAULT = { top: 'blouse', bottom: 'skirt', head: 'headwear', ears: 'earrings', neck: 'necklace', hand: 'bracelet', bag: 'womenbag', shoes: 'womenshoes' };

  // an uploaded photo fitted inside a box; anchor 'top' or 'bottom'
  const pic = (u, cx, top, w, h, anchor = 'top') =>
    `<image href="${u.src}" x="${f2(cx - w / 2)}" y="${f2(top)}" width="${f2(w)}" height="${f2(h)}" preserveAspectRatio="xMidY${anchor === 'top' ? 'Min' : anchor === 'mid' ? 'Mid' : 'Max'} meet"/>`;
  AL.SLOT_OF = { necklace: 'neck', bracelet: 'hand', earrings: 'ears', headbeads: 'head', headwear: 'head', shirt: 'top', blouse: 'top', kaftan: 'top', dress: 'top', blazer: 'top', hoodie: 'top',
    skirt: 'bottom', womenpants: 'bottom', menpants: 'bottom', womenbag: 'bag', menbag: 'bag', tote: 'bag', crossbag: 'bag', womenshoes: 'shoes', menshoes: 'shoes' };

  function sceneOutfit(ang, e) {
    const o = { ...AL.OUTFIT_DEFAULT, ...(e.outfit || {}) };
    const r = (ang * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r), back = cs < 0;
    const k = 0.58 + 0.42 * Math.abs(cs);
    const hk = 0.9 + 0.1 * Math.abs(cs);
    const Mb = sx(k, 300);
    const sub = (kind) => {
      const pd = (e.pieces || {})[kind] || {};
      return { ...e, v: AL.variantOf(kind, e.variants[kind]), noLabel: true, base: pd.detail || e.base, base2: pd.detail || e.base2, bmode: pd.bmode || e.bmode };
    };
    const PL = (kind, svg) => { const pd = (e.pieces || {})[kind] || {}; return pd.fill === 'plain' ? AL.plainify(svg, pd.color || '#f4f1ea') : svg; };
    const has = (slot) => o[slot] && o[slot] !== 'none';
    const torso = 'M289 124Q300 128 311 124L315 136Q352 140 364 152Q372 168 362 200L354 262Q346 300 348 322Q362 352 364 392L358 414H242L236 392Q238 352 252 322Q254 300 246 262L238 200Q228 168 236 152Q248 140 285 136Z';
    const armL = 'M238 148Q224 150 222 166L216 290L218 372H232L236 290L246 172Z';
    const armR = 'M362 148Q376 150 378 166L384 290L382 372H368L364 290L354 172Z';
    const legs = 'M246 408H298L294 520L290 648H266L258 520ZM302 408H354L342 520L334 648H310L306 520Z';
    const body = !e.F ? '' :
      g(Mb, `<path d="${legs}" fill="${e.F}"/><path d="${armL}" fill="${e.F}"/><path d="${armR}" fill="${e.F}"/><path d="${torso}" fill="${e.F}"/>` +
        `<path d="${torso}" fill="url(#shade)"/><path d="${legs}" fill="url(#shade)"/>` +
        `<path d="${torso}M${armL.slice(1)}M${armR.slice(1)}${legs}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>` +
        `<ellipse cx="225" cy="386" rx="8" ry="14" fill="${e.F}"/><ellipse cx="375" cy="386" rx="8" ry="14" fill="${e.F}"/>`) +
      `<rect x="${f2(300 - 12 * hk)}" y="104" width="${f2(24 * hk)}" height="26" fill="${e.F}"/>` + head(76, 28, 36, hk, e.F);
    const HM = [0.295, 0, 0, 0.295, 300 - 0.295 * 300, 76 - 0.295 * 300];
    const U = (slot) => (has(slot) ? AL.userPiece(e.variants[o[slot]]) : null);
    const mine = { top: U('top'), bottom: U('bottom'), shoes: U('shoes'), neck: U('neck'), head: U('head'), ears: U('ears'), hand: U('hand'), bag: U('bag') };
    const NM = [0.46, 0, 0, 0.46, 162, 128 - 0.46 * 206];

    // bottoms (waist y80 → hips y392)
    const suit = has('top') && AL.isSuit(o.top) ? AL.suitParts(o.top, e.variants[o.top]) : null;
    let bottom = '';
    if (suit) bottom = PL(o.top, g(mul(Mb, [0.52, 0, 0, 0.525, 300 - 0.52 * 300, 326 - 0.525 * 80]), bottomsSvg(suit.bv, { ...sub(o.top), v: suit.bv, bmode: suit.bmode }, back, 'ob-suit')));
    else if (mine.bottom) bottom = g(Mb, pic(mine.bottom, 300, 318, 180, 340));
    else if (has('bottom')) bottom = PL(o.bottom, g(mul(Mb, [0.52, 0, 0, 0.525, 300 - 0.52 * 300, 326 - 0.525 * 80]), bottomsSvg(AL.variantOf(o.bottom, e.variants[o.bottom]), sub(o.bottom), back, 'ob-' + o.bottom)));
    // top
    let top = '';
    if (mine.top) top = g(Mb, pic(mine.top, 300, 118, o.top === 'dress' || o.top === 'kaftan' ? 240 : 210, o.top === 'dress' || o.top === 'kaftan' ? 520 : 290));
    else if (has('top') && (GARB[o.top] || suit)) {
      const se = suit ? { ...sub(o.top), v: suit.topV } : sub(o.top);
      const G = (suit ? GARB.blazer : GARB[o.top])(se, back, 'ot-' + o.top);
      // scale each garment so its chest just covers the (slim) mannequin
      const gx = Math.min(0.8, Math.max(0.42, 68 / (G.chest || 150)));
      const sy = o.top === 'dress' ? 0.6 : G.long ? 0.78 : 0.5;
      top = PL(o.top, g(mul(Mb, [gx, 0, 0, sy, 300 - 300 * gx, 124 - sy * G.gNeck]), G.behind + G.body + (G.afterHead || '') + G.front));
    }
    // shoes
    let shoes = '';
    if (mine.shoes) shoes = g(Mb, pic(mine.shoes, 300, 596, 160, 64, 'bottom'));
    else if (has('shoes')) {
      const se = sub(o.shoes), style = AL.variantOf(o.shoes, se.v);
      shoes = PL(o.shoes, [-25, 25].map((x) => g([0.9 * k, 0, 0, 0.9, 300 + x * cs, 650], frontShoe(style, se))).join(''));
    }
    // neck beads
    let nb = [[], []];
    let neckPic = '';
    if (mine.neck) neckPic = g(Mb, pic(mine.neck, 300, 128, 130, 130));
    else if (has('neck')) nb = split(necklaceBeads(AL.variantOf('necklace', e.variants.necklace), cs, sn, e.inks)).map((l) => l.map((x) => ({ ...x, svg: PL('necklace', x.svg) })));
    // head: beads or headwear
    let hb = [[], []], hat = '';
    if (mine.head) hat = g(sx(0.7 + 0.3 * Math.abs(cs), 300), o.head === 'headwear' ? pic(mine.head, 300, 108, 140, 104, 'bottom') : pic(mine.head, 300, 34, 96, 64, 'mid'));
    else if (o.head === 'headbeads') hb = split(headBeads(AL.variantOf('headbeads', e.variants.headbeads), cs, sn, e.inks)).map((l) => l.map((x) => ({ ...x, svg: PL('headbeads', x.svg) })));
    else if (o.head === 'headwear') hat = PL('headwear', g(HM, g(sx(0.7 + 0.3 * Math.abs(cs), 300), hatSvg(AL.variantOf('headwear', e.variants.headwear), sub('headwear'), back))));
    // earrings
    let ears = { back: '', front: '' };
    if (mine.ears) ears = { back: '', front: [-1, 1].map((sx2) => pic(mine.ears, 300 + sx2 * 34 * Math.abs(cs), 92, 18, 30)).join('') };
    else if (has('ears')) { ears = sceneEarrings(ang, { ...sub('earrings'), F: null }, true); ears = { back: PL('earrings', ears.back), front: PL('earrings', ears.front) }; }
    // bracelet on the right wrist
    let wrist = '', wristBehind = false;
    if (mine.hand) { const X = 300 + 75 * cs * k; wrist = pic(mine.hand, X, 362, 44, 44, 'mid'); wristBehind = -75 * sn < 0; }
    else if (has('hand')) {
      const X = 300 + 75 * cs * k, Z = -75 * sn;
      const [b1, b2] = split(braceletBeads(AL.variantOf('bracelet', e.variants.bracelet), cs, sn, e.inks));
      wrist = g([0.17, 0, 0, 0.17, X - 0.17 * 300, 362 - 0.17 * 410], paint(b1) + (e.F ? `<rect x="262" y="230" width="76" height="340" rx="20" fill="${e.F}"/>` : '') + paint(b2));
      wrist = PL('bracelet', wrist);
      wristBehind = Z < 0;
    }
    // bag in the left hand (or across the body)
    let bag = '', bagBehind = false;
    if (mine.bag) {
      const X = o.bag === 'crossbag' ? 300 + 62 * cs * k : 300 - 75 * cs * k;
      bag = o.bag === 'crossbag' ? pic(mine.bag, X, 300, 96, 84) : pic(mine.bag, X, 360, 110, 124);
      bagBehind = o.bag === 'crossbag' ? cs < 0 : 75 * sn < -10;
    } else if (has('bag')) {
      const be = sub(o.bag);
      const X = 300 - 75 * cs * k, Z = 75 * sn;
      bagBehind = Z < -10;
      if (o.bag === 'tote') {
        bag = g([0.3, 0, 0, 0.3, X - 90, 392 - 0.3 * 100], sceneTote(ang, be));
      } else if (o.bag === 'crossbag') {
        const bx = 300 + 62 * cs * k + 40 * sn, bz = -62 * sn + 40 * cs;
        const Mf = [0.55 * cs, 0, 0, 0.55, bx, 360];
        bag = `<path d="M${f2(300 - 70 * cs * k)} 146L${f2(bx - 30 * cs)} 332" stroke="${e.t.leather}" stroke-width="6" stroke-linecap="round" opacity="${cs >= 0 ? 1 : 0.6}"/>` + g(Mf, crossFace(cs >= 0, be, Mf, cs));
        bagBehind = bz < 0;
      } else {
        const style = AL.variantOf(o.bag, be.v), cfg = BAGS[style](be);
        bag = g([0.34, 0, 0, 0.34, X - 0.34 * 300, 400 - 0.34 * (cfg.hang + 10)], turnBox(ang, { ...cfg, sideFill: be.base }));
      }
    }
    if (bag && !mine.bag) bag = PL(o.bag, bag);
    const [nbB, nbF] = nb, [hbB, hbF] = hb;
    return `<ellipse cx="300" cy="664" rx="${f2(80 + 30 * Math.abs(sn))}" ry="10" fill="url(#floor)"/>` +
      (bagBehind ? bag : '') + (wristBehind ? wrist : '') +
      g(NM, paint(nbB)) + g(HM, paint(hbB) + ears.back) +
      body + bottom + top + `<g filter="url(#accsh)">${shoes}</g>` +
      g(NM, paint(nbF)) + neckPic + g(HM, paint(hbF)) + `<g filter="url(#accsh)">${hat}</g>` + g(HM, ears.front) +
      (wristBehind ? '' : wrist) + (bagBehind ? '' : `<g filter="url(#accsh)">${bag}</g>`);
  }

  AL.plainify = (svg, col) => svg.replace(/url\(#(cl|bagcl|bp)\)/g, col);

  // ── public: static defs + a scene that changes with angle ────────────
  AL.mockupDefs = function (tileUrl, Tsize) {
    return `<pattern id="cl0" patternUnits="userSpaceOnUse" width="${Tsize}" height="${Tsize}"><image href="${tileUrl}" width="${Tsize}" height="${Tsize}" preserveAspectRatio="none"/></pattern>` +
      `<pattern id="bagcl" patternUnits="userSpaceOnUse" x="-72" y="-52" width="48" height="48"><image href="${tileUrl}" width="48" height="48" preserveAspectRatio="none"/></pattern>` +
      `<pattern id="bp" patternContentUnits="objectBoundingBox" width="1" height="1"><image href="${tileUrl}" width="1" height="1" preserveAspectRatio="none"/></pattern>` +
      `<radialGradient id="bhi" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".22" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>` +
      `<radialGradient id="formW" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#f7f1e6"/><stop offset="1" stop-color="#cdbfa4"/></radialGradient>` +
      `<radialGradient id="formB" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#4a4756"/><stop offset=".6" stop-color="#26242e"/><stop offset="1" stop-color="#15141a"/></radialGradient>` +
      `<linearGradient id="cylsh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset=".35" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>` +
      `<radialGradient id="sweep" gradientUnits="userSpaceOnUse" cx="300" cy="320" r="560"><stop offset="0" style="stop-color:var(--sweep-a,#f1ebdf)"/><stop offset="1" style="stop-color:var(--sweep-b,#d4cab6)"/></radialGradient>` +
      `<radialGradient id="floor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>` +
      `<filter id="accsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".5"/></filter>`;
  };

  /**
   * opts: { label, variants: {kind: id}, base, form: 'white'|'black', outfit }
   */
  AL.mockupScene = function (kind, pal, opts = {}, ang = 0, texts = null) {
    const byLum = pal.slice().sort((a, b) => AL.contrast(a, '#000000') - AL.contrast(b, '#000000'));
    const dark = byLum[0], light = byLum[byLum.length - 1];
    const t = {
      trim: dark, light, handle: '#d9c9a6', handleDark: '#b9a782', leather: '#5a3a24',
      paper: '#f7f1e4', pole: '#2e2a26', ink: AL.contrast(dark, '#f7f1e4') > 7 ? dark : '#1b1a22',
    };
    let curM = I;
    const setM = (m) => { curM = m; };
    const variants = opts.variants || {};
    const pieces = opts.pieces || {};
    const pd = pieces[kind] || {};
    const e = {
      pieces,
      t, pal, inks: pal.slice(1), L: opts.label, Tx: makeText(texts, () => curM), setM,
      base: pd.detail || opts.base || '#151417', base2: pd.detail || opts.base2 || '#1f2a44', bmode: pd.bmode || opts.bmode || 'accent',
      F: opts.form === 'none' ? null : opts.form === 'black' ? 'url(#formB)' : 'url(#formW)',
      variants, v: AL.variantOf(kind, variants[kind]), outfit: opts.outfit,
    };
    const a = ((ang % 360) + 540) % 360 - 180;
    const rad = (a * Math.PI) / 180, sn = Math.sin(rad);
    const lo = 0.3 - 0.22 * sn, hi = 0.62 - 0.22 * sn;
    let s = `<defs><pattern id="cl" href="#cl0" patternTransform="translate(${f2(-a * 1.6)} 0)"/>` +
      `<linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset="${f2(lo)}" stop-color="#000" stop-opacity="0"/><stop offset="${f2(hi)}" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient></defs>` +
      `<rect x="-2000" y="-2000" width="4600" height="4720" fill="url(#sweep)"/>` +
      (['womenshoes', 'menshoes', 'outfit', 'menpants', 'womenpants', 'skirt', 'mensuit', 'womensuit'].includes(kind) ? '' : `<ellipse cx="300" cy="692" rx="250" ry="22" fill="url(#floor)"/>`);
    const start = s.length;
    const mineSolo = AL.userPiece(variants[kind]);
    if (mineSolo && mineSolo.kind === kind) {
      const slot = AL.SLOT_OF[kind];
      if (slot === 'bag' || slot === 'shoes') s += g(sx(0.35 + 0.65 * Math.abs(Math.cos(rad)), 300), pic(mineSolo, 300, 150, 440, 520, 'bottom'));
      else s += sceneOutfit(a, { ...e, outfit: { top: 'none', bottom: 'none', head: 'none', ears: 'none', neck: 'none', hand: 'none', bag: 'none', shoes: 'none', [slot]: kind } });
    }
    else if (kind === 'tote') s += sceneTote(a, e);
    else if (kind === 'crossbag') s += sceneCrossbag(a, e);
    else if (kind === 'womenbag' || kind === 'menbag') s += sceneBag(a, e, kind);
    else if (kind === 'womenshoes') s += sceneShoes(a, e, 'women');
    else if (kind === 'menshoes') s += sceneShoes(a, e, 'men');
    else if (kind === 'necklace') s += sceneNecklace(a, e);
    else if (kind === 'bracelet') s += sceneBracelet(a, e);
    else if (kind === 'headbeads') s += sceneHead(a, e);
    else if (kind === 'outfit') s += sceneOutfit(a, e);
    else if (AL.isSuit(kind)) s += sceneOutfit(a, { ...e, outfit: { top: kind, bottom: 'none', head: 'none', ears: 'none', neck: 'none', hand: 'none', bag: 'none', shoes: 'none' } });
    else if (kind === 'menpants' || kind === 'womenpants' || kind === 'skirt') s += sceneBottoms(a, e, kind);
    else if (kind === 'earrings') s += sceneEarrings(a, e);
    else if (kind === 'headwear') s += sceneHeadwear(a, e);
    else s += sceneWorn(kind, a, e);
    if (kind !== 'outfit' && pd.fill === 'plain') s = s.slice(0, start) + AL.plainify(s.slice(start), pd.color || '#f4f1ea');
    // beads, bags, shoes and outfits get a display card instead of a garment label
    const card = AL.isBeads(kind) || ['womenbag', 'menbag', 'womenshoes', 'menshoes', 'outfit', 'menpants', 'womenpants', 'skirt', 'headwear', 'mensuit', 'womensuit'].includes(kind);
    if (card && opts.label && opts.label.show && opts.label.title) {
      const y = kind === 'outfit' || AL.isSuit(kind) || kind === 'menpants' || kind === 'womenpants' || kind === 'skirt' ? 700 : 666;
      setM(at(300, y, 0.62));
      s += g(at(300, y, 0.62), patch(300, y, opts.label, t, e.Tx));
    }
    return s;
  };

  /** Full standalone SVG (used for PNG export). */
  AL.buildMockup = function (kind, tileUrl, Tsize, pal, opts = {}, ang = 0, px = 0, texts = null) {
    const W = 600, H = 720;
    const size = px ? ` width="${px}" height="${Math.round((px * H) / W)}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${size} preserveAspectRatio="xMidYMid meet" style="overflow:visible"><defs>${AL.mockupDefs(tileUrl, Tsize)}</defs>` +
      AL.mockupScene(kind, pal, opts, ang, texts) + `</svg>`;
  };

  /** Draw collected text objects onto a 2D canvas (scale = px per canvas unit). */
  AL.drawTexts = async function (ctx, texts, scale) {
    const fonts = new Set();
    for (const o of texts) {
      const f = AL.font(o.font);
      fonts.add(`${o.italic ? 'italic ' : ''}${f.weight} 40px "${f.family}"`);
    }
    try { await Promise.all([...fonts].map((f) => document.fonts.load(f))); } catch (e) {}
    for (const o of texts) {
      const f = AL.font(o.font);
      ctx.save();
      ctx.scale(scale, scale);
      if (o.m) ctx.transform(o.m[0], o.m[1], o.m[2], o.m[3], o.m[4], o.m[5]);
      if (o.rot) { ctx.translate(o.rot[1], o.rot[2]); ctx.rotate((o.rot[0] * Math.PI) / 180); ctx.translate(-o.rot[1], -o.rot[2]); }
      ctx.font = `${o.italic ? 'italic ' : ''}${f.weight} ${o.size}px "${f.family}", ${f.fallback}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.strokeWidth; ctx.strokeStyle = o.stroke; ctx.strokeText(o.text, o.x, o.y); }
      ctx.globalAlpha = o.opacity;
      ctx.fillStyle = o.fill;
      ctx.fillText(o.text, o.x, o.y);
      ctx.restore();
    }
  };
})();

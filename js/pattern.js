/* OME — pattern engine
 * Builds one seamless square tile as an SVG string.
 */
(function () {
  const AL = (window.AL = window.AL || {});

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  AL.rng = rng;

  AL.hash = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  };

  // --- colour helpers ---------------------------------------------------
  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  // keep the wanted ink unless it disappears on this ground
  function readable(want, bg, palette) {
    if (contrast(want, bg) >= 1.45) return want;
    let best = want, score = 0;
    for (const c of palette) {
      const s = contrast(c, bg);
      if (s > score) { score = s; best = c; }
    }
    return best;
  }
  AL.contrast = contrast;
  AL.isDark = (hex) => lum(hex) < 0.18;

  AL.DEFAULTS = {
    palette: ['#1d2759', '#e6e2d6', '#5f74b8', '#a9b9de', '#0e1436'],
    motifs: ['rings', 'leaf', 'dots', 'cross', 'comb'],
    layout: 'grid',
    cells: 4,
    scale: 86,
    stroke: 6,
    wobble: 4,
    texture: 45,
    alternate: false,
    seed: 20251,
  };

  AL.LAYOUTS = [
    { id: 'grid', name: 'Block' },
    { id: 'halfdrop', name: 'Half-drop' },
    { id: 'mirror', name: 'Mirror' },
    { id: 'pinwheel', name: 'Pinwheel' },
    { id: 'strip', name: 'Strip-woven' },
  ];

  /**
   * @param {object} o  design state (see DEFAULTS)
   * @param {number} [px] rendered width/height in px (viewBox stays in tile units)
   * @returns {{svg:string,size:number}}
   */
  AL.buildTile = function (o, px) {
    const C = 100;
    const sym = o.layout === 'mirror' || o.layout === 'pinwheel';
    const n = sym && o.cells % 2 ? o.cells + 1 : o.cells;
    const S = n * C;
    const r = rng(o.seed);
    const pal = o.palette;
    const ground = pal[0];
    const inks = pal.slice(1);
    const motifs = o.motifs.length ? o.motifs : ['rings'];
    const sw = +o.stroke;
    const sc = o.scale / 100;
    const picks = {};
    const pick = (key) =>
      picks[key] ||
      (picks[key] = {
        m: motifs[Math.floor(r() * motifs.length)],
        a: Math.floor(r() * inks.length),
        b: Math.floor(r() * inks.length),
      });

    let back = '', front = '';

    const cell = (i, j, x, y, tf) => {
      const key = sym ? (i >> 1) + ',' + (j >> 1) : i + ',' + j;
      const c = pick(key);
      let bg = ground;
      let fg = inks[c.a];
      let fg2 = inks[c.b === c.a ? (c.a + 1) % inks.length : c.b];
      let motifId = c.m;

      if (o.layout === 'strip') {
        // kente-like: alternating strip grounds, weft blocks vs warp-stripe blocks
        if (i % 2) bg = inks[(i >> 1) % inks.length];
        if ((i + j) % 2) motifId = 'stripes';
      } else if (o.alternate && (i + j) % 2) {
        bg = inks[c.a];
        fg = ground;
      }
      fg = readable(fg, bg, pal);
      fg2 = readable(fg2, bg, pal);

      const m = AL.motif(motifId);
      const inner = `translate(50 50) scale(${o.layout === 'strip' && motifId === 'stripes' ? 1 : sc}) translate(-50 -50)`;
      back += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="${bg}"/>`;
      front += `<g transform="translate(${x} ${y})${tf ? ' ' + tf : ''}"><g transform="${inner}">${m.fn({ fg, fg2, bg, sw })}</g></g>`;
    };

    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i * C, y = j * C;
        let tf = '';
        if (o.layout === 'mirror') {
          const sx = i % 2 ? -1 : 1, sy = j % 2 ? -1 : 1;
          tf = `translate(50 50) scale(${sx} ${sy}) translate(-50 -50)`;
        } else if (o.layout === 'pinwheel') {
          const rot = [0, 90, 270, 180][(i % 2) + 2 * (j % 2)];
          tf = `rotate(${rot} 50 50)`;
        }
        if (o.layout === 'halfdrop' && i % 2) {
          cell(i, j, x, y + C / 2, tf);
          if (j === n - 1) cell(i, j, x, y + C / 2 - S, tf);
        } else {
          cell(i, j, x, y, tf);
        }
      }
    }

    // strip-woven: selvedge lines along each strip
    if (o.layout === 'strip') {
      const dark = pal.slice().sort((a, b) => lum(a) - lum(b))[0];
      for (let i = 0; i < n; i++)
        back += `<rect x="${i * C}" y="0" width="1.6" height="${S}" fill="${dark}" opacity=".55"/>`;
    }

    const seed = o.seed % 997;
    const w = +o.wobble;
    const tex = +o.texture / 100;
    const kf = (k) => (Math.max(1, Math.round(k)) / S).toFixed(5);

    const defs =
      `<defs>` +
      `<filter id="wb" filterUnits="userSpaceOnUse" x="0" y="0" width="${S}" height="${S}">` +
      `<feTurbulence type="fractalNoise" baseFrequency="${kf(S * 0.035)}" numOctaves="2" seed="${seed}" stitchTiles="stitch" result="n"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="n" scale="${w}" xChannelSelector="R" yChannelSelector="G"/></filter>` +
      `<filter id="tx" filterUnits="userSpaceOnUse" x="0" y="0" width="${S}" height="${S}" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="${kf(n * 1.5)} ${kf(n * 3)}" numOctaves="3" seed="${seed + 3}" stitchTiles="stitch" result="m"/>` +
      `<feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.9 0 0 0 -0.8" result="mottle"/>` +
      `<feTurbulence type="fractalNoise" baseFrequency="${kf(S * 0.55)}" numOctaves="1" seed="${seed + 7}" stitchTiles="stitch" result="g"/>` +
      `<feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.4 0 0 0 -0.62" result="grain"/>` +
      `<feMerge><feMergeNode in="mottle"/><feMergeNode in="grain"/></feMerge></filter>` +
      `</defs>`;

    const size = px || S;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${S} ${S}">` +
      defs +
      `<g>${back}</g>` +
      `<g${w > 0 ? ' filter="url(#wb)"' : ''}>${front}</g>` +
      (tex > 0 ? `<rect width="${S}" height="${S}" filter="url(#tx)" opacity="${(tex * 0.85).toFixed(2)}"/>` : '') +
      `</svg>`;
    return { svg, size: S };
  };

  AL.svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  /** Thumbnail for a single motif */
  AL.motifThumb = function (id, fg, fg2, bg) {
    const m = AL.motif(id);
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/><g transform="translate(50 50) scale(.8) translate(-50 -50)">${m.fn({ fg, fg2, bg, sw: 6 })}</g></svg>`;
  };
})();

/* OME — app wiring
 * Pages: Home · Studio (texture) · Collection (products) · Atlas · About
 */
{
  const AL = window.AL;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const HEX = /^#[0-9a-f]{6}$/i;
  const KEYS = ['palette', 'motifs', 'layout', 'cells', 'scale', 'stroke', 'wobble', 'texture', 'alternate', 'seed', 'origin', 'garment', 'label', 'variants', 'base', 'base2', 'bmode', 'form', 'outfit', 'view3d', 'customId', 'pieces'];
  // ── your own pieces (uploaded photos), kept on this device ──
  const PIECES_KEY = 'ome-pieces';
  const userImgs = new Map();
  const loadUserImg = (u, cb) => {
    if (userImgs.has(u.id)) { cb && cb(); return; }
    const im = new Image();
    im.onload = () => cb && cb();
    im.src = u.src;
    userImgs.set(u.id, im);
  };
  AL.userImg = (id) => userImgs.get(id);
  try { AL.USER = JSON.parse(localStorage.getItem(PIECES_KEY) || '[]').filter((u) => u && u.id && u.kind && u.src); } catch (e) { AL.USER = []; }
  AL.USER.forEach((u) => loadUserImg(u));
  const LABEL = { show: true, title: '', greet: true, style: 'print', font: 'fraunces', color: 'auto', size: 100, outline: true };
  const PRESET_KEYS = ['palette', 'motifs', 'layout', 'cells', 'scale', 'stroke', 'wobble', 'texture', 'alternate'];

  // ── state ──────────────────────────────────────────────────────────
  let state = null;
  let zoom = 260;

  const sanitize = (s) => {
    const d = clone(AL.DEFAULTS);
    const out = {};
    for (const k of KEYS) out[k] = s && s[k] !== undefined ? s[k] : d[k];
    out.palette = (Array.isArray(out.palette) ? out.palette : d.palette).slice(0, 5).map((c, i) => (HEX.test(c) ? c : d.palette[i]));
    while (out.palette.length < 5) out.palette.push(d.palette[out.palette.length]);
    out.motifs = (Array.isArray(out.motifs) ? out.motifs : d.motifs).filter((id) => AL.MOTIFS.some((m) => m.id === id));
    if (!out.motifs.length) out.motifs = d.motifs.slice();
    if (!AL.LAYOUTS.some((l) => l.id === out.layout)) out.layout = d.layout;
    const num = (k, lo, hi) => (out[k] = Math.min(hi, Math.max(lo, Number(out[k]) || d[k])));
    num('cells', 2, 8); num('scale', 40, 100); num('stroke', 2, 12);
    out.wobble = Math.min(12, Math.max(0, Number(out.wobble) || 0));
    out.texture = Math.min(100, Math.max(0, Number(out.texture) || 0));
    out.alternate = !!out.alternate;
    out.seed = Number(out.seed) >>> 0;
    out.origin = AL.ATLAS.some((a) => a.id === out.origin) ? out.origin : null;
    out.garment = AL.GARMENTS.some((g) => g.id === out.garment) ? out.garment : 'outfit';
    const vv = out.variants && typeof out.variants === 'object' ? out.variants : {};
    out.variants = {};
    for (const k of Object.keys(AL.VARIANTS)) out.variants[k] = AL.variantOf(k, vv[k]);
    out.base = HEX.test(out.base || '') ? out.base : '#151417';
    out.base2 = HEX.test(out.base2 || '') ? out.base2 : '#1f2a44';
    out.bmode = AL.BOTTOM_MODES.some((m) => m[0] === out.bmode) ? out.bmode : 'accent';
    out.form = ['white', 'black', 'none'].includes(out.form) ? out.form : 'white';
    out.view3d = out.view3d !== false;
    out.customId = typeof out.customId === 'string' ? out.customId : null;
    // per-piece settings (migrates the older shared colours)
    const pp = out.pieces && typeof out.pieces === 'object' ? out.pieces : {};
    out.pieces = {};
    for (const g of AL.GARMENTS) {
      if (g.id === 'outfit') continue;
      const q = pp[g.id] || {};
      const bottom = AL.usesBottomColour(g.id);
      out.pieces[g.id] = {
        fill: q.fill === 'plain' ? 'plain' : 'texture',
        color: HEX.test(q.color || '') ? q.color : '#f4f1ea',
        detail: HEX.test(q.detail || '') ? q.detail : bottom ? out.base2 : out.base,
        bmode: AL.BOTTOM_MODES.some((m) => m[0] === q.bmode) ? q.bmode : out.bmode,
      };
    }
    const of = out.outfit && typeof out.outfit === 'object' ? out.outfit : {};
    out.outfit = {};
    for (const slot of AL.OUTFIT_SLOTS) out.outfit[slot.id] = slot.opts.some((x) => x[0] === of[slot.id]) ? of[slot.id] : AL.OUTFIT_DEFAULT[slot.id];
    const l = out.label && typeof out.label === 'object' ? out.label : {};
    out.label = {
      show: l.show !== undefined ? !!l.show : LABEL.show,
      title: typeof l.title === 'string' ? l.title.slice(0, 32) : '',
      greet: l.greet !== undefined ? !!l.greet : LABEL.greet,
      style: ['print', 'patch', 'tag'].includes(l.style) ? l.style : LABEL.style,
      font: AL.FONTS.some((f) => f.id === l.font) ? l.font : LABEL.font,
      color: l.color === 'auto' || HEX.test(l.color || '') ? l.color : 'auto',
      size: Math.min(160, Math.max(50, Number(l.size) || 100)),
      outline: l.outline !== undefined ? !!l.outline : LABEL.outline,
    };
    return out;
  };
  state = sanitize({ ...AL.DEFAULTS, origin: 'yoruba' });

  const encode = (s) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const decode = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/')))));
  const save = () => { try { localStorage.setItem('ome-lab', JSON.stringify({ state, zoom })); } catch (e) {} };
  const load = () => {
    try {
      const raw = JSON.parse(localStorage.getItem('ome-lab') || 'null');
      if (raw) { state = sanitize(raw.state); zoom = raw.zoom || zoom; }
    } catch (e) {}
  };

  // ── toast & clipboard ──────────────────────────────────────────────
  let toastT;
  const toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };
  const copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); toast(ok); } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let done = false;
      try { done = document.execCommand('copy'); } catch (e2) {}
      ta.remove();
      toast(done ? ok : 'Copy was blocked by the browser');
    }
  };

  // ── theme & decor ──────────────────────────────────────────────────
  const isDark = () => {
    const th = document.documentElement.dataset.theme;
    if (th === 'dark') return true;
    if (th === 'light') return false;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  };
  // decor bands are woven from the same engine, in gold on the page colour
  const setDecor = () => {
    const dark = isDark();
    const bg = dark ? '#0f0d0a' : '#f7f2e9';
    const gold = dark ? '#d6ac55' : '#a87a22', soft = dark ? '#8d6c2c' : '#d9b76a', faint = dark ? '#3a3226' : '#e7dcc7';
    const make = (o) => AL.svgUrl(AL.buildTile({ wobble: 0, texture: 0, alternate: false, scale: 80, stroke: 5, ...o }).svg);
    // a woven selvedge for bands, and a richer field for frames
    const band = make({ palette: [bg, gold, soft, gold, soft], motifs: ['diamond', 'triangles', 'kola', 'star'], layout: 'mirror', cells: 2, seed: 7 });
    const lg = make({ palette: [bg, gold, soft, faint, gold], motifs: ['diamond', 'star', 'cowrie', 'kola', 'triangles', 'calabash'], layout: 'mirror', cells: 4, scale: 74, seed: 54 });
    const rs = document.documentElement.style;
    rs.setProperty('--decor', `url("${band}")`);
    rs.setProperty('--decor-lg', `url("${lg}")`);
  };
  const teeth = () => {
    let s = '';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, a1 = a - 0.17, a2 = a + 0.17;
      const p = (r, t) => `${(24 + r * Math.cos(t)).toFixed(2)},${(24 + r * Math.sin(t)).toFixed(2)}`;
      s += `<polygon points="${p(11.2, a1)} ${p(14.6, a)} ${p(11.2, a2)}"/>`;
    }
    $('#emblem-teeth').innerHTML = s;
  };
  $('#theme-toggle').onclick = () => {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ome-theme', next); } catch (e) {}
    setDecor();
  };
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', setDecor);

  // ── tile cache ─────────────────────────────────────────────────────
  let tileKey = '', tileCache = '';
  let custom = null; // an uploaded cloth: { id, name, people, country, url }
  const tileUrl = () => {
    if (custom) { tileKey = 'custom:' + custom.id; return custom.url; }
    const k = JSON.stringify(PRESET_KEYS.map((x) => state[x]).concat(state.seed));
    if (k !== tileKey) { tileKey = k; tileCache = AL.svgUrl(AL.buildTile(state).svg); }
    return tileCache;
  };

  // ── labels ─────────────────────────────────────────────────────────
  const atlasEntry = () => AL.ATLAS.find((x) => x.id === state.origin);
  const autoLabel = () => {
    if (custom && (custom.people || custom.name)) {
      const t = custom.people || custom.name;
      return state.label.style === 'print' ? { title: t.toUpperCase(), sub: '' } : { title: [custom.people, custom.name].filter(Boolean).join(' · '), sub: '' };
    }
    const a = atlasEntry();
    if (!a) return { title: 'OME', sub: '' };
    const people = a.people.split(' (')[0];
    return state.label.style === 'print'
      ? { title: people.toUpperCase(), sub: a.phrase.split(' (')[0] }
      : { title: `${people} · ${a.cloth.name.split(' & ')[0].split(' (')[0]}`, sub: a.phrase.split(' (')[0] };
  };
  const labelNow = () => {
    const auto = autoLabel(), L = state.label;
    return { show: L.show, style: L.style, font: L.font, color: L.color, size: L.size, outline: L.outline, title: (L.title || auto.title).trim(), sub: L.greet ? auto.sub : '' };
  };
  const sceneOpts = () => ({ label: labelNow(), variants: state.variants, base: state.base, base2: state.base2, bmode: state.bmode, form: state.form, outfit: state.outfit, pieces: state.pieces });

  // ids in a second live SVG must not clash with the collection's
  const prefixIds = (svg, p) => svg.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`);

  // ── views ──────────────────────────────────────────────────────────
  let view = 'home';
  const preview = $('#preview');
  const stage = $('#stage');

  // studio cloth
  const drawCloth = () => {
    preview.style.backgroundImage = `url("${tileUrl()}")`;
    preview.style.backgroundSize = `${zoom}px`;
  };

  // collection stage (static defs + a light scene that redraws while turning)
  let angle = 0, defsKey = '';
  const defaultAngle = (k) => (AL.isBeads(k) || k === 'crossbag' || k === 'womenbag' || k === 'menbag' ? -20 : k === 'womenshoes' || k === 'menshoes' ? 18 : k === 'outfit' || AL.isSuit(k) ? -12 : 0);
  const ensureStage = () => {
    if (!stage.querySelector('svg')) {
      stage.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid meet" style="overflow:visible" xmlns="http://www.w3.org/2000/svg"><defs id="mdefs"></defs><g id="mscene"></g></svg>');
      defsKey = '';
    }
    const url = tileUrl(), key = tileKey + ':' + zoom;
    if (key !== defsKey) { defsKey = key; $('#mdefs').innerHTML = AL.mockupDefs(url, zoom * 0.5); }
  };
  // ── 3D engine ──────────────────────────────────────────────────────
  const glc = $('#gl');
  let eng = null, engTexKey = '', engSceneKey = '', engFrame = null, engReady = false;
  try { eng = AL.G3 && AL.G3.create(glc); } catch (e) { eng = null; }
  if (!eng) { $('#mode').hidden = true; }
  const use3d = () => !!eng && state.view3d;
  const tileM = () => 0.17 * (zoom / 260);
  const loadTex = (engine, cb) => {
    const img = new Image();
    img.onload = () => { engine.setTextureImage(img); cb && cb(); };
    img.src = tileUrl();
  };
  const opts3d = () => ({ variants: state.variants, base: state.base, base2: state.base2, bmode: state.bmode, form: state.form, outfit: state.outfit, pieces: state.pieces, palette: state.palette, tileM: tileM() });
  const viewFor = (engine, frame, aspect) => {
    const b = engine.bounds();
    const y0 = frame && frame.y ? frame.y[0] : b.mn[1], y1 = frame && frame.y ? frame.y[1] : b.mx[1];
    const h = y1 - y0, w = Math.max(b.mx[0] - b.mn[0], (b.mx[2] - b.mn[2]) * 0.8, (frame && frame.wide) || 0);
    const size = Math.max(h, w / aspect) * 1.12;
    return { target: [(b.mn[0] + b.mx[0]) / 2 * 0.3, y0 + h / 2, 0], dist: size / (2 * Math.tan(0.21)), elev: 0.1 };
  };
  const label3d = () => {
    const L = labelNow(), card = $('#card3d');
    if (!use3d() || !L.show || !L.title) { card.hidden = true; return; }
    card.hidden = false;
    card.innerHTML = `<b style="font-family:'${AL.font(L.font).family}', ${AL.font(L.font).fallback}">${esc(L.title)}</b>${L.sub ? `<i>${esc(L.sub)}</i>` : ''}`;
  };
  const draw3d = () => {
    if (!eng) return;
    if (engTexKey !== tileKey) {
      tileUrl();
      const k = tileKey;
      engTexKey = k;
      loadTex(eng, () => { if (k === tileKey) { engReady = true; draw3d(); } });
      if (!engReady) return;
    }
    const key = JSON.stringify([state.garment, opts3d()]);
    if (key !== engSceneKey) {
      engSceneKey = key;
      const built = AL.build3D(state.garment, opts3d());
      eng.setScene(built.parts);
      engFrame = built.frame;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(stage.clientWidth * dpr), H = Math.round(stage.clientHeight * dpr);
    if (glc.width !== W || glc.height !== H) { glc.width = W; glc.height = H; }
    eng.draw(angle, viewFor(eng, engFrame, W / H), isDark());
  };
  window.addEventListener('resize', () => { if (view === 'collection' && use3d()) draw3d(); });

  const drawScene = () => {
    if (view !== 'collection') return;
    const on3 = use3d();
    stage.classList.toggle('is3d', on3);
    glc.hidden = !on3;
    const svg = stage.querySelector('svg');
    if (svg) svg.style.display = on3 ? 'none' : '';
    $$('#mode button').forEach((b) => b.setAttribute('aria-checked', (b.dataset.id === '3d') === on3));
    if (on3) draw3d();
    else {
      ensureStage();
      $('#mscene').innerHTML = AL.mockupScene(state.garment, state.palette, sceneOpts(), angle);
    }
    label3d();
    $('#turn-angle').value = Math.round((((angle % 360) + 540) % 360) - 180);
  };
  $('#mode').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.view3d = b.dataset.id === '3d';
    drawScene(); save();
  });

  // home hero: the outfit in real 3D, turning smoothly (one small step every frame, timed by the clock)
  let heroAngle = -18, heroRaf = 0, heroKey = '', heroLast = 0, heroEng = null, heroTex = '', heroScene = '', heroFrame = null, heroReady = false;
  let heroDrag = null, heroVisible = true;
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroCanvas = document.createElement('canvas');
  heroCanvas.className = 'hero-gl';
  try { heroEng = AL.G3 && AL.G3.create(heroCanvas); } catch (e) { heroEng = null; }
  const heroOpts = () => ({ ...opts3d(), form: state.form === 'none' ? 'white' : state.form });
  const drawHeroSvg = () => {
    const box = $('#hero-stage');
    if (!box.querySelector('svg')) box.innerHTML = '<svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><defs id="h-defs"></defs><g id="h-scene"></g></svg>';
    if (heroKey !== tileKey) { heroKey = tileKey; $('#h-defs').innerHTML = prefixIds(AL.mockupDefs(tileUrl(), 130), 'h-'); }
    const opts = { ...sceneOpts(), form: state.form === 'none' ? 'white' : state.form, label: { ...labelNow(), show: false } };
    $('#h-scene').innerHTML = prefixIds(AL.mockupScene('outfit', state.palette, opts, -18), 'h-');
  };
  const drawHero = () => {
    const a = atlasEntry();
    $('#hero-caption').textContent = a ? `Inspired by ${a.cloth.name} · ${a.people}, ${a.country}` : 'Your own texture, worn';
    if (!heroEng) { drawHeroSvg(); return; }
    const box = $('#hero-stage');
    if (heroCanvas.parentNode !== box) { box.innerHTML = ''; box.appendChild(heroCanvas); box.insertAdjacentHTML('beforeend', '<div class="hero-hint">Drag to turn ↔</div>'); }
    if (heroTex !== tileKey) {
      tileUrl();
      const k = tileKey;
      heroTex = k;
      loadTex(heroEng, () => { if (k === tileKey) { heroReady = true; renderHero(); } });
    }
    const key = JSON.stringify(heroOpts());
    if (key !== heroScene) { heroScene = key; const built = AL.build3D('outfit', heroOpts()); heroEng.setScene(built.parts); heroFrame = built.frame; }
    renderHero();
  };
  const renderHero = () => {
    if (!heroEng || !heroReady) return;
    const box = $('#hero-stage');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(box.clientWidth * dpr), H = Math.round(box.clientHeight * dpr);
    if (!W || !H) return;
    if (heroCanvas.width !== W || heroCanvas.height !== H) { heroCanvas.width = W; heroCanvas.height = H; }
    heroEng.draw(heroAngle, viewFor(heroEng, heroFrame, W / H), isDark());
  };
  const heroLoop = (t) => {
    if (view !== 'home') return;
    const dt = heroLast ? Math.min(0.05, (t - heroLast) / 1000) : 0;
    heroLast = t;
    if (!heroDrag && heroVisible && !document.hidden) { heroAngle = (heroAngle + dt * 22) % 360; renderHero(); }
    heroRaf = requestAnimationFrame(heroLoop);
  };
  const startHero = () => {
    cancelAnimationFrame(heroRaf); heroLast = 0;
    drawHero();
    if (heroEng && !reduceMotion) heroRaf = requestAnimationFrame(heroLoop);
  };
  heroCanvas.addEventListener('pointerdown', (e) => { heroDrag = { x: e.clientX, a: heroAngle }; heroCanvas.setPointerCapture(e.pointerId); });
  heroCanvas.addEventListener('pointermove', (e) => { if (!heroDrag) return; heroAngle = heroDrag.a + (e.clientX - heroDrag.x) * 0.6; renderHero(); });
  const endHeroDrag = () => { heroDrag = null; heroLast = 0; };
  heroCanvas.addEventListener('pointerup', endHeroDrag);
  heroCanvas.addEventListener('pointercancel', endHeroDrag);
  if ('IntersectionObserver' in window) new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; }).observe($('#hero-stage'));
  window.addEventListener('resize', () => { if (view === 'home') renderHero(); });

  // home: step pictures and featured cultures
  const thumbs = {};
  const thumbFor = (a) => {
    if (!thumbs[a.id]) thumbs[a.id] = AL.svgUrl(AL.buildTile(sanitize({ ...a.preset, seed: AL.hash(a.id) })).svg);
    return thumbs[a.id];
  };
  const drawSteps = () => {
    const a = atlasEntry() || AL.ATLAS[0];
    $('#step-pic-1').style.backgroundImage = `url("${thumbFor(a)}")`;
    $('#step-pic-2').style.backgroundImage = `url("${tileUrl()}")`;
    $('#step-pic-2').style.backgroundSize = '160px';
    const opts = { ...sceneOpts(), label: { show: false }, form: 'none' };
    $('#step-pic-3').innerHTML = '<svg viewBox="40 120 520 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      prefixIds(`<defs>${AL.mockupDefs(tileUrl(), 120)}</defs>` + AL.mockupScene('womenbag', state.palette, opts, -24), 's3-') + '</svg>';
  };
  const FEATURED = ['isiagu', 'tiv', 'asante', 'kuba', 'ndebele', 'bamana', 'basotho', 'efik', 'amazigh', 'banyarwanda', 'herero', 'fula-guinea', 'shona', 'egypt', 'merina'];
  $('#roots-row').innerHTML = FEATURED.map((id) => AL.ATLAS.find((a) => a.id === id)).filter(Boolean).map((a) =>
    `<button class="root-card" data-open="${a.id}"><div class="sw" style="background-image:url(&quot;${thumbFor(a)}&quot;)"></div><div class="tx"><b>${esc(a.cloth.name.split(' & ')[0])}</b><span>${esc(a.people)} · ${esc(a.country)}</span></div></button>`).join('');
  $('#roots-row').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openPreset(b.dataset.open, 'studio'); });
  const countries = new Set(AL.ATLAS.flatMap((a) => a.country.split(/,| & /).map((x) => x.trim()).filter(Boolean)));
  $('#stat-cultures').textContent = AL.ATLAS.length;
  $('#stat-products').textContent = AL.GARMENTS.filter((g) => g.id !== 'outfit').length;

  // ── render scheduling ──────────────────────────────────────────────
  let raf = 0;
  const render = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (view === 'studio') drawCloth();
      if (view === 'collection') { drawScene(); renderTexChip(); }
      if (view === 'home') { drawHero(); drawSteps(); }
      save();
    });
  };

  // ── studio controls ────────────────────────────────────────────────
  const renderOrigin = () => {
    const box = $('#origin'), a = atlasEntry();
    if (!a || custom) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<button aria-label="Hide note" id="origin-x">×</button><small>Inspired by · ${esc(a.people)}, ${esc(a.country)}</small><strong>${esc(a.cloth.name)}</strong>` +
      `<div class="ph">${esc(a.phrase)}</div><div class="mn">${esc(a.meaning)} — ${esc(a.language.split(' (')[0])}</div>`;
    $('#origin-x').onclick = () => { box.hidden = true; };
  };
  const renderSwatches = () => {
    $('#swatches').innerHTML = state.palette.map((c, i) =>
      `<label class="sw" title="${i ? 'Ink ' + i : 'Ground'}"><input type="color" value="${c}" data-i="${i}" aria-label="${i ? 'Ink ' + i : 'Ground colour'}"><span>${c.slice(1).toUpperCase()}</span></label>`).join('');
  };
  const renderMotifs = () => {
    const [bg, fg, fg2] = state.palette;
    const ink = AL.contrast(fg, bg) > 1.45 ? fg : '#111111';
    const ink2 = AL.contrast(fg2, bg) > 1.45 ? fg2 : ink;
    $('#motifs').innerHTML = AL.MOTIFS.map((m) =>
      `<button class="mo" data-id="${m.id}" aria-pressed="${state.motifs.includes(m.id)}" title="${esc(m.name)}" aria-label="${esc(m.name)}">${AL.motifThumb(m.id, ink, ink2, bg)}</button>`).join('');
    $('#motif-count').textContent = `${state.motifs.length} of ${AL.MOTIFS.length} on`;
  };
  const renderLayouts = () => {
    $('#layouts').innerHTML = AL.LAYOUTS.map((l) => `<button role="radio" data-id="${l.id}" aria-checked="${state.layout === l.id}">${l.name}</button>`).join('');
    $('#alternate').checked = state.alternate;
    $('#alternate').disabled = state.layout === 'strip';
  };
  const fmt = { cells: (v) => `${v}×${v}`, scale: (v) => `${v}%`, stroke: (v) => v, wobble: (v) => v, texture: (v) => `${v}%` };
  const renderSliders = () => {
    for (const inp of $$('.sliders input')) {
      const k = inp.dataset.key;
      inp.value = state[k];
      $(`output[data-for="${k}"]`).textContent = fmt[k](state[k]);
    }
    $('#zoom').value = zoom;
  };

  $('#swatches').addEventListener('input', (e) => {
    const i = e.target.dataset.i;
    if (i === undefined) return;
    leaveCustom();
    state.palette[+i] = e.target.value;
    e.target.nextElementSibling.textContent = e.target.value.slice(1).toUpperCase();
    render();
  });
  $('#swatches').addEventListener('change', () => { renderMotifs(); renderColl(); });
  $('#motifs').addEventListener('click', (e) => {
    const b = e.target.closest('.mo');
    if (!b) return;
    leaveCustom();
    const id = b.dataset.id;
    if (state.motifs.includes(id)) {
      if (state.motifs.length === 1) { toast('Keep at least one motif'); return; }
      state.motifs = state.motifs.filter((m) => m !== id);
    } else state.motifs.push(id);
    b.setAttribute('aria-pressed', state.motifs.includes(id));
    $('#motif-count').textContent = `${state.motifs.length} of ${AL.MOTIFS.length} on`;
    render();
  });
  $('#layouts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    leaveCustom();
    state.layout = b.dataset.id;
    renderLayouts();
    render();
  });
  $('#alternate').addEventListener('change', (e) => { state.alternate = e.target.checked; render(); });
  for (const inp of $$('.sliders input')) {
    inp.addEventListener('input', () => {
      leaveCustom();
      const k = inp.dataset.key;
      state[k] = Number(inp.value);
      $(`output[data-for="${k}"]`).textContent = fmt[k](state[k]);
      render();
    });
  }
  $('#zoom').addEventListener('input', (e) => { zoom = +e.target.value; preview.style.backgroundSize = `${zoom}px`; save(); });
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  $('#btn-shuffle').onclick = () => { leaveCustom(); state.seed = newSeed(); render(); };
  $('#btn-surprise').onclick = () => {
    const a = AL.ATLAS[Math.floor(Math.random() * AL.ATLAS.length)];
    const pool = AL.MOTIFS.map((m) => m.id).sort(() => Math.random() - 0.5);
    const motifs = [...new Set([...a.preset.motifs.slice(0, 2), ...pool.slice(0, 2)])];
    applyPreset(a, { motifs, seed: newSeed() });
    toast(`Remixed from ${a.people} · ${a.cloth.name}`);
  };
  $('#btn-copy-palette').onclick = () => copy(state.palette.map((c) => c.toUpperCase()).join(', '), 'Palette copied');

  // studio: search any culture to start from
  const searchList = (q) => {
    q = q.trim().toLowerCase();
    const pool = q ? AL.ATLAS.filter((a) => [a.people, a.country, a.place, a.language, a.cloth.name].join(' ').toLowerCase().includes(q))
      : ['isiagu', 'tiv', 'bemba', 'shona', 'fula-guinea', 'asante', 'kuba'].map((id) => AL.ATLAS.find((a) => a.id === id)).filter(Boolean);
    return pool.slice(0, 7);
  };
  const renderSearch = () => {
    const q = $('#studio-search').value;
    const list = searchList(q);
    $('#studio-results').innerHTML = list.length ? list.map((a) =>
      `<button role="option" data-open="${a.id}"><span class="rs" style="background-image:url(&quot;${thumbFor(a)}&quot;)"></span><b>${esc(a.cloth.name)}</b><small>${esc(a.people)} · ${esc(a.country)}</small></button>`).join('')
      : `<p class="hint">No match for “${esc(q)}”. Try a country name.</p>`;
  };
  $('#studio-search').addEventListener('input', renderSearch);
  $('#studio-results').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (!b) return;
    const a = AL.ATLAS.find((x) => x.id === b.dataset.open);
    applyPreset(a);
    toast(`${a.cloth.name} · ${a.country} loaded`);
  });
  const renderTexChip = () => {
    const a = atlasEntry();
    $('#tex-sw').style.backgroundImage = `url("${tileUrl()}")`;
    $('#tex-name').textContent = custom ? `Texture: ${custom.name || 'your uploaded cloth'}${custom.people ? ' · ' + custom.people : ''}` : a ? `Texture: ${a.cloth.name} · ${a.country}` : 'Texture: your own design';
  };

  // ── collection controls ────────────────────────────────────────────
  const renderNav = () => {
    const cat = AL.categoryOf(state.garment);
    $('#cats').innerHTML = AL.CATEGORIES.map((c) => `<button role="tab" data-cat="${c.id}" aria-selected="${c.id === cat}">${esc(c.name)}</button>`).join('');
    const C = AL.CATEGORIES.find((c) => c.id === cat);
    $('#items').innerHTML = C.items.length > 1 ? C.items.map(([id, name]) => `<button role="radio" data-id="${id}" aria-checked="${id === state.garment}">${esc(name)}</button>`).join('') : '';
    const vl = AL.variantsFor(state.garment);
    $('#variants').innerHTML = vl ? vl.map(([id, name]) => `<button role="radio" data-id="${id}" aria-checked="${state.variants[state.garment] === id}">${esc(name)}</button>`).join('') : '';
    const mineN = AL.USER.filter((u) => u.kind === state.garment).length;
    $('#vcount').innerHTML = state.garment === 'outfit' ? 'Mix any pieces below' : vl ? `${vl.length - mineN} designs${mineN ? ` · <button type="button" class="linkish" data-mine>★ ${mineN} yours</button>` : ''}` : '';
    $('#outfit-group').hidden = state.garment !== 'outfit';
    $('#piece-group').hidden = state.garment === 'outfit';
  };
  const swatchRow = (list, current, attr = 'c') => list.map((c) =>
    `<button role="radio" data-${attr}="${c}" aria-checked="${current.toLowerCase() === c.toLowerCase()}" title="${c}" style="background:${c}"></button>`).join('');
  const uniq = (a) => a.map((c) => c.toLowerCase()).filter((c, i, x) => x.indexOf(c) === i);
  const renderColl = () => {
    renderNav();
    renderPieces();
    $$('#form-pick button').forEach((b) => b.setAttribute('aria-checked', b.dataset.id === state.form));
    renderLabel();
  };

  $('#cats').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const C = AL.CATEGORIES.find((c) => c.id === b.dataset.cat);
    pickGarment(C.items[0][0]);
  });
  $('#items').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickGarment(b.dataset.id); });
  const pickGarment = (id) => {
    state.garment = id;
    angle = defaultAngle(id);
    stopSpin();
    renderNav();
    renderPieces();
    drawScene();
    save();
  };
  $('#variants').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.variants[state.garment] = b.dataset.id;
    $$('#variants button').forEach((x) => x.setAttribute('aria-checked', x === b));
    renderPieces();
    drawScene(); save();
  });
  // surprise: a random design for this piece, or a whole random outfit
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  $('#coll-surprise').addEventListener('click', () => {
    const g = state.garment;
    if (g === 'outfit') {
      const look = pick([
        { top: ['blouse', 'dress', 'womensuit', 'kaftan', 'shirt'], bottom: ['skirt', 'womenpants'], head: ['headwear', 'headbeads', 'none'], ears: ['earrings'], neck: ['necklace', 'none'], hand: ['bracelet'], bag: ['womenbag', 'crossbag', 'tote'], shoes: ['womenshoes'] },
        { top: ['kaftan', 'shirt', 'blazer', 'mensuit', 'hoodie'], bottom: ['menpants'], head: ['headwear', 'none'], ears: ['none'], neck: ['necklace', 'none'], hand: ['bracelet', 'none'], bag: ['menbag', 'crossbag', 'none'], shoes: ['menshoes'] },
      ]);
      for (const slot of Object.keys(look)) state.outfit[slot] = pick(look[slot]);
      const male = look.ears[0] === 'none';
      for (const k of Object.values(state.outfit)) {
        const vl = AL.VARIANTS[k];
        if (!vl) continue;
        let ok = vl;
        if (k === 'headwear') ok = vl.filter(([id]) => (male ? ['fila', 'abeti', 'redcap', 'kufi', 'turban'] : ['gele', 'gelesweep', 'gelehalo', 'geletower', 'headwrap', 'turban']).includes(id));
        state.variants[k] = pick(ok)[0];
      }
    } else {
      const vl = AL.VARIANTS[g];
      if (!vl) return;
      const others = vl.filter(([id]) => id !== state.variants[g]);
      state.variants[g] = pick(others.length ? others : vl)[0];
    }
    renderNav(); renderPieces(); drawScene(); save();
  });
  // ── per-piece editors (one for a single piece, one card per outfit slot) ──
  const BEADS = ['necklace', 'bracelet', 'earrings', 'headbeads'];
  const detailLabel = (k) => (AL.isSuit(k) ? 'Plain parts & trims' : AL.usesBottomColour(k) ? 'Main colour' : ['womenshoes', 'menshoes'].includes(k) ? 'Leather & soles' : ['tote', 'crossbag', 'womenbag', 'menbag'].includes(k) ? 'Leather & trims' : 'Details & trims');
  const pieceEditor = (k, compact) => {
    const P = state.pieces[k];
    const plain = P.fill === 'plain';
    const fill = `<div class="seg" role="radiogroup" aria-label="Texture or plain colour"><button role="radio" data-kind="${k}" data-k="fill" data-v="texture" aria-checked="${!plain}">Texture</button><button role="radio" data-kind="${k}" data-k="fill" data-v="plain" aria-checked="${plain}">Plain colour</button></div>`;
    const quick = uniq(['#f4f1ea', '#151417', '#7a1f2b', '#1f2a44', '#c8a24a', '#2f6b3a', ...state.palette]);
    const sw = (key, cur) => compact ? '' : `<div class="inks">${quick.map((c) => `<button role="radio" data-kind="${k}" data-k="${key}" data-c="${c}" aria-checked="${cur.toLowerCase() === c}" title="${c}" style="background:${c}"></button>`).join('')}</div>`;
    const colIn = `<input type="color" data-kind="${k}" data-k="color" value="${P.color}" aria-label="Plain colour" title="Plain colour">`;
    const detIn = BEADS.includes(k) ? '' : `<input type="color" data-kind="${k}" data-k="detail" value="${P.detail}" aria-label="${detailLabel(k)}" title="${detailLabel(k)}">`;
    const bm = AL.usesBottomColour(k) && !plain ? `<div class="pe-row"><span>Texture</span><div class="seg">${AL.BOTTOM_MODES.map(([id, name]) => `<button role="radio" data-kind="${k}" data-k="bmode" data-v="${id}" aria-checked="${P.bmode === id}">${name}</button>`).join('')}</div></div>` : '';
    if (compact) {
      const bmc = bm ? `<div class="pe-row"><span>Texture</span><div class="seg">${AL.BOTTOM_MODES.map(([id, name]) => `<button role="radio" data-kind="${k}" data-k="bmode" data-v="${id}" aria-checked="${P.bmode === id}">${name}</button>`).join('')}</div></div>` : '';
      return `<div class="pe compact"><div class="pe-row">${fill}${plain ? colIn : ''}</div>` +
        (detIn ? `<div class="pe-row"><span>${detailLabel(k)}</span>${detIn}</div>` : '') + bmc + '</div>';
    }
    const colour = `<div class="pe-row${plain ? '' : ' dim'}"><span>Plain colour</span>${colIn}${sw('color', P.color)}</div>`;
    const detail = detIn ? `<div class="pe-row"><span>${detailLabel(k)}</span>${detIn}${sw('detail', P.detail)}</div>` : '';
    return `<div class="pe">${fill}${colour}${detail}${bm}</div>`;
  };
  const renderPieces = () => {
    if (state.garment !== 'outfit') $('#piece-editor').innerHTML = pieceEditor(state.garment, false);
    $('#outfit-opts').innerHTML = AL.OUTFIT_SLOTS.map((slot) => {
      const k = state.outfit[slot.id], on = k && k !== 'none';
      const vl = on && AL.variantsFor(k);
      const top = state.outfit.top;
      if (slot.id === 'bottom' && top && AL.isSuit(top)) return `<div class="slot off"><div class="slot-head"><b>${slot.name}</b><span class="slot-note">Comes with the suit</span></div></div>`;
      return `<div class="slot${on ? '' : ' off'}"><div class="slot-head"><b>${slot.name}</b><select data-slot="${slot.id}" aria-label="${slot.name}">${slot.opts.map(([id, name]) => `<option value="${id}"${k === id ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></div>` +
        (on ? (vl ? `<select data-kind="${k}" data-k="variant" aria-label="${slot.name} design">${vl.map(([id, name]) => `<option value="${id}"${state.variants[k] === id ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select>` : '') + pieceEditor(k, true) : '') + '</div>';
    }).join('');
  };
  const setPiece = (k, key, v, rerender = true) => {
    if (key === 'variant') state.variants[k] = v;
    else state.pieces[k][key] = v;
    if (rerender) renderColl();
    drawScene(); save();
  };
  $('#tab-style').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-kind]');
    if (!b) return;
    setPiece(b.dataset.kind, b.dataset.k, b.dataset.v || b.dataset.c);
  });
  $('#tab-style').addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('input[type=color][data-kind]')) setPiece(t.dataset.kind, t.dataset.k, t.value, false);
  });
  $('#tab-style').addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('select[data-slot]')) { state.outfit[t.dataset.slot] = t.value; renderPieces(); drawScene(); save(); return; }
    if (t.matches('select[data-kind]')) { setPiece(t.dataset.kind, 'variant', t.value); return; }
    if (t.matches('input[type=color][data-kind]')) { if (t.dataset.k === 'color' && state.pieces[t.dataset.kind].fill !== 'plain') state.pieces[t.dataset.kind].fill = 'plain'; renderColl(); drawScene(); save(); }
  });
  $('#form-pick').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.form = b.dataset.id;
    $$('#form-pick button').forEach((x) => x.setAttribute('aria-checked', x === b));
    drawScene(); save();
  });

  // panel tabs
  $('.ptabs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('.ptabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
    $$('.ptab').forEach((p) => { p.hidden = p.id !== 'tab-' + b.dataset.tab; });
  });

  // name / label
  const renderLabel = () => {
    const L = state.label;
    $('#label-show').checked = L.show;
    $('#label-opts').hidden = !L.show;
    $('#label-title').value = L.title;
    $('#label-title').placeholder = autoLabel().title;
    $('#label-greet').checked = L.greet;
    $('#label-greet').disabled = !autoLabel().sub;
    $$('#label-style button').forEach((b) => b.setAttribute('aria-checked', b.dataset.id === L.style));
    $$('#fonts button').forEach((b) => b.setAttribute('aria-checked', b.dataset.id === L.font));
    $('#print-opts').hidden = L.style !== 'print';
    const inks = uniq(['auto', '#ffffff', '#111111', ...state.palette]);
    if (L.color !== 'auto' && !inks.includes(L.color.toLowerCase())) inks.push(L.color);
    $('#print-colors').innerHTML = inks.map((c) => c === 'auto'
      ? `<button role="radio" data-c="auto" aria-checked="${L.color === 'auto'}" title="Best contrast" style="background:conic-gradient(${state.palette.join(',')})"><span style="background:#fffaf0;border-radius:6px;padding:2px 4px">Auto</span></button>`
      : `<button role="radio" data-c="${c}" aria-checked="${L.color.toLowerCase() === c}" title="${c}" style="background:${c}"></button>`).join('');
    $('#print-size').value = L.size;
    $('#print-size-out').textContent = L.size + '%';
    $('#print-outline').checked = L.outline;
  };
  $('#fonts').innerHTML = AL.FONTS.map((f) => `<button role="radio" data-id="${f.id}" style="font-family:'${f.family}', ${f.fallback};font-weight:${f.weight}">${esc(f.name)}</button>`).join('');
  $('#fonts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state.label.font = b.dataset.id; renderLabel(); render(); });
  $('#print-colors').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state.label.color = b.dataset.c; renderLabel(); render(); });
  $('#print-size').addEventListener('input', (e) => { state.label.size = +e.target.value; $('#print-size-out').textContent = state.label.size + '%'; render(); });
  $('#print-outline').addEventListener('change', (e) => { state.label.outline = e.target.checked; render(); });
  $('#label-show').addEventListener('change', (e) => { state.label.show = e.target.checked; renderLabel(); render(); });
  $('#label-title').addEventListener('input', (e) => { state.label.title = e.target.value; render(); });
  $('#label-greet').addEventListener('change', (e) => { state.label.greet = e.target.checked; render(); });
  $('#label-style').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state.label.style = b.dataset.id; renderLabel(); render(); });
  $('#btn-label-reset').onclick = () => { state.label.title = ''; renderLabel(); render(); };

  // ── turntable ──────────────────────────────────────────────────────
  let spinning = false, spinRaf = 0;
  const setAngle = (a) => { angle = a; drawScene(); };
  const stopSpin = () => { spinning = false; cancelAnimationFrame(spinRaf); $('#turn-spin').setAttribute('aria-pressed', 'false'); };
  const spinStep = () => { if (!spinning) return; setAngle(angle + 1.2); spinRaf = requestAnimationFrame(spinStep); };
  $('#turn-spin').onclick = () => { if (spinning) { stopSpin(); return; } spinning = true; $('#turn-spin').setAttribute('aria-pressed', 'true'); spinStep(); };
  $('#turn-front').onclick = () => { stopSpin(); setAngle(0); };
  $('#turn-back').onclick = () => { stopSpin(); setAngle(180); };
  $('#turn-angle').addEventListener('input', (e) => { stopSpin(); setAngle(+e.target.value); });
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    stopSpin();
    drag = { x: e.clientX, a: angle, id: e.pointerId };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
    $('#mock-hint').style.opacity = '0';
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const na = drag.a + ((e.clientX - drag.x) / (stage.clientWidth || 600)) * 300;
    cancelAnimationFrame(drag.raf);
    drag.raf = requestAnimationFrame(() => setAngle(na));
  });
  const endDrag = () => { drag = null; stage.classList.remove('dragging'); };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { setAngle(angle - 15); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setAngle(angle + 15); e.preventDefault(); }
  });

  // ── export ─────────────────────────────────────────────────────────
  const slug = () => { if (custom) return `ome-${(custom.name || 'my-cloth').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-cloth'}`; const a = atlasEntry(); return `ome-${a ? a.id + '-' : ''}${state.seed.toString(36)}`; };
  let saver = null;
  if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then((d) => { saver = d; }).catch(() => {});
  const saveFile = async (blob, name) => {
    if (saver) {
      try { await saver.save({ filename: name, data: blob }); toast('Saved ' + name); } catch (e) {
        const code = e && e.code;
        toast(code === 'declined' ? 'Download cancelled' : code === 'rate_limited' ? 'One moment — a save is already open' : code === 'host_unavailable' ? 'This app can’t save files — open the link in a browser' : 'Couldn’t save here — try Copy SVG code');
      }
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('Saved ' + name);
  };
  const loadImg = (src) => new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = rej; img.src = src; });
  const toBlob = (cv) => new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('blocked'))), 'image/png'));
  const texturePng = async (repeat) => {
    const OUT = 2048, tilePx = Math.round(OUT / repeat);
    const img = await loadImg(custom ? custom.url : AL.svgUrl(AL.buildTile(state, tilePx).svg));
    const cv = document.createElement('canvas');
    cv.width = cv.height = OUT;
    const ctx = cv.getContext('2d');
    for (let y = 0; y < repeat; y++) for (let x = 0; x < repeat; x++) ctx.drawImage(img, x * tilePx, y * tilePx, tilePx, tilePx);
    return toBlob(cv);
  };
  let engOff = null, offTexKey = '';
  const product3dPng = async (kind, ang) => {
    const W = 1600, H = 1920;
    if (!engOff) engOff = AL.G3.create(Object.assign(document.createElement('canvas'), { width: W, height: H }));
    if (offTexKey !== tileKey) { await new Promise((res) => loadTex(engOff, res)); offTexKey = tileKey; }
    const built = AL.build3D(kind, opts3d());
    engOff.setScene(built.parts);
    const glcan = engOff.gl.canvas;
    engOff.draw(ang, viewFor(engOff, built.frame, W / H), false);
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const gr = ctx.createRadialGradient(W / 2, H * 0.38, 0, W / 2, H * 0.38, H * 0.8);
    gr.addColorStop(0, '#f3ede2'); gr.addColorStop(1, '#d9cfbc');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(glcan, 0, 0, W, H);
    const L = labelNow();
    if (L.show && L.title) {
      const f = AL.font(L.font);
      try { await document.fonts.load(`${f.weight} 40px "${f.family}"`); } catch (e) {}
      ctx.font = `${f.weight} 52px "${f.family}", ${f.fallback}`;
      const tw = Math.max(ctx.measureText(L.title).width, L.sub ? 300 : 0) + 90, th = L.sub ? 150 : 104;
      const x = 60, y = H - th - 60;
      ctx.fillStyle = '#f7f1e4'; ctx.strokeStyle = '#1b1712'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, tw, th, 22) : ctx.rect(x, y, tw, th); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1712'; ctx.textAlign = 'center';
      ctx.fillText(L.title, x + tw / 2, y + 70);
      if (L.sub) { ctx.font = 'italic 34px Fraunces, Georgia, serif'; ctx.fillText(L.sub, x + tw / 2, y + 120); }
    }
    return toBlob(cv);
  };
  const productPng = async (kind, ang) => {
    if (use3d()) return product3dPng(kind, ang);
    const W = 1600, H = 1920, texts = [];
    const svg = AL.buildMockup(kind, tileUrl(), zoom * 0.5, state.palette, sceneOpts(), ang, W, texts);
    const img = await loadImg(AL.svgUrl(svg));
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    await AL.drawTexts(ctx, texts, W / 600);
    return toBlob(cv);
  };
  // minimal ZIP writer (stored, no compression) — keeps the app dependency-free
  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const makeZip = (files) => {
    const enc = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(12, 33, true); lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
      lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, f.data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint16(14, 33, true); ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + size;
    }
    const cdSize = central.reduce((n, b) => n + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  };
  const busy = (on, frac = 0) => { $('#dl-progress').hidden = !on; $('#dl-bar').style.width = `${Math.round(frac * 100)}%`; $('#exp-picked').disabled = on; };
  const guard = async (fn) => { try { await fn(); } catch (e) { toast('This browser blocked the export — try Tile · SVG'); busy(false); } };

  const tileSvg = () => (custom ? `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><image href="${custom.url}" width="512" height="512"/></svg>` : AL.buildTile(state).svg);
  $('#exp-svg').onclick = () => saveFile(new Blob([tileSvg()], { type: 'image/svg+xml' }), `${slug()}-tile.svg`);
  $('#exp-png').onclick = () => guard(async () => saveFile(await texturePng(1), `${slug()}-tile.png`));
  $('#exp-fabric').onclick = () => guard(async () => saveFile(await texturePng(3), `${slug()}-fabric.png`));
  $('#exp-copy').onclick = () => copy(tileSvg(), 'SVG code copied — paste into Figma');
  $('#exp-share').onclick = () => (custom ? toast('Uploaded cloths can’t go in a link — download the tile instead') : copy(location.href.split('#')[0] + '#design-' + encode(state), 'Share link copied'));
  $('#exp-mock').onclick = () => guard(async () => saveFile(await productPng(state.garment, angle), `${slug()}-${state.garment}.png`));

  const PRODUCTS = AL.GARMENTS;
  let picked = new Set(['outfit']);
  const renderPicks = () => {
    $('#picks').innerHTML = AL.CATEGORIES.map((c) => {
      const ids = c.items.map((x) => x[0]);
      const all = ids.every((id) => picked.has(id));
      return `<div class="pick-cat"><div class="pick-cat-head"><span>${esc(c.name)}</span>${ids.length > 1 ? `<button class="link" data-cat="${c.id}">${all ? 'Clear' : 'All ' + esc(c.name.toLowerCase())}</button>` : ''}</div>` +
        `<div class="picks-row">${c.items.map(([id, name]) => `<button data-id="${id}" aria-pressed="${picked.has(id)}">${esc(name)}</button>`).join('')}</div></div>`;
    }).join('');
    const tex = $('#pick-texture').checked, n = picked.size + (tex ? 1 : 0);
    $('#exp-picked').textContent = n === 0 ? 'Pick something first' : picked.size === 1 && !tex ? 'Download selected · PNG' : `Download ${picked.size} piece${picked.size === 1 ? '' : 's'} · ZIP`;
    $('#exp-picked').disabled = n === 0;
  };
  $('#picks').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.cat) {
      const ids = AL.CATEGORIES.find((c) => c.id === b.dataset.cat).items.map((x) => x[0]);
      const all = ids.every((id) => picked.has(id));
      ids.forEach((id) => (all ? picked.delete(id) : picked.add(id)));
    } else { const id = b.dataset.id; picked.has(id) ? picked.delete(id) : picked.add(id); }
    renderPicks();
  });
  const openDownloads = () => {
    $$('.ptabs button').forEach((x) => x.setAttribute('aria-selected', x.dataset.tab === 'download'));
    $$('.ptab').forEach((p) => { p.hidden = p.id !== 'tab-download'; });
    setTimeout(() => $('#tab-download').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  $('#open-picks').onclick = openDownloads;
  $$('[data-goto-download]').forEach((a) => a.addEventListener('click', () => setTimeout(openDownloads, 120)));
  $('#pick-all').onclick = () => { picked = new Set(PRODUCTS.map((g) => g.id)); renderPicks(); };
  $('#pick-none').onclick = () => { picked.clear(); renderPicks(); };
  $('#pick-texture').addEventListener('change', renderPicks);
  $('#exp-picked').onclick = () => guard(async () => {
    const list = PRODUCTS.filter((g) => picked.has(g.id));
    const withTex = $('#pick-texture').checked;
    if (!list.length && !withTex) return;
    const angFor = (id) => (id === state.garment ? angle : defaultAngle(id));
    if (list.length === 1 && !withTex) {
      busy(true, 0.5);
      const blob = await productPng(list[0].id, angFor(list[0].id));
      busy(false);
      saveFile(blob, `${slug()}-${list[0].id}.png`);
      return;
    }
    const files = [], total = list.length + (withTex ? 2 : 0);
    let done = 0;
    busy(true, 0);
    const add = async (name, blob) => { files.push({ name, data: new Uint8Array(await blob.arrayBuffer()) }); busy(true, ++done / total); };
    for (const g of list) await add(`${slug()}-${g.id}.png`, await productPng(g.id, angFor(g.id)));
    if (withTex) { await add(`${slug()}-tile.svg`, new Blob([tileSvg()])); await add(`${slug()}-tile.png`, await texturePng(1)); }
    busy(false);
    saveFile(makeZip(files), `${slug()}-collection.zip`);
  });

  // ── atlas ──────────────────────────────────────────────────────────
  let region = 'all';
  $('#regions').innerHTML = AL.REGIONS.map((r) => `<button role="tab" data-id="${r.id}" aria-selected="${r.id === region}">${r.name}</button>`).join('');
  const renderAtlas = () => {
    const q = $('#search').value.trim().toLowerCase();
    const list = AL.ATLAS.filter((a) => (region === 'all' || a.region === region) &&
      (!q || [a.people, a.country, a.place, a.language, a.cloth.name, a.phrase].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => a.country.localeCompare(b.country));
    $('#atlas-empty').hidden = list.length > 0;
    $('#atlas-count').textContent = `${list.length} ${list.length === 1 ? 'culture' : 'cultures'} · all 54 African countries covered`;
    $('#atlas-grid').innerHTML = list.map((a) => `
      <article class="card">
        <div class="swatch" style="background-image:url(&quot;${thumbFor(a)}&quot;)" role="img" aria-label="Pattern inspired by ${esc(a.cloth.name)}"></div>
        <div class="body">
          <div class="meta"><span>${esc(a.country)}</span><span>${a.region === 'nigeria' ? 'Nigeria’s many peoples' : esc(AL.REGIONS.find((r) => r.id === a.region).name)}</span></div>
          <div><h3>${esc(a.people)}</h3><div class="place">${esc(a.place)}</div></div>
          <div class="phrase"><div class="lang">${esc(a.language)}</div><div class="say">${esc(a.phrase)}</div><div class="means">${esc(a.meaning)}</div></div>
          <p>${esc(a.culture)}</p>
          <div class="cloth"><b>${esc(a.cloth.name)}</b><p>${esc(a.cloth.text)}</p></div>
          <button class="btn ghost open" data-open="${a.id}">Open in Studio</button>
        </div>
      </article>`).join('');
  };
  $('#regions').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    region = b.dataset.id;
    $$('#regions button').forEach((x) => x.setAttribute('aria-selected', x === b));
    renderAtlas();
  });
  $('#search').addEventListener('input', renderAtlas);
  $('#atlas-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openPreset(b.dataset.open, 'studio'); });

  const applyPreset = (a, extra = {}) => {
    custom = null;
    const keep = { garment: state.garment, label: { ...state.label, title: '' }, variants: state.variants, base: state.base, base2: state.base2, bmode: state.bmode, form: state.form, outfit: state.outfit, pieces: state.pieces, view3d: state.view3d };
    state = sanitize({ ...a.preset, seed: AL.hash(a.id), origin: a.id, ...keep, ...extra, customId: null });
    renderAll();
    renderCustom();
  };
  const openPreset = (id, to) => {
    const a = AL.ATLAS.find((x) => x.id === id);
    if (!a) return;
    applyPreset(a);
    location.hash = to;
    toast(`${a.cloth.name} loaded — make it your own`);
  };

  // ── your own cloths (upload a photo) ───────────────────────────────
  const LIB_KEY = 'ome-cloths';
  const readLib = () => { try { return JSON.parse(localStorage.getItem(LIB_KEY) || '[]'); } catch (e) { return []; } };
  const writeLib = (list) => { localStorage.setItem(LIB_KEY, JSON.stringify(list)); };
  let pendingCustom = null;

  const useCustom = (c) => {
    custom = c;
    if (c.palette) state.palette = c.palette.slice();
    state.customId = c.saved ? c.id : null;
    renderAll();
    renderCustom();
  };
  function leaveCustom() {
    if (!custom) return;
    custom = null;
    state.customId = null;
    renderOrigin();
    renderCustom();
  }
  const renderCustom = () => {
    const on = $('#custom-on');
    if (custom) {
      on.hidden = false;
      on.innerHTML = `<span class="cs" style="background-image:url(&quot;${custom.url}&quot;)"></span><div><b>${esc(custom.name || 'Your uploaded cloth')}</b><small>${esc([custom.people, custom.country].filter(Boolean).join(' · ') || (custom.saved ? 'Saved' : 'Not saved'))}</small></div><button class="link" id="leave-custom">Back to the pattern designer</button>`;
      $('#leave-custom').onclick = () => { leaveCustom(); render(); toast('Back to the pattern designer'); };
    } else on.hidden = true;
    const lib = readLib();
    $('#my-cloths-wrap').hidden = !lib.length;
    $('#my-cloths').innerHTML = lib.map((c) => `<button class="my-cloth" data-id="${esc(c.id)}" aria-pressed="${!!custom && custom.id === c.id}" style="background-image:url(&quot;${c.url}&quot;)" title="${esc(c.name || 'My cloth')}"><span>${esc(c.name || c.people || 'My cloth')}</span><i data-del="${esc(c.id)}" role="button" aria-label="Remove ${esc(c.name || 'this cloth')}">×</i></button>`).join('');
    renderTexChip();
  };
  $('#my-cloths').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation();
      const list = readLib().filter((c) => c.id !== del.dataset.del);
      try { writeLib(list); } catch (err) {}
      if (custom && custom.id === del.dataset.del) leaveCustom();
      renderCustom(); render();
      toast('Removed from your cloths');
      return;
    }
    const b = e.target.closest('[data-id]');
    if (!b) return;
    const c = readLib().find((x) => x.id === b.dataset.id);
    if (c) { useCustom({ ...c, saved: true }); toast(`${c.name || 'Your cloth'} is on`); }
  });

  // pick the main colours of the cloth so trims, beads and prints match it
  const paletteFrom = (canvas) => {
    const n = 48, c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d');
    x.drawImage(canvas, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n).data, buckets = new Map();
    for (let i = 0; i < d.length; i += 4) {
      const k = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4);
      const b = buckets.get(k) || { n: 0, r: 0, g: 0, b: 0 };
      b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2];
      buckets.set(k, b);
    }
    const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const list = [...buckets.values()].sort((a, b) => b.n - a.n).map((b) => [b.r / b.n, b.g / b.n, b.b / b.n]);
    const out = [];
    for (const c2 of list) {
      if (out.every((o) => Math.hypot(o[0] - c2[0], o[1] - c2[1], o[2] - c2[2]) > 48)) out.push(c2);
      if (out.length === 5) break;
    }
    while (out.length < 5) { const b = out[out.length - 1] || [128, 128, 128]; out.push(b.map((v, i) => (out.length % 2 ? v * 0.55 : 255 - (255 - v) * 0.5))); }
    return out.map((c2) => hex(...c2));
  };

  // turn a square of the photo into a repeating tile
  const makeTile = (img, sx, sy, sw, mode) => {
    const N = 512, c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d');
    if (mode === 'mirror') {
      const h = N / 2;
      [[1, 1, 0, 0], [-1, 1, N, 0], [1, -1, 0, N], [-1, -1, N, N]].forEach(([a, b, tx, ty]) => { x.save(); x.translate(tx, ty); x.scale(a, b); x.drawImage(img, sx, sy, sw, sw, 0, 0, h, h); x.restore(); });
      return c;
    }
    x.drawImage(img, sx, sy, sw, sw, 0, 0, N, N);
    if (mode !== 'blend') return c;
    // seamless: a half-shifted copy underneath, the original on top with feathered edges
    const base = document.createElement('canvas');
    base.width = base.height = N;
    const b = base.getContext('2d');
    for (const [dx, dy] of [[-N / 2, -N / 2], [N / 2, -N / 2], [-N / 2, N / 2], [N / 2, N / 2]]) b.drawImage(c, dx, dy);
    const m = document.createElement('canvas');
    m.width = m.height = N;
    const mc = m.getContext('2d');
    mc.drawImage(c, 0, 0);
    mc.globalCompositeOperation = 'destination-in';
    const f = 0.24;
    for (const vertical of [false, true]) {
      const g = vertical ? mc.createLinearGradient(0, 0, 0, N) : mc.createLinearGradient(0, 0, N, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(f, 'rgba(0,0,0,1)'); g.addColorStop(1 - f, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      mc.fillStyle = g; mc.fillRect(0, 0, N, N);
    }
    b.drawImage(m, 0, 0);
    return base;
  };

  // crop dialog
  const cropModal = $('#crop-modal'), saveModal = $('#save-modal');
  const cropCanvas = $('#crop-canvas'), cropBox = $('#crop-box');
  let photo = null, crop = { x: 0, y: 0, s: 0 }, cropMode = 'blend', prevT = 0;
  const showModal = (d) => { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } };
  const closeModal = (d) => { try { d.close(); } catch (e) { d.removeAttribute('open'); } };
  const layoutBox = () => {
    const k = cropCanvas.clientWidth / cropCanvas.width;
    Object.assign(cropBox.style, { left: crop.x * k + 'px', top: crop.y * k + 'px', width: crop.s * k + 'px', height: crop.s * k + 'px' });
    clearTimeout(prevT);
    prevT = setTimeout(() => { $('#crop-preview').style.backgroundImage = `url("${makeTile(cropCanvas, crop.x, crop.y, crop.s, cropMode).toDataURL('image/jpeg', 0.8)}")`; }, 60);
  };
  const setCropSize = (pct) => {
    const W = cropCanvas.width, H = cropCanvas.height, cx = crop.x + crop.s / 2, cy = crop.y + crop.s / 2;
    crop.s = Math.max(24, Math.round((Math.min(W, H) * pct) / 100));
    crop.x = Math.min(W - crop.s, Math.max(0, cx - crop.s / 2));
    crop.y = Math.min(H - crop.s, Math.max(0, cy - crop.s / 2));
    $('#crop-size-out').textContent = pct + '%';
    layoutBox();
  };
  const openCrop = (img) => {
    photo = img;
    const max = 1400, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    cropCanvas.width = Math.round(img.naturalWidth * sc);
    cropCanvas.height = Math.round(img.naturalHeight * sc);
    cropCanvas.getContext('2d').drawImage(img, 0, 0, cropCanvas.width, cropCanvas.height);
    crop = { x: cropCanvas.width / 2, y: cropCanvas.height / 2, s: 0 };
    showModal(cropModal);
    requestAnimationFrame(() => setCropSize(+$('#crop-size').value));
  };
  // labels open the picker natively; Enter/Space on them too
  $$('.upload-btn').forEach((l) => l.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#file-in').click(); } }));
  const takeFile = (f) => {
    if (!f) return;
    if (f.type && !/^image\//.test(f.type)) { toast('Please choose a photo (JPG, PNG or WebP)'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => openCrop(img);
      img.onerror = () => toast('That photo could not be opened — try a JPG or PNG');
      img.src = reader.result;
    };
    reader.onerror = () => toast('That photo could not be read');
    reader.readAsDataURL(f);
  };
  $('#file-in').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    takeFile(f);
    e.target.value = '';
  });
  // drag a photo onto the cloth preview
  const frame = $('.cloth-frame');
  frame.addEventListener('dragover', (e) => { e.preventDefault(); frame.classList.add('drop'); });
  frame.addEventListener('dragleave', () => frame.classList.remove('drop'));
  frame.addEventListener('drop', (e) => { e.preventDefault(); frame.classList.remove('drop'); takeFile(e.dataTransfer.files && e.dataTransfer.files[0]); });
  $('#crop-size').addEventListener('input', (e) => setCropSize(+e.target.value));
  $('#crop-mode').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    cropMode = b.dataset.id;
    $$('#crop-mode button').forEach((x) => x.setAttribute('aria-checked', x === b));
    layoutBox();
  });
  let cdrag = null;
  cropBox.addEventListener('pointerdown', (e) => { cdrag = { x: e.clientX, y: e.clientY, cx: crop.x, cy: crop.y }; cropBox.setPointerCapture(e.pointerId); });
  cropBox.addEventListener('pointermove', (e) => {
    if (!cdrag) return;
    const k = cropCanvas.width / cropCanvas.clientWidth;
    crop.x = Math.min(cropCanvas.width - crop.s, Math.max(0, cdrag.cx + (e.clientX - cdrag.x) * k));
    crop.y = Math.min(cropCanvas.height - crop.s, Math.max(0, cdrag.cy + (e.clientY - cdrag.y) * k));
    layoutBox();
  });
  cropBox.addEventListener('pointerup', () => { cdrag = null; });
  $('#crop-stage').addEventListener('click', (e) => {
    if (e.target === cropBox) return;
    const r = cropCanvas.getBoundingClientRect(), k = cropCanvas.width / r.width;
    crop.x = Math.min(cropCanvas.width - crop.s, Math.max(0, (e.clientX - r.left) * k - crop.s / 2));
    crop.y = Math.min(cropCanvas.height - crop.s, Math.max(0, (e.clientY - r.top) * k - crop.s / 2));
    layoutBox();
  });
  window.addEventListener('resize', () => { if (cropModal.open) layoutBox(); });
  $('#crop-cancel').onclick = () => closeModal(cropModal);
  $('#crop-use').onclick = () => {
    const tile = makeTile(cropCanvas, crop.x, crop.y, crop.s, cropMode);
    pendingCustom = { id: 'c' + Date.now().toString(36), name: '', people: '', country: '', url: tile.toDataURL('image/jpeg', 0.88), palette: paletteFrom(tile), saved: false };
    closeModal(cropModal);
    useCustom(pendingCustom);
    $('#save-sw').style.backgroundImage = `url("${pendingCustom.url}")`;
    ['#save-name', '#save-people', '#save-country'].forEach((id) => { $(id).value = ''; });
    showModal(saveModal);
  };
  $('#save-no').onclick = () => { closeModal(saveModal); toast('Trying it on — not saved'); };
  $('#save-yes').onclick = () => {
    const c = pendingCustom;
    if (!c) return closeModal(saveModal);
    c.name = $('#save-name').value.trim();
    c.people = $('#save-people').value.trim();
    c.country = $('#save-country').value.trim();
    c.saved = true;
    try {
      writeLib([{ id: c.id, name: c.name, people: c.people, country: c.country, url: c.url, palette: c.palette }, ...readLib().filter((x) => x.id !== c.id)]);
      state.customId = c.id;
      toast(`${c.name || 'Your cloth'} saved to your textiles`);
    } catch (err) {
      c.saved = false;
      toast('Storage is full — remove an older cloth and try again');
    }
    closeModal(saveModal);
    useCustom(c);
  };

  // ── upload your own piece: beads, shoes, wrapper, bag, gele, clothes ──
  const pieceModal = $('#piece-modal'), pieceIn = $('#piece-in'), pcv = $('#piece-canvas');
  let pieceSrc = null, pieceOut = null;
  $('#piece-kind').innerHTML = AL.UPLOAD_KINDS.map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join('');
  // cut out a plain background: flood-fill from the edges through pixels close to the edge colour
  const cutOut = (img, tol) => {
    const MAX = 640, sc = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const W = Math.max(1, Math.round(img.naturalWidth * sc)), H = Math.max(1, Math.round(img.naturalHeight * sc));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
    const id = x.getImageData(0, 0, W, H), d = id.data;
    const edgeAlpha = [0, W - 1, (H - 1) * W, H * W - 1].map((i) => d[i * 4 + 3]);
    if (tol > 0 && Math.max(...edgeAlpha) > 200) {
      // the edge colour: median of the border pixels
      const border = [];
      for (let i = 0; i < W; i += 2) border.push(i, (H - 1) * W + i);
      for (let j = 0; j < H; j += 2) border.push(j * W, j * W + W - 1);
      const ch = (k) => border.map((i) => d[i * 4 + k]).sort((a, b) => a - b)[border.length >> 1];
      const bg = [ch(0), ch(1), ch(2)];
      const T = tol * 2.2;
      const dist = (i) => Math.abs(d[i * 4] - bg[0]) + Math.abs(d[i * 4 + 1] - bg[1]) + Math.abs(d[i * 4 + 2] - bg[2]);
      const seen = new Uint8Array(W * H), stack = [];
      for (const i of border) if (!seen[i] && dist(i) < T) { seen[i] = 1; stack.push(i); }
      while (stack.length) {
        const i = stack.pop(), px = i % W, py = (i / W) | 0;
        d[i * 4 + 3] = 0;
        for (const n of [px > 0 ? i - 1 : -1, px < W - 1 ? i + 1 : -1, py > 0 ? i - W : -1, py < H - 1 ? i + W : -1]) {
          if (n >= 0 && !seen[n] && dist(n) < T) { seen[n] = 1; stack.push(n); }
        }
      }
      // soften the cut edge a little
      for (let i = 0; i < W * H; i++) {
        if (!d[i * 4 + 3]) continue;
        const px = i % W, py = (i / W) | 0;
        const near = (px > 0 && !d[(i - 1) * 4 + 3]) || (px < W - 1 && !d[(i + 1) * 4 + 3]) || (py > 0 && !d[(i - W) * 4 + 3]) || (py < H - 1 && !d[(i + W) * 4 + 3]);
        if (near) d[i * 4 + 3] = dist(i) < T * 1.6 ? 110 : 200;
      }
      x.putImageData(id, 0, 0);
    }
    // trim to what is left
    let mnx = W, mny = H, mxx = -1, mxy = -1;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40) { if (i < mnx) mnx = i; if (i > mxx) mxx = i; if (j < mny) mny = j; if (j > mxy) mxy = j; }
    if (mxx < 0) return null;
    const out = document.createElement('canvas'); out.width = mxx - mnx + 1; out.height = mxy - mny + 1;
    out.getContext('2d').drawImage(c, mnx, mny, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  };
  const drawPiecePreview = () => {
    if (!pieceSrc) return;
    pieceOut = cutOut(pieceSrc, +$('#piece-tol').value);
    const x = pcv.getContext('2d');
    x.clearRect(0, 0, pcv.width, pcv.height);
    if (!pieceOut) return;
    const sc = Math.min((pcv.width - 24) / pieceOut.width, (pcv.height - 24) / pieceOut.height);
    const w = pieceOut.width * sc, h = pieceOut.height * sc;
    x.drawImage(pieceOut, (pcv.width - w) / 2, (pcv.height - h) / 2, w, h);
  };
  const renderMine = () => {
    $('#mine-list').innerHTML = AL.USER.length ? `<span class="hint" style="width:100%">Your pieces on this device:</span>` + AL.USER.map((u) =>
      `<span class="chip"><img src="${u.src}" alt="">${esc(u.name)} <small class="hint">· ${esc((AL.UPLOAD_KINDS.find((k) => k[0] === u.kind) || ['', ''])[1])}</small><button type="button" data-del="${u.id}" aria-label="Remove ${esc(u.name)}" title="Remove">×</button></span>`).join('') : '';
  };
  const writePieces = () => {
    try { localStorage.setItem(PIECES_KEY, JSON.stringify(AL.USER)); return true; } catch (e) { return false; }
  };
  const refreshAfterPieces = () => {
    state.variants = sanitize(state).variants;
    renderNav(); renderPieces(); drawScene(); save();
    if (view === 'home') drawHero();
  };
  const openPiece = (file) => {
    if (!file || !/^image\//.test(file.type)) { toast('Please choose a photo (JPG or PNG).'); return; }
    const rd = new FileReader();
    rd.onload = () => {
      const im = new Image();
      im.onload = () => {
        pieceSrc = im;
        const k = AL.UPLOAD_KINDS.some((x) => x[0] === state.garment) ? state.garment : 'necklace';
        $('#piece-kind').value = k;
        $('#piece-name').value = (file.name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').slice(0, 36);
        renderMine();
        drawPiecePreview();
        if (!pieceModal.open) pieceModal.showModal();
      };
      im.onerror = () => toast('That photo could not be opened. Try a JPG or PNG.');
      im.src = rd.result;
    };
    rd.readAsDataURL(file);
  };
  pieceIn.addEventListener('change', () => { openPiece(pieceIn.files[0]); pieceIn.value = ''; });
  $('#piece-tol').addEventListener('input', () => { $('#piece-tol-out').textContent = $('#piece-tol').value; drawPiecePreview(); });
  $('#piece-cancel').addEventListener('click', () => pieceModal.close());
  $('#piece-save').addEventListener('click', () => {
    if (!pieceOut) { toast('Nothing left after removing the background — slide it left a little.'); return; }
    // keep it light: at most 512px on the long side, PNG to keep the cut-out
    const sc = Math.min(1, 512 / Math.max(pieceOut.width, pieceOut.height));
    const c = document.createElement('canvas'); c.width = Math.round(pieceOut.width * sc); c.height = Math.round(pieceOut.height * sc);
    c.getContext('2d').drawImage(pieceOut, 0, 0, c.width, c.height);
    const kind = $('#piece-kind').value;
    const u = { id: 'p' + Date.now().toString(36), kind, name: ($('#piece-name').value || 'My piece').trim().slice(0, 36), src: c.toDataURL('image/png'), ar: c.width / c.height };
    AL.USER.push(u);
    if (!writePieces()) {
      AL.USER.pop();
      toast('This device is out of space for photos. Remove a piece you no longer need, then try again.');
      renderMine();
      return;
    }
    loadUserImg(u, () => { drawScene(); if (view === 'home') renderHero(); });
    state.garment = kind;
    state.variants[kind] = 'u:' + u.id;
    pieceModal.close();
    if (view !== 'collection') location.hash = '#collection';
    refreshAfterPieces();
    toast(`★ ${u.name} added to ${(AL.UPLOAD_KINDS.find((k) => k[0] === kind) || ['', 'the collection'])[1]}`);
  });
  $('#mine-list').addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-del]');
    if (!b) return;
    const u = AL.USER.find((x) => x.id === b.dataset.del);
    if (!u) return;
    AL.USER = AL.USER.filter((x) => x !== u);
    writePieces();
    userImgs.delete(u.id);
    if (eng && eng.forgetPhoto) eng.forgetPhoto(u.id);
    renderMine();
    refreshAfterPieces();
    toast(`${u.name} removed`);
  });
  // let people manage their pieces straight from the design list
  $('#vcount').addEventListener('click', (ev) => { if (ev.target.closest('[data-mine]')) { pieceSrc = null; pieceOut = null; pcv.getContext('2d').clearRect(0, 0, pcv.width, pcv.height); renderMine(); pieceModal.showModal(); } });

  // ── routing ────────────────────────────────────────────────────────
  const VIEWS = ['home', 'studio', 'collection', 'atlas', 'about'];
  const route = () => {
    let h = location.hash.slice(1);
    if (h.startsWith('design-')) {
      try { state = sanitize(decode(h.slice(7))); renderAll(); toast('Shared design loaded'); } catch (e) { toast('That share link looks broken'); }
      history.replaceState(null, '', '#studio');
      h = 'studio';
    }
    view = VIEWS.includes(h) ? h : 'home';
    $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'view-' + view));
    $$('.tabs a').forEach((a) => (a.dataset.view === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    stopSpin();
    if (view === 'home') { startHero(); drawSteps(); } else cancelAnimationFrame(heroRaf);
    if (view === 'studio') drawCloth();
    if (view === 'collection') { defsKey = ''; drawScene(); renderTexChip(); }
    if (view === 'atlas' && !$('#atlas-grid').children.length) renderAtlas();
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', route);

  const renderAll = () => { renderSwatches(); renderMotifs(); renderLayouts(); renderSliders(); renderOrigin(); renderColl(); renderPicks(); render(); };

  // ── boot ───────────────────────────────────────────────────────────
  teeth();
  setDecor();
  load();
  if (state.customId) { const c = readLib().find((x) => x.id === state.customId); if (c) custom = { ...c, saved: true }; }
  renderAll();
  renderCustom();
  renderSearch();
  route();
}

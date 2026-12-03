/* OME — motif library
 * Every motif draws inside a 100 × 100 cell and receives:
 *   fg  – main ink, fg2 – second ink, bg – cell ground, sw – line weight
 * Motifs are original geometric abstractions inspired by African textile
 * vocabularies. They are not copies of sacred or society-owned signs.
 */
(function () {
  const AL = (window.AL = window.AL || {});
  const f = (n) => +n.toFixed(2);
  const M = [];
  const def = (id, name, fn) => M.push({ id, name, fn });

  def('rings', 'Eleko rings', ({ fg, fg2, sw }) =>
    `<g fill="none" stroke-width="${sw}"><circle cx="50" cy="50" r="38" stroke="${fg}"/><circle cx="50" cy="50" r="24" stroke="${fg2}"/><circle cx="50" cy="50" r="10" stroke="${fg}"/></g><circle cx="50" cy="50" r="3.5" fill="${fg2}"/>`);

  def('spiral', 'Spiral', ({ fg, sw }) => {
    let d = '';
    const T = Math.PI * 7, N = 140;
    for (let k = 0; k <= N; k++) {
      const t = (k / N) * T, r = 3 + 36 * (k / N);
      d += (k ? 'L' : 'M') + f(50 + r * Math.cos(t)) + ' ' + f(50 + r * Math.sin(t));
    }
    return `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round"/>`;
  });

  def('stripes', 'Warp stripes', ({ fg, fg2, sw }) =>
    [10, 30, 50, 70, 90].map((x, i) =>
      `<line x1="${x}" y1="0" x2="${x}" y2="100" stroke="${i % 2 ? fg2 : fg}" stroke-width="${f(sw * (i % 2 ? 0.6 : 1.3))}"/>`).join(''));

  def('zigzag', 'Zigzag', ({ fg, fg2, sw }) =>
    [22, 50, 78].map((y, i) => {
      const pts = [];
      for (let k = 0; k <= 6; k++) pts.push(f((k * 100) / 6) + ',' + (y + (k % 2 ? -9 : 9)));
      return `<polyline points="${pts.join(' ')}" fill="none" stroke="${i === 1 ? fg2 : fg}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join(''));

  def('chevron', 'Chevron', ({ fg, fg2, sw }) =>
    [6, 28, 50, 72].map((y, i) =>
      `<polyline points="6,${y} 50,${y + 22} 94,${y}" fill="none" stroke="${i % 2 ? fg2 : fg}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`).join(''));

  def('diamond', 'Lozenge', ({ fg, fg2, sw }) =>
    [42, 28, 14].map((r, i) =>
      `<polygon points="50,${50 - r} ${50 + r},50 50,${50 + r} ${50 - r},50" fill="${i === 2 ? fg2 : 'none'}" stroke="${i === 1 ? fg2 : fg}" stroke-width="${sw}" stroke-linejoin="round"/>`).join(''));

  def('checks', 'Checks', ({ fg, fg2 }) => {
    let s = '';
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      if ((a + b) % 2 === 0) s += `<rect x="${a * 25}" y="${b * 25}" width="25" height="25" fill="${fg}"/>`;
      else s += `<rect x="${a * 25 + 9}" y="${b * 25 + 9}" width="7" height="7" fill="${fg2}"/>`;
    }
    return s;
  });

  def('cross', 'Cross & seeds', ({ fg, fg2, bg, sw }) =>
    `<path d="M50 14V86M14 50H86" stroke="${fg}" stroke-width="${f(sw * 1.6)}" stroke-linecap="round"/>` +
    [[22, 22], [78, 22], [22, 78], [78, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${fg2}"/>`).join('') +
    `<circle cx="50" cy="50" r="9" fill="${bg}" stroke="${fg}" stroke-width="${f(sw * 0.8)}"/>`);

  def('dots', 'Oniko ties', ({ fg, fg2, sw }) => {
    let s = '';
    for (const x of [18, 50, 82]) for (const y of [18, 50, 82])
      s += `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${fg}" stroke-width="${f(sw * 0.8)}"/><circle cx="${x}" cy="${y}" r="3.2" fill="${fg2}"/>`;
    return s;
  });

  def('triangles', 'Sawtooth', ({ fg, fg2 }) => {
    let s = '';
    for (let k = 0; k < 4; k++) {
      const x = k * 25;
      s += `<polygon points="${x},46 ${x + 12.5},10 ${x + 25},46" fill="${fg}"/>`;
      s += `<polygon points="${x + 12.5},54 ${x + 37.5},54 ${x + 25},90" fill="${fg2}"/>`;
    }
    s += `<polygon points="-12.5,54 12.5,54 0,90" fill="${fg2}"/>`;
    return s;
  });

  def('ladder', 'Ladder', ({ fg, fg2, sw }) =>
    `<path d="M24 0V100M76 0V100" stroke="${fg}" stroke-width="${f(sw * 1.3)}"/>` +
    [10, 30, 50, 70, 90].map((y) => `<line x1="24" y1="${y}" x2="76" y2="${y}" stroke="${fg2}" stroke-width="${sw}"/>`).join(''));

  def('maze', 'Interlace', ({ fg, sw }) =>
    `<path d="M10 10H90V90H22V22H78V78H34V34H66V66H46V46H56" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linejoin="miter" stroke-linecap="square"/>`);

  def('stepped', 'Stepped house', ({ fg, fg2, sw }) =>
    `<polygon points="8,92 8,70 24,70 24,50 38,50 38,22 62,22 62,50 76,50 76,70 92,70 92,92" fill="${fg2}" stroke="${fg}" stroke-width="${f(sw * 1.2)}" stroke-linejoin="miter"/>` +
    `<rect x="44" y="62" width="12" height="30" fill="${fg}"/>`);

  def('sun', 'Sun', ({ fg, fg2, sw }) => {
    let s = `<circle cx="50" cy="50" r="14" fill="${fg}"/>`;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      s += `<line x1="${f(50 + 22 * Math.cos(a))}" y1="${f(50 + 22 * Math.sin(a))}" x2="${f(50 + 40 * Math.cos(a))}" y2="${f(50 + 40 * Math.sin(a))}" stroke="${fg2}" stroke-width="${sw}" stroke-linecap="round"/>`;
    }
    return s;
  });

  def('leaf', 'Leaf', ({ fg, fg2, sw }) => {
    let s = `<path d="M50 8C80 30 80 70 50 92C20 70 20 30 50 8Z" fill="none" stroke="${fg}" stroke-width="${sw}"/><line x1="50" y1="14" x2="50" y2="88" stroke="${fg}" stroke-width="${f(sw * 0.7)}"/>`;
    for (const y of [30, 46, 62]) s += `<path d="M50 ${y + 10}L36 ${y}M50 ${y + 10}L64 ${y}" stroke="${fg2}" stroke-width="${f(sw * 0.7)}" stroke-linecap="round"/>`;
    return s;
  });

  def('comb', 'Comb', ({ fg, fg2, sw }) => {
    let s = `<line x1="10" y1="28" x2="90" y2="28" stroke="${fg}" stroke-width="${f(sw * 1.4)}" stroke-linecap="round"/>`;
    for (let x = 14; x <= 86; x += 12) s += `<line x1="${x}" y1="28" x2="${x}" y2="74" stroke="${fg}" stroke-width="${f(sw * 0.8)}" stroke-linecap="round"/>`;
    for (let x = 20; x <= 80; x += 12) s += `<circle cx="${x}" cy="86" r="3.5" fill="${fg2}"/>`;
    return s;
  });

  def('scales', 'Coral scales', ({ fg, fg2, sw }) => {
    const r = 100 / 6;
    let s = '';
    [0, 33.33, 66.67, 100].forEach((y, row) => {
      const xs = row % 2 ? [r, 3 * r, 5 * r] : [0, 2 * r, 4 * r, 6 * r];
      xs.forEach((x) => {
        s += `<path d="M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 0 0 ${f(x + r)} ${f(y)}" fill="none" stroke="${row % 2 ? fg2 : fg}" stroke-width="${sw}"/>`;
      });
    });
    return s;
  });

  def('quatrefoil', 'Quatrefoil', ({ fg, fg2, sw }) =>
    [[50, 30], [70, 50], [50, 70], [30, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${fg}" stroke-width="${sw}"/>`).join('') +
    `<polygon points="50,42 58,50 50,58 42,50" fill="${fg2}"/>`);

  def('eye', 'Eye', ({ fg, fg2, sw }) =>
    `<path d="M8 50Q50 8 92 50Q50 92 8 50Z" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linejoin="round"/><circle cx="50" cy="50" r="13" fill="${fg2}"/><circle cx="50" cy="50" r="4.5" fill="${fg}"/>`);

  def('wave', 'River waves', ({ fg, fg2, sw }) =>
    [25, 50, 75].map((y, i) =>
      `<path d="M0 ${y}C16.7 ${y - 13} 33.3 ${y - 13} 50 ${y}S83.3 ${y + 13} 100 ${y}" fill="none" stroke="${i === 1 ? fg2 : fg}" stroke-width="${sw}" stroke-linecap="round"/>`).join(''));


  def('cowrie', 'Cowrie', ({ fg, fg2, sw }) =>
    `<ellipse cx="50" cy="50" rx="26" ry="38" fill="${fg}"/><path d="M50 18Q42 50 50 82" fill="none" stroke="${fg2}" stroke-width="${f(sw * 0.8)}" stroke-linecap="round"/>` +
    [28, 38, 48, 58, 68].map((y) => `<path d="M${y < 50 ? 46 : 46} ${y}h-6M54 ${y}h6" stroke="${fg2}" stroke-width="${f(sw * 0.5)}" stroke-linecap="round"/>`).join(''));

  def('crescent', 'Crescent', ({ fg, fg2, bg }) =>
    `<circle cx="46" cy="50" r="32" fill="${fg}"/><circle cx="60" cy="44" r="27" fill="${bg}"/><circle cx="72" cy="66" r="6" fill="${fg2}"/>`);

  def('drum', 'Talking drum', ({ fg, fg2, sw }) =>
    `<path d="M24 14H76L58 50L76 86H24L42 50Z" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linejoin="round"/>` +
    `<path d="M30 18L50 82M70 18L50 82M50 18L30 82M50 18L70 82" stroke="${fg2}" stroke-width="${f(sw * 0.45)}"/>`);

  def('arrows', 'Arrows', ({ fg, fg2, sw }) =>
    [20, 50, 80].map((x, i) => `<path d="M${x} 88V14M${x - 12} 30L${x} 14L${x + 12} 30M${x - 12} 52L${x} 38L${x + 12} 52" fill="none" stroke="${i === 1 ? fg2 : fg}" stroke-width="${f(sw * 0.8)}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''));

  def('fish', 'River fish', ({ fg, fg2 }) =>
    `<path d="M14 50Q40 22 70 50Q40 78 14 50Z" fill="${fg}"/><path d="M68 50L90 34V66Z" fill="${fg}"/><circle cx="30" cy="47" r="3.5" fill="${fg2}"/>` +
    `<path d="M40 40Q46 50 40 60M50 38Q56 50 50 62" fill="none" stroke="${fg2}" stroke-width="2"/>`);

  def('star', 'Eight-point star', ({ fg, fg2 }) =>
    `<polygon points="50,8 60,38 92,50 60,62 50,92 40,62 8,50 40,38" fill="${fg}"/>` +
    `<polygon points="50,24 66,34 76,50 66,66 50,76 34,66 24,50 34,34" fill="${fg2}" transform="rotate(22.5 50 50)"/>` +
    `<circle cx="50" cy="50" r="7" fill="${fg}"/>`);

  def('grid', 'Weave grid', ({ fg, fg2, sw }) =>
    [17, 50, 83].map((p) => `<line x1="${p}" y1="0" x2="${p}" y2="100" stroke="${fg}" stroke-width="${sw}"/><line x1="0" y1="${p}" x2="100" y2="${p}" stroke="${fg}" stroke-width="${sw}"/>`).join('') +
    [33.5, 66.5].map((x) => [33.5, 66.5].map((y) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${fg2}" transform="rotate(45 ${x} ${y})"/>`).join('')).join(''));

  def('bars', 'Weft bars', ({ fg, fg2 }) =>
    [8, 30, 52, 74].map((y, i) => `<rect x="0" y="${y}" width="100" height="${i % 2 ? 8 : 14}" fill="${i % 2 ? fg2 : fg}"/>`).join('') +
    [20, 50, 80].map((x) => `<rect x="${x - 4}" y="88" width="8" height="8" fill="${fg}"/>`).join(''));

  def('calabash', 'Calabash', ({ fg, fg2, sw }) =>
    `<circle cx="50" cy="54" r="34" fill="none" stroke="${fg}" stroke-width="${sw}"/><path d="M50 20V10" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round"/>` +
    [0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * Math.PI * 2; return `<path d="M50 54L${f(50 + 26 * Math.cos(a))} ${f(54 + 26 * Math.sin(a))}" stroke="${fg2}" stroke-width="${f(sw * 0.6)}"/>`; }).join('') +
    `<circle cx="50" cy="54" r="8" fill="${fg2}"/>`);

  def('kola', 'Kola seed', ({ fg, fg2 }) =>
    [[50, 28], [72, 50], [50, 72], [28, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${x === 50 ? 11 : 17}" ry="${x === 50 ? 17 : 11}" fill="${fg}"/>`).join('') +
    `<circle cx="50" cy="50" r="6" fill="${fg2}"/>`);

  // ── 20 more, bringing the library to 50 ──────────────────────────────
  def('lion', 'Lion head (Isiagu)', ({ fg, fg2, bg, sw }) => {
    let mane = '';
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2, a1 = a - 0.21, a2 = a + 0.21;
      mane += `<polygon points="${f(50 + 24 * Math.cos(a1))},${f(52 + 24 * Math.sin(a1))} ${f(50 + 42 * Math.cos(a))},${f(52 + 40 * Math.sin(a))} ${f(50 + 24 * Math.cos(a2))},${f(52 + 24 * Math.sin(a2))}" fill="${k % 2 ? fg2 : fg}"/>`;
    }
    return mane + `<circle cx="50" cy="52" r="26" fill="${fg}"/>` +
      `<circle cx="33" cy="33" r="7" fill="${fg}"/><circle cx="67" cy="33" r="7" fill="${fg}"/><circle cx="33" cy="33" r="3.4" fill="${bg}"/><circle cx="67" cy="33" r="3.4" fill="${bg}"/>` +
      `<ellipse cx="50" cy="56" rx="19" ry="21" fill="${fg2}"/>` +
      `<path d="M50 37V47M44 39L46 47M56 39L54 47" stroke="${fg}" stroke-width="${f(sw * 0.4)}" stroke-linecap="round"/>` +
      `<ellipse cx="41" cy="50" rx="3.4" ry="2.4" fill="${fg}"/><ellipse cx="59" cy="50" rx="3.4" ry="2.4" fill="${fg}"/>` +
      `<circle cx="42" cy="49.4" r="0.9" fill="${bg}"/><circle cx="60" cy="49.4" r="0.9" fill="${bg}"/>` +
      `<path d="M44 58H56L50 65Z" fill="${fg}"/>` +
      `<path d="M50 65V69M42 70Q50 77 58 70" fill="none" stroke="${fg}" stroke-width="${f(sw * 0.45)}" stroke-linecap="round"/>` +
      [[41, 66], [38, 62], [59, 66], [62, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${fg}"/>`).join('');
  });

  def('leopard', 'Leopard rosettes', ({ fg, fg2 }) =>
    [[24, 26, 0], [72, 30, 40], [48, 62, 80], [20, 78, 20], [80, 78, 60]].map(([x, y, r]) =>
      `<g transform="rotate(${r} ${x} ${y})">` +
      [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return `<ellipse cx="${f(x + 10 * Math.cos(a))}" cy="${f(y + 8 * Math.sin(a))}" rx="4.6" ry="3" fill="${fg}" transform="rotate(${f((a * 180) / Math.PI + 90)} ${f(x + 10 * Math.cos(a))} ${f(y + 8 * Math.sin(a))})"/>`; }).join('') +
      `<circle cx="${x}" cy="${y}" r="4" fill="${fg2}"/></g>`).join(''));

  def('ogene', 'Ogene gong', ({ fg, fg2, sw }) =>
    `<path d="M24 16L16 70Q16 86 32 86Q48 86 44 70L38 16Z" fill="${fg}"/><path d="M56 26L50 72Q50 84 63 84Q76 84 73 72L67 26Z" fill="${fg}"/>` +
    `<path d="M31 16Q46 2 62 26" fill="none" stroke="${fg2}" stroke-width="${sw}" stroke-linecap="round"/>` +
    `<path d="M20 60H42M53 64H72" stroke="${fg2}" stroke-width="${f(sw * 0.6)}"/>`);

  def('tortoise', 'Tortoise (mbe)', ({ fg, fg2, bg }) =>
    [[28, 32], [72, 32], [28, 74], [72, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="9" fill="${fg}" transform="rotate(${x < 50 ? -35 : 35} ${x} ${y})"/>`).join('') +
    `<ellipse cx="50" cy="13" rx="7" ry="9" fill="${fg}"/><path d="M50 82L45 94H55Z" fill="${fg}"/>` +
    `<ellipse cx="50" cy="53" rx="25" ry="30" fill="${fg}"/>` +
    `<polygon points="50,38 61,45 61,59 50,66 39,59 39,45" fill="${fg2}" stroke="${bg}" stroke-width="2"/>` +
    `<path d="M50 23V38M50 66V83M39 45L28 36M61 45L72 36M39 59L28 70M61 59L72 70" stroke="${bg}" stroke-width="2"/>`);

  def('python', 'Python', ({ fg, fg2, sw }) => {
    let d = 'M-2 50';
    for (let x = 0; x <= 100; x += 25) d += ` Q${x + 12.5} ${x % 50 ? 82 : 18} ${x + 25} 50`;
    return `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${f(sw * 2.6)}" stroke-linecap="round"/>` +
      [12, 37, 62, 87].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 66 : 34}" r="3.4" fill="${fg2}"/>`).join('') +
      `<path d="${d}" fill="none" stroke="${fg2}" stroke-width="${f(sw * 0.35)}" stroke-dasharray="3 6"/>`;
  });

  def('elephant', 'Elephant', ({ fg, fg2, bg }) =>
    `<ellipse cx="44" cy="52" rx="28" ry="20" fill="${fg}"/><circle cx="72" cy="40" r="14" fill="${fg}"/>` +
    `<path d="M80 46Q90 60 84 78Q82 84 78 80Q82 64 74 52Z" fill="${fg}"/>` +
    `<ellipse cx="66" cy="42" rx="9" ry="12" fill="${fg2}"/><circle cx="76" cy="36" r="2.2" fill="${bg}"/>` +
    [24, 36, 52, 62].map((x) => `<rect x="${x - 5}" y="62" width="10" height="20" rx="3" fill="${fg}"/>`).join('') +
    `<path d="M16 50Q10 56 12 64" fill="none" stroke="${fg}" stroke-width="2.5"/><path d="M84 52L94 50" stroke="${fg2}" stroke-width="3" stroke-linecap="round"/>`);

  def('mask', 'Mask', ({ fg, fg2, bg, sw }) =>
    `<path d="M50 8Q76 14 74 48Q72 80 50 94Q28 80 26 48Q24 14 50 8Z" fill="${fg}"/>` +
    `<path d="M34 42Q41 36 47 42Q41 46 34 42ZM53 42Q59 36 66 42Q59 46 53 42Z" fill="${bg}"/>` +
    `<path d="M50 44V64" stroke="${fg2}" stroke-width="${f(sw * 0.6)}"/><path d="M42 74Q50 80 58 74" fill="none" stroke="${bg}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M36 22H64M38 28H62" stroke="${fg2}" stroke-width="2"/>` +
    [30, 70].map((x) => `<path d="M${x} 54L${x + (x < 50 ? 6 : -6)} 60" stroke="${fg2}" stroke-width="2.5"/>`).join(''));

  def('shield', 'Warrior shield', ({ fg, fg2, bg, sw }) =>
    `<ellipse cx="50" cy="50" rx="27" ry="42" fill="${fg}"/><path d="M50 8V92" stroke="${fg2}" stroke-width="${f(sw * 1.2)}"/>` +
    `<path d="M30 30Q50 40 70 30M30 70Q50 60 70 70" fill="none" stroke="${bg}" stroke-width="3"/>` +
    `<ellipse cx="50" cy="50" rx="9" ry="13" fill="${fg2}"/><circle cx="50" cy="50" r="3.5" fill="${bg}"/>`);

  def('horns', 'Cattle horns', ({ fg, fg2, sw }) =>
    `<path d="M14 18Q16 56 50 56Q84 56 86 18" fill="none" stroke="${fg}" stroke-width="${f(sw * 1.8)}" stroke-linecap="round"/>` +
    `<path d="M38 52Q40 84 50 90Q60 84 62 52Z" fill="${fg}"/><circle cx="44" cy="64" r="2.6" fill="${fg2}"/><circle cx="56" cy="64" r="2.6" fill="${fg2}"/>` +
    `<path d="M24 46Q34 40 40 50M76 46Q66 40 60 50" fill="none" stroke="${fg2}" stroke-width="2"/>`);

  def('palm', 'Palm frond', ({ fg, fg2, sw }) =>
    `<path d="M50 94Q46 70 50 40" fill="none" stroke="${fg2}" stroke-width="${f(sw * 1.1)}" stroke-linecap="round"/>` +
    [-1, 1].map((s) => [0, 1, 2].map((k) => `<path d="M50 40Q${50 + s * (14 + k * 8)} ${24 - k * 4} ${50 + s * (26 + k * 10)} ${30 + k * 14}" fill="none" stroke="${fg}" stroke-width="${f(sw * 0.9)}" stroke-linecap="round"/>`).join('')).join('') +
    `<path d="M50 40Q52 20 48 6" fill="none" stroke="${fg}" stroke-width="${f(sw * 0.9)}" stroke-linecap="round"/><circle cx="50" cy="44" r="4" fill="${fg2}"/>`);

  def('feather', 'Feather', ({ fg, fg2, sw }) =>
    `<path d="M30 90Q48 50 72 10" fill="none" stroke="${fg2}" stroke-width="${f(sw * 0.6)}" stroke-linecap="round"/>` +
    Array.from({ length: 9 }, (_, i) => { const t = 0.15 + i * 0.09, x = 30 + 42 * t, y = 90 - 80 * t, L = 16 * Math.sin(Math.PI * Math.min(1, t * 1.05)); return `<path d="M${f(x)} ${f(y)}L${f(x - L)} ${f(y - L * 0.5)}M${f(x)} ${f(y)}L${f(x + L * 0.5)} ${f(y + L * 0.2)}" stroke="${fg}" stroke-width="${f(sw * 0.55)}" stroke-linecap="round"/>`; }).join(''));

  def('bird', 'Bird in flight', ({ fg, fg2 }) =>
    `<path d="M10 46Q30 24 50 44Q70 24 90 46Q70 38 54 54L50 70L46 54Q30 38 10 46Z" fill="${fg}"/>` +
    `<circle cx="50" cy="46" r="4" fill="${fg2}"/><path d="M42 72L50 88L58 72Z" fill="${fg2}"/>`);

  def('butterfly', 'Butterfly', ({ fg, fg2, bg }) =>
    `<ellipse cx="32" cy="36" rx="20" ry="16" fill="${fg}" transform="rotate(-25 32 36)"/><ellipse cx="68" cy="36" rx="20" ry="16" fill="${fg}" transform="rotate(25 68 36)"/>` +
    `<ellipse cx="36" cy="66" rx="14" ry="11" fill="${fg2}" transform="rotate(25 36 66)"/><ellipse cx="64" cy="66" rx="14" ry="11" fill="${fg2}" transform="rotate(-25 64 66)"/>` +
    `<circle cx="30" cy="36" r="5" fill="${bg}"/><circle cx="70" cy="36" r="5" fill="${bg}"/><rect x="47" y="26" width="6" height="52" rx="3" fill="${fg}"/>`);

  def('flower', 'Hibiscus', ({ fg, fg2, bg }) =>
    Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * 360; return `<ellipse cx="50" cy="26" rx="12" ry="20" fill="${k % 2 ? fg2 : fg}" transform="rotate(${a} 50 50)"/>`; }).join('') +
    `<circle cx="50" cy="50" r="10" fill="${bg}"/><circle cx="50" cy="50" r="5" fill="${fg}"/>`);

  def('raindrop', 'Raindrops', ({ fg, fg2 }) =>
    [[26, 22, fg], [72, 40, fg2], [38, 66, fg], [78, 84, fg]].map(([x, y, c]) => `<path d="M${x} ${y - 16}Q${x + 11} ${y + 2} ${x} ${y + 10}Q${x - 11} ${y + 2} ${x} ${y - 16}Z" fill="${c}"/>`).join(''));

  def('lightning', 'Lightning (Shango)', ({ fg, fg2 }) =>
    `<polygon points="58,6 26,54 46,54 36,94 76,40 54,40 66,6" fill="${fg}"/>` +
    `<polygon points="56,14 40,46 52,46" fill="${fg2}"/>`);

  def('moons', 'Moon phases', ({ fg, fg2, bg }) =>
    `<circle cx="20" cy="50" r="13" fill="${fg}"/>` +
    `<circle cx="50" cy="50" r="13" fill="${fg}"/><path d="M50 37A13 13 0 0 1 50 63Z" fill="${bg}"/>` +
    `<circle cx="80" cy="50" r="13" fill="${fg}"/><circle cx="86" cy="46" r="11" fill="${bg}"/>` +
    `<path d="M8 76H92M8 24H92" stroke="${fg2}" stroke-width="2.5" stroke-dasharray="4 5"/>`);

  def('knot', 'Endless knot', ({ fg, fg2, sw }) =>
    `<rect x="24" y="24" width="52" height="52" rx="14" fill="none" stroke="${fg}" stroke-width="${f(sw * 1.2)}"/>` +
    `<rect x="24" y="24" width="52" height="52" rx="14" fill="none" stroke="${fg2}" stroke-width="${f(sw * 1.2)}" transform="rotate(45 50 50)"/>` +
    `<circle cx="50" cy="50" r="6" fill="${fg}"/>`);

  def('hourglass', 'Hourglass', ({ fg, fg2 }) =>
    `<polygon points="20,12 80,12 50,50" fill="${fg}"/><polygon points="20,88 80,88 50,50" fill="${fg}"/>` +
    `<polygon points="36,20 64,20 50,36" fill="${fg2}"/><polygon points="36,80 64,80 50,64" fill="${fg2}"/>` +
    `<rect x="12" y="6" width="76" height="5" fill="${fg2}"/><rect x="12" y="89" width="76" height="5" fill="${fg2}"/>`);

  def('basket', 'Basket weave', ({ fg, fg2 }) => {
    let s = '';
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const x = a * 25, y = b * 25;
      s += (a + b) % 2
        ? [5, 12.5, 20].map((o) => `<rect x="${x + 2}" y="${y + o - 2.5}" width="21" height="5" rx="2" fill="${fg}"/>`).join('')
        : [5, 12.5, 20].map((o) => `<rect x="${x + o - 2.5}" y="${y + 2}" width="5" height="21" rx="2" fill="${fg2}"/>`).join('');
    }
    return s;
  });

  // ── 20 more, bringing the library to 70 ──────────────────────────────
  def('ankh', 'Ankh', ({ fg, fg2, sw }) =>
    `<ellipse cx="50" cy="28" rx="13" ry="17" fill="none" stroke="${fg}" stroke-width="${f(sw * 1.3)}"/><path d="M26 50H74M50 45V92" stroke="${fg}" stroke-width="${f(sw * 1.3)}" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${fg2}"/>`);

  def('pyramid', 'Pyramids', ({ fg, fg2 }) =>
    `<polygon points="8,86 40,30 72,86" fill="${fg}"/><polygon points="40,30 72,86 56,86" fill="${fg2}"/>` +
    `<polygon points="56,86 76,50 96,86" fill="${fg}"/><polygon points="76,50 96,86 86,86" fill="${fg2}"/><circle cx="82" cy="18" r="7" fill="${fg2}"/>`);

  def('lotus', 'Nile lotus', ({ fg, fg2, bg }) =>
    `<path d="M50 84Q26 64 30 34Q44 48 50 84Z" fill="${fg}"/><path d="M50 84Q74 64 70 34Q56 48 50 84Z" fill="${fg}"/>` +
    `<path d="M50 84Q38 50 50 14Q62 50 50 84Z" fill="${fg2}"/><path d="M50 78V44" stroke="${bg}" stroke-width="2"/><path d="M28 90H72" stroke="${fg}" stroke-width="4" stroke-linecap="round"/>`);

  def('baobab', 'Baobab', ({ fg, fg2 }) =>
    `<path d="M38 94Q42 62 36 44H64Q58 62 62 94Z" fill="${fg}"/>` +
    `<path d="M40 46Q24 34 16 18M44 44Q38 26 34 10M56 44Q62 26 66 10M60 46Q76 34 84 18M50 44V12" stroke="${fg}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    [[16, 16], [34, 9], [50, 10], [66, 9], [84, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${fg2}"/>`).join(''));

  def('zebra', 'Zebra stripes', ({ fg }) =>
    [0, 1, 2, 3, 4].map((i) => { const x = i * 22 - 4; return `<path d="M${x} 0Q${x + 16} 25 ${x + 4} 50Q${x - 8} 75 ${x + 10} 100L${x + 20} 100Q${x + 2} 75 ${x + 14} 50Q${x + 26} 25 ${x + 10} 0Z" fill="${fg}"/>`; }).join(''));

  def('giraffe', 'Giraffe patches', ({ fg, fg2 }) =>
    [[6, 6, 28, 24, fg], [42, 4, 30, 28, fg2], [78, 8, 24, 26, fg], [4, 40, 26, 26, fg2], [38, 40, 34, 24, fg], [80, 42, 18, 26, fg2], [8, 74, 30, 22, fg], [46, 72, 26, 26, fg2], [80, 76, 18, 20, fg]]
      .map(([x, y, w, h, c]) => `<path d="M${x + 4} ${y}L${x + w} ${y + 3}L${x + w - 2} ${y + h}L${x} ${y + h - 4}Z" fill="${c}"/>`).join(''));

  def('crocodile', 'Crocodile', ({ fg, fg2, bg }) =>
    `<path d="M6 54Q20 44 40 46L72 44Q86 44 94 50Q86 56 72 56L40 56Q20 58 6 54Z" fill="${fg}"/>` +
    `<path d="M40 46L36 34L46 46M58 45L56 32L64 45M40 56L34 70L46 56M60 56L58 70L66 56" fill="${fg}" stroke="${fg}" stroke-width="3"/>` +
    [24, 34, 46, 58, 70].map((x) => `<path d="M${x} 47L${x + 4} 41L${x + 8} 47Z" fill="${fg2}"/>`).join('') + `<circle cx="84" cy="48" r="1.8" fill="${bg}"/>`);

  def('mancala', 'Mancala board', ({ fg, fg2 }) =>
    `<rect x="6" y="24" width="88" height="52" rx="12" fill="${fg}"/>` +
    [20, 36, 52, 68, 84].flatMap((x) => [38, 62].map((y) => `<circle cx="${x - 2}" cy="${y}" r="6.5" fill="${fg2}"/>`)).join(''));

  def('stool', 'Royal stool', ({ fg, fg2 }) =>
    `<path d="M14 22Q50 38 86 22L82 32Q50 46 18 32Z" fill="${fg}"/><path d="M36 38H64L58 64H42Z" fill="${fg2}"/>` +
    `<path d="M30 38V66M70 38V66" stroke="${fg}" stroke-width="6" stroke-linecap="round"/><rect x="14" y="66" width="72" height="12" rx="3" fill="${fg}"/>`);

  def('spear', 'Crossed spears', ({ fg, fg2, sw }) =>
    `<path d="M16 88L84 12M84 88L16 12" stroke="${fg}" stroke-width="${f(sw * 0.8)}" stroke-linecap="round"/>` +
    `<path d="M84 12L70 18L78 26Z M16 12L30 18L22 26Z" fill="${fg2}"/><ellipse cx="50" cy="50" rx="11" ry="16" fill="${fg2}"/><path d="M50 36V64" stroke="${fg}" stroke-width="2"/>`);

  def('crown', 'Beaded crown', ({ fg, fg2, bg }) =>
    `<path d="M22 80L18 40Q34 30 38 14Q50 30 50 30Q50 30 62 14Q66 30 82 40L78 80Z" fill="${fg}"/>` +
    [30, 42, 54, 66].map((y) => `<path d="M${22 - (y - 80) * 0.05} ${y}H${78 + (y - 80) * 0.05}" stroke="${fg2}" stroke-width="3" stroke-dasharray="3 3"/>`).join('') +
    `<circle cx="50" cy="14" r="6" fill="${fg2}"/><path d="M30 80V92M42 80V94M58 80V94M70 80V92" stroke="${fg2}" stroke-width="3"/><circle cx="50" cy="58" r="5" fill="${bg}"/>`);

  def('ethcross', 'Ethiopian cross', ({ fg, fg2, bg, sw }) =>
    `<path d="M50 6V94M6 50H94" stroke="${fg}" stroke-width="${f(sw * 1.2)}"/>` +
    [[50, 12], [50, 88], [12, 50], [88, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${fg}" stroke-width="3.5"/>`).join('') +
    `<rect x="36" y="36" width="28" height="28" fill="none" stroke="${fg2}" stroke-width="4" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="6" fill="${fg2}"/><circle cx="50" cy="50" r="2.5" fill="${bg}"/>`);

  def('hut', 'Round house', ({ fg, fg2 }) =>
    `<path d="M10 52L50 14L90 52Z" fill="${fg}"/><rect x="20" y="52" width="60" height="36" fill="${fg2}"/><path d="M42 88V68Q50 60 58 68V88Z" fill="${fg}"/>` +
    `<path d="M22 46L50 22L78 46" fill="none" stroke="${fg2}" stroke-width="2" stroke-dasharray="4 3"/>`);

  def('lattice', 'Lattice', ({ fg, fg2, sw }) =>
    `<path d="M0 0L100 100M50 0L100 50M0 50L50 100M100 0L0 100M50 0L0 50M100 50L50 100" stroke="${fg}" stroke-width="${f(sw * 0.6)}"/>` +
    [[50, 50], [0, 0], [100, 0], [0, 100], [100, 100], [25, 25], [75, 25], [25, 75], [75, 75]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i ? 3.5 : 6}" fill="${fg2}"/>`).join(''));

  def('beadstrand', 'Bead strands', ({ fg, fg2 }) =>
    [18, 50, 82].map((x, j) => Array.from({ length: 8 }, (_, i) => `<circle cx="${x}" cy="${8 + i * 12.2}" r="${i % 3 === 1 ? 5.5 : 4}" fill="${(i + j) % 3 === 0 ? fg2 : fg}"/>`).join('')).join(''));

  def('kiondo', 'Kiondo weave', ({ fg, fg2, bg }) => {
    let s = `<circle cx="50" cy="50" r="42" fill="${fg}"/>`;
    for (let r = 36; r > 4; r -= 8) s += `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${r % 16 === 4 ? fg2 : bg}" stroke-width="3" stroke-dasharray="6 3"/>`;
    return s;
  });

  def('smock', 'Smock strips', ({ fg, fg2, bg }) =>
    [0, 1, 2, 3, 4].map((i) => `<rect x="${i * 20}" y="0" width="20" height="100" fill="${i % 2 ? fg : bg}"/><path d="M${i * 20 + 4} 0V100M${i * 20 + 16} 0V100" stroke="${i % 2 ? fg2 : fg}" stroke-width="1.6"/>`).join('') +
    `<path d="M50 30L62 50L50 70L38 50Z" fill="${fg2}"/>`);

  def('lyre', 'Nyatiti lyre', ({ fg, fg2, sw }) =>
    `<path d="M24 16L32 70M76 16L68 70M20 18H80" stroke="${fg}" stroke-width="${f(sw * 0.9)}" stroke-linecap="round"/>` +
    `<ellipse cx="50" cy="76" rx="24" ry="14" fill="${fg}"/>` + [38, 46, 54, 62].map((x) => `<path d="M${x} 18V70" stroke="${fg2}" stroke-width="1.6"/>`).join(''));

  def('mortar', 'Mortar & pestle', ({ fg, fg2 }) =>
    `<path d="M26 44H74L66 74L72 92H28L34 74Z" fill="${fg}"/><path d="M30 52H70M32 62H68" stroke="${fg2}" stroke-width="3"/>` +
    `<rect x="58" y="4" width="10" height="46" rx="5" fill="${fg2}" transform="rotate(18 63 27)"/>`);

  def('pot', 'Clay water pot', ({ fg, fg2, bg }) =>
    `<path d="M40 10H60L58 22Q84 32 84 58Q84 90 50 92Q16 90 16 58Q16 32 42 22Z" fill="${fg}"/>` +
    `<path d="M22 50Q50 60 78 50" fill="none" stroke="${fg2}" stroke-width="4"/>` +
    [28, 40, 52, 64, 76].map((x) => `<path d="M${x - 4} 62L${x} 70L${x + 4} 62" fill="none" stroke="${bg}" stroke-width="2.5"/>`).join('') +
    `<path d="M24 78Q50 86 76 78" fill="none" stroke="${fg2}" stroke-width="3"/>`);

  AL.MOTIFS = M;
  AL.motif = (id) => M.find((m) => m.id === id) || M[0];
})();

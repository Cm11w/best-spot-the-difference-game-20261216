// Layered canvas illustration for the 24 impossible dioramas. Each panel is painted
// back to front: gradient sky with sun, moon and stars, a far silhouette (mountains,
// skyline, dunes, forest, icebergs, terraces, coral), a middle ground of buildings,
// tents, towers, boats or domes with lit windows, then textured ground or water, big
// foreground characters, trees, lantern strings and weather. The twelve impossible
// props and the six natural ten-minute changes are drawn from the scene data in
// scenes.js, so what the player sees mutated is exactly what the click targets test.
// side 0 paints the start minute, side 1 paints ten minutes later. t is animation
// time in seconds; screenshot presets freeze it so renders are deterministic.

function rng(seed) {
  let h = (seed * 2654435761) >>> 0;
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function line(c, x1, y1, x2, y2, w, col) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke();
}
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}

const NIGHT = (t) => t.celestial === 'moon';

function paintSky(c, scene, side, t) {
  const th = scene.theme, R = rng(scene.index * 7 + 3);
  const g = c.createLinearGradient(0, 0, 0, 0.72);
  g.addColorStop(0, th.sky[0]); g.addColorStop(0.55, th.sky[1]); g.addColorStop(1, th.sky[2]);
  rect(c, 0, 0, 1, 1, g);
  if (NIGHT(th) || th.weather === 'stars') {
    for (let i = 0; i < 90; i++) {
      const x = R(), y = R() * 0.42, tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      circ(c, x, y, 0.0016 + R() * 0.0018, `rgba(255,250,220,${0.35 + 0.6 * tw})`);
    }
  }
  // Natural change 1: the sun or moon has crossed a little sky in ten minutes.
  const cx = 0.82 + side * 0.038, cy = 0.13 + side * (th.celestial === 'sunrise' ? -0.018 : 0.02);
  const glow = c.createRadialGradient(cx, cy, 0.01, cx, cy, 0.24);
  glow.addColorStop(0, th.celestial === 'moon' ? 'rgba(240,244,255,0.55)' : 'rgba(255,214,130,0.75)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  rect(c, cx - 0.24, cy - 0.24, 0.48, 0.48, glow);
  if (th.celestial === 'moon') {
    circ(c, cx, cy, 0.042, '#f4f1de');
    circ(c, cx + 0.02, cy - 0.012, 0.036, th.sky[0]);
    circ(c, cx - 0.014, cy + 0.014, 0.006, 'rgba(190,190,170,0.7)');
  } else {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.03;
      line(c, cx + Math.cos(a) * 0.058, cy + Math.sin(a) * 0.058,
        cx + Math.cos(a) * 0.082, cy + Math.sin(a) * 0.082, 0.005, 'rgba(255,196,86,0.8)');
    }
    circ(c, cx, cy, 0.048, '#ffd166');
    circ(c, cx, cy, 0.04, '#ffe29a');
  }
  // Natural change 2: clouds and the bird flock drift downwind.
  const drift = side * 0.045 + Math.sin(t * 0.12) * 0.004;
  const cloudCol = NIGHT(th) ? 'rgba(70,76,120,0.85)' : 'rgba(255,255,255,0.88)';
  for (const [bx, by, s] of [[0.25, 0.135, 1], [0.58, 0.09, 0.7], [0.08, 0.2, 0.62], [0.42, 0.17, 0.5]]) {
    const x = bx + drift * s, y = by;
    circ(c, x, y, 0.035 * s, cloudCol); circ(c, x + 0.04 * s, y + 0.006, 0.027 * s, cloudCol);
    circ(c, x - 0.04 * s, y + 0.008, 0.025 * s, cloudCol); circ(c, x + 0.012 * s, y - 0.016 * s, 0.026 * s, cloudCol);
  }
  c.strokeStyle = NIGHT(th) ? 'rgba(220,226,255,0.8)' : 'rgba(40,50,70,0.75)';
  c.lineWidth = 0.0035; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = 0.16 + i * 0.045 + drift + ((t * 0.012 + i * 0.01) % 0.05);
    const by = 0.1 + (i % 3) * 0.028 + Math.sin(t * 3 + i) * 0.004;
    const flap = Math.sin(t * 7 + i * 2) * 0.008;
    c.beginPath(); c.moveTo(bx - 0.016, by + flap); c.quadraticCurveTo(bx, by - 0.01, bx + 0.016, by + flap); c.stroke();
  }
  // Natural change 3: the little clock tower really does tick ten minutes.
  line(c, 0.5, 0.3, 0.5, 0.14, 0.016, shade(th.pal[0], -0.08));
  poly(c, [[0.462, 0.062], [0.538, 0.062], [0.5, 0.028]], th.pal[2]);
  circ(c, 0.5, 0.095, 0.037, '#f7ead2');
  c.beginPath(); c.arc(0.5, 0.095, 0.037, 0, 7); c.lineWidth = 0.007; c.strokeStyle = th.pal[2]; c.stroke();
  const mins = (scene.theme.time.split(':').map(Number)[1] + side * 10) % 60;
  const hrs = scene.theme.time.split(':').map(Number)[0] % 12;
  const ma = (mins / 60) * Math.PI * 2 - Math.PI / 2;
  const ha = ((hrs + mins / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  line(c, 0.5, 0.095, 0.5 + Math.cos(ha) * 0.018, 0.095 + Math.sin(ha) * 0.018, 0.006, '#2e2e3a');
  line(c, 0.5, 0.095, 0.5 + Math.cos(ma) * 0.028, 0.095 + Math.sin(ma) * 0.028, 0.004, '#c0392b');
  circ(c, 0.5, 0.095, 0.004, '#2e2e3a');
}

function paintBackdrop(c, scene, t) {
  const th = scene.theme, R = rng(scene.index * 13 + 5), far = th.pal[0];
  const horizon = 0.47;
  if (th.backdrop === 'mountains' || th.backdrop === 'icebergs') {
    for (const [base, col, amp] of [[0.47, shade(far, 0.1), 0.2], [0.5, far, 0.26]]) {
      c.beginPath(); c.moveTo(0, base);
      let x = 0;
      while (x < 1) { const w = 0.12 + R() * 0.14; c.lineTo(x + w / 2, base - amp * (0.5 + R() * 0.7)); c.lineTo(x + w, base); x += w; }
      c.lineTo(1, 0.55); c.lineTo(0, 0.55); c.closePath(); c.fillStyle = col; c.fill();
    }
    for (let i = 0; i < 6; i++) { const x = 0.06 + i * 0.17 + R() * 0.04; poly(c, [[x, 0.27 + R() * 0.05], [x + 0.035, 0.33], [x - 0.035, 0.33]], 'rgba(255,255,255,0.9)'); }
  } else if (th.backdrop === 'skyline') {
    let x = -0.02;
    while (x < 1) {
      const w = 0.06 + R() * 0.07, h = 0.16 + R() * 0.24;
      rect(c, x, horizon - h, w, h + 0.08, shade(far, (R() - 0.5) * 0.08));
      if (R() > 0.5) poly(c, [[x, horizon - h], [x + w, horizon - h], [x + w / 2, horizon - h - 0.05]], shade(far, -0.06));
      for (let wy = horizon - h + 0.025; wy < horizon - 0.02; wy += 0.035)
        for (let wx = x + 0.012; wx < x + w - 0.012; wx += 0.024)
          if (R() > 0.45) rect(c, wx, wy, 0.011, 0.016, NIGHT(th) || R() > 0.6 ? 'rgba(255,209,102,0.95)' : 'rgba(220,235,250,0.8)');
      x += w + 0.008;
    }
  } else if (th.backdrop === 'dunes' || th.backdrop === 'hills') {
    for (const [y, col] of [[0.4, shade(far, 0.12)], [0.46, far], [0.52, shade(far, -0.07)]]) {
      c.beginPath(); c.moveTo(0, y + 0.1);
      for (let x = 0; x <= 1.01; x += 0.1) c.quadraticCurveTo(x + 0.05, y - 0.05 - R() * 0.04, x + 0.1, y + R() * 0.02);
      c.lineTo(1, 0.58); c.lineTo(0, 0.58); c.closePath(); c.fillStyle = col; c.fill();
    }
    if (th.backdrop === 'hills') for (let i = 0; i < 26; i++) pine(c, R(), 0.4 + R() * 0.12, 0.03 + R() * 0.035, shade(far, -0.12));
  } else if (th.backdrop === 'forest') {
    rect(c, 0, 0.34, 1, 0.2, shade(far, 0.05));
    for (let i = 0; i < 46; i++) pine(c, R(), 0.36 + R() * 0.16, 0.05 + R() * 0.09, shade(far, (R() - 0.6) * 0.14));
  } else if (th.backdrop === 'cliffs') {
    poly(c, [[0, 0.55], [0, 0.34], [0.16, 0.3], [0.3, 0.42], [0.36, 0.55]], far);
    poly(c, [[1, 0.55], [1, 0.36], [0.86, 0.31], [0.72, 0.44], [0.66, 0.55]], shade(far, -0.05));
    for (let i = 0; i < 14; i++) pine(c, 0.02 + R() * 0.24, 0.33 + R() * 0.08, 0.035 + R() * 0.04, shade(far, -0.14));
    for (let i = 0; i < 14; i++) pine(c, 0.74 + R() * 0.24, 0.34 + R() * 0.08, 0.035 + R() * 0.04, shade(far, -0.14));
    rect(c, 0.3, 0.44, 0.4, 0.12, shade(th.pal[4], 0.08));
  } else if (th.backdrop === 'terraces') {
    for (let i = 0; i < 7; i++) {
      const y = 0.3 + i * 0.035;
      rect(c, 0, y, 1, 0.036, i % 2 ? shade(far, 0.1) : far);
      c.beginPath(); c.moveTo(0, y);
      for (let x = 0; x <= 1; x += 0.125) c.quadraticCurveTo(x + 0.06, y + 0.02, x + 0.125, y);
      c.lineWidth = 0.004; c.strokeStyle = 'rgba(190,230,240,0.85)'; c.stroke();
    }
  } else if (th.backdrop === 'crystals' || th.backdrop === 'coral') {
    rect(c, 0, 0.3, 1, 0.26, shade(far, 0.04));
    for (let i = 0; i < 30; i++) {
      const x = R(), h = 0.07 + R() * 0.17, w = 0.014 + R() * 0.02;
      const col = th.backdrop === 'crystals' ? (i % 2 ? '#7ad8e8' : '#b48ce8') : (i % 2 ? '#ff8c69' : '#ff6b9d');
      poly(c, [[x - w, 0.55], [x, 0.55 - h], [x + w, 0.55]], col);
      poly(c, [[x, 0.55 - h], [x + w, 0.55], [x, 0.55]], shade(col.startsWith('#') ? col : '#888888', -0.1));
    }
    if (th.backdrop === 'coral') for (let i = 0; i < 12; i++) {
      const x = R(); c.beginPath(); c.moveTo(x, 0.56);
      c.quadraticCurveTo(x + Math.sin(t + i) * 0.02, 0.44, x + Math.sin(t * 1.3 + i) * 0.03, 0.34 + R() * 0.08);
      c.lineWidth = 0.008; c.strokeStyle = 'rgba(46,160,110,0.8)'; c.stroke();
    }
  }
}

function pine(c, x, y, h, col) {
  line(c, x, y, x, y - h * 0.25, h * 0.09, '#4d3a2a');
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), yy = y - h * (0.2 + i * 0.26);
    poly(c, [[x - w / 2, yy], [x + w / 2, yy], [x, yy - h * 0.42]], col);
  }
}
function roundTree(c, x, y, s, leaf, trunk = '#5c4030') {
  line(c, x, y, x, y - s * 0.55, s * 0.11, trunk);
  line(c, x, y - s * 0.4, x - s * 0.28, y - s * 0.72, s * 0.06, trunk);
  line(c, x, y - s * 0.45, x + s * 0.3, y - s * 0.78, s * 0.06, trunk);
  for (const [dx, dy, r] of [[0, -0.95, 0.42], [-0.34, -0.72, 0.3], [0.34, -0.74, 0.31], [0, -0.62, 0.34]])
    circ(c, x + dx * s, y + dy * s, r * s, leaf);
}
function palm(c, x, y, s, leaf) {
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.12, y - s * 0.6, x + s * 0.3, y - s);
  c.lineWidth = s * 0.09; c.strokeStyle = '#7a5a3a'; c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.08 + i * 0.14);
    c.beginPath(); c.moveTo(x + s * 0.3, y - s);
    c.quadraticCurveTo(x + s * 0.3 + Math.cos(a) * s * 0.42, y - s + Math.sin(a) * s * 0.34 - s * 0.1,
      x + s * 0.3 + Math.cos(a) * s * 0.62, y - s + Math.sin(a) * s * 0.3 + s * 0.16);
    c.lineWidth = s * 0.045; c.strokeStyle = leaf; c.stroke();
  }
  circ(c, x + s * 0.26, y - s * 0.96, s * 0.06, '#8c5a2e');
  circ(c, x + s * 0.36, y - s * 0.94, s * 0.055, '#8c5a2e');
}

function house(c, x, base, w, h, wall, roof, R, lit) {
  rect(c, x, base - h, w, h, wall);
  rect(c, x, base - h, w, 0.012, shade(wall, -0.12));
  for (let i = 0; i < 8; i++) circ(c, x + R() * w, base - R() * h, 0.0022, 'rgba(90,70,50,0.25)');
  poly(c, [[x - 0.014, base - h], [x + w + 0.014, base - h], [x + w / 2, base - h - w * 0.42]], roof);
  for (let i = 1; i < 4; i++) line(c, x - 0.01 + i * (w + 0.02) / 4, base - h - 0.004, x + w / 2, base - h - w * 0.4, 0.0025, shade(roof, -0.14));
  const cols = Math.max(1, Math.floor(w / 0.045));
  for (let i = 0; i < cols; i++) for (let j = 0; j < Math.floor(h / 0.075); j++) {
    const wx = x + 0.014 + i * (w - 0.028) / Math.max(1, cols - 0.4), wy = base - h + 0.025 + j * 0.075;
    rect(c, wx, wy, 0.024, 0.034, lit && R() > 0.35 ? '#ffd166' : '#33566b');
    rect(c, wx, wy, 0.024, 0.006, 'rgba(255,255,255,0.35)');
    line(c, wx + 0.012, wy, wx + 0.012, wy + 0.034, 0.002, 'rgba(60,45,35,0.6)');
  }
}

function paintMiddle(c, scene, side, t) {
  const th = scene.theme, R = rng(scene.index * 29 + 11), base = 0.665;
  const lit = NIGHT(th) || th.celestial === 'sunset';
  const m = th.middle;
  if (['village', 'harbour', 'canal', 'clockcity', 'market', 'market2'].includes(m)) {
    let x = -0.015;
    while (x < 1.0) {
      const w = m === 'canal' ? 0.085 + R() * 0.03 : 0.12 + R() * 0.09;
      const h = 0.17 + R() * 0.15;
      const wall = [th.pal[3], shade(th.pal[3], -0.06), shade(th.pal[6], 0.22), shade(th.pal[7], 0.18)][Math.floor(R() * 4)];
      house(c, x, base, w, h, wall, R() > 0.4 ? th.pal[2] : shade(th.pal[2], -0.1), R, lit);
      if (R() > 0.55) { // chimney with drifting smoke
        const cxp = x + w * 0.72, cyp = base - h - w * 0.3;
        rect(c, cxp, cyp - 0.035, 0.02, 0.045, '#8a6a55');
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.14 + i / 3 + R() * 0.0) % 1;
          circ(c, cxp + 0.01 + ph * 0.05, cyp - 0.045 - ph * 0.07, 0.008 + ph * 0.016, `rgba(240,240,245,${0.5 - ph * 0.4})`);
        }
      }
      x += w + 0.012;
    }
    if (m === 'harbour' || m === 'market2') for (const bx of [0.06, 0.86]) { // masts and sails
      line(c, bx, 0.68, bx, 0.3, 0.006, '#5c4030');
      poly(c, [[bx, 0.32], [bx, 0.58], [bx + 0.075, 0.58]], 'rgba(247,234,210,0.95)');
      poly(c, [[bx, 0.36], [bx, 0.58], [bx - 0.055, 0.58]], shade(th.pal[6], 0.1));
      line(c, bx, 0.3, bx + 0.05, 0.68, 0.002, 'rgba(60,45,35,0.6)');
    }
    if (m === 'clockcity') {
      rect(c, 0.455, 0.3, 0.09, 0.37, shade(th.pal[3], -0.04));
      poly(c, [[0.44, 0.3], [0.56, 0.3], [0.5, 0.19]], th.pal[2]);
      circ(c, 0.5, 0.37, 0.032, '#f7ead2');
      c.beginPath(); c.arc(0.5, 0.37, 0.032, 0, 7); c.lineWidth = 0.006; c.strokeStyle = th.pal[2]; c.stroke();
    }
  } else if (m === 'temple' || m === 'pagoda') {
    for (let i = 0; i < 4; i++) {
      const w = 0.52 - i * 0.1, y = base - i * 0.085;
      rect(c, 0.5 - w / 2, y - 0.07, w, 0.07, shade(th.pal[3], -i * 0.03));
      poly(c, [[0.5 - w / 2 - 0.045, y - 0.07], [0.5 + w / 2 + 0.045, y - 0.07], [0.5 + w / 2 - 0.02, y - 0.115], [0.5 - w / 2 + 0.02, y - 0.115]], th.pal[2]);
      for (let j = 0; j < 5; j++) rect(c, 0.5 - w / 2 + 0.03 + j * (w - 0.06) / 4, y - 0.055, 0.016, 0.045, lit ? '#ffd166' : '#33566b');
    }
    line(c, 0.5, 0.24, 0.5, 0.17, 0.006, th.pal[7]); circ(c, 0.5, 0.165, 0.011, th.pal[7]);
    roundTree(c, 0.1, base, 0.24, shade(th.pal[6], 0.05));
    roundTree(c, 0.92, base, 0.26, shade(th.pal[6], -0.02));
  } else if (m === 'caravan' || m === 'oasis' || m === 'festival' || m === 'circus') {
    for (const [x, w, h, col] of [[0.05, 0.3, 0.24, th.pal[3]], [0.38, 0.34, 0.3, shade(th.pal[3], -0.05)], [0.72, 0.28, 0.22, th.pal[3]]]) {
      poly(c, [[x, base], [x + w / 2, base - h], [x + w, base]], col);
      for (let i = 1; i < 5; i++) line(c, x + w / 2, base - h, x + (w * i) / 5, base, 0.004, i % 2 ? th.pal[6] : shade(col, -0.1));
      poly(c, [[x + w / 2 - 0.035, base], [x + w / 2, base - h * 0.55], [x + w / 2 + 0.035, base]], shade(col, -0.28));
      line(c, x + w / 2, base - h, x + w / 2, base - h - 0.045, 0.004, '#5c4030');
      poly(c, [[x + w / 2, base - h - 0.045], [x + w / 2 + 0.045, base - h - 0.032], [x + w / 2, base - h - 0.018]], th.pal[6]);
    }
    if (m === 'circus') { // ferris silhouette turning slowly behind the big top
      const fx = 0.88, fy = 0.4, fr = 0.13;
      c.beginPath(); c.arc(fx, fy, fr, 0, 7); c.lineWidth = 0.006; c.strokeStyle = 'rgba(247,234,210,0.9)'; c.stroke();
      for (let i = 0; i < 8; i++) {
        const a = t * 0.12 + i * Math.PI / 4;
        line(c, fx, fy, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 0.003, 'rgba(247,234,210,0.7)');
        circ(c, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 0.014, i % 2 ? th.pal[6] : th.pal[7]);
      }
      line(c, fx, fy, fx - 0.07, base, 0.006, '#5c4030'); line(c, fx, fy, fx + 0.07, base, 0.006, '#5c4030');
    }
    if (m === 'oasis') { palm(c, 0.08, base, 0.34, '#2e9a6b'); palm(c, 0.9, base, 0.38, '#23855c'); palm(c, 0.68, base, 0.26, '#35a874'); }
    if (m === 'caravan') for (const cxp of [0.16, 0.8]) { // resting camels
      c.beginPath(); c.ellipse(cxp, base - 0.045, 0.055, 0.032, 0, 0, 7); c.fillStyle = '#b98a5a'; c.fill();
      circ(cxp - 0.02, base - 0.085, 0.024, '#b98a5a'); circ(cxp + 0.025, base - 0.088, 0.022, '#a87a4e');
      line(c, cxp + 0.05, base - 0.06, cxp + 0.085, base - 0.13, 0.014, '#b98a5a');
      circ(c, cxp + 0.092, base - 0.135, 0.013, '#b98a5a');
      rect(c, cxp - 0.03, base - 0.1, 0.05, 0.028, th.pal[6]);
    }
  } else if (m === 'lighthouse' || m === 'observatory' || m === 'castle') {
    if (m === 'lighthouse') {
      for (let i = 0; i < 5; i++) poly(c, [[0.44 + i * 0.004, base - i * 0.075], [0.56 - i * 0.004, base - i * 0.075], [0.556 - i * 0.004, base - (i + 1) * 0.075], [0.444 + i * 0.004, base - (i + 1) * 0.075]], i % 2 ? '#f2ede2' : '#c0392b');
      rect(c, 0.462, base - 0.42, 0.076, 0.045, '#2e3a4d');
      circ(c, 0.5, base - 0.397, 0.02, '#ffe29a');
      const beam = 0.35 + 0.3 * Math.sin(t * 0.7);
      poly(c, [[0.5, base - 0.4], [0.5 + Math.cos(beam) * 0.5, base - 0.4 + Math.sin(beam) * 0.5], [0.5 + Math.cos(beam + 0.16) * 0.5, base - 0.4 + Math.sin(beam + 0.16) * 0.5]], 'rgba(255,226,154,0.28)');
      poly(c, [[0.45, base - 0.42], [0.55, base - 0.42], [0.5, base - 0.475]], '#2e3a4d');
      house(c, 0.08, base, 0.2, 0.16, th.pal[3], th.pal[2], R, true);
      house(c, 0.74, base, 0.18, 0.14, shade(th.pal[3], -0.05), th.pal[2], R, true);
    } else if (m === 'observatory') {
      rect(c, 0.34, base - 0.2, 0.32, 0.2, th.pal[3]);
      c.beginPath(); c.arc(0.5, base - 0.2, 0.16, Math.PI, 0); c.fillStyle = th.pal[2]; c.fill();
      rect(c, 0.485, base - 0.37, 0.03, 0.05, shade(th.pal[2], -0.1));
      line(c, 0.5, base - 0.3, 0.66, base - 0.44, 0.02, '#d8dce8');
      line(c, 0.66, base - 0.44, 0.685, base - 0.462, 0.026, th.pal[7]);
      for (let i = 0; i < 4; i++) rect(c, 0.38 + i * 0.07, base - 0.13, 0.03, 0.045, '#ffd166');
      house(c, 0.04, base, 0.18, 0.15, shade(th.pal[3], -0.08), shade(th.pal[2], -0.08), R, true);
      house(c, 0.8, base, 0.16, 0.13, shade(th.pal[3], -0.05), shade(th.pal[2], -0.05), R, true);
    } else {
      rect(c, 0.3, base - 0.3, 0.4, 0.3, th.pal[3]);
      for (const tx of [0.26, 0.66]) {
        rect(c, tx, base - 0.42, 0.09, 0.42, shade(th.pal[3], -0.05));
        poly(c, [[tx - 0.015, base - 0.42], [tx + 0.105, base - 0.42], [tx + 0.045, base - 0.54]], th.pal[2]);
        rect(c, tx + 0.032, base - 0.36, 0.026, 0.045, lit ? '#ffd166' : '#33566b');
      }
      for (let i = 0; i < 8; i++) rect(c, 0.3 + i * 0.05, base - 0.335, 0.03, 0.035, th.pal[3]);
      poly(c, [[0.44, base], [0.44, base - 0.14], [0.5, base - 0.2], [0.56, base - 0.14], [0.56, base]], '#3a3230');
      for (let i = 0; i < 5; i++) rect(c, 0.34 + i * 0.075, base - 0.24, 0.024, 0.04, lit ? '#ffd166' : '#33566b');
      line(c, 0.5, base - 0.3, 0.5, base - 0.42, 0.005, '#5c4030');
      poly(c, [[0.5, base - 0.42], [0.565, base - 0.4], [0.5, base - 0.378]], th.pal[6]);
    }
  } else if (m === 'station' || m === 'station2' || m === 'mine' || m === 'farm') {
    house(c, 0.03, base, 0.26, 0.2, th.pal[3], th.pal[2], R, lit);
    house(c, 0.72, base, 0.24, 0.18, shade(th.pal[3], -0.05), th.pal[2], R, lit);
    if (m === 'mine') {
      poly(c, [[0.38, base], [0.47, base - 0.34], [0.53, base - 0.34], [0.62, base]], '#4d3a2e');
      line(c, 0.42, base - 0.12, 0.58, base - 0.12, 0.008, '#6b4a2e');
      line(c, 0.45, base - 0.24, 0.55, base - 0.24, 0.008, '#6b4a2e');
      circ(c, 0.5, base - 0.34, 0.028, '#2e2e3a'); circ(c, 0.5, base - 0.34, 0.014, '#8a8a9a');
      poly(c, [[0.42, base], [0.44, base - 0.13], [0.5, base - 0.17], [0.56, base - 0.13], [0.58, base]], '#191922');
      for (const gx of [0.36, 0.62]) poly(c, [[gx, base], [gx + 0.02, base - 0.09], [gx + 0.04, base]], '#7ad8e8');
    } else if (m === 'farm') {
      rect(c, 0.36, base - 0.24, 0.28, 0.24, '#a03d2d');
      poly(c, [[0.33, base - 0.24], [0.67, base - 0.24], [0.58, base - 0.36], [0.42, base - 0.36]], '#7a2e2e');
      rect(c, 0.46, base - 0.15, 0.08, 0.15, '#f7ead2');
      line(c, 0.46, base - 0.15, 0.54, base, 0.005, '#a03d2d'); line(c, 0.54, base - 0.15, 0.46, base, 0.005, '#a03d2d');
      rect(c, 0.68, base - 0.34, 0.055, 0.34, '#c9ccd2');
      c.beginPath(); c.arc(0.707, base - 0.34, 0.028, Math.PI, 0); c.fillStyle = '#9aa0a8'; c.fill();
    } else { // train across the middle ground, steam puffs rising
      const ty = base - 0.115, drift = Math.sin(t * 0.5) * 0.004;
      rect(c, 0.3 + drift, ty, 0.34, 0.085, m === 'station' ? '#c0392b' : '#2e4a3a');
      rect(c, 0.3 + drift, ty, 0.34, 0.018, shade(m === 'station' ? '#c0392b' : '#2e4a3a', -0.12));
      for (let i = 0; i < 5; i++) rect(c, 0.325 + drift + i * 0.062, ty + 0.028, 0.04, 0.032, '#ffe9b0');
      rect(c, 0.62 + drift, ty - 0.045, 0.09, 0.13, '#2e2e3a');
      rect(c, 0.675 + drift, ty - 0.085, 0.028, 0.05, '#2e2e3a');
      for (let i = 0; i < 4; i++) {
        const ph = (t * 0.22 + i / 4) % 1;
        circ(c, 0.69 + drift - ph * 0.12, ty - 0.1 - ph * 0.09, 0.014 + ph * 0.026, `rgba(245,245,248,${0.75 - ph * 0.6})`);
      }
      for (const wx of [0.35, 0.45, 0.55, 0.66]) { circ(c, wx + drift, base - 0.018, 0.02, '#1d1d26'); circ(c, wx + drift, base - 0.018, 0.008, '#8a8a9a'); }
      line(c, 0, base - 0.004, 1, base - 0.004, 0.006, '#4d463f');
      for (let i = 0; i < 16; i++) rect(c, i * 0.064, base - 0.012, 0.03, 0.008, '#6b5a48');
    }
  } else if (m === 'balloons') {
    house(c, 0.04, base, 0.2, 0.15, th.pal[3], th.pal[2], R, false);
    house(c, 0.78, base, 0.18, 0.14, shade(th.pal[3], -0.05), th.pal[2], R, false);
    for (const [bx, by, s, col] of [[0.3, 0.3, 0.085, th.pal[6]], [0.62, 0.24, 0.065, th.pal[7]], [0.85, 0.36, 0.05, '#c0396b']]) {
      const bob = Math.sin(t * 0.7 + bx * 9) * 0.008;
      c.beginPath(); c.ellipse(bx, by + bob, s * 0.78, s, 0, 0, 7); c.fillStyle = col; c.fill();
      c.beginPath(); c.ellipse(bx, by + bob, s * 0.34, s, 0, 0, 7); c.fillStyle = 'rgba(247,234,210,0.9)'; c.fill();
      line(c, bx - s * 0.4, by + bob + s * 0.85, bx - 0.016, by + bob + s + 0.045, 0.0025, '#5c4030');
      line(c, bx + s * 0.4, by + bob + s * 0.85, bx + 0.016, by + bob + s + 0.045, 0.0025, '#5c4030');
      rect(c, bx - 0.018, by + bob + s + 0.045, 0.036, 0.028, '#8c5a2e');
    }
  } else if (m === 'domes') {
    for (const [x, r] of [[0.2, 0.17], [0.5, 0.21], [0.8, 0.15]]) {
      c.beginPath(); c.arc(x, base, r, Math.PI, 0);
      c.fillStyle = 'rgba(150,220,240,0.4)'; c.fill();
      c.lineWidth = 0.005; c.strokeStyle = 'rgba(220,250,255,0.85)'; c.stroke();
      for (let i = -2; i <= 2; i++) line(c, x, base - r, x + i * r * 0.42, base, 0.0025, 'rgba(220,250,255,0.5)');
      house(c, x - r * 0.45, base, r * 0.9, r * 0.75, th.pal[3], th.pal[2], R, true);
    }
    for (let i = 0; i < 9; i++) { // fish drifting past the glass
      const fx = (R() + t * 0.008 * (i % 2 ? 1 : -1) + 1) % 1, fy = 0.2 + R() * 0.3;
      c.beginPath(); c.ellipse(fx, fy, 0.016, 0.007, 0, 0, 7); c.fillStyle = i % 2 ? '#ffb84d' : '#ff8c69'; c.fill();
      poly(c, [[fx - 0.016, fy], [fx - 0.026, fy - 0.009], [fx - 0.026, fy + 0.009]], '#e8873a');
    }
  } else if (m === 'grove') {
    for (let i = 0; i < 26; i++) {
      const x = R(), h = 0.3 + R() * 0.22;
      line(c, x, base, x + (R() - 0.5) * 0.03, base - h, 0.011, i % 2 ? '#5c9a52' : '#4d8a46');
      for (let j = 1; j < 5; j++) line(c, x - 0.008, base - h * j / 5, x + 0.008, base - h * j / 5, 0.003, '#3f7d3a');
      for (let j = 0; j < 4; j++) {
        const ly = base - h * (0.55 + R() * 0.45);
        c.beginPath(); c.ellipse(x + (R() - 0.5) * 0.07, ly, 0.026, 0.007, (R() - 0.5) * 1.2, 0, 7);
        c.fillStyle = 'rgba(92,168,82,0.9)'; c.fill();
      }
    }
    house(c, 0.4, base, 0.2, 0.15, th.pal[3], th.pal[2], R, false);
  }
  // Natural change 6: one window warms from cool glass to lamplight.
  rect(c, 0.082, 0.405, 0.046, 0.06, '#5c4030');
  rect(c, 0.087, 0.41, 0.036, 0.05, side ? '#ffca6a' : '#7a9ab8');
  if (side) { const g = c.createRadialGradient(0.105, 0.435, 0.005, 0.105, 0.435, 0.09);
    g.addColorStop(0, 'rgba(255,202,106,0.5)'); g.addColorStop(1, 'rgba(255,202,106,0)');
    rect(c, 0.015, 0.345, 0.18, 0.18, g); }
  line(c, 0.105, 0.41, 0.105, 0.46, 0.003, '#5c4030');
  line(c, 0.087, 0.435, 0.123, 0.435, 0.003, '#5c4030');
  rect(c, 0.078, 0.465, 0.054, 0.01, '#5c4030');
  for (let i = 0; i < 4; i++) circ(c, 0.088 + i * 0.012, 0.462, 0.006, th.pal[6]);
}

function paintGround(c, scene, side, t) {
  const th = scene.theme, R = rng(scene.index * 41 + 7);
  const g = c.createLinearGradient(0, 0.66, 0, 1);
  g.addColorStop(0, th.pal[4]); g.addColorStop(1, th.pal[5]);
  rect(c, 0, 0.66, 1, 0.34, g);
  rect(c, 0, 0.66, 1, 0.008, shade(th.pal[4], 0.08));
  if (th.ground === 'water') {
    // Natural change 5: wave phase and foam have moved on in ten minutes.
    for (let row = 0; row < 7; row++) {
      const y = 0.7 + row * 0.042;
      c.beginPath();
      for (let x = 0; x <= 1.01; x += 0.04) {
        const yy = y + Math.sin(x * 22 + t * 1.6 + row * 1.3 + side * 2.4) * 0.005;
        x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
      }
      c.lineWidth = 0.0035; c.strokeStyle = `rgba(255,255,255,${0.22 + row * 0.05})`; c.stroke();
    }
    for (let i = 0; i < 26; i++) { // sun or moon glitter path
      const x = 0.82 + side * 0.038 + (R() - 0.5) * 0.16, y = 0.69 + R() * 0.28;
      line(c, x - 0.014, y, x + 0.014, y, 0.003, 'rgba(255,226,154,0.55)');
    }
    for (const bx of [0.07, 0.93]) { // moored boats bobbing at the edges
      const bob = Math.sin(t * 1.3 + bx * 8) * 0.006;
      poly(c, [[bx - 0.055, 0.82 + bob], [bx + 0.055, 0.82 + bob], [bx + 0.035, 0.865 + bob], [bx - 0.035, 0.865 + bob]], th.pal[6]);
      rect(c, bx - 0.055, 0.812 + bob, 0.11, 0.01, shade(th.pal[6], -0.12));
      line(c, bx, 0.82 + bob, bx, 0.72 + bob, 0.004, '#5c4030');
      poly(c, [[bx, 0.73 + bob], [bx, 0.81 + bob], [bx + 0.042, 0.81 + bob]], 'rgba(247,234,210,0.95)');
    }
  } else {
    // A worn path sweeping to the middle ground, edged with stones.
    poly(c, [[0.4, 1], [0.47, 0.67], [0.55, 0.67], [0.66, 1]], shade(th.pal[4], 0.13));
    for (let i = 0; i < 40; i++) circ(c, 0.42 + R() * 0.2, 0.69 + R() * 0.3, 0.003 + R() * 0.004, 'rgba(90,75,60,0.35)');
    if (th.ground === 'grass' || th.ground === 'field') {
      for (let i = 0; i < 130; i++) {
        const x = R(), y = 0.68 + R() * 0.31, s = 0.008 + (y - 0.66) * 0.05;
        line(c, x, y, x + (R() - 0.5) * 0.01, y - s, 0.0022, shade(th.pal[5], (R() - 0.3) * 0.12));
      }
      for (let i = 0; i < 46; i++) {
        const x = R(), y = 0.7 + R() * 0.28;
        circ(c, x, y, 0.0055, [th.pal[6], th.pal[7], '#ffffff', '#ffd166'][i % 4]);
        circ(c, x, y, 0.0022, '#e8873a');
      }
      if (th.ground === 'field') for (let i = 0; i < 34; i++) { // sunflower heads
        const x = R(), y = 0.72 + R() * 0.24, s = 0.014 + (y - 0.66) * 0.05;
        line(c, x, y + s * 1.6, x, y, 0.003, '#4d7d3a');
        for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; circ(c, x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8, s * 0.42, '#f7c948'); }
        circ(c, x, y, s * 0.55, '#6b4a2e');
      }
    }
    if (th.ground === 'sand' || th.ground === 'snow' || th.ground === 'stone') {
      for (let i = 0; i < 160; i++) circ(c, R(), 0.68 + R() * 0.31, 0.0018 + R() * 0.0026,
        th.ground === 'snow' ? 'rgba(255,255,255,0.8)' : 'rgba(70,55,40,0.28)');
      for (let i = 0; i < 10; i++) { const x = R(), y = 0.72 + R() * 0.24;
        c.beginPath(); c.ellipse(x, y, 0.02 + R() * 0.025, 0.008, 0, 0, 7);
        c.fillStyle = th.ground === 'snow' ? 'rgba(205,225,242,0.8)' : 'rgba(0,0,0,0.13)'; c.fill(); }
      if (th.ground === 'stone') for (let i = 0; i < 6; i++)
        line(c, 0, 0.71 + i * 0.05, 1, 0.7 + i * 0.052, 0.0025, 'rgba(0,0,0,0.18)');
    }
    // Picket fence and foreground stones frame the diorama.
    for (let x = 0.015; x < 1; x += 0.045) {
      if (x > 0.38 && x < 0.62) continue;
      rect(c, x, 0.685, 0.009, 0.05, shade(th.pal[3], -0.18));
      poly(c, [[x, 0.685], [x + 0.009, 0.685], [x + 0.0045, 0.675]], shade(th.pal[3], -0.18));
    }
    line(c, 0, 0.7, 0.39, 0.7, 0.005, shade(th.pal[3], -0.22));
    line(c, 0.61, 0.7, 1, 0.7, 0.005, shade(th.pal[3], -0.22));
  }
  // Natural change 5 (land): puddle sheen and weather-worn patches shift.
  if (th.ground !== 'water') {
    c.beginPath(); c.ellipse(0.7, 0.93, 0.075 + side * 0.02, 0.02, 0, 0, 7);
    c.fillStyle = side ? 'rgba(150,200,235,0.5)' : 'rgba(150,200,235,0.28)'; c.fill();
    c.beginPath(); c.ellipse(0.68, 0.925, 0.04, 0.009, 0, 0, 7);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fill();
  }
}

function paintCharacter(c, scene, side, t) {
  const th = scene.theme;
  // The traveller is a different person in each diorama: skin, hair and hat
  // style rotate by scene (never by side, so none of it is a difference).
  const [skin, hair] = [['#f0c096', '#4d3320'], ['#c98a5e', '#241a12'],
    ['#8c5a3a', '#140f0a'], ['#f7d7b8', '#8c5a2e']][Math.floor(rng(scene.index * 7 + 24)() * 4)];
  const x = 0.24, base = 0.985, bob = Math.sin(t * 1.8) * 0.003;
  // Natural change 4: the long shadow stretches further in ten minutes.
  const shLen = 0.1 + side * 0.075;
  poly(c, [[x - 0.035, base], [x + 0.035, base], [x + 0.035 + shLen, base - 0.028], [x - 0.02 + shLen, base - 0.032]], 'rgba(30,30,50,0.32)');
  // Legs, boots, coat with belt and buttons, scarf, arms, bag.
  rect(c, x - 0.026, base - 0.085, 0.02, 0.075, '#3a3a4d');
  rect(c, x + 0.008, base - 0.085, 0.02, 0.075, '#32323f');
  rr(c, x - 0.032, base - 0.016, 0.032, 0.016, 0.006, '#2e2018');
  rr(c, x + 0.004, base - 0.016, 0.032, 0.016, 0.006, '#2e2018');
  poly(c, [[x - 0.052, base - 0.07], [x - 0.04, base - 0.21 + bob], [x + 0.04, base - 0.21 + bob], [x + 0.052, base - 0.07]], th.coat);
  rect(c, x - 0.046, base - 0.125 + bob, 0.092, 0.016, shade(th.coat, -0.18));
  rect(c, x - 0.009, base - 0.125 + bob, 0.018, 0.016, '#e8c33a');
  for (let i = 0; i < 3; i++) circ(c, x, base - 0.19 + bob + i * 0.028, 0.004, '#f7ead2');
  line(c, x - 0.04, base - 0.2 + bob, x - 0.075, base - 0.11 + Math.sin(t * 1.8) * 0.006, 0.02, th.coat);
  line(c, x + 0.04, base - 0.2 + bob, x + 0.078, base - 0.13 - Math.sin(t * 1.8) * 0.006, 0.02, th.coat);
  circ(c, x - 0.077, base - 0.105 + Math.sin(t * 1.8) * 0.006, 0.011, skin);
  circ(c, x + 0.08, base - 0.125 - Math.sin(t * 1.8) * 0.006, 0.011, skin);
  rr(c, x + 0.058, base - 0.115, 0.045, 0.055, 0.008, '#8c5a2e');
  rect(c, x + 0.058, base - 0.115, 0.045, 0.014, '#6e4525');
  circ(c, x + 0.08, base - 0.088, 0.006, '#e8c33a');
  // Head: face, rosy cheeks, eyes, smile, hair, wide hat with band.
  const hy = base - 0.255 + bob;
  circ(c, x, hy, 0.042, skin);
  c.beginPath(); c.arc(x, hy - 0.008, 0.042, Math.PI * 1.05, Math.PI * 1.95); c.fillStyle = hair; c.fill();
  circ(c, x - 0.024, hy + 0.014, 0.009, 'rgba(240,130,120,0.55)');
  circ(c, x + 0.024, hy + 0.014, 0.009, 'rgba(240,130,120,0.55)');
  circ(c, x - 0.015, hy - 0.002, 0.0045, '#2e2018');
  circ(c, x + 0.015, hy - 0.002, 0.0045, '#2e2018');
  c.beginPath(); c.arc(x, hy + 0.008, 0.014, 0.25, Math.PI - 0.25);
  c.lineWidth = 0.0035; c.strokeStyle = '#8c4a3a'; c.stroke();
  poly(c, [[x - 0.02, hy + 0.032], [x + 0.02, hy + 0.032], [x + 0.026, hy + 0.062], [x - 0.026, hy + 0.062]], th.pal[7]);
  const hatStyle = Math.floor(rng(scene.index * 3 + 18)() * 4);
  if (hatStyle === 1) { // peaked cap
    c.beginPath(); c.ellipse(x, hy - 0.038, 0.04, 0.032, 0, Math.PI, 0); c.fillStyle = th.hat; c.fill();
    c.beginPath(); c.ellipse(x + 0.045, hy - 0.034, 0.032, 0.009, 0.15, 0, 7); c.fillStyle = shade(th.hat, -0.18); c.fill();
    circ(c, x, hy - 0.072, 0.008, th.pal[6]);
  } else if (hatStyle === 2) { // wrapped turban with a jewel
    c.beginPath(); c.ellipse(x, hy - 0.045, 0.047, 0.034, 0, 0, 7); c.fillStyle = th.hat; c.fill();
    c.beginPath(); c.ellipse(x, hy - 0.058, 0.036, 0.024, 0.3, 0, 7); c.fillStyle = shade(th.hat, 0.1); c.fill();
    circ(c, x, hy - 0.045, 0.009, th.pal[6]); circ(c, x, hy - 0.045, 0.004, '#fff');
  } else if (hatStyle === 3) { // tall pointed hat
    poly(c, [[x - 0.045, hy - 0.028], [x + 0.045, hy - 0.028], [x + 0.012, hy - 0.125]], th.hat);
    c.beginPath(); c.ellipse(x, hy - 0.028, 0.055, 0.011, 0, 0, 7); c.fillStyle = shade(th.hat, -0.14); c.fill();
    circ(c, x + 0.012, hy - 0.128, 0.009, th.pal[6]);
    rect(c, x - 0.04, hy - 0.045, 0.08, 0.011, th.pal[7]);
  } else { // wide brim
    c.beginPath(); c.ellipse(x, hy - 0.03, 0.062, 0.013, 0, 0, 7); c.fillStyle = th.hat; c.fill();
    c.beginPath(); c.ellipse(x, hy - 0.042, 0.036, 0.03, 0, Math.PI, 0); c.fillStyle = th.hat; c.fill();
    rect(c, x - 0.036, hy - 0.042, 0.072, 0.01, shade(th.hat, -0.16));
    circ(c, x + 0.033, hy - 0.037, 0.008, th.pal[6]);
  }
  // Companion animal sitting by the path, tail wagging.
  const ax = 0.585, ay = 0.975, panda = scene.theme.middle === 'grove';
  const [coatA, coatB, coatC] = [['#c98d52', '#d8a05e', '#a87a4e'], ['#8a8f98', '#a8adb5', '#6e7278'],
    ['#e8dcc4', '#f2ead8', '#c9b896'], ['#4a4038', '#5c5044', '#332c26']][Math.floor(rng(scene.index * 5 + 40)() * 4)];
  c.beginPath(); c.ellipse(ax, ay - 0.032, 0.04, 0.033, 0, 0, 7);
  c.fillStyle = panda ? '#f2f0e8' : coatA; c.fill();
  if (!panda && coatA === '#4a4038') circ(c, ax - 0.012, ay - 0.042, 0.015, '#e8dcc4');
  circ(c, ax + 0.032, ay - 0.075, 0.027, panda ? '#f2f0e8' : coatB);
  circ(c, ax + 0.014, ay - 0.098, 0.011, panda ? '#2e2e2e' : coatC);
  circ(c, ax + 0.05, ay - 0.098, 0.011, panda ? '#2e2e2e' : coatC);
  if (panda) { circ(c, ax + 0.023, ay - 0.078, 0.008, '#2e2e2e'); circ(c, ax + 0.042, ay - 0.078, 0.008, '#2e2e2e'); }
  circ(c, ax + 0.025, ay - 0.076, 0.0035, '#2e2018');
  circ(c, ax + 0.041, ay - 0.076, 0.0035, '#2e2018');
  c.beginPath(); c.ellipse(ax + 0.033, ay - 0.063, 0.007, 0.005, 0, 0, 7); c.fillStyle = '#2e2018'; c.fill();
  const wag = Math.sin(t * 6) * 0.02;
  c.beginPath(); c.moveTo(ax - 0.038, ay - 0.04);
  c.quadraticCurveTo(ax - 0.07, ay - 0.07 + wag, ax - 0.062, ay - 0.1 + wag);
  c.lineWidth = 0.011; c.strokeStyle = panda ? '#2e2e2e' : coatC; c.stroke();
  rect(c, ax - 0.028, ay - 0.02, 0.013, 0.02, panda ? '#2e2e2e' : coatC);
  rect(c, ax + 0.018, ay - 0.02, 0.013, 0.02, panda ? '#2e2e2e' : coatC);
  if (!panda) rect(c, ax + 0.012, ay - 0.058, 0.04, 0.009, th.pal[6]);
}

// The twelve impossible props. Each is anchored to the scene with posts, strings,
// plinths or frames that stay put, so the mutation itself is the only change.
function paintProps(c, scene, side, t) {
  const th = scene.theme, D = {};
  for (const d of scene.differences) D[d.type] = d;
  const sway = Math.sin(t * 1.4) * 0.004;

  { // VANISHED: lantern hanging from a curved post; later only the empty hook.
    const d = D.VANISHED;
    line(c, d.x - 0.055, 0.665, d.x - 0.055, d.y - 0.075, 0.009, '#4d3a2a');
    c.beginPath(); c.moveTo(d.x - 0.055, d.y - 0.075);
    c.quadraticCurveTo(d.x - 0.02, d.y - 0.1, d.x, d.y - 0.07);
    c.lineWidth = 0.007; c.strokeStyle = '#4d3a2a'; c.stroke();
    if (!side) {
      line(c, d.x, d.y - 0.07, d.x + sway, d.y - 0.045, 0.003, '#4d3a2a');
      const lx = d.x + sway;
      const g = c.createRadialGradient(lx, d.y, 0.005, lx, d.y, 0.075);
      g.addColorStop(0, 'rgba(255,202,106,0.65)'); g.addColorStop(1, 'rgba(255,202,106,0)');
      rect(c, lx - 0.075, d.y - 0.075, 0.15, 0.15, g);
      rr(c, lx - 0.026, d.y - 0.045, 0.052, 0.09, 0.014, th.pal[6]);
      rr(c, lx - 0.018, d.y - 0.036, 0.036, 0.072, 0.01, '#ffca6a');
      for (let i = -1; i <= 1; i++) line(c, lx + i * 0.012, d.y - 0.04, lx + i * 0.012, d.y + 0.04, 0.0025, shade(th.pal[6], -0.15));
      rect(c, lx - 0.02, d.y - 0.052, 0.04, 0.01, '#4d3a2a');
      rect(c, lx - 0.02, d.y + 0.042, 0.04, 0.01, '#4d3a2a');
      line(c, lx, d.y + 0.052, lx, d.y + 0.075, 0.004, th.pal[6]);
    }
  }
  { // APPEARED: a kite that was simply not there ten minutes ago.
    const d = D.APPEARED;
    if (side) {
      const kx = d.x + Math.sin(t * 1.1) * 0.006, ky = d.y + Math.cos(t * 0.9) * 0.006;
      c.beginPath(); c.moveTo(kx, ky + 0.055);
      c.quadraticCurveTo(kx - 0.06, ky + 0.24, kx - 0.13, 0.72);
      c.lineWidth = 0.0025; c.strokeStyle = 'rgba(60,50,40,0.65)'; c.stroke();
      poly(c, [[kx, ky - 0.062], [kx + 0.045, ky], [kx, ky + 0.062], [kx - 0.045, ky]], th.pal[6]);
      poly(c, [[kx, ky - 0.062], [kx + 0.045, ky], [kx, ky]], th.pal[7]);
      poly(c, [[kx, ky + 0.062], [kx - 0.045, ky], [kx, ky]], shade(th.pal[6], -0.12));
      line(c, kx, ky - 0.062, kx, ky + 0.062, 0.003, 'rgba(255,255,255,0.7)');
      for (let i = 0; i < 4; i++) {
        const tx = kx + Math.sin(t * 2 + i) * 0.012, ty = ky + 0.075 + i * 0.032;
        poly(c, [[tx - 0.014, ty], [tx + 0.014, ty], [tx, ty + 0.018]], i % 2 ? th.pal[7] : th.pal[6]);
      }
    }
  }
  { // REPAINTED: the big arched door changes colour entirely.
    const d = D.REPAINTED, col = side ? th.pal[7] : th.pal[6];
    rect(c, d.x - 0.068, d.y - 0.115, 0.136, 0.235, shade(th.pal[3], -0.1));
    c.beginPath(); c.moveTo(d.x - 0.052, d.y + 0.11); c.lineTo(d.x - 0.052, d.y - 0.045);
    c.arc(d.x, d.y - 0.045, 0.052, Math.PI, 0); c.lineTo(d.x + 0.052, d.y + 0.11); c.closePath();
    c.fillStyle = col; c.fill();
    for (let i = -2; i <= 2; i++) line(c, d.x + i * 0.02, d.y - 0.085 + Math.abs(i) * 0.014, d.x + i * 0.02, d.y + 0.105, 0.003, shade(col, -0.16));
    c.beginPath(); c.arc(d.x, d.y - 0.045, 0.034, Math.PI, 0);
    c.lineWidth = 0.005; c.strokeStyle = shade(col, -0.2); c.stroke();
    circ(c, d.x + 0.036, d.y + 0.02, 0.008, '#e8c33a');
    rect(c, d.x - 0.062, d.y + 0.11, 0.124, 0.014, '#8a7a68');
    rect(c, d.x - 0.075, d.y + 0.124, 0.15, 0.014, '#77685a');
    circ(c, d.x - 0.045, d.y + 0.1, 0.011, th.pal[7]); circ(c, d.x + 0.048, d.y + 0.102, 0.01, th.pal[6]);
  }
  { // MOVED: the bird hops to the other end of its perch by itself.
    const d = D.MOVED, bx = d.x + (side ? 0.042 : -0.042), by = d.y + (side ? -0.028 : 0.012);
    line(c, d.x - 0.085, d.y + 0.045, d.x + 0.085, d.y - 0.005, 0.009, '#5c4030');
    line(c, d.x - 0.05, d.y + 0.03, d.x - 0.075, d.y - 0.01, 0.005, '#5c4030');
    for (let i = 0; i < 5; i++) circ(c, d.x - 0.08 + i * 0.04, d.y + 0.035 - i * 0.012, 0.013, shade(th.pal[5], 0.06));
    c.beginPath(); c.ellipse(bx, by, 0.032, 0.024, -0.25, 0, 7); c.fillStyle = th.pal[7]; c.fill();
    circ(c, bx + 0.028, by - 0.02, 0.016, shade(th.pal[7], 0.06));
    poly(c, [[bx + 0.042, by - 0.022], [bx + 0.06, by - 0.016], [bx + 0.042, by - 0.011]], '#e8873a');
    circ(c, bx + 0.032, by - 0.024, 0.0035, '#1d1d26');
    c.beginPath(); c.ellipse(bx - 0.004, by - 0.004, 0.02, 0.011, -0.5, 0, 7); c.fillStyle = shade(th.pal[7], -0.14); c.fill();
    poly(c, [[bx - 0.03, by + 0.006], [bx - 0.062, by + 0.026], [bx - 0.026, by + 0.02]], shade(th.pal[7], -0.1));
    circ(c, bx + 0.012, by + 0.008, 0.011, 'rgba(255,255,255,0.75)');
    line(c, bx, by + 0.022, bx, by + 0.038, 0.003, '#e8873a');
  }
  { // RESIZED: the potted tree grows half again in ten minutes.
    const d = D.RESIZED, s = side ? 1.55 : 1.0;
    poly(c, [[d.x - 0.032, d.y + 0.105], [d.x + 0.032, d.y + 0.105], [d.x + 0.042, d.y + 0.045], [d.x - 0.042, d.y + 0.045]], '#b05a35');
    rect(c, d.x - 0.045, d.y + 0.032, 0.09, 0.016, '#8c4527');
    line(c, d.x, d.y + 0.045, d.x, d.y - 0.01 * s, 0.009, '#5c4030');
    for (const [dx, dy, r] of [[0, -0.055, 0.045], [-0.038, -0.025, 0.033], [0.038, -0.025, 0.033], [0, -0.015, 0.036]])
      circ(c, d.x + dx * s, d.y + dy * s, r * s, shade(th.pal[5], 0.1));
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4, rr2 = 0.04 * s;
      circ(c, d.x + Math.cos(a) * rr2, d.y - 0.035 * s + Math.sin(a) * rr2 * 0.8, 0.0075, th.pal[6]);
    }
  }
  { // MIRRORED: the arrow board points the wrong way, star and all.
    const d = D.MIRRORED, dir = side ? -1 : 1;
    line(c, d.x, d.y + 0.11, d.x, d.y - 0.045, 0.011, '#5c4030');
    c.save(); c.translate(d.x, d.y); c.scale(dir, 1);
    poly(c, [[-0.055, -0.034], [0.028, -0.034], [0.062, 0], [0.028, 0.034], [-0.055, 0.034]], th.pal[7]);
    poly(c, [[-0.045, -0.025], [0.022, -0.025], [0.05, 0], [0.022, 0.025], [-0.045, 0.025]], '#f7ead2');
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.008 : 0.017;
      const px = -0.018 + Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = th.pal[6]; c.fill();
    line(c, 0.008, 0, 0.04, 0, 0.007, th.pal[6]);
    c.restore();
    circ(c, d.x, d.y - 0.052, 0.009, th.pal[6]);
  }
  { // RELABELLED: the hanging sign board, repainted with a different word.
    const d = D.RELABELLED;
    line(c, d.x - 0.1, d.y - 0.085, d.x + 0.1, d.y - 0.085, 0.008, '#4d3a2a');
    line(c, d.x - 0.1, d.y - 0.085, d.x - 0.1, d.y + 0.1, 0.008, '#4d3a2a');
    line(c, d.x + 0.1, d.y - 0.085, d.x + 0.1, d.y + 0.1, 0.008, '#4d3a2a');
    const sx = d.x + sway * 0.6;
    line(c, d.x - 0.055, d.y - 0.085, sx - 0.055, d.y - 0.038, 0.0025, '#4d3a2a');
    line(c, d.x + 0.055, d.y - 0.085, sx + 0.055, d.y - 0.038, 0.0025, '#4d3a2a');
    rr(c, sx - 0.085, d.y - 0.04, 0.17, 0.08, 0.01, side ? th.pal[7] : th.pal[6]);
    rr(c, sx - 0.077, d.y - 0.033, 0.154, 0.066, 0.008, '#f7ead2');
    c.fillStyle = '#2e2a3a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const word = th.sign[side];
    const fontSize = word.length <= 4 ? 0.042 : word.length <= 6 ? 0.036
      : word.length === 7 ? 0.032 : word.length === 8 ? 0.029
      : word.length === 9 ? 0.026 : 0.0215;
    c.font = `700 ${fontSize}px Georgia, serif`;
    c.fillText(word, sx, d.y + 0.002);
    circ(c, sx - 0.068, d.y - 0.026, 0.004, '#8a7a68'); circ(c, sx + 0.068, d.y - 0.026, 0.004, '#8a7a68');
  }
  { // SWAPPED: the two barrels trade colours and places.
    const d = D.SWAPPED;
    for (const [off, col] of [[-0.047, side ? th.pal[7] : th.pal[6]], [0.047, side ? th.pal[6] : th.pal[7]]]) {
      const bx = d.x + off;
      c.beginPath(); c.ellipse(bx, d.y, 0.04, 0.052, 0, 0, 7); c.fillStyle = col; c.fill();
      c.beginPath(); c.ellipse(bx, d.y - 0.05, 0.032, 0.01, 0, 0, 7); c.fillStyle = shade(col, 0.1); c.fill();
      for (const yy of [-0.028, 0.012]) {
        c.beginPath(); c.ellipse(bx, d.y + yy, 0.041, 0.012, 0, 0.15, Math.PI - 0.15);
        c.lineWidth = 0.006; c.strokeStyle = shade(col, -0.2); c.stroke();
      }
      circ(c, bx, d.y - 0.012, 0.011, 'rgba(247,234,210,0.9)');
    }
  }
  { // PATTERNED: stall awning stripes become polka dots.
    const d = D.PATTERNED;
    line(c, d.x - 0.085, d.y + 0.13, d.x - 0.085, d.y - 0.045, 0.008, '#5c4030');
    line(c, d.x + 0.085, d.y + 0.13, d.x + 0.085, d.y - 0.045, 0.008, '#5c4030');
    rect(c, d.x - 0.09, d.y + 0.075, 0.18, 0.055, '#8c5a2e');
    rect(c, d.x - 0.09, d.y + 0.075, 0.18, 0.012, '#6e4525');
    for (let i = 0; i < 6; i++) circ(c, d.x - 0.065 + i * 0.026, d.y + 0.062, 0.013, [th.pal[6], th.pal[7], '#ffd166'][i % 3]);
    // Awning cloth: bold stripes early, bold polka dots ten minutes later.
    poly(c, [[d.x - 0.105, d.y + 0.012], [d.x - 0.08, d.y - 0.065],
      [d.x + 0.08, d.y - 0.065], [d.x + 0.105, d.y + 0.012]], '#f7ead2');
    if (!side) {
      for (let i = 0; i < 4; i++) {
        const sx = d.x - 0.09 + i * 0.052;
        poly(c, [[sx, d.y + 0.012], [sx + 0.012, d.y - 0.065],
          [sx + 0.038, d.y - 0.065], [sx + 0.026, d.y + 0.012]], th.pal[6]);
      }
    } else {
      for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++)
        circ(c, d.x - 0.075 + i * 0.03 + row * 0.015, d.y - 0.042 + row * 0.04, 0.0125,
          (i + row) % 2 ? th.pal[7] : th.pal[6]);
    }
    for (let i = 0; i < 7; i++) {
      const sx = d.x - 0.09 + i * 0.03;
      c.beginPath(); c.arc(sx, d.y + 0.012, 0.0155, 0, Math.PI);
      c.fillStyle = !side && i % 2 === 0 ? th.pal[6] : '#f7ead2'; c.fill();
      if (side) circ(c, sx, d.y + 0.02, 0.006, i % 2 ? th.pal[6] : th.pal[7]);
    }
    line(c, d.x - 0.08, d.y - 0.065, d.x + 0.08, d.y - 0.065, 0.005, shade(th.pal[6], -0.1));
  }
  { // SHADOWED: the statue casts a bold shadow from no light at all.
    const d = D.SHADOWED;
    if (side) poly(c, [[d.x - 0.02, d.y + 0.085], [d.x + 0.025, d.y + 0.085], [d.x - 0.085, d.y + 0.135], [d.x - 0.115, d.y + 0.115]], 'rgba(25,25,45,0.45)');
    rect(c, d.x - 0.038, d.y + 0.045, 0.076, 0.045, '#8a8a94');
    rect(c, d.x - 0.046, d.y + 0.082, 0.092, 0.014, '#6e6e78');
    circ(c, d.x, d.y - 0.055, 0.02, '#a8a8b2');
    poly(c, [[d.x - 0.026, d.y + 0.045], [d.x - 0.016, d.y - 0.032], [d.x + 0.016, d.y - 0.032], [d.x + 0.026, d.y + 0.045]], '#9a9aa4');
    line(c, d.x + 0.014, d.y - 0.02, d.x + 0.045, d.y - 0.065, 0.011, '#9a9aa4');
    circ(c, d.x + 0.048, d.y - 0.07, 0.009, '#e8c33a');
    line(c, d.x - 0.014, d.y - 0.02, d.x - 0.04, d.y + 0.015, 0.011, '#8a8a94');
  }
  { // LIT: the tall lamp lights itself.
    const d = D.LIT;
    line(c, d.x, 0.68, d.x, d.y - 0.045, 0.009, '#2e3a3a');
    poly(c, [[d.x - 0.03, d.y - 0.045], [d.x + 0.03, d.y - 0.045], [d.x, d.y - 0.085]], '#2e3a3a');
    if (side) {
      const g = c.createRadialGradient(d.x, d.y, 0.005, d.x, d.y, 0.11);
      g.addColorStop(0, 'rgba(255,214,110,0.8)'); g.addColorStop(1, 'rgba(255,214,110,0)');
      rect(c, d.x - 0.11, d.y - 0.11, 0.22, 0.22, g);
    }
    rr(c, d.x - 0.024, d.y - 0.045, 0.048, 0.09, 0.008, side ? '#ffd166' : '#5c6b74');
    line(c, d.x, d.y - 0.045, d.x, d.y + 0.045, 0.003, '#2e3a3a');
    line(c, d.x - 0.024, d.y, d.x + 0.024, d.y, 0.003, '#2e3a3a');
    rect(c, d.x - 0.028, d.y + 0.045, 0.056, 0.01, '#2e3a3a');
    circ(c, d.x, d.y - 0.09, 0.007, th.pal[6]);
  }
  { // ANIMATED: the great wheel turns the wrong way round.
    const d = D.ANIMATED;
    line(c, d.x - 0.045, 0.72, d.x, d.y, 0.01, '#5c4030');
    line(c, d.x + 0.045, 0.72, d.x, d.y, 0.01, '#5c4030');
    line(c, d.x - 0.06, 0.72, d.x + 0.06, 0.72, 0.008, '#5c4030');
    const ang = side ? -t * 1.5 + 2.1 : t * 1.5;
    for (let i = 0; i < 8; i++) {
      const a = ang + i * Math.PI / 4;
      const ex = d.x + Math.cos(a) * 0.068, ey = d.y + Math.sin(a) * 0.068;
      line(c, d.x, d.y, ex, ey, 0.006, '#7a5a3a');
      c.save(); c.translate(ex, ey); c.rotate(a + Math.PI / 2);
      rr(c, -0.007, -0.02, 0.03, 0.04, 0.006, i % 2 ? th.pal[6] : th.pal[7]);
      c.restore();
    }
    c.beginPath(); c.arc(d.x, d.y, 0.068, 0, 7);
    c.lineWidth = 0.007; c.strokeStyle = '#5c4030'; c.stroke();
    circ(c, d.x, d.y, 0.016, th.pal[6]);
    circ(c, d.x, d.y, 0.007, '#f7ead2');
  }
}

function paintWeather(c, scene, t) {
  const th = scene.theme, R = rng(scene.index * 53 + 19), w = th.weather;
  if (w === 'none' || w === 'stars') return;
  for (let i = 0; i < 110; i++) {
    const seedX = R(), seedY = R();
    if (w === 'rain') {
      const x = (seedX + t * 0.06) % 1, y = (seedY + t * 0.55) % 1;
      line(c, x, y, x - 0.008, y + 0.032, 0.0022, 'rgba(190,220,245,0.55)');
    } else if (w === 'snow') {
      const x = (seedX + Math.sin(t + i) * 0.008 + 1) % 1, y = (seedY + t * 0.045) % 1;
      circ(c, x, y, 0.0028 + (i % 3) * 0.0012, 'rgba(255,255,255,0.9)');
    } else if (w === 'petals' || w === 'leaves') {
      const x = (seedX + t * 0.025 + Math.sin(t * 1.4 + i) * 0.012 + 1) % 1;
      const y = (seedY + t * 0.05) % 1;
      c.save(); c.translate(x, y); c.rotate(t * 1.6 + i);
      c.beginPath(); c.ellipse(0, 0, 0.008, 0.0042, 0, 0, 7);
      c.fillStyle = w === 'petals' ? 'rgba(248,170,200,0.9)' : 'rgba(110,190,100,0.85)'; c.fill();
      c.restore();
    } else if (w === 'fireflies') {
      const x = (seedX + Math.sin(t * 0.7 + i * 2.1) * 0.02 + 1) % 1;
      const y = 0.35 + seedY * 0.6 + Math.cos(t * 0.9 + i) * 0.012;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.8 + i * 1.3));
      circ(c, x, y, 0.004, `rgba(255,230,140,${tw})`);
      circ(c, x, y, 0.009, `rgba(255,230,140,${tw * 0.25})`);
    }
  }
}

function paintDressing(c, scene, t) {
  const th = scene.theme, R = rng(scene.index * 67 + 23);
  // Lantern strings and bunting sagging across the middle ground.
  for (const [y0, sag] of [[0.3, 0.055], [0.38, 0.045]]) {
    c.beginPath(); c.moveTo(-0.02, y0);
    c.quadraticCurveTo(0.5, y0 + sag * 2, 1.02, y0 - 0.01);
    c.lineWidth = 0.0025; c.strokeStyle = 'rgba(50,40,35,0.55)'; c.stroke();
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.5) / 13;
      const x = u, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 0.01);
      const sway = Math.sin(t * 1.6 + i * 1.4) * 0.003;
      if (y0 === 0.3) {
        rr(c, x + sway - 0.011, y + 0.004, 0.022, 0.03, 0.008, [th.pal[6], th.pal[7], '#ffd166'][i % 3]);
        circ(c, x + sway, y + 0.019, 0.006, 'rgba(255,240,200,0.85)');
      } else {
        poly(c, [[x - 0.016, y], [x + 0.016, y], [x + sway, y + 0.034]], [th.pal[6], th.pal[7], '#f7ead2'][i % 3]);
      }
    }
  }
  // Foreground framing flora rotates by diorama (round canopy, pines, palms or
  // blossom clusters, asymmetric left and right) so the 24 scenes never read as
  // one template recoloured. Identical on both sides: dressing is not a target.
  const leaf = th.name.includes('Sakura') ? '#f2a8c4'
    : th.ground === 'water' ? '#2e7d6b' : shade(th.pal[5], 0.14);
  let flora = Math.floor(rng(scene.index * 13 + 38)() * 4);
  if (th.middle === 'oasis' || th.middle === 'caravan') flora = 2;
  if (flora === 2 && (th.ground === 'snow' || th.ground === 'stone')) flora = 1;
  if (flora === 3 && th.ground === 'snow') flora = 0;
  const ls = 0.27 + (scene.index % 3) * 0.035, rs = 0.38 - (scene.index % 3) * 0.03;
  if (flora === 2) { palm(c, -0.06, 0.99, ls + 0.06, '#2e9a6b'); palm(c, 0.93, 0.99, rs, '#23855c'); }
  else if (flora === 1) {
    pine(c, 0.01, 0.99, ls + 0.17, shade(leaf, -0.09));
    pine(c, 0.99, 0.99, rs + 0.15, shade(leaf, -0.13));
    roundTree(c, -0.04, 0.99, ls * 0.6, leaf);
  } else if (flora === 3) {
    line(c, -0.02, 0.99, -0.02, 0.99 - ls * 0.62, 0.02, '#5c4030');
    line(c, 1.02, 0.99, 1.02, 0.99 - rs * 0.62, 0.02, '#5c4030');
    for (const [fx, fs] of [[-0.02, ls], [1.02, rs]])
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4 + scene.index * 1.7;
        circ(c, fx + Math.cos(a) * fs * 0.36, 0.99 - fs * (0.52 + 0.42 * Math.abs(Math.sin(a))),
          fs * (0.15 + (i % 3) * 0.05), i % 3 ? leaf : th.pal[6]);
      }
  } else {
    roundTree(c, -0.015, 0.99, ls, leaf); roundTree(c, 1.015, 0.99, rs, shade(leaf, -0.03));
    // Fruit and blossom speckles break up the flat canopy silhouette.
    for (let i = 0; i < 26; i++) {
      const sideX = i % 2 ? 1.015 : -0.015, s = i % 2 ? rs : ls;
      circ(c, sideX + (R() - 0.5) * s * 0.95, 0.99 - s * (0.45 + R() * 0.62), 0.007 + R() * 0.006,
        i % 3 ? shade(leaf, 0.1) : th.pal[6]);
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = R(), y = 0.94 + R() * 0.05;
    circ(c, x, y, 0.02 + R() * 0.02, shade(th.pal[5], (R() - 0.4) * 0.1));
  }
  // Crates, sacks and clutter along the ground line.
  for (const bx of [0.035 + R() * 0.05, 0.12 + R() * 0.07, 0.73 + R() * 0.09]) {
    rr(c, bx, 0.645, 0.045, 0.04, 0.004, '#a87a4e');
    line(c, bx, 0.645, bx + 0.045, 0.685, 0.003, '#7a5a3a');
    line(c, bx + 0.045, 0.645, bx, 0.685, 0.003, '#7a5a3a');
  }
  const sackX = 0.67 + R() * 0.09;
  c.beginPath(); c.ellipse(sackX, 0.668, 0.026, 0.02, 0, 0, 7); c.fillStyle = '#c9b18a'; c.fill();
  circ(c, sackX, 0.648, 0.008, '#a8906a');
  // A barrel with hoops joins the clutter at a seeded spot along the ground line.
  const barrelX = 0.45 + R() * 0.14;
  rr(c, barrelX, 0.628, 0.038, 0.056, 0.01, shade(th.pal[6], -0.08));
  rect(c, barrelX, 0.64, 0.038, 0.006, 'rgba(40,30,20,0.55)');
  rect(c, barrelX, 0.668, 0.038, 0.006, 'rgba(40,30,20,0.55)');
}

// Paint one panel of a diorama into ctx at pixel size w x h.
export function paintPanel(ctx, w, h, scene, side, t) {
  ctx.save();
  ctx.scale(w, h);
  ctx.beginPath(); ctx.rect(0, 0, 1, 1); ctx.clip();
  paintSky(ctx, scene, side, t);
  paintBackdrop(ctx, scene, t);
  paintMiddle(ctx, scene, side, t);
  paintGround(ctx, scene, side, t);
  paintDressing(ctx, scene, t);
  paintCharacter(ctx, scene, side, t);
  paintProps(ctx, scene, side, t);
  paintWeather(ctx, scene, t);
  const v = ctx.createRadialGradient(0.5, 0.48, 0.42, 0.5, 0.5, 0.85);
  v.addColorStop(0, 'rgba(20,16,40,0)'); v.addColorStop(1, 'rgba(20,16,40,0.22)');
  rect(ctx, 0, 0, 1, 1, v);
  ctx.restore();
}

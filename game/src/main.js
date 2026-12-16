// Ten Minutes Later — The Impossible Dioramas: game logic and interface.
// 24 living dioramas, each shown at its start minute and ten minutes later. Twelve
// impossible changes per diorama are the targets (288 in all, one from each of 12
// taxonomy classes); six natural ten-minute changes per diorama (144 in all) are
// decoys that punish a click with an explanation. Tools: a twin loupe that magnifies
// both panels at once, a hint beacon, and the Blink Comparator, which flickers the
// later panel over the earlier one so impossible changes leap out — with limited
// charge in Challenge mode. Relaxed and Challenge modes, full keyboard play
// (arrows, Tab, Enter, H, hold B), WebAudio sound, campaign progress across all 24
// dioramas, per-scene completion cards and a final trophy.

import { SCENES, TAXONOMY, TOTALS } from './scenes.js';
import { paintPanel } from './art.js';

const W = 1280, H = 800;
const PANEL = { y: 66, w: 622, h: 596, lx: 10, rx: 648 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const panelCanvas = [document.createElement('canvas'), document.createElement('canvas')];
for (const pc of panelCanvas) { pc.width = PANEL.w; pc.height = PANEL.h; }

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot !== null;

const state = {
  sceneIndex: 0, mode: 'relaxed', found: new Set(), mistakes: 0, streak: 0,
  score: 0, totalScore: 0, elapsed: 0, timeLeft: 240, blinkCharge: 15,
  blinkHeld: false, hintId: null, hintUntil: 0, message: '', messageKind: 'info',
  complete: false, failed: false, trophy: false, unlocked: 1, completed: new Set(),
  mouse: null, reticle: { x: 0.5, y: 0.5, side: 0, active: false },
  flashes: [], startedAt: performance.now(),
};
try {
  const saved = JSON.parse(localStorage.getItem('ten-minutes-later') || 'null');
  if (saved && !frozen) {
    state.unlocked = Math.min(24, Math.max(1, saved.unlocked || 1));
    state.completed = new Set(saved.completed || []);
    state.totalScore = saved.totalScore || 0;
  }
} catch { /* private mode: progress simply does not persist */ }

function save() {
  try {
    localStorage.setItem('ten-minutes-later', JSON.stringify({
      unlocked: state.unlocked, completed: [...state.completed], totalScore: state.totalScore,
    }));
  } catch { /* ignore */ }
}

// ---- sound: tiny WebAudio chimes, created on first interaction ----
let audio = null;
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime + when;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + dur);
  } catch { /* no audio device: play silently */ }
}
const sfx = {
  found: () => { tone(880, 0.16); tone(1318, 0.22, 'sine', 0.1, 0.07); },
  mistake: () => tone(160, 0.22, 'sawtooth', 0.06),
  natural: () => { tone(392, 0.18, 'triangle', 0.1); tone(330, 0.24, 'triangle', 0.1, 0.1); },
  complete: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11)),
};

const scene = () => SCENES[state.sceneIndex];
const leftCount = () => scene().differences.length - state.found.size;

function setMessage(text, kind = 'info') {
  state.message = text; state.messageKind = kind;
  if (statusEl) statusEl.textContent = text;
}

function startScene(index, keepScore = false) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.found = new Set(); state.mistakes = 0; state.streak = 0;
  if (!keepScore) state.score = 0;
  state.elapsed = 0; state.timeLeft = 240; state.blinkCharge = 15;
  state.complete = false; state.failed = false; state.trophy = false;
  state.hintId = null; state.flashes = [];
  const s = scene();
  setMessage(`${s.name}: find the 12 impossible changes between ${s.time} and ${s.laterTime}. ` +
    'Natural ten-minute changes are decoys — do not mark them.');
  return s;
}

// Pick a point in normalised panel coordinates on side 0 (earlier) or 1 (later).
// Returns 'found', 'already', 'natural' or 'mistake'.
function pick(x, y, side = 0) {
  if (state.complete || state.failed) return 'mistake';
  const s = scene();
  let best = null, bestDist = 1e9;
  for (const d of s.differences) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    if (state.found.has(best.id)) { setMessage(`Already found: ${best.label}.`); return 'already'; }
    state.found.add(best.id); state.streak++;
    const gained = 100 + Math.min(100, (state.streak - 1) * 20);
    state.score += gained; state.totalScore += gained;
    state.flashes.push({ x: best.x, y: best.y, kind: 'found', at: animT });
    setMessage(`${best.type}: ${best.label}. +${gained} points, ${leftCount()} to go.`, 'good');
    sfx.found();
    if (leftCount() === 0) completeScene();
    return 'found';
  }
  for (const n of s.naturalChanges) {
    if (Math.hypot(n.x - x, n.y - y) < n.r) {
      registerMistake(x, y);
      setMessage(`Natural change — ${n.label}. That is just ten minutes passing, not impossible.`, 'natural');
      sfx.natural();
      return 'natural';
    }
  }
  registerMistake(x, y);
  setMessage('Nothing impossible there. Compare again — or hold B for the Blink Comparator.', 'bad');
  sfx.mistake();
  return 'mistake';
}

function registerMistake(x, y) {
  state.mistakes++; state.streak = 0;
  state.score = Math.max(0, state.score - 50);
  if (state.mode === 'challenge') state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.flashes.push({ x, y, kind: 'mistake', at: animT });
}

function completeScene() {
  state.complete = true;
  state.completed.add(state.sceneIndex);
  state.unlocked = Math.max(state.unlocked, Math.min(24, state.sceneIndex + 2));
  const bonus = state.mode === 'challenge' ? Math.round(state.timeLeft) * 2 : Math.max(0, 300 - Math.round(state.elapsed));
  state.score += bonus; state.totalScore += bonus;
  state.trophy = state.completed.size >= 24;
  setMessage(state.trophy
    ? 'All 24 dioramas solved — 288 impossible changes found. The Chrono Trophy is yours!'
    : `${scene().name} solved. Time bonus +${bonus}.`, 'good');
  sfx.complete(); save();
}

function useHint() {
  const remaining = scene().differences.filter((d) => !state.found.has(d.id));
  if (!remaining.length || state.complete) return null;
  const d = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintId = d.id; state.hintUntil = animT + 2.6;
  state.score = Math.max(0, state.score - 25);
  setMessage(`Hint beacon lit (−25). One impossible change pulses in both panels.`);
  tone(1046, 0.18, 'triangle', 0.09);
  return d;
}

function setMode(mode) {
  state.mode = mode === 'challenge' ? 'challenge' : 'relaxed';
  startScene(state.sceneIndex);
  setMessage(state.mode === 'challenge'
    ? 'Challenge: 4:00 on the clock, mistakes cost 5 seconds, Blink charge is limited.'
    : 'Relaxed: no countdown, unlimited Blink Comparator. Take your time.');
}

// ---- screenshot presets: beautiful scenes, four found, eight left, tools visible ----
const SHOTS = {
  1: { scene: 0, loupe: [0.66, 0.735], msg: 'Harbour at Dawn, 07:00 → 07:10. Four impossible changes found, eight left. Natural changes are decoys.' },
  2: { scene: 4, loupe: [0.66, 0.735], msg: 'Neon Night Market, 19:30 → 19:40. The twin loupe magnifies both panels at the same spot.' },
  3: { scene: 9, loupe: [0.44, 0.235], hint: true, msg: 'Sakura Garden, 10:00 → 10:10. A hint beacon pulses on one unfound impossible change.' },
  4: { scene: 12, loupe: [0.37, 0.79], challenge: true, blink: true, msg: 'Balloon Harbour in Challenge mode. The Blink Comparator flickers 07:50 over 07:40 so impossibilities leap out.' },
};
if (shot && SHOTS[shot]) {
  const preset = SHOTS[shot];
  state.unlocked = 24;
  state.completed = new Set(Array.from({ length: preset.scene }, (_, i) => i));
  startScene(preset.scene);
  if (preset.challenge) { state.mode = 'challenge'; state.timeLeft = 197; state.blinkCharge = 9.4; }
  for (const d of scene().differences.slice(0, 4)) state.found.add(d.id);
  state.score = 1250; state.totalScore = 1250; state.streak = 4; state.mistakes = 1;
  state.elapsed = 83;
  state.mouse = { x: preset.loupe[0], y: preset.loupe[1], side: 0 };
  if (preset.hint) { state.hintId = scene().differences[8].id; state.hintUntil = 1e9; }
  state.shotBlink = !!preset.blink;
  setMessage(preset.msg, 'info');
} else {
  startScene(Math.min(state.unlocked - 1, 23));
}

// ---- drawing the interface ----
let animT = frozen ? 2.3 : 0;
let hitboxes = [];
function button(x, y, w, h, label, action, opts = {}) {
  const hover = state.mousePx && state.mousePx.x >= x && state.mousePx.x <= x + w &&
    state.mousePx.y >= y && state.mousePx.y <= y + h;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9);
  ctx.fillStyle = opts.active ? '#e8a13a' : hover ? '#3d4a6b' : '#2a3350';
  ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = opts.active ? '#ffd166' : '#54648c'; ctx.stroke();
  ctx.fillStyle = opts.active ? '#241a08' : '#eef2fb';
  ctx.font = `700 ${opts.font || 15}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  hitboxes.push({ x, y, w, h, action, hold: opts.hold });
}
function pill(x, y, text, fill, fg = '#fff', font = 21) {
  ctx.font = `800 ${font}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 30;
  ctx.beginPath(); ctx.roundRect(x, y, w, font + 16, (font + 16) / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + (font + 16) / 2 + 1);
  return w;
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function drawPanel(side, blinkOverlay) {
  const x = side ? PANEL.rx : PANEL.lx, s = scene();
  paintPanel(panelCanvas[side].getContext('2d'), PANEL.w, PANEL.h, s, side, animT);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 14); ctx.clip();
  ctx.drawImage(panelCanvas[side], x, PANEL.y);
  if (blinkOverlay && side === 0) {
    ctx.globalAlpha = state.shotBlink ? 0.45 : 1;
    ctx.drawImage(panelCanvas[1], x, PANEL.y);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(192,57,43,0.92)';
    ctx.beginPath(); ctx.roundRect(x + PANEL.w / 2 - 150, PANEL.y + PANEL.h - 46, 300, 34, 17); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('BLINK COMPARATOR — 10 MIN LATER OVERLAY', x + PANEL.w / 2, PANEL.y + PANEL.h - 28);
  }
  // Found markers: green and gold double rings in both panels.
  for (const d of s.differences) {
    if (!state.found.has(d.id)) continue;
    const mx = x + d.x * PANEL.w, my = PANEL.y + d.y * PANEL.h;
    const r = Math.max(27, d.r * PANEL.w * 0.82);
    ctx.beginPath(); ctx.arc(mx, my, r, 0, 7);
    ctx.lineWidth = 5; ctx.strokeStyle = '#2ee66b'; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my, r + 5, 0, 7);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx + r * 0.72, my - r * 0.72, 11, 0, 7);
    ctx.fillStyle = '#1d9e4b'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx + r * 0.72 - 5, my - r * 0.72); ctx.lineTo(mx + r * 0.72 - 1.5, my - r * 0.72 + 4);
    ctx.lineTo(mx + r * 0.72 + 5.5, my - r * 0.72 - 4.5);
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#fff'; ctx.stroke();
  }
  // Hint beacon.
  if (state.hintId && animT < state.hintUntil) {
    const d = s.differences.find((v) => v.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const mx = x + d.x * PANEL.w, my = PANEL.y + d.y * PANEL.h;
      for (let i = 0; i < 3; i++) {
        const r = 16 + ((animT * 42 + i * 22) % 66);
        ctx.beginPath(); ctx.arc(mx, my, r, 0, 7);
        ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,77,141,${0.95 - r / 95})`; ctx.stroke();
      }
      circ2(mx, my, 7, '#ff4d8d');
    }
  }
  // Mistake and found flashes.
  for (const f of state.flashes) {
    const age = animT - f.at;
    if (age > 0.8) continue;
    const mx = x + f.x * PANEL.w, my = PANEL.y + f.y * PANEL.h;
    if (f.kind === 'mistake') {
      ctx.lineWidth = 6; ctx.strokeStyle = `rgba(231,60,60,${1 - age})`;
      ctx.beginPath();
      ctx.moveTo(mx - 17, my - 17); ctx.lineTo(mx + 17, my + 17);
      ctx.moveTo(mx + 17, my - 17); ctx.lineTo(mx - 17, my + 17); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(mx, my, 24 + age * 60, 0, 7);
      ctx.lineWidth = 4; ctx.strokeStyle = `rgba(46,230,107,${1 - age})`; ctx.stroke();
    }
  }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.lineWidth = 3; ctx.strokeStyle = blinkOverlay && side === 0 ? '#e74c3c' : '#54648c'; ctx.stroke();
  pill(x + 14, PANEL.y + 12, side ? `${s.laterTime} · TEN MINUTES LATER` : `${s.time}`,
    side ? 'rgba(192,57,43,0.94)' : 'rgba(29,78,99,0.94)', '#fff', side ? 19 : 24);
}
function circ2(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); }

function drawLoupe() {
  if (!state.mouse || state.complete) return;
  const { x: nx, y: ny } = state.mouse;
  for (const side of [0, 1]) {
    const px = (side ? PANEL.rx : PANEL.lx) + nx * PANEL.w;
    const py = PANEL.y + ny * PANEL.h, R = 57, zoom = 2.25;
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.clip();
    ctx.drawImage(panelCanvas[side],
      nx * PANEL.w - R / zoom, ny * PANEL.h - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
      px - R, py - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.beginPath(); ctx.arc(px, py, R, 0, 7);
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd166'; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, R + 4, 0, 7);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(20,24,40,0.8)'; ctx.stroke();
    line2(px - 13, py, px + 13, py); line2(px, py - 13, px, py + 13);
  }
}
function line2(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,77,141,0.9)'; ctx.stroke();
}

function drawOverlay() {
  if (!state.complete && !state.failed) return;
  ctx.fillStyle = 'rgba(10,13,26,0.62)'; ctx.fillRect(0, 0, W, H);
  const cw = 560, ch = state.trophy ? 380 : 320, x = (W - cw) / 2, y = (H - ch) / 2 - 20;
  ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 22);
  ctx.fillStyle = '#1c2440'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#e8a13a'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (state.trophy) {
    // Golden trophy with handles, stem and a clock face.
    const cx = W / 2, cy = y + 105;
    ctx.beginPath(); ctx.moveTo(cx - 52, cy - 58); ctx.lineTo(cx + 52, cy - 58);
    ctx.quadraticCurveTo(cx + 48, cy + 28, cx, cy + 38);
    ctx.quadraticCurveTo(cx - 48, cy + 28, cx - 52, cy - 58);
    ctx.fillStyle = '#f2b134'; ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + dir * 62, cy - 28, 24, 0, 7);
      ctx.lineWidth = 9; ctx.strokeStyle = '#e8a13a'; ctx.stroke();
    }
    circ2(cx, cy - 22, 24, '#f7ead2');
    line2(cx, cy - 22, cx, cy - 38); line2(cx, cy - 22, cx + 13, cy - 15);
    ctx.fillStyle = '#e8a13a'; ctx.fillRect(cx - 9, cy + 38, 18, 26);
    ctx.fillRect(cx - 42, cy + 64, 84, 13);
    ctx.fillStyle = '#fff'; ctx.font = '800 34px Georgia, serif';
    ctx.fillText('THE CHRONO TROPHY', cx, y + 218);
    ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#c8d4f2';
    ctx.fillText('All 24 dioramas solved · 288 impossible changes found', cx, y + 252);
    ctx.fillText(`Campaign score ${state.totalScore} · mistakes this scene ${state.mistakes}`, cx, y + 282);
    button(cx - 110, y + ch - 62, 220, 44, 'Play again from diorama 1', () => startScene(0), { font: 16 });
  } else if (state.failed) {
    ctx.fillStyle = '#fff'; ctx.font = '800 36px Georgia, serif';
    ctx.fillText('OUT OF TIME', W / 2, y + 70);
    ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#c8d4f2';
    ctx.fillText(`${scene().name}: ${leftCount()} impossible changes were still hiding.`, W / 2, y + 118);
    ctx.fillText(`Found ${state.found.size} of 12 · score ${state.score}`, W / 2, y + 150);
    button(W / 2 - 100, y + ch - 78, 200, 46, 'Try again', () => startScene(state.sceneIndex), { font: 17 });
  } else {
    const stars = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
    ctx.fillStyle = '#fff'; ctx.font = '800 34px Georgia, serif';
    ctx.fillText(`${scene().name.toUpperCase()} SOLVED`, W / 2, y + 58);
    for (let i = 0; i < 3; i++) {
      const sx = W / 2 + (i - 1) * 74, sy = y + 118;
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const a = -Math.PI / 2 + p * Math.PI / 5, r = p % 2 ? 13 : 30;
        const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r;
        p === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = i < stars ? '#ffd166' : '#3d4a6b'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#e8a13a'; ctx.stroke();
    }
    ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#c8d4f2';
    ctx.fillText(`12 impossible changes · ${state.mistakes} mistakes · ${fmtTime(state.elapsed)} · score ${state.score}`, W / 2, y + 178);
    ctx.fillText(`Campaign: ${state.completed.size} of 24 dioramas · total ${state.totalScore}`, W / 2, y + 208);
    if (state.sceneIndex < 23)
      button(W / 2 - 110, y + ch - 72, 220, 46, `Next diorama: ${SCENES[state.sceneIndex + 1].name}`, () => startScene(state.sceneIndex + 1), { font: 15 });
    else button(W / 2 - 100, y + ch - 72, 200, 46, 'Replay diorama 24', () => startScene(23), { font: 16 });
  }
}

function draw() {
  hitboxes = [];
  const s = scene();
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#141b33'); bg.addColorStop(1, '#0d1122');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Header: title and scene left, giant remaining counter centre, stats right.
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = '800 21px Georgia, serif';
  ctx.fillText('TEN MINUTES LATER', 14, 20);
  ctx.fillStyle = '#c8d4f2'; ctx.font = '600 14.5px system-ui, sans-serif';
  ctx.fillText(`Diorama ${state.sceneIndex + 1} of 24 · ${s.name} · ${s.time} → ${s.laterTime}`, 14, 45);
  const counter = `${leftCount()} LEFT`;
  ctx.font = '900 46px system-ui, sans-serif';
  const cw = ctx.measureText(counter).width + 44;
  ctx.beginPath(); ctx.roundRect(W / 2 - cw / 2, 6, cw, 54, 27);
  ctx.fillStyle = leftCount() === 0 ? '#1d9e4b' : '#c0392b'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText(counter, W / 2, 35);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#eef2fb'; ctx.font = '800 19px system-ui, sans-serif';
  const clock = state.mode === 'challenge' ? fmtTime(state.timeLeft) : fmtTime(state.elapsed);
  ctx.fillText(`Score ${state.score}   Streak ${state.streak}   ${clock}`, W - 14, 20);
  ctx.fillStyle = '#93a5cc'; ctx.font = '600 13.5px system-ui, sans-serif';
  ctx.fillText(state.mode === 'challenge'
    ? `CHALLENGE · mistakes ${state.mistakes} (−5s) · blink charge ${Math.max(0, state.blinkCharge).toFixed(0)}s`
    : `RELAXED · mistakes ${state.mistakes} · campaign ${state.completed.size}/24 · total ${state.totalScore}`, W - 14, 45);

  const blinkActive = state.shotBlink ||
    (state.blinkHeld && (state.mode === 'relaxed' || state.blinkCharge > 0) &&
     Math.floor(animT * 3.5) % 2 === 0);
  drawPanel(0, blinkActive);
  drawPanel(1, false);
  drawLoupe();
  if (state.reticle.active && !state.complete) {
    const x = (state.reticle.side ? PANEL.rx : PANEL.lx) + state.reticle.x * PANEL.w;
    const y = PANEL.y + state.reticle.y * PANEL.h;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, 7);
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ff4d8d'; ctx.stroke();
    line2(x - 34, y, x - 10, y); line2(x + 10, y, x + 34, y);
    line2(x, y - 34, x, y - 10); line2(x, y + 10, x, y + 34);
  }

  // Footer: message, tool buttons, campaign chips, decoy and taxonomy legends.
  const fy = PANEL.y + PANEL.h + 10;
  ctx.beginPath(); ctx.roundRect(10, fy, 856, 34, 9);
  ctx.fillStyle = state.messageKind === 'good' ? '#173d28' : state.messageKind === 'bad' ? '#47202a'
    : state.messageKind === 'natural' ? '#3d3417' : '#1c2440';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = state.messageKind === 'good' ? '#2ee66b' : state.messageKind === 'bad' ? '#e74c3c'
    : state.messageKind === 'natural' ? '#e8c33a' : '#3d4a6b';
  ctx.stroke();
  ctx.fillStyle = '#eef2fb'; ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 22, fy + 18, 836);
  button(876, fy, 118, 34, 'Hint (H) −25', () => useHint(), { font: 14.5 });
  button(1002, fy, 128, 34, 'Hold: BLINK (B)', () => {}, { font: 14.5, hold: 'blink', active: !!state.blinkHeld || !!state.shotBlink });
  button(1138, fy, 132, 34, state.mode === 'challenge' ? 'Mode: Challenge' : 'Mode: Relaxed',
    () => setMode(state.mode === 'challenge' ? 'relaxed' : 'challenge'), { font: 14.5 });

  const chipY = fy + 40, chipW = (W - 20 - 23 * 4) / 24;
  for (let i = 0; i < 24; i++) {
    const x = 10 + i * (chipW + 4);
    const done = state.completed.has(i), open = i < state.unlocked || frozen;
    ctx.beginPath(); ctx.roundRect(x, chipY, chipW, 30, 7);
    ctx.fillStyle = i === state.sceneIndex ? '#e8a13a' : done ? '#1d9e4b' : open ? '#2a3350' : '#171d33';
    ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = i === state.sceneIndex ? '#ffd166' : '#3d4a6b'; ctx.stroke();
    ctx.fillStyle = i === state.sceneIndex ? '#241a08' : open ? '#eef2fb' : '#5c6b8c';
    ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(done && i !== state.sceneIndex ? `${i + 1}✓` : `${i + 1}`, x + chipW / 2, chipY + 16);
    if (open) hitboxes.push({ x, y: chipY, w: chipW, h: 30, action: () => startScene(i) });
  }
  ctx.beginPath(); ctx.roundRect(10, chipY + 33, W - 20, 54, 9);
  ctx.fillStyle = '#1a2138'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#3d4a6b'; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = '800 16px system-ui, sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('NATURAL in 10 min = DECOY, do NOT mark:', 22, chipY + 49);
  ctx.font = '600 15px system-ui, sans-serif'; ctx.fillStyle = '#dbe4f7';
  ctx.fillText('sun/moon moves · shadows lengthen · clock ticks · clouds drift · water shifts · windows warm', 392, chipY + 49);
  ctx.font = '800 16px system-ui, sans-serif'; ctx.fillStyle = '#2ee66b';
  ctx.fillText('12 IMPOSSIBLE:', 22, chipY + 73);
  ctx.font = '700 14.5px system-ui, sans-serif'; ctx.fillStyle = '#a8e8c0';
  ctx.fillText(TAXONOMY.join(' · '), 172, chipY + 73);

  drawOverlay();
}

// ---- input ----
function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
function panelAt(p) {
  if (p.y < PANEL.y || p.y > PANEL.y + PANEL.h) return null;
  if (p.x >= PANEL.lx && p.x <= PANEL.lx + PANEL.w) return { side: 0, x: (p.x - PANEL.lx) / PANEL.w, y: (p.y - PANEL.y) / PANEL.h };
  if (p.x >= PANEL.rx && p.x <= PANEL.rx + PANEL.w) return { side: 1, x: (p.x - PANEL.rx) / PANEL.w, y: (p.y - PANEL.y) / PANEL.h };
  return null;
}
canvas.addEventListener('pointermove', (ev) => {
  const p = toLogical(ev);
  state.mousePx = p;
  const panel = panelAt(p);
  state.mouse = panel ? { x: panel.x, y: panel.y, side: panel.side } : null;
});
canvas.addEventListener('pointerdown', (ev) => {
  const p = toLogical(ev);
  for (const b of [...hitboxes].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.hold === 'blink') state.blinkHeld = true;
      else b.action();
      return;
    }
  }
  const panel = panelAt(p);
  if (panel && !state.complete && !state.failed) pick(panel.x, panel.y, panel.side);
});
window.addEventListener('pointerup', () => { state.blinkHeld = false; });
canvas.addEventListener('pointerleave', () => { state.mouse = null; state.mousePx = null; });

window.addEventListener('keydown', (ev) => {
  const r = state.reticle, step = ev.shiftKey ? 0.012 : 0.04;
  if (ev.key === 'Tab') { ev.preventDefault(); r.active = true; r.side = r.side ? 0 : 1; }
  else if (ev.key.startsWith('Arrow')) {
    ev.preventDefault(); r.active = true;
    if (ev.key === 'ArrowLeft') r.x = Math.max(0.02, r.x - step);
    if (ev.key === 'ArrowRight') r.x = Math.min(0.98, r.x + step);
    if (ev.key === 'ArrowUp') r.y = Math.max(0.02, r.y - step);
    if (ev.key === 'ArrowDown') r.y = Math.min(0.98, r.y + step);
  }
  else if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    if (state.complete && state.sceneIndex < 23 && !state.trophy) startScene(state.sceneIndex + 1);
    else if (state.failed) startScene(state.sceneIndex);
    else pick(r.x, r.y, r.side);
  }
  else if (ev.key === 'h' || ev.key === 'H') useHint();
  else if (ev.key === 'b' || ev.key === 'B') state.blinkHeld = true;
  else if (ev.key === 'm' || ev.key === 'M') setMode(state.mode === 'challenge' ? 'relaxed' : 'challenge');
});
window.addEventListener('keyup', (ev) => {
  if (ev.key === 'b' || ev.key === 'B') state.blinkHeld = false;
});

// ---- main loop ----
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!frozen) {
    animT += dt;
    if (!state.complete && !state.failed) {
      state.elapsed += dt;
      if (state.mode === 'challenge') {
        state.timeLeft -= dt;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0; state.failed = true;
          setMessage('Out of time. The impossible changes keep their secrets — try again.', 'bad');
          sfx.mistake();
        }
      }
      if (state.blinkHeld && state.mode === 'challenge')
        state.blinkCharge = Math.max(0, state.blinkCharge - dt);
    }
    state.flashes = state.flashes.filter((f) => animT - f.at < 0.85);
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// QA surface: the full data and the same pick path a mouse click takes.
window.__game = {
  scenes: SCENES, taxonomy: TAXONOMY, totals: TOTALS, state,
  startScene, pick, useHint, setMode,
  get foundCount() { return state.found.size; },
  get mistakes() { return state.mistakes; },
  get left() { return leftCount(); },
};

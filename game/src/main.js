// main.js — Twin Postcards, a spot-the-difference game.
// Two near-identical postcards sit side by side; click a difference in
// either picture to ring it on both. Four scenes of rising difficulty
// (7, 8, 9 then 10 differences), a hint button, mistakes, a timer, streak
// scoring, stars per postcard and a final grade. Mouse and full keyboard
// play; everything is drawn in code and every sound is synthesized.

import { LEVELS, SCENE_W, SCENE_H } from './scenes.js';
import { rr, circle, ellipse, glow, sparkleStar } from './paint.js';
import { sfxClick, sfxFound, sfxMiss, sfxHint, sfxLevelDone, sfxWin, setMuted, isMuted } from './audio.js';

const W = 1280, H = 720;
const PANELS = [{ x: 24, y: 106 }, { x: 656, y: 106 }];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = {
  mode: 'playing',           // playing | levelDone | won | paused
  level: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  mistakes: 0,
  levelMistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  levelTime: 0,
  totalTime: 0,
  lastFindAt: -99,
  streak: 0,
  hintDiff: null,
  hintUntil: 0,
  particles: [],
  floaters: [],
  misses: [],
  message: '',
  messageUntil: 0,
  stars: [0, 0, 0, 0],
  unlocked: 0,
  cursor: { panel: 0, x: 300, y: 235, visible: false },
  hover: null,
  startedAt: performance.now(),
};

const level = () => LEVELS[state.level];
const remaining = () => level().diffs.length - state.found.size;
const now = () => (performance.now() - state.startedAt) / 1000;

function announce(text) { if (statusEl) statusEl.textContent = text; }
function say(text, seconds = 2.6) { state.message = text; state.messageUntil = now() + seconds; announce(text); }

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.levelMistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.levelTime = 0;
  state.streak = 0;
  state.hintDiff = null;
  state.particles = []; state.floaters = []; state.misses = [];
  state.mode = 'playing';
  if (!keepScore) { state.score = 0; state.mistakes = 0; state.totalTime = 0; state.stars = [0, 0, 0, 0]; }
  state.unlocked = Math.max(state.unlocked, index);
  say(`${level().name}: find ${level().diffs.length} differences.`, 3);
}

function burst(panel, x, y, colors) {
  const p = PANELS[panel];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 40 + Math.random() * 110;
    state.particles.push({
      x: p.x + x, y: p.y + y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
      born: now(), life: 0.75 + Math.random() * 0.4,
      color: colors[i % colors.length], r: 2 + Math.random() * 3.4,
    });
  }
}

function floater(panel, x, y, text, color) {
  const p = PANELS[panel];
  state.floaters.push({ x: p.x + x, y: p.y + y - 26, text, color, born: now() });
}

function markAt(panel, x, y) {
  if (state.mode !== 'playing') return;
  const t = now();
  const hit = level().diffs.find((d) => !state.found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, t);
    state.streak = t - state.lastFindAt < 9 ? state.streak + 1 : 0;
    state.lastFindAt = t;
    const gained = 100 + state.streak * 25;
    state.score += gained;
    if (state.hintDiff === hit.id) state.hintDiff = null;
    burst(panel, hit.x, hit.y, ['#ffd23e', '#ff8a5c', '#6be8c8', '#ffffff']);
    burst(1 - panel, hit.x, hit.y, ['#ffd23e', '#ff8a5c', '#6be8c8', '#ffffff']);
    floater(panel, hit.x, hit.y, `+${gained}`, '#ffd23e');
    sfxFound(state.streak);
    if (remaining() === 0) finishLevel();
    else say(`Found ${hit.label}! ${remaining()} to go.`);
  } else {
    const already = level().diffs.some((d) => state.found.has(d.id) &&
      Math.hypot(d.x - x, d.y - y) <= d.r + 8);
    if (already) { say('That one is already ringed.'); return; }
    state.mistakes++; state.levelMistakes++;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.misses.push({ panel, x, y, born: t });
    floater(panel, x, y, '-25', '#ff7a7a');
    sfxMiss();
    say('No difference there. Look again.');
  }
}

function useHint() {
  if (state.mode !== 'playing') return;
  if (state.hintsLeft <= 0) { say('No hints left on this postcard.'); return; }
  const open = level().diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintDiff = pick.id;
  state.hintUntil = now() + 2.8;
  state.hintsLeft--; state.hintsUsed++;
  state.score = Math.max(0, state.score - 50);
  sfxHint();
  say(`Hint: look for ${pick.label}.`);
}

function finishLevel() {
  const timeBonus = Math.max(0, Math.round(level().par - state.levelTime)) * 2;
  state.score += timeBonus;
  const stars = state.levelMistakes <= 1 && state.hintsUsed === 0 ? 3
    : state.levelMistakes <= 4 && state.hintsUsed <= 1 ? 2 : 1;
  state.stars[state.level] = Math.max(state.stars[state.level], stars);
  state.lastBonus = timeBonus;
  state.unlocked = Math.min(LEVELS.length - 1, Math.max(state.unlocked, state.level + 1));
  if (state.level === LEVELS.length - 1) {
    state.mode = 'won';
    sfxWin();
    say('All four postcards solved!');
  } else {
    state.mode = 'levelDone';
    sfxLevelDone();
    say(`${level().name} complete!`);
  }
  for (let i = 0; i < 70; i++) {
    state.particles.push({
      x: 140 + Math.random() * 1000, y: 90 + Math.random() * 130,
      vx: (Math.random() - 0.5) * 90, vy: 40 + Math.random() * 120,
      born: now() + Math.random() * 0.5, life: 1.5 + Math.random(),
      color: ['#ffd23e', '#ff6b9d', '#6be8c8', '#b388e8', '#ffffff'][i % 5],
      r: 2.4 + Math.random() * 3.6,
    });
  }
}

// ---------------------------------------------------------------- drawing --
function fmtTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241638'); g.addColorStop(0.55, '#1a102e'); g.addColorStop(1, '#120b22');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.globalAlpha = 0.1 + 0.1 * Math.sin(t * 1.4 + i * 2.3);
    circle(ctx, x, y, 1.6, '#ffe9c9');
  }
  ctx.globalAlpha = 1;
}

function chip(x, y, w, h, label, value, accent = '#ffd23e') {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(255,244,220,0.08)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.25)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#cbb8e8'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 19);
  ctx.fillStyle = accent; ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(value, x + w / 2, y + 49);
}

function drawHud(t) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('TWIN POSTCARDS', 26, 44);
  ctx.fillStyle = '#d9c8f5'; ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Spot the difference — click either picture', 28, 70);
  // level name + found pips, centre
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(`${level().name}`, W / 2, 40);
  ctx.fillStyle = '#cbb8e8'; ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(level().place, W / 2, 61);
  const total = level().diffs.length;
  const pipW = 26, startX = W / 2 - (total * pipW) / 2 + pipW / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * pipW, y = 82;
    if (i < state.found.size) { circle(ctx, x, y, 9, '#ffd23e'); sparkleStar(ctx, x, y, 5.5, '#7a4a12'); }
    else { ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,220,160,0.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  chip(884, 14, 104, 62, 'FOUND', `${state.found.size} / ${total}`, '#6be8c8');
  chip(998, 14, 104, 62, 'LEFT TO FIND', `${remaining()}`, remaining() ? '#ffd23e' : '#6be8c8');
  chip(1112, 14, 144, 62, 'TIME  ·  SCORE', `${fmtTime(state.levelTime)}  ${state.score}`, '#ffffff');
  void t;
}

function drawPanel(panel, t) {
  const p = PANELS[panel];
  // postcard frame
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rr(ctx, p.x - 8, p.y - 8, SCENE_W + 16, SCENE_H + 16, 14);
  ctx.fillStyle = '#fdf6e8'; ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, p.x, p.y, SCENE_W, SCENE_H, 8); ctx.clip();
  ctx.translate(p.x, p.y);
  const has = panel === 1 ? () => true : () => false;
  level().paint(ctx, t, has);
  // found rings
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const age = t - (state.foundAt.get(d.id) ?? t);
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
    const r = Math.max(24, d.r * 0.78) * pop;
    glow(ctx, d.x, d.y, r + 16, 'rgba(255,210,62,0.35)');
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.stroke();
    circle(ctx, d.x + r * 0.72, d.y - r * 0.72, 11, '#ffb703');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + r * 0.72 - 5, d.y - r * 0.72);
    ctx.lineTo(d.x + r * 0.72 - 1.5, d.y - r * 0.72 + 4);
    ctx.lineTo(d.x + r * 0.72 + 5.5, d.y - r * 0.72 - 4.5);
    ctx.stroke();
  }
  // hint pulse
  if (state.hintDiff && t < state.hintUntil) {
    const d = level().diffs.find((v) => v.id === state.hintDiff);
    if (d && !state.found.has(d.id)) {
      const pulse = 34 + Math.sin(t * 7) * 9;
      ctx.beginPath(); ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(107,232,200,0.95)'; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
      sparkleStar(ctx, d.x, d.y - pulse - 8, 10, '#6be8c8');
    }
  }
  // miss marks
  for (const m of state.misses) {
    if (m.panel !== panel) continue;
    const age = t - m.born;
    if (age > 0.9) continue;
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // keyboard cursor
  if (state.cursor.visible && state.cursor.panel === panel && state.mode === 'playing') {
    const { x, y } = state.cursor;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = '#6be8c8'; ctx.lineWidth = 1.6; ctx.stroke();
    circle(ctx, x, y, 3, '#ffffff');
  }
  ctx.restore();
  // A / B tag
  rr(ctx, p.x + 12, p.y + 12, 118, 30, 15);
  ctx.fillStyle = panel === 0 ? 'rgba(36,22,56,0.82)' : 'rgba(122,46,62,0.88)'; ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(panel === 0 ? 'POSTCARD A' : 'POSTCARD B', p.x + 71, p.y + 32);
}

const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h });
  const hovered = state.hover === id;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = opts.primary ? (hovered ? '#ffc93e' : '#ffb703')
    : hovered ? 'rgba(255,244,220,0.2)' : 'rgba(255,244,220,0.1)';
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#c47f02' : 'rgba(255,220,160,0.4)';
  ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = opts.primary ? '#4a2c02' : '#fdf6e8';
  ctx.font = `bold ${opts.font || 19}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 7);
}

function drawBottom(t) {
  buttons.length = 0;
  const y = 606;
  button('hint', 26, y, 196, 54, `HINT  (${state.hintsLeft} left)  H`);
  button('restart', 236, y, 168, 54, 'RESTART  R');
  button('mute', 418, y, 150, 54, isMuted() ? 'SOUND OFF  M' : 'SOUND ON  M');
  // postcard progress
  LEVELS.forEach((lv, i) => {
    const x = 596 + i * 112;
    buttons.push({ id: `level${i}`, x, y, w: 102, h: 54 });
    rr(ctx, x, y, 102, 54, 12);
    ctx.fillStyle = i === state.level ? '#fdf6e8' : i <= state.unlocked ? 'rgba(255,244,220,0.16)' : 'rgba(255,244,220,0.05)';
    ctx.fill();
    ctx.strokeStyle = i === state.level ? '#ffb703' : 'rgba(255,220,160,0.3)';
    ctx.lineWidth = i === state.level ? 3 : 1.4; ctx.stroke();
    ctx.fillStyle = i === state.level ? '#4a2c02' : '#d9c8f5';
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lv.name.toUpperCase(), x + 51, y + 22);
    for (let s = 0; s < 3; s++) {
      sparkleStar(ctx, x + 33 + s * 18, y + 40, 7, s < state.stars[i] ? '#ffb703' : 'rgba(200,180,220,0.35)');
    }
  });
  // message / instructions
  ctx.textAlign = 'left';
  const showing = t < state.messageUntil;
  ctx.fillStyle = showing ? '#ffe9a0' : '#b8a6d9';
  ctx.font = `${showing ? 'bold ' : ''}17px system-ui, sans-serif`;
  const fallback = `Mistakes ${state.levelMistakes} · Par ${fmtTime(level().par)} · Arrows + Enter also play · Tab switches picture · P pauses`;
  ctx.fillText(showing ? state.message : fallback, 28, 694);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b8a6d9'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Total time ${fmtTime(state.totalTime)}`, 1252, 694);
}

function drawParticles(t) {
  state.particles = state.particles.filter((p) => t - p.born < p.life);
  for (const p of state.particles) {
    const age = t - p.born;
    if (age < 0) continue;
    const x = p.x + p.vx * age, y = p.y + p.vy * age + 130 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    circle(ctx, x, y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  state.floaters = state.floaters.filter((f) => t - f.born < 1.15);
  ctx.textAlign = 'center'; ctx.font = 'bold 24px system-ui, sans-serif';
  for (const f of state.floaters) {
    const age = t - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - age * 44);
  }
  ctx.globalAlpha = 1;
}

function overlayCard(title, lines) {
  ctx.fillStyle = 'rgba(14,8,28,0.66)'; ctx.fillRect(0, 0, W, H);
  const w = 560, h = 356, x = (W - w) / 2, y = (H - h) / 2 - 16;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, 24); ctx.fillStyle = '#fdf6e8'; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a2e3e'; ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(title, W / 2, y + 66);
  ctx.fillStyle = '#4a3a5e'; ctx.font = '20px system-ui, sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y + 116 + i * 32));
  return { x, y, w, h };
}

function starRow(cx, y, earned, scale = 1) {
  for (let i = 0; i < 3; i++) {
    sparkleStar(ctx, cx + (i - 1) * 58 * scale, y, 24 * scale, i < earned ? '#ffb703' : '#ddd2e8');
  }
}

function drawOverlay(t) {
  if (state.mode === 'levelDone') {
    const card = overlayCard(`${level().name} solved!`, [
      `All ${level().diffs.length} differences found in ${fmtTime(state.levelTime)}`,
      `Mistakes ${state.levelMistakes} · Hints used ${state.hintsUsed} · Time bonus +${state.lastBonus || 0}`,
      `Score so far: ${state.score}`,
    ]);
    starRow(W / 2, card.y + 232, state.stars[state.level]);
    button('next', W / 2 - 150, card.y + 272, 300, 58, `NEXT: ${LEVELS[state.level + 1].name.toUpperCase()}`, { primary: true });
  } else if (state.mode === 'won') {
    const totalStars = state.stars.reduce((a, b) => a + b, 0);
    const accuracy = Math.round(100 * 34 / Math.max(34, 34 + state.mistakes));
    const grade = totalStars >= 11 ? 'S — eagle eyes!' : totalStars >= 9 ? 'A — sharp spotter'
      : totalStars >= 6 ? 'B — keen observer' : 'C — postcards complete';
    const card = overlayCard('All postcards solved!', [
      `Final score ${state.score} · Total time ${fmtTime(state.totalTime)}`,
      `Mistakes ${state.mistakes} · Accuracy ${accuracy}%`,
      `Stars ${totalStars} / 12 · Grade ${grade}`,
    ]);
    starRow(W / 2, card.y + 232, Math.min(3, Math.ceil(totalStars / 4)));
    button('again', W / 2 - 150, card.y + 272, 300, 58, 'PLAY AGAIN', { primary: true });
  } else if (state.mode === 'paused') {
    const card = overlayCard('Paused', [
      `${level().name}: ${state.found.size} of ${level().diffs.length} found, ${remaining()} to go.`,
      'Press P or click Resume to keep looking.',
    ]);
    button('resume', W / 2 - 130, card.y + 252, 260, 58, 'RESUME', { primary: true });
  }
  void t;
}

let lastFrame = performance.now();
function frame() {
  const t = now();
  const dt = Math.min(0.05, (performance.now() - lastFrame) / 1000);
  lastFrame = performance.now();
  if (state.mode === 'playing') { state.levelTime += dt; state.totalTime += dt; }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  const ox = (canvas.width - W * scale) / 2, oy = (canvas.height - H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120b22'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawBackground(t);
  drawHud(t);
  drawPanel(0, t);
  drawPanel(1, t);
  drawBottom(t);
  drawParticles(t);
  drawOverlay(t);
  requestAnimationFrame(frame);
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  return {
    x: (px - (canvas.width - W * scale) / 2) / scale,
    y: (py - (canvas.height - H * scale) / 2) / scale,
  };
}

function pressButton(id) {
  sfxClick();
  if (id === 'hint') useHint();
  else if (id === 'restart') startLevel(state.level);
  else if (id === 'mute') { setMuted(!isMuted()); say(isMuted() ? 'Sound off.' : 'Sound on.'); }
  else if (id === 'next') startLevel(state.level + 1);
  else if (id === 'again') startLevel(0, false);
  else if (id === 'resume') state.mode = 'playing';
  else if (id.startsWith('level')) {
    const i = Number(id.slice(5));
    if (i <= state.unlocked) startLevel(i);
    else say('Finish the earlier postcards to unlock that one.');
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGame(event);
  const btn = [...buttons].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { pressButton(btn.id); return; }
  for (let panel = 0; panel < 2; panel++) {
    const p = PANELS[panel];
    if (x >= p.x && x <= p.x + SCENE_W && y >= p.y && y <= p.y + SCENE_H) {
      state.cursor = { panel, x: x - p.x, y: y - p.y, visible: false };
      markAt(panel, x - p.x, y - p.y);
      return;
    }
  }
});

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGame(event);
  const btn = [...buttons].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  state.hover = btn ? btn.id : null;
  canvas.style.cursor = btn ? 'pointer' : 'crosshair';
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const cur = state.cursor;
  const step = event.shiftKey ? 26 : 13;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'arrowleft' || key === 'a') { cur.x = Math.max(8, cur.x - step); cur.visible = true; }
  else if (key === 'arrowright' || key === 'd') { cur.x = Math.min(SCENE_W - 8, cur.x + step); cur.visible = true; }
  else if (key === 'arrowup' || key === 'w') { cur.y = Math.max(8, cur.y - step); cur.visible = true; }
  else if (key === 'arrowdown' || key === 's') { cur.y = Math.min(SCENE_H - 8, cur.y + step); cur.visible = true; }
  else if (key === 'tab') { event.preventDefault(); cur.panel = 1 - cur.panel; cur.visible = true; }
  else if (key === 'enter' || key === ' ') {
    if (state.mode === 'levelDone') pressButton('next');
    else if (state.mode === 'won') pressButton('again');
    else if (state.mode === 'paused') pressButton('resume');
    else { cur.visible = true; markAt(cur.panel, cur.x, cur.y); }
  }
  else if (key === 'h') useHint();
  else if (key === 'r') startLevel(state.level);
  else if (key === 'm') pressButton('mute');
  else if (key === 'p' || key === 'escape') {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
  }
});

// Screenshot presets: ?shot=cover|village|camp|market stages a real game
// mid-hunt — rings on found differences, several still hidden, counter live.
function stageShot(name) {
  const presets = {
    cover: { level: 0, found: 4, time: 47, score: 475, mistakes: 1, hints: 3 },
    village: { level: 1, found: 3, time: 63, score: 820, mistakes: 2, hints: 2 },
    camp: { level: 2, found: 4, time: 88, score: 1240, mistakes: 1, hints: 2, hint: true },
    market: { level: 3, found: 6, time: 104, score: 1980, mistakes: 3, hints: 1 },
  };
  const preset = presets[name];
  if (!preset) return;
  state.unlocked = 3;
  startLevel(preset.level, false);
  state.stars = [3, 2, 0, 0];
  state.unlocked = 3;
  state.score = preset.score;
  state.mistakes = preset.mistakes;
  state.levelMistakes = preset.mistakes;
  state.hintsLeft = preset.hints;
  state.levelTime = preset.time;
  state.totalTime = preset.time + preset.level * 95;
  const order = level().diffs;
  for (let i = 0; i < preset.found; i++) {
    state.found.add(order[i].id);
    state.foundAt.set(order[i].id, -10);
  }
  if (preset.hint) {
    const open = order.find((d) => !state.found.has(d.id));
    state.hintDiff = open.id;
    state.hintUntil = now() + 600;
    state.hintsUsed = 1;
  }
  state.message = '';
  state.messageUntil = 0;
}

const params = new URLSearchParams(window.location.search);
if (params.get('shot')) stageShot(params.get('shot'));
else startLevel(0, false);

requestAnimationFrame(frame);

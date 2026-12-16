// Twin Peaks — spot the difference. Two near-identical pictures, click
// every difference in either panel before the clock runs out.
import { PAINTERS } from './painters.js';
import { buildLevel, drawBackdrop, STAGE_W, STAGE_H, THEMES } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const baseSeed = Number(params.get('seed') || 7);

const state = {
  screen: 'title', // title | play | win | timeup
  level: 0,
  seed: baseSeed,
  data: null,
  score: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  startedAt: 0,
  flash: null, // {panel,x,y,ok,until}
  hintPulse: null, // {diff, until}
  lastTick: performance.now(),
  wonAt: 0,
};

function levelTime(level) { return 90 + level * 15; }

function startLevel(level, seed) {
  state.level = level;
  state.seed = seed;
  state.data = buildLevel(level, seed);
  state.screen = 'play';
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.timeLeft = levelTime(level);
  state.flash = null;
  state.hintPulse = null;
  announce(`Level ${level + 1}: ${state.data.theme.name}. Find ${state.data.differences.length} differences.`);
}
function announce(text) { status.textContent = text; }
function remaining() { return state.data.differences.filter((d) => !d.found).length; }

// ---------- sound (tiny WebAudio bleeps, no assets) ----------
let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(); const g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const sfx = {
  found() { beep(880, 0.12); setTimeout(() => beep(1320, 0.16), 80); },
  wrong() { beep(180, 0.18, 'square', 0.035); },
  win() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.2), i * 110)); },
  hint() { beep(520, 0.15, 'triangle'); },
};

// ---------- layout ----------
function layout() {
  const W = canvas.width, H = canvas.height;
  const hudH = Math.max(92, H * 0.135);
  const gap = Math.max(14, W * 0.014);
  const panelW = (W - gap * 3) / 2;
  const panelH = H - hudH - gap * 1.6;
  const scale = Math.min(panelW / STAGE_W, panelH / STAGE_H);
  const w = STAGE_W * scale, h = STAGE_H * scale;
  const y = hudH + (panelH - h) / 2;
  return {
    W, H, hudH, gap, scale, w, h, y,
    left: { x: gap + (panelW - w) / 2, y },
    right: { x: gap * 2 + panelW + (panelW - w) / 2, y },
  };
}

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}

function drawPanel(panel, objects, theme, label) {
  const L = layout();
  // Frame + drop shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  roundRectPath(panel.x - 6, panel.y - 6, L.w + 12, L.h + 12, 18);
  ctx.fillStyle = '#f7f3e8'; ctx.fill();
  ctx.restore();
  ctx.save();
  roundRectPath(panel.x, panel.y, L.w, L.h, 12);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  ctx.scale(L.scale, L.scale);
  drawBackdrop(ctx, theme);
  for (const o of objects) {
    if (o.removed) continue;
    ctx.save();
    ctx.translate(o.x, o.y);
    PAINTERS[o.kind](ctx, o.size, o.color, o.flip);
    ctx.restore();
  }
  // Found markers.
  for (const d of state.data.differences) {
    if (!d.found) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    const bx = d.x + d.radius * 0.58, by = d.y - d.radius * 0.58;
    ctx.beginPath(); ctx.arc(bx, by, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#22c55e'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 9, by); ctx.lineTo(bx - 2, by + 8); ctx.lineTo(bx + 11, by - 8); ctx.stroke();
  }
  // Hint pulse.
  if (state.hintPulse && performance.now() < state.hintPulse.until) {
    const d = state.hintPulse.diff;
    const t = 1 - (state.hintPulse.until - performance.now()) / 1600;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * (1.7 - t * 0.8), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(245,201,61,${0.95 - t * 0.5})`; ctx.lineWidth = 10; ctx.stroke();
  }
  ctx.restore();
  // Label chip.
  ctx.save();
  ctx.font = `700 ${Math.max(15, L.hudH * 0.2)}px system-ui, sans-serif`;
  const tw = ctx.measureText(label).width + 26;
  roundRectPath(panel.x + 12, panel.y + 12, tw, Math.max(28, L.hudH * 0.32), 999);
  ctx.fillStyle = 'rgba(16,22,35,0.72)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
  ctx.fillText(label, panel.x + 25, panel.y + 12 + Math.max(28, L.hudH * 0.32) / 2 + 1);
  ctx.restore();
}

function drawHud() {
  const L = layout();
  const d = state.data;
  const left = remaining();
  const total = d.differences.length;
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  const titleSize = Math.max(26, L.hudH * 0.42);
  ctx.font = `800 ${titleSize}px system-ui, sans-serif`;
  ctx.fillText('Twin Peaks', L.gap + 4, L.hudH * 0.38);
  ctx.font = `600 ${Math.max(15, L.hudH * 0.21)}px system-ui, sans-serif`;
  ctx.fillStyle = '#aebad2';
  ctx.fillText(`Level ${state.level + 1} · ${d.theme.name}`, L.gap + 6, L.hudH * 0.74);

  // Remaining counter — the big one, centre.
  const cx = L.W / 2;
  const label = `${left} to find`;
  ctx.font = `800 ${Math.max(30, L.hudH * 0.52)}px system-ui, sans-serif`;
  const tw = ctx.measureText(label).width;
  roundRectPath(cx - tw / 2 - 30, L.hudH * 0.1, tw + 60, L.hudH * 0.62, 999);
  ctx.fillStyle = left === 0 ? '#22c55e' : '#f5c93d'; ctx.fill();
  ctx.fillStyle = '#101623'; ctx.textAlign = 'center';
  ctx.fillText(label, cx, L.hudH * 0.42);
  // Progress pips under the counter.
  const pipR = Math.max(5, L.hudH * 0.055);
  const pipGap = pipR * 2.7;
  const startX = cx - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(startX + i * pipGap, L.hudH * 0.87, pipR, 0, Math.PI * 2);
    ctx.fillStyle = i < total - left ? '#22c55e' : 'rgba(255,255,255,0.28)';
    ctx.fill();
  }
  ctx.textAlign = 'left';

  // Right side: timer, score, hint button.
  const mins = Math.max(0, Math.floor(state.timeLeft / 60));
  const secs = Math.max(0, Math.floor(state.timeLeft % 60));
  ctx.font = `800 ${Math.max(24, L.hudH * 0.4)}px system-ui, sans-serif`;
  ctx.fillStyle = state.timeLeft < 15 ? '#ff6b5e' : '#fff';
  ctx.textAlign = 'right';
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, L.W - L.gap - 4, L.hudH * 0.38);
  ctx.font = `600 ${Math.max(15, L.hudH * 0.21)}px system-ui, sans-serif`;
  ctx.fillStyle = '#aebad2';
  ctx.fillText(`Score ${state.score} · Mistakes ${state.mistakes}`, L.W - L.gap - 4, L.hudH * 0.74);
  ctx.restore();

  // Hint button (bottom centre).
  const bw = 190, bh = 46;
  const bx = L.W / 2 - bw / 2, by = L.H - bh - 12;
  state.hintButton = { x: bx, y: by, w: bw, h: bh };
  ctx.save();
  roundRectPath(bx, by, bw, bh, 999);
  ctx.fillStyle = state.hintsLeft > 0 ? '#2b3a5c' : '#1a2236'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = state.hintsLeft > 0 ? '#ffd94d' : '#5c6a86';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`💡 Hint (${state.hintsLeft})  [H]`, L.W / 2, by + bh / 2 + 1);
  ctx.restore();
}

function drawFlash() {
  if (!state.flash || performance.now() > state.flash.until) return;
  const L = layout();
  const panel = state.flash.panel === 0 ? L.left : L.right;
  const x = panel.x + state.flash.x * L.scale;
  const y = panel.y + state.flash.y * L.scale;
  const t = 1 - (state.flash.until - performance.now()) / 550;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = state.flash.ok ? '#22c55e' : '#ff5040';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  const r = 16 + t * 14;
  if (state.flash.ok) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.7, y - r * 0.7); ctx.lineTo(x + r * 0.7, y + r * 0.7);
    ctx.moveTo(x + r * 0.7, y - r * 0.7); ctx.lineTo(x - r * 0.7, y + r * 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

function overlay(title, lines, button) {
  const L = layout();
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,24,0.66)';
  ctx.fillRect(0, 0, L.W, L.H);
  const bw = Math.min(620, L.W * 0.86), bh = 340;
  const bx = L.W / 2 - bw / 2, by = L.H / 2 - bh / 2;
  roundRectPath(bx, by, bw, bh, 26);
  ctx.fillStyle = '#f7f3e8'; ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#101623';
  ctx.font = '800 46px system-ui, sans-serif';
  ctx.fillText(title, L.W / 2, by + 72);
  ctx.font = '500 21px system-ui, sans-serif';
  ctx.fillStyle = '#43506b';
  lines.forEach((line, i) => ctx.fillText(line, L.W / 2, by + 132 + i * 32));
  const btnW = 280, btnH = 58;
  const btnX = L.W / 2 - btnW / 2, btnY = by + bh - btnH - 34;
  roundRectPath(btnX, btnY, btnW, btnH, 999);
  ctx.fillStyle = '#22c55e'; ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '800 23px system-ui, sans-serif';
  ctx.fillText(button, L.W / 2, btnY + btnH / 2 + 1);
  state.overlayButton = { x: btnX, y: btnY, w: btnW, h: btnH };
  ctx.restore();
}

function draw() {
  const L = layout();
  const grad = ctx.createLinearGradient(0, 0, 0, L.H);
  grad.addColorStop(0, '#16203a');
  grad.addColorStop(1, '#0d1322');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, L.W, L.H);
  if (!state.data) startLevel(0, baseSeed);
  drawPanel(L.left, state.data.objects, state.data.theme, 'Original');
  drawPanel(L.right, state.data.twin, state.data.theme, 'Twin');
  drawHud();
  drawFlash();
  if (state.screen === 'title') {
    overlay('Twin Peaks', [
      'Two pictures. A handful of sneaky differences.',
      'Click each difference in either picture.',
      'Wrong clicks cost 5 seconds. Hints are precious.',
      `${THEMES.length} scenes, harder every level.`,
    ], '▶  Start level 1');
  } else if (state.screen === 'win') {
    const stars = state.mistakes === 0 ? '★★★' : state.mistakes <= 2 ? '★★☆' : '★☆☆';
    overlay('Level complete!', [
      stars,
      `All ${state.data.differences.length} differences found`,
      `Score ${state.score} · Mistakes ${state.mistakes} · Time left ${Math.ceil(state.timeLeft)}s`,
    ], `▶  Level ${state.level + 2}`);
  } else if (state.screen === 'timeup') {
    overlay("Time's up!", [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding`,
      `Score ${state.score}`,
    ], '↻  Try again');
  }
}

// ---------- interaction ----------
function toStage(px, py) {
  const L = layout();
  for (const [i, panel] of [L.left, L.right].entries()) {
    const x = (px - panel.x) / L.scale;
    const y = (py - panel.y) / L.scale;
    if (x >= 0 && x <= STAGE_W && y >= 0 && y <= STAGE_H) return { panel: i, x, y };
  }
  return null;
}
const inRect = (px, py, r) => r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const open = state.data.differences.filter((d) => !d.found);
  if (!open.length) return;
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 30);
  state.hintPulse = { diff: open[0], until: performance.now() + 1600 };
  sfx.hint();
  announce(`Hint: look near the ${open[0].kind}. ${state.hintsLeft} hints left.`);
}

function click(px, py) {
  if (state.screen !== 'play') {
    if (inRect(px, py, state.overlayButton)) {
      if (state.screen === 'title') startLevel(0, baseSeed);
      else if (state.screen === 'win') startLevel(state.level + 1, state.seed + 1);
      else startLevel(state.level, state.seed + 1);
    }
    return;
  }
  if (inRect(px, py, state.hintButton)) { useHint(); return; }
  const hit = toStage(px, py);
  if (!hit) return;
  const diff = state.data.differences.find(
    (d) => !d.found && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.radius,
  );
  if (diff) {
    diff.found = true;
    state.score += 100;
    state.flash = { ...hit, ok: true, until: performance.now() + 550 };
    sfx.found();
    announce(`Found one! ${remaining()} to find.`);
    if (remaining() === 0) {
      state.score += Math.ceil(state.timeLeft) * 5;
      state.screen = 'win';
      state.wonAt = performance.now();
      sfx.win();
      announce('Level complete!');
    }
  } else {
    state.mistakes++;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.flash = { ...hit, ok: false, until: performance.now() + 550 };
    sfx.wrong();
    announce(`Not a difference. Minus 5 seconds. ${remaining()} to find.`);
  }
}

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  click((e.clientX - rect.left) * (canvas.width / rect.width),
    (e.clientY - rect.top) * (canvas.height / rect.height));
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === ' ' || e.key === 'Enter') {
    if (state.screen === 'title') startLevel(0, baseSeed);
    else if (state.screen === 'win') startLevel(state.level + 1, state.seed + 1);
    else if (state.screen === 'timeup') startLevel(state.level, state.seed + 1);
  }
  if (e.key === 'r' || e.key === 'R') startLevel(state.level, state.seed + 1);
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=cover|play|win renders a fixed mid-game state.
if (shot) {
  startLevel(shot === 'win' ? 2 : 1, baseSeed);
  const diffs = state.data.differences;
  const foundCount = shot === 'win' ? diffs.length : Math.ceil(diffs.length / 2);
  diffs.slice(0, foundCount).forEach((d) => { d.found = true; });
  state.score = foundCount * 100 + 340;
  state.mistakes = 1;
  state.timeLeft = 74;
  if (shot === 'win') state.screen = 'win';
  if (shot === 'title') state.screen = 'title';
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.screen === 'play' && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'timeup';
      announce("Time's up!");
    }
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

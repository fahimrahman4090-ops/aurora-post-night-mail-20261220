// Aurora Post — Night Mail Run: every screen drawn in code on one canvas.
// Title, mail chart, chase-view flight over aurora fjords, warden boss,
// dockside hangar, victory and defeat. No images, no external assets.

import { HARBOURS, ROUTES, WARDENS, POSTMARKS, UPGRADES, DIFFICULTIES } from "./data.js";

export const VIEW_W = 1280, VIEW_H = 800;
const HORIZON = 348;

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
// Project a world point (x,y in plane units, z ahead) to screen space.
export function project(x, y, z) {
  const scale = 620 / (z + 14);
  const spreadX = 430 * (1 - 0.26 * z / (z + 60));
  const spreadY = 195 * (1 - 0.38 * z / (z + 60));
  const baseY = lerp(452, HORIZON + 34, z / (z + 45));
  return { sx: VIEW_W / 2 + x * spreadX, sy: baseY - y * spreadY, scale };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, str, x, y, size, colour, align, weight) {
  ctx.font = `${weight || 700} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
}
function outlinedText(ctx, str, x, y, size, colour, align, weight) {
  ctx.font = `${weight || 800} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, size / 9); ctx.strokeStyle = "rgba(4,10,24,0.85)";
  ctx.strokeText(str, x, y); ctx.fillStyle = colour; ctx.fillText(str, x, y);
}

export function drawAuroraSky(ctx, harbour, time, intensity) {
  const grad = ctx.createLinearGradient(0, 0, 0, HORIZON + 60);
  grad.addColorStop(0, harbour.sky[0]); grad.addColorStop(1, harbour.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // stars
  for (let i = 0; i < 190; i++) {
    const sx = (i * 173.3) % VIEW_W, sy = (i * 97.7) % (HORIZON - 30);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + i));
    ctx.fillStyle = `rgba(230,242,255,${0.75 * tw})`;
    ctx.fillRect(sx, sy, i % 7 === 0 ? 2.6 : 1.6, i % 7 === 0 ? 2.6 : 1.6);
  }
  // moon with halo
  const mx = 1095, my = 92;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 95);
  halo.addColorStop(0, "rgba(240,248,255,0.5)"); halo.addColorStop(1, "rgba(240,248,255,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 95, 0, 7); ctx.fill();
  ctx.fillStyle = "#f4f8fc"; ctx.beginPath(); ctx.arc(mx, my, 30, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(180,198,216,0.55)";
  [[-9, -6, 7], [10, 8, 5], [4, -13, 4]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, 7); ctx.fill(); });
  // aurora ribbons: layered translucent sine curtains with ray striations
  for (let band = 0; band < 3; band++) {
    const baseY = 62 + band * 52, amp = 34 - band * 7;
    ctx.beginPath();
    for (let x = -40; x <= VIEW_W + 40; x += 16) {
      const y = baseY + Math.sin(x * 0.0042 + time * 0.35 + band * 1.7) * amp + Math.sin(x * 0.011 - time * 0.22) * 12;
      if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = VIEW_W + 40; x >= -40; x -= 16) {
      const y = baseY + 96 - band * 16 + Math.sin(x * 0.0042 + time * 0.35 + band * 1.7) * amp;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const ag = ctx.createLinearGradient(0, baseY - 30, 0, baseY + 110);
    const c1 = harbour.aurora[band % 2], c2 = harbour.aurora[(band + 1) % 2];
    ag.addColorStop(0, c1 + "00"); ag.addColorStop(0.35, c1 + (band === 0 ? "66" : "40"));
    ag.addColorStop(0.75, c2 + "30"); ag.addColorStop(1, c2 + "00");
    ctx.fillStyle = ag; ctx.globalAlpha = intensity; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = c1 + "55"; ctx.lineWidth = 1.4;
    for (let x = 10; x < VIEW_W; x += 26) {
      const y = baseY + Math.sin(x * 0.0042 + time * 0.35 + band * 1.7) * amp;
      ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + 7, y + 58 - band * 9); ctx.stroke();
    }
  }
}

function drawMountainRidge(ctx, harbour, time, planeX, layer) {
  const base = HORIZON + 6 - layer * 34;
  const peakH = 205 - layer * 88;
  const shift = (planeX * (26 + layer * 30) + time * (layer * 3)) % 320;
  ctx.beginPath(); ctx.moveTo(-40, base + 30);
  for (let x = -40; x <= VIEW_W + 40; x += 40) {
    const i = Math.round((x + shift) / 40);
    const h = peakH * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.39 + layer * 5.1)));
    ctx.lineTo(x, base - h);
    ctx.lineTo(x + 20, base - h * 0.55);
  }
  ctx.lineTo(VIEW_W + 40, base + 30); ctx.closePath();
  ctx.fillStyle = layer === 0 ? harbour.peak : shade(harbour.peak, -18 - layer * 14);
  ctx.fill();
  // snow caps catching aurora light
  ctx.fillStyle = harbour.snow;
  for (let x = -40; x <= VIEW_W + 40; x += 40) {
    const i = Math.round((x + shift) / 40);
    const h = peakH * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.39 + layer * 5.1)));
    if (h < peakH * 0.62) continue;
    const px = x, py = base - h;
    ctx.beginPath(); ctx.moveTo(px - 15, py + 26); ctx.lineTo(px, py); ctx.lineTo(px + 15, py + 26);
    ctx.lineTo(px + 5, py + 18); ctx.lineTo(px, py + 25); ctx.lineTo(px - 6, py + 17); ctx.closePath();
    ctx.globalAlpha = 0.92 - layer * 0.18; ctx.fill(); ctx.globalAlpha = 1;
  }
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r},${g},${b})`;
}

function drawFjordWater(ctx, harbour, run) {
  const t = run.time;
  const grad = ctx.createLinearGradient(0, HORIZON, 0, VIEW_H);
  grad.addColorStop(0, shade(harbour.water, 26)); grad.addColorStop(0.25, harbour.water); grad.addColorStop(1, shade(harbour.water, -22));
  ctx.fillStyle = grad; ctx.fillRect(0, HORIZON, VIEW_W, VIEW_H - HORIZON);
  // aurora + moon reflection streaks shimmering on the fjord
  for (let i = 0; i < 90; i++) {
    const row = (i * 37.7 + t * 130) % (VIEW_H - HORIZON);
    const y = HORIZON + 6 + row;
    const spread = 60 + row * 1.5;
    const x = VIEW_W / 2 - run.plane.x * 90 + Math.sin(i * 12.9) * spread;
    const w = 14 + row * 0.55 * (0.5 + 0.5 * Math.sin(i * 7.1 + t * 3));
    ctx.fillStyle = i % 5 === 0 ? "rgba(244,248,252,0.20)" : harbour.aurora[i % 2] + "2e";
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  // ice floes sweeping past
  for (let i = 0; i < 26; i++) {
    const cycle = ((i * 61.3 + t * (run.speed * 0.55)) % 340) / 340;
    const y = HORIZON + 14 + cycle * cycle * (VIEW_H - HORIZON - 30);
    const side = i % 2 === 0 ? -1 : 1;
    const x = VIEW_W / 2 + side * (90 + cycle * 620) + Math.sin(i * 9.4) * 60 - run.plane.x * 120 * cycle;
    const w = 12 + cycle * 130, h = 3 + cycle * 20;
    ctx.fillStyle = "rgba(226,240,250,0.85)";
    ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(160,196,226,0.6)";
    ctx.beginPath(); ctx.ellipse(x, y + h * 0.35, w * 0.8, h * 0.55, 0, 0, 7); ctx.fill();
  }
  // snowy shores left and right with pine silhouettes
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side < 0 ? 0 : VIEW_W, HORIZON + 4);
    ctx.lineTo(VIEW_W / 2 + side * 150 - run.plane.x * 40, HORIZON + 10);
    ctx.lineTo(VIEW_W / 2 + side * 430 - run.plane.x * 90, VIEW_H);
    ctx.lineTo(side < 0 ? 0 : VIEW_W, VIEW_H); ctx.closePath();
    ctx.fillStyle = "#1d3350"; ctx.fill();
    ctx.fillStyle = "rgba(196,218,238,0.34)";
    ctx.beginPath();
    ctx.moveTo(VIEW_W / 2 + side * 150 - run.plane.x * 40, HORIZON + 10);
    ctx.lineTo(VIEW_W / 2 + side * 430 - run.plane.x * 90, VIEW_H);
    ctx.lineTo(VIEW_W / 2 + side * 360 - run.plane.x * 80, VIEW_H);
    ctx.lineTo(VIEW_W / 2 + side * 118 - run.plane.x * 34, HORIZON + 26); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 22; i++) {
      const cycle = ((i * 83.7 + t * run.speed * 0.5) % 380) / 380;
      const y = HORIZON + 16 + cycle * cycle * 400;
      const x = VIEW_W / 2 + side * (170 + cycle * 470) + Math.sin(i * 5.3) * 36 - run.plane.x * 90 * cycle;
      const s = 4 + cycle * 30;
      ctx.fillStyle = "#12283e";
      ctx.beginPath(); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x - s * 0.42, y); ctx.lineTo(x + s * 0.42, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(240,248,252,0.85)";
      ctx.beginPath(); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x - s * 0.2, y - s * 1.05); ctx.lineTo(x + s * 0.2, y - s * 1.05); ctx.closePath(); ctx.fill();
    }
  }
}

function drawVillage(ctx, x, y, scale, time, seed) {
  const houses = 7;
  for (let i = 0; i < houses; i++) {
    const hx = x + (i - houses / 2) * 34 * scale + Math.sin(seed + i * 3.1) * 8 * scale;
    const hy = y + Math.abs(i - houses / 2) * 5 * scale;
    const w = 26 * scale, h = (20 + (i % 3) * 7) * scale;
    ctx.fillStyle = ["#7a3b34", "#8a4a38", "#5e4a6e", "#74604a"][i % 4];
    ctx.fillRect(hx - w / 2, hy - h, w, h);
    ctx.fillStyle = "#e8f1f8"; // snow roof
    ctx.beginPath(); ctx.moveTo(hx - w / 2 - 4 * scale, hy - h); ctx.lineTo(hx, hy - h - 13 * scale); ctx.lineTo(hx + w / 2 + 4 * scale, hy - h); ctx.closePath(); ctx.fill();
    for (let win = 0; win < 3; win++) {
      const flicker = 0.75 + 0.25 * Math.sin(time * 2.2 + seed + i * 4 + win * 2);
      ctx.fillStyle = `rgba(255,${196 + win * 14},92,${flicker})`;
      ctx.fillRect(hx - w / 3 + win * w / 3, hy - h + 7 * scale, 5.5 * scale, 7 * scale);
    }
    ctx.fillStyle = "rgba(230,240,250,0.35)"; // chimney smoke
    ctx.beginPath(); ctx.arc(hx + w * 0.28, hy - h - 18 * scale - (time * 9 + i * 13) % 16 * scale, 4.5 * scale, 0, 7); ctx.fill();
  }
  // string of harbour lanterns
  for (let i = 0; i <= 10; i++) {
    const lx = x + (i - 5) * 26 * scale;
    const ly = y - 34 * scale + Math.sin(i / 10 * Math.PI) * -8 * scale + Math.sin(time * 2 + i) * 1.5;
    ctx.fillStyle = i % 2 ? "#ffd76d" : "#ff9ecf";
    ctx.beginPath(); ctx.arc(lx, ly, 3.2 * scale, 0, 7); ctx.fill();
  }
}

function drawLighthouse(ctx, x, y, scale, harbour, time, lit) {
  const h = 150 * scale, w = 30 * scale;
  ctx.fillStyle = "#26354e";
  ctx.beginPath(); ctx.ellipse(x, y + 4 * scale, 52 * scale, 12 * scale, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) { // red / cream bands
    ctx.fillStyle = i % 2 ? "#f2e7d3" : "#c33b32";
    const bw = w * (1 - i * 0.09);
    ctx.fillRect(x - bw / 2, y - (i + 1) * h / 5, bw, h / 5 + 1);
  }
  ctx.fillStyle = "#1c2739"; ctx.fillRect(x - w * 0.42, y - h - 16 * scale, w * 0.84, 18 * scale);
  const lampY = y - h - 7 * scale;
  const glow = ctx.createRadialGradient(x, lampY, 2, x, lampY, 60 * scale);
  glow.addColorStop(0, "rgba(255,225,150,0.95)"); glow.addColorStop(1, "rgba(255,225,150,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, lampY, 60 * scale, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(x, lampY, 7 * scale, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a2f28";
  ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - h - 15 * scale); ctx.lineTo(x, y - h - 34 * scale); ctx.lineTo(x + w * 0.5, y - h - 15 * scale); ctx.closePath(); ctx.fill();
  if (lit) { // rotating beam sweeping the fjord
    const ang = Math.sin(time * 0.7) * 0.5;
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(x, lampY); ctx.rotate(dir * (0.32 + ang * 0.4));
      const beam = ctx.createLinearGradient(0, 0, dir * 430 * scale, 0);
      beam.addColorStop(0, "rgba(255,233,168,0.34)"); beam.addColorStop(1, "rgba(255,233,168,0)");
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * 430 * scale, -34 * scale); ctx.lineTo(dir * 430 * scale, 34 * scale); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  void harbour;
}

function drawScenery(ctx, run) {
  const harbour = HARBOURS[run.harbour];
  drawAuroraSky(ctx, harbour, run.time, 1);
  drawMountainRidge(ctx, harbour, run.time, run.plane.x, 0);
  drawFjordWater(ctx, harbour, run);
  drawMountainRidge(ctx, harbour, run.time, run.plane.x, 1);
  // villages + lighthouses slide past on both shores (deterministic cycle)
  for (let i = 0; i < 4; i++) {
    const cycle = ((i * 0.27 + run.time * 0.016 * (run.speed / 118)) % 1);
    const scale = 0.16 + cycle * cycle * 0.78;
    const y = HORIZON + 26 + cycle * cycle * 330;
    const side = i % 2 === 0 ? -1 : 1;
    const x = VIEW_W / 2 + side * (210 + cycle * 380) - run.plane.x * 70 * cycle;
    if (i % 2 === 0) drawVillage(ctx, x, y, scale, run.time, i * 17.3);
    else drawLighthouse(ctx, x, y, scale, harbour, run.time + i * 2, true);
  }
  // destination water-landing strip of lanterns far ahead
  const stripY = HORIZON + 34;
  for (let i = 0; i < 9; i++) {
    const spread = 26 + i * 15;
    for (const side of [-1, 1]) {
      ctx.fillStyle = i % 2 ? "#ffd76d" : "#7dffc8";
      ctx.beginPath(); ctx.arc(VIEW_W / 2 + side * spread - run.plane.x * 22, stripY + i * 13, 2.6 + i * 0.5, 0, 7); ctx.fill();
    }
  }
  if (run.screen === "flight" || run.screen === "boss") text(ctx, `▼ ${HARBOURS[Math.min(7, run.harbour + (run.screen === "boss" ? 0 : 1))].name} water strip`, VIEW_W / 2 - run.plane.x * 22, stripY - 16, 15, "rgba(220,238,252,0.9)", "center", 700);
}

export function drawSeaplane(ctx, run, cx, cy, scale) {
  const p = run.plane, t = run.time;
  const bob = Math.sin(t * 2.4) * 4;
  ctx.save(); ctx.translate(cx, cy + bob); ctx.rotate(p.bank + p.roll); ctx.scale(scale, scale);
  if (p.invuln > 0 && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  // boost aurora trail
  if (run.boosting) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["rgba(57,255,176,0.35)", "rgba(43,179,255,0.28)", "rgba(255,122,217,0.2)"][i];
      ctx.beginPath(); ctx.moveTo(-14 + i * 14, 34); ctx.lineTo(-30 + i * 22, 150 + Math.sin(t * 22 + i) * 16); ctx.lineTo(16 + i * 12, 34); ctx.closePath(); ctx.fill();
    }
  }
  // main wing (cream with red tips), slight dihedral
  ctx.fillStyle = "#f2e7d3";
  ctx.beginPath(); ctx.moveTo(-196, -26); ctx.lineTo(-30, -44); ctx.lineTo(30, -44); ctx.lineTo(196, -26); ctx.lineTo(188, -6); ctx.lineTo(-188, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c33b32";
  ctx.beginPath(); ctx.moveTo(-196, -26); ctx.lineTo(-146, -33); ctx.lineTo(-142, -6); ctx.lineTo(-188, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(196, -26); ctx.lineTo(146, -33); ctx.lineTo(142, -6); ctx.lineTo(188, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(38,53,78,0.18)"; ctx.fillRect(-188, -12, 376, 6);
  // navigation lights: port red, starboard green, blinking
  const blink = Math.sin(t * 6) > 0 ? 1 : 0.25;
  ctx.fillStyle = `rgba(255,70,60,${blink})`; ctx.beginPath(); ctx.arc(-193, -18, 6, 0, 7); ctx.fill();
  ctx.fillStyle = `rgba(70,255,150,${blink})`; ctx.beginPath(); ctx.arc(193, -18, 6, 0, 7); ctx.fill();
  // wing struts down to the floats
  ctx.strokeStyle = "#8a4a38"; ctx.lineWidth = 5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 120, -10); ctx.lineTo(s * 58, 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 34, -6); ctx.lineTo(s * 58, 62); ctx.stroke();
  }
  // twin pontoons / floats with red noses
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#e8dcc4";
    roundRect(ctx, s * 58 - 15, 58, 30, 58, 13); ctx.fill();
    ctx.fillStyle = "#c33b32"; roundRect(ctx, s * 58 - 15, 58, 30, 17, 8); ctx.fill();
    ctx.fillStyle = "rgba(38,53,78,0.25)"; ctx.fillRect(s * 58 - 15, 96, 30, 5);
  }
  // tail fin + stabilisers (seen from chase view, below-behind)
  ctx.fillStyle = "#c33b32";
  ctx.beginPath(); ctx.moveTo(-8, 52); ctx.lineTo(0, 16); ctx.lineTo(10, 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2e7d3";
  ctx.beginPath(); ctx.moveTo(-74, 58); ctx.lineTo(74, 58); ctx.lineTo(62, 72); ctx.lineTo(-62, 72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c33b32"; ctx.fillRect(-74, 58, 18, 12); ctx.fillRect(56, 58, 18, 12);
  // fuselage: red nose, cream body, mail stripe
  const body = ctx.createLinearGradient(-34, 0, 34, 0);
  body.addColorStop(0, "#a82e27"); body.addColorStop(0.5, "#e04a3e"); body.addColorStop(1, "#a82e27");
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 4, 36, 58, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#f2e7d3"; ctx.beginPath(); ctx.ellipse(0, 26, 30, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#c33b32"; ctx.fillRect(-30, 16, 60, 9);
  text(ctx, "MAIL", 0, 21, 13, "#fff7e6", "center", 900);
  // cockpit canopy with lit instruments + pilot scarf
  ctx.fillStyle = "#bfe3f5"; ctx.beginPath(); ctx.ellipse(0, -30, 24, 21, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "rgba(20,40,66,0.85)"; ctx.beginPath(); ctx.ellipse(0, -27, 20, 15, 0, Math.PI, 0); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = ["#ffd76d", "#7dffc8", "#ff9ecf", "#8fd0ff", "#ffb347"][i];
    ctx.beginPath(); ctx.arc(-13 + i * 6.5, -24, 2.1, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#f0c8a0"; ctx.beginPath(); ctx.arc(0, -40, 8, 0, 7); ctx.fill(); // pilot head
  ctx.fillStyle = "#5e3a2a"; ctx.beginPath(); ctx.arc(0, -44, 8.5, Math.PI, 0); ctx.fill(); // leather cap
  ctx.strokeStyle = "#ffd76d"; ctx.lineWidth = 5; ctx.lineCap = "round"; // streaming scarf
  ctx.beginPath(); ctx.moveTo(6, -36);
  ctx.quadraticCurveTo(30, -30 + Math.sin(t * 9) * 5, 52, -18 + Math.sin(t * 9 + 1) * 8); ctx.stroke();
  // mail satchel strapped behind the cockpit, letters peeking out
  ctx.fillStyle = "#8a5a34"; roundRect(ctx, 30, -6, 34, 30, 6); ctx.fill();
  ctx.fillStyle = "#fff7e6"; ctx.save(); ctx.translate(46, -12); ctx.rotate(-0.24); ctx.fillRect(-11, -9, 22, 15); ctx.restore();
  ctx.fillStyle = "#c33b32"; ctx.beginPath(); ctx.arc(52, -16, 4, 0, 7); ctx.fill();
  // propeller blur disc at the nose (top of frame side)
  ctx.strokeStyle = "rgba(230,242,252,0.38)"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(0, -54, 46, 3.2, 0, 0, 7); ctx.stroke();
  ctx.restore();
}

function drawEntity(ctx, run, e) {
  const { sx, sy, scale } = project(e.x, e.y, e.z);
  if (sx < -260 || sx > VIEW_W + 260 || sy < -220 || sy > VIEW_H + 220) return;
  const s = 72 / (e.z + 22), t = run.time; void scale;
  if (e.kind === "ring") {
    const r = 74 * s * (1 + Math.sin(t * 4 + e.seed) * 0.04);
    const glow = ctx.createRadialGradient(sx, sy, r * 0.4, sx, sy, r * 1.5);
    glow.addColorStop(0, "rgba(255,215,109,0.30)"); glow.addColorStop(1, "rgba(255,215,109,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, r * 1.5, 0, 7); ctx.fill();
    ctx.lineWidth = Math.max(2, 10 * s); ctx.strokeStyle = "#ffd76d";
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.stroke();
    ctx.lineWidth = Math.max(1, 3.5 * s); ctx.strokeStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(sx, sy, r * 0.88, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { // lantern beads around the mail ring
      const a = t * 1.6 + i * Math.PI / 4;
      ctx.fillStyle = i % 2 ? "#ff9ecf" : "#7dffc8";
      ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r, Math.max(1.6, 5 * s), 0, 7); ctx.fill();
    }
    if (e.z < 70) text(ctx, "✉", sx, sy, Math.max(10, 30 * s), "rgba(255,247,230,0.95)", "center", 900);
  } else if (e.kind === "iceberg") {
    const w = 150 * s, h = 105 * s, baseY = sy + 66 * s;
    ctx.fillStyle = "rgba(160,196,226,0.55)";
    ctx.beginPath(); ctx.ellipse(sx, baseY + 8 * s, w * 0.72, 14 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#dceef9";
    ctx.beginPath(); ctx.moveTo(sx - w / 2, baseY); ctx.lineTo(sx - w * 0.22, baseY - h); ctx.lineTo(sx + w * 0.05, baseY - h * 0.72);
    ctx.lineTo(sx + w * 0.3, baseY - h * 0.92); ctx.lineTo(sx + w / 2, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a9cbe4";
    ctx.beginPath(); ctx.moveTo(sx + w * 0.05, baseY - h * 0.72); ctx.lineTo(sx + w * 0.3, baseY - h * 0.92); ctx.lineTo(sx + w / 2, baseY); ctx.lineTo(sx + w * 0.08, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(sx - w * 0.22, baseY - h); ctx.lineTo(sx - w * 0.05, baseY - h * 0.8); ctx.lineTo(sx - w * 0.34, baseY - h * 0.78); ctx.closePath(); ctx.fill();
  } else if (e.kind === "stack") {
    const w = 74 * s, h = 230 * s, baseY = sy + 150 * s;
    ctx.fillStyle = "#2c3e58";
    ctx.beginPath(); ctx.moveTo(sx - w / 2, baseY); ctx.lineTo(sx - w * 0.3, baseY - h); ctx.lineTo(sx + w * 0.18, baseY - h * 0.94); ctx.lineTo(sx + w / 2, baseY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8f1f8";
    ctx.beginPath(); ctx.moveTo(sx - w * 0.3, baseY - h); ctx.lineTo(sx + w * 0.18, baseY - h * 0.94); ctx.lineTo(sx + w * 0.05, baseY - h * 0.8); ctx.lineTo(sx - w * 0.18, baseY - h * 0.84); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(230,242,250,0.7)";
    ctx.beginPath(); ctx.ellipse(sx, baseY + 4 * s, w * 0.75, 10 * s, 0, 0, 7); ctx.fill();
  } else if (e.kind === "storm") {
    const r = 92 * s;
    for (let i = 0; i < 7; i++) {
      const ox = Math.sin(e.seed + i * 2.4) * r * 0.55, oy = Math.cos(e.seed + i * 1.9) * r * 0.3;
      ctx.fillStyle = i % 2 ? "rgba(38,44,74,0.92)" : "rgba(52,58,96,0.92)";
      ctx.beginPath(); ctx.arc(sx + ox, sy + oy, r * (0.42 + (i % 3) * 0.13), 0, 7); ctx.fill();
    }
    if (Math.sin(t * 7 + e.seed) > 0.55) { // lightning fork
      ctx.strokeStyle = "#ffe66d"; ctx.lineWidth = Math.max(1.5, 4 * s); ctx.beginPath();
      let lx = sx, ly = sy + r * 0.2; ctx.moveTo(lx, ly);
      for (let i = 0; i < 4; i++) { lx += (Math.sin(e.seed * i + t * 20) * 22) * s; ly += r * 0.24; ctx.lineTo(lx, ly); }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(160,190,230,0.5)"; ctx.lineWidth = Math.max(1, 2 * s);
    for (let i = 0; i < 8; i++) {
      const rx = sx + (i - 3.5) * r * 0.24, ry = sy + r * 0.55 + ((t * 260 + i * 37) % 60) * s;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6 * s, ry + 22 * s); ctx.stroke();
    }
  } else if (e.kind === "gulls") {
    for (let i = 0; i < 6; i++) {
      const gx = sx + Math.sin(e.seed + i * 2.1) * 95 * s, gy = sy + Math.cos(e.seed + i * 1.7) * 42 * s;
      const flap = Math.sin(t * 11 + i * 1.4) * 13 * s, w = 27 * s;
      ctx.strokeStyle = "#f4f8fc"; ctx.lineWidth = Math.max(1.4, 4.4 * s); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(gx - w, gy - flap); ctx.quadraticCurveTo(gx - w * 0.3, gy + 4 * s, gx, gy);
      ctx.quadraticCurveTo(gx + w * 0.3, gy + 4 * s, gx + w, gy - flap); ctx.stroke();
      ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(gx + w * 0.18, gy - 2 * s, Math.max(1.2, 3 * s), 0, 7); ctx.fill();
    }
  } else if (e.kind === "updraft") {
    const w = 68 * s, h = 300 * s;
    const grad = ctx.createLinearGradient(sx, sy - h / 2, sx, sy + h / 2);
    grad.addColorStop(0, "rgba(57,255,176,0)"); grad.addColorStop(0.5, "rgba(57,255,176,0.30)"); grad.addColorStop(1, "rgba(43,179,255,0)");
    ctx.fillStyle = grad; ctx.fillRect(sx - w / 2, sy - h / 2, w, h);
    ctx.strokeStyle = "rgba(125,255,200,0.85)"; ctx.lineWidth = Math.max(1.4, 3.4 * s);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let yy = -h / 2; yy <= h / 2; yy += 14 * s) {
        const xx = sx + Math.sin(yy * 0.05 / Math.max(s, 0.2) + t * 5 + i * 2.1) * w * 0.3;
        if (yy === -h / 2) ctx.moveTo(xx, sy + yy); else ctx.lineTo(xx, sy + yy);
      }
      ctx.stroke();
    }
    if (e.z < 80) text(ctx, "AURORA UPDRAFT", sx, sy - h / 2 - 12, Math.max(10, 17 * s), "#7dffc8", "center", 900);
  } else if (e.kind === "parcel" || e.kind === "postmark" || e.kind === "fuel") {
    const bobY = Math.sin(t * 3.4 + e.seed) * 7 * s, r = 30 * s;
    const glowC = e.kind === "postmark" ? "rgba(255,158,207,0.4)" : e.kind === "fuel" ? "rgba(143,208,255,0.4)" : "rgba(255,215,109,0.4)";
    ctx.fillStyle = glowC; ctx.beginPath(); ctx.arc(sx, sy + bobY, r * 1.5, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(sx, sy + bobY); ctx.rotate(Math.sin(t * 2 + e.seed) * 0.16);
    if (e.kind === "parcel") {
      ctx.fillStyle = "#b98a52"; roundRect(ctx, -r, -r * 0.72, r * 2, r * 1.44, 5 * s); ctx.fill();
      ctx.strokeStyle = "#7a5a34"; ctx.lineWidth = Math.max(1.4, 4 * s);
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r * 0.72); ctx.lineTo(0, r * 0.72); ctx.stroke();
      ctx.fillStyle = "#fff7e6"; ctx.fillRect(-r * 0.42, -r * 0.4, r * 0.84, r * 0.55);
      ctx.fillStyle = "#c33b32"; ctx.beginPath(); ctx.arc(r * 0.28, -r * 0.26, r * 0.15, 0, 7); ctx.fill();
    } else if (e.kind === "postmark") {
      ctx.fillStyle = "#fff7e6"; roundRect(ctx, -r * 1.15, -r * 0.8, r * 2.3, r * 1.6, 4 * s); ctx.fill();
      ctx.strokeStyle = "#c33b32"; ctx.lineWidth = Math.max(1.4, 3.4 * s);
      ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.25, r * 0.42, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.25, r * 0.28, 0, 7); ctx.stroke();
      text(ctx, "✉", -r * 0.45, 0, Math.max(11, 30 * s), "#8a4a38", "center", 900);
    } else {
      ctx.fillStyle = "#c33b32"; roundRect(ctx, -r * 0.66, -r * 0.9, r * 1.32, r * 1.8, 6 * s); ctx.fill();
      ctx.strokeStyle = "#f2e7d3"; ctx.lineWidth = Math.max(1.4, 4 * s);
      ctx.beginPath(); ctx.moveTo(-r * 0.66, -r * 0.9); ctx.lineTo(r * 0.66, r * 0.9); ctx.moveTo(r * 0.66, -r * 0.9); ctx.lineTo(-r * 0.66, r * 0.9); ctx.stroke();
      text(ctx, "FUEL", 0, r * 1.18, Math.max(9, 16 * s), "#cfe8ff", "center", 900);
    }
    ctx.restore();
  } else if (e.kind === "orb") {
    const r = Math.max(4, 26 * s);
    const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, r * 2.2);
    glow.addColorStop(0, "rgba(255,240,200,0.95)"); glow.addColorStop(0.4, "rgba(255,160,80,0.55)"); glow.addColorStop(1, "rgba(255,120,60,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, r * 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff3cf"; ctx.beginPath(); ctx.arc(sx, sy, r * 0.55, 0, 7); ctx.fill();
  }
}

function drawWardenBoss(ctx, run) {
  const b = run.boss; if (!b) return;
  const { sx, sy } = project(b.x, b.y, 58);
  const s = 1.22, t = run.time;
  // storm halo + aurora crown rays
  const halo = ctx.createRadialGradient(sx, sy, 30, sx, sy, 300);
  halo.addColorStop(0, b.hue + "44"); halo.addColorStop(1, b.hue + "00");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, sy, 300, 0, 7); ctx.fill();
  ctx.strokeStyle = b.hue + "66"; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = t * 0.24 + i * Math.PI / 6;
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 128, sy + Math.sin(a) * 128);
    ctx.lineTo(sx + Math.cos(a) * (168 + Math.sin(t * 3 + i) * 18), sy + Math.sin(a) * (168 + Math.sin(t * 3 + i) * 18)); ctx.stroke();
  }
  ctx.save(); ctx.translate(sx, sy + Math.sin(t * 1.8) * 8); ctx.scale(s, s);
  // great keeper's cloak of storm cloud
  ctx.fillStyle = "rgba(30,38,70,0.96)";
  ctx.beginPath(); ctx.moveTo(-88, 128); ctx.quadraticCurveTo(-118, 10, -52, -64);
  ctx.quadraticCurveTo(0, -104, 52, -64); ctx.quadraticCurveTo(118, 10, 88, 128);
  for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(70 - i * 28, 104 + Math.sin(t * 4 + i) * 9, 56 - i * 28, 128);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = b.hue; ctx.lineWidth = 3; ctx.globalAlpha = 0.65; ctx.stroke(); ctx.globalAlpha = 1;
  // oilskin coat front + brass buttons
  ctx.fillStyle = "#31456b";
  ctx.beginPath(); ctx.moveTo(-40, 122); ctx.lineTo(-26, -44); ctx.lineTo(26, -44); ctx.lineTo(40, 122); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = "#ffd76d"; ctx.beginPath(); ctx.arc(0, -18 + i * 32, 4.6, 0, 7); ctx.fill(); }
  // arms raised, holding the storm lanterns
  ctx.strokeStyle = "#26354e"; ctx.lineWidth = 21; ctx.lineCap = "round";
  const wave = Math.sin(t * 2.2) * 10;
  ctx.beginPath(); ctx.moveTo(-34, -30); ctx.quadraticCurveTo(-96, -52, -118, -96 + wave); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, -30); ctx.quadraticCurveTo(96, -52, 118, -96 - wave); ctx.stroke();
  // face: weathered keeper, glowing eyes under a sou'wester hat
  ctx.fillStyle = "#e8b98d"; ctx.beginPath(); ctx.ellipse(0, -76, 27, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#c33b32";
  ctx.beginPath(); ctx.ellipse(0, -100, 40, 11, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(-40, -103, 80, 6);
  ctx.beginPath(); ctx.ellipse(0, -104, 27, 19, 0, Math.PI, 0); ctx.fill();
  const eyeGlow = b.enraged ? "#ff5c4a" : b.hue;
  for (const ex of [-11, 11]) {
    ctx.fillStyle = eyeGlow; ctx.beginPath(); ctx.arc(ex, -80, 4.6, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(ex, -80, 1.8, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = 3.4; // stern brows
  ctx.beginPath(); ctx.moveTo(-19, -90); ctx.lineTo(-4, -86); ctx.moveTo(19, -90); ctx.lineTo(4, -86); ctx.stroke();
  // beard of sea-foam and snow, pointed and strand-streaked
  ctx.fillStyle = "#eef4fa";
  ctx.beginPath(); ctx.moveTo(-24, -66); ctx.quadraticCurveTo(-16, -6, 0, 30 + Math.sin(t * 2.6) * 5);
  ctx.quadraticCurveTo(16, -6, 24, -66); ctx.quadraticCurveTo(10, -56, 0, -60); ctx.quadraticCurveTo(-10, -56, -24, -66); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(150,175,200,0.7)"; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -58); ctx.quadraticCurveTo(i * 6, -16, i * 2.4, 16); ctx.stroke(); }
  // three great lanterns (weak points that go dark as hp falls)
  const lanternPos = [[-118, -112 + wave], [118, -112 - wave], [0, -152]];
  lanternPos.forEach(([lx, ly], i) => {
    const lit = b.lanterns[i];
    if (lit) {
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58);
      g.addColorStop(0, "rgba(255,233,168,0.95)"); g.addColorStop(1, "rgba(255,180,80,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 58, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#1c2739"; roundRect(ctx, lx - 15, ly - 20, 30, 40, 6); ctx.fill();
    ctx.fillStyle = lit ? "#ffe9a8" : "#3a465e"; roundRect(ctx, lx - 10, ly - 14, 20, 28, 4); ctx.fill();
    ctx.strokeStyle = "#ffd76d"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(lx - 10, ly - 20); ctx.lineTo(lx, ly - 31); ctx.lineTo(lx + 10, ly - 20); ctx.stroke();
  });
  // gulls orbiting the keeper
  for (let i = 0; i < 5; i++) {
    const a = t * 0.9 + i * 1.26, gx = Math.cos(a) * 132, gy = -84 + Math.sin(a) * 34;
    const flap = Math.sin(t * 10 + i * 2) * 6;
    ctx.strokeStyle = "#f4f8fc"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(gx - 15, gy - flap); ctx.quadraticCurveTo(gx, gy + 3, gx + 15, gy - flap); ctx.stroke();
  }
  ctx.restore();
  // boss name + hp bar
  const bw = 560, bx = VIEW_W / 2 - bw / 2, by = 104;
  ctx.fillStyle = "rgba(6,14,30,0.72)"; roundRect(ctx, bx - 14, by - 38, bw + 28, 76, 14); ctx.fill();
  ctx.strokeStyle = b.hue; ctx.lineWidth = 2; roundRect(ctx, bx - 14, by - 38, bw + 28, 76, 14); ctx.stroke();
  outlinedText(ctx, `${b.name}  ·  phase ${b.phase}/3`, VIEW_W / 2, by - 16, 25, "#fff3cf");
  ctx.fillStyle = "rgba(255,255,255,0.16)"; roundRect(ctx, bx, by + 4, bw, 17, 8); ctx.fill();
  ctx.fillStyle = b.enraged ? "#ff5c4a" : b.hue;
  roundRect(ctx, bx, by + 4, bw * clamp(b.hp / b.maxHp, 0, 1), 17, 8); ctx.fill();
  text(ctx, `WARDEN HULL ${Math.max(0, Math.ceil(b.hp))} / ${b.maxHp} — flare the lanterns!`, VIEW_W / 2, by + 33, 14, "#d7e7f7", "center", 800);
}

function gauge(ctx, x, y, r, label, valueText, frac, colour) {
  ctx.fillStyle = "rgba(8,18,36,0.88)"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    ctx.strokeStyle = "rgba(230,242,252,0.75)"; ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); ctx.stroke();
  }
  const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13)); ctx.stroke();
  ctx.fillStyle = "#ffd76d"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
  text(ctx, label, x, y + r * 0.52, 12, "#9fc3e8", "center", 900);
  text(ctx, valueText, x, y - r * 0.42, 16, "#fff3cf", "center", 900);
}

function bar(ctx, x, y, w, label, value, max, colour) {
  text(ctx, label, x, y, 14, "#d7e7f7", "left", 900);
  ctx.fillStyle = "rgba(255,255,255,0.16)"; roundRect(ctx, x + 62, y - 8, w, 15, 7); ctx.fill();
  ctx.fillStyle = colour; roundRect(ctx, x + 62, y - 8, w * clamp(value / max, 0, 1), 15, 7); ctx.fill();
  text(ctx, `${Math.ceil(value)}`, x + 70 + w, y, 14, "#fff3cf", "left", 900);
}

export function drawFlightHud(ctx, run) {
  const harbour = HARBOURS[run.harbour];
  // top instrument strip: altitude, speed, heading always legible
  ctx.fillStyle = "rgba(5,12,26,0.78)"; roundRect(ctx, 18, 14, 760, 62, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,215,109,0.55)"; ctx.lineWidth = 2; roundRect(ctx, 18, 14, 760, 62, 14); ctx.stroke();
  const compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(run.heading / 45) % 8];
  text(ctx, `ALT ${run.altitude} ft`, 38, 45, 27, "#7dffc8", "left", 900);
  text(ctx, `SPEED ${Math.round(run.speed)} kt`, 238, 45, 27, "#8fd0ff", "left", 900);
  text(ctx, `HDG ${String(Math.round(run.heading)).padStart(3, "0")}° ${compass}`, 468, 45, 27, "#ffd76d", "left", 900);
  text(ctx, run.screen === "boss" ? "⚓ BOSS" : `✉ ${run.mail}`, 676, 45, 23, "#ff9ecf", "left", 900);
  // score / stamps / combo, top right
  ctx.fillStyle = "rgba(5,12,26,0.78)"; roundRect(ctx, 806, 14, 456, 62, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,215,109,0.55)"; roundRect(ctx, 806, 14, 456, 62, 14); ctx.stroke();
  text(ctx, `SCORE ${Math.floor(run.score).toLocaleString("en-GB")}`, 826, 36, 21, "#fff3cf", "left", 900);
  text(ctx, `✦ ${run.stamps} stamps`, 826, 61, 18, "#ffd76d", "left", 800);
  if (run.combo > 1) text(ctx, `COMBO x${run.combo}`, 1046, 48, 27, "#ff9ecf", "left", 900);
  else text(ctx, `${harbour.name}`, 1046, 48, 20, "#d7e7f7", "left", 800);
  // left bars: hull / fuel / boost
  ctx.fillStyle = "rgba(5,12,26,0.66)"; roundRect(ctx, 18, 92, 318, 104, 14); ctx.fill();
  bar(ctx, 34, 118, 170, "HULL", run.hull, run.maxHull, run.hull < 30 ? "#ff5c4a" : "#7dffc8");
  bar(ctx, 34, 148, 170, "FUEL", run.fuel, run.maxFuel, run.fuel < 25 ? "#ff5c4a" : "#8fd0ff");
  bar(ctx, 34, 178, 170, "BOOST", run.boost, run.maxBoost, "#39ffb0");
  if (run.shieldReady) text(ctx, "🛡 lantern shield ready", 34, 208, 14, "#ffe9a8", "left", 800);
  // route progress to the next harbour (or warden)
  const prog = run.screen === "boss" ? 1 : clamp(run.legProgress / run.legLength, 0, 1);
  if (run.screen !== "boss") {
  ctx.fillStyle = "rgba(5,12,26,0.66)"; roundRect(ctx, 402, 92, 476, 46, 12); ctx.fill();
  text(ctx, run.screen === "boss" ? `${WARDENS[run.harbour].name} blocks the harbour!` :
    `${run.route ? run.route.name : ""} → ${HARBOURS[Math.min(7, run.harbour + 1)].name}`, 640, 108, 16, "#eaf4fd", "center", 800);
  ctx.fillStyle = "rgba(255,255,255,0.18)"; roundRect(ctx, 424, 122, 432, 9, 4); ctx.fill();
  ctx.fillStyle = "#ffd76d"; roundRect(ctx, 424, 122, 432 * prog, 9, 4); ctx.fill();
  text(ctx, "✈", 424 + 432 * prog, 126, 15, "#fff3cf", "center", 900);
  }
  // bottom instrument panel with lit gauges
  ctx.fillStyle = "rgba(10,16,30,0.9)"; roundRect(ctx, 286, 676, 708, 112, 18); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2.4; roundRect(ctx, 286, 676, 708, 112, 18); ctx.stroke();
  gauge(ctx, 372, 732, 46, "ALT ft", `${run.altitude}`, run.altitude / 1600, "#7dffc8");
  gauge(ctx, 500, 732, 46, "SPEED kt", `${Math.round(run.speed)}`, run.speed / 220, "#8fd0ff");
  gauge(ctx, 628, 732, 46, "HEADING", `${String(Math.round(run.heading)).padStart(3, "0")}°`, run.heading / 360, "#ffd76d");
  gauge(ctx, 756, 732, 46, "FUEL", `${Math.ceil(run.fuel)}`, run.fuel / run.maxFuel, "#ffb347");
  gauge(ctx, 884, 732, 46, "HULL", `${Math.ceil(run.hull)}`, run.hull / run.maxHull, run.hull < 30 ? "#ff5c4a" : "#7dffc8");
  text(ctx, "AURORA POST · NIGHT MAIL", 640, 692, 13, "#c9a45c", "center", 900);
  if (run.messageTimer > 0 && run.message) {
    ctx.fillStyle = "rgba(5,12,26,0.8)"; roundRect(ctx, 356, 150, 888, 44, 12); ctx.fill();
    text(ctx, run.message, 800, 172, 20, "#fff3cf", "center", 800);
  }
  if (run.flash > 0) { ctx.fillStyle = `rgba(255,80,50,${run.flash * 0.5})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}

export function drawFlightScene(ctx, run) {
  ctx.save();
  if (run.shake > 0) ctx.translate((Math.random() - 0.5) * run.shake * 22, (Math.random() - 0.5) * run.shake * 16);
  drawScenery(ctx, run);
  const sorted = [...run.entities].sort((a, b) => b.z - a.z);
  for (const e of sorted) drawEntity(ctx, run, e);
  if (run.screen === "boss") drawWardenBoss(ctx, run);
  for (const f of run.flares) {
    const { sx, sy, scale } = project(f.x, f.y, f.z);
    ctx.fillStyle = "#ffd76d"; ctx.beginPath(); ctx.arc(sx, sy, Math.max(2.4, 7 * 72 / (f.z + 22)), 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,160,80,0.5)"; ctx.beginPath(); ctx.arc(sx, sy + 8, Math.max(3, 11 * 72 / (f.z + 22)), 0, 7); ctx.fill();
  }
  for (const pt of run.particles) {
    const { sx, sy } = project(pt.x, pt.y, 6);
    ctx.globalAlpha = clamp(pt.life, 0, 1); ctx.fillStyle = pt.colour;
    ctx.beginPath(); ctx.arc(sx, sy, pt.size, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  const planeScreen = project(run.plane.x, run.plane.y, 0);
  drawSeaplane(ctx, run, planeScreen.sx, planeScreen.sy, 1.02);
  for (const fl of run.floaters) {
    const { sx, sy } = project(fl.x, fl.y, 4);
    ctx.globalAlpha = clamp(fl.life, 0, 1);
    outlinedText(ctx, fl.text, sx, sy - 40, 21, fl.colour);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  drawFlightHud(ctx, run);
  if (run.paused) {
    ctx.fillStyle = "rgba(4,10,24,0.62)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    outlinedText(ctx, "PAUSED — the mail waits", 640, 370, 46, "#fff3cf");
    text(ctx, "P resume · M mute · arrows/WASD steer · SHIFT boost · SPACE flare · B barrel roll · CTRL brake", 640, 424, 19, "#d7e7f7", "center", 700);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(6,14,30,0.84)"; roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "rgba(255,215,109,0.6)"; ctx.lineWidth = 2.2; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
}

export function drawTitleScreen(ctx, run, best) {
  drawScenery(ctx, run);
  const px = 640 + Math.sin(run.time * 0.7) * 130, py = 468 + Math.sin(run.time * 1.6) * 16;
  drawSeaplane(ctx, run, px, py, 0.92);
  outlinedText(ctx, "AURORA POST", 640, 118, 96, "#fff3cf");
  outlinedText(ctx, "— Night Mail Run —", 640, 188, 42, "#7dffc8");
  text(ctx, "Pilot the little red seaplane. Deliver the night mail across 8 aurora fjords.", 640, 238, 22, "#eaf4fd", "center", 700);
  panel(ctx, 268, 566, 744, 196);
  text(ctx, "8 harbours · 24 mail routes · 8 lighthouse wardens · 24 postmarks · 18 upgrades", 640, 596, 20, "#ffd76d", "center", 900);
  DIFFICULTIES.forEach((d, i) => {
    const selected = run.difficultyIndex === i;
    ctx.fillStyle = selected ? "rgba(255,215,109,0.24)" : "rgba(255,255,255,0.07)";
    roundRect(ctx, 306 + i * 232, 618, 216, 62, 12); ctx.fill();
    if (selected) { ctx.strokeStyle = "#ffd76d"; ctx.lineWidth = 2.4; roundRect(ctx, 306 + i * 232, 618, 216, 62, 12); ctx.stroke(); }
    text(ctx, `${i + 1} · ${d.name}`, 414 + i * 232, 640, 19, selected ? "#fff3cf" : "#d7e7f7", "center", 900);
    text(ctx, d.desc, 414 + i * 232, 664, 12.5, "#9fc3e8", "center", 700);
  });
  text(ctx, "ENTER / tap — start the run      ←→ choose difficulty      M mute", 640, 706, 19, "#eaf4fd", "center", 800);
  text(ctx, "Arrows/WASD or pointer steer · SHIFT boost · SPACE flare · B roll · CTRL brake · P pause", 640, 734, 15.5, "#9fc3e8", "center", 700);
  if (best > 0) text(ctx, `Best score ${best.toLocaleString("en-GB")}`, 640, 270, 18, "#ffd76d", "center", 800);
}

export function drawChartScreen(ctx, run) {
  drawAuroraSky(ctx, HARBOURS[run.harbour], run.time, 0.75);
  ctx.fillStyle = "#10263f"; ctx.fillRect(0, HORIZON - 60, VIEW_W, VIEW_H - HORIZON + 60);
  // fjord chart: winding water channel through snowy land
  ctx.strokeStyle = "#1d4a6e"; ctx.lineWidth = 120; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(90, 560);
  HARBOURS.forEach((h, i) => { ctx.lineTo(120 + i * 148, 470 + Math.sin(i * 1.35) * 92); });
  ctx.stroke();
  ctx.strokeStyle = "rgba(125,255,200,0.35)"; ctx.lineWidth = 3; ctx.setLineDash([10, 12]);
  ctx.beginPath(); ctx.moveTo(90, 560);
  HARBOURS.forEach((h, i) => { ctx.lineTo(120 + i * 148, 470 + Math.sin(i * 1.35) * 92); });
  ctx.stroke(); ctx.setLineDash([]);
  outlinedText(ctx, "THE NIGHT MAIL CHART", 640, 66, 52, "#fff3cf");
  text(ctx, run.loop > 0 ? `Polar Night loop ${run.loop + 1} — harder, richer` : "Eight harbours under the aurora. Choose tonight's route.", 640, 112, 21, "#d7e7f7", "center", 700);
  text(ctx, `✦ ${run.stamps} stamps   ✉ ${run.mail} delivered   postmarks ${run.postmarks.size}/24   hull ${Math.ceil(run.hull)}/${run.maxHull}   score ${Math.floor(run.score).toLocaleString("en-GB")}`, 640, 146, 19, "#ffd76d", "center", 800);
  HARBOURS.forEach((h, i) => {
    const x = 120 + i * 148, y = 470 + Math.sin(i * 1.35) * 92;
    const done = i < run.harbour, here = i === run.harbour;
    drawVillage(ctx, x, y + 52, 0.62, run.time, i * 9.7);
    drawLighthouse(ctx, x + 44, y + 30, 0.42, h, run.time + i, here || done);
    ctx.fillStyle = here ? "#ffd76d" : done ? "#7dffc8" : "rgba(230,242,252,0.85)";
    ctx.beginPath(); ctx.arc(x, y, here ? 15 : 10, 0, 7); ctx.fill();
    ctx.strokeStyle = "#0b1a30"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, here ? 15 : 10, 0, 7); ctx.stroke();
    text(ctx, done ? "✓" : `${i + 1}`, x, y + 1, here ? 17 : 13, "#0b1a30", "center", 900);
    outlinedText(ctx, h.name, x, y - 42, here ? 21 : 16, here ? "#fff3cf" : "#d7e7f7");
    if (here) { // little plane marker bobbing over the current harbour
      ctx.save(); ctx.translate(x, y - 78 + Math.sin(run.time * 3) * 4); ctx.scale(0.16, 0.16);
      const keep = { ...run, plane: { ...run.plane, bank: 0, roll: 0, invuln: 0 }, boosting: false };
      drawSeaplane(ctx, keep, 0, 0, 1); ctx.restore();
    }
  });
  // three route cards for the current harbour
  const routes = [ROUTES[run.harbour * 3], ROUTES[run.harbour * 3 + 1], ROUTES[run.harbour * 3 + 2]];
  const kindColour = { calm: "#7dffc8", rich: "#ffd76d", perilous: "#ff8a7a" };
  routes.forEach((r, i) => {
    const x = 92 + i * 386;
    panel(ctx, x, 622, 356, 132);
    text(ctx, `${i + 1} · ${r.name}`, x + 178, 652, 22, "#fff3cf", "center", 900);
    text(ctx, r.kind.toUpperCase(), x + 178, 682, 17, kindColour[r.kind], "center", 900);
    text(ctx, `✦ ~${r.stamps} stamps · risk ${"◆".repeat(r.risk)}${"◇".repeat(3 - r.risk)}`, x + 178, 710, 17, "#d7e7f7", "center", 800);
    text(ctx, `warden: ${WARDENS[run.harbour].name}`, x + 178, 734, 14, "#9fc3e8", "center", 700);
  });
  text(ctx, "Press 1–3 (or tap a card) to fly the route", 640, 600, 18, "#eaf4fd", "center", 800);
  if (run.messageTimer > 0 && run.message) text(ctx, run.message, 640, 180, 18, "#fff3cf", "center", 800);
}

export function drawHangarScreen(ctx, run) {
  drawAuroraSky(ctx, HARBOURS[run.harbour], run.time, 0.8);
  drawFjordWater(ctx, HARBOURS[run.harbour], run);
  drawVillage(ctx, 210, 470, 1.5, run.time, 4.2);
  drawLighthouse(ctx, 1085, 470, 1.15, HARBOURS[run.harbour], run.time, true);
  // dock planks + the seaplane moored on the water
  ctx.fillStyle = "#5e4630"; ctx.fillRect(330, 540, 620, 26);
  ctx.fillStyle = "#74604a"; for (let x = 340; x < 940; x += 44) ctx.fillRect(x, 540, 6, 26);
  drawSeaplane(ctx, run, 640, 452, 1.05);
  outlinedText(ctx, `${HARBOURS[run.harbour].name.toUpperCase()} DOCK — HANGAR`, 640, 84, 46, "#fff3cf");
  text(ctx, `Mail delivered so far ✉ ${run.mail} · ✦ ${run.stamps} stamps to spend · hull ${Math.ceil(run.hull)}/${run.maxHull} · fuel ${Math.ceil(run.fuel)}/${run.maxFuel}`, 640, 130, 20, "#d7e7f7", "center", 800);
  run.hangarOffers.forEach((up, i) => {
    const x = 92 + i * 386, owned = run.upgrades[up.id] || 0;
    panel(ctx, x, 596, 356, 146);
    text(ctx, `${i + 1} · ${up.name}`, x + 178, 630, 20, "#fff3cf", "center", 900);
    text(ctx, up.desc, x + 178, 662, 16, "#d7e7f7", "center", 700);
    text(ctx, `✦ ${up.cost} stamps${owned ? ` · fitted x${owned}` : ""}`, x + 178, 692, 18, run.stamps >= up.cost ? "#ffd76d" : "#ff8a7a", "center", 900);
  });
  text(ctx, "Press 1–3 to fit an upgrade · 0 / ENTER to cast off without buying", 640, 566, 18, "#eaf4fd", "center", 800);
  if (run.messageTimer > 0 && run.message) text(ctx, run.message, 640, 168, 19, "#fff3cf", "center", 800);
}

export function drawEndScreen(ctx, run, won, best) {
  drawScenery(ctx, run);
  if (won) drawSeaplane(ctx, run, 640, 430 + Math.sin(run.time * 1.8) * 12, 1.0);
  panel(ctx, 300, 150, 680, 430);
  outlinedText(ctx, won ? "ALL MAIL DELIVERED!" : "DOWN IN THE FJORD", 640, 216, 50, won ? "#7dffc8" : "#ff8a7a");
  text(ctx, won ? "The Aurora Postmaster stamps your logbook: LEGEND OF THE NIGHT MAIL."
    : "The lanterns dim… but the post always flies again tomorrow night.", 640, 264, 18, "#eaf4fd", "center", 700);
  const lines = [
    `Final score            ${Math.floor(run.score).toLocaleString("en-GB")}`,
    `Best score             ${Math.max(best, Math.floor(run.score)).toLocaleString("en-GB")}`,
    `Mail delivered         ✉ ${run.mail}  (parcels ${run.parcels})`,
    `Rings threaded         ${run.ringsThreaded}   best combo x${run.bestCombo}`,
    `Wardens persuaded      ${run.wardensBeaten} / 8`,
    `Postmarks collected    ${run.postmarks.size} / 24`,
    `Upgrades fitted        ${Object.values(run.upgrades).reduce((a, b) => a + b, 0)} of ${UPGRADES.length} kinds`,
    `Aurora updrafts ridden ${run.stats.updrafts}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 420, 318 + i * 31, 20, i === 0 ? "#ffd76d" : "#d7e7f7", "left", 800));
  text(ctx, won ? "ENTER — endless Polar Night loop (harder & richer) · T — title"
    : "ENTER — fly again · T — title", 640, 628, 20, "#fff3cf", "center", 900);
  if (won) for (let i = 0; i < 26; i++) { // celebration lanterns
    const x = (i * 211.7) % VIEW_W, y = 120 + ((i * 97.3 + run.time * 34) % 420);
    ctx.fillStyle = ["#ffd76d", "#ff9ecf", "#7dffc8"][i % 3];
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  }
}

export function drawRun(ctx, run, best) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (run.screen === "title") drawTitleScreen(ctx, run, best);
  else if (run.screen === "chart") drawChartScreen(ctx, run);
  else if (run.screen === "hangar") drawHangarScreen(ctx, run);
  else if (run.screen === "victory") drawEndScreen(ctx, run, true, best);
  else if (run.screen === "defeat") drawEndScreen(ctx, run, false, best);
  else drawFlightScene(ctx, run);
  void POSTMARKS;
}

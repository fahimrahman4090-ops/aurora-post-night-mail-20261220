// Aurora Post — Night Mail Run: game flow, keyboard/mouse/touch input,
// sound cues, best-score saving and deterministic screenshot scenes
// (?shot=flight|boss|title|chart&seed=7, played forward by an autopilot).

import { createRun, startLeg, startBoss, stepFlight, buyUpgrade, skipHangar, startEndlessPolarNight } from "./engine.js";
import { drawRun, VIEW_W, VIEW_H } from "./render.js";
import { ensureAudio, setMuted, setEnginePitch, sfx } from "./audio.js";
import { HARBOURS } from "./data.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 7;
const shot = params.get("shot");

let best = 0;
try { best = Number(localStorage.getItem("aurora-post-best")) || 0; } catch { best = 0; }
function saveBest(run) {
  if (Math.floor(run.score) > best) {
    best = Math.floor(run.score);
    try { localStorage.setItem("aurora-post-best", String(best)); } catch { /* private mode */ }
  }
}

let run = createRun(seed, 1);
const keys = new Set();
let pointer = null; // {x, y} in view coordinates while held

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function announce(text) { if (statusEl) statusEl.textContent = text; }

function newRun(difficultyIndex) {
  run = createRun(seed + Math.floor(Math.random() * 100000), difficultyIndex);
  run.screen = "chart";
  announce("Night mail chart. Press 1, 2 or 3 to choose a route.");
}

function chooseCard(index) {
  ensureAudio();
  if (run.screen === "chart") { startLeg(run, index); sfx.bell(); announce(`Flying to ${HARBOURS[Math.min(7, run.harbour + 1)].name}.`); }
  else if (run.screen === "hangar") { if (buyUpgrade(run, index)) sfx.buy(); else sfx.ui(); }
}

window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) ev.preventDefault();
  ensureAudio();
  if (k === "m") { run.muted = !run.muted; setMuted(run.muted); return; }
  if (k === "p" && (run.screen === "flight" || run.screen === "boss")) { run.paused = !run.paused; return; }
  if (run.screen === "title") {
    if (k === "arrowleft" || k === "a") run.difficultyIndex = (run.difficultyIndex + 2) % 3;
    else if (k === "arrowright" || k === "d") run.difficultyIndex = (run.difficultyIndex + 1) % 3;
    else if (k === "1" || k === "2" || k === "3") run.difficultyIndex = Number(k) - 1;
    else if (k === "enter" || k === " ") { newRun(run.difficultyIndex); sfx.bell(); }
    run.difficulty = [0, 1, 2].includes(run.difficultyIndex) ? run.difficulty : run.difficulty;
    return;
  }
  if ((run.screen === "chart" || run.screen === "hangar") && ["1", "2", "3"].includes(k)) { chooseCard(Number(k) - 1); return; }
  if (run.screen === "hangar" && (k === "0" || k === "enter")) { skipHangar(run); sfx.ui(); return; }
  if (run.screen === "victory" && k === "enter") { saveBest(run); startEndlessPolarNight(run); sfx.bell(); return; }
  if (run.screen === "defeat" && k === "enter") { saveBest(run); newRun(run.difficultyIndex); return; }
  if ((run.screen === "victory" || run.screen === "defeat") && k === "t") { saveBest(run); run = createRun(seed, run.difficultyIndex); return; }
  keys.add(k);
});
window.addEventListener("keyup", (ev) => keys.delete(ev.key.toLowerCase()));

function pointerToView(ev) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2, oy = (rect.height - VIEW_H * scale) / 2;
  return { x: (ev.clientX - rect.left - ox) / scale, y: (ev.clientY - rect.top - oy) / scale };
}
canvas.addEventListener("pointerdown", (ev) => {
  ensureAudio();
  const pos = pointerToView(ev);
  pointer = pos;
  if (run.screen === "title") { newRun(run.difficultyIndex); sfx.bell(); return; }
  if (run.screen === "chart" || run.screen === "hangar") {
    for (let i = 0; i < 3; i++) {
      const x = 92 + i * 386;
      const y = run.screen === "chart" ? 622 : 596;
      if (pos.x >= x && pos.x <= x + 356 && pos.y >= y && pos.y <= y + 150) { chooseCard(i); return; }
    }
    if (run.screen === "hangar") skipHangar(run);
    return;
  }
  if (run.screen === "victory") { saveBest(run); startEndlessPolarNight(run); return; }
  if (run.screen === "defeat") { saveBest(run); newRun(run.difficultyIndex); }
});
canvas.addEventListener("pointermove", (ev) => { if (pointer) pointer = pointerToView(ev); });
window.addEventListener("pointerup", () => { pointer = null; });
canvas.addEventListener("touchmove", (ev) => ev.preventDefault(), { passive: false });

function readInput() {
  const input = { steerX: 0, steerY: 0, boost: false, brake: false, fire: false, roll: false };
  if (keys.has("arrowleft") || keys.has("a")) input.steerX -= 1;
  if (keys.has("arrowright") || keys.has("d")) input.steerX += 1;
  if (keys.has("arrowup") || keys.has("w")) input.steerY += 1;
  if (keys.has("arrowdown") || keys.has("s")) input.steerY -= 1;
  input.boost = keys.has("shift");
  input.brake = keys.has("control") || keys.has("l");
  input.fire = keys.has(" ") || keys.has("j");
  input.roll = keys.has("b") || keys.has("k");
  if (pointer && (run.screen === "flight" || run.screen === "boss")) {
    input.steerX = Math.max(-1, Math.min(1, (pointer.x - (VIEW_W / 2 + run.plane.x * 430)) / 190));
    input.steerY = Math.max(-1, Math.min(1, ((452 - run.plane.y * 195) - pointer.y) / 160));
  }
  return input;
}

let lastCombo = 0, lastHull = 100, lastMail = 0, lastScreen = "title";
function soundCues(input) {
  if (run.combo > lastCombo && run.combo > 0) sfx.ring(run.combo);
  if (run.mail > lastMail && run.combo === lastCombo) sfx.pickup();
  if (run.hull < lastHull - 0.5) sfx.hit();
  if (input.fire && (run.flareCooldown || 0) > 0.2) sfx.flare();
  if (run.screen === "boss" && lastScreen !== "boss") sfx.warden();
  if (run.screen === "hangar" && lastScreen === "boss") sfx.bell();
  lastCombo = run.combo; lastHull = run.hull; lastMail = run.mail; lastScreen = run.screen;
  setEnginePitch(run.speed, input.boost);
  run.boosting = input.boost && run.boost > 1 && (run.screen === "flight" || run.screen === "boss");
}

// Autopilot that flies screenshot scenes forward to a rich moment, and
// doubles as an attract mode behind the title.
function autopilotInput(target) {
  const input = { steerX: 0, steerY: 0, boost: false, brake: false, fire: false, roll: false };
  let bestEntity = null, bestZ = 1e9;
  for (const e of run.entities) {
    if ((e.kind === "ring" || e.kind === "parcel" || e.kind === "updraft") && e.z > 2 && e.z < bestZ) { bestZ = e.z; bestEntity = e; }
  }
  const tx = target ? target.x : bestEntity ? bestEntity.x : 0;
  const ty = target ? target.y : bestEntity ? bestEntity.y : 0.05;
  input.steerX = Math.max(-1, Math.min(1, (tx - run.plane.x) * 2.4));
  input.steerY = Math.max(-1, Math.min(1, (ty - run.plane.y) * 2.4));
  input.boost = run.boost > 55;
  input.fire = run.screen === "boss" && Math.abs(run.plane.x - (run.boss ? run.boss.x : 0)) < 0.4;
  return input;
}

function arrangeShotScene(kind) {
  run = createRun(seed, 1);
  if (kind === "title") { run.screen = "title"; run.time = 6.4; run.harbour = 1; return; }
  if (kind === "chart") {
    run.screen = "chart"; run.harbour = 2; run.time = 4.2;
    run.stamps = 340; run.mail = 17; run.score = 18450; run.hull = 86;
    ["Emberwick First-Day", "Glassfjord Mirror", "Whalebone Rib", "Lantern Drift", "Mirrorwater"].forEach((n) => run.postmarks.add(n));
    run.message = "Whalebone Bay docked. The Bonewhite Widow waits on every route…"; run.messageTimer = 9;
    return;
  }
  // flight / boss: play the leg forward with the autopilot, then dress the
  // exact frame (rings ahead, hazards, satchel, combo) for the cover shot.
  run.harbour = kind === "boss" ? 3 : 1;
  run.stamps = 265; run.score = 12780; run.mail = 14; run.combo = 8; run.bestCombo = 11;
  run.hull = 88; run.fuel = 76; run.boost = 82;
  startLeg(run, 1);
  for (let i = 0; i < 360; i++) stepFlight(run, 1 / 60, autopilotInput());
  run.entities = []; run.floaters = []; run.particles = [];
  run.stamps = 265; run.score = 12780; run.mail = 14; run.hull = 88; run.fuel = 76; run.boost = 82;
  if (kind === "boss") {
    run.legProgress = run.legLength;
    startBoss(run);
    run.boss.hp = Math.round(run.boss.maxHp * 0.58);
    run.boss.timer = 5.2;
    for (let i = 0; i < 150; i++) stepFlight(run, 1 / 60, autopilotInput());
    run.entities = run.entities.filter((e) => e.kind === "orb" && e.z > 18);
    run.entities.push(
      { kind: "orb", x: -0.55, y: 0.42, z: 34, vz: 40, seed: 3, hp: 1, passed: false },
      { kind: "orb", x: 0.62, y: 0.1, z: 46, vz: 40, seed: 5, hp: 1, passed: false },
      { kind: "ring", x: -0.72, y: -0.35, z: 72, seed: 7, hp: 1, passed: false },
      { kind: "ring", x: 0.78, y: -0.5, z: 88, seed: 9, hp: 1, passed: false },
    );
    run.plane.x = -0.08; run.plane.y = -0.12; run.plane.bank = 0.1; run.boss.x = 0.16; run.boss.y = 0.0;
    run.combo = 6; run.message = "Captain Tern: “My white wings will ground you yet.”"; run.messageTimer = 9;
  } else {
    run.entities.push(
      { kind: "ring", x: 0.24, y: 0.3, z: 40, seed: 1, hp: 1, passed: false },
      { kind: "ring", x: 0.48, y: 0.4, z: 64, seed: 2, hp: 1, passed: false },
      { kind: "ring", x: 0.68, y: 0.32, z: 90, seed: 3, hp: 1, passed: false },
      { kind: "ring", x: 0.8, y: 0.14, z: 114, seed: 4, hp: 1, passed: false },
      { kind: "iceberg", x: -0.82, y: -0.78, z: 52, seed: 5, hp: 1, passed: false },
      { kind: "stack", x: -0.55, y: -0.45, z: 96, seed: 6, hp: 3, passed: false },
      { kind: "gulls", x: -0.62, y: 0.55, z: 70, seed: 7, hp: 1, passed: false },
      { kind: "updraft", x: 0.92, y: 0, z: 104, seed: 8, hp: 1, passed: false },
      { kind: "parcel", x: -0.3, y: 0.42, z: 80, seed: 9, hp: 1, passed: false },
      { kind: "postmark", x: -0.88, y: 0.18, z: 118, seed: 10, hp: 1, passed: false },
    );
    run.plane.x = -0.05; run.plane.y = 0.02; run.plane.bank = -0.13;
    run.boosting = true; run.speed = 168; run.altitude = 1040; run.heading = 347;
    run.combo = 8; run.message = "Glassfjord — Glasshouse Channel: thread the mail rings!"; run.messageTimer = 9;
    run.floaters.push({ x: -0.28, y: 0.58, text: "RING +22 stamps  combo x8", colour: "#ffe9a8", life: 1.3 });
  }
  run.paused = false;
}

if (shot) arrangeShotScene(shot);

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!shot) {
    if ((run.screen === "flight" || run.screen === "boss") && !run.paused) {
      const input = readInput();
      stepFlight(run, dt, input);
      soundCues(input);
      if (run.screen === "victory" || run.screen === "defeat") saveBest(run);
    } else {
      run.time += dt; // aurora, lanterns and villages stay alive on menus
      if (run.messageTimer > 0) run.messageTimer -= dt;
    }
  }
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#070d1d"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW_W * scale) / 2, (canvas.height - VIEW_H * scale) / 2);
  drawRun(ctx, run, best);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce("Aurora Post, Night Mail Run. Press Enter to start.");

// Aurora Post — Night Mail Run: run state and the flight simulation.
// Pseudo-3D: entities sit ahead of the seaplane at distance z and sweep
// toward the camera; threading rings, riding aurora updrafts, dodging
// icebergs, sea stacks, storm cells and gulls, then facing each harbour's
// lighthouse warden before docking at the hangar.

import { HARBOURS, ROUTES, WARDENS, POSTMARKS, UPGRADES, DIFFICULTIES } from "./data.js";

export function makeSeededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function createRun(seed, difficultyIndex) {
  const diff = DIFFICULTIES[difficultyIndex] || DIFFICULTIES[1];
  return {
    seed, rng: makeSeededRandom(seed), difficulty: diff, difficultyIndex,
    screen: "title", paused: false, muted: false, time: 0,
    harbour: 0, loop: 0, route: null, routeIndex: 0,
    score: 0, stamps: 90, combo: 0, comboTimer: 0, bestCombo: 0,
    hull: 100, maxHull: 100, fuel: 100, maxFuel: 100, boost: 100, maxBoost: 100,
    mail: 0, parcels: 0, ringsThreaded: 0, wardensBeaten: 0,
    postmarks: new Set(), upgrades: {}, shieldReady: false,
    plane: { x: 0, y: 0, vx: 0, vy: 0, bank: 0, roll: 0, rollTimer: 0, rollCooldown: 0, invuln: 0 },
    altitude: 850, speed: 118, heading: 352, distance: 0, legLength: 2600, legProgress: 0,
    entities: [], flares: [], particles: [], floaters: [], spawnTimer: 0, ringChain: 0,
    boss: null, hangarOffers: [], message: "", messageTimer: 0, shake: 0, flash: 0,
    stats: { shots: 0, hits: 0, crashes: 0, updrafts: 0 },
  };
}

export function routesForHarbour(run) {
  const base = run.harbour * 3;
  return [ROUTES[base], ROUTES[base + 1], ROUTES[base + 2]];
}

export function say(run, text, seconds = 2.6) { run.message = text; run.messageTimer = seconds; }

function addFloater(run, x, y, text, colour) {
  run.floaters.push({ x, y, text, colour: colour || "#ffe9a8", life: 1.4 });
}
function burst(run, x, y, colour, count) {
  for (let i = 0; i < count; i++) {
    const a = run.rng() * Math.PI * 2, v = 0.4 + run.rng() * 1.6;
    run.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + run.rng() * 0.7, colour, size: 2 + run.rng() * 4 });
  }
}

export function startLeg(run, routeChoice) {
  run.routeIndex = run.harbour * 3 + routeChoice;
  run.route = ROUTES[run.routeIndex];
  run.screen = "flight"; run.boss = null; run.entities = []; run.flares = [];
  run.legLength = 2400 + run.harbour * 260 + run.route.risk * 350 + run.loop * 500;
  run.legProgress = 0; run.distance = 0; run.spawnTimer = 0.4; run.ringChain = 0;
  run.plane.x = 0; run.plane.y = 0; run.plane.vx = 0; run.plane.vy = 0;
  run.shieldReady = (run.upgrades.shield || 0) > 0;
  run.heading = (338 + run.harbour * 23 + routeChoice * 14) % 360;
  say(run, `${HARBOURS[run.harbour].name} — ${run.route.name}: deliver the night mail!`, 3.4);
}

function spawnEntity(run, kind, x, y, z) {
  run.entities.push({ kind, x, y, z, seed: run.rng() * 100, hp: kind === "stack" ? 3 : 1, passed: false });
}

function spawnAhead(run) {
  const risk = run.route ? run.route.risk : 1;
  const r = run.rng();
  const x = (run.rng() * 2 - 1) * 0.95, y = (run.rng() * 2 - 1) * 0.72;
  if (run.ringChain > 0) { // a threaded chain of mail rings curls ahead
    run.ringChain--;
    spawnEntity(run, "ring", Math.sin(run.time * 1.7) * 0.55, Math.cos(run.time * 1.3) * 0.4, 115);
    return;
  }
  if (r < 0.30) { run.ringChain = 3 + Math.floor(run.rng() * 3); spawnEntity(run, "ring", x * 0.7, y * 0.7, 115); }
  else if (r < 0.42) spawnEntity(run, "iceberg", x, -0.78, 115);
  else if (r < 0.52) spawnEntity(run, "stack", x, -0.45, 115);
  else if (r < 0.60 + risk * 0.03) spawnEntity(run, "storm", x, y, 115);
  else if (r < 0.70) spawnEntity(run, "gulls", x, y, 115);
  else if (r < 0.78) spawnEntity(run, "updraft", x * 0.8, 0, 115);
  else if (r < 0.88) spawnEntity(run, "parcel", x, y, 115);
  else if (r < 0.94) spawnEntity(run, "fuel", x, y, 115);
  else spawnEntity(run, "postmark", x * 0.8, y * 0.8, 115);
}

export function startBoss(run) {
  const w = WARDENS[run.harbour];
  const hp = Math.round(w.hp * (1 + run.loop * 0.55) * (run.route ? 0.9 + run.route.risk * 0.12 : 1));
  run.boss = { ...w, hp, maxHp: hp, x: 0, y: 0.18, phase: 1, timer: 0, orbTimer: 1.2, lanterns: [true, true, true], enraged: false };
  run.screen = "boss"; run.entities = run.entities.filter((e) => e.kind === "ring");
  say(run, `${w.name} — ${w.title}. “${w.taunt}”`, 4);
}

function damagePlane(run, amount, cause) {
  const p = run.plane;
  if (p.invuln > 0 || p.rollTimer > 0) return;
  if (run.shieldReady) { run.shieldReady = false; p.invuln = 1.2; say(run, "Lantern Shield took the hit!", 1.8); return; }
  let dmg = amount * run.difficulty.dmg * (1 + run.loop * 0.18);
  if (cause === "storm") dmg *= Math.pow(0.6, run.upgrades.lamp || 0);
  run.hull -= dmg; p.invuln = 0.9; run.shake = 0.55; run.flash = 0.35;
  run.combo = 0; run.stats.crashes++;
  burst(run, p.x, p.y, "#ff8a5c", 16);
  addFloater(run, p.x, p.y + 0.25, `-${Math.round(dmg)} HULL`, "#ff9a7a");
  if (run.hull <= 0) { run.hull = 0; run.screen = "defeat"; }
}

export function fireFlare(run) {
  const rate = 0.34 * Math.pow(0.65, run.upgrades.rapid || 0);
  if (run.flareCooldown > 0) return false;
  run.flareCooldown = rate; run.stats.shots++;
  run.flares.push({ x: run.plane.x, y: run.plane.y - 0.05, z: 2, vz: 95 });
  return true;
}

export function barrelRoll(run) {
  const p = run.plane;
  if (p.rollCooldown > 0 || p.rollTimer > 0) return false;
  p.rollTimer = 0.62; p.rollCooldown = 2.4 * Math.pow(0.7, run.upgrades.roll || 0);
  return true;
}

function collectRing(run, e) {
  run.combo++; run.bestCombo = Math.max(run.bestCombo, run.combo);
  run.comboTimer = 3.2 * Math.pow(1.9, run.upgrades.combo || 0);
  run.ringsThreaded++; run.mail++;
  const pay = Math.round((6 + run.combo * 2) * Math.pow(1.5, run.upgrades.ring || 0) * run.difficulty.reward);
  run.stamps += pay; run.score += 120 + run.combo * 35;
  run.boost = Math.min(run.maxBoost, run.boost + 7);
  burst(run, e.x, e.y, "#ffd76d", 14);
  addFloater(run, e.x, e.y + 0.22, `RING +${pay} stamps  combo x${run.combo}`, "#ffe9a8");
}

function resolveEntity(run, e) {
  const p = run.plane;
  const dx = Math.abs(e.x - p.x), dy = Math.abs(e.y - p.y);
  const near = dx < 0.34 && dy < 0.34;
  if (e.kind === "ring") { if (near) collectRing(run, e); else if (run.combo > 2) { run.combo = 0; addFloater(run, e.x, e.y, "ring missed", "#9fb6cc"); } }
  else if (e.kind === "iceberg") { if (p.y < -0.42 && dx < 0.42) damagePlane(run, 16, "ice"); }
  else if (e.kind === "stack") { if (dx < 0.3 && p.y < 0.05) damagePlane(run, 18, "rock"); }
  else if (e.kind === "storm") { if (dx < 0.55 && dy < 0.55) { damagePlane(run, 12, "storm"); say(run, "Storm cell! The aurora crackles…", 1.6); } }
  else if (e.kind === "gulls") { if (near) damagePlane(run, 8, "gulls"); }
  else if (e.kind === "updraft") {
    if (dx < 0.5) { run.boost = Math.min(run.maxBoost, run.boost + 38); run.fuel = Math.min(run.maxFuel, run.fuel + 4); run.stats.updrafts++; run.score += 200; addFloater(run, p.x, p.y + 0.3, "AURORA UPDRAFT +BOOST", "#7dffc8"); burst(run, p.x, p.y, "#39ffb0", 18); }
  }
  else if (e.kind === "parcel") { if (near) { const pay = 25 * Math.pow(2, run.upgrades.satchel || 0); run.parcels++; run.mail++; run.stamps += pay; run.score += 250; addFloater(run, e.x, e.y + 0.2, `PARCEL +${pay} stamps`, "#ffd76d"); burst(run, e.x, e.y, "#ffd76d", 10); } }
  else if (e.kind === "fuel") { if (near) { run.fuel = Math.min(run.maxFuel, run.fuel + 26); addFloater(run, e.x, e.y + 0.2, "+FUEL", "#8fd0ff"); } }
  else if (e.kind === "postmark") {
    if (near) {
      const name = POSTMARKS[run.routeIndex % POSTMARKS.length];
      if (!run.postmarks.has(name)) { run.postmarks.add(name); say(run, `Postmark collected: ${name} (${run.postmarks.size}/24)`, 2.8); }
      run.stamps += 40; run.score += 400; burst(run, e.x, e.y, "#ff9ecf", 16);
    }
  }
}

function updateBoss(run, dt, input) {
  const b = run.boss; if (!b) return;
  b.timer += dt;
  b.x = Math.sin(b.timer * 0.55) * 0.52;
  b.y = 0.22 + Math.sin(b.timer * 0.9) * 0.16;
  const frac = b.hp / b.maxHp;
  b.phase = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
  b.enraged = b.phase === 3;
  b.lanterns = [frac > 0.15, frac > 0.45, frac > 0.75];
  b.orbTimer -= dt;
  const orbSpeed = (30 + b.phase * 7 + run.loop * 4) * Math.pow(0.82, run.upgrades.compass || 0);
  if (b.orbTimer <= 0) {
    b.orbTimer = Math.max(0.55, 1.5 - b.phase * 0.28 - run.harbour * 0.05);
    const count = b.phase + (run.harbour > 4 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.34;
      run.entities.push({ kind: "orb", x: b.x + spread, y: b.y - 0.1, z: 62, vz: orbSpeed, seed: run.rng() * 100, hp: 1, passed: false });
    }
  }
  if (run.rng() < dt * 0.5) spawnEntity(run, "ring", (run.rng() * 2 - 1) * 0.7, (run.rng() * 2 - 1) * 0.5, 100);
  void input;
}

function bossDefeated(run) {
  const b = run.boss;
  run.wardensBeaten++;
  const pay = Math.round((90 + run.harbour * 35) * run.difficulty.reward * (1 + run.loop * 0.5));
  run.stamps += pay; run.score += 1500 + run.harbour * 400;
  burst(run, b.x, b.y, b.hue, 60);
  say(run, `${b.name} bows: “The mail goes through.” +${pay} stamps`, 3.6);
  run.boss = null; run.entities = [];
  if (run.harbour >= HARBOURS.length - 1) { run.screen = "victory"; return; }
  run.harbour++;
  offerHangar(run);
  run.screen = "hangar";
}

export function offerHangar(run) {
  const pool = [...UPGRADES];
  run.hangarOffers = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(run.rng() * pool.length);
    run.hangarOffers.push(pool.splice(idx, 1)[0]);
  }
}

export function buyUpgrade(run, choice) {
  const up = run.hangarOffers[choice];
  if (!up) return false;
  if (run.stamps < up.cost) { say(run, `Not enough stamps for ${up.name} (${up.cost})`, 2); return false; }
  run.stamps -= up.cost;
  run.upgrades[up.id] = (run.upgrades[up.id] || 0) + 1;
  if (up.id === "hull") { run.maxHull += 25; run.hull = Math.min(run.maxHull, run.hull + 25); }
  if (up.id === "patch") run.hull = Math.min(run.maxHull, run.hull + 45);
  if (up.id === "tank") { run.maxFuel += 30; run.fuel += 30; }
  if (up.id === "jerry") run.fuel = run.maxFuel;
  if (up.id === "boost") { run.maxBoost += 40; run.boost = run.maxBoost; }
  if (up.id === "heart") { run.maxHull += 15; run.hull += 15; run.maxFuel += 15; run.fuel += 15; run.maxBoost += 15; run.boost += 15; }
  say(run, `Fitted: ${up.name}`, 2.4);
  run.screen = "chart";
  return true;
}

export function skipHangar(run) { run.screen = "chart"; }

export function startEndlessPolarNight(run) {
  run.loop++; run.harbour = 0; run.hull = Math.min(run.maxHull, run.hull + 40);
  run.fuel = run.maxFuel; run.screen = "chart";
  say(run, `POLAR NIGHT loop ${run.loop + 1}: the fjords again — harder and richer.`, 3.6);
}

// input: {steerX, steerY, boost, brake, fire, roll}
export function stepFlight(run, dt, input) {
  run.time += dt;
  if (run.messageTimer > 0) run.messageTimer -= dt;
  run.shake = Math.max(0, run.shake - dt * 1.6);
  run.flash = Math.max(0, run.flash - dt * 1.8);
  run.flareCooldown = Math.max(0, (run.flareCooldown || 0) - dt);
  const p = run.plane;
  p.invuln = Math.max(0, p.invuln - dt);
  p.rollCooldown = Math.max(0, p.rollCooldown - dt);
  if (p.rollTimer > 0) { p.rollTimer -= dt; p.roll = (0.62 - Math.max(0, p.rollTimer)) / 0.62 * Math.PI * 2; }
  else p.roll = 0;

  const steerPower = 2.5 * Math.pow(1.18, run.upgrades.wings || 0);
  p.vx += (input.steerX * steerPower - p.vx) * Math.min(1, dt * 5);
  p.vy += (input.steerY * steerPower * 0.82 - p.vy) * Math.min(1, dt * 5);
  p.x = Math.max(-1.15, Math.min(1.15, p.x + p.vx * dt));
  p.y = Math.max(-0.92, Math.min(0.95, p.y + p.vy * dt));
  p.bank += ((-p.vx * 0.42) - p.bank) * Math.min(1, dt * 6);
  if (input.roll) barrelRoll(run);
  if (input.fire) fireFlare(run);

  const boosting = input.boost && run.boost > 1;
  const braking = input.brake;
  if (boosting) run.boost = Math.max(0, run.boost - dt * 26);
  else run.boost = Math.min(run.maxBoost, run.boost + dt * (4 + (run.upgrades.boost || 0) * 2));
  const cruise = 118 * run.difficulty.speed * Math.pow(1.12, run.upgrades.engine || 0);
  const targetSpeed = braking ? cruise * 0.55 : boosting ? cruise * 1.65 : cruise;
  run.speed += (targetSpeed - run.speed) * Math.min(1, dt * 2.2);
  run.altitude = Math.round(420 + (p.y + 0.92) * 620 + Math.sin(run.time * 2) * 6);
  run.heading = ((run.heading + p.vx * dt * 14) % 360 + 360) % 360;
  run.fuel -= dt * (braking ? 0.55 : boosting ? 1.7 : 1.0);
  if (run.fuel <= 0) { run.fuel = 0; run.hull -= dt * 4; if (run.hull <= 0) { run.hull = 0; run.screen = "defeat"; } }
  run.score += dt * run.speed * 0.06 * (boosting ? 2 : 1);
  if (run.comboTimer > 0) { run.comboTimer -= dt; if (run.comboTimer <= 0) run.combo = 0; }

  const closing = run.speed * 0.42; // world units per second toward camera
  if (run.screen === "flight") {
    run.legProgress += run.speed * dt;
    run.spawnTimer -= dt * (boosting ? 1.5 : 1);
    if (run.spawnTimer <= 0) { spawnAhead(run); run.spawnTimer = Math.max(0.5, 1.05 - (run.route ? run.route.risk : 1) * 0.14 - run.loop * 0.05); }
    if (run.legProgress >= run.legLength) startBoss(run);
  }
  if (run.screen === "boss") updateBoss(run, dt, input);

  for (const e of run.entities) {
    e.z -= (e.vz || closing) * dt;
    if (e.kind === "gulls") e.x += Math.sin(run.time * 3 + e.seed) * dt * 0.35;
    if ((e.kind === "parcel" || e.kind === "postmark" || e.kind === "fuel") && e.z < 26 && (run.upgrades.magnet || 0) > 0) {
      e.x += (p.x - e.x) * dt * 2.2; e.y += (p.y - e.y) * dt * 2.2;
    }
    if (!e.passed && e.z <= 0) {
      e.passed = true;
      if (e.kind === "orb") { if (Math.abs(e.x - p.x) < 0.3 && Math.abs(e.y - p.y) < 0.3) damagePlane(run, 13, "orb"); }
      else resolveEntity(run, e);
    }
  }
  run.entities = run.entities.filter((e) => e.z > -6);

  for (const f of run.flares) {
    f.z += f.vz * dt;
    for (const e of run.entities) {
      if ((e.kind === "stack" || e.kind === "storm" || e.kind === "gulls") && Math.abs(e.z - f.z) < 4 && Math.abs(e.x - f.x) < 0.3 && Math.abs(e.y - f.y) < 0.45) {
        e.hp -= 1 + (run.upgrades.flare || 0); f.z = 999; run.stats.hits++;
        burst(run, e.x, e.y, "#ffb347", 10);
        if (e.hp <= 0) { e.z = -99; run.stamps += 12; run.score += 180; addFloater(run, e.x, e.y + 0.2, "CLEARED +12", "#ffd76d"); }
      }
    }
    if (run.boss && f.z > 58 && Math.abs(f.x - run.boss.x) < 0.62 && Math.abs(f.y - run.boss.y) < 0.62) {
      run.boss.hp -= 4 + (run.upgrades.flare || 0) * 3; f.z = 999; run.stats.hits++;
      burst(run, f.x, f.y, run.boss.hue, 12);
      if (run.boss.hp <= 0) bossDefeated(run);
    }
  }
  run.flares = run.flares.filter((f) => f.z < 130);

  for (const pt of run.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy -= dt * 0.7; pt.life -= dt; }
  run.particles = run.particles.filter((pt) => pt.life > 0);
  for (const fl of run.floaters) { fl.y += dt * 0.22; fl.life -= dt; }
  run.floaters = run.floaters.filter((fl) => fl.life > 0);
  if (run.rng() < dt * 22) { // exhaust puffs + snow sparkle behind the floats
    run.particles.push({ x: p.x + (run.rng() - 0.5) * 0.24, y: p.y - 0.22, vx: -p.vx * 0.2, vy: -0.7, life: 0.6, colour: "rgba(220,235,250,0.7)", size: 3 + run.rng() * 5 });
  }
}

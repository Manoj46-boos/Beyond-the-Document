/**
 * rig-core.ts — whole-body physics layer for the Steward (upgrade kit).
 *
 * U4 (report): anticipation, follow-through, stretch, arrival squash, lean,
 * breathing and reveal recoil for ANY figure drawn through drawStickmanV2,
 * without touching the drawing code. Framework-free; state is keyed per
 * figure slot per frame, so two figures never share a state and re-drawing
 * the same frame (scrub, audit passes) is a pure cache hit.
 *
 * All quantities are in SECONDS and PX/S (the v1 of this file mixed ms
 * stepping with px/s thresholds, which kept every effect inert).
 */
export type RigPose = { dx: number; sx: number; sy: number; lean: number };
type RigState = {
  x: number; t: number;        // last caller x (px) and time (ms)
  xs: number; vs: number;      // spring position (px) and velocity (px/s)
  fastT: number; startT: number; moving: boolean; pose: RigPose;
};
const states = new Map<string, RigState>();
const FRAME_S = 1 / 30;
const OMEGA = 14;   // spring rad/s
const ZETA = 0.42;  // damping
const REST: RigPose = { dx: 0, sx: 1, sy: 1, lean: 0 };
let frameT = NaN;
let slot = 0;
let reveals: number[] = [];

export const RIG_STATS = { calls: 0, active: 0, t: NaN, x: NaN, scale: NaN, vPxs: NaN };
export const RIG_TUNING = {
  leanPerPxs: 5200, maxLean: 0.13,
  anticipationS: 0.11, anticipation: 0.012,
  arrivalSquash: 0.06, stretchPerPxs: 12000, maxStretch: 0.04,
  breathe: 0.008, recoil: 0.035,
};
export function tuneRig(p: Partial<typeof RIG_TUNING>): void { Object.assign(RIG_TUNING, p); }
export function setRevealTimes(ms: number[]): void { reveals = ms.slice().sort((a, b) => a - b).slice(-64); }
export function rigReveal(tMs: number): void { reveals.push(tMs); if (reveals.length > 64) reveals = reveals.slice(-64); }
export function resetRig(): void { states.clear(); frameT = NaN; slot = 0; reveals = []; }

function lastRevealBefore(tMs: number): number {
  let r = -1e9;
  for (const v of reveals) if (v <= tMs && v > r) r = v;
  return r;
}

export function rigPose(tag: string, x: number, scale: number, tMs: number): RigPose {
  RIG_STATS.calls++; RIG_STATS.t = tMs; RIG_STATS.x = x; RIG_STATS.scale = scale;
  if (tMs !== frameT) { frameT = tMs; slot = 0; }
  const key = tag + '#' + (slot++);
  let s = states.get(key);
  if (s && tMs === s.t) return s.pose; // same frame drawn again (audit pass, scrub)
  const h = Math.max(1, scale * 258);
  const t = tMs / 1000;
  if (!s || t - s.t / 1000 > FRAME_S * 2.5 || Math.abs(x - s.x) > h) {
    // seek, chunk boundary or teleport: settle instantly at rest
    s = { x, t: tMs, xs: x, vs: 0, fastT: -1e9, startT: t, moving: false, pose: { ...REST } };
    states.set(key, s);
    RIG_STATS.active++;
    return s.pose;
  }
  const dt = Math.min(0.1, Math.max(1 / 240, t - s.t / 1000));
  const v = (x - s.x) / dt; // px/s
  RIG_STATS.vPxs = v;
  const fast = Math.abs(v) > 120;
  if (fast && !s.moving) s.startT = t; // the move begins (anticipation window)
  if (fast) { s.fastT = t; s.moving = true; }
  // follow-through spring: chases the caller, overshoots on a stop
  const ax = -OMEGA * OMEGA * (s.xs - x) - 2 * ZETA * OMEGA * s.vs;
  s.vs += ax * dt;
  s.xs += s.vs * dt;
  const sinceStop = t - s.fastT;
  const sinceStart = t - s.startT;
  const dir = Math.sign(v || s.vs || 1);
  // anticipation: a 110 ms hold-back against the move direction
  const anti = fast && sinceStart < RIG_TUNING.anticipationS
    ? -dir * (1 - sinceStart / RIG_TUNING.anticipationS) * RIG_TUNING.anticipation * h
    : 0;
  // arrival squash: damped cosine for 0.5 s after the last fast frame
  const sq = sinceStop >= 0 && sinceStop < 0.5
    ? -RIG_TUNING.arrivalSquash * Math.exp(-sinceStop * 9) * Math.cos(sinceStop * 34)
    : 0;
  // stretch while the spring carries speed (volume preserved below)
  const stretch = Math.min(RIG_TUNING.maxStretch, Math.abs(s.vs) / RIG_TUNING.stretchPerPxs);
  // recoil when a number reveals (the beat-start hook in the director)
  const rv = lastRevealBefore(tMs);
  const sinceR = (tMs - rv) / 1000;
  const rec = rv > -1e8 && sinceR >= 0 && sinceR < 0.35 ? RIG_TUNING.recoil * (1 - sinceR / 0.35) : 0;
  // idle breathing (never during a move, a settle or a recoil)
  const breathe = !s.moving && sinceStop > 0.6 && rec === 0
    ? RIG_TUNING.breathe * Math.sin(t * Math.PI * 2 * 0.27)
    : 0;
  const lean = Math.max(-RIG_TUNING.maxLean, Math.min(RIG_TUNING.maxLean, s.vs / RIG_TUNING.leanPerPxs));
  s.pose = {
    dx: (s.xs - x) * 0.6 + anti,
    sx: 1 + stretch - sq * 0.8 - rec,
    sy: 1 - stretch + sq + rec + breathe,
    lean,
  };
  s.x = x; s.t = tMs; s.moving = fast;
  RIG_STATS.active++;
  return s.pose;
}

export function rigApply(ctx: any, p: RigPose, x: number, groundY: number): void {
  ctx.save();
  ctx.translate(x + p.dx, groundY);
  ctx.rotate(p.lean);
  ctx.scale(p.sx, p.sy);
  ctx.translate(-x, -groundY);
}

if (typeof globalThis !== 'undefined') {
  (globalThis as any).__RIG_REVEAL_FN__ = rigReveal;
}

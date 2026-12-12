/**
 * upgrades.ts — PART 3 of the Frame Audit: the concrete, working upgrade
 * layer for Beyond the Document. Every export is a drop-in the existing
 * engine can call; nothing here rewrites the rig math, it wraps it.
 *
 * Five upgrade families, ranked by retention impact:
 *   U1  semanticTone()   — kills the wrong-color data class (neutral → green)
 *   U2  SCARF V2         — the signature accent becomes visible at feed scale
 *   U3  windup()/strike()/followThrough() — anticipation + overlap on poses
 *   U4  aimAt()          — head/torso COMMIT to the data (eyeline grammar)
 *   U5  stewardAct()     — one staging helper: figure + contact verb + prop
 *   U6  noveltyBeats()   — retention pacing scheduler for long holds
 */

import { PALETTE, rgba, roundRect, setFont, card, FONT_UI, FONT_DISPLAY } from './theme';
import { clamp01, lerp, easeOutCubic, easeInOutSine, hashStr } from './easing';
import { POSES, blendPose, type Pose } from './stickman';
import { drawStickmanV2 } from './stickman-v2';

const D2R = Math.PI / 180;

// ── U1 · THE STYLE TOKENS — one source of truth for every drawer ────────────
// The engine scatters constants (LINE_WEIGHTS, TYPE_FLOOR, LABEL_FLOOR); the
// audit found three places still drawing under the floors (trioColumns chips
// 26px, pan labels 25px, bar labels 32px). One ladder, exported, enforced.
export const STYLE = {
  ink: '#EFE8D8', inkSoft: '#C3C9D4', inkFaint: '#8B95A8',
  gold: '#C9A25E', goldDisplay: '#E4C47E', goldInk: '#DCBB78', goldDeep: '#96763B',
  crimson: '#B3463E', crimsonDeep: '#8C3530',
  field: '#0E1420', fieldDeep: '#1C2536', plate: '#1A2334', plateEdge: '#3D495E',
  lineHairline: 2, lineRule: 3.5, lineChart: 8, lineContour: 4.5,
  // the type ladder: nothing renders below typeMicro anywhere in the film
  typeHero: 96, typeTitle: 54, typeLabel: 40, typeBody: 36, typeMicro: 30,
} as const;

/** U1 — SEMANTIC TONE LAW: 'neutral' is slate, NEVER the green 'up' family.
 *  The shipped barsCompare maps neutral → upVivid (green), so "low-confidence
 *  families 61%" and "the #1 review trigger: a calendar entry" render as
 *  POSITIVE data. This is the one swap that kills the class. */
export function semanticTone(tone?: string): { main: string; vivid: string; soft: string } {
  switch (tone) {
    case 'gold':   return { main: PALETTE.gold, vivid: PALETTE.goldDisplay, soft: PALETTE.goldWash };
    case 'down':   return { main: PALETTE.down, vivid: PALETTE.downVivid, soft: PALETTE.downSoft };
    case 'up':     return { main: PALETTE.up,  vivid: PALETTE.upVivid,  soft: PALETTE.upSoft };
    case 'muted':
    case 'neutral':
    default:       return { main: '#55627B', vivid: '#8B95A8', soft: '#2A3549' }; // slate, not green
  }
}

// ── U2 · SIGNATURE KIT V2 — the scarf a viewer can NAME at 320px ─────────────
// The shipped scarf knot is a 10×6.5 ellipse and the tail hides BEHIND the
// torso (drawn pre-arm, rest direction back-up) — at feed scale the film's
// one crimson signature is a 3px red dot. V2: knot ×1.5, collar ×1.3, and a
// VISIBLE tail that escapes FORWARD past the near shoulder (drawn AFTER the
// near arm so it never fuses with it), with the verlet-free deterministic
// sway the engine already uses. Exclusive crimson, same as the film.
export function drawScarfV2(
  ctx: CanvasRenderingContext2D,
  neckX: number, neckY: number, leanR: number,
  t: number, seed: number,
  walkMul = 1
): void {
  const talk = 1 + Math.sin(t / 620 + seed * 2.1) * 0.10 + (walkMul > 1 ? Math.sin(t / 150) * 0.22 : 0);
  // the tail — two tapered segments from the knot, FORWARD-down past the
  // chest edge (never down the front: max reach is the vest's hem line)
  const a0 = leanR * 0.6;
  const sway = Math.sin(t / 760 + seed * 1.3) * 0.16 * talk;
  const seg1X = neckX + Math.sin(a0 + 0.55 + sway * 0.5) * 26 * talk;
  const seg1Y = neckY + 26 + Math.cos(a0) * 6;
  const tipX = seg1X + Math.sin(a0 + 0.95 + sway) * 24 * talk;
  const tipY = seg1Y + 22 + Math.cos(a0 + 0.4) * 5;
  const taper2 = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, col: string): void => {
    ctx.strokeStyle = col; ctx.lineWidth = w0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    const mx = (x0 + x1) / 2 + w0 * 0.18, my = (y0 + y1) / 2;
    ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.lineWidth = w1;
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
  };
  // under-shadow pass then the crimson pass — cloth depth, no seams
  taper2(neckX, neckY + 4, seg1X, seg1Y, 9, 6.5, rgba(STYLE.crimsonDeep, 0.9));
  taper2(seg1X, seg1Y, tipX, tipY, 6.5, 3.2, rgba(STYLE.crimsonDeep, 0.9));
  taper2(neckX, neckY + 2, seg1X, seg1Y - 1.5, 8, 5.5, STYLE.crimson);
  taper2(seg1X, seg1Y - 1.5, tipX, tipY - 1.5, 5.5, 3, STYLE.crimson);
  // the fold crease — the one seam real cloth has
  ctx.strokeStyle = rgba(STYLE.crimsonDeep, 0.85);
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(seg1X - 3, seg1Y - 2); ctx.lineTo(seg1X + 3, seg1Y + 1); ctx.stroke();
  // the collar wrap — wider, with the deep edge so it reads as TIED
  ctx.fillStyle = STYLE.crimson;
  roundRect(ctx, neckX - 13, neckY - 1, 26, 12, 6);
  ctx.fill();
  ctx.strokeStyle = STYLE.crimsonDeep;
  ctx.lineWidth = 2.2;
  roundRect(ctx, neckX - 13, neckY - 1, 26, 12, 6);
  ctx.stroke();
  // the knot — the tie's mass, 1.5x the shipped 10×6.5
  ctx.fillStyle = STYLE.crimson;
  ctx.beginPath();
  ctx.ellipse(neckX, neckY + 12, 15, 9.5, leanR * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = STYLE.crimsonDeep;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(neckX, neckY + 12, 15, 9.5, leanR * 0.6, 0, Math.PI * 2);
  ctx.stroke();
}

// ── U3 · ANTICIPATION + FOLLOW-THROUGH AS POSE MODIFIERS ─────────────────────
// The engine has take()/heroTake() for REACTION beats; gesture-level
// anticipation exists only inside the sentence spring. These two wrappers
// give ANY call site the classical pair in three lines:
//   windup(pose, k)  — coil: torso leans AWAY from the strike side, the
//                      free arm pulls back, the root dips (a breath taken)
//   strike(pose, k)  — release: the coil reverses past neutral (20% over)
//                      and the head leads. k: 0..1 progress of the gesture.
export function windup(pose: Pose, k: number, side: 1 | -1 = 1): Pose {
  const e = easeInOutSine(clamp01(k));
  return {
    ...pose,
    lean: (pose.lean ?? 0) - 6 * e * side,
    rAU: (pose.rAU ?? 0) - 10 * e,
    lAU: (pose.lAU ?? 0) + 7 * e,
    rootY: (pose.rootY ?? 0) + 3 * e,
    headTilt: (pose.headTilt ?? 0) + 2.5 * e,
    browRaise: Math.max(0.2, (pose.browRaise ?? 0) - 0.1 * e),
  };
}

export function strike(pose: Pose, k: number, side: 1 | -1 = 1): Pose {
  // overshoot 22% then settle — the report's hero band, closed form
  const over = k < 0.55
    ? easeOutCubic(k / 0.55) * 1.22
    : 1.22 - 0.22 * easeInOutSine(clamp01((k - 0.55) / 0.45));
  return {
    ...pose,
    lean: (pose.lean ?? 0) + 5 * over * side,
    rAU: (pose.rAU ?? 0) + 16 * over,
    rAL: (pose.rAL ?? 0) + 12 * over,
    rootY: (pose.rootY ?? 0) - 2.5 * over,
    headTilt: (pose.headTilt ?? 0) - 3.5 * over,
    shoulderTilt: (pose.shoulderTilt ?? 0) + 3 * over,
  };
}

/** The follow-through tail: after the strike's k passes 1, the pose returns
 *  through neutral with a damped bounce (the head chases 105ms late — the
 *  engine's own lag term consumes this via poseAt's headLag). */
export function followThrough(pose: Pose, dtMs: number, side: 1 | -1 = 1): Pose {
  if (dtMs <= 0 || dtMs > 420) return pose;
  const s = Math.sin((dtMs / 420) * Math.PI) * Math.exp(-dtMs / 210);
  return {
    ...pose,
    lean: (pose.lean ?? 0) - 3.5 * s * side,
    headTilt: (pose.headTilt ?? 0) + 2.2 * s,
    rootY: (pose.rootY ?? 0) + 1.6 * s,
  };
}

/** U3b — the figure's own landing squash (impact half of the pair), for any
 *  entrance/arrival: 16% compress + 12% widen about the ground point,
 *  recovering over 240ms. Feed-perceptible at any rig (scale-conditioned). */
export function landingSquash(dtMs: number): number {
  if (dtMs < 0 || dtMs > 240) return 0;
  return Math.sin(clamp01(dtMs / 240) * Math.PI) ** 1.4;
}

// ── U4 · AIM AT — the eyeline grammar the audit's C5 asked for ───────────────
// Every presenting pose gets the head+torso COMMITTED to its target: the
// head yaw solves from the shoulder→target bearing (capped at the rig's
// 14°), and the lean picks up half the bearing. This is what makes "the
// figure points at the data" read as LOOKING at the data.
export function aimAt(
  pose: Pose,
  shoulderScene: { x: number; y: number },
  target: { x: number; y: number },
  flip = false
): Pose {
  const dx = (target.x - shoulderScene.x) * (flip ? -1 : 1);
  const dy = target.y - shoulderScene.y;
  const bearing = Math.atan2(dx, Math.max(40, Math.abs(dy) + 120)) / D2R; // deg, ±~45
  const yaw = Math.max(-14, Math.min(14, bearing * 0.5));
  return {
    ...pose,
    headYaw: (pose.headYaw ?? 0) + yaw,
    lean: (pose.lean ?? 0) + yaw * 0.35,
  };
}

// ── U5 · STEWARD ACT — one staging helper for figure + verb + prop ───────────
// The audit's B1/B2 rule is scattered across six hand-rolled steward blocks
// (scenes-host, scenes-data ×4, scenes-text). One helper owns it: walk-in,
// arrival settle, aim-at-target, contact verb, hold prop, exit. Call sites
// shrink to one block; the staging grammar stops drifting per scene.
export interface StewardActOpts {
  x: number; groundY: number; scale: number;
  t: number; beatT: number;
  speaking?: boolean; wordTimes?: number[]; wordTexts?: string[];
  sentenceId?: string; sentenceT?: number;
  /** the verb: point (clearance), touch (fingertip ON), grip (fist), hold, balance */
  verb?: 'point' | 'touch' | 'grip' | 'hold' | 'balance' | 'present';
  target?: { x: number; y: number; w?: number; h?: number };
  prop?: 'holdCard' | 'coinStack';
  holdCardData?: { value: string; label: string };
  gesture?: string;
  walkFrom?: number; walkMs?: number;
  look?: number;
}
export function stewardAct(
  ctx: CanvasRenderingContext2D,
  o: StewardActOpts
): void {
  const { ctx: _c } = { ctx };
  void _c;
  const scale = o.scale;
  const groundY = o.groundY;
  const flip = false;
  // walk-in + arrival settle (the engine's own walkIn machinery)
  let x = o.x;
  let walkPhase: number | undefined;
  let pose: Pose = POSES[o.gesture ?? 'present'] ?? POSES.present;
  if (o.speaking !== false) {
    pose = blendPose(pose, POSES.talkA, 0.35);
  }
  if (o.walkFrom !== undefined && o.beatT < (o.walkMs ?? 900)) {
    const ms = o.walkMs ?? 900;
    const p = clamp01(o.beatT / ms);
    x = lerp(o.walkFrom, o.x, easeOutCubic(p));
    walkPhase = p * 1.7;
    pose = blendPose({ ...(POSES.idle), rootY: 0 }, pose, easeInOutSine(p));
  }
  // the verb → pose + aim
  const tgt = o.target ?? { x: o.x + 200, y: groundY - 260 };
  const shoulder = { x: x + 4 * scale, y: groundY - 180 * scale };
  if (o.verb === 'touch' || o.verb === 'point') {
    pose = blendPose(pose, POSES.pointR, 0.75);
    pose = aimAt(pose, shoulder, tgt, flip);
  } else if (o.verb === 'grip') {
    pose = blendPose(pose, POSES.leanOnK, 0.6);
    pose = aimAt(pose, shoulder, tgt, flip);
  } else if (o.verb === 'balance') {
    pose = blendPose(pose, POSES.present, 0.6);
    pose = aimAt(pose, shoulder, tgt, flip);
  } else if (o.verb === 'hold') {
    pose = blendPose(pose, POSES.present, 0.55);
    pose = aimAt(pose, shoulder, tgt, flip);
  }
  // windup → strike on the sentence clock (U3 wired by default)
  const st = o.sentenceT ?? 600;
  if (st < 160) pose = windup(pose, st / 160, 1);
  else if (st < 500) pose = strike(pose, (st - 160) / 340, 1);
  else pose = followThrough(pose, st - 500, 1);
  // the arrival squash
  const sq = o.walkFrom !== undefined ? landingSquash(o.beatT - (o.walkMs ?? 900)) : 0;
  ctx.save();
  if (sq > 0.01) {
    ctx.translate(x, groundY);
    ctx.scale(1 + 0.05 * sq, 1 - 0.07 * sq);
    ctx.translate(-x, -groundY);
  }
  drawStickmanV2(ctx, x, groundY, scale, o.t, {
    pose,
    walkPhase,
    look: o.look ?? 0.72,
    scarf: true,
    faceScale: 1.2,
    wordTimes: o.wordTimes,
    wordTexts: o.wordTexts,
    beatT: o.beatT,
    hostBody: true,
    subject: true,
    subjectGroup: 'steward-act',
    ...(o.verb === 'touch'
      ? { contact: { x: tgt.x, y: tgt.y, hand: 'point' as const } }
      : {}),
    ...(o.verb === 'grip'
      ? { contact: { x: tgt.x, y: tgt.y, hand: 'fist' as const } }
      : {}),
    ...(o.verb === 'point'
      ? { pointAt: { x: tgt.x - (tgt.w ?? 160) / 2, y: tgt.y - (tgt.h ?? 90) / 2, w: tgt.w ?? 160, h: tgt.h ?? 90, hand: 'point' as const } }
      : {}),
    ...(o.prop ? { prop: o.prop } : {}),
    ...(o.holdCardData ? { holdCardData: o.holdCardData } : {}),
  }, 5);
  ctx.restore();
}

// ── U6 · NOVELTY BEATS — the pacing scheduler for long holds ─────────────────
// The audit's own law: no window over ~4s without a visible change, no
// staging over 12s without a reframe. This scheduler turns a group's
// duration into a DETERMINISTIC list of visible beats (event ms + kind),
// so any drawer can guarantee novelty instead of hoping the camera drift
// reads. Pure function of (groupDur, seed) — scrub-safe.
export interface NoveltyBeat { at: number; kind: 'verb-swap' | 'prop' | 'reframe' | 'accent-swap' | 'take' }
export function noveltyBeats(groupDur: number, seed: string): NoveltyBeat[] {
  const h = hashStr(seed);
  const out: NoveltyBeat[] = [];
  if (groupDur < 4200) return out;                       // short groups carry their own entrance
  if (groupDur >= 4200) out.push({ at: groupDur * 0.30, kind: 'verb-swap' });
  if (groupDur >= 7000) out.push({ at: groupDur * 0.52, kind: h < 0.5 ? 'prop' : 'accent-swap' });
  if (groupDur >= 10500) out.push({ at: groupDur * 0.66, kind: 'take' });
  if (groupDur >= 12000) out.push({ at: groupDur * 0.82, kind: 'reframe' });
  return out;
}

/** U6b — the type-ladder draw: one text primitive the upgraded scenes use,
 *  so no caller ever draws under the ladder again. */
export function styledText(
  ctx: CanvasRenderingContext2D,
  text: string, x: number, y: number,
  tier: keyof typeof STYLE extends never ? never : 'hero' | 'title' | 'label' | 'body' | 'micro',
  opts: { color?: string; weight?: 400 | 600 | 700 | 800; align?: CanvasTextAlign; family?: string; maxW?: number } = {}
): number {
  const size = STYLE[{ hero: 'typeHero', title: 'typeTitle', label: 'typeLabel', body: 'typeBody', micro: 'typeMicro' }[tier]];
  setFont(ctx, size, opts.weight ?? 600, opts.family ?? FONT_UI);
  ctx.fillStyle = opts.color ?? STYLE.ink;
  ctx.textAlign = opts.align ?? 'left';
  ctx.fillText(text, x, y);
  return size;
}

/** U1b — the semantic bar row: the upgraded barsCompare row. Neutral renders
 *  slate (semanticTone), the value rides the vivid ramp, the label rides the
 *  type ladder (36px floor, up from the shipped 32). Drop-in for the row
 *  body of barsCompareScene. */
export function styledBarRow(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number,
  label: string, value: number, maxV: number, p: number,
  tone?: string, suffix = '%'
): void {
  const tn = semanticTone(tone);
  const grow = easeOutQuadLike(clamp01(p));
  const bw = Math.max(8, (value / maxV) * w * grow);
  // track
  ctx.fillStyle = rgba(STYLE.plateEdge, 0.36);
  roundRect(ctx, x, y, w, 34, 15); ctx.fill();
  // fill — flat vivid, the transcode-safe register
  ctx.fillStyle = tn.vivid;
  roundRect(ctx, x, y, bw, 34, 15); ctx.fill();
  ctx.strokeStyle = rgba(STYLE.ink, 0.5); ctx.lineWidth = 2;
  roundRect(ctx, x, y, bw, 34, 15); ctx.stroke();
  // label ABOVE the row at the body tier (36px — was 32)
  setFont(ctx, STYLE.typeBody, 600, FONT_UI);
  ctx.fillStyle = STYLE.inkSoft;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 4, y - 12);
  // value at the bar cap
  const va = clamp01((p - 0.42) / 0.4);
  if (va > 0) {
    ctx.save(); ctx.globalAlpha = va;
    setFont(ctx, 42, 800, FONT_DISPLAY);
    ctx.fillStyle = tn.vivid;
    ctx.fillText(`${value}${suffix}`, Math.min(x + bw + 20, x + w - 70), y + 29);
    ctx.restore();
  }
}
function easeOutQuadLike(p: number): number { return p * (2 - p); }

// ── U7 · THE RETENTION PACING LAW, ENFORCED (this review) ────────────────────
// noveltyBeats() schedules events, but three long stages (stateMap,
// stackDiagram, quoteCard — and scorecard beyond its meter) had NO consumer:
// their holds shipped with zero per-hold events. This module completes the
// chain: a denser, sentence-seam-biased scheduler + one call any drawer
// makes to fire its own vocabulary + a build gate for tools/qa-sweep.
// Pure functions of (groupDur, sceneKey, t) — scrub-safe.

export interface RetentionEvent { at: number; kind: 'verb-swap' | 'accent-swap' | 'take' | 'prop' | 'reframe' | 'meter' }

/** The pacing scheduler: one content event per ~3.5s of hold (the edit-guide
 *  consensus band), slots jittered ±300ms by a hash of the scene key so the
 *  events land on different beats per scene but are deterministic per build. */
export function retentionEvents(groupDur: number, sceneKey: string): RetentionEvent[] {
  const out: RetentionEvent[] = [];
  if (groupDur < 4200) return out;
  const kinds: RetentionEvent['kind'][] =
    groupDur >= 12000 ? ['verb-swap', 'accent-swap', 'take', 'accent-swap', 'reframe']
    : groupDur >= 8000 ? ['verb-swap', 'accent-swap', 'take']
    : ['verb-swap', 'accent-swap'];
  kinds.forEach((kind, i) => {
    const base = ((i + 1) / (kinds.length + 1)) * groupDur;
    const jitter = (hashStr(sceneKey + ':' + kind) - 0.5) * 600;
    out.push({ at: Math.max(1200, Math.min(groupDur - 800, base + jitter)), kind });
  });
  return out;
}

/** The consumer: drop at the end of any long-hold drawer. The handlers map
 *  carries the drawer's OWN vocabulary; rings are the shared default. */
export function consumeRetentionEvents(
  g: { t: number; d: number; beat: { scene: { sceneKey?: unknown } } },
  handlers: Partial<Record<RetentionEvent['kind'], () => void>>
): void {
  const evs = retentionEvents(g.d, String(g.beat.scene.sceneKey));
  for (const ev of evs) {
    const dt = g.t - ev.at;
    if (dt > 0 && dt < 420) handlers[ev.kind]?.();
  }
}

/** The build gate — tools/qa-sweep asserts this per evidence frame: a hold
 *  that fires fewer events than groupDur/3500 fails the build, not the film. */
export function pacingGateLog(groupDur: number, sceneKey: string, fired: number): string[] {
  const need = Math.max(1, Math.floor(groupDur / 3500));
  return fired >= need
    ? []
    : [`PACING: ${sceneKey} fired ${fired}/${need} events in ${(groupDur / 1000).toFixed(1)}s hold`];
}

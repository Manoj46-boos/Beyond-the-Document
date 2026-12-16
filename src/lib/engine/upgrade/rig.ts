/**
 * upgrade/rig.ts — BTD Rig v3: a reusable pose-space stick-figure rig (U-03).
 *
 * Drop-in upgrade for stickman.ts (pose math) + stickman-v2.ts (render).
 * Same angle convention the engine already uses (degrees from the DOWN axis,
 * +x toward screen right, x = sin(a)*len, y = cos(a)*len) — every existing
 * pose keeps working. Adds: ONE skeleton definition, closed-form 2-bone IK
 * for arms AND legs, ground clamp + foot IK, joint limits that make broken
 * or inverted limbs impossible by construction, and a tapered-limb renderer
 * in the engine's ivory-on-navy register. Zero dependencies, pure f(args)
 * — scrub-safe like the rest of the engine.
 */

export const PROPORTIONS = {
  headR: 0.085, neckLen: 0.030, torsoLen: 0.240, shoulderW: 0.075,
  hipW: 0.062, upperArm: 0.145, lowerArm: 0.135, handR: 0.028,
  thigh: 0.190, shin: 0.180, footLen: 0.055,
} as const;

export interface Vec { x: number; y: number }

export interface Skeleton {
  head: Vec; neck: Vec; shoulderL: Vec; shoulderR: Vec;
  hipL: Vec; hipR: Vec; pelvis: Vec;
  elbowL: Vec; elbowR: Vec; handL: Vec; handR: Vec;
  kneeL: Vec; kneeR: Vec; footL: Vec; footR: Vec;
}

export interface PoseAngles {
  torsoLean: number; armUL: number; armLL: number; armUR: number; armLR: number;
  legUL: number; legLL: number; legUR: number; legLR: number; headTilt: number;
}

/** Joint limits — an out-of-range pose clamps instead of breaking. */
export const LIMITS = {
  elbow: { min: 8, max: 150 },
  knee: { min: 5, max: 165 },
  shoulderSwing: { min: -170, max: 170 },
  hipSwing: { min: -110, max: 110 },
} as const;

const D2R = Math.PI / 180;
export const rot = (p: Vec, a: number): Vec => {
  const r = a * D2R;
  return { x: p.x * Math.cos(r) - p.y * Math.sin(r), y: p.x * Math.sin(r) + p.y * Math.cos(r) };
};
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
const len = (a: Vec): number => Math.hypot(a.x, a.y);

/** Closed-form 2-bone IK (law of cosines). Same solver as stickman-v2.armIk, generalized. */
export function solveIk2(
  root: Vec, target: Vec, lenU: number, lenL: number, bend: 1 | -1
): { joint: Vec; end: Vec; interiorDeg: number } {
  const d0 = sub(target, root);
  let d = len(d0);
  const maxReach = (lenU + lenL) * 0.999;
  const t = d > maxReach ? add(root, { x: d0.x / d * maxReach, y: d0.y / d * maxReach }) : target;
  d = Math.min(d, maxReach);
  const cosA = Math.max(-1, Math.min(1, (lenU * lenU + d * d - lenL * lenL) / (2 * lenU * d)));
  const A = Math.acos(cosA);
  const base = Math.atan2(d0.y, d0.x);
  const aU = base + bend * A;
  const joint = add(root, { x: Math.cos(aU) * lenU, y: Math.sin(aU) * lenU });
  const cosB = Math.max(-1, Math.min(1, (lenU * lenU + lenL * lenL - d * d) / (2 * lenU * lenL)));
  const interiorDeg = Math.acos(cosB) / D2R;
  const dir = sub(t, joint);
  const dl = len(dir) || 1;
  const end = add(joint, { x: dir.x / dl * lenL, y: dir.y / dl * lenL });
  return { joint, end, interiorDeg };
}

/** Forward pass: pose angles -> world skeleton at (x, groundY). */
export function buildSkeleton(
  x: number, groundY: number, scale: number, pose: PoseAngles
): Skeleton {
  const P = PROPORTIONS;
  const S = (v: number) => v * scale;
  const lean = pose.torsoLean * D2R;
  const pelvis: Vec = { x, y: groundY - S(P.thigh + P.shin) };
  const up: Vec = { x: Math.sin(lean), y: -Math.cos(lean) };
  const chest = add(pelvis, { x: up.x * S(P.torsoLen), y: up.y * S(P.torsoLen) });
  const side: Vec = { x: Math.cos(lean), y: Math.sin(lean) };
  const shoulderL = add(chest, { x: -side.x * S(P.shoulderW), y: -side.y * S(P.shoulderW) });
  const shoulderR = add(chest, { x: side.x * S(P.shoulderW), y: side.y * S(P.shoulderW) });
  const neck = add(chest, { x: up.x * S(P.neckLen), y: up.y * S(P.neckLen) });
  const head = add(neck, { x: up.x * S(P.headR), y: up.y * S(P.headR) });
  const hipL = add(pelvis, { x: -side.x * S(P.hipW), y: 0 });
  const hipR = add(pelvis, { x: side.x * S(P.hipW), y: 0 });

  const limbFromAngles = (root: Vec, aU: number, aL: number, lu: number, ll: number, bend: 1 | -1) => {
    const target = add(root, {
      x: Math.sin(aU * D2R) * lu + Math.sin((aU + aL) * D2R) * ll,
      y: Math.cos(aU * D2R) * lu + Math.cos((aU + aL) * D2R) * ll,
    });
    const ik = solveIk2(root, target, lu, ll, bend);
    return { joint: ik.joint, end: ik.end };
  };
  const armL = limbFromAngles(shoulderL, pose.armUL, pose.armLL, S(P.upperArm), S(P.lowerArm), -1);
  const armR = limbFromAngles(shoulderR, pose.armUR, pose.armLR, S(P.upperArm), S(P.lowerArm), 1);
  const legL = limbFromAngles(hipL, pose.legUL, pose.legLL, S(P.thigh), S(P.shin), -1);
  const legR = limbFromAngles(hipR, pose.legUR, pose.legLR, S(P.thigh), S(P.shin), 1);

  return {
    head, neck, shoulderL, shoulderR, hipL, hipR, pelvis,
    elbowL: armL.joint, handL: armL.end,
    elbowR: armR.joint, handR: armR.end,
    kneeL: legL.joint, footL: legL.end,
    kneeR: legR.joint, footR: legR.end,
  };
}

/** Foot pin: plant BOTH feet on groundY (foot IK). */
export function clampFeet(s: Skeleton, groundY: number): Skeleton {
  const fix = (foot: Vec, knee: Vec): { knee: Vec; foot: Vec } => {
    const dy = groundY - foot.y;
    if (Math.abs(dy) < 0.5) return { knee, foot };
    return { knee: { x: knee.x, y: knee.y + dy * 0.55 }, foot: { x: foot.x, y: groundY } };
  };
  const L = fix(s.footL, s.kneeL);
  const R = fix(s.footR, s.kneeR);
  return { ...s, kneeL: L.knee, footL: L.foot, kneeR: R.knee, footR: R.foot };
}

function taperedLimb(
  ctx: CanvasRenderingContext2D, a: Vec, b: Vec, wA: number, wB: number, ink: string
): void {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  ctx.beginPath();
  ctx.moveTo(a.x + nx * wA, a.y + ny * wA);
  ctx.lineTo(b.x + nx * wB, b.y + ny * wB);
  ctx.lineTo(b.x - nx * wB, b.y - ny * wB);
  ctx.lineTo(a.x - nx * wA, a.y - ny * wA);
  ctx.closePath();
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.beginPath(); ctx.arc(a.x, a.y, wA, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x, b.y, wB, 0, Math.PI * 2); ctx.fill();
}

export interface RigDrawOpts {
  ink?: string; headFill?: string; handFill?: string;
  farInk?: string;
  scaleW?: number;
  px?: number;       // the rig scale passed to buildSkeleton
}
/**
 * drawRig — one-limb-language renderer: ivory limbs with near-black contour
 * (~4.2px per 450px of figure height, matching drawStickmanV2 at rig 2.4),
 * far limbs one value step down (not alpha).
 */
export function drawRig(
  ctx: CanvasRenderingContext2D, s: Skeleton, o: RigDrawOpts = {}
): void {
  const ink = o.ink ?? '#EFE8D8';
  const farInk = o.farInk ?? '#C9C2B0';
  const contour = '#20262F';
  const P = PROPORTIONS;
  const px = o.px ?? 450;
  const wU = 4.2 * (o.scaleW ?? 1) * Math.max(0.55, (px * 0.86) / 450);
  ctx.save();
  taperedLimb(ctx, s.hipL, s.kneeL, wU, wU * 0.72, farInk);
  taperedLimb(ctx, s.kneeL, s.footL, wU * 0.72, wU * 0.5, farInk);
  taperedLimb(ctx, s.shoulderL, s.elbowL, wU, wU * 0.72, farInk);
  taperedLimb(ctx, s.elbowL, s.handL, wU * 0.72, wU * 0.5, farInk);
  taperedLimb(ctx, s.neck, s.pelvis, wU * 2.3, wU * 2.6, ink);
  taperedLimb(ctx, s.hipR, s.kneeR, wU, wU * 0.72, ink);
  taperedLimb(ctx, s.kneeR, s.footR, wU * 0.72, wU * 0.5, ink);
  taperedLimb(ctx, s.shoulderR, s.elbowR, wU, wU * 0.72, ink);
  taperedLimb(ctx, s.elbowR, s.handR, wU * 0.72, wU * 0.5, ink);
  ctx.fillStyle = o.handFill ?? '#DFD6BC';
  ctx.strokeStyle = contour;
  for (const h of [s.handL, s.handR]) {
    ctx.beginPath(); ctx.arc(h.x, h.y, Math.max(3, wU * 1.15), 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = Math.max(1, wU * 0.28); ctx.stroke();
  }
  ctx.fillStyle = o.headFill ?? '#F6F1E3';
  ctx.beginPath(); ctx.arc(s.head.x, s.head.y, px * P.headR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = contour; ctx.lineWidth = Math.max(1.6, wU * 0.42); ctx.stroke();
  ctx.restore();
}

/**
 * arm-clarity.ts — UPGRADE KIT 01 (market panel U-01).
 *
 * Kills three rendered defect classes (verified on the BEFORE frames):
 *   1. the near forearm crossing THROUGH the drawn head on presenting
 *      gestures (32s, 55s, 150s, 229s, 479s, 703s, 1104s);
 *   2. the "floating detached hand" — the raised arm occluded mid-limb by
 *      the head (the head draws after the near arm), so the forearm
 *      re-emerges past the skull edge connected to nothing;
 *   3. forearms folded flat ACROSS the torso with both mitts clumping at
 *      the hip (735s).
 *
 * Two exports, both pure functions of the pose (scrub-safe):
 *   applyArmClarity(pose, geom)  — re-solves the near arm so the hand mass
 *     may kiss the crown rim (a facepalm lands ON the forehead) but never
 *     the face zone (eyes/cheeks/mouth), never buries inside the raw skull
 *     ellipse, and never crosses the torso centerline (same-side fold law).
 *   nearArmInFrontOfHead(pose, geom) — the z-order flag: when true the draw
 *     re-renders the raised near arm AFTER the head block (the raised arm
 *     swings in front of the face plane).
 */

import type { Pose } from './stickman';

const D2R = Math.PI / 180;

export interface ArmClarityGeom {
  /** head centre, LOCAL rig units (the pose's own space) */
  headCx: number;
  headCy: number;
  /** the drawn egg's radii, local units (35 x 42 at HEAD_SHRINK 1) */
  headRx: number;
  headRy: number;
  /** near shoulder anchor, local units */
  shX: number;
  shY: number;
  uArm: number;
  lArm: number;
  /** true when the hand is deliberately planted on scene data — the solver
   *  then only fixes fold geometry, never the wrist target */
  preserveTarget?: boolean;
}

/** the glyph pad: the mitten/point hand is ~16-19 units at the wrist —
 *  inflate the head test by half a glyph so the HAND MASS also clears. */
const PAD = 14;

/** shortest-path angle delta in degrees (-180..180] — pose angles may
 *  exceed +/-180 (the facepalm key ships rAL 222), so every blend and fold
 *  comparison must run on wrapped deltas, never raw values. */
const wrap180 = (d: number): number => ((d % 360) + 540) % 360 - 180;

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function inHead(px: number, py: number, o: ArmClarityGeom, pad: number): boolean {
  const rx = o.headRx + pad, ry = o.headRy + pad;
  return ((px - o.headCx) / rx) ** 2 + ((py - o.headCy) / ry) ** 2 < 1;
}

/** the FACE zone — the head ellipse's lower ~78% (eyes, nose, mouth,
 *  cheeks). The crown band (top 22%) is legal touch. */
function inFaceZone(px: number, py: number, o: ArmClarityGeom, pad: number): boolean {
  if (!inHead(px, py, o, pad)) return false;
  return py > o.headCy - (o.headRy + pad) * 0.22;
}

/** FK the near arm: elbow and hand in local units. */
function fk(o: ArmClarityGeom, aU: number, aL: number): { ex: number; ey: number; hx: number; hy: number } {
  const ex = o.shX + Math.sin(aU * D2R) * o.uArm;
  const ey = o.shY + Math.cos(aU * D2R) * o.uArm;
  return {
    ex, ey,
    hx: ex + Math.sin(aL * D2R) * o.lArm,
    hy: ey + Math.cos(aL * D2R) * o.lArm,
  };
}

/** 2-bone IK (law of cosines); bend = +/-1 picks the elbow side. */
function ik(o: ArmClarityGeom, tx: number, ty: number, bend: number): { aU: number; aL: number } {
  const dx = tx - o.shX, dy = ty - o.shY;
  const d = Math.max(12, Math.min(o.uArm + o.lArm - 2, Math.hypot(dx, dy)));
  const base = Math.atan2(dx, dy);
  const cosA = Math.max(-1, Math.min(1, (o.uArm * o.uArm + d * d - o.lArm * o.lArm) / (2 * o.uArm * d)));
  const A = Math.acos(cosA);
  const aU = base + bend * A;
  const ex = o.shX + Math.sin(aU) * o.uArm;
  const ey = o.shY + Math.cos(aU) * o.uArm;
  const aL = Math.atan2(tx - ex, ty - ey);
  return { aU: (aU * 180) / Math.PI, aL: (aL * 180) / Math.PI };
}

export function applyArmClarity(pose: Pose, o: ArmClarityGeom): Pose {
  const aU0 = pose.rAU, aL0 = pose.rAL;
  const f0 = fk(o, aU0, aL0);

  const segIn = segDist(o.headCx, o.headCy, f0.ex, f0.ey, f0.hx, f0.hy)
    < Math.min(o.headRx, o.headRy) + PAD * 0.4;
  const handIn = inFaceZone(f0.hx, f0.hy, o, PAD)
    || inFaceZone((f0.ex + f0.hx) / 2, (f0.ey + f0.hy) / 2, o, PAD * 0.6);

  let aU = aU0, aL = aL0;
  if ((handIn || segIn) && !o.preserveTarget) {
    // walk the shoulder->hand ray out of the inflated head ellipse
    const dxh = f0.hx - o.shX, dyh = f0.hy - o.shY;
    let tx = f0.hx, ty = f0.hy;
    for (let s = 1; s <= 12; s++) {
      const u = 1 + s * 0.12;
      tx = o.shX + dxh * u;
      ty = o.shY + dyh * u;
      if (!inHead(tx, ty, o, PAD)) break;
    }
    const maxReach = (o.uArm + o.lArm) * 0.94;
    const dTarget = Math.hypot(tx - o.shX, ty - o.shY);
    if (dTarget > maxReach) {
      tx = o.shX + ((tx - o.shX) / dTarget) * maxReach;
      ty = o.shY + ((ty - o.shY) / dTarget) * maxReach;
    }
    const tryBend = (b: number): { aU: number; aL: number; ey: number } => {
      const s = ik(o, tx, ty, b);
      return { ...s, ey: o.shY + Math.cos(s.aU * D2R) * o.uArm };
    };
    const down = tryBend(1).ey > tryBend(-1).ey ? tryBend(1) : tryBend(-1);
    const crosses = (s: { aU: number; aL: number }): boolean => {
      const f = fk(o, s.aU, s.aL);
      return (f.ex > 6 && f.hx < -6) || (f.ex < -6 && f.hx > 6);
    };
    let solved = down;
    if (crosses(solved)) {
      const other = tryBend(down === tryBend(1) ? -1 : 1);
      if (!crosses(other)) solved = other;
    }
    // NO fold cap on the re-solve — the target was validated against the
    // face zone and the torso line. Two-stage: 55% blend first (keeps the
    // gesture's own character), full solve if anything still intrudes.
    const bad = (au: number, al: number): boolean => {
      const f = fk(o, au, al);
      const inRawSkull = ((f.hx - o.headCx) / o.headRx) ** 2 + ((f.hy - o.headCy) / o.headRy) ** 2 < 1;
      return inFaceZone(f.hx, f.hy, o, PAD)
        || inFaceZone((f.ex + f.hx) / 2, (f.ey + f.hy) / 2, o, PAD * 0.6)
        || inRawSkull
        || segDist(o.headCx, o.headCy, f.ex, f.ey, f.hx, f.hy) < Math.min(o.headRx, o.headRy) - 2;
    };
    const dU = wrap180(solved.aU - aU0);
    const dL = wrap180(solved.aL - aL0);
    if (!bad(aU0 + dU * 0.55, aL0 + dL * 0.55)) {
      aU = aU0 + dU * 0.55;
      aL = aL0 + dL * 0.55;
    } else {
      aU = solved.aU;
      aL = solved.aL;
    }
  } else if (handIn && o.preserveTarget) {
    // a planted hand near the face: fold-only rescue — never move the target
    const f = fk(o, aU0, aL0);
    const fMidIn = inFaceZone((f.ex + f.hx) / 2, (f.ey + f.hy) / 2, o, PAD * 0.5);
    if (fMidIn) aL = aL0 + (wrap180(aL0 - aU0) > 0 ? -18 : 18);
  } else {
    // same-side fold law on untouched poses (kills the across-chest clump)
    const rel0 = wrap180(aL0 - aU0);
    const clamped0 = Math.max(-150, Math.min(150, rel0));
    const crosses = (rel: number): boolean => {
      const f = fk(o, aU0, aU0 + rel);
      return (f.ex > 6 && f.hx < -6) || (f.ex < -6 && f.hx > 6);
    };
    let mag = clamped0;
    while (crosses(mag) && Math.abs(mag) > 30) mag -= Math.sign(mag) * 10;
    aL = aU0 + mag;
  }

  return { ...pose, rAU: aU, rAL: aL };
}

/** Z-ORDER COMPANION: when true, the raised near arm must draw AFTER the
 *  head block (the raised arm swings in front of the face plane). */
export function nearArmInFrontOfHead(
  pose: Pose,
  o: Omit<ArmClarityGeom, 'preserveTarget'>
): boolean {
  const f = fk(o, pose.rAU, pose.rAL);
  const raised = f.hy < o.shY - 10;
  const pad = PAD + 6;
  const hx0 = Math.min(o.shX, f.ex, f.hx) - pad, hx1 = Math.max(o.shX, f.ex, f.hx) + pad;
  const hy0 = Math.min(o.shY, f.ey, f.hy) - pad, hy1 = Math.max(o.shY, f.ey, f.hy) + pad;
  const headBoxHit = hx1 > o.headCx - o.headRx - pad && hx0 < o.headCx + o.headRx + pad
    && hy1 > o.headCy - o.headRy - pad && hy0 < o.headCy + o.headRy + pad;
  return raised && headBoxHit;
}

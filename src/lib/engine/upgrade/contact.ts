/**
 * upgrade/contact.ts — CHARACTER-DATA CONTACT VERBS (U-03, P2 law made a
 * primitive). Every verb SOLVES the arm with solveIk2, enforces a clearance
 * band for text (the U-2.7/A16 law), and returns the solved hand position so
 * the scene can draw an impact cue exactly at the contact point. Scrub-safe:
 * pure functions of (skeleton, target, time).
 */
import { solveIk2, buildSkeleton, clampFeet, type Skeleton, type Vec, PROPORTIONS } from './rig';

export interface Rect { x: number; y: number; w: number; h: number }
export type Verb = 'point' | 'palm' | 'tap' | 'grab' | 'hold' | 'trace';

export interface ContactOpts {
  target: Rect | Vec;
  verb: Verb;
  hand?: 'near' | 'far';
  clearance?: number;          // px gap for text safety (default 48)
  anchor?: 'nearest' | 'top' | 'right' | 'left' | 'bottom' | 'center';
}

/** Nearest point ON the target's surface from a root. */
export function surfacePoint(root: Vec, target: Rect | Vec, anchor: ContactOpts['anchor'] = 'nearest'): Vec {
  if (!('w' in target)) return { x: target.x, y: target.y };
  const cx = Math.max(target.x, Math.min(root.x, target.x + target.w));
  const cy = Math.max(target.y, Math.min(root.y, target.y + target.h));
  if (anchor === 'center') return { x: target.x + target.w / 2, y: target.y + target.h / 2 };
  if (anchor === 'top') return { x: cx, y: target.y };
  if (anchor === 'bottom') return { x: cx, y: target.y + target.h };
  if (anchor === 'left') return { x: target.x, y: cy };
  if (anchor === 'right') return { x: target.x + target.w, y: cy };
  return { x: cx, y: cy };
}

/**
 * Solve one arm so the hand LANDS on the target surface (minus clearance).
 * Returns the updated skeleton + where the contact cue should draw.
 */
export function contact(
  s: Skeleton,
  o: ContactOpts,
  scale: number
): { skel: Skeleton; contactAt: Vec; arm: 'L' | 'R' } {
  const clearance = o.clearance ?? 48;
  const root = o.hand === 'far' ? s.shoulderL : s.shoulderR;
  const P = PROPORTIONS;
  const reach = (P.upperArm + P.lowerArm) * scale;
  let aim = surfacePoint(root, o.target, o.anchor);
  if ('w' in o.target) {
    const bx0 = o.target.x - clearance, bx1 = o.target.x + o.target.w + clearance;
    const by0 = o.target.y - clearance, by1 = o.target.y + o.target.h + clearance;
    if (aim.x > bx0 && aim.x < bx1 && aim.y > by0 && aim.y < by1) {
      const dx = Math.min(aim.x - bx0, bx1 - aim.x);
      const dy = Math.min(aim.y - by0, by1 - aim.y);
      if (dx < dy) aim = { x: aim.x - root.x >= 0 ? bx1 : bx0, y: aim.y };
      else aim = { x: aim.x, y: aim.y - root.y >= 0 ? by1 : by0 };
    }
  }
  const d = Math.hypot(aim.x - root.x, aim.y - root.y);
  if (d > reach) {
    aim = { x: root.x + (aim.x - root.x) / d * reach, y: root.y + (aim.y - root.y) / d * reach };
  }
  const bend: 1 | -1 = o.hand === 'far' ? -1 : 1;
  const lu = P.upperArm * scale, ll = P.lowerArm * scale;
  const ik = solveIk2(root, aim, lu, ll, bend);
  const skel: Skeleton = o.hand === 'far'
    ? { ...s, elbowL: ik.joint, handL: ik.end }
    : { ...s, elbowR: ik.joint, handR: ik.end };
  const at = { ...aim };
  if (o.verb === 'tap' || o.verb === 'grab' || o.verb === 'hold') {
    const dx = aim.x - root.x, dy = aim.y - root.y, dd = Math.hypot(dx, dy) || 1;
    at.x += dx / dd * 8; at.y += dy / dd * 8;
    if (o.hand === 'far') skel.handL = at; else skel.handR = at;
  }
  return { skel, contactAt: at, arm: o.hand === 'far' ? 'L' : 'R' };
}

/** Convenience: build + clamp + contact in one call for a standing figure. */
export function figureContact(
  ctx: CanvasRenderingContext2D | null,
  x: number, groundY: number, scale: number,
  pose: Parameters<typeof buildSkeleton>[3],
  o: ContactOpts
): { skel: Skeleton; contactAt: Vec } {
  const base = clampFeet(buildSkeleton(x, groundY, scale, pose), groundY);
  const r = contact(base, o, scale);
  return { skel: r.skel, contactAt: r.contactAt };
}

/**
 * trace() — the chart-follow verb: the hand rides a data line. Points are
 * sampled from the SAME series the chart draws, so the finger can never
 * drift off the data.
 */
export function tracePoint(points: Vec[], t01: number): Vec {
  const n = points.length;
  if (!n) return { x: 0, y: 0 };
  const f = Math.max(0, Math.min(1, t01)) * (n - 1);
  const i = Math.floor(f);
  const a = points[i], b = points[Math.min(n - 1, i + 1)];
  const u = f - i;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

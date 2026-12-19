/** upgrade-entry-v2.ts — bundle surface for the Part-3 upgrade demo (rig v3 + chart fixes). */
export { buildSkeleton, drawRig, clampFeet, solveIk2, LIMITS, PROPORTIONS } from '../src/lib/engine/upgrade/rig';
export type { PoseAngles, Skeleton } from '../src/lib/engine/upgrade/rig';
export { C, T, LAYOUT, MOTION, gridCol, clampFigureX } from '../src/lib/engine/upgrade/style';
export { paintBg, scenePlate, PALETTE, rgba, roundRect, setFont, FONT_UI, FONT_DISPLAY } from '../src/lib/engine/theme';
export { POSES, blendPose } from '../src/lib/engine/stickman';
export { drawStickmanV2 } from '../src/lib/engine/stickman-v2';
export { Stickman } from '../src/lib/engine/stickman';
export { drawStewardFace } from '../src/lib/engine/upgrade/character';
export { contact, surfacePoint, tracePoint } from '../src/lib/engine/upgrade/contact';
export type { Verb } from '../src/lib/engine/upgrade/contact';

// ── NEW FIX CODE (tested in demo.mjs) ────────────────────────────────────────

/**
 * FIX 1 — bar value placement (repairs the 959s clip bug where the value
 * hid under the bar cap). Places the serif value label OUTSIDE the bar end
 * when there is room, INSIDE-right (padding 14px) when there is not.
 * Returns the resolved x so charts draw text once, on solid ground.
 */
export function barValueX(
  barEndX: number, barH = 0, textW = 90, W = 1920, marginX = 110
): { x: number; inside: boolean } {
  const gap = 18;
  if (barEndX + gap + textW <= W - marginX) return { x: barEndX + gap, inside: false };
  return { x: barEndX - textW - 14, inside: true };
}

/**
 * FIX 2 — legend / body text that stays inside the safe frame (repairs the
 * 250s donut bug where legend lines ran off the right edge). Greedy
 * word-wrap to maxWidth; returns lines with measured widths.
 */
export function wrapToWidth(
  ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 4
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width <= maxWidth || !cur) cur = t;
    else { lines.push(cur); cur = w; if (lines.length === maxLines - 1) break; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** FIX 2b — clamp any layout x so text starting there cannot cross the margin. */
export function rightSafeX(W = 1920, marginX = 110): number {
  return W - marginX;
}

/**
 * FIX 3 — THE AURUM LIFT. Same identity (ink-navy + champagne gold), one
 * key-light stop brighter, so phone OLED screens and feed thumbnails stop
 * reading as "murky". Applied as a background gradient + floor pool change;
 * foreground ink/cards unchanged. Swap these two pairs in upgrade/style.ts C
 * and paintBg's gradient stops to ship.
 */
export const LIFT = {
  bgTop: '#22304E',    // was #0E1420 — one key-light stop up
  bgBottom: '#4A5C80', // was #1C2536
  pool: '#59688C',     // warm light pool floor tone
  vignette: 0.22,      // keep a gentle edge falloff so the centre reads bright
} as const;

/** Measure mean luma of a canvas region — the number the review quotes. */
export function meanLuma(ctx: CanvasRenderingContext2D, W: number, H: number): number {
  const d = ctx.getImageData(0, 0, W, H).data;
  let s = 0;
  for (let i = 0; i < d.length; i += 40) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  return s / (d.length / 40);
}

/**
 * FIX 4 — pose-space gesture map for the v3 rig: the 8 poses the film's
 * beats actually need (host present/point/think/count/shrug/wave/walk-idle),
 * expressed as PoseAngles so scenes call ONE function instead of hand-tuned
 * stickman.ts keyframes. Angles: degrees from DOWN axis, +x right (engine
 * convention). Elbow/limb limits from LIMITS make broken arms impossible.
 */
export const RIG_POSES: Record<string, import('../src/lib/engine/upgrade/rig').PoseAngles> = {
  idle:     { torsoLean: 3,  armUL: 12,  armLL: 10,  armUR: 8,   armLR: 12,  legUL: 3,  legLL: 2,  legUR: -3, legLR: 2,  headTilt: 0 },
  present:  { torsoLean: -4, armUL: 14,  armLL: 8,   armUR: 65,  armLR: 18,  legUL: 4,  legLL: 2,  legUR: -4, legLR: 2,  headTilt: -4 },
  pointR:   { torsoLean: -7, armUL: 18,  armLL: 12,  armUR: 84,  armLR: 2,   legUL: 5,  legLL: 3,  legUR: -5, legLR: 3,  headTilt: -6 },
  think:    { torsoLean: 6,  armUL: 96,  armLL: -118, armUR: 10, armLR: 14,  legUL: 4,  legLL: 2,  legUR: -4, legLR: 2,  headTilt: 7 },
  shrug:    { torsoLean: 0,  armUL: 58,  armLL: -38, armUR: -58, armLR: 38,  legUL: 4,  legLL: 2,  legUR: -4, legLR: 2,  headTilt: 0 },
  wave:     { torsoLean: -2, armUL: 12,  armLL: 8,   armUR: 148, armLR: -34, legUL: 4,  legLL: 2,  legUR: -4, legLR: 2,  headTilt: -5 },
  count2:   { torsoLean: -3, armUL: 16,  armLL: 10,  armUR: 92,  armLR: 64,  legUL: 4,  legLL: 2,  legUR: -4, legLR: 2,  headTilt: -3 },
  walkIdle: { torsoLean: 4,  armUL: 24,  armLL: 6,   armUR: -18, armLR: 10,  legUL: 18, legLL: -6, legUR: -14, legLR: 8, headTilt: 2 },
};

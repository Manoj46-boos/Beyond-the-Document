/**
 * qc.ts — U-10 (visual review): the three final-gates the film shipped
 * without. Every violation here is recorded DURING the actual frame draw
 * (the same draw the render outputs), so a gate pass is a rendered-artifact
 * measurement, not a code claim.
 *
 *   poseLaw        — the head-in-torso / unreachable-point class that
 *                    shipped on the cl-ask staging (review F-6.1)
 *   dupValueLaw    — the same hero number drawn twice on one frame (the
 *                    35%-held-card + 37%-wall frame the review caught at
 *                    pe-methods)
 */

export interface PoseLawViolation {
  kind: 'neck-break-under-verb' | 'unreachable-point';
  sceneKey: string;
  tMs: number;
  detail: string;
}

export interface DupValueViolation {
  value: string;
  sceneKey: string;
  tMs: number;
  sites: string[];
}

let poseViolations: PoseLawViolation[] = [];
let dupViolations: DupValueViolation[] = [];
/** values drawn THIS frame by statCards-family scenes (reset per draw) */
let frameValues: { value: string; site: string }[] = [];
let frameCtx: { sceneKey: string; tMs: number } = { sceneKey: '', tMs: 0 };

export function qcFrameBegin(sceneKey: string, tMs: number): void {
  frameCtx = { sceneKey, tMs };
  frameValues = [];
}

export function qcPoseViolation(kind: PoseLawViolation['kind'], detail: string): void {
  poseViolations.push({ kind, sceneKey: frameCtx.sceneKey, tMs: frameCtx.tMs, detail });
}

export function qcDrawValue(value: string, site: string): void {
  frameValues.push({ value: String(value), site });
}

/** end-of-frame scan: any hero value drawn at 2+ sites on the same frame */
export function qcFrameEnd(): void {
  const seen = new Map<string, string[]>();
  for (const v of frameValues) {
    const arr = seen.get(v.value) ?? [];
    arr.push(v.site);
    seen.set(v.value, arr);
  }
  for (const [value, sites] of seen) {
    if (sites.length > 1 && value.length > 0) {
      dupViolations.push({ value, sceneKey: frameCtx.sceneKey, tMs: frameCtx.tMs, sites });
    }
  }
}

export function drainPoseLawViolations(): PoseLawViolation[] {
  const out = poseViolations;
  poseViolations = [];
  return out;
}

export function drainDupValueViolations(): DupValueViolation[] {
  const out = dupViolations;
  dupViolations = [];
  return out;
}

export function resetQcViolations(): void {
  poseViolations = [];
  dupViolations = [];
  frameValues = [];
}

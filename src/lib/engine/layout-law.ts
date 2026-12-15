/**
 * layout-law.ts — U1 (visual audit Part 3): THE STAGE LAW.
 *
 * One declarative layout system replaces per-scene hand-tuned marks:
 *
 *   charLane  — the presenter's lane (0.055W … 0.295W). Every figure mark
 *               derives from here; a figure may never stage inside the
 *               data zone (the audit's A1/A2 class: body-on-chart,
 *               body-inside-the-scale).
 *   dataZone  — every chart, card, plate, chip and annotation lives here
 *               (0.335W … 0.945W). Anything drawn outside is a violation.
 *
 * assertLayout() records violations (it does not throw — the film must
 * always render; the QA gates FAIL the build on them). The harness reads
 * the violations through drainLawViolations() (tools/render-check.mjs,
 * tools/feed-gate.mjs), so a regression ships as a red build, not as a
 * defective frame.
 *
 * Held props (a card gripped by the hand) obey the BODY-clearance form:
 * the prop's rect may start left of the data zone, but its left edge must
 * clear the figure's body envelope (opts.minX).
 */

export const ZONES = {
  charLane: { x0: 0.055, x1: 0.295 },
  dataZone: { x0: 0.335, x1: 0.945 },
};

// U7 (frame audit — ROTATE THE COMPOSITION GRAMMAR): the staging law gains
// three legal variants, rotated by group index/hash at the call sites.
//   mirrored — the presenter's lane flips to the right third, content left
//   centered — the figure stages below a top-anchored content band
//   shoulder — a large cropped figure rides the frame edge beside the data
// Benchmark: report U7 ('add three legal variants to the layout law and
// rotate by group index').
export type StageVariant = 'standard' | 'mirrored' | 'centered' | 'shoulder';

export const VARIANT_ZONES: Record<StageVariant, { charLane: { x0: number; x1: number }; dataZone: { x0: number; x1: number } }> = {
  standard: ZONES,
  mirrored: { charLane: { x0: 0.705, x1: 0.945 }, dataZone: { x0: 0.055, x1: 0.62 } },
  centered: ZONES,
  shoulder: { charLane: { x0: 0.80, x1: 1.0 }, dataZone: { x0: 0.055, x1: 0.72 } },
};

export interface LayoutRect { x: number; y: number; w: number; h: number; }

export interface LawViolation {
  tag: string;
  kind: 'out-of-data-zone' | 'body-clearance' | 'in-char-lane';
  detail: string;
}

let violations: LawViolation[] = [];

export function resetLawViolations(): void {
  violations = [];
}

export function drainLawViolations(): LawViolation[] {
  const out = violations;
  violations = [];
  return out;
}

export function lawViolationCount(): number {
  return violations.length;
}

/**
 * Assert a content rect obeys the stage law. Records (never throws) so a
 * bad layout still renders and the gate reports it.
 * opts.minX replaces the zone's left bound (held props: body clearance).
 */
export function assertLayout(
  rect: LayoutRect,
  tag: string,
  W: number,
  opts: { minX?: number } = {}
): void {
  const left = opts.minX ?? ZONES.dataZone.x0 * W - 2;
  const right = ZONES.dataZone.x1 * W + 2;
  if (rect.x < left || rect.x + rect.w > right) {
    violations.push({
      tag,
      kind: opts.minX !== undefined ? 'body-clearance' : 'out-of-data-zone',
      detail: `${tag}: ${Math.round(rect.x)}..${Math.round(rect.x + rect.w)} (allowed ${Math.round(left)}..${Math.round(right)})`,
    });
  }
}

/** The presenter's default mark: the lane centre, minus half a body. */
export function laneMark(W: number, halfBody = 0): number {
  return Math.max(ZONES.charLane.x0 * W + halfBody, (ZONES.charLane.x0 * W + ZONES.charLane.x1 * W) / 2 - halfBody);
}

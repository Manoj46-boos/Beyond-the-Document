/**
 * upgrade/pacing.ts — RETENTION-DRIVEN PACING as a checkable contract (U-02).
 * validatePacing() fails when a group holds > maxStillMs without a visible
 * content event or a 10s window owns < per10sMin events. buildGroupsFrom-
 * Timeline() adapts the engine timeline; EventPlan is the write side.
 */

export interface Span { startMs: number; endMs: number; sceneKey: string; groupMs?: number }
export interface Event { tMs: number; kind: string }

export interface PacingOptions {
  maxStillMs?: number;
  minGapMs?: number;
  per10sMin?: number;
  chapterCardMs?: number;
}

export interface Violation {
  kind: 'still-span' | 'sparse-window' | 'burst';
  startMs: number; endMs: number; sceneKey: string;
  detail: string;
}

export interface PacingReport {
  ok: boolean;
  stillMsTotal: number;
  events: number;
  violations: Violation[];
}

export function validatePacing(groups: Span[], events: Event[], opts: PacingOptions = {}): PacingReport {
  const maxStill = opts.maxStillMs ?? 2400;
  const minGap = opts.minGapMs ?? 1800;
  const per10 = opts.per10sMin ?? 2;
  const cardMs = opts.chapterCardMs ?? 1800;
  const violations: Violation[] = [];
  const ev = [...events].sort((a, b) => a.tMs - b.tMs);

  let stillTotal = 0;
  for (const g of groups) {
    const es = ev.filter((e) => e.tMs >= g.startMs && e.tMs <= g.endMs);
    const distinct: Event[] = [];
    for (const e of es) {
      if (!distinct.length || e.tMs - distinct[distinct.length - 1].tMs > minGap) distinct.push(e);
    }
    const isCard = (g.endMs - g.startMs) <= cardMs + 200;
    if (isCard && distinct.length >= 1) continue;

    let last = g.startMs;
    for (const e of distinct) {
      const gap = e.tMs - last;
      if (gap > maxStill) {
        violations.push({
          kind: 'still-span', startMs: last, endMs: e.tMs, sceneKey: g.sceneKey,
          detail: `${(gap / 1000).toFixed(1)}s without a visible event inside "${g.sceneKey}"`,
        });
        stillTotal += gap - maxStill;
      }
      last = e.tMs;
    }
    const tail = g.endMs - last;
    if (tail > maxStill) {
      violations.push({
        kind: 'still-span', startMs: last, endMs: g.endMs, sceneKey: g.sceneKey,
        detail: `tail ${(tail / 1000).toFixed(1)}s without an event in "${g.sceneKey}"`,
      });
      stillTotal += tail - maxStill;
    }
    for (let t = g.startMs; t < g.endMs - 10000; t += 5000) {
      const inWin = distinct.filter((e) => e.tMs >= t && e.tMs < t + 10000).length;
      if (inWin < per10) {
        violations.push({
          kind: 'sparse-window', startMs: t, endMs: t + 10000, sceneKey: g.sceneKey,
          detail: `${inWin} event(s) in a 10s window of "${g.sceneKey}" (min ${per10})`,
        });
      }
    }
  }
  return { ok: violations.length === 0, stillMsTotal: stillTotal, events: ev.length, violations };
}

/** Adapter: engine Timeline beats (sceneKey runs, 9s cap re-splits) -> Span[]. */
export function buildGroupsFromTimeline(
  tl: { beats: Array<{ startMs: number; endMs: number; beat: { scene: { sceneKey?: string; type?: string } }; sentences: Array<{ startMs: number }> }> },
  capMs = 9000
): Span[] {
  const groups: Span[] = [];
  let i = 0;
  while (i < tl.beats.length) {
    const key = tl.beats[i].beat.scene.sceneKey ?? tl.beats[i].beat.scene.type ?? 'idle';
    let end = i;
    while (end + 1 < tl.beats.length &&
           (tl.beats[end + 1].beat.scene.sceneKey ?? tl.beats[end + 1].beat.scene.type) === key) end++;
    const seams: number[] = [];
    for (let b = i; b <= end; b++) {
      seams.push(tl.beats[b].startMs);
      if (tl.beats[b].endMs - tl.beats[b].startMs > capMs) {
        for (const s of tl.beats[b].sentences.slice(1)) seams.push(s.startMs);
      }
    }
    let from = seams[0];
    const runEnd = tl.beats[end].endMs;
    while (from < runEnd) {
      let to = from;
      for (const c of seams) if (c > from && c - from <= capMs) to = c;
      if (runEnd - from <= capMs) to = runEnd;
      if (to <= from) to = seams.find((c) => c > from) ?? runEnd;
      groups.push({ startMs: from, endMs: to, sceneKey: key });
      from = to;
    }
    i = end + 1;
  }
  return groups;
}

/** The write side: scenes register content events through this scheduler. */
export class EventPlan {
  private events: Event[] = [];
  at(tMs: number, kind: string): void { this.events.push({ tMs, kind }); }
  suggestCatchUp(groupStartMs: number, groupEndMs: number, maxStillMs = 2400): number | null {
    const es = this.events.filter((e) => e.tMs >= groupStartMs && e.tMs <= groupEndMs);
    if (es.length) return null;
    return Math.min(groupStartMs + maxStillMs - 200, groupEndMs);
  }
  list(): Event[] { return [...this.events].sort((a, b) => a.tMs - b.tMs); }
}

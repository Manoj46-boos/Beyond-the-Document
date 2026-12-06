/**
 * Scene props validator — a misspelled prop silently no-ops, so every scene
 * type declares the keys it actually reads and the validator fails loudly at
 * prepare-time. Runs once at prepare-time in dev; zero cost in the encode.
 */

import { SCRIPT } from './script-data';

export const SCENE_PROPS: Record<string, string[]> = {
  host: ['stage', 'gesture', 'expression', 'entrance', 'headline', 'sub', 'kicker', 'walkMs'],
  twinNumbers: ['phase', 'cornerNote'],
  statCards: ['cards', 'source', 'gesture'],
  barsCompare: ['title', 'bars', 'yMax', 'source'],
  splitNumbers: ['mode', 'cornerNote', 'stats'],
  pieChart: ['title', 'slices', 'donut', 'centerBig', 'source'],
  dotGrid: ['total', 'highlight', 'caption', 'source'],
  stackDiagram: ['tier', 'source'],
  balanceScale: ['side', 'headline', 'sub'],
  stateMap: ['states', 'caption', 'source'],
  trioColumns: ['col', 'what', 'price', 'summary', 'chip'],
  bigText: ['lines', 'gesture', 'entrance'],
  stampCard: ['stamp', 'sub', 'dataChip', 'tone', 'gesture'],
  quoteCard: ['kicker', 'lines', 'icon', 'soft', 'source', 'gesture', 'entrance'],
  scorecard: ['focus', 'seat', 'gesture'],
  takeaways: ['focus', 'title', 'points'],
  commentPrompt: ['question', 'sub'],
  endScreen: [],
};

export interface PropsIssue {
  beat: string;
  sceneType: string;
  key: string;
  hint?: string;
}

export function validateSceneProps(): PropsIssue[] {
  const issues: PropsIssue[] = [];
  SCRIPT.forEach((chapter, ci) => {
    chapter.beats.forEach((beat, bi) => {
      const s = beat.scene as Record<string, unknown>;
      const allowed = SCENE_PROPS[String(s.type)] ?? null;
      if (!allowed) {
        issues.push({ beat: `${ci}-${bi}`, sceneType: String(s.type), key: '(unknown scene type)' });
        return;
      }
      for (const k of Object.keys(s)) {
        if (k === 'type' || k === 'sceneKey') continue;
        if (!allowed.includes(k)) {
          issues.push({ beat: `${ci}-${bi}`, sceneType: String(s.type), key: k });
        }
      }
    });
  });
  return issues;
}

export function logScenePropsIssues(): number {
  const issues = validateSceneProps();
  if (issues.length) {
    console.warn('[scene-props] unknown keys (beat scene.key):');
    for (const it of issues) {
      console.warn(`  ch${it.beat} ${it.sceneType}: "${it.key}"`);
    }
  }
  return issues.length;
}

// ── the prop draw registry (the renderer reports what actually fires) ────────
const PROP_DRAWS = new Set<string>();
export function notePropDraw(prop: string): void {
  PROP_DRAWS.add(prop);
}
export function resetPropDraws(): void {
  PROP_DRAWS.clear();
}
const PROP_USAGE: Array<{ prop: string }> = [];
export function resetPropLedger(): void {
  PROP_USAGE.length = 0;
}

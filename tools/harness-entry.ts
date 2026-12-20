/**
 * harness-entry.ts — the node render harness's single entry: everything the
 * harness needs from the engine, re-exported for esbuild bundling.
 */
export { drawFrame, drawIdleFrame } from '../src/lib/engine/director';
export { buildTimeline, beatAt, chapterAt, youtubeChapters, gapAfter } from '../src/lib/engine/timeline';
export { renderMix } from '../src/lib/engine/audio';
export { SCRIPT } from '../src/lib/engine/script-data';
export { drawShortFrame, pickShortMoments } from '../src/lib/engine/shorts'; // U-12: the shorts pipeline rides the same bundle
export { noveltyBeats, retentionEvents, pacingGateLog } from '../src/lib/engine/upgrades'; // U-01/U-06 + U-7: the layout + pacing gates read the schedulers
export { collisionGuard, collectViolations, registerText, resolveFigureClash, figureTextOverlaps, textTextOverlaps, noteFigureRect } from '../src/lib/engine/collision'; // U-01: the gate reads full violation rects (U2: the seed self-test plants a rect)
export { drainLawViolations, resetLawViolations, lawViolationCount } from '../src/lib/engine/layout-law'; // U1: the stage-law gate reads layout violations
export { splitSentences } from '../src/lib/engine/easing';
export { drawStickmanV2, handGlyph } from '../src/lib/engine/stickman-v2';
export { POSES } from '../src/lib/engine/stickman';
export { labelDebug, resetLabelDebug } from '../src/lib/engine/scenes-host';
export type { AudioManifest } from '../src/lib/engine/timeline';
export { drainEventLog, resetEventLog } from '../src/lib/engine/effects';
export { floorViolationCount, resetFloorViolations, drainTruncations, resetTruncations } from '../src/lib/engine/theme'; // REVIEW U2/QC-1: the build-breaking gate reads the floor-violation counter
export { drainPoseLawViolations, drainDupValueViolations, resetQcViolations } from '../src/lib/engine/qc'; // U-10: the final QC gates read the render-time law violations
export { areaRegistry, resetOccupancy } from '../src/lib/engine/composition'; // MARKET-REVIEW QC-F1: the head-clearance gate reads the figure bboxes

/**
 * harness-entry.ts — the node render harness's single entry: everything the
 * harness needs from the engine, re-exported for esbuild bundling.
 */
export { drawFrame, drawIdleFrame } from '../src/lib/engine/director';
export { buildTimeline, beatAt, chapterAt, youtubeChapters, gapAfter } from '../src/lib/engine/timeline';
export { renderMix } from '../src/lib/engine/audio';
export { SCRIPT } from '../src/lib/engine/script-data';
export { splitSentences } from '../src/lib/engine/easing';
export { drawStickmanV2, handGlyph } from '../src/lib/engine/stickman-v2';
export { collisionGuard } from '../src/lib/engine/collision';
export { drawThumbnail } from '../src/lib/engine/thumbnail';
export { POSES } from '../src/lib/engine/stickman';
export type { AudioManifest } from '../src/lib/engine/timeline';
export { drainEventLog, resetEventLog } from '../src/lib/engine/effects';

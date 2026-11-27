/**
 * harness-entry.ts — the node render harness's single entry: everything the
 * harness needs from the engine, re-exported for esbuild bundling.
 */
export { drawFrame, drawIdleFrame } from '../src/lib/engine/director';
export { buildTimeline, beatAt, chapterAt, youtubeChapters, gapAfter } from '../src/lib/engine/timeline';
export { renderMix } from '../src/lib/engine/audio';
export { SCRIPT } from '../src/lib/engine/script-data';
export { splitSentences } from '../src/lib/engine/easing';
export type { AudioManifest } from '../src/lib/engine/timeline';

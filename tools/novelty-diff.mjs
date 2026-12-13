#!/usr/bin/env node
/**
 * novelty-diff.mjs — U10 (market review): the dead-frame gate.
 *
 * For every scene GROUP in the timeline, renders t and t+3500ms, pixel-diffs
 * the pair at 480x270 grayscale, and fails the build when a hold changes
 * less than 1.5% of its pixels — the automated upgrade of the old 5s
 * sweep-report (mean/rms luminance only). Runs CPU-only inside the existing
 * node harness, so it slots into tools/render-full.sh (step 2.6, after the
 * layout gate, before the chunk render) and Kaggle's 12h budget
 * (~200 groups x 2 frames ≈ 3 min single-worker).
 *
 * Usage: node tools/novelty-diff.mjs [--threshold 1.5] [--out .harness/novelty]
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

// the same polyfills the render harness runs (the engine draws grain tiles
// through OffscreenCanvas and builds the mix through AudioContext)
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
});
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length, rate = 48000) {
    const chans = Array.from({ length: channels }, () => new Float32Array(length));
    return { sampleRate: rate, length, numberOfChannels: channels, getChannelData: (i) => chans[i] };
  }
};
for (const [file, fam] of [
  ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-700.ttf', 'Playfair Display'],
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

const args = process.argv.slice(2);
const argOf = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : dflt;
};
const THRESHOLD = argOf('--threshold', 1.5); // % of pixels that must change
// F-NV1: with --out omitted, argv[indexOf('--out') + 1] resolved to
// argv[0] — the node binary path ('/usr/bin/node') — and the probe frames
// were dumped into ROOT/usr/bin/node inside the repo. Guard the index.
const outIdx = args.indexOf('--out');
const OUT = path.join(ROOT, outIdx >= 0 && args[outIdx + 1] ? args[outIdx + 1] : '.harness/novelty');
const STEP = 3500; // ms — the hold window the retention baseline uses

// 1. dump the group starts (same manifest logic the harness uses)
const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
fs.mkdirSync(path.dirname(BUNDLE), { recursive: true });
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const engine = require(BUNDLE);
function splitSentences(text) {
  const out = []; let cur = '';
  for (const p of text.split(/(?<=[.!?])\s+/)) {
    cur = cur ? `${cur} ${p}` : p;
    if (/[.!?]$/.test(cur.trim())) { out.push(cur.trim()); cur = ''; }
    else if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
const lines = {};
engine.SCRIPT.forEach((ch, ci) => ch.beats.forEach((beat, bi) => {
  splitSentences(beat.vo).filter(Boolean).forEach((txt, si) => {
    const words = txt.split(/\s+/).filter(Boolean);
    const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
    lines[`${ci}-${bi}-${si}`] = {
      key: `${ci}-${bi}-${si}`, durationMs: dur,
      words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })),
    };
  });
}));
const tl = engine.buildTimeline({ lines }, 30);
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will', watermark: true, progressBar: true };

// group starts: consecutive beats sharing a sceneKey, capped at 9s (U4 cap)
const groups = [];
let cur = null;
tl.beats.forEach((b) => {
  const key = b.beat.scene.sceneKey;
  if (!cur || cur.key !== key || b.startMs >= cur.start + 9000) {
    cur = { key, start: b.startMs, end: b.endMs };
    groups.push(cur);
  } else {
    cur.end = Math.max(cur.end, b.endMs);
  }
});

// 2. render + diff each group's hold window
fs.mkdirSync(OUT, { recursive: true });
const GW = 480, GH = 270;
const canvasA = createCanvas(GW, GH);
const canvasB = createCanvas(GW, GH);
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');
const offenders = [];
let checked = 0;
for (const g of groups) {
  const probe = g.start + Math.min(2600, Math.max(1200, (g.end - g.start) * 0.35));
  const probe2 = probe + STEP;
  if (probe2 > tl.durationMs - 500) continue;
  engine.drawFrame(ctxA, tl, Math.round(probe), opts);
  engine.drawFrame(ctxB, tl, Math.round(probe2), opts);
  const da = ctxA.getImageData(0, 0, GW, GH).data;
  const db = ctxB.getImageData(0, 0, GW, GH).data;
  let changed = 0;
  const n = GW * GH;
  for (let i = 0; i < n; i++) {
    const r = Math.abs(da[i * 4] - db[i * 4]);
    const gg = Math.abs(da[i * 4 + 1] - db[i * 4 + 1]);
    const b = Math.abs(da[i * 4 + 2] - db[i * 4 + 2]);
    if (r + gg + b > 24) changed++; // per-pixel change threshold (dither-proof)
  }
  const pct = (changed / n) * 100;
  checked++;
  const id = `${Math.round(probe)}ms-${g.key}`;
  fs.writeFileSync(path.join(OUT, `${id}.png`), canvasA.toBuffer('image/png'));
  if (pct < THRESHOLD) offenders.push({ t: probe, key: g.key, pct: Math.round(pct * 100) / 100 });
}
fs.writeFileSync(path.join(OUT, 'novelty-report.json'), JSON.stringify({ threshold: THRESHOLD, checked, offenders }, null, 2));
console.log(`novelty-diff: ${checked} group holds checked, ${offenders.length} dead (< ${THRESHOLD}% change)`);
for (const o of offenders) console.log(`  DEAD HOLD t=${o.t}ms key=${o.key} changed=${o.pct}%`);
process.exitCode = offenders.length ? 1 : 0;

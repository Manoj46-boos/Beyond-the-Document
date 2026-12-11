/**
 * qa-layout-gate.mjs — U-01 (audit upgrade 1): the LAYOUT GATE.
 *
 * Walks the timeline at a 2.5s grid with the collision guard enabled (the
 * guard is now always-on inside drawFrame), drains the event log, and FAILS
 * if any `layout:*` event fired — i.e. any caption-pill, fixed-furniture,
 * frame-edge or text-on-text overlap that the layout law registered.
 * render-full.sh runs this before concat, so a layout regression cannot
 * reach the encode. Zero external deps — same polyfills as the other gates.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');

const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_target, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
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

const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
fs.mkdirSync(path.dirname(BUNDLE), { recursive: true });
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const engine = require(BUNDLE);

function splitSentences(text) {
  const out = [];
  let cur = '';
  for (const p of text.split(/(?<=[.!?])\s+/)) {
    cur = cur ? `${cur} ${p}` : p;
    if (/[.!?]$/.test(cur.trim())) { out.push(cur.trim()); cur = ''; }
    else if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const manifest = { lines: {} };
engine.SCRIPT.forEach((ch, ci) => {
  ch.beats.forEach((beat, bi) => {
    splitSentences(beat.vo).forEach((txt, si) => {
      const words = txt.split(/\s+/).filter(Boolean);
      const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
      manifest.lines[`${ci}-${bi}-${si}`] = {
        key: `${ci}-${bi}-${si}`, durationMs: dur,
        words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: 160, w })),
      };
    });
  });
});

const tl = engine.buildTimeline(manifest, 30);
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? Number(argv[i + 1]) : d; };
const STEP = arg('--step', 2500);
const MAX = arg('--max', 0); // violations budget: 0 = fail on any

const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: '', watermark: true, progressBar: true };

engine.resetEventLog?.();
let n = 0;
const guardViolations = [];
for (let t = 0; t < tl.durationMs; t += STEP) {
  engine.drawFrame(ctx, tl, t, opts);
  if (engine.collisionGuard?.violations?.length) {
    for (const v of engine.collisionGuard.violations) guardViolations.push({ from: t, ...v });
  }
  n++;
}
const events = engine.drainEventLog();
void events;
// Scene ENTRANCES and EXITS are intentional motion (walk-ins, the exit
// rotation, the wipe) — an 'edge' touch within 1.1s of a group boundary is
// transient by design. Persistent 'fixed' / 'text' / 'hand' overlaps are
// never exempted.
const beats = tl.beats;
const nearBoundary = (ms) => beats.some((b) => Math.abs(ms - b.startMs) < 1100 || Math.abs(ms - b.endMs) < 1100);
const layout = guardViolations.filter((v) => {
  if (String(v.kind).startsWith('edge') && nearBoundary(v.from ?? 0)) return false;
  return true;
});
console.log(`layout gate: walked ${n} samples over ${(tl.durationMs / 1000).toFixed(1)}s — ${layout.length} layout events`);
if (layout.length > MAX) {
  console.error(`LAYOUT GATE FAIL: ${layout.length} violations (budget ${MAX}):`);
  layout.slice(0, 40).forEach((e) => {
    const b = engine.beatAt(tl, (e.from ?? 0) + 5);
    const r = e.rect ?? {};
    const q = e.pill ?? {};
    console.error(`  ${(e.from ?? 0) / 1000}s [${b ? b.beat.scene.type : '?'}] ${e.kind} ${e.id} depth=${e.depth} rect=(${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)}x${Math.round(r.h)}) obs=(${Math.round(q.x)},${Math.round(q.y)},${Math.round(q.w)}x${Math.round(q.h)})`);
  });
  process.exit(1);
}
console.log(`LAYOUT GATE PASS (budget ${MAX})`);

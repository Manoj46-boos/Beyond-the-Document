/**
 * qa-sweep.mjs — U15 EVENT-GRID GATE (Frame Audit report §3.6).
 *
 * Walks the ENTIRE timeline at a 1.25s grid (the engine's event log covers
 * each event's full active window, so a 1.25s sample grid reconstructs
 * coverage without rendering every frame), drains the engine's event log,
 * and FAILS if any 2.5s window has no registered visible event:
 * figure presence, data land, spark burst, shake, chapter card, camera
 * reaction. This is the retention pacing law from the audit report,
 * enforced at build time.
 *
 * Usage: node tools/qa-sweep.mjs --gate [--gap 2500] [--step 1250]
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
const GAP = arg('--gap', 2500);
const STEP = arg('--step', 1250);

const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: '', watermark: true, progressBar: true };

engine.resetEventLog?.();
let n = 0;
for (let t = 0; t < tl.durationMs; t += STEP) {
  engine.drawFrame(ctx, tl, t, opts);
  n++;
}
const events = engine.drainEventLog();
console.log("sample events:", JSON.stringify(events.filter(e => e.from < 42000).slice(0, 12)));
console.log(`gate: walked ${n} samples over ${(tl.durationMs / 1000).toFixed(1)}s — ${events.length} event windows registered`);

const covered = new Array(Math.ceil(tl.durationMs / GAP)).fill(false);
for (const e of events) {
  const a = Math.max(0, Math.floor(e.from / GAP));
  const b = Math.min(covered.length - 1, Math.ceil(e.to / GAP));
  for (let i = a; i <= b; i++) covered[i] = true;
}
const dead = [];
covered.forEach((ok, i) => { if (!ok) dead.push(i * GAP); });
if (dead.length) {
  console.error(`GATE FAIL: ${dead.length} dark ${GAP / 1000}s windows:`);
  dead.slice(0, 20).forEach((t) => console.error(`  ${(t / 1000).toFixed(1)}s — no registered event`));
  process.exit(1);
}
console.log(`GATE PASS: every ${(GAP / 1000).toFixed(1)}s window carries a visible event (max gap law OK)`);

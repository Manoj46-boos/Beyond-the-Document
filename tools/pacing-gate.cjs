/**
 * pacing-gate.mjs — U-02: the retention pacing contract as a build gate.
 * Walks the full timeline with the bundled engine, drains the engine's own
 * event log per frame, then validates the event stream against the pacing
 * law (upgrade/pacing.ts): no 2.4s still-span inside a group, no 10s window
 * with fewer than 2 distinct events. FAILS the render on violations.
 * Usage: node tools/pacing-gate.mjs [--max-still 2400] [--per10 2] [--warn-only]
 */
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const ROOT = path.resolve(__filename, '..', '..');
const require2 = createRequire(__filename);
const napi = require2(path.join(ROOT, 'node_modules', '@napi-rs', 'canvas'));
const { createCanvas, GlobalFonts } = napi;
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
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}
process.env.BTD_SKIP_BUNDLE = '1';
const engine = require(path.join(ROOT, '.harness', 'engine.cjs'));
let pacingMod = path.join(ROOT, '.harness', 'pacing.cjs');
if (!fs.existsSync(pacingMod)) {
  // self-build the pacing bundle (esbuild ships in the repo's devDeps)
  const { execSync } = require('node:child_process');
  execSync(`npx esbuild tools/pacing-entry.ts --bundle --platform=node --format=cjs --outfile=${pacingMod} --log-level=error`, { cwd: ROOT, stdio: 'inherit' });
}
const { validatePacing, buildGroupsFromTimeline } = require(pacingMod);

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
function manifest() {
  const lines = {};
  engine.SCRIPT.forEach((ch, ci) => {
    ch.beats.forEach((beat, bi) => {
      splitSentences(beat.vo).filter(Boolean).forEach((txt, si) => {
        const words = txt.split(/\s+/).filter(Boolean);
        const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
        lines[`${ci}-${bi}-${si}`] = {
          key: `${ci}-${bi}-${si}`, durationMs: dur,
          words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })),
        };
      });
    });
  });
  return { lines };
}

const fps = 30;
const tl = engine.buildTimeline(manifest(), fps);
const opts = {
  captions: 'karaoke', channelName: 'Beyond the Document',
  nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will',
  watermark: true, progressBar: true,
};
const canvas = createCanvas(640, 360); // gate renders at gate resolution — events, not pixels
const ctx = canvas.getContext('2d');

const events = [];
const total = Math.floor(tl.durationMs / 1000 * fps);
let drained = 0;
for (let f = 0; f < total; f += 5) {          // sample at 6 Hz — event windows are >=100ms
  const t = (f / fps) * 1000;
  ctx.clearRect(0, 0, 640, 360);
  try { engine.drawFrame(ctx, tl, t, opts); } catch { /* chrome throws on card frames */ }
  for (const ev of engine.drainEventLog()) {
    events.push({ tMs: ev.from, kind: ev.kind });
    drained++;
  }
}
const groups = buildGroupsFromTimeline(tl);
const warnOnly = process.argv.includes('--warn-only');
const report = validatePacing(groups, events, {
  maxStillMs: Number(process.argv[process.argv.indexOf('--max-still') + 1] ?? 2400) || 2400,
  per10sMin: Number(process.argv[process.argv.indexOf('--per10') + 1] ?? 2) || 2,
});
console.log(`pacing gate: ${events.length} events over ${tl.chapters.length} chapters, ${groups.length} groups`);
const still = report.violations.filter((v) => v.kind === 'still-span');
const sparse = report.violations.filter((v) => v.kind === 'sparse-window');
console.log(`  still-span violations: ${still.length}   sparse-window violations: ${sparse.length}`);
for (const v of report.violations.slice(0, 40)) console.log(`  ${v.kind} @${(v.startMs / 1000).toFixed(1)}s: ${v.detail}`);
if (!report.ok && !warnOnly) {
  console.error('PACING GATE FAILED — still-span/sparse windows above are the work list');
  process.exit(1);
}
console.log(report.ok ? 'PACING GATE PASSED' : 'PACING GATE (warn-only): violations above are advisory');

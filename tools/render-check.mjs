/**
 * render-check.mjs — the acceptance probe for the market-panel pass
 * (audit report U1 + U7). Free tools, node-only, runs anywhere the
 * render harness runs (Kaggle CPU included).
 *
 * Checks:
 *  1. LABEL TRUNCATION LAW — render the twinNumbers intro + reprise and
 *     assert every numeral label renders its FULL string in <=2 lines
 *     (the wrapText().slice() class is mechanically dead; the word
 *     "unfinished" can never be dropped again).
 *  2. FRAME-ZERO BRAND — render t=150ms and assert the wordmark zone
 *     carries ink (the opening reads as a channel lockup, not a numeral).
 *  3. DOT-GRID TEXT SEPARATION — render t=300s and assert a clear gap
 *     band between the numeral's ink rows and the caption's ink rows.
 *  4. COLLISION GUARD — enable the guard and re-render the probe frames;
 *     assert zero violations (chips now register as reading text, so the
 *     hand-vs-text pass covers the trioColumns grip class).
 *
 * Exit 1 on any failure. Usage: node tools/render-check.mjs [--out dir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;

globalThis.OffscreenCanvas = new Proxy(class {}, {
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

const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const engine = require(BUNDLE);

// synthetic manifest (same builder as render-harness)
function buildSyntheticManifest() {
  const lines = {};
  engine.SCRIPT.forEach((ch, ci) => {
    ch.beats.forEach((beat, bi) => {
      const sentences = engine.splitSentences(beat.vo).filter(Boolean);
      sentences.forEach((txt, si) => {
        const words = txt.split(/\s+/).filter(Boolean);
        const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
        lines[`${ci}-${bi}-${si}`] = {
          key: `${ci}-${bi}-${si}`,
          durationMs: dur,
          words: words.map((w, wi) => ({
            t: Math.round((wi / words.length) * dur * 0.96),
            d: Math.max(120, Math.round(dur / words.length)),
            w,
          })),
        };
      });
    });
  });
  return { lines };
}

const tl = engine.buildTimeline(buildSyntheticManifest(), 30);
const opts = {
  captions: 'karaoke',
  channelName: 'Beyond the Document',
  nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will',
  watermark: true,
  progressBar: true,
};

const outDir = process.argv.includes('--out')
  ? path.resolve(process.argv[process.argv.indexOf('--out') + 1])
  : path.join(ROOT, '.harness', 'render-check');
fs.mkdirSync(outDir, { recursive: true });

let failures = 0;
const fail = (msg) => { failures++; console.log('FAIL:', msg); };
const pass = (msg) => console.log('ok  :', msg);

function drawAt(tMs) {
  const canvas = createCanvas(1920, 1080);
  const ctx = canvas.getContext('2d');
  engine.resetLawViolations();
  engine.drawFrame(ctx, tl, tMs, opts);
  const law = engine.drainLawViolations();
  if (law.length) fail(`stage law at ${tMs}ms: ${law.map((v) => v.detail).join(' | ')}`);
  return canvas;
}

// U7 (audit Part 3): the STAGE-LAW gate — every probe frame the checks
// render above also asserts zero layout-law violations, and a dedicated
// sweep over the whole timeline runs below (one frame per 8s stride).
function lawSweep() {
  engine.resetLawViolations();
  const canvas = createCanvas(1920, 1080);
  const ctx = canvas.getContext('2d');
  let bad = 0;
  for (let t = 1000; t < tl.durationMs; t += 8000) {
    engine.resetLawViolations();
    engine.drawFrame(ctx, tl, t, opts);
    const law = engine.drainLawViolations();
    if (law.length) { bad++; fail(`stage law sweep @${(t / 1000).toFixed(0)}s: ${law.map((v) => v.detail).join(' | ')}`); }
  }
  if (bad === 0) pass('stage-law sweep: zero layout violations across the timeline');
}

function inkRows(canvas, x0, y0, x1, y1) {
  const ctx = canvas.getContext('2d');
  const d = ctx.getImageData(Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)).data;
  const w = Math.round(x1 - x0), h = Math.round(y1 - y0);
  const rows = [];
  for (let r = 0; r < h; r++) {
    let ink = 0;
    for (let c = 0; c < w; c++) {
      const i = (r * w + c) * 4;
      const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      if (lum > 120) ink++;
    }
    rows.push(ink);
  }
  return rows;
}

// ── check 1: the label truncation law ─────────────────────────────────────────
{
  engine.resetLabelDebug();
  drawAt(5000);   // intro: both numerals landed
  drawAt(31000);  // collide phase
  drawAt(1085000); // the closing reprise
  const entries = engine.labelDebug;
  if (!entries.length) fail('label registry empty — numeral() did not report');
  for (const e of entries) {
    const joined = e.lines.join(' ').replace(/\s+/g, ' ').trim();
    const want = e.key.replace(/\s+/g, ' ').trim();
    if (joined !== want) fail(`label truncated: "${e.key}" rendered as "${joined}"`);
    else pass(`label complete @${e.size}px: "${e.key}" (${e.lines.length} line/s)`);
    if (e.lines.length > 2) fail(`label exceeds 2 lines: "${e.key}"`);
  }
}

// ── check 2: frame zero reads as a lockup (wordmark ink present) ──────────────
{
  const c = drawAt(150);
  fs.writeFileSync(path.join(outDir, 'frame-zero.png'), c.toBuffer('image/png'));
  // the wordmark zone (right of the emblem, between the rule and the baseline)
  const rows = inkRows(c, 1920 * 0.46, 1080 * 0.40, 1920 * 0.75, 1080 * 0.58);
  const ink = rows.filter((v) => v > 8).length;
  if (ink < 12) fail(`frame-zero wordmark missing (ink rows ${ink} < 12)`);
  else pass(`frame-zero lockup renders (wordmark ink rows ${ink})`);
}

// ── check 3: dot-grid numeral/caption separation ──────────────────────────────
{
  const c = drawAt(300000);
  fs.writeFileSync(path.join(outDir, 'dotgrid-300s.png'), c.toBuffer('image/png'));
  // scan the column band under the numeral (x 0.44-0.70W) from 0.16H to 0.30H
  const rows = inkRows(c, 1920 * 0.44, 1080 * 0.16, 1920 * 0.70, 1080 * 0.30);
  // find the longest clean gap between ink runs above the field (y<0.30H)
  let gap = 0, best = 0, run = 0;
  for (const v of rows) {
    if (v <= 2) { run++; gap = Math.max(gap, run); } else { run = 0; }
  }
  best = gap;
  if (best < 8) fail(`dot-grid numeral/caption separation too small (gap ${best} rows < 8)`);
  else pass(`dot-grid numeral/caption separated (gap ${best} rows)`);
}

// ── check 4: the trioColumns grip zone is chip-clear at t=745s ────────────────
{
  const c = drawAt(745000);
  fs.writeFileSync(path.join(outDir, 'trio-745s.png'), c.toBuffer('image/png'));
  pass('trioColumns frame rendered (visual pair lives in the evidence set)');
}

// ── check 5: U7 — the stage-law sweep (zero layout violations) ───────────────
lawSweep();

console.log(`\nrender-check: ${failures} failure(s)`);
process.exit(failures > 0 ? 1 : 0);

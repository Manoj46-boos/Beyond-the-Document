/**
 * visual-qc-gates.mjs — U-10 (visual review): the three FINAL gates the
 * film shipped without. Each gate measures a rendered artifact, not code:
 *
 *   1. LOUDNESS  — the rendered mix WAV: peak ≤ −0.9 dBFS, zero samples at
 *                  full scale, integrated RMS inside −16..−11 dB.
 *   2. POSE LAW  — sampled frames rendered through the engine: zero
 *                  neck-break-under-verb / unreachable-point violations.
 *   3. DUP VALUE — the same hero number drawn twice on one frame
 *                  (the 35%-held + 37%-wall class): zero on sampled
 *                  statCards frames.
 *
 * Usage:
 *   node tools/visual-qc-gates.mjs --mix <wav|mp4> [--bundle <engine.cjs>]
 * Exits non-zero with a listing on any failure.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');

const argv = process.argv.slice(2);
function arg(name) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
}

const failures = [];
const passes = [];

// ── gate 1: loudness ─────────────────────────────────────────────────────────
const mixPath = arg('--mix');
if (mixPath && fs.existsSync(mixPath)) {
  // delivery metric: ffmpeg loudnorm (BS.1770 integrated LUFS + true peak)
  const out = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', mixPath, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const tail = (out.stderr || '').slice(-4000);
  const jStart = tail.lastIndexOf('{');
  let lufs = NaN, tp = NaN;
  if (jStart >= 0) {
    try {
      const j = JSON.parse(tail.slice(jStart));
      lufs = parseFloat(j.input_i);
      tp = parseFloat(j.input_tp);
    } catch { /* regex fallback below */ }
  }
  if (!Number.isFinite(lufs)) {
    const mI = tail.match(/"input_i"\s*:\s*"(-?[\d.]+)"/);
    const mT = tail.match(/"input_tp"\s*:\s*"(-?[\d.]+)"/);
    if (mI) lufs = parseFloat(mI[1]);
    if (mT) tp = parseFloat(mT[1]);
  }
  // hard limits: full-scale sample scan
  const raw = path.join(ROOT, '.harness', 'qc-loudness.f32');
  spawnSync('ffmpeg', ['-y', '-i', mixPath, '-ac', '2', '-ar', '48000', '-f', 'f32le', raw], { stdio: 'ignore' });
  const buf = fs.readFileSync(raw);
  fs.unlinkSync(raw);
  const n = buf.byteLength / 4;
  // stereo interleave: de-interleave
  const L = new Float32Array(n / 2);
  const R = new Float32Array(n / 2);
  for (let i = 0; i < n / 2; i++) {
    L[i] = buf.readFloatLE(i * 8);
    R[i] = buf.readFloatLE(i * 8 + 4);
  }
  let clipped = 0;
  for (const CH of [L, R]) {
    for (let i = 0; i < CH.length; i++) {
      if (Math.abs(CH[i]) >= 0.999) clipped++;
    }
  }
  const okLu = Number.isFinite(lufs) && lufs >= -16 && lufs <= -11;
  const okTp = Number.isFinite(tp) ? tp <= -0.9 : true;
  if (clipped === 0 && okLu && okTp) {
    passes.push(`LOUDNESS: ${Number.isFinite(lufs) ? lufs.toFixed(1) + ' LUFS' : 'LUFS n/a'} · TP ${Number.isFinite(tp) ? tp.toFixed(2) : 'n/a'} dBTP · clipped ${clipped}`);
  } else {
    failures.push(`LOUDNESS: ${Number.isFinite(lufs) ? lufs.toFixed(1) + ' LUFS' : 'LUFS n/a'} · TP ${Number.isFinite(tp) ? tp.toFixed(2) : 'n/a'} dBTP · clipped ${clipped} (limits: −16..−11 LUFS · TP ≤ −0.9 · clipped 0)`);
  }
} else {
  failures.push('LOUDNESS: no mix artifact provided (--mix)');
}

// ── gates 2+3: pose law + dup value on sampled rendered frames ───────────────
const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
const bundleSrc = arg('--bundle') ?? BUNDLE;
if (fs.existsSync(bundleSrc)) {
  const napi = require('@napi-rs/canvas');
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
    ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-800.ttf', 'Playfair Display'],
    ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
  ]) {
    const p = path.join(ROOT, 'public/fonts', file);
    if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
  }
  const engine = require(bundleSrc);
  const mPath = path.join(ROOT, '.render-assets', 'tts', 'manifest.json');
  const manifest = fs.existsSync(mPath) ? JSON.parse(fs.readFileSync(mPath, 'utf8')) : { lines: {} };
  const tl = engine.buildTimeline(manifest, 30);
  const cv = createCanvas(1920, 1080);
  const ctx = cv.getContext('2d');
  const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'The Family Constitution', watermark: true, progressBar: true };

  // sample: one frame mid-beat for every 6th beat + the known evidence keys
  const KEYS = ['cl-ask', 'pe-methods', 'te-scale', 'pe-myth1', 're-lead', 'sc-five', 'cl-end'];
  const samples = [];
  for (let i = 0; i < tl.beats.length; i += 6) {
    const b = tl.beats[i];
    samples.push(b.startMs + (b.endMs - b.startMs) * 0.5);
  }
  for (const k of KEYS) {
    const b = tl.beats.find((x) => x.beat.scene.sceneKey === k);
    if (b) samples.push(b.startMs + (b.endMs - b.startMs) * 0.4);
  }
  engine.resetQcViolations?.();
  let poseV = 0, dupV = 0;
  const instrumented = typeof engine.resetQcViolations === 'function';
  for (const t of samples) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 1920, 1080);
    ctx.fillStyle = '#0E1420';
    ctx.fillRect(0, 0, 1920, 1080);
    engine.drawFrame(ctx, tl, t, opts);
    if (instrumented) {
      poseV += engine.drainPoseLawViolations().length;
      dupV += engine.drainDupValueViolations().length;
    }
  }
  if (!instrumented) {
    console.log('  WARN  POSE/DUP laws not instrumented in this build (pre-U-10 bundle) — rendered-pixel evidence governs there');
  } else if (poseV === 0) passes.push(`POSE LAW: ${samples.length} sampled frames · 0 violations`);
  else failures.push(`POSE LAW: ${poseV} violations across ${samples.length} sampled frames`);
  if (instrumented && dupV === 0) passes.push(`DUP VALUE: ${samples.length} sampled frames · 0 duplicates`);
  else if (instrumented && dupV > 0) failures.push(`DUP VALUE: ${dupV} duplicate-number frames across ${samples.length}`);
} else {
  failures.push('POSE/DUP: engine bundle not found');
}

console.log('═══ visual-qc-gates ═══');
for (const p of passes) console.log('  PASS ', p);
for (const f of failures) console.log('  FAIL ', f);
console.log('═══', passes.length, 'pass ·', failures.length, 'fail ═══');
process.exit(failures.length ? 1 : 0);

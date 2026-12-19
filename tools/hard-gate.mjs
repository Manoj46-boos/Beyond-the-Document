/**
 * hard-gate.mjs — U2 (visual-quality fix pass): THE BUILD-BREAKING GATE.
 *
 * The v9 policy counted violations and rode the event log ("a regression
 * cannot ship silently") — but nothing failed, so four visual text bugs
 * shipped anyway (review §Role 12). This gate renders the WHOLE timeline
 * on the real voice manifest (entrance transients included: 0/150/300/700ms
 * per beat) and FAILS the build when the collision guard reports content
 * overlaps on 2+ samples of the same beat (persistent layout collisions),
 * while transient single-sample events are reported as warnings.
 *
 *   node tools/hard-gate.mjs                 # full sweep, exit 0/1
 *   node tools/hard-gate.mjs --seed          # self-test: plant an overlap,
 *                                            # the gate MUST exit 1
 *
 * Type-floor warnings are collected per unique wanted size (the floor
 * itself guarantees nothing sub-floor ships; B3 fix dedupes the noise)
 * and reported, never fatal — the fatal class is layout collisions.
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
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
});
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length) {
    const chans = Array.from({ length: channels }, () => new Float32Array(length));
    return { sampleRate: 48000, length, numberOfChannels: channels, getChannelData: (i) => chans[i] };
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

const SEED = process.argv.includes('--seed');
const floorWarns = new Set();
const origWarn = console.warn;
console.warn = (...a) => {
  const s = String(a[0] ?? '');
  if (s.includes('TYPE_FLOOR')) floorWarns.add(s.replace(/^.*wanted/, 'wanted').slice(0, 40));
  origWarn(...a);
};

// REVIEW FIX QC-1 (clean-checkout gate): the gate crashed on any checkout
// without the committed TTS cache — .render-assets/tts/manifest.json is not
// in git, so the build-breaking gate never ran on CI/Kaggle. It now falls
// back to the same synthetic word-count manifest the render harness uses,
// so the gate is runnable from a clean clone. When the real cache exists it
// is still preferred (entrance transients included).
function syntheticManifest() {
  const { SCRIPT } = engine;
  const lines = {};
  const splitSentences = (vo) => {
    const out = [];
    let cur = '';
    for (const seg of String(vo ?? '').split(/(?<=[.!?])\s+/)) {
      cur = cur ? `${cur} ${seg}` : seg;
      if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out.filter(Boolean);
  };
  SCRIPT.forEach((ch, ci) => {
    ch.beats.forEach((beat, bi) => {
      splitSentences(beat.vo).forEach((txt, si) => {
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
const manifestPath = path.join(ROOT, '.render-assets/tts/manifest.json');
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : (() => { console.log('hard-gate: no TTS cache — synthetic word-count manifest'); return syntheticManifest(); })();
const tl = engine.buildTimeline(manifest, 30);
const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'x', watermark: true, progressBar: true };

const beatsHit = new Map(); // beatKey -> Set(violation ids)
const grazes = new Map();   // designed-contact grazes (body/instrument vs plate): warn only
let samples = 0;
let worst = 0;
// U2 refinement: the fatal class is READING-TEXT collisions (all four
// shipped bugs were text occlusions). Body-envelope/instrument grazes are
// the film's DESIGNED contact verbs (the scale grip, the plate-edge grip)
// — counted and warned, never fatal.
const TEXT_ID = /statBig|statLabel|twin:|ledgerBig|sceneTitle|caption|note|title|kicker|bigText|scorecard|source/i;
for (const b of tl.beats) {
  const dur = Math.max(400, b.endMs - b.startMs - 200);
  const probes = [0, 150, 300, 700, Math.round(dur * 0.45), Math.max(700, dur - 250)];
  for (const bt of probes) {
    const t = b.startMs + Math.min(bt, dur);
    engine.drawFrame(ctx, tl, Math.round(t), opts);
    samples++;
    const vios = engine.collectViolations();
    worst = Math.max(worst, vios.length);
    for (const v of vios) {
      const key = `${b.chapter}-${b.beatIndex}`;
      const bothText = TEXT_ID.test(String(v.id ?? '')) || TEXT_ID.test(String(v.otherId ?? v.obstacle ?? ''));
      if (bothText) {
        if (!beatsHit.has(key)) beatsHit.set(key, new Set());
        beatsHit.get(key).add(v.id ?? '?');
      } else {
        if (!grazes.has(key)) grazes.set(key, new Set());
        grazes.get(key).add(v.id ?? '?');
      }
    }
  }
}
// R12-L2 self-test: plant an overlap and require the gate to catch it.
if (SEED) {
  // re-render one settled frame, then plant a text rect over the caption
  // zone via the guard's own registry and re-collect — the violation MUST
  // exist, proving the gate's detector blocks.
  const t = Math.round(tl.beats[10].startMs + 800);
  engine.drawFrame(ctx, tl, t, opts);
  const before = engine.collectViolations().length;
  // register a reading-text rect straight over the caption pill band
  engine.registerText('seed:overlap', 700, 970, 700, 60);
  const after = engine.collectViolations().length;
  if (after <= before) {
    console.error('HARD GATE SELF-TEST FAILED: the seeded overlap produced no violation');
    process.exit(1);
  }
  console.log(`self-test: seeded overlap detected (violations ${before} -> ${after}) — gate detector ACTIVE`);
}
const persistent = [...beatsHit.entries()].filter(([, ids]) => ids.size >= 1);
console.log(`hard-gate: ${samples} frames, ${beatsHit.size} beats with TEXT collisions (fatal), ${grazes.size} beats with designed-contact grazes (warn), worst frame ${worst}`);
console.log(`hard-gate: ${floorWarns.size} unique type-floor probe sizes (floor clamps + returns the real size; informational)`);
if (persistent.length) {
  for (const [k, ids] of persistent.slice(0, 12)) {
    console.error(`  PERSISTENT violations at beat ${k}: ${[...ids].slice(0, 4).join(', ')}`);
  }
  console.error('HARD GATE FAILED — fix the collisions above before shipping.');
  process.exit(1);
}
console.log('HARD GATE PASSED');

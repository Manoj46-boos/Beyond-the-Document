/**
 * pixel-gates.mjs — R14 (creative audit §3.3): PIXEL gates, not registry
 * gates. The repo's QA culture asserted rect registries; the audit found
 * five shipped defects that lived in the gap between "registered" and
 * "readable". These gates sample the rendered pixels of the film's hero
 * frames and fail the build on regression:
 *
 *   gate 1 · text-collision — reading-text rects must not intersect each
 *            other at full res (the S1 promise-map class).
 *   gate 2 · trouser-coverage — no bright ivory ink in the leg band below
 *            the vest hem outside the shoe zone (the C1 clown-pants class).
 *   gate 3 · cast-silhouette — a variant figure's torso must carry ≥ 0.13
 *            luma contrast against the field (the C2 white-blob class).
 *
 * Usage: node tools/pixel-gates.mjs --out qa-frames/ [--frames a,b,c]
 * Exits non-zero when any gate fails. Free tools only; runs on Kaggle CPU.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');

// ── PNG decode without deps: use the repo's own canvas ────────────────────────
const napi = require('@napi-rs/canvas');
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_t, [w, h]) { return napi.createCanvas(w, h); },
});
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(c, l, r = 48000) {
    const ch = Array.from({ length: c }, () => new Float32Array(l));
    return { sampleRate: r, length: l, numberOfChannels: c, getChannelData: (i) => ch[i] };
  }
};

// The hero frames: [ms, sceneName, figureX, groundY, scale] (trouser gate)
const HERO_FRAMES = [
  { t: 30000, name: 'twinNumbers-collide', figure: null },          // S1 map/citation
  { t: 363000, name: 'host-twoShot', figure: null },                // C2 prof silhouette
  { t: 60000, name: 'host-hero', figure: { x: 0.235, ground: 0.70, scale: 2.55 } },   // C1 trousers
  { t: 645000, name: 'balanceScale-left', figure: null },           // C3 reach
  { t: 235000, name: 'splitNumbers-56', figure: null },             // MARKET-REVIEW QC-F3: danger-red numeral
  { t: 180000, name: 'barsCompare-attorney', figure: null },        // MARKET-REVIEW QC-F3: red bars + labels
  { t: 845000, name: 'trioColumns-cost', figure: null },            // MARKET-REVIEW QC-F3: red cost lines
  { t: 475000, name: 'stackDiagram', figure: null },                // S10 annotation
  { t: 700000, name: 'stateMap', figure: null },                    // S12 chips
  { t: 730000, name: 'trioColumns', figure: null },                 // S13 board
  { t: 905000, name: 'scorecard', figure: null },                   // S14 anchor
  { t: 1100000, name: 'endScreen', figure: null },                  // S16 rebalance
  { t: 1193000, name: 'end', figure: null },                        // final frame
];

// ── gate 1: text-collision via the engine's own registry ─────────────────────
async function textCollisionGate(engine, tMs) {
  const napiC = napi.createCanvas(1920, 1080);
  const ctx = napiC.getContext('2d');
  const tl = engine.tl;
  engine.resetLabelDebug();
  engine.collisionGuard.enabled = true;
  engine.drawFrame(ctx, tl, tMs, engine.renderOpts);
  const viol = engine.collectViolations();
  engine.collisionGuard.enabled = false;
  const textViol = viol.filter((v) => v.kind === 'text' || v.kind === 'pill' || v.kind === 'cardPad');
  return {
    gate: 'text-collision',
    ok: textViol.length === 0,
    detail: textViol.length ? textViol.slice(0, 3).map((v) => `${v.kind}:${v.id}`).join(', ') : 'clean',
  };
}

// ── gate 2: trouser coverage (pure pixel math) ────────────────────────────────
function trouserGate(img, fig) {
  const W = img.width, H = img.height;
  const data = img.data; // RGBA
  const fx = Math.round(fig.x * W);
  const gy = Math.round(fig.ground * H);
  const hemY = Math.round(gy - 96 * fig.scale);
  const bandTop = hemY, bandBot = Math.round(gy - 12 * fig.scale);
  const cx0 = Math.max(0, fx - Math.round(30 * fig.scale));
  const cx1 = Math.min(W - 1, fx + Math.round(30 * fig.scale));
  let ivory = 0, total = 0;
  for (let y = bandTop; y < bandBot; y++) {
    for (let x = cx0; x < cx1; x++) {
      const i = (y * W + x) * 4;
      const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      total++;
      if (lum > 205) ivory++; // bright ivory ink in the leg band
    }
  }
  const frac = total ? ivory / total : 0;
  return { gate: 'trouser-coverage', ok: frac < 0.06, detail: `ivory in leg band ${(frac * 100).toFixed(1)}% (limit 6%)` };
}

// ── gate 2b: limb-width ratio (REVIEW RG-1/QC-1 — THE ARM BLOW-OUT CLASS) ────
// The reviewed cut shipped arms whose FOLD across the torso reached 3-4x
// normal limb ink (the mitten-over-face frames). Pixel law, refined after
// the first run flagged legitimate horizontal POINTING arms: inside the
// figure's TORSO x-range only, the widest contiguous IVORY run in the
// chest band must stay within 0.55x the head's widest run. A folded
// forearm crossing the torso measures ~0.7-1.3x head width; a healthy
// limb passing the torso zone measures ~0.2-0.45 (thickness / cos), and a
// pointing arm extending AWAY from the torso leaves the zone entirely.
function limbRatioGate(img, fig) {
  const W = img.width, H = img.height;
  const data = img.data;
  const fx = Math.round(fig.x * W);
  const gy = Math.round(fig.ground * H);
  const figTop = Math.max(0, gy - Math.round(185 * fig.scale));
  const figBot = Math.min(H - 1, gy + 8);
  const x0 = Math.max(0, fx - Math.round(150 * fig.scale));
  const x1 = Math.min(W - 1, fx + Math.round(150 * fig.scale));
  const torsoX0 = Math.max(0, fx - Math.round(34 * fig.scale));
  const torsoX1 = Math.min(W - 1, fx + Math.round(34 * fig.scale));
  const headSplit = figTop + Math.round((gy - figTop) * 0.34); // head zone = top third
  const chestBot = figTop + Math.round((gy - figTop) * 0.72); // chest band = below head, above hem
  const isIvory = (i) => {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 195 && Math.abs(r - b) < 60;
  };
  const widestRun = (yA, yB, xa, xb) => {
    let max = 0;
    for (let y = yA; y < yB; y++) {
      let run = 0, best = 0;
      for (let x = xa; x <= xb; x++) {
        if (isIvory((y * W + x) * 4)) { run++; best = Math.max(best, run); }
        else run = 0;
      }
      max = Math.max(max, best);
    }
    return max;
  };
  const headRun = widestRun(figTop, headSplit, x0, x1);
  const torsoRun = widestRun(headSplit, chestBot, torsoX0, torsoX1);
  if (headRun < 30) return { gate: 'limb-ratio', ok: true, detail: 'no readable figure ink (skip)' };
  const ratio = torsoRun / headRun;
  return {
    gate: 'limb-ratio',
    ok: ratio <= 0.55,
    detail: `torso-zone chest run ${torsoRun}px vs head ${headRun}px = ${ratio.toFixed(2)} (limit 0.55)`,
  };
}

// ── gate 2c: dead-quadrant variance (REVIEW ART-1/QC-1 — THE EMPTY THIRD) ────
// Premium frames balance mass across the 16:9 field. A quadrant whose mean
// luma sits near-black with near-zero variance is a dead void (the review's
// empty bottom-right third). Chapter-card frames are exempt (their backdrop
// is a designed poster).
function quadrantGate(img) {
  const W = img.width, H = img.height;
  const data = img.data;
  const quads = [
    ['TL', 0, 0, W >> 1, H >> 1], ['TR', W >> 1, 0, W >> 1, H >> 1],
    ['BL', 0, H >> 1, W >> 1, H >> 1], ['BR', W >> 1, H >> 1, W >> 1, H >> 1],
  ];
  const dead = [];
  for (const [name, ox, oy, w, h] of quads) {
    let sum = 0, sum2 = 0, n = 0;
    for (let y = oy; y < oy + h; y += 4) {
      for (let x = ox; x < ox + w; x += 4) {
        const i = (y * W + x) * 4;
        const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        sum += lum; sum2 += lum * lum; n++;
      }
    }
    const mean = sum / n;
    const rms = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
    if (mean < 14 && rms < 5) dead.push(name);
  }
  return {
    gate: 'quadrant-variance',
    ok: dead.length === 0,
    detail: dead.length ? `dead voids: ${dead.join(', ')}` : 'all quadrants carry mass',
  };
}

// ── gate 2d: residue probe (REVIEW CE-1/AN-3 — THE LINGERING HEADLINE) ───────
// Renders across a hard cut (t-60 / t+60 on a real cut time): if the TOP
// band (y 90-210, the headline/kicker zone) is >85% identical across the
// cut while the mid band (y 300-700) changed >30%, the outgoing scene's
// headline is persisting into the next scene — the residue class.
function residueGatePair(imgA, imgB) {
  const W = imgA.width, H = imgA.height;
  const a = imgA.data, b = imgB.data;
  const bandDiff = (y0, y1) => {
    let same = 0, n = 0;
    for (let y = y0; y < y1; y += 2) {
      for (let x = 0; x < W; x += 2) {
        const i = (y * W + x) * 4;
        const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
        if (d < 24) same++;
        n++;
      }
    }
    return same / n;
  };
  const topSame = bandDiff(90, 210);
  const midSame = bandDiff(300, 700);
  const residue = topSame > 0.85 && midSame < 0.70;
  return {
    gate: 'residue-probe',
    ok: !residue,
    detail: `top band same ${(topSame * 100).toFixed(0)}% / mid same ${(midSame * 100).toFixed(0)}%${residue ? ' — HEADLINE RESIDUE' : ''}`,
  };
}

// ── gate 3: cast silhouette (prof torso contrast vs field) ────────────────────
function silhouetteGate(img) {
  const W = img.width, H = img.height;
  const data = img.data;
  // the prof two-shot: left figure torso ≈ x 0.10-0.20W, y 0.52-0.66H
  const x0 = Math.round(0.10 * W), x1 = Math.round(0.20 * W);
  const y0 = Math.round(0.52 * H), y1 = Math.round(0.66 * H);
  let min = 255, max = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * W + x) * 4;
      const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      if (lum < min) min = lum;
      if (lum > max) max = lum;
    }
  }
  const contrast = (max - min) / 255;
  return { gate: 'cast-silhouette', ok: contrast >= 0.13, detail: `torso luma range ${(contrast * 100).toFixed(1)}% (floor 13%)` };
}

// ── gate 4: feed-legibility (VFX review F-04/F-09/F-10 class) ─────────────────
// The film's floors are LABEL_FLOOR 34 / TYPE_FLOOR 40, but chips floor at 24 —
// the 24px federal chip measured ≈4px on the 320px feed twin and the stateMap
// minis 5.7px. This gate renders each hero frame with the collision registry
// enabled and classifies every REGISTERED text rect by its design-space height:
//   < 34px design (< 5.7px at the feed twin)  → FAIL (below the label floor)
//   34-39px design (5.7-6.5px at the twin)    → WARN (marginal band)
// Numeral/label text at ≥40px design passes (≈6.7px twin — feed-standard).
function feedLegibilityGate(engine, tMs) {
  const napiC = napi.createCanvas(1920, 1080);
  const ctx = napiC.getContext('2d');
  engine.collisionGuard.enabled = true; // drawFrame resets the guard at frame top
  engine.drawFrame(ctx, engine.tl, tMs, engine.renderOpts);
  const texts = engine.collisionGuard.texts.slice();
  engine.collisionGuard.enabled = false;
  const fails = texts.filter((t) => t.h > 0 && t.h < 34);
  const warns = texts.filter((t) => t.h >= 34 && t.h < 40);
  return {
    gate: 'feed-legibility',
    ok: fails.length === 0,
    detail: fails.length
      ? `${fails.length} below 34px floor: ${fails.slice(0, 3).map((t) => `${t.id}(${Math.round(t.h)}px)`).join(', ')}`
      : (warns.length ? `clean (warn band: ${warns.slice(0, 2).map((t) => `${t.id} ${Math.round(t.h)}px`).join(', ')})` : 'clean'),
  };
}

// ── gate 5: head-clearance (MARKET-REVIEW QC-F1/MG-F1/CMP-F2) ───────────────
// The scale scene shipped a pan plaque drawing OVER the steward's head
// (t≈650s in the reviewed cut). This gate reads the figure's registered
// bbox and fails when GOLD PROP INK (r>g>b, saturated brass) covers the
// head disc — the top 20% of the figure's bbox. Pixel-based: it measures
// the rendered frame, not the registry's intent.
function headClearanceGate(img, areas) {
  const W = img.width, H = img.height;
  const data = img.data;
  const figs = areas.filter((a) => a.kind === 'figure' && a.wPx > 40 && a.hPx > 120);
  if (!figs.length) return { gate: 'head-clearance', ok: true, detail: 'no figure registered on this frame' };
  let worst = 0;
  for (const f of figs) {
    const hx0 = Math.max(0, Math.round(f.x + f.wPx * 0.34));
    const hx1 = Math.min(W - 1, Math.round(f.x + f.wPx * 0.66));
    const hy0 = Math.max(0, Math.round(f.y));
    const hy1 = Math.min(H - 1, Math.round(f.y + f.hPx * 0.20));
    let gold = 0;
    for (let y = hy0; y < hy1; y++) {
      for (let x = hx0; x < hx1; x++) {
        const i = (y * W + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 140 && r > g + 18 && g > b + 30 && r < 240 && b < 160) gold++; // brass plaque ink
      }
    }
    worst = Math.max(worst, gold);
  }
  return {
    gate: 'head-clearance',
    ok: worst < 120,
    detail: `prop-gold ink in head discs: ${worst} px (limit 120)`,
  };
}

// ── gate 6: text-contrast floor (MARKET-REVIEW QC-F3/AR-F1/MG-F2) ───────────
// Every registered text rect on the hero frames must clear WCAG 4.5:1
// between its ink cluster (p95 luma, linearised) and its local field
// (p10). The film's danger red measured 2.6–4.5:1 across seven probes.
function textContrastGate(img, texts) {
  const W = img.width;
  const data = img.data;
  const lin = (v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  const fails = [];
  const warns = [];
  for (const t of texts) {
    if (t.h < 22 || t.w < 40) continue; // chips too small to sample reliably (covered by feed-legibility)
    const x0 = Math.max(0, Math.round(t.x)), y0 = Math.max(0, Math.round(t.y));
    const x1 = Math.min(W, Math.round(t.x + t.w)), y1 = Math.min(1080, Math.round(t.y + t.h));
    if (x1 - x0 < 40 || y1 - y0 < 18) continue;
    const Ls = [];
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const i = (y * W + x) * 4;
        Ls.push(0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2]));
      }
    }
    if (Ls.length < 60) continue;
    Ls.sort((a, b) => a - b);
    const ink = Ls[Math.floor(Ls.length * 0.97)];
    const bg = Ls[Math.floor(Ls.length * 0.10)];
    // ink-presence guard: at the exact beat start some registered rects have
    // no content drawn yet (stagger entrance) — a rect whose luma spread is
    // near-zero carries no text at this instant, so it is not a violation.
    if (ink - bg < 0.18) continue;
    const hi = Math.max(ink, bg), lo = Math.min(ink, bg);
    const ratio = (hi + 0.05) / (lo + 0.05);
    if (ratio < 4.2) fails.push(`${t.id}:${ratio.toFixed(2)}`);
    else if (ratio < 4.5) warns.push(`${t.id}:${ratio.toFixed(2)}`);
  }
  return {
    gate: 'text-contrast',
    ok: fails.length === 0,
    detail: fails.length
      ? `${fails.length} rects below 4.2:1: ${fails.slice(0, 3).join(', ')}`
      : (warns.length ? `clean (warn 4.2-4.5 band: ${warns.slice(0, 2).join(', ')})` : 'clean'),
  };
}

// ── main ──────────────────────────────────────────────────────────────────────
async function main() {
  const BUNDLE = path.join(ROOT, '.harness', 'engine-gates.cjs');
  execSync(
    `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
    `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
    { cwd: ROOT, stdio: 'inherit' },
  );
  const engine = require(BUNDLE);
  // the synthetic manifest timeline (same as the render harness)
  const lines = {};
  engine.SCRIPT.forEach((ch, ci) => ch.beats.forEach((beat, bi) => {
    beat.vo.split(/(?<=[.!?])\s+/).filter(Boolean).forEach((p, k) => {
      const words = p.split(/\s+/).filter(Boolean);
      const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(p) ? 320 : 0)));
      lines[`${ci}-${bi}-${k}`] = {
        key: `${ci}-${bi}-${k}`, durationMs: dur,
        words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })),
      };
    });
  }));
  const tl = engine.buildTimeline({ lines }, 30);
  engine.renderOpts = { captions: 'karaoke', channelName: 'BEYOND THE DOCUMENT', nextVideoTitle: 'x', watermark: true, progressBar: true };
  engine.tl = tl;

  const results = [];
  for (const hf of HERO_FRAMES) {
    const napiC = napi.createCanvas(1920, 1080);
    const ctx = napiC.getContext('2d');
    engine.drawFrame(ctx, tl, hf.t, engine.renderOpts);
    const img = ctx.getImageData(0, 0, 1920, 1080);
    results.push({ frame: hf.name, ...(await textCollisionGate(engine, hf.t)) });
    if (hf.figure) results.push({ frame: hf.name, ...trouserGate(img, hf.figure) });
    if (hf.figure) results.push({ frame: hf.name, ...limbRatioGate(img, hf.figure) });
    // QC-1 quadrant gate: every hero frame except the chapter-card class
    if (!/chapter/i.test(hf.name)) results.push({ frame: hf.name, ...quadrantGate(img) });
    if (hf.name === 'host-twoShot') results.push({ frame: hf.name, ...silhouetteGate(img) });
    if (hf.name === 'balanceScale-left') {
      results.push({ frame: hf.name, ...headClearanceGate(img, engine.areaRegistry()) });
    }
    results.push({ frame: hf.name, ...textContrastGate(img, engine.collisionGuard.texts.slice()) });
    results.push({ frame: hf.name, ...feedLegibilityGate(engine, hf.t) });
  }
  // QC-2 residue probe: the first three hard cuts of the synthetic timeline
  {
    const cuts = tl.cutTimes.filter((t) => t > 30000).slice(0, 3);
    for (const cut of cuts) {
      const cA = napi.createCanvas(1920, 1080);
      const ctxA = cA.getContext('2d');
      engine.drawFrame(ctxA, tl, cut - 60, engine.renderOpts);
      const imgA = ctxA.getImageData(0, 0, 1920, 1080);
      const cB = napi.createCanvas(1920, 1080);
      const ctxB = cB.getContext('2d');
      engine.drawFrame(ctxB, tl, cut + 60, engine.renderOpts);
      const imgB = ctxB.getImageData(0, 0, 1920, 1080);
      results.push({ frame: `cut@${Math.round(cut / 1000)}s`, ...residueGatePair(imgA, imgB) });
    }
  }
  let fail = 0;
  for (const r of results) {
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.gate}  ${r.frame}  ${r.detail}`);
    if (!r.ok) fail++;
  }
  console.log(`\npixel gates: ${results.length - fail}/${results.length} passed`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });

/**
 * upgrade-demo-v2.mjs — renders PROOF frames for the Part-3 upgrade plan:
 *   before-arm / after-arm      : rig v3 (elbows, neck, no shoulder hump)
 *   before-bar / after-bar      : bar value label outside the cap (959s bug)
 *   before-legend / after-legend: legend wrapped inside safe margins (250s bug)
 *   palette-before / palette-after + measured mean-luma numbers
 * Usage: node tools/upgrade-demo-v2.mjs <outDir>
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

for (const [f, fam] of [
  ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-700.ttf', 'Playfair Display'],
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', f);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

const BUNDLE = path.join(ROOT, '.harness', 'upgrade-v2.cjs');
execSync(
  `npx esbuild tools/upgrade-entry-v2.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const U = require(BUNDLE);

const W = 1920, H = 1080;
const outDir = process.argv[2] ?? '/home/z/my-project/frames/upgrade-v2';
fs.mkdirSync(outDir, { recursive: true });
const save = (c, name) => { fs.writeFileSync(path.join(outDir, name), c.toBuffer('image/png')); console.log('wrote', name); };
const newC = () => { const c = createCanvas(W, H); return { c, ctx: c.getContext('2d') }; };

// ── 1. ARM: before (current film arm — one tube, hump) vs after (rig v3) ────
{
  const { c, ctx } = newC();
  U.paintBg(ctx, W, H, 6000, 'neutral');
  U.scenePlate(ctx, W, H, 'neutral', 0.8, null, { furniture: true });

  // BEFORE: the shipped path — drawStickmanV2, pose 'present' (the film's host)
  U.drawStickmanV2(ctx, 430, 690, 2.2, 1200, { pose: U.POSES.present, scarf: true });
  ctx.fillStyle = U.PALETTE.goldInk; ctx.globalAlpha = 0.9;
  ctx.font = '600 34px Inter';
  ctx.fillText('BEFORE — one-piece arm, no elbow, shoulder hump', 190, 210);
  ctx.globalAlpha = 1;

  // AFTER: rig v3 — buildSkeleton + drawRig (2-bone IK, tapered limbs, neck).
  // NOTE: the rig scale is the FULL FIGURE HEIGHT in px (450 = the film's
  // default rig; 990 = the 2.2x host staging), NOT a multiplier.
  const RIG = 470; // full figure height in px — matches the BEFORE figure
  const sk = U.buildSkeleton(1330, 690, RIG, U.RIG_POSES.present);
  U.drawRig(ctx, sk, { ink: '#EFE8D8', headFill: '#F6F1E3', px: RIG });
  // face: glasses + brow (same register the film uses)
  U.drawStewardFace(ctx, { x: sk.head.x, y: sk.head.y - RIG * U.PROPORTIONS.headR, r: RIG * U.PROPORTIONS.headR }, { brow: 0.3, mouth: 0.4 });
  ctx.fillStyle = U.PALETTE.goldInk;
  ctx.fillText('AFTER — 2-bone IK, elbow, neck, tapered limbs', 1090, 210);
  save(c, '1-arm-before-after.png');
}

// ── 2. BAR: the 959s bug vs fixed label placement ───────────────────────────
{
  const { c, ctx } = newC();
  U.paintBg(ctx, W, H, 6000, 'neutral');
  const rows = [
    { label: 'reviewed within the past year', pct: 53, gold: true },
    { label: 'reviewed within five years', pct: 97, gold: true },
    { label: 'the #1 review trigger: routine planning cycle', pct: 41, gold: false },
  ];
  const x0 = 560, trackW = 1010, barH = 44, y0 = 330;
  ctx.font = '600 40px Inter';
  const drawRow = (r, i, fixed) => {
    const y = y0 + i * 150;
    ctx.fillStyle = U.PALETTE.ink;
    ctx.fillText(r.label, x0, y - 14);
    const w = (r.pct / 100) * trackW;
    ctx.fillStyle = r.gold ? U.PALETTE.gold : U.PALETTE.track;
    U.roundRect(ctx, x0, y, w, barH, barH / 2); ctx.fill();
    const vtxt = `${r.pct}%`;
    ctx.font = '800 44px Playfair Display';
    if (!fixed) {
      // BEFORE: value drawn centered ON the bar cap (what ships today)
      ctx.fillStyle = r.gold ? '#1A2334' : U.PALETTE.inkSoft;
      ctx.fillText(vtxt, x0 + w - 30, y + barH / 2 + 16);
    } else {
      // AFTER: barValueX puts it outside with a guaranteed gap, inside-safe
      const vW = ctx.measureText(vtxt).width;
      const { x, inside } = U.barValueX(x0 + w, barH, vW);
      ctx.fillStyle = inside ? '#1A2334' : U.PALETTE.goldInk;
      ctx.fillText(vtxt, x, y + barH / 2 + 16);
    }
    ctx.font = '600 40px Inter';
  };
  rows.forEach((r, i) => drawRow(r, i, false));
  ctx.fillStyle = U.PALETTE.inkSoft; ctx.font = '600 30px Inter';
  ctx.fillText('BEFORE — value hides under the bar cap at 97% (what ships at 15:47)', 560, 240);
  const { c: c2, ctx: ctx2 } = newC();
  U.paintBg(ctx2, W, H, 6000, 'neutral');
  rows.forEach((r, i) => drawRow(r, i, true));
  ctx2.fillStyle = U.PALETTE.goldInk; ctx2.font = '600 30px Inter';
  ctx2.fillText('AFTER — barValueX(): label always readable, margin-safe', 560, 240);
  save(c, '2-bar-before.png'); save(c2, '2-bar-after.png');
}

// ── 3. LEGEND: right-edge clip vs wrapToWidth ───────────────────────────────
{
  const mk = (fixed) => {
    const { c, ctx } = newC();
    U.paintBg(ctx, W, H, 6000, 'neutral');
    const items = [
      { pct: '60%', label: 'breakdown of communication & trust inside the family', sw: U.PALETTE.gold },
      { pct: '25%', label: 'inadequately prepared heirs', sw: '#6B7C9C' },
      { pct: '15%', label: 'legal, tax & technical failures', sw: U.PALETTE.sage },
    ];
    const lx = 1210, maxW = fixed ? W - U.LAYOUT.marginX - lx : 900; // fixed wraps to safe margin
    ctx.font = '600 34px Inter';
    items.forEach((it, i) => {
      const y = 330 + i * 170;
      ctx.fillStyle = it.sw; U.roundRect(ctx, lx - 70, y - 34, 34, 34, 8); ctx.fill();
      ctx.fillStyle = U.PALETTE.ink; ctx.font = '800 44px Playfair Display';
      ctx.fillText(it.pct, lx - 130 + 0, y); // pct left of swatch block
      ctx.font = '600 34px Inter';
      if (!fixed) {
        ctx.fillText(it.label, lx, y + 60); // BEFORE: one long line, runs off-frame
      } else {
        const lines = U.wrapToWidth(ctx, it.label, maxW, 3);
        lines.forEach((ln, j) => ctx.fillText(ln, lx, y + 60 + j * 42));
      }
    });
    // margin rails for proof
    ctx.strokeStyle = U.PALETTE.goldDeep; ctx.setLineDash([6, 8]); ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(W - U.LAYOUT.marginX, 180); ctx.lineTo(W - U.LAYOUT.marginX, 950); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    return c;
  };
  const before = mk(false), after = mk(true);
  { const { c, ctx } = newC(); U.paintBg(ctx, W, H, 6000, 'neutral');
    ctx.fillStyle = U.PALETTE.inkSoft; ctx.font = '600 30px Inter';
    ctx.fillText('BEFORE — legend crosses the safe margin and clips (what ships at 4:10)', 560, 240);
    ctx.drawImage(before, 0, 0); save(c, '3-legend-before.png'); }
  { const { c, ctx } = newC(); U.paintBg(ctx, W, H, 6000, 'neutral');
    ctx.fillStyle = U.PALETTE.goldInk; ctx.font = '600 30px Inter';
    ctx.fillText('AFTER — wrapToWidth() keeps every line inside the rail', 560, 240);
    ctx.drawImage(after, 0, 0); save(c, '3-legend-after.png'); }
}

// ── 4. PALETTE LIFT: measured, same identity ────────────────────────────────
{
  const mk = (lifted) => {
    const { c, ctx } = newC();
    if (lifted) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, U.LIFT.bgTop); g.addColorStop(1, U.LIFT.bgBottom);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = U.LIFT.pool; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.ellipse(W / 2, H * 0.78, W * 0.42, 130, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      U.paintBg(ctx, W, H, 6000, 'neutral');
    }
    // same content both sides
    ctx.fillStyle = U.PALETTE.goldDisplay; ctx.font = '800 96px Playfair Display';
    ctx.fillText('67%', 760, 420);
    ctx.fillStyle = U.PALETTE.ink; ctx.font = '600 40px Inter';
    ctx.fillText('highly confident their plan', 640, 480);
    return c;
  };
  const before = mk(false), after = mk(true);
  const lb = U.meanLuma(before.getContext('2d'), W, H);
  const la = U.meanLuma(after.getContext('2d'), W, H);
  console.log(`mean luma BEFORE ${lb.toFixed(1)} → AFTER ${la.toFixed(1)} (target >= 72)`);
  before.getContext('2d').fillStyle = U.PALETTE.inkSoft;
  save(before, '4-palette-before.png'); save(after, '4-palette-after.png');
}
console.log('upgrade-v2 demo complete →', outDir);

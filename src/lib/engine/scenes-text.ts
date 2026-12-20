/**
 * AURUM statement scenes: the hard-cut serif statement, the stamp slam,
 * the editorial quote card, and the five-layer scorecard (the save frame).
 * Typography owns these frames — no furniture, no figure, whisper grain.
 */

import { clamp01, easeOutCubic, easeOutBack, easeInOutSine, hash01, hashStr, springTo, seamArrival } from './easing';
import {
  PALETTE, rgba, roundRect, setFont, card, chip, chipWidth, mixHex,
  FONT_DISPLAY, FONT_UI, LABEL_FLOOR,
} from './theme';
import { impactRing, microShake, slideUp, popIn, subjectHalo, heroImpact, logEvent, sparkles, drawEmblem3D } from './effects';
import { consumeRetentionEvents, noveltyBeats, aimAt } from './upgrades'; // R7 (creative audit): in-type hold events
import { sourceTag, wrapText } from './charts';
import { Stickman, POSES, blendPose } from './stickman';
import { drawStickmanV2, talkAt } from './stickman-v2';
import { registerText, declareHostContact } from './collision';
import { declareOnScreenHeadline, type SceneCtx } from './scene-context';
import { paintBg, scenePlate } from './theme';

export { sourceTag };

/**
 * B1 FIX (market review §2.1 — CHARACTER-IN-DATA): the statement rooms were
 * figure-free typography — the "no set piece longer than 8 seconds without
 * the figure touching it" rule is now wired here too. The Steward stands in
 * the left third with his arm solved toward the statement (clearance point
 * for type, touch for plates), while the content column shifts right.
 */
function stewardText(
  g: SceneCtx,
  x: number,
  opts: {
    scale?: number;
    groundY?: number;
    look?: number;
    gesture?: string;
    pointAt?: { x: number; y: number; w: number; h: number; touch?: boolean; hand?: 'point' | 'palm' };
    contact?: { x: number; y: number; hand?: 'fist' | 'point' | 'palm' };
    /** D10 (Frame Audit): one approach stride — the statement-room steward
     *  walks to his mark instead of teleporting (parity with scenes-data). */
    walkFrom?: number;
    walkMs?: number;
    /** U3: 'hurry' — one fast 700ms stride from 320px out (urgency the
     *  camera cannot fake). */
    entrance?: string;
    /** U3: the settled perch — sitBack blend + a drawn perch edge, the
     *  scorecard's run-the-test-with-me staging. */
    seat?: boolean;
  } = {}
): void {
  const { ctx, H, t, beatT, speaking, wordTimes, wordTexts } = g;
  const scale = opts.scale ?? 1.4;
  const groundY = opts.groundY ?? H * 0.72;
  const look = opts.look ?? 0.72;
  // 1010s-fix: the same chest-band law drawSteward and the data-scene
  // steward wrapper run — a point/touch target above the shoulder band
  // (the scorecard's row-1 medallion sits ~345px above it) folded the arm
  // across the chest and tripped the pose law. Clamping the target into
  // the chest band keeps the aim honest (straight arm toward the row);
  // the row's own accent carries the data event.
  const yCap = groundY - 205 * scale;
  if (opts.contact && opts.contact.y < yCap) opts.contact = { ...opts.contact, y: yCap };
  if (opts.pointAt && opts.pointAt.y < yCap) opts.pointAt = { ...opts.pointAt, y: yCap };
  const pose = Stickman.poseAt(beatT, {
    gesture: opts.gesture ?? 'present',
    speaking,
    seed: 5,
    rigScale: opts.scale ?? 1.4, // U5: screen-constant accent travel at this rig
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts,
    pointBias: look >= 0 ? 'right' : 'left',
  });
  // A1 fix (visual-quality fix pass): long statement holds stood on ONE pose
  // with sub-pixel drift for 8-15 s (the review's idle finding — strips S6/S3
  // measured near-zero pose change across 2 s). When the caller gives no
  // keyed gesture, the hold now shifts weight on a slow deterministic clock:
  // 'present' ↔ 'think' every 4.4 s with a 600 ms blend — every big-text
  // hold carries ≥2 distinct configurations without fighting keyed
  // stagings (parity with the data rooms' verb rotation; scrub-stable).
  let holdPose = pose;
  if (!opts.gesture) {
    const HOLD = 4400;
    const slot = Math.floor(g.t / HOLD);
    const alt = Stickman.poseAt(beatT, {
      gesture: slot % 2 === 1 ? 'think' : 'present',
      speaking,
      seed: 5,
      rigScale: opts.scale ?? 1.4,
      sentenceId: g.sentenceId,
      prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT,
      wordTimes,
      words: wordTexts,
      pointBias: look >= 0 ? 'right' : 'left',
    });
    const ph = (g.t % HOLD) / HOLD;
    const blend = ph < 600 / HOLD ? easeInOutSine((ph * HOLD) / 600) : 1;
    holdPose = blendPose(pose, alt, blend);
  }
  const arrived = opts.seat ? blendPose(POSES.sitBack, holdPose, 0.45) : holdPose; // A4: 0.6 → 0.45 — the perch sits, it no longer crouches
  const effWalkFrom = opts.walkFrom ?? (opts.entrance === 'hurry' ? x - 320 : undefined);
  const effWalkMs = opts.walkMs ?? (opts.entrance === 'hurry' ? 700 : undefined);
  let ex = x;
  let walkPhase: number | undefined;
  let p2: typeof pose = arrived;
  let settleSquash = 0;
  if (effWalkFrom !== undefined && effWalkFrom !== x) {
    const walkMs = effWalkMs ?? 900;
    const walkT = clamp01(beatT / walkMs);
    const e = easeOutCubic(walkT);
    ex = effWalkFrom + (x - effWalkFrom) * e;
    walkPhase = e * 1.7;
    if (beatT < walkMs) {
      p2 = Stickman.walkPose(walkPhase % 1, 1);
    } else {
      // the C1 arrival settle (U11 squash + U12 arm lag, as drawSteward)
      const sp = clamp01((beatT - walkMs) / 700);
      p2 = blendPose(Stickman.walkPose(walkPhase % 1, 1), arrived, easeInOutSine(sp));
      p2 = { ...p2, rootY: (p2.rootY ?? 0) - Math.sin(sp * Math.PI) * 5 };
      settleSquash = Math.sin(sp * Math.PI);
    }
  }
  // U-01 (VFX review — LOOK-AT TARGETING): the statement-room steward's
  // eyeline commits to the pointAt/contact target (the same grammar
  // drawSteward runs). Skipped mid-walk so the stride keeps its balance.
  const tgtT = opts.pointAt ?? opts.contact;
  if (tgtT && walkPhase === undefined) {
    p2 = aimAt(p2, { x: ex + 4 * scale, y: groundY - 180 * scale }, {
      x: tgtT.x + (tgtT.w ?? 160) / 2,
      y: tgtT.y + (tgtT.h ?? 90) / 2,
    }, false);
  }
  logEvent(g.t - 20, g.t + 1350, speaking ? 'steward-talk' : 'steward-hold'); // U15 presence
  // U3 seat: the perch edge draws behind the figure (the desk-edge grammar
  // hostScene uses) — a sitBack pose needs something to sit ON.
  if (opts.seat) {
    const perchY = groundY - 58 * scale;
    ctx.save();
    // F-SR1 (market review — NO INVISIBLE CHAIR): the perch was a 0.30-alpha
    // gold hairline the feed twin erased — the sitBack pose read as a man
    // sitting on nothing (verified at 1000s). The stool now draws as
    // furniture: a filled seat slab + legs at the card style.
    ctx.fillStyle = 'rgba(26,35,52,0.9)';
    roundRect(ctx, ex - 110 * scale * 0.62, perchY - 9, 220 * scale * 0.62, 18, 9);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 2.6;
    roundRect(ctx, ex - 110 * scale * 0.62, perchY - 9, 220 * scale * 0.62, 18, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ex - 92 * scale * 0.62, perchY + 8);
    ctx.lineTo(ex - 92 * scale * 0.62, perchY + 30 * scale * 0.62);
    ctx.moveTo(ex + 92 * scale * 0.62, perchY + 8);
    ctx.lineTo(ex + 92 * scale * 0.62, perchY + 30 * scale * 0.62);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }
  subjectHalo(ctx, ex, groundY - 130 * scale * 0.6, 300 * scale * 0.62, 0.38); // E1: the halo drops one register - the figure, not its glow, carries the contrast
  ctx.save();
  if (settleSquash > 0) {
    ctx.translate(ex, groundY);
    ctx.scale(1 + 0.045 * settleSquash, 1 - 0.055 * settleSquash);
    ctx.translate(-ex, -groundY);
  }
  drawStickmanV2(ctx, ex, groundY, scale, t, {
    pose: p2,
    walkPhase,
    look,
    talk: speaking ? talkAt(beatT, wordTimes) : 0,
    scarf: true,
    faceScale: 1.2,
    wordTimes,
    wordTexts,
    beatT,
    hostBody: true,
    subject: true,
    figureTag: 'steward-statement',
    subjectGroup: g.beat.scene.sceneKey,
    pointAt: opts.pointAt,
    contact: opts.contact,
  }, 5);
  ctx.restore();
}

void POSES;

/**
 * D2 FIX (market review §2.1 — TEXT CLIPPED BY ITS OWN CARD): card titles
 * wrapped without measuring the wrapped HEIGHT against the card's remaining
 * bounds — "Run the scorecard with your attorney" wrapped and its second
 * line ran under the card's bottom edge. Measure-then-fit: the font
 * shrinks (to the label floor) until the wrapped block fits the height it
 * is given. The clip class dies at every beat, for every title length.
 */
export function fitTitleBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  maxH: number,
  size: number,
  weight: 400 | 500 | 600 | 700 | 800 | 900,
  family: string,
  floor = 34
): { lines: string[]; size: number; lh: number } {
  let s = size;
  for (;;) {
    setFont(ctx, s, weight, family);
    const ls = wrapText(ctx, text, maxW, s, weight);
    const lh = s * 1.18;
    if (ls.length * lh <= maxH || s <= floor) {
      return { lines: ls, size: s, lh };
    }
    s -= 2;
  }
}

function bg(g: SceneCtx): void {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? 'neutral';
  // F-08: the diagonal key beam drops out on quoteCard — FX never competes
  // with the film's densest text card.
  const noBeam = String(g.beat.scene.type ?? '') === 'quoteCard';
  paintBg(ctx, W, H, t, tone, { keyBeam: !noBeam });
  scenePlate(ctx, W, H, tone, 0.88, null, { furniture: false, keyBeam: !noBeam });
}

// ══════════════════════════════════════════════════════════════════════════════
// BIG TEXT — the hard-cut serif statement (the film's loudest frames)
// ══════════════════════════════════════════════════════════════════════════════
/** U7: whether a statement group rotates to the centered composition — the
 *  shared hash the scene drawer AND the director (caption rows) consume. */
export function bigTextCentered(sceneKey: string): boolean {
  return hashStr(String(sceneKey ?? '')) < 0.34;
}

export function bigTextScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  // MARKET-REVIEW FIX (BG-F1 — STATEMENT FRAMES CARRY THE SET): the shipped
  // bigText frames centered hero type over the bare room — three of the
  // film's ten thesis frames read as placeholder slides. The statement now
  // shares the frame with the film's own emblem column (a monumental,
  // low-alpha drawEmblem3D in the far column) and a warm diagonal light
  // shaft — depth objects that never compete with the type (alpha caps at
  // 0.30 / 0.10, both behind the text). Benchmark: the report's bigText
  // bare-field flaw + "premium is density-with-order" (§8).
  {
    const shaftA = 0.10 * clamp01(t / 600);
    ctx.save();
    ctx.globalAlpha = shaftA;
    const shaft = ctx.createLinearGradient(W * 0.30, 0, W * 0.78, H);
    shaft.addColorStop(0, rgba(PALETTE.goldDisplay, 0.0));
    shaft.addColorStop(0.5, rgba(PALETTE.goldDisplay, 0.55));
    shaft.addColorStop(1, rgba(PALETTE.goldDisplay, 0.0));
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(W * 0.40, 0);
    ctx.lineTo(W * 0.62, 0);
    ctx.lineTo(W * 0.86, H);
    ctx.lineTo(W * 0.52, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawEmblem3D(ctx, W * 0.845, H * 0.44, 205, 0.30 * clamp01(t / 700), t, false);
  }
  const lines = (s.lines as string[]) ?? [];
  const n = lines.length;
  const size = n >= 3 ? 84 : n === 2 ? 92 : 100;
  const lh = size * 1.24;
  // B1: the statement shifts into the content column; the Steward owns the
  // left third (the film's loudest frames gain the person saying them).
  // U7 (centered variant): ~1/3 of statement groups rotate to the centered
  // composition — the statement owns the top band, the steward presents it
  // from below. DESIGN CHOICE vs the report's 0.62H sketch: the ground sits
  // at 0.77H with a 1.05 rig because the engine's own laws (pill/feet D-02,
  // body-on-type) forbid a figure plating the block or the caption band.
  const centered = bigTextCentered(String(g.beat.scene.sceneKey ?? '')) && n <= 2; // U7 iterate: only 1-2 line statements rotate centered (3-line blocks leave no clean band between type and caption)
  const centerX = centered ? W * 0.5 : W * 0.60;

  // U2 (Frame Audit S2 — FIT EVERY HERO LINE TO THE FRAME): the fixed size
  // let long serif statements clip off BOTH frame edges (7:00 "…s judgmen",
  // 11:30 "…d plan collects structu…", 3:50 "…Uncurrent." overflow zone).
  // Every line now measures and shrinks to the usable column bound
  // (W*0.72 centered at 0.60W — steward's third stays clear), floor 44px.
  const fitSize = (ln: string, base: number): number => {
    let fs = base;
    setFont(ctx, fs, 800, FONT_DISPLAY);
    // F18 FIX (visual review — THE STATEMENT/EMBLEM COLLISION): the
    // non-centered band (W*0.72 from the content column) let the gold
    // statement line run INTO the emblem column's slabs — "unfinished."
    // printed over the gold books (review frame 455s, Medium). The band
    // now ends ~60px short of the emblem's left face (emblem centered at
    // 0.845W): left-anchored statements wrap earlier instead of sharing
    // pixels with the prop. Benchmark: "no overlaps … every frame has one
    // clear focal point" (review Part 1 roles 9/10).
    const maxW = centered
      ? W * 0.60 - 140 // F18 fix-3 (456s, reviewer round 2): the emblem's foot books reach ~1475 — the 0.62-band's right edge (1495) still shared pixels with them. 0.60-140 ends at ~1396, 79px clear.
      : W * 0.46 - 120; // F18: band centers at 0.60W — its right edge now ends ~60px short of the emblem's left face (0.845W)
    while (ctx.measureText(ln).width > maxW && fs > 52) {
      // C2 (Frame Audit): the 3-line fit floor lifts 44 → 52 — long statements
      // no longer fall from hero (84-100px) to body register mid-film.
      // Benchmark: the report's R6 ladder (body 36 is for LABELS, not hero
      // statements; 52 keeps 3-line beats above the label band).
      fs -= 2;
      setFont(ctx, fs, 800, FONT_DISPLAY);
    }
    return fs;
  };
  const lineSizes = lines.map((ln) => fitSize(ln, size));
  const lineHeights = lineSizes.map((fs) => fs * 1.24);
  const totalH = lineHeights.reduce((a, b) => a + b, 0);
  const startY = (centered ? H * 0.28 : H / 2) - totalH / 2 + lineHeights[0] * 0.5 + 10; // U7: top-anchored band
  const yOf = (i: number): number => startY + lineHeights.slice(0, i).reduce((a, b) => a + b, 0);

  // C3 (HERO FOLLOW-THROUGH): the statement slam gains a REAL drop-in
  // (34px at the blockTravel register), a 9% overshoot (the old 5% was
  // sub-perceptual at the twin), and heroImpact replaces the discarded
  // microShake call — the landing fires ring + debris + a real 14px hero
  // shake the type translates with, instead of a no-op.
  const landT = (n - 1) * 240 + 160;
  // U-8e: the ring suppresses on 3+ line blocks (an oval around a paragraph
  // reads as a decorative accident); 1-2 line slams keep the full event.
  const slamShake = heroImpact(ctx, centerX, yOf(n - 1), t, landT, { r: 340, debris: 10, ring: n <= 2 });

  lines.forEach((ln, i) => {
    // D5: the statement starts arriving at t=0 (a 380ms fade-in) — the
    // group's first frame already carries the arriving line.
    const la = clamp01((t - i * 170) / 200); // U-6b + F19: 240 → 170ms pitch — the statement commits while the dolly releases (no buffering read)
    if (la <= 0) return;
    const sizeI = lineSizes[i];
    // the slam — a scale drop with an easeOutBack settle at the hero register
    const sc = 1 + (1 - easeOutBack(clamp01((t - i * 240) / 520))) * 0.09;
    // the wind-up: every line drops IN from 22px above — the drop SETTLES
    // inside 300ms, before the line reaches full alpha, so the arriving
    // line never rises through the previous line's descenders (the 34px
    // first cut overlapped at the 2-line slams)
    const drop = (1 - easeOutCubic(clamp01((t - i * 240) / 300))) * -22;
    // 456s-fix (reviewer rounds 2-3): the 52px fit floor stops shrinking
    // before long statements FIT the band — the overflow ran into the
    // emblem's foot books ("unfini[shed]"). The line shifts LEFT so its
    // measured right edge clears the books (~1490); the underline and the
    // accent re-strike follow the same shifted center.
    const lw0 = ((): number => { setFont(ctx, sizeI, 800, FONT_DISPLAY); return ctx.measureText(ln).width; })();
    const cxLine = Math.min(centerX, 1490 - lw0 / 2);
    ctx.save();
    ctx.globalAlpha = la;
    ctx.translate(cxLine + slamShake.dx, yOf(i) + drop + slamShake.dy);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    setFont(ctx, sizeI, 800, FONT_DISPLAY);
    ctx.fillStyle = i === n - 1 && n > 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.fillText(ln, 0, 0);
    // U-01: the guard reads TRUE rects — the registered band was the full
    // 0.72W column even when the centered line's glyphs ended sooner, so
    // the steward's cleared point hand registered as overlap. Register the
    // measured line width instead.
    {
      registerText(`bigText:${i}`, cxLine - lw0 / 2, yOf(i) - sizeI, lw0, sizeI * 1.3);
      // B-01 (round 2): the steward's point-at-type verb is the DESIGNED
      // presentation contact (cleared point — the fingertip parks 56-76px
      // clear of the glyphs, verified readable) — declare the word rects
      // so the bbox-level figure-on-text QC exempts the designed verb.
      declareHostContact(`bigText:${i}`);
    }
    ctx.restore();
  });
  declareOnScreenHeadline(lines.join(' '));

  // the underline sweep — the statement's gold rule (the follow-through's
  // settle beat, drawn after the shake's decay window)
  const ua = clamp01((t - landT - 120) / 500);
  if (ua > 0 && !centered) { // U7: the underline skips the centered groups (the steward's crown owns that band)
    const uw = Math.min(560, W * 0.36) * easeOutCubic(ua);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // the underline follows the last line's shifted center (456s-fix)
    const lastLw = ((): number => { setFont(ctx, lineSizes[n - 1], 800, FONT_DISPLAY); return ctx.measureText(lines[n - 1]).width; })();
    const cxLast = Math.min(centerX, 1490 - lastLw / 2);
    ctx.moveTo(cxLast - uw / 2, yOf(n - 1) + 52); // F10: 64 -> 52 — clears the steward's halo on 3-line statements
    ctx.lineTo(cxLast + uw / 2, yOf(n - 1) + 52);
    ctx.stroke();
  }

  // U6 (audit Part 3 — THE PAYOFF STAMP): a beat may carry `stamp: 'TEXT'` —
  // the NO EVIDENCE stamp grammar reuses at the film's big payoffs, so every
  // ~90s lands a screenshot-grade frame. Pops with the stampCard arrival
  // (popIn + microShake), rides top-right inside the data zone.
  const stampText = String(s.stamp ?? '');
  if (stampText) {
    const sa = popIn(t - 240, 520); // 240ms arrival delay after the lines land
    if (sa.a > 0) {
      ctx.save();
      ctx.globalAlpha = sa.a;
      ctx.translate(W * 0.845, H * 0.155);
      ctx.rotate(-0.055);
      microShake(t, 240, 4);
      setFont(ctx, 46, 900, FONT_DISPLAY);
      const sw = ctx.measureText(stampText.toUpperCase()).width + 64;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
      ctx.lineWidth = 4;
      roundRect(ctx, -sw / 2, -34, sw, 68, 10);
      ctx.stroke();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 2;
      roundRect(ctx, -sw / 2 + 8, -26, sw - 16, 52, 7);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = 'center';
      ctx.fillText(stampText.toUpperCase(), 0, 14);
      ctx.restore();
    }
  }

  // B1 — the Steward beside the statement, cleared point at the type block.
  // U3: the beat's gesture/entrance ride through (pe-close = 'hurry').
  // U-8h (this review): 1.45 → 1.7 — beside 84-100px serif the 1.45 rig read
  // as a bystander; at 1.7 the person carries the beat he is voicing.
  // U7: the centered groups stage the steward BELOW the statement (same
  // contact verb, rotated composition); standard groups keep the left third.
  stewardText(g, centered ? W * 0.36 : W * 0.152, {
    // F-07 (VFX review): the centered figure rises 1.12 -> 1.5 and anchors
    // in the lower third at 0.36W — a presenter beside the statement, not a
    // stamp under it. Head top clears the text band by ~20px; feet clear the
    // 1-row caption pill (864) with the ground at 0.745H. Benchmark: the
    // report's bigText flaw — premium statements humanize, not decorate.
    scale: centered ? 1.5 : 1.7,
    groundY: centered ? H * 0.745 : H * 0.72,
    look: centered ? 0.5 : 0.72,
    gesture: (s.gesture as string) ?? undefined,
    entrance: (s.entrance as string) ?? undefined,
    pointAt: centered ? {
      // 230/314/1118s-fix: the band-spanning rect contained the steward's
      // own shoulder (he stands below the statement), so the boundary snap
      // threw the arm 385px to the band's far edge — the fold-across-the-
      // chest read + a pose-law fatal on every centered statement. The
      // target is now a slim band at the last line's left edge, beside his
      // head: an honest presenting arm, fingertip at the type's opening.
      x: W * 0.36 + 30, y: yOf(n - 1) - size * 0.9,
      w: 240, h: size * 1.3, hand: 'point' as const,
    } : {
      // U-01: the fingertip aims beside the LONGEST line's left edge — a
      // fixed 560px offset landed the hand ON the wide statement lines.
      x: Math.min(centerX - 560, centerX - Math.max(...lineSizes.map((fs, i) => {
        setFont(ctx, fs, 800, FONT_DISPLAY);
        return ctx.measureText(lines[i]).width / 2;
      })) - 130),
      y: yOf(n - 1) - size * 0.8,
      w: 1120,
      h: size * 1.4,
      hand: 'point',
    },
  });

  // U4/F-S11 (market review — LIFE ON HOLDS) + R7/S6 (creative audit):
  // statement holds fire the scheduler's accent events as IN-TYPE events —
  // the underline re-draws under the live line (460ms sweep, decaying). The
  // shipped gold rings printed ACROSS the serif lines (verified 5:55); a
  // content event on the type's own furniture never touches the words.
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== 'accent-swap' && nb.kind !== 'take' && nb.kind !== 'prop') continue;
    const dt = g.t - nb.at;
    if (dt <= 0 || dt >= 460) continue;
    const pr = clamp01(dt / 440);
    const lw = ctx.measureText(lines[n - 1]).width;
    const cxRe = Math.min(centerX, 1490 - lw / 2); // follows the 456s line shift
    ctx.save();
    ctx.globalAlpha = (1 - pr * 0.55) * 0.9;
    ctx.strokeStyle = PALETTE.goldDisplay;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cxRe - lw / 2, yOf(n - 1) + size * 0.62);
    ctx.lineTo(cxRe - lw / 2 + lw * pr, yOf(n - 1) + size * 0.62);
    ctx.stroke();
    ctx.restore();
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// STAMP CARD — the wax-seal slam (NO EVIDENCE · IT SHIPS UPDATES)
// ══════════════════════════════════════════════════════════════════════════════
export function stampCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const stamp = String(s.stamp ?? 'STAMPED');
  const sub = String(s.sub ?? '');
  const dataChip = s.dataChip as { big: string; label: string } | undefined;
  const tone = (s.tone as string) ?? 'gold';

  // the stamp — a rotated double-rule plate slamming down
  // B1: the plate shifts into the content column; the Steward presents it.
  const p = clamp01(t / 560);
  const sc = 1.5 - 0.5 * easeOutBack(p);
  const rot = -0.10 + hash01(3) * 0.05;
  const main = tone === 'down' ? PALETTE.down : PALETTE.gold;
  const cx = W * 0.58, cy = H * 0.40;

  // the slam events — C3: the wax-seal slam fires the REAL hero register:
  // ring + debris + a 14px shake the PLATE translates with (the old call
  // discarded microShake's offset — a silent no-op), plus a secondary
  // settle bounce (the plate re-lifts 1.5% at +220ms and re-seats).
  const slamShake = heroImpact(ctx, cx, cy, t, 340, { r: 320, debris: 9, col: main });
  const bounce = t > 560 && t < 860 ? Math.sin(((t - 560) / 300) * Math.PI) * 0.015 : 0;
  ctx.save();
  ctx.translate(slamShake.dx, slamShake.dy);
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(sc * (1 + bounce), sc * (1 + bounce * 0.6));
  ctx.globalAlpha = clamp01(t / 240);
  // the outer rule
  setFont(ctx, 108, 900, FONT_DISPLAY);
  const tw = ctx.measureText(stamp).width;
  const pw = tw + 150, ph = 190;
  ctx.strokeStyle = rgba(main, 0.95);
  ctx.lineWidth = 6;
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 18);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  roundRect(ctx, -pw / 2 + 16, -ph / 2 + 16, pw - 32, ph - 32, 12);
  ctx.stroke();
  // the word
  ctx.fillStyle = main;
  ctx.textAlign = 'center';
  ctx.fillText(stamp, 0, 38);
  registerText('stamp', cx - pw / 2, cy - ph / 2, pw, ph);
  ctx.restore();

  // the sub line
  // MARKET-REVIEW FIX (THE LEFT-EDGE CLIP, 335s): the fitted serif band
  // clamped only the RIGHT edge (1396), so any sub wider than ~1396px drew
  // from off-screen LEFT mid-word. F-04 (round 2 — THE SUB BEHIND THE BODY):
  // the single-line shrink still produced a ~1056px band whose left edge ran
  // behind the presenter ("The 7" hidden). The sub now WRAPS to <=2 lines at
  // a 0.42W reading band (44px with a per-line shrink floor 30), centered at
  // 0.58W; BOTH line rects register so the collision sweep sees the block,
  // and SUB_LEFT derives from the wrapped block's width (the narrower block
  // pushes the steward corridor right, clear of the text).
  const subFit = ((): { lines: string[]; fs: number; w: number } | null => {
    if (!sub) return null;
    let fs = 44;
    setFont(ctx, fs, 500, FONT_UI);
    let lines = wrapText(ctx, sub, W * 0.42, fs, 500).slice(0, 2);
    while (fs > 30 && lines.some((l) => ctx.measureText(l).width > W * 0.42)) {
      fs -= 2;
      setFont(ctx, fs, 500, FONT_UI);
      lines = wrapText(ctx, sub, W * 0.42, fs, 500).slice(0, 2);
    }
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width));
    return { lines, fs, w };
  })();
  if (sub && subFit) {
    const sa = clamp01((t - 620) / 450);
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha = sa;
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'center';
      const pitch = subFit.fs * 1.24;
      subFit.lines.forEach((ln, li) => {
        const ly = H * 0.585 + li * pitch;
        setFont(ctx, subFit.fs, 500, FONT_UI);
        ctx.fillText(ln, W * 0.58, ly);
        const lw = ctx.measureText(ln).width;
        registerText('stampSub', W * 0.58 - lw / 2 - 12, ly - subFit.fs, lw + 24, subFit.fs * 1.4);
      });
      ctx.restore();
    }
  }
  // C3 (Frame Audit — THE WALK CORRIDOR): the approach clamps to the sub
  // line's left edge minus a 190px body allowance, so the figure's column
  // never crosses the reading line at any stamp width. Pure function of
  // the measured sub — no manual tuning. Benchmark: "text never under the
  // body" (the film's own U4 rule). Hoisted above the data chip so the
  // chip's left-edge clamp can use the corridor (B-01 round 2).
  const SUB_LEFT = W * 0.58 - (subFit ? subFit.w / 2 : 0);
  const stewardMark = Math.min(cx - pw / 2 - 130, SUB_LEFT - 190);
  // the data chip
  if (dataChip) {
    const a = clamp01((t - 900) / 420);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const label = `${dataChip.big} — ${dataChip.label}`;
      // F25: the chip centers under the sub line. B-01 round 2: with the
      // WRAPPED sub the steward corridor moved right (SUB_LEFT - 190), and
      // a long chip label (~900px at 32px) ran its left edge back UNDER the
      // figure's feet band (fig-text chipText:1987 @333s). The chip now
      // shrinks (32 -> 24 floor) until its right edge clears the frame-safe
      // 1706 line, then clamps its LEFT edge right of the steward corridor
      // (stewardMark + 180) — the pill can never share a column with the
      // figure, at any label length.
      let cSize = 32;
      let cw2 = chipWidth(ctx, label, { size: cSize, padX: 22 });
      let cxA = Math.max(W * 0.58 - cw2 / 2, stewardMark + 280);
      while (cSize > 24 && cxA + cw2 > 1710) {
        cSize -= 2;
        cw2 = chipWidth(ctx, label, { size: cSize, padX: 22 });
        cxA = Math.max(W * 0.58 - cw2 / 2, stewardMark + 280);
      }
      chip(ctx, label, cxA, H * 0.66, { size: cSize, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.5) });
      ctx.restore();
    }
  }
  declareOnScreenHeadline(stamp);
  // B-01 (round 2): the steward's aim verb parks the fingertip beside the
  // plate's mid-left edge (74px clear of the plate rect, glyphs readable —
  // verified 335s crop) — the bbox-vs-plate graze is the DESIGNED contact.
  declareHostContact('stamp');

  // D10 (Frame Audit — THE NOTIONAL POINT): the steward no longer parks at
  // 0.155W pointing across ~500px of empty field. He WALKS to the plate's
  // left edge (one stride, after the slam settles) and the fingertip lands
  // ON the plate's lower-left corner — the plate zone he can physically
  // reach at the 1.45 working rig.
  // C3 (Frame Audit — THE WALK CORRIDOR): the approach clamps to the sub
  // line's left edge minus a 190px body allowance, so the figure's column
  // never crosses the reading line at any stamp width. Pure function of
  // the measured sub — no manual tuning. Benchmark: "text never under the
  // body" (the film's own U4 rule).
  stewardText(g, stewardMark, {
    scale: 1.7, // A10: the working register (was 1.45)
    groundY: H * 0.72,
    look: 0.72,
    // U3: the beat's gesture rides through (pe-myth2 = facepalm — the
    // dismay body, not a presenting smile, on the myth-debunk beat).
    gesture: (s.gesture as string) ?? undefined,
    walkFrom: g.sceneT < 1400 ? Math.max(W * 0.06, stewardMark - W * 0.16) : undefined, // F-S5: one walk per RUN
    walkMs: 950,
    // 337s-fix (reviewer round 1): the touch band's lower half reached
    // into the sub line's zone — the mitt parked on its first word. The
    // target is the plate's mid-left edge, clear of the reading line.
    pointAt: { x: Math.min(cx - pw / 2 - 74, stewardMark + 320), y: cy - 20, w: 60, h: 40, touch: true, hand: 'point' },
  });

  // U4/F-S11 + R7/S6 (creative audit): stamp holds fire the accent events
  // as a BORDER FLASH on the plate itself — the shipped rings crossed the
  // chains/label zone and read as decoration over the set piece.
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== 'accent-swap' && nb.kind !== 'take' && nb.kind !== 'prop') continue;
    const dt = g.t - nb.at;
    if (dt <= 0 || dt >= 420) continue;
    const pr = clamp01(dt / 400);
    ctx.save();
    ctx.globalAlpha = (1 - pr) * 0.85;
    ctx.strokeStyle = PALETTE.goldDisplay;
    ctx.lineWidth = 5;
    roundRect(ctx, cx - pw / 2 - 12, cy - ph / 2 - 12, pw + 24, ph + 24, 18);
    ctx.stroke();
    ctx.restore();
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// QUOTE CARD — the editorial pull-quote (citations as design)
// ══════════════════════════════════════════════════════════════════════════════
export function quoteCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const lines = (s.lines as string[]) ?? [];
  const kicker = String(s.kicker ?? '');
  const icon = String(s.icon ?? 'quote');

  // the full-bleed paper band — one deep panel the quote lives on
  // B1: the panel shifts into the content column; the Steward presents it.
  const by = H * 0.235, bh = H * 0.46; // F8: panel bottom 0.755H -> 0.695H — a clean gutter above the caption band
  // F11: the quote no longer opens on dead air — the panel arrives with the
  // sentence (360ms from t=40, was a 640ms slide the audit measured as ~1.5s
  // of near-empty frame). Benchmark: content arrives WITH the voice.
  // U-6b (this review): 360 → 220ms, travel 34 → 30 — the panel commits in
  // ~7 frames; the beat's first 150ms frame shows the panel ≥ 50% landed.
  const sup = slideUp(t - 40, 220, 30);
  ctx.save();
  ctx.globalAlpha = sup.a;
  ctx.translate(0, sup.dy);
  ctx.fillStyle = 'rgba(26,35,52,0.92)';
  roundRect(ctx, W * 0.275, by, W * 0.645, bh, 24);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
  ctx.lineWidth = 2;
  roundRect(ctx, W * 0.275, by, W * 0.645, bh, 24);
  ctx.stroke();
  // the lit top edge
  const lit = ctx.createLinearGradient(0, by, 0, by + 70);
  lit.addColorStop(0, rgba('#FFFFFF', 0.06));
  lit.addColorStop(1, rgba('#FFFFFF', 0));
  ctx.fillStyle = lit;
  roundRect(ctx, W * 0.275, by, W * 0.645, 70, 24);
  ctx.fill();
  ctx.restore();

  // the breathing ghost quotation mark
  const qa = clamp01(t / 700) * 0.16;
  ctx.save();
  ctx.globalAlpha = qa * (0.9 + Math.sin(t / 3400) * 0.1);
  setFont(ctx, 340, 900, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDisplay;
  ctx.fillText('\u201c', W * 0.295, by + 300);
  ctx.restore();

  // U7 / FLAW-11 class (visual audit — LONG-HOLD SECOND ARRIVAL): quote
  // beats run up to ~20s on one layout. seamArrival grants ONE mid-hold
  // content event at ~55% of the beat — ring + sparkles on the panel
  // (keyed to beatT: the group clock resets at resplits, the beat clock
  // does not, so the event fires exactly once, wherever the seam falls).
  {
    // R7/S6 (creative audit): the mid-hold arrival draws the panel's gold
    // pull-bar re-sweep (edge furniture, never over the quote text).
    const beatDur = g.beatDurMs;
    const arrivalAt = seamArrival(String(g.beat.scene.sceneKey), beatDur, Number.POSITIVE_INFINITY);
    const dt = g.beatT - arrivalAt;
    if (dt > 0 && dt < 460) {
      const pr = clamp01(dt / 440);
      ctx.save();
      ctx.globalAlpha = 1 - pr * 0.5;
      ctx.strokeStyle = PALETTE.goldDisplay;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(W * 0.275 + 14, by + 44);
      ctx.lineTo(W * 0.275 + 14, by + 44 + (bh - 88) * pr);
      ctx.stroke();
      ctx.restore();
    }
  }

  // the kicker
  if (kicker) {
    const ka = clamp01((t - 200) / 380);
    ctx.save();
    ctx.globalAlpha = ka;
    setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = 'left';
    ctx.fillText(kicker.toUpperCase(), W * 0.34, by + 96);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.34 - 26, by + 86);
    ctx.lineTo(W * 0.34 - 8, by + 86);
    ctx.stroke();
    ctx.restore();
  }

  // the quote lines — Playfair with the pull-bar drawing on
  // D6 (Frame Audit — THE CLIPPED PULL-QUOTE): lines measured against the
  // panel's text bound (0.55W from the 0.345W start) and shrunk to fit —
  // the old fixed 56px ran 'trustees, terms, fu…' past the card edge.
  const quoteBound = W * 0.55;
  const fitQuote = (ln: string): number => {
    let fs = 56;
    setFont(ctx, fs, 700, FONT_DISPLAY);
    while (ctx.measureText(ln).width > quoteBound && fs > 40) {
      fs -= 2;
      setFont(ctx, fs, 700, FONT_DISPLAY);
    }
    return fs;
  };
  // F-S10 (market review): the line PITCH fits the quote — the fixed 76px
  // pitch ran a 5-line quote's tail past the panel bottom into the caption
  // band. Long quotes compress pitch + lift the start; short keep the air.
  const qPitch = lines.length >= 5 ? 60 : lines.length === 4 ? 68 : 76;
  const qStart = by + (lines.length >= 4 ? 178 : 200);
  lines.forEach((ln, i) => {
    // F11 round-2: the TEXT enters with the panel now (160ms + 160ms stagger,
    // 300ms fade — was 380ms + 260ms stagger, which kept the panel empty for
    // ~0.8s after it landed: the dead air the panel-entrance fix alone missed).
    const la = clamp01((t - 160 - i * 160) / 300);
    if (la <= 0) return;
    const qFs = fitQuote(ln);
    ctx.save();
    ctx.globalAlpha = la;
    setFont(ctx, qFs, 700, FONT_DISPLAY);
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.textAlign = 'left';
    ctx.fillText(ln, W * 0.345, qStart + i * qPitch);
    registerText(`quote:${i}`, W * 0.34, qStart - 40 + i * qPitch, W * 0.52, 64);
    ctx.restore();
  });
  declareOnScreenHeadline(lines.join(' '));

  // the pull-quote bar — draws top→bottom on the left edge
  const barH = (lines.length * qPitch + 40) * clamp01((t - 300) / 700);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W * 0.325, by + 150);
  ctx.lineTo(W * 0.325, by + 150 + barH);
  ctx.stroke();

  // the icon stamp — shield / asterisk / quote glyph in a ring
  const ia = clamp01((t - 900) / 400);
  if (ia > 0) {
    ctx.save();
    ctx.globalAlpha = ia;
    const ix = W * 0.325 + 8, iy = by + bh - 74;
    ctx.beginPath();
    ctx.arc(ix, iy, 30, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = 'center';
    if (icon === 'shield') {
      ctx.beginPath();
      ctx.moveTo(ix - 11, iy - 10);
      ctx.lineTo(ix + 11, iy - 10);
      ctx.lineTo(ix + 11, iy + 2);
      ctx.quadraticCurveTo(ix, iy + 14, ix - 11, iy + 2);
      ctx.closePath();
      ctx.fill();
    } else if (icon === 'asterisk') {
      ctx.strokeStyle = PALETTE.goldInk;
      ctx.lineWidth = 4;
      for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        ctx.beginPath();
        ctx.moveTo(ix - Math.cos(a) * 11, iy - Math.sin(a) * 11);
        ctx.lineTo(ix + Math.cos(a) * 11, iy + Math.sin(a) * 11);
        ctx.stroke();
      }
    } else {
      setFont(ctx, 44, 900, FONT_DISPLAY);
      ctx.fillText('\u201d', ix, iy + 14);
    }
    ctx.restore();
  }

  // U-7 (this review — THE PACING CONSUMER): the quote card's long holds
  // (the 20s grace beat) previously fired nothing at their scheduled slots.
  // The ring marks the quote panel (the scene's hero object) at every
  // accent/take/prop slot; verb-swap rides the steward's gesture rotation.
  // R7/S6 (creative audit): every scheduled slot draws the pull-bar sweep
  // on the panel's own edge — content furniture, never a circle over words.
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    const dt = g.t - nb.at;
    if (dt <= 0 || dt >= 460) continue;
    const pr = clamp01(dt / 440);
    ctx.save();
    ctx.globalAlpha = 1 - pr * 0.5;
    ctx.strokeStyle = nb.kind === 'take' ? PALETTE.gold : PALETTE.goldDisplay;
    ctx.lineWidth = nb.kind === 'take' ? 10 : 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.275 + 14, by + 44 + (bh - 88) * pr);
    ctx.lineTo(W * 0.275 + 14, by + 44 + (bh - 88) * Math.min(1, pr + 0.18));
    ctx.stroke();
    ctx.restore();
  }

  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);

  // B1 — the Steward beside the quote panel (cleared point at its edge).
  // U3: the beat's gesture/entrance props ride through (hurry = fast stride).
  stewardText(g, W * 0.152, { // U-01: cleared the line-2 graze
    scale: 1.7, // A10: the working register (was 1.45)
    groundY: H * 0.72,
    look: 0.72,
    gesture: (s.gesture as string) ?? undefined,
    entrance: (s.entrance as string) ?? undefined,
    pointAt: { x: W * 0.275, y: by, w: 70, h: bh, hand: 'point' },
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// SCORECARD — the five-layer test (the save-worthy frame)
// ══════════════════════════════════════════════════════════════════════════════
const LAYERS = [
  // FLAW-6 (visual audit — THE SAVE FRAME IS A SCREENSHOT): the two-line
  // descriptions made the save frame a text wall at 320px and the active
  // row's second line crossed its plate's bottom edge. Each layer carries
  // ONE short verdict line — the name names it, the line prices it, the
  // detail lives in the voice (the script's VO is unchanged).
  { n: 1, name: 'Documents', desc: 'signed, funded, and current' },
  { n: 2, name: 'People', desc: 'an apprenticeship, not a lecture' },
  { n: 3, name: 'Governance', desc: 'decisions named — a dispute path' },
  { n: 4, name: 'Tax architecture', desc: 'every structure priced' },
  { n: 5, name: 'Rhythm', desc: 'reviewed in the last 12 months' },
];

/** U-7/F-2.14.1 — the per-layer glyphs (document / person / council /
 *  calculator / calendar). One ink-line vocabulary, gold register, drawn at
 *  the active row's right end as its content event. Pure f(t) via alpha. */
function drawLayerIcon(ctx: CanvasRenderingContext2D, kind: number, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.strokeStyle = PALETTE.goldInk;
  ctx.fillStyle = PALETTE.goldInk;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const h = s / 2;
  ctx.beginPath();
  if (kind === 0) {
    // document — page + three text lines
    ctx.rect(cx - h * 0.7, cy - h, h * 1.4, h * 2);
    ctx.stroke();
    for (const dy of [-h * 0.45, 0, h * 0.45]) {
      ctx.beginPath();
      ctx.moveTo(cx - h * 0.4, cy + dy);
      ctx.lineTo(cx + h * 0.4, cy + dy);
      ctx.stroke();
    }
  } else if (kind === 1) {
    // person — head + shoulders
    ctx.arc(cx, cy - h * 0.45, h * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + h * 0.9, h * 0.85, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (kind === 2) {
    // council — three seats behind a table line
    for (const dx of [-h * 0.7, 0, h * 0.7]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - h * 0.45, h * 0.38, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - h, cy + h * 0.5);
    ctx.lineTo(cx + h, cy + h * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - h * 0.8, cy + h * 0.5);
    ctx.lineTo(cx - h * 0.8, cy + h);
    ctx.moveTo(cx + h * 0.8, cy + h * 0.5);
    ctx.lineTo(cx + h * 0.8, cy + h);
    ctx.stroke();
  } else if (kind === 3) {
    // calculator — body + screen + key dots
    ctx.rect(cx - h * 0.65, cy - h, h * 1.3, h * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(cx - h * 0.42, cy - h * 0.72, h * 0.84, h * 0.5);
    ctx.stroke();
    for (const dy of [-0.1, 0.35, 0.8]) {
      for (const dx of [-0.38, 0, 0.38]) {
        ctx.beginPath();
        ctx.arc(cx + dx * h, cy + dy * h, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // calendar — body, binding tabs, a marked day
    ctx.rect(cx - h * 0.75, cy - h * 0.7, h * 1.5, h * 1.6);
    ctx.stroke();
    for (const dx of [-h * 0.35, h * 0.35]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - h * 0.95);
      ctx.lineTo(cx + dx, cy - h * 0.5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - h * 0.75, cy - h * 0.25);
    ctx.lineTo(cx + h * 0.75, cy - h * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + h * 0.3, cy + h * 0.45, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function scorecardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const ct = g.sceneT; // U-KIT3 (review F-03): the ledger builds ONCE per run — beat-local clocks re-ran the row entrances at every focus beat
  const focus = typeof s.focus === 'number' ? (s.focus as number) : -1;

  // the header — the ledger title
  ctx.save();
  ctx.globalAlpha = clamp01(t / 360);
  setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  ctx.fillText('THE FIVE-LAYER TEST', W * 0.285, H * 0.135);
  // the "screenshot this" chip — F-ST1 (market review): gated fade-in, no
  // full-alpha pop at t=0 (the chip used to land before the frame did).
  // REVIEW FIX MG-1 (round 2): on the focus-4 beat the verdict line owns
  // the header row alone — the measured truth (1062s) was the verdict
  // overprinting BOTH the brand chip and the SAVE chip no matter which
  // gutter it right-aligned to (760px + 520px cannot share 1780px with
  // the brand block). The verdict takes the row; the chip stands down
  // (its counsel message IS the verdict's copy on this beat).
  if (focus >= 0 && focus !== 4) {
    const chipA = clamp01((ct - 500) / 380); // U-KIT3
    if (chipA > 0) {
      ctx.save();
      ctx.globalAlpha *= chipA;
      // F-SR2 (market review): the chip lifts to the top band on focus
      // beats — it used to share the 0.112H row with the focus-4 verdict
      // line's glyph band (x 1190-1450 vs the verdict's 860-1560 span).
      // B1/U7 fix: quiet gold plate replaces the SCREENSHOT THIS tag
      // (same slot, muted border, counsel-first copy — the report's U7).
      chip(ctx, 'SAVE THIS — RUN IT WITH COUNSEL', W * 0.545, H * 0.062, { size: 30, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.32) }); // U-01: 140px right-edge margin (camera-proof)
      ctx.restore();
    }
  }
  ctx.restore();

  // the five rows — the ledger
  // B1: the ledger shifts into the content column; the Steward owns the
  // left third and touches the ACTIVE layer (the save frame gains the
  // person running the test).
  // D3 FIX (THE CAPTION WINS ON THE SAVE FRAME): the active rows ran a
  // 124px pitch — row 5's desc lines landed at y ≈ 804, INSIDE the caption
  // band (800+), and the karaoke pill plated the save frame's last row.
  // The ledger compacts (pitch 124 → 108, active internals tightened) so
  // all five rows + desc end ~70px ABOVE the caption zone; nothing in the
  // film's designed save frame ever fights the captions again.
  // C1 (Frame Audit): ledger pitch 108 → 116 (row 108/104 + gap 8) — the
  // save-frame's rows breathe; all five rows + desc still end above the
  // caption band (178 + 5×116 + 76 = 834 < 906 pill top). Benchmark: the
  // report's R6 law and the film's own D3 caption-guard bound.
  // F-SR3 (market review): pitch 122/118 → 114/112 — row 5's plate bottom
  // lands ≈778px, clear of the 800px caption law (the shipped 122 put
  // row 5's second desc line at ~810). Two 38px desc lines still fit:
  // name 34-40px + desc ride tighter internals.
  const rowH = focus >= 0 ? 114 : 112;
  const rowGap = 8;
  const topY = H * 0.165;
  const lw = W * 0.62;
  // S14a (creative audit): the per-focus anchor shift RETIRED — the shipped
  // ±3.5%W jump re-framed the whole ledger on every focus beat, reading as
  // layout instability on the frame viewers are told to screenshot. The
  // ledger holds ONE anchor; the visible-change duty stays with the per-row
  // meter, glyph and verdict events (consistency beats variety).
  const lx = W * 0.285;

  // F-05 / U-05 (VFX review — THE 75-SECOND HOLD): the save-frame's ledger
  // gains an eased ±18px truck at the row-3 and row-5 focus boundaries — a
  // 2.4s sine pulse (rise, settle, return) that reads as a camera reframe
  // glance, not the S14a anchor jump. The registered row rects ride the
  // same offset so the collision guard stays honest. Benchmark: MrBeast
  // doctrine — re-engagement beats through the middle; Galloway — every
  // 15s interval has a purpose.
  let truckX = 0;
  if (focus === 2 || focus === 4) {
    truckX = (focus === 2 ? 18 : -18) * Math.sin(Math.PI * clamp01(t / 2400));
  }
  // MARKET-REVIEW FIX (AD-F3/AN-F2 — THE 86s SAVE FRAME GETS CAMERA
  // GRAMMAR): every focus beat now pushes in 4.5% around the ACTIVE row
  // (eased over the first 700ms of the beat, held) — the save frame cycles
  // five framings instead of holding one anchor, and each push is a real
  // composition change measurable between frames. Benchmark: the report's
  // U1 pacing governor (sub-shot variants) + the visible-change law. The
  // push pivots on the active row's centre so the narrated layer reads
  // first; the 1.045 cap keeps every row clear of the 800px caption law
  // (row 5's plate bottom 780 -> ~783 at the deepest push, still < 790).
  const rowCy = focus >= 0
    ? topY + focus * (rowH + rowGap) + rowH / 2
    : topY + 2 * (rowH + rowGap);
  const pushS = focus >= 0 ? 1 + 0.045 * easeInOutSine(clamp01(t / 700)) : 1;
  // rect transform helper: the registered row rects ride the same push so
  // the collision guard stays honest (they registered pre-transform coords).
  const pushPt = (x: number, y: number): [number, number] =>
    [W / 2 + (x - W / 2) * pushS, rowCy + (y - rowCy) * pushS];
  ctx.save();
  ctx.translate(W / 2, rowCy);
  ctx.scale(pushS, pushS);
  ctx.translate(-W / 2, -rowCy);
  ctx.translate(truckX, 0);
  LAYERS.forEach((layer, i) => {
    const ra = clamp01((ct - 200 - i * 200) / 380); // U-KIT3: run clock — rows never re-animate mid-run
    if (ra <= 0) return;
    const y = topY + i * (rowH + rowGap);
    const active = i === focus;
    const passed = focus < 0 ? false : i < focus; // U-KIT4 (review F-15): the check fires only AFTER a layer completes — the narrated row is active, not passed
    const sup = slideUp(ct - 200 - i * 200, 520, 28);
    ctx.save();
    ctx.globalAlpha = ra * sup.a;
    ctx.translate(0, sup.dy);
    // the row plate — the active row lifts and brightens
    ctx.fillStyle = active
      ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.26)
      : passed ? 'rgba(38,50,74,0.85)' : 'rgba(30,40,60,0.72)';
    roundRect(ctx, lx, y, lw, rowH, 14);
    ctx.fill();
    ctx.strokeStyle = active
      ? rgba(PALETTE.goldDisplay, 0.85)
      : passed ? rgba(PALETTE.gold, 0.4) : rgba(PALETTE.cardBorder, 0.7);
    ctx.lineWidth = active ? 3 : 1.6;
    roundRect(ctx, lx, y, lw, rowH, 14);
    ctx.stroke();
    // the numeral — a serif figure in the medallion
    ctx.beginPath();
    ctx.arc(lx + 64, y + rowH / 2, active ? 38 : 32, 0, Math.PI * 2);
    ctx.fillStyle = active ? rgba(PALETTE.gold, 0.22) : rgba(PALETTE.gold, 0.10);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, active ? 0.9 : 0.4);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    setFont(ctx, active ? 40 : 34, 800, FONT_DISPLAY);
    ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkSoft;
    ctx.textAlign = 'center';
    ctx.fillText(String(layer.n), lx + 64, y + rowH / 2 + (active ? 14 : 11));
    // the name + desc
    setFont(ctx, active ? 40 : 36, 700, FONT_DISPLAY);
    ctx.fillStyle = active ? PALETTE.inkDeep : PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText(layer.name, lx + 128, y + (active ? 42 : 44));
    {
      const rx = lx + 8 + truckX;
      const [prx, pry] = pushPt(rx, y);
      const [prx2, pry2] = pushPt(rx + lw - 16, y + rowH - 14);
      registerText(`layer:${i}`, prx, pry, prx2 - prx, pry2 - pry); // U-08 card-pad law · F-05: rides the truck + the focus push
      // B-01 (round 2): the ledger touch grammar IS designed — the fingertip
      // lands on the row's numeral medallion (the touch target), never on
      // the row's words; declare the rows for the figure-on-text QC.
      declareHostContact(`layer:${i}`);
    }
    // R5 (F26): the 75-second hold gets a content event per row — a gold
    // meter fills as the row passes/activates (0 -> 100%), giving the
    // film's longest single-layout stretch a visible state change every
    // ~12s. Benchmark: "every sentence gets an image event" (Kurzgesagt
    // rule) + the report's scorecard monotony flaw.
    {
      const meter = active ? clamp01((t - 300) / 900) : passed ? 1 : 0;
      if (meter > 0) {
        ctx.save();
        ctx.fillStyle = rgba(PALETTE.gold, active ? 0.5 : 0.3);
        roundRect(ctx, lx + 108, y + 8, (lw - 170) * meter, 5, 3);
        ctx.fill();
        ctx.restore();
      }
    }
    // U-08 (audit upgrade 8 — THE SAVE-FRAME TYPE LADDER): the row desc
    // lifts 34 -> 38px and re-lays INSIDE the taller plate (name y+42/44,
    // desc lines y+74/112, plate bottom y+122) — the previous layout
    // printed desc line 2 across the seam into the next row's plate.
    // F16 FIX (visual review — THE 2-6PX SQUEEZE): at 38px the desc's cap
    // top sat 2-6px under the Playfair name's descenders (review frame
    // 996s, Medium) — the save frame read as squeezed type. The desc sets
    // at the 34px floor (the engine's own type-ladder floor for supporting
    // text), first baseline drops to y+82/80 — a real ~5px optical gap
    // under the name — and the line pitch tightens to 32px so line 2's
    // descenders stay inside the plate (bottom y+122). Benchmark: premium
    // save-frame typography = measured air between hierarchy tiers
    // (review Part 1 role 9).
    setFont(ctx, 34, 400, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const ds = wrapText(ctx, layer.desc, lw - 340, 34, 400);
    ds.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, lx + 128, y + (active ? 82 : 80) + li * 32));
    // U-7/F-2.14.1 (this review — A CONTENT EVENT PER LAYER): the 75s
    // scorecard hold previously varied only by the row highlight + the
    // meter fill (sub-perceptual at feed scale). Each layer now DRAWS its
    // own glyph at the row's right end as it activates — document, person,
    // council, calculator, calendar — a nameable content event per focus
    // beat (the Kurzgesagt law: every sentence gets an image event).
    if (active) {
      const ia = clamp01((t - 420) / 420);
      if (ia > 0) {
        ctx.save();
        ctx.globalAlpha = ia;
        drawLayerIcon(ctx, i, lx + lw - 148, y + rowH / 2, 30);
        ctx.restore();
      }
    }
    // the checkmark — layers up to focus
    if (passed) {
      ctx.save();
      ctx.globalAlpha = clamp01((ct - 200 - i * 200 - 400) / 380); // U-KIT3
      ctx.strokeStyle = PALETTE.upVivid;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const chkX = lx + lw - 74;
      ctx.beginPath();
      ctx.moveTo(chkX - 16, y + rowH / 2);
      ctx.lineTo(chkX - 4, y + rowH / 2 + 12);
      ctx.lineTo(chkX + 18, y + rowH / 2 - 14);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  });
  ctx.restore(); // F-05 truck

  // the footer verdict line (after layer 5)
  // F18 (visual review — THE SAVE FRAME'S TEXT-ON-TEXT): the verdict line
  // drew at the rows' bottom edge — INSIDE the karaoke caption band (the
  // pill top ≈796) — and the serif threaded through the pill (17:43). The
  // verdict moves to the HEADER ZONE (under the kicker, y 0.115H): the
  // save frame's takeaway reads at the top, the captions own the bottom,
  // and a hard guard keeps any future footer above the pill band.
  if (focus === 4) {
    const fa = clamp01((ct - 1600) / 500); // U-KIT3
    if (fa > 0) {
      // F-SR2 + A6 (audit — THE VERDICT UNDER THE CHIP): at 0.142H the
      // verdict sat ~10px under the SCREENSHOT THIS pill in the same
      // corner — one crowded blob at the camera's worst case (1060s).
      // The verdict now shares the CHIP'S ROW with a hard 48px gutter:
      // right edge = chip.x − 48, baseline = chip center + 12. One header
      // row, two elements, measured air — and the ledger owns everything
      // below.
      const footerY = H * 0.062 + 12;
      ctx.save();
      ctx.globalAlpha = fa;
      setFont(ctx, 34, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = 'right';
      // REVIEW FIX MG-1: the verdict right-aligned to W*0.62-48 while the
      // SAVE THIS chip sits at W*0.545 — the two printed over each other on
      // the save frame (1050s). The verdict right edge = chip.x - 48, the
      // row's own documented gutter.
      ctx.fillText('A plan is finished when all five are true.', W * 0.955 - 140, Math.max(footerY, 64));
      ctx.restore();
      registerText('scorecard-footer', W * 0.955 - 140 - 760, footerY - 34, 760, 46, true);
      declareOnScreenHeadline('a plan is finished when all five are true');
    }
  } else if (focus < 0) {
    const fa = clamp01((ct - 1300) / 500); // U-KIT3
    if (fa > 0) {
      // same law as the verdict (A6): the intro echo rides the header's top
      // row (baseline chip-center + 12) — clear of the kicker's row below
      // and the ledger below that; no chip on intro, so the camera-proof
      // right edge (0.955W − 140) applies.
      const footerY = H * 0.062 + 12;
      ctx.save();
      ctx.globalAlpha = fa;
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'right';
      ctx.fillText('run your own plan against it — with counsel', W * 0.955 - 140, footerY);
      ctx.restore();
      registerText('scorecard-footer-intro', W * 0.955 - 140 - 780, footerY - 28, 780, 42, true);
    }
  }

  // B1/B2 — the Steward runs the test with you: fingertip ON the active
  // layer's row (touch verb; out-of-reach rows clamp the arm toward the
  // row — the engine's documented grammar); before the layers build, a
  // cleared point at the ledger.
  if (focus >= 0) {
    // REVIEW QC residual (feed-gate strict probe): the hip ENVELOPE grazed
    // the ledger rows' left padding by 20px on every focused beat. Mark
    // lx-155 + rig 1.66 keeps the medallion reach inside the 92% clamp
    // (between the working 140 and the broken 205) and clears the rows.
    stewardText(g, lx - 140, { // S14a + 1010s-fix: lx-155 measured 169px past solved reach on row 5 (pose law) — lx-140 is the working mark the QC note records
      scale: 1.66,
      groundY: H * 0.74,
      look: 0.72,
      // U3 design note: the perch reads on the INTRO beat only — combined
      // with the focused row's touch-solve it read as a crouch, so the
      // focused rows keep the standing touch grammar.
      seat: false,
      // F27 + F-6.1 law (visual review): touch target = the row's numeral
      // medallion, staged at honest reach — the old lx−205 mark put the
      // medallion 1.6× past reach (the pose law flagged sc-five; the arm
      // folded on far rows). lx−140 with the target at lx+12 puts the
      // fingertip ON the medallion inside the 92% clamp.
      pointAt: { x: lx + 12, y: topY + focus * (rowH + rowGap) + 20, w: 120, h: rowH - 40, touch: true, hand: 'point' },
    });
  } else {
    // 1010s-fix: the intro mark sat 170px left of the ledger — the cleared
    // point measured 169px past solved reach after the root step (pose
    // law). lx-146 keeps the hip envelope off the rows and lands the point.
    stewardText(g, lx - 155, {
      scale: 1.7,
      groundY: H * 0.74,
      look: 0.72,
      seat: (s.seat as boolean) ?? false,
      // 1010s-fix: the intro point targeted the ledger's TOP row — 256px
      // above the shoulder, past honest reach (the arm folded across the
      // chest, verified on the frame). The block's mid-band is at the
      // shoulder's own height: the nearest boundary point clamps there and
      // the presenting arm stays straight.
      pointAt: { x: lx + 2, y: topY, w: lw - 2, h: 5 * (rowH + rowGap), hand: 'point' },
    });
  }
}

const CAPTION_GUARD = 980;
void springTo; void popIn; void chip;

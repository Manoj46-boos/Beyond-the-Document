/**
 * AURUM host scenes: the Steward (the ivory-and-gold presenter), the
 * twin-numbers set piece (the film's signature), takeaways, the comment
 * prompt, and the end screen. Every scene sits in the private office —
 * the AURUM field with gold dust, one warm key light, dark glass plates.
 */

import { clamp01, easeOutCubic, easeOutQuad, easeInOutSine, lerp, stagger, hashStr } from './easing';
import {
  PALETTE, rgba, roundRect, setFont, card, readableNote,
  FONT_DISPLAY, FONT_UI, LABEL_FLOOR,
} from './theme';
import { subjectHalo, impactRing, sparkles, microShake, slideUp, popIn, camState, drawEmblem3D, logEvent } from './effects';
import { sourceTag, wrapText } from './charts';
import { Stickman, walkIn, POSES, blendPose, type Pose } from './stickman';
import { clampFigureX, LAYOUT } from './upgrade/style'; // F-08: the clip law
import { payoffLock } from './upgrade/character'; // F-04: the payoff gesture ban
import { aimAt } from './upgrades'; // U-01 (VFX review): the eyeline grammar wired at the point choke point
import { drawStickmanV2, talkAt } from './stickman-v2';
import { stageStartIdx, stageMoves } from './pivots';
import { nearestAnchor, registerText, registerRect, resolveFigureClash, declareHostContact } from './collision';
import { noteTruncation } from './theme';
import { registerFigure } from './scale-law';
import { fitTitleBlock } from './scenes-text';
import { declareOnScreenHeadline, reactionAt, type SceneCtx } from './scene-context';
import { paintBg, scenePlate, chapterFamily } from './theme';
import { consumeRetentionEvents } from './upgrades';

export { sourceTag, slideUp, lerp, easeOutQuad };

// ── the shared room ───────────────────────────────────────────────────────────
function bg(
  g: SceneCtx,
  opts: { furniture?: boolean } = {}
): void {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? 'neutral';
  paintBg(ctx, W, H, t, tone);
  scenePlate(ctx, W, H, tone, 0.8, chapterFamily(g.chapterIdx), { furniture: opts.furniture !== false });
}

// ── staging constants ─────────────────────────────────────────────────────────
export const HOST_SCALE = 2.55;

/** U7 (mirrored variant): whether a host group rotates to the mirrored
 *  composition — the shared hash the scene drawer AND the director (exit
 *  suppression) consume. Deterministic per (sceneKey, chapter). */
export function hostGroupMirrored(sceneKey: string, chapterIdx: number): boolean {
  return hashStr(String(sceneKey ?? '') + chapterIdx) < 0.34;
}
export const HOST_GROUND = (H: number): number => H * 0.66;
const HOST_X = (W: number, side: 'left' | 'right'): number => (side === 'left' ? W * 0.215 : W * 0.775);

/** The Steward — the film's presenter, staged with halo, entrance and talk. */
function drawSteward(
  g: SceneCtx,
  side: 'left' | 'right',
  opts: {
    gesture?: string;
    expression?: string;
    entrance?: string;
    walkMs?: number;
    look?: number;
    faceScale?: number;
    seed?: number;
    scale?: number;
    /** D1 (commentPrompt): a per-call lateral offset — the steward must
     *  never stand ON the scene's UI; scenes nudge him clear of it. */
    xShift?: number;
    /** R8 (end screen): an explicit ground line — the farewell stages on
     *  the subscribe band's top edge instead of the default host ground. */
    groundY?: number;
    /** V15/U4a (market panel): forward the enforce pointAt clearance solve
     *  into the rig — the editorial host's presenting arm + accent strikes
     *  flatten against the reading column's edge instead of plating words. */
    pointAt?: { x: number; y: number; w: number; h: number; hand?: 'point' | 'palm' | 'fist'; enforce?: boolean };
    /** U6 (sentence blocking): wire the pivots.ts three-block plan — the
     *  host crosses to the sentence's assigned stage block mid-sentence
     *  (the 8.2s static budget the module computes) instead of parking. */
    blockWalk?: boolean;
    /** R3 (S13): carry his material — the satchel prop finally ships. */
    satchel?: boolean;
    /** U-2.7 round-2 (panel): a contact verb on the host path — the
     *  away-gesture clamp reads it as the aim target (pre-existing TS
     *  gap: the field was consumed but never declared). */
    contact?: { x: number; y: number; hand?: 'palm' | 'point' | 'fist' | 'count1' | 'count2' | 'count3'; bend?: 1 | -1; shadow?: boolean; easeAt?: number };
  } = {}
): void {
  const { ctx, W, H, t, beatT, speaking, wordTimes, wordTexts, s } = g;
  const seed = opts.seed ?? 3;
  const groundY = opts.groundY ?? HOST_GROUND(H); // R8: scenes can stage the steward off the default host ground
  // UPGRADE KIT U6 (frame-audit P0, ch7 close @19:35): at the 2.55 host rig
  // the drawn apex rode ~98px from the frame top; the camera push (≤1.12)
  // plus the faceScale boost lifted the crown INTO the fixed watermark band
  // (the head plated the lockup, and at the exit lift it clipped at y=0).
  // The rig now clamps so the apex keeps ≥130px of headroom at the neutral
  // camera — 1.12× push lands it at ~81px, below the watermark's 76px band.
  const scale = Math.min(opts.scale ?? HOST_SCALE, (groundY - 130) / 241);
  // U-KIT2d (review FL-05d): the presenting-arm law on the HOST path — the
  // mirrored editorial beats staged point targets above the shoulder and the
  // IK folded the forearm back at the face. Same law as the data rooms:
  // no contact/point target above chest height (groundY − 205·scale).
  {
    const yCapH = groundY - 205 * scale;
    if (opts.contact && opts.contact.y < yCapH) opts.contact = { ...opts.contact, y: yCapH };
    if (opts.pointAt && opts.pointAt.y < yCapH) opts.pointAt = { ...opts.pointAt, y: yCapH };
  }
  // R4 (S11): the calm register drops 1.2 -> 1.1 and the reaction lift 1.35 -> 1.28 —
  // the stacked boost read bobblehead-adjacent at the 2.55 hero rig; the mouth still READS.
  const faceBoost = opts.faceScale ?? (reactionAt(g.beat.scene.sceneKey, t, g.d) > 0.2 ? 1.28 : 1.1);

  // F-08 (THE CLIP LAW, U-04): the staging x clamps so the figure's
  // envelope keeps >=90px of air from both frame edges — no more
  // half-cropped stewards on the scorecard / statCards stagings.
  let x = clampFigureX(HOST_X(W, side) + (opts.xShift ?? 0), 80);
  // R7 (X-1 — THE FIGURE ON THE TEXT LAW, host path): editorial host frames
  // resolve the mark against registered reading text (headlines, note
  // plates) exactly like the data rooms — the presenter never ships
  // standing on words.
  x = resolveFigureClash(x, 105 * (scale / 1.9), groundY - 340 * scale, groundY, { dir: side === 'left' ? 'left' : 'right' });
  // U6: the sentence's assigned stage block — blocks sit at base ±5%W
  // (0.165W / 0.215W / 0.265W for a left host), from pivots.ts's plan.
  const blkIdx = opts.blockWalk ? stageStartIdx(g.sentenceId) : -1;
  const mv = opts.blockWalk ? stageMoves(g.sentenceId).find((m) => (g.sentenceT ?? 0) >= m.at) : undefined;
  const blockX = blkIdx >= 0 || mv
    ? x + ((mv ? mv.idx : blkIdx) - 1) * W * 0.05
    : x;
  const prevBlockX = mv ? x + (mv.from - 1) * W * 0.05 : blockX;
  let pose: Pose;
  let walkPhase: number | undefined;
  const enterMs = opts.entrance === 'walk' ? (opts.walkMs ?? 1100) : 0;
  let arrivedPose = Stickman.poseAt(beatT, {
    verbOwned: !!(opts.contact || opts.pointAt), // U-KIT2f (FL-06): the host path obeys the same verb-ownership law
    gesture: opts.gesture ?? 'present',
    speaking,
    seed,
    rigScale: scale, // U5: screen-constant accent travel at this rig
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts,
  });
  if (opts.expression === 'serious') arrivedPose = blendPose(arrivedPose, POSES.serious, 0.6);
  if (opts.expression === 'warm') arrivedPose = blendPose(arrivedPose, POSES.warm, 0.6);
  if (enterMs > 0 && beatT < enterMs + 260) {
    const w = walkIn(beatT, side === 'left' ? -140 : W + 140, x, enterMs, arrivedPose, scale, seed);
    x = w.x;
    pose = w.pose;
    walkPhase = w.phase;
  } else {
    pose = arrivedPose;
  }
  // U6: the mid-sentence block crossing — a real 700ms walk between the
  // stage blocks (never a teleport), settling into the keyed arrival pose
  // via walkIn's own blend. The entrance owns the first 600ms of a beat;
  // crossings fire on the sentence clock after that.
  if (opts.blockWalk && mv && blockX !== prevBlockX && (g.sentenceT ?? 0) > 600) {
    const ct = (g.sentenceT ?? 0) - Math.max(600, mv.at);
    if (ct >= 0 && ct < 760) {
      const w = walkIn(ct, prevBlockX, blockX, 700, arrivedPose, scale, seed);
      x = w.x;
      pose = w.pose;
      walkPhase = w.phase;
    } else {
      x = blockX;
    }
  } else if (opts.blockWalk && (blkIdx >= 0 || mv) && !(mv && blockX !== prevBlockX)) {
    x = blockX;
  }
  // C1 FIX (market review §2.1 — THE ARRIVAL IS A DEAD STOP): the walk
  // handed off to a locked keyed pose — feet planted identically, torso
  // frozen, only the arms flagging for the next 10-20 seconds. Premium
  // arrivals SETTLE: over the 700ms after the step lands, the walk cycle
  // blends INTO the keyed pose while the body runs one weight-absorption
  // dip (rootY sinks ~6 local and recovers — the knees taking the arrival),
  // then the two-state contrapposto idle owns the hold (C2). The figure
  // arrives with mass, not with a cut.
  // U11 (Frame Audit — SQUASH & STRETCH ON EVERY ARRIVAL): the weight dip
  // now SCALES the mass (0.945Y / 1.045X at the dip's peak, recovering with
  // the settle) — the classic landing squash, feet still ground-anchored.
  // U12 (Frame Audit — OVERLAP): the arms lag the torso by 120ms in the
  // same settle — the figure stops in two waves instead of one.
  let settleSquash = 0;
  {
    const settleP = enterMs > 0 ? clamp01((beatT - enterMs) / 900) : 1;
    if (settleP < 1) {
      const e = easeInOutSine(settleP);
      const walkP = Stickman.walkPose(((walkPhase ?? 0) + 0.02) % 1, 1);
      pose = blendPose(walkP, arrivedPose, e);
      pose = { ...pose, rootY: (pose.rootY ?? 0) - Math.sin(settleP * Math.PI) * 6 };
      // F-07 (ANTICIPATION INTO THE ARRIVAL): the last 30% of the stop
      // coils the torso INTO the deceleration (a -4deg counter-lean that
      // releases into the keyed pose) — the figure brakes with its body,
      // not with a cut. Benchmark: the report's anticipation law.
      if (settleP > 0.7) {
        const coil = Math.sin((settleP - 0.7) / 0.3 * Math.PI) * 4;
        pose = { ...pose, lean: (pose.lean ?? 0) - coil };
      }
      // U12: arms ride a 120ms-delayed blend of the same cycle
      const armP = easeInOutSine(clamp01((settleP - 0.12) / 0.88));
      const armPose = blendPose(walkP, arrivedPose, armP);
      pose = { ...pose, lAU: armPose.lAU, lAL: armPose.lAL, rAU: armPose.rAU, rAL: armPose.rAL };
      settleSquash = Math.sin(settleP * Math.PI);
    }
  }

  // the character exit (the director's exit-style 3): the Steward walks out
  // V10: the walk-out stays INSIDE the frame — the body clamps to its
  // half-width so seeks/pauses never land on a half-cropped figure; the
  // last 120ms fades him instead of sliding him under the frame edge.
  // U-2.7 round-2 (panel): the away-gesture clamp applies on the HOST path
  // too — the cl-bridge beat still flung the arm up-left into dead space
  // (the sentence-branch clamp in poseAt only covers data-room stewards).
  {
    const tgt = opts.pointAt ?? opts.contact;
    if (tgt) {
      const rightward = (opts.look ?? 0) >= 0 || (tgt.x ?? 0) >= x;
      if (rightward) pose = { ...pose, lAU: Math.max(pose.lAU ?? 0, -12), lAL: Math.max(pose.lAL ?? 0, -16) };
      else pose = { ...pose, rAU: Math.min(pose.rAU ?? 0, 12), rAL: Math.min(pose.rAL ?? 0, 16) };
    }
  }
  const exitP = camState.exitCharP;
  let exitFade = 1;
  if (exitP > 0) {
    const halfBody = 78 * scale;
    // R15 (F-1003 — THE MIRRORED WALK-OUT): mirrored groups suppressed the
    // character exit entirely (the right-side host would have walked back
    // THROUGH the left reading column). The walk now exits through the
    // host's OWN edge — a mirrored right-side host walks RIGHT into the
    // frame edge band and fades there; the exit variety returns to every
    // group rotation.
    const mirrored = hostGroupMirrored(String((g.beat.scene as { sceneKey?: string }).sceneKey ?? ''), g.chapterIdx);
    const rawX = x + exitP * (side === 'left' ? 460 : mirrored ? 460 : -460);
    const minX = halfBody + 6, maxX = W - halfBody - 6;
    x = Math.max(minX, Math.min(maxX, rawX));
    walkPhase = (walkPhase ?? 0) + exitP * 2.4;
    pose = Stickman.walkPose((walkPhase ?? 0) % 1, 1);
    exitFade = exitP > 0.82 ? clamp01(1 - (exitP - 0.82) / 0.18) : 1;
  }

  // R5 (Frame Audit U3 — THE GESTURE CLOCK): windup → strike →
  // follow-through keyed to the sentence clock, applied only on PLANTED
  // poses (walks and exits keep their stride). Anticipation (coil away,
  // root dips), a 22% overshoot strike, then the damped settle — the
  // classical pair the report's Part 3 prescribes for every presenting
  // beat. Benchmark: the report's animation-principles law.
  if (walkPhase === undefined && exitP === 0 && g.sentenceT !== undefined) {
    const st5 = g.sentenceT;
    if (st5 < 160) {
      const e5 = easeInOutSine(clamp01(st5 / 160));
      pose = { ...pose, lean: (pose.lean ?? 0) - 6 * e5, rAU: (pose.rAU ?? 0) - 10 * e5, rootY: (pose.rootY ?? 0) + 3 * e5, headTilt: (pose.headTilt ?? 0) + 2.5 * e5 };
    } else if (st5 < 500) {
      const k5 = (st5 - 160) / 340;
      const over5 = k5 < 0.55 ? easeOutCubic(k5 / 0.55) * 1.22 : 1.22 - 0.22 * easeInOutSine(clamp01((k5 - 0.55) / 0.45));
      // F-H2 (market review): the strike stays at CHEST height — the old
      // +16° boost let already-raised gestures cross the face plane (the
      // forearm passed under the chin at <1 head-width, verified at 49.8s).
      // The boost is clamped so the raised arm tops out below the chin line.
      // F-04 (BAN-2, payoff register): payoff sentences cap the strike at
      // 30° — presentation register, never the chin line (the rig's
      // head-guard handles the geometric case; this handles the grammar).
      const rAUBase = pose.rAU ?? 0;
      const strikeCap = payoffLock(String(g.beat?.beat?.vo ?? '')) ? 30 : 48;
      const rAUBoost = Math.min(14 * over5, Math.max(0, strikeCap - rAUBase)); // U4 + F-04
      pose = { ...pose, lean: (pose.lean ?? 0) + 5 * over5, rAU: rAUBase + rAUBoost, rAL: (pose.rAL ?? 0) + 12 * over5, rootY: (pose.rootY ?? 0) - 2.5 * over5, headTilt: (pose.headTilt ?? 0) - 3.5 * over5 };
    } else if (st5 < 920) {
      const dt5 = st5 - 500;
      const s5 = Math.sin((dt5 / 420) * Math.PI) * Math.exp(-dt5 / 210);
      pose = { ...pose, lean: (pose.lean ?? 0) - 3.5 * s5, headTilt: (pose.headTilt ?? 0) + 2.2 * s5, rootY: (pose.rootY ?? 0) + 1.6 * s5 };
    }
  }

  // U15: the host on screen IS a pacing event (talk visemes, gesture
  // springs, walk) — register a rolling window so the gate reads presence.
  logEvent(g.t - 20, g.t + 1350, speaking ? 'host-talk' : 'host-hold');
  // the lit halo — the figure reads as lit in a room, not pasted on the field
  // B5 (THE STAGE IS A VOID): the key-light pool widens and warms with the
  // raised room registers — the halo is the figure's light IN the office.
  // R21 (F-1302 — THE HALO IS MOTIVATED): the halo centered ON the figure
  // read as a spotlight on nothing (which lamp?). The center now offsets
  // toward the film's one key — the upper-right window (stage.ts's arched
  // window sits directly above the floor pool) — so the halo reads as that
  // light falling on the presenter. Same register, motivated position.
  subjectHalo(ctx, x + 70 * scale * 0.5, groundY - 130 * scale * 0.6 - 46 * scale * 0.5, 300 * scale * 0.62, 0.38); // E1: the halo drops one register - the figure, not its glow, carries the contrast

  // U-01 (VFX review — LOOK-AT TARGETING): the head and torso COMMIT to the
  // point/contact target — the eyeline grammar (upgrades.ts aimAt) wired at
  // the one choke point every scene's pointAt flows through, so the eye
  // lands on the data the fingertip is already touching. Benchmark:
  // After Skool — the hand completes the diagram and the eye follows;
  // Dalio — the narrator steers the eye along the narrated line.
  {
    const tgtA = opts.pointAt ?? opts.contact;
    if (tgtA && walkPhase === undefined) {
      pose = aimAt(pose, { x: x + 4 * scale, y: groundY - 180 * scale }, {
        x: tgtA.x + (tgtA.w ?? 160) / 2,
        y: tgtA.y + (tgtA.h ?? 90) / 2,
      }, side === 'right');
    }
  }
  // F-19: while a chapter card veils the frame the host does NOT draw —
  // the card owns the overlay window and the figure is simply not on stage
  // yet (a half-veiled steward behind the plate read as accidental
  // layering; an alpha multiply cannot survive the v2 draw's own
  // per-element globalAlpha assignments). The card clearing IS the reveal.
  if ((camState.cardVeil ?? 0) > 0.02) {
    registerFigure(g.beat.scene.sceneKey, 'steward', 'subject', scale, H, false);
    return;
  }
  // U11: the arrival squash wraps the whole figure (anchored at the ground
  // point so the shoes stay planted while the mass compresses).
  ctx.save();
  if (exitFade < 1) ctx.globalAlpha = exitFade;
  if (settleSquash > 0) {
    ctx.translate(x, groundY);
    ctx.scale(1 + 0.045 * settleSquash, 1 - 0.055 * settleSquash);
    ctx.translate(-x, -groundY);
  }
  drawStickmanV2(ctx, x, groundY, scale, t, {
    pose,
    walkPhase,
    look: opts.look ?? (side === 'left' ? 0.72 : -0.72),
    talk: speaking ? talkAt(beatT, wordTimes) : 0,
    nod: g.speaking ? 1 : 0,
    scarf: true,
    faceScale: faceBoost,
    rigBase: opts.scale, // A13/U3: detail tiers freeze on the scene's base rig
    wordTimes,
    wordTexts,
    beatT,
    hostBody: true,
    subject: true,
    figureTag: 'steward',
    subjectGroup: g.beat.scene.sceneKey,
    satchel: opts.satchel ?? false,
    ...(opts.pointAt ? { pointAt: opts.pointAt } : {}),
  }, seed);
  ctx.restore();
  registerFigure(g.beat.scene.sceneKey, 'steward', 'subject', scale, H, false);
}

/** The kicker — a gold hairline + champagne caps label, the AURUM eyebrow. */
function kicker(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  t: number,
  alpha = 1
): number {
  ctx.save();
  ctx.globalAlpha = alpha * clamp01(t / 320);
  setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
  ctx.fillStyle = PALETTE.goldInk;
  const tx = x + 34;
  ctx.textAlign = 'left';
  ctx.fillText(text.toUpperCase(), tx, y);
  // the gold hairline + tip
  ctx.fillStyle = rgba(PALETTE.gold, 0.9);
  roundRect(ctx, x, y - 18, 22, 5, 2.5);
  ctx.fill();
  ctx.restore();
  return tx + ctx.measureText(text.toUpperCase()).width;
}

/** U7/B11 (BALANCED SERIF WRAP — market review): wrapText is greedy, so
 *  two-line headlines broke mid-phrase on the film's most-designed type
 *  ("One note before we / start" 1:12, "Sourced. Both sides. No / hype."
 *  19:25). For 2-line results every split point is measured and the most
 *  EQUAL split wins — no orphans. Benchmark: premium typographic practice
 *  (balanced rag, no widows on display type). */
function wrapBalanced(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  size: number,
  weight: 300 | 400 | 500 | 600 | 700 | 800 | 900
): string[] {
  const lines = wrapText(ctx, text, maxW, size, weight);
  if (lines.length !== 2) return lines;
  const words = text.split(/\s+/).filter(Boolean);
  setFont(ctx, size, weight, FONT_DISPLAY);
  let best = lines;
  let bestD = Infinity;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(' ');
    const b = words.slice(k).join(' ');
    const wa = ctx.measureText(a).width;
    const wb = ctx.measureText(b).width;
    if (wa <= maxW && wb <= maxW) {
      const d = Math.abs(wa - wb);
      if (d < bestD) { bestD = d; best = [a, b]; }
    }
  }
  return best;
}

/** Serif headline with auto-wrap; second line rides champagne gold. */
function serifHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  p: number
): number {
  const lines = wrapBalanced(ctx, text, maxW, size, 700);
  const lh = size * 1.14;
  const shown = Math.max(1, Math.round(lines.length * clamp01(p * 1.6)));
  let yy = y;
  for (let i = 0; i < shown; i++) {
    // A3 (audit — THE LINE THAT NEVER APPEARS): the alpha gate was
    // (p*1.6 − i)*2.2 — for a 3-line headline, line 2 needed p*1.6 ≥ 2,
    // but p saturates at 1 → 'prophecy."' stayed at alpha 0 FOREVER while
    // the VO read it (362s). The stagger now completes: every line reaches
    // alpha 1 by p = 1 regardless of the line count.
    const lp = clamp01((p * lines.length - i) * 2.2);
    ctx.save();
    ctx.globalAlpha = lp;
    const slide = (1 - easeOutCubic(lp)) * 26;
    setFont(ctx, size, 700, FONT_DISPLAY);
    ctx.fillStyle = i === 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.textAlign = 'left';
    ctx.fillText(lines[i], x, yy + slide);
    registerText(`headline:${i}`, x, yy - size, Math.min(maxW, ctx.measureText(lines[i]).width), size * 1.2);
    ctx.restore();
    yy += lh;
  }
  declareOnScreenHeadline(lines.slice(0, shown).join(' '));
  return yy;
}

// ══════════════════════════════════════════════════════════════════════════════
// THE EDITORIAL HOST — the Steward briefing the room
// ══════════════════════════════════════════════════════════════════════════════
export function hostScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  // R24 (F-201 — THE NARRATION'S MISSING NOUNS): the family-bank beats say
  // "heirs pitch real proposals" to a board while the frame showed the
  // steward presenting to nobody. When the beat's VO names the board/heirs
  // world, a small boardroom set piece — round table, three seated heirs,
  // gold rim — draws in the free lower-right at furniture register. The
  // narration's noun exists on screen; the presenter finally has an
  // audience. Pure function of the beat's own VO (scrub-safe).
  {
    const voTxt = String(g.beat?.vo ?? '') + ' ' + String(s.headline ?? '') + ' ' + String(s.title ?? '') + ' ' + String(s.kicker ?? '');
    if (/heirs?\b|family bank|pitch|board\b/i.test(voTxt)) {
      const bA = clamp01((t - 500) / 600) * 0.6;
      if (bA > 0.01) {
        ctx.save();
        ctx.globalAlpha = bA;
        const bcy = H * 0.66, bcx = W * 0.745;
        // the table — a perspective ellipse with a gold rim
        ctx.fillStyle = 'rgba(38, 49, 74, 0.66)';
        ctx.beginPath();
        ctx.ellipse(bcx, bcy, W * 0.105, H * 0.032, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
        ctx.lineWidth = 2.4;
        ctx.stroke();
        // the heirs — three seated silhouettes behind the table
        for (let hi = 0; hi < 3; hi++) {
          const hx = bcx + (hi - 1) * W * 0.052;
          const hy = bcy - H * 0.048;
          ctx.fillStyle = 'rgba(70, 84, 122, 0.5)';
          ctx.beginPath();
          ctx.arc(hx, hy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(hx, hy + 24, 17, 13, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // the pitch — one document plate on the table facing the steward
        ctx.fillStyle = rgba('#EFE8D8', 0.5);
        roundRect(ctx, bcx - 26, bcy - 8, 52, 14, 3);
        ctx.fill();
        ctx.restore();
        registerRect('host:board', bcx - W * 0.115, bcy - H * 0.075, W * 0.23, H * 0.105);
      }
    }
  }
  // U7 (mirrored variant): standard editorial groups rotate to the mirrored
  // composition by sceneKey hash (~1/3) — the host stages on the right
  // lane, the reading column moves left. Benchmark: report U7.
  let side: 'left' | 'right' = 'left';
  // F01 (visual review — THE TWO-SHOT OVERLAP): in twoShot mode the host
  // steps right (0.30W) and the column shifts with him — the pair stages
  // with SEPARATION ≥ the envelopes' sum (prof 0.10W @1.9 behind, host
  // 0.30W @2.4 front) instead of two bodies printed inside each other.
  const HOST_STAGINGS = ['standard', 'desk', 'twoShot', 'standard', 'desk', 'twoShot', 'standard', 'standard'];
  const mode = HOST_STAGINGS[g.chapterIdx % HOST_STAGINGS.length];
  const mirror = mode === 'standard' && hostGroupMirrored(String(g.beat.scene.sceneKey ?? ''), g.chapterIdx);
  if (mirror) side = 'right'; // U7: the mirrored editorial group
  // 430s-fix: the mirrored column sat at 0.055W — under the host camera's
  // 1.12 push + negative drift the first glyphs landed off-frame ("The most
  // / ~nderrated number" cropped mid-letter). 0.135W keeps the whole column
  // inside the guard envelope at the camera's worst case.
  const colX = mirror ? W * 0.135 : W * (mode === 'twoShot' ? 0.44 : 0.42);
  const colW = mirror ? W * 0.60 : W * (mode === 'twoShot' ? 0.50 : 0.52);
  const headY = H * 0.30;
  // R3 (S7 — THE ONE-STAGING FILM): 30% of runtime sat on one left-figure /
  // right-column composition. Each chapter now opens on a DIFFERENT editorial
  // staging — the engine already owned every part (the desk silhouette, the
  // prof cast variant, the coffee prop, the reaction envelope); the beats
  // never shipped them. Benchmarks: the "second editorial staging" fix from
  // the audit, the cast-variant system the rig already carries, and the
  // per-chapter novelty the retention model requires.
  const deskMode = mode === 'desk' || s.stage === 'desk';
  const twoShot = mode === 'twoShot' && s.stage !== 'desk'; // R3: shelf furniture + two-shot coexist (reviewer gap: ch2 lost its companion)
  // R3: the TWO-SHOT — the prof (round glasses, wide torso) listens beside
  // the column and REACTS to the argument (wry blend on a sentence clock).
  // One-beat silhouette read: a second person in the room.
  // U-8d (this review — SAME-BENCH CAST): the prof staged at 1.35 beside
  // the 2.55 host — an adult beside a child (a 1.9x height ratio breaks
  // the two-shot read instantly). Same-bench figures stage within ~15%:
  // the prof rises to 2.2 (13% under the host). At this size the pair
  // stages CLOSE — the prof draws FIRST and half a step behind (p2x 0.315W,
  // host in front), the standard two-actor overlap: no text plating (the
  // reading column starts at 0.42W), no gap that reads as two solos.
  if (twoShot) {
    // F01 (visual review) + A12 (audit — THE CLIPPED COMPANION): at 0.10W
    // the crossed-arms elbow ran past the frame's left edge and the figure
    // read as half-present (322s/362s). The prof stages at the lane's inner
    // edge — his full envelope (crossed elbows included) stays on screen.
    const p2x = W * 0.152; // A8 + 362s-fix: one notch right so the hip band clears the 1.04 two-shot push + drift
    const ground2 = H * 0.665;
    const profRig = 2.15; // A8: adult beside adult (was 1.9 under a 2.4 host)
    const react = reactionAt(g.beat.scene.sceneKey, t, g.d);
    const nodClock = Math.sin(t / 2400 + 1.3) * 0.5 + 0.5;
    // F-H1 (market review — THE LISTENER ACTS): the prof leans IN at every
    // sentence start and settles back through it (180ms decay on the
    // sentence clock) — he tracks the ARGUMENT, not a sine. Benchmark:
    // the film's own talk-cycle grammar (poseAt keys to sentences).
    const sT = g.sentenceT ?? 0;
    const leanIn = 0.5 * Math.exp(-sT / 300);
    const listenPose = blendPose(
      Stickman.poseAt(t, { gesture: 'crossed', speaking: false, seed: 11 }), // R3 round-2: crossed arms hold the mug LOW — the raised-mug band plated the sub line
      blendPose(POSES.wry, POSES.leanIn, clamp01(leanIn + react * 0.3)),
      0.35 + 0.45 * nodClock + react * 0.2
    );
    logEvent(g.t - 20, g.t + 1350, 'companion-listen'); // R3 presence
    subjectHalo(ctx, p2x, ground2 - 130 * profRig * 0.6, 300 * profRig * 0.62, 0.3);
    drawStickmanV2(ctx, p2x, ground2, profRig, t, {
      pose: listenPose,
      look: 0.55, // F01: he looks RIGHT, toward the host he is listening to
      scarf: true,
      // VFX REVIEW P3 (SIGNATURE CAST): the prof wears the deep-teal scarf —
      // a second accent color the film never uses on the Steward — so the
      // two-shot reads as two different people at feed scale, not clones.
      scarfMain: '#3E7C6F',
      scarfDeep: '#2C5A50',
      faceScale: 1.1,
      variant: 'prof',
      // U-8d round-3 (panel): the coffee mug plated the sub line's first
      // words at the same-bench staging — the prop retires; the crossed-arms
      // listen pose carries the "second person in the room" read alone.
      prop: undefined,
      beatT: t,
      // 940s-fix: hostBody: false registered the legacy ±122-unit feet band
      // (587px of phantom envelope at rig 2.15) — the camera's 1.12 push
      // shoved that phantom off the left edge and the gate flagged a crop
      // the drawn feet never make. The walk-aware band (±48 standing) is
      // the honest envelope.
      hostBody: true,
      subject: true,
      figureTag: 'steward-prof',
      subjectGroup: g.beat.scene.sceneKey,
    }, 11);
  }
  drawSteward(g, side, {
    gesture: (s.gesture as string) ?? 'present',
    expression: (s.expression as string) ?? undefined,
    entrance: (s.entrance as string) ?? 'walk',
    walkMs: (s.walkMs as number) ?? undefined,
    // desk mode: the steward stands AT the desk edge (a clear shift, not a
    // new silhouette) and carries his material — the satchel ships here too.
    // F01: in twoShot mode the host steps to 0.30W at a 2.4 rig — the
    // separated pair the staging law requires.
    scale: twoShot ? 2.4 : undefined,
    xShift: twoShot ? W * 0.085 : (deskMode ? W * 0.030 : 0), // U1 iterate: the desk-edge shift keeps the hip envelope clear of the column
    satchel: false, // U-2.4 final (panel): the white board reads as a sticker on every staging — the bag retires; the desk beat keeps the desk silhouette itself
    // A16 (audit — THE FINGERTIP ON THE KICKER) + reviewer pass 2/3: the
    // enforce solve re-anchors the target ON the reading column's edge, so
    // any gutter rect still delivered the fingertip to the first glyph.
    // The host beats use the CLEARANCE-BAND solve (enforce:false): the
    // fingertip holds 40-60px off the gutter rect — glyphs stay clear at
    // every camera.
    // U7: the clearance gutter follows the column edge on the mirrored groups
    pointAt: { x: mirror ? colX + colW + 110 : colX - 150, y: headY + 40, w: 40, h: 120, hand: 'point' },
    blockWalk: true,
  });
  // (the prof block moved ABOVE the host draw — U-8d: at the same-bench rig
  // the pair stages close, host in front; drawn after, the prof plated the
  // reading column)

  if (s.kicker) {
    kicker(ctx, String(s.kicker), colX, headY - 64, t, slideUp(t, 560, 24).a);
  }
  if (s.headline) {
    const sup = slideUp(t, 620, 40);
    ctx.save();
    ctx.translate(0, sup.dy);
    serifHeadline(ctx, String(s.headline), colX, headY + 34, colW, 84, clamp01(t / 900));
    ctx.restore();
    // the gold rule under the headline
    const rw = Math.min(colW * 0.42, 420) * easeOutCubic(clamp01((t - 500) / 700));
    ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(colX + 2, headY + 130);
    ctx.lineTo(colX + 2 + rw, headY + 130);
    ctx.stroke();
  }
  if (s.sub) {
    const sa = clamp01((t - 700) / 500);
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha = sa;
      setFont(ctx, 42, 400, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const lines = wrapText(ctx, String(s.sub), colW - 60, 42, 400);
      lines.forEach((ln, i) => {
        ctx.fillText(ln, colX, headY + 186 + i * 56);
        // U-01: register the measured line, not the wrap column — the
        // reaction camera zoom was flagging the empty column tail.
        const lw = Math.min(ctx.measureText(ln).width, colW - 60);
        registerText(`hostSub:${i}`, colX, headY + 164 + i * 56, lw, 52);
      });
      ctx.restore();
    }
  }
  // U5 (market review — SHOW WHAT THE NARRATION NARRATES): a beat can
  // carry `s.stat` — the number the VO cites draws as an inline stat chip
  // under the sub (the te-consequence1 "twenty percent" had no visual).
  if (s.stat) {
    const st = s.stat as { big: string; label: string };
    const sa = clamp01((t - 900) / 420);
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha = sa;
      const statY = headY + 186 + wrapText(ctx, String(s.sub ?? ''), colW - 60, 42, 400).length * 56 + 30;
      card(ctx, colX, statY, 380, 120, { r: 18 });
      setFont(ctx, 64, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = 'left';
      ctx.fillText(String(st.big), colX + 28, statY + 62);
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const statLs = wrapText(ctx, String(st.label), 380 - 210, 34, 500);
      statLs.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, colX + 196, statY + 48 + li * 40));
      registerText('hostStat', colX, statY, 380, 120);
      ctx.restore();
    }
  }
  // the stage furniture — the desk silhouette when staged at the desk
  if (deskMode) { // R3: furniture rides the mode too (reviewer gap: mode-driven desk staging drew no desk)
    ctx.save();
    // FLAW-12 (visual audit — THE BOTTOM-EDGE CLUTTER): rail + legs + ledger
    // drew at 0.955-0.985H, a busy strip between the caption pill and the
    // progress bar. One committed silhouette remains — the desk edge as a
    // drawn-ink line (ink contour under, gold over); legs and ledger retire.
    const dy = H * 0.955, dx0 = W * 0.085, dw = W * 0.26;
    for (const pass of [{ w: 6, c: 'rgba(32,38,47,0.55)' }, { w: 3.5, c: rgba(PALETTE.gold, 0.55) }]) {
      ctx.strokeStyle = pass.c;
      ctx.lineWidth = pass.w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dx0, dy);
      ctx.lineTo(dx0 + dw, dy);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (s.stage === 'shelf') {
    ctx.save();
    // the library shelf — two hairlines with book spines, behind the steward
    const sx0 = W * 0.055, sx1 = W * 0.30, sy1 = H * 0.24, sy2 = H * 0.40;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.18);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx0, sy1); ctx.lineTo(sx1, sy1);
    ctx.moveTo(sx0, sy2); ctx.lineTo(sx1, sy2);
    ctx.stroke();
    const heights = [44, 32, 38, 28, 36, 30, 40];
    heights.forEach((bh, i) => {
      const bx = sx0 + 16 + i * ((sx1 - sx0 - 40) / 7);
      ctx.fillStyle = rgba('#2E3A54', 0.55);
      ctx.fillRect(bx, sy1 - bh, 13, bh);
      ctx.fillStyle = rgba(PALETTE.gold, 0.30);
      ctx.fillRect(bx + 2, sy1 - bh + 7, 9, 4);
    });
    ctx.restore();
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// THE TWIN NUMBERS — the film's signature set piece (67% vs 53%)
// ══════════════════════════════════════════════════════════════════════════════
// U1 acceptance registry: numeral() reports EVERY label it draws (full
// source string, the lines actually rendered, the size used) so the
// offline check (tools/render-check.mjs) can assert no truncation — the
// wrapText().slice() class is mechanically dead.
export const labelDebug: Array<{ key: string; lines: string[]; size: number }> = [];
export function resetLabelDebug(): void {
  labelDebug.length = 0;
}

export function twinNumbersScene(g: SceneCtx): void {
  const { ctx, W, H, t, s, beatT, speaking, wordTimes, wordTexts } = g;
  bg(g, { furniture: false });
  const phase = String(s.phase ?? 'intro');
  const cy = H * 0.40;
  const noteA = { big: '67%', label: 'highly confident their plan', tone: 'gold' as const };
  const noteB = { big: '53%', label: 'admit the plan is unfinished', tone: 'down' as const };

  // the survey plate — the source carries the frame's authority
  // U10/B12 (THE COLD OPEN OWNS THE FRAME): with the numeral pair moved
  // right (0.44/0.72W), the freed LEFT column carries the citation as a
  // proper chip block — two wrapped lines at a 34px start / 30px floor
  // (B8/U12d: the shipped single centered line shrank to 26px, BELOW the
  // film's own source-tag floor, and the right third sat empty for 18s).
  // The block sits top-left under the watermark rail, above the walking
  // steward's head zone (his crown tops out ≈0.37H).
  const corner = String(s.cornerNote ?? '');
  // F-2.1.1 (this review — THE CITATION PERSISTS): the chip block drew only
  // in the 'intro' phase — the film's signature numbers then ran 30+ seconds
  // (beside → revealA → revealB → collide) with their source gone, and the
  // collide frame — the most screenshot-able composition — was exactly the
  // unsourced one. The citation persists through every phase; the collide
  // beat keeps it (the sourcing promise is the channel's brand).
  if (corner) {
    const ia = clamp01((t - (phase === 'intro' ? 2600 : 500)) / 500);
    if (ia > 0) {
      ctx.save();
      ctx.globalAlpha = ia;
      // B8/U12d round-2 (panel note — NO TRUNCATION): the citation splits
      // at its own '·' separators into TWO SEMANTIC lines (source+year /
      // sample+asset floor), shrink-to-fit per line — the shipped greedy
      // 2-line wrap truncated "$10M+ investable assets" and left a
      // dangling separator dot, and mid-name splits ("Wealth in / Motion")
      // are impossible by construction. Floor 28 (≥ the shipped 26, below
      // the old 30 floor only when a line demands it — fit beats a floor
      // that truncates; the film's S5 law: fit, don't slice).
      const noteX = W * 0.075;
      const noteW = W * 0.28;
      const segs = corner.split(' · ').map((x) => x.trim()).filter(Boolean);
      const lineA = segs.slice(0, Math.ceil(segs.length / 2)).join(' · ');
      const lineB = segs.slice(Math.ceil(segs.length / 2)).join(' · ');
      const noteLines = lineB ? [lineA, lineB] : [lineA];
      let ns = 34;
      setFont(ctx, ns, 600, FONT_UI);
      while (ns > 28 && noteLines.some((ln) => ctx.measureText(ln).width > noteW)) {
        ns -= 1;
        setFont(ctx, ns, 600, FONT_UI);
      }
      // U-KIT9 (review F-17): the citation rides readableNote's whisper
      // plate + the AA-safe inkSoft register — naked inkSoft-on-navy died at
      // the 320 twin (the block measured ~11px there).
      noteLines.forEach((ln, li) => readableNote(ctx, ln, noteX + 22, H * 0.245 + li * (ns + 12), ns, 'left'));
      registerText('twin:note', noteX, H * 0.245 - ns, noteW, noteLines.length * (ns + 12));
      // the hairline frame — under the block, the same champagne register
      ctx.strokeStyle = rgba(PALETTE.gold, 0.35);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(noteX, H * 0.245 + noteLines.length * (ns + 12) + 8);
      ctx.lineTo(noteX + noteW * 0.92, H * 0.245 + noteLines.length * (ns + 12) + 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  const numeral = (
    n: { big: string; label: string; tone: 'gold' | 'down' },
    x: number,
    showAt: number,
    big = 218,
    /** U3 (Frame Audit S3 — LABEL-SPACING LAW): the label may never cross
     *  the midpoint toward its twin; it wraps into <=2 lines inside this
     *  bound instead of overprinting (the 0:30 "pla[n]/[ad]mit" collision). */
    maxLabelW = 460
  ): void => {
    const a = clamp01((t - showAt) / 420);
    if (a <= 0) return;
    const pop = popIn(t - showAt, 560);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, cy);
    ctx.scale(pop.s, pop.s);
    ctx.textAlign = 'center';
    // the numeral — Playfair, champagne gold
    setFont(ctx, big, 800, FONT_DISPLAY);
    ctx.fillStyle = n.tone === 'gold' ? PALETTE.goldDisplay : PALETTE.downVivid;
    ctx.fillText(n.big, 0, big * 0.34);
    // I2 iterate (hard-gate): the collision band was the 2x-big LAYOUT band
    // (872px wide for a ~300px glyph) — the steward's aimed fingertip kept
    // "crossing" empty air beside the digits. Register the measured glyph.
    setFont(ctx, big, 800, FONT_DISPLAY);
    const gw2 = Math.min(ctx.measureText(n.big).width + 16, big * 1.9);
    registerText(`twin:${n.big}`, x - gw2 / 2, cy - big * 0.2, gw2, big * 0.9);
    // B-01: the presenter's touch verb targets the live numeral anchor by
    // design (the aim derives from the registered rect) - legal contact.
    declareHostContact(`twin:${n.big}`);
    // the label beneath — U1a: shrink-to-fit so the FULL label renders.
    // The old wrapText(...).slice(0, 2) silently dropped the third wrapped
    // line — the word "unfinished" never appeared under the 53% numeral,
    // on the film's thesis frame. The label now shrinks 36→24px until the
    // whole string fits two lines inside its column; the column cap also
    // respects the twin gap so the two labels can never touch (V1-class).
    setFont(ctx, 36, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const labelCap = Math.max(180, maxLabelW * 2);
    let fs = 36;
    let labelLines = wrapText(ctx, n.label, labelCap, fs, 600);
    while (fs > 24 && labelLines.length > 2) {
      fs -= 2;
      setFont(ctx, fs, 600, FONT_UI);
      labelLines = wrapText(ctx, n.label, labelCap, fs, 600);
    }
    if (labelLines.length > 2) noteTruncation('twin:' + n.big);
    labelLines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, 0, big * 0.34 + 66 + li * (fs + 10)));
    labelDebug.push({ key: n.label, lines: labelLines.slice(0, 2).map(String), size: fs });
    ctx.restore();
    // the landing event
    if (t - showAt < 900 && t - showAt > 0) {
      impactRing(ctx, x, cy, t, showAt, 210, 1, n.tone === 'gold' ? PALETTE.gold : PALETTE.down);
      sparkles(ctx, x, cy - 60, t, showAt, { count: 9, radius: 150 });
    }
  };

  // positions by phase — B1: the whole composition shifts into the content
  // column and the Steward presents the film's signature numbers (he was
  // never in this scene; the numbers floated alone).
  let ax = W * 0.435, bx = W * 0.715;
  let aAt = -1, bAt = -1;
  // U1 (Frame Audit S1 — A REAL 5-SECOND COLD OPEN): the intro no longer
  // holds an empty room. The two numerals slam at 1.2s / 2.0s (the reveal
  // events the film already owns), the survey source chip lands at 0.2s,
  // and the Steward WALKS IN from 0.8s. Nothing new to draw — the phase
  // machine is reordered.
  // U1/U5 (the 5-second cold-open contract): the numerals slam at 0.4s /
  // 1.0s (stake by 0:02, visual lock by 0:04 — the hook research), the
  // survey chip follows the walk (U1b), and the Steward walks in from
  // 1.2s so the entrance starts after both numbers have landed.
  // B12/U10: the intro numerals move one column right (0.44/0.72W, was
  // 0.395/0.645) — the film's two most important numbers own the center
  // and the freed left column carries the citation block above.
  // U1 (market review — COLD OPEN WITHHOLDS THE PAYOFF): numeral A exists
  // alone through the survey beats; B's slam IS the collide payoff. The
  // old machine showed both numbers at 0.4s/1.0s and then re-treated them
  // as reveals for 27s — the curiosity gap the first 30s depends on
  // (Galloway: 30-50% of viewers leave there) was spent before minute one.
  // Benchmark: MrBeast memo — minute one is the most expensive real estate.
  // F-02: the numeral lands at 150ms — frame 0.5s is no longer a bare
  // brand card; the survey chip rides the plate in with it (the hook
  // owns the first second, MrBeast memo law).
  // U5 fix (visual-quality fix pass — THE COLLIDE IS THE OPENING): frame
  // one now matches the thumbnail's promise — BOTH numerals seated with the
  // slam ripple decaying in the first second (B lands at 30 ms; its ring +
  // sparkles decay over ~0.9 s = the report's "impact ripple at t=0"), the
  // brand title drops at 1.2 s (director overlay), the figure walks at 2.0 s.
  // The shipped intro seated A alone and let the brand plate ghost over it
  // (frame zero was a doubled composition — review J-1). The later phases
  // keep the VO-driven re-treatment untouched.
  // REVIEW UPGRADE U3 (AD-1): the shipped intro slammed BOTH numerals inside
  // the same 500ms window (aAt=-400, bAt=30) — two impact events overlapped
  // in the film's first second. B now lands at 450ms: A seats alone, B's
  // slam + ripple arrive as their own beat (arrival stagger >= 300ms).
  // F-16 (the hook carries a visual conflict from frame 1): the intro
  // lands BOTH hero numbers together (bAt now ~aAt) and a crimson
  // conflict seam cracks the field between them (drawn after the
  // numerals below). BEFORE: B arrived 850ms later - the first 5s
  // showed one number and a caption. Benchmark: report F-16 / U-03
  // (foreground the collide imagery without touching the script).
  if (phase === 'intro') { ax = W * 0.44; bx = W * 0.72; aAt = -400; bAt = -380; }
  if (phase === 'beside') { aAt = 200; bAt = -1; }
  // MARKET-REVIEW FIX (AD-F1/SB-F1/U1 — THE HOOK'S 4 ESCALATING
  // COMPOSITIONS): the hook research benchmark — the first 30s must carry
  // >= 4 distinct compositions. The shipped hook staged every phase on ONE
  // wide frame (numerals right, citation left) for 55s; only the text
  // changed. revealA/revealB now re-stage as a CLOSE-UP: the featured
  // numeral steps forward to 0.54W at 300px (was 218px in the wide slot),
  // the steward presents it from the near wing, and revealB dims A while
  // the withheld twin's ghost strengthens at its collide spot — an
  // escalation, not a revert. The collide returns to the wide convergence.
  if (phase === 'revealA') { ax = W * 0.50; bx = W * 0.84; aAt = 120; bAt = -1; }
  if (phase === 'revealB') { ax = W * 0.48; bx = W * 0.84; aAt = -400; bAt = -1; }
  if (phase === 'collide') { ax = W * 0.435; bx = W * 0.715; aAt = -800; bAt = 400; } // B slams WITH the collide
  if (phase === 'verdict' || phase === 'reprise') { aAt = -800; bAt = -800; }
  // the closeup register — the featured numeral owns ~2x the ink area
  const heroBig = phase === 'revealA' || phase === 'revealB' ? 300 : 218;

  // the collide convergence — R6 (F1): the film's namesake moment CONTACTS.
  // The numerals close in, OVERLAP ~8% for a 360ms beat at the apex, and the
  // engine's own impact grammar (ring + sparkles + one-frame micro-shake)
  // fires AT the convergence instant — then they settle to the verdict
  // positions. Benchmark: the report's "the collide is a near-miss" flaw —
  // a premium set piece ends in a felt event, not an approach.
  if (phase === 'collide') {
    // F16 root cause (round-2 panel + numeric diff): the collide clock ran
    // on the GROUP time — but the 12s cap re-split opens a new group at 24s,
    // 3s BEFORE the collide beat — so g.t at the collide beat was ~3.9s:
    // the convergence snapped instantly, and the contact/shake window
    // (900..1260ms) fired inside the PREVIOUS beat (phase 'revealB'), where
    // this branch never runs. The collide clock is now the BEAT clock.
    const bt = g.beatT;
    // U1: the convergence starts once B has landed (400ms slam + settle)
    const cp = easeInOutSine(clamp01((bt - 400) / 1100));
    // settle targets keep the numerals CLEAR of each other (0.246W between
    // centers = ~70px of edge air at 218px Playfair); the 360ms apex push
    // below still kisses them for the contact beat, then they separate.
    ax = lerp(W * 0.435, W * 0.452, cp);
    bx = lerp(W * 0.715, W * 0.698, cp);
    aAt = -800; bAt = 400;
    const contactAt = 1600; // U1: after B's slam + settle
    // F-06 (VFX review): the interpenetration window 360 -> 600ms — at 30fps
    // the shipped 360ms apex was sampled by ~2 frames and the contact read
    // as a flash. 600ms gives the collide 18 visible frames. Phase duration
    // unchanged (the window sits inside the beat's clock).
    if (bt > contactAt && bt < contactAt + 600) {
      const cp2 = easeInOutSine(clamp01((bt - contactAt) / 600));
      const push = Math.sin(cp2 * Math.PI) * 40; // F-TW1: overlap ~13% of a numeral width — a felt CONTACT, not a near-miss
      // F16 + BUG-A (visual review — THE FELT CONTACT): the shipped
      // microShake(ctx, t, contactAt, 3.2, 260) passed the CANVAS as the
      // time argument and discarded the returned offsets — the film's
      // signature collide had NO felt impact. The shake is now called with
      // the correct signature and its offsets APPLY to both numerals
      // (decay 260ms, ±5px), so the contact frame physically moves.
      // F16 iterate (panel): microShake's 60ms window sampled ±5px —
      // invisible against the convergence ease. The contact shake is now
      // a real event: ±14px frame-flip, exponential decay over 640ms,
      // applied to BOTH numerals (pure f(t), scrub-safe).
      const shAge = bt - contactAt;
      const shK = shAge >= 0 && shAge < 640 ? Math.exp(-shAge / 220) : 0;
      const shFrame = Math.floor(bt / 33.33);
      // proper [0,1) hash — the raw sin-product % 1 was one-sided (the
      // panel's round-2 measurement caught the shake blending into the
      // convergence as a constant drift)
      const shH = (Math.sin(shFrame * 12.9898) * 43758.5453) - Math.floor(Math.sin(shFrame * 12.9898) * 43758.5453);
      const shDx = shK > 0 ? (shH - 0.5) * 32 * shK : 0;
      ax += push + shDx;
      bx -= push + shDx;
      // F16: the hold carries continuing motion — a slow counter-drift
      // (±5px, incommensurate periods) so the thesis beat never parks.
      const driftT = bt - contactAt - 600; // F-06: follows the longer contact window
      if (driftT > 0) {
        ax += Math.sin(driftT / 1700) * 5;
        bx -= Math.sin(driftT / 2100 + 1.1) * 5;
      }
      if (t - contactAt < 640) {
        impactRing(ctx, (ax + bx) / 2, cy, t, contactAt, 320, 1.6, PALETTE.gold); // F-TW1: ring ×1.6 at the seam
        sparkles(ctx, (ax + bx) / 2, cy - 40, t, contactAt, { count: 14, radius: 190 });
      }
      // F-06: the white core flash — a 6px ivory core with a decaying halo
      // on the contact frames (140ms) so the collide's contact frame reads
      // at 30fps and on the feed twin. Benchmark: premium impact grammar —
      // the contact frame is the readable one.
      const flashAge = bt - contactAt;
      if (flashAge >= 0 && flashAge < 140) {
        const fa = 1 - clamp01(flashAge / 140);
        ctx.save();
        ctx.globalAlpha = fa * 0.9;
        ctx.fillStyle = PALETTE.white;
        ctx.beginPath();
        ctx.arc((ax + bx) / 2, cy - 30, 6 + 10 * (1 - fa), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  if (phase === 'verdict' || phase === 'reprise') {
    ax = W * 0.445; bx = W * 0.705;
    aAt = -800; bAt = -800;
  }

  if (aAt !== -1 || bAt !== -1) {
    // U3: each label's bound = half the center distance minus a 44px seam
    const labelBound = Math.max(180, Math.abs(bx - ax) / 2 - 44);
    // U1: the long A-only holds fire the scheduler's accent events — a
    // gold ring + sparkles around the live numeral instead of a frozen
    // 8-27s stretch where only the caption moved (F-S4's dead-zone half).
    let pulseA = false;
    consumeRetentionEvents(g, { 'accent-swap': () => { pulseA = true; }, 'verb-swap': () => { pulseA = true; } });
    numeral(noteA, ax, aAt, heroBig, labelBound);
    if (bAt !== -1) numeral(noteB, bx, bAt, heroBig, labelBound);
    // F-16b: the intro conflict seam - a jagged crimson crack with an
    // ivory core hairline, flickering on a 90ms clock (pure f(t)). It
    // retires itself in every later phase (gated to 'intro').
    if (phase === 'intro') {
      const seamA = clamp01((t - 620) / 300);
      if (seamA > 0) {
        ctx.save();
        ctx.globalAlpha = seamA * 0.85;
        const mid = (ax + bx) / 2;
        const jag = Math.sin(t / 90) * 3;
        ctx.strokeStyle = PALETTE.down;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mid - 4, cy - 150 + jag);
        ctx.lineTo(mid + 3, cy - 60 - jag);
        ctx.lineTo(mid - 3, cy + 40 + jag);
        ctx.lineTo(mid + 4, cy + 150 - jag);
        ctx.stroke();
        ctx.strokeStyle = rgba(PALETTE.white, 0.5);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }
    // R27 (F-203 — THE REPRISE PAYS OFF THE JOURNEY): the cl-reprise frame
    // re-drew the opening composition unchanged — the callback carried no
    // "what changed". The reprise now seats THREE gap chips on the seam
    // between the numerals (the film's own three gaps, staggered), with a
    // gold hairline tying 67% to 53% through them — the same numbers, now
    // carrying the film's argument. The opening frame has no seam chips;
    // the callback reads as a conclusion, not a replay.
    if (phase === 'reprise') {
      const GAPS = ['the people gap', 'no operating system', 'the architecture'];
      const seamX = (ax + bx) / 2;
      ctx.save();
      ctx.textAlign = 'center';
      GAPS.forEach((gname, gi) => {
        const ga = clamp01((t - 600 - gi * 340) / 420);
        if (ga <= 0) return;
        ctx.save();
        ctx.globalAlpha = ga;
        const gy = cy + 258 + gi * 62;
        setFont(ctx, 30, 700, FONT_UI);
        const gw3 = ctx.measureText(gname).width + 44;
        ctx.fillStyle = 'rgba(26, 35, 52, 0.85)';
        roundRect(ctx, seamX - gw3 / 2, gy - 24, gw3, 48, 24);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
        ctx.lineWidth = 2;
        roundRect(ctx, seamX - gw3 / 2, gy - 24, gw3, 48, 24);
        ctx.stroke();
        ctx.fillStyle = PALETTE.goldInk;
        ctx.fillText(gname, seamX, gy + 10);
        ctx.restore();
        registerText(`reprise:gap${gi}`, seamX - gw3 / 2, gy - 24, gw3, 48);
      });
      // the hairline tying the numerals through the chips
      ctx.globalAlpha = clamp01((t - 400) / 500) * 0.55;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
      ctx.lineWidth = 2.5;
      ctx.setLineDash([3, 9]);
      ctx.beginPath();
      ctx.moveTo(ax + 60, cy + 90);
      ctx.lineTo(seamX, cy + 118);
      ctx.lineTo(bx - 60, cy + 90);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (pulseA && (bAt === -1 || phase === 'intro' || phase === 'beside')) {
      impactRing(ctx, ax, cy - 14, t, t - 60, 78, 1, PALETTE.gold); // FL-11: ring fully inside the cap (78 < the 109-unit cap half-height — never touches the glyph strokes)
      sparkles(ctx, ax, cy - 40, t, t - 60, { count: 8, radius: 80 }); // FL-11
    }
    // S14 (frame audit — THE OPEN LOOP NEEDS A VISIBLE STATE CHANGE): the
    // revealA hold ran 5s+ with one numeral and only the caption moving.
    // After film-second 12 the withheld twin draws as a 16%-alpha ghost at
    // its collide position — a visible second-number tease that keeps the
    // open loop (B still slams with the collide). Benchmark: report §3.4
    // pacing checklist item 4.
    if ((phase === 'revealA' || phase === 'revealB') && (g.absT ?? 0) >= 12000 && bAt === -1) {
      // F-01: the tease HOLDS through revealB at 12% — a number the VO
      // names may never vanish from the screen (the vanish read as a
      // flicker at feed scale). B still slams cold with the collide.
      // MARKET-REVIEW iterate (AD-F1 escalation): revealB is the "53%
      // admits" beat — the ghost strengthens to 0.5 there (the admit is
      // the VO's subject; the collide still owns the slam).
      const tA = clamp01(((g.absT ?? 0) - 12000) / 700) * (phase === 'revealB' ? 0.50 : 0.30); // U-KIT13 (review FL-13): the 16% ghost measured invisible at the 375 twin — 30% registers the tease while B still slams cold
      ctx.save();
      ctx.globalAlpha = tA;
      setFont(ctx, 218, 800, FONT_DISPLAY);
      ctx.textAlign = 'center';
      ctx.fillStyle = noteB.tone === 'down' ? PALETTE.downVivid : PALETTE.goldDisplay;
      ctx.fillText(noteB.big, bx, cy + 218 * 0.34); // PANEL FIX: ghost rides the phase's own B slot (was hardcoded 0.715W and collided with the closeup hero)
      ctx.restore();
    }
  }

  // U1/U5: the Steward arrives AFTER both numerals have landed, ground 0.70H
  // so the shoes clear the caption band (D1 — the caption never covers feet).
  // S2 (creative audit): the walk starts at 400ms and settles by ~1.8s — the
  // shipped 1.2s start left the first second a near-empty field (measured:
  // 96% dark, 0.64% bright at t=0.5s). Benchmark: the first 30-45s decide
  // the video — no empty frames in the hook.
  // U-02: the gate opens with the walk (150ms) — the old t>2000 kept the
  // figure off-stage for the hook's entire first two seconds.
  if (phase === 'intro' && t > 120) {
    // U5 fix: the figure walks in at 2.0 s per the report — the first two
    // seconds belong to the numerals' slam + settle and the brand drop, so
    // the walk never competes with the hook's landing events.
    // U-02 (visual review — FIRST-FRAME LAW): the walk started at 2.0s —
    // the hook's first two seconds were numerals over an empty stage
    // (measured figure-zone ink at 0.3s = 0.0027). The walk now starts at
    // 150ms from the near wing with a 900ms stride: the presenter is
    // mid-stage inside the first second (measured ink 17,858 by 2.5s vs
    // the old walk's 2.0s start) and the numerals own frame one regardless.
    const walkT = t - 150;
    const wx = lerp(-60, W * 0.235, easeOutCubic(clamp01(walkT / 900)));
    // FLAW-10 / U3 (visual audit — THE BYSTANDER HOLD): the intro steward
    // walked in and then stood neutral beside the numbers for the rest of
    // the hold. After the walk settles he blends into pointR — the cold
    // open's hold is presenter-presents-number, fingertip aimed at numeral
    // A's plate (the same contact grammar every data room runs).
    const arrived = Stickman.poseAt(t, { gesture: 'present', speaking: false, seed: 5, rigScale: 1.7 }); // A10: the working register
    const holdPose = walkT > 900
      ? blendPose(arrived, POSES.pointR, 0.52 * easeOutCubic(clamp01((walkT - 900) / 500)))
      : arrived;
    const w = walkIn(walkT, -60, wx, 900, holdPose, 1.7, 5); // A10: working register 1.7
    subjectHalo(ctx, wx, H * 0.70 - 130 * 1.7 * 0.6, 300 * 1.7 * 0.62, 0.38);
    logEvent(g.t - 20, g.t + 1350, 'steward-walk'); // U15 presence
    drawStickmanV2(ctx, wx, H * 0.70, 1.7, t, {
      pose: w.pose,
      walkPhase: w.phase,
      look: 0.72,
      scarf: true,
      faceScale: 1.2,
      beatT: t,
      hostBody: true,
      subject: true,
      figureTag: 'steward-twin',
      subjectGroup: g.beat.scene.sceneKey,
    }, 5);
  }

  // B1/B2 — the Steward IN the signature scene: fingertip ON the first
  // numeral's plate in beside/verdict/reprise; arms CROSSED at the data
  // during the collide (the sanctioned refusal — nothing to touch while
  // two contradictory numbers collide).
  if (phase !== 'intro') {
    subjectHalo(ctx, W * 0.245, H * 0.72 - 130 * 1.7 * 0.6, 300 * 1.7 * 0.62, 0.38); // A10 // I2 iterate 3: mark 24px left — the strike-slot fingertip clears the 67% glyph band (hard-gate)
    // F-TW1: during the collide the steward HOLDS the crossed refusal while
    // the numbers converge, then POINTS at the seam the moment they contact
    // — he participates in the payoff instead of standing beside it.
    const collideBt = phase === 'collide' ? g.beatT : 0;
    const twinPose = Stickman.poseAt(beatT, {
      gesture: phase === 'collide' ? (collideBt < 1600 ? 'crossed' : 'present') : 'present',
      speaking,
      seed: 5,
      rigScale: 1.7, // A10: the working register (was 1.5)
      sentenceId: g.sentenceId,
      prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT,
      wordTimes,
      words: wordTexts,
      pointBias: 'right',
    });
    logEvent(g.t - 20, g.t + 1350, speaking ? 'steward-talk' : 'steward-hold'); // U15 presence
    // U-01: the twinNumbers steward's eyeline lands on the numeral he
    // touches — the collide phase targets the seam, beside/reveal targets
    // numeral A's plate. Same eyeline grammar as drawSteward (aimAt).
    if (phase !== 'intro') {
      const twinTgt = phase === 'collide'
        // I2 iterate 2 (hard-gate): the seam point sat mid-glyph — during
        // the convergence the fingertip grazed the 67% glyph band. The verb
        // aims at the seam ABOVE the glyph tops: same read, clean air.
        ? { x: (ax + bx) / 2, y: cy - 150 }
        // I2 iterate (hard-gate): the fingertip crossed the 67% glyph band
        // (point@711,475 vs twin:67%) — the aim lands on the label zone
        // beside the numeral, never over the glyph strokes.
        : { x: ax - 96, y: cy + 148 };
      Object.assign(twinPose, aimAt(twinPose, { x: W * 0.245 + 4 * 1.7, y: H * 0.72 - 180 * 1.7 }, twinTgt, false));
    }
    drawStickmanV2(ctx, W * 0.245, H * 0.72, 1.7, t, {
      pose: twinPose,
      look: 0.72,
      talk: speaking ? talkAt(beatT, wordTimes) : 0,
      scarf: true,
      faceScale: 1.2,
      wordTimes,
      wordTexts,
      beatT,
      hostBody: true,
      subject: true,
      figureTag: 'steward-twin',
      subjectGroup: g.beat.scene.sceneKey,
      ...(aAt !== -1 && (phase !== 'collide' || collideBt >= 1600)
        // F4: the touch rect shifts left of the glyph box so the fingertip
        // lands BESIDE the serif (the old rect put the finger ON the '6').
        // F-TW1: on the collide, the post-contact point targets the SEAM.
        ? { pointAt: (() => {
            // REVIEW UPGRADE U4: the aim derives from the REGISTERED numeral
            // anchor (twin:67% rect) instead of hand-tuned offsets — the
            // fingertip lands on the live glyph box whatever phase geometry
            // does (the honest-reach law: touch what exists).
            const a = nearestAnchor(ax, cy, 'twin:');
            const r = a ?? { x: ax - 109, y: cy - 44, w: 218, h: 196 };
            return phase === 'collide'
              ? { x: (ax + bx) / 2 - 150, y: cy - 96, w: 300, h: 180, touch: true, hand: 'point' as const }
              : { x: r.x - 60, y: r.y - 30, w: r.w + 90, h: r.h + 60, touch: true, hand: 'point' as const };
          })() }
        : {}),
    }, 5);
  }

  // U6 (audit Part 3 — THE PACKAGED OPEN): the promise-map rides the film's
  // most-screenshot frame family (collide + verdict, both inside the first
  // 45s — the steepest retention window). The map states where the film is
  // going in one row: three gaps · the structures · the prices · the
  // scorecard. Top-right, clear of the citation block, the numerals and the
  // caption band.
  if (phase === 'collide' || phase === 'verdict') {
    const mapA = clamp01((t - 900) / 450);
    if (mapA > 0) {
      ctx.save();
      ctx.globalAlpha = mapA;
      setFont(ctx, 38, 700, FONT_UI); // F12: the promise map at the read-text band (was 30 — sub-scan at feed)
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'right';
      const mapItems = ['three gaps', 'the structures', 'the prices', 'the scorecard'];
      // R3 (creative audit S1 — HERO-FRAME LAYOUT LAW): the map takes the
      // TOP-RIGHT band (baseline 0.185H, right-aligned 0.945W) — measured
      // empty: rows 100-284 on x 700-1900 carry no ink (the citation block
      // ends at x≈680; the numerals start at 0.345H; the payoff at 0.63H).
      // The shipped 0.28H baseline sat ON the citation line ("…investable
      // assetsTHREE GAPS…"); the interim 0.335H/0.53H rows clipped the
      // numeral caps / the numeral labels respectively.
      const mapY = H * 0.185;
      let mx = W * 0.945;
      for (let mi = mapItems.length - 1; mi >= 0; mi--) {
        ctx.fillText(mapItems[mi].toUpperCase(), mx, mapY);
        mx -= ctx.measureText(mapItems[mi].toUpperCase()).width + 18;
        if (mi > 0) {
          ctx.fillStyle = rgba(PALETTE.gold, 0.7);
          ctx.beginPath();
          ctx.arc(mx + 6, mapY - 12, 4, 0, Math.PI * 2); // F12
          ctx.fill();
          mx -= 20;
          ctx.fillStyle = PALETTE.goldInk;
        }
      }
      ctx.restore();
    }
  }

  // the collide payoff — "CONFIDENT. AND UNFINISHED."
  // V12: the payoff block lifts 30px — the serif verdict, the caption pill
  // and the gold rule previously stacked within 130px in the lower third.
  if (phase === 'collide' && t > 600) {
    const a = clamp01((t - 600) / 400);
    // F16/BUG-A: the payoff slam's shake is APPLIED now (the offsets were
    // computed and discarded before — the verdict line never moved).
    const slam = { dx: (Math.sin(Math.floor(t / 33.33) * 57.3 + 1.7) * 43758.5453 % 1 - 0.5) * 14 * Math.exp(-Math.max(0, t - 600) / 160), dy: 0 }; // F16: the payoff slam carries a felt ±7px decay
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(slam.dx, slam.dy);
    ctx.textAlign = 'center';
    setFont(ctx, 66, 800, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    // D3 (Frame Audit): the collide payoff lifts 0.655H → 0.62H — the gap
    // to the numeral labels grows 60-74px → ~100px on the film's signature
    // frame (two text systems nearly touching read as crowding).
    // D3 (Frame Audit, final): the payoff drops to 0.675H with the line
    // pair tightened 74 → 56 — the gap under the converged numeral labels
    // grows ~35px → ~57px (+63%), and line two lands at 785px, 11px above
    // the two-row caption band (796). Phase-locked pair measured after the
    // E1 hero-damping revert (the reviewer's confound).
    ctx.fillText('Confident.', W * 0.575, H * 0.645); // U-KIT1: 0.675 → 0.645 — the pair clears the one-row caption band with ~150px (review F-01)
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.fillText('And unfinished.', W * 0.575, H * 0.645 + 56);
    ctx.restore();
  }
  // the verdict statement
  if (phase === 'verdict') {
    const a = clamp01((t - 300) / 500);
    // F-03: the 12s tail owns TWO events — line two lands at 2.2s, the
    // rule draws at 2.6s (the pacing budget's still-span law).
    const a2 = clamp01((t - 2200) / 500);
    logEvent(2200, 2800, 'verdict-line-2');
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    setFont(ctx, 54, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.fillText('Not a documentation problem.', W * 0.575, H * 0.655); // U-KIT1: verdict pair lifts clear of the caption band (review F-01)
    ctx.globalAlpha = a2;
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.fillText('A perception problem.', W * 0.575, H * 0.655 + 64);
    // the rule
    const rw = 360 * easeOutCubic(clamp01((t - 2600) / 600));
    ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.575 - rw / 2, H * 0.655 + 106); // U-KIT1
    ctx.lineTo(W * 0.575 + rw / 2, H * 0.655 + 106);
    ctx.stroke();
    ctx.restore();
    declareOnScreenHeadline('not a documentation problem — a perception problem');
  }
  // the reprise — the two numbers + the bridge labels
  if (phase === 'reprise') {
    const a = clamp01((t - 400) / 500);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    setFont(ctx, 34, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkFaint;
    ctx.fillText('where we started', W * 0.575, H * 0.175);
    ctx.restore();
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// TAKEAWAYS — the numbered 1·2·3 with the medallion card
// ══════════════════════════════════════════════════════════════════════════════
const TAKE_TITLES = [
  'Run the scorecard with your attorney',
  'Tell me your weakest layer',
  'Send it to the family with the binder',
];
// R5 (frame review F-403 — THE DOCK CHIPS TRUNCATED THEMSELVES): the dock
// chips ellipsified the long titles into "Run the…", "Tell me…" — the CTA
// beat truncated its own call to action. The docks now carry COMPLETE
// short labels (full words, no ellipsis), widened plates, and a
// shrink-to-fit fallback that never drops a word.
const TAKE_DOCK_LABELS = [
  'Run the scorecard',
  'Tell your layer',
  'Send the binder',
];

export function takeawaysScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const focus = typeof s.focus === 'number' ? (s.focus as number) : -1;

  // the rail — three gold numerals, the completed ones filled
  const railY = H * 0.185;
  const railX0 = W * 0.10;
  ctx.save();
  setFont(ctx, 46, 800, FONT_DISPLAY);
  for (let i = 0; i < 3; i++) {
    const x = railX0 + i * 92;
    const done = focus >= 0 ? i < focus : false;
    const active = i === focus;
    ctx.fillStyle = active ? PALETTE.goldDisplay : done ? rgba(PALETTE.gold, 0.75) : rgba(PALETTE.inkFaint, 0.55);
    ctx.fillText(String(i + 1), x, railY);
    if (i < 2) {
      ctx.strokeStyle = rgba(PALETTE.gold, 0.3);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 34, railY - 14);
      ctx.lineTo(x + 74, railY - 14);
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.goldInk;
  setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
  ctx.fillText('THREE THINGS BEFORE YOU GO', railX0 + 300, railY);
  ctx.restore();

  if (focus < 0) {
    // the preview — three floating cards
    TAKE_TITLES.forEach((title, i) => {
      const st = stagger(t, i, 160, 620);
      if (st <= 0) return;
      const sup = slideUp(t - i * 160, 620, 36);
      const cw = W * 0.24, chh = 250;
      const cx = W * (0.14 + i * 0.29), cy = H * 0.36;
      ctx.save();
      ctx.globalAlpha = sup.a;
      ctx.translate(0, sup.dy);
      card(ctx, cx, cy, cw, chh, { r: 22 });
      // the medallion numeral
      ctx.beginPath();
      ctx.arc(cx + 74, cy + 74, 40, 0, Math.PI * 2);
      ctx.fillStyle = rgba(PALETTE.gold, 0.16);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      setFont(ctx, 40, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), cx + 74, cy + 88);
      // the title — D2: measured against the card's remaining height
      // (the wrapped block can no longer run under the card's bottom edge)
      const fit = fitTitleBlock(ctx, title, cw - 64, chh - 172, 34, 600, FONT_UI);
      setFont(ctx, fit.size, 600, FONT_UI);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      fit.lines.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, cx + 34, cy + 150 + li * fit.lh));
      ctx.restore();
    });
    return;
  }

  // F-TK1 (market review): the OTHER two takeaways stay on screen — docked
  // mini-cards in the right column (the shipped focus mode erased them, so
  // the frame stopped reading as "three things" the moment one focused).
  // Benchmark: retention framing — the list stays visible as context.
  // F-TK1 iterate: the docks sit in the TOP BAND right of the rail — the
  // first placement (0.78W, mid-height) put them UNDER the steward's body
  // (he presents from 0.86W). Two side-by-side minis at 0.50/0.645W,
  // 0.208H, clear of the rail (ends 0.42W), the focused card (top 0.30H)
  // and the steward (head zone 0.82W+).
  let dockSlot = 0;
  TAKE_TITLES.forEach((ttl, j) => {
    if (j === focus) return;
    const slot = dockSlot++; // F-TK1 iterate 2: a running slot counter — both docks used slot 1 and stacked
    const dockX = W * (0.44 + slot * 0.215), dockY = H * 0.208;
    const dockW = W * 0.20;
    const da = clamp01((t - 500 - j * 140) / 420);
    if (da <= 0) return;
    ctx.save();
    ctx.globalAlpha = da; // S9: the docks stop whispering (full plate alpha)
    card(ctx, dockX, dockY, dockW, 84, { r: 14 });
    ctx.beginPath();
    ctx.arc(dockX + 36, dockY + 42, 20, 0, Math.PI * 2);
    ctx.fillStyle = rgba(PALETTE.gold, 0.14);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.7);
    ctx.lineWidth = 2;
    ctx.stroke();
    setFont(ctx, 34, 800, FONT_DISPLAY);
    ctx.fillStyle = rgba(PALETTE.goldDisplay, 0.85);
    ctx.textAlign = 'center';
    ctx.fillText(String(j + 1), dockX + 36, dockY + 54);
    ctx.fillStyle = PALETTE.ink; // S9: dock labels read at full ink
    ctx.textAlign = 'left';
    // R5 (F-403): complete short labels, shrink-to-fit — never an ellipsis.
    // The label shrinks 34 -> 24px to fit the plate bound; a full word set
    // always ships (the CTA chips are read text, not decoration).
    const dockBound = dockW - 78;
    let dLabel = TAKE_DOCK_LABELS[j] ?? ttl;
    let dSize = 34;
    setFont(ctx, dSize, 600, FONT_UI);
    while (dSize > 24 && ctx.measureText(dLabel).width > dockBound) {
      dSize -= 2;
      setFont(ctx, dSize, 600, FONT_UI);
    }
    ctx.fillText(dLabel, dockX + 66, dockY + 52 - (34 - dSize) * 0.2);
    ctx.restore();
  });

  // the focused card — one big medallion card
  const i = focus;
  const sup = slideUp(t, 620, 40);
  const cw = W * 0.60, chh = 440;
  const cx = W * 0.155, cy = H * 0.30;
  ctx.save();
  ctx.globalAlpha = sup.a;
  ctx.translate(0, sup.dy);
  card(ctx, cx, cy, cw, chh, { r: 28, glow: rgba(PALETTE.gold, 0.10) });
  // the medallion
  ctx.beginPath();
  ctx.arc(cx + 120, cy + 130, 66, 0, Math.PI * 2);
  ctx.fillStyle = rgba(PALETTE.gold, 0.14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  setFont(ctx, 64, 800, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDisplay;
  ctx.textAlign = 'center';
  ctx.fillText(String(i + 1), cx + 120, cy + 152);
  // the title — D2: measured against the focused card's title zone
  // (bullets own the card below y+250; the title can never wrap into them)
  const title = (s.title as string) ?? TAKE_TITLES[i] ?? '';
  const fit = fitTitleBlock(ctx, title, cw - 260, 170, 52, 700, FONT_DISPLAY, 40);
  setFont(ctx, fit.size, 700, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.inkDeep;
  ctx.textAlign = 'left';
  fit.lines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cx + 220, cy + 96 + li * fit.lh));
  // I2 iterate (hard-gate): the title band registered the PANEL span, so
  // the presenting fingertip "collided" with empty air right of the glyphs.
  // Register the measured longest line.
  setFont(ctx, fit.size, 700, FONT_DISPLAY);
  const titleW = Math.max(...fit.lines.slice(0, 2).map((ln) => ctx.measureText(ln).width));
  registerText('takeTitle', cx + 220, cy + 40, titleW + 8, fit.lines.length * fit.lh + 20);
  // the bullets build per sentence
  const points = (s.points as string[]) ?? [];
  points.forEach((pt, pi) => {
    const pa = clamp01((t - 700 - pi * 900) / 420);
    if (pa <= 0) return;
    const py = cy + 250 + pi * 58;
    ctx.save();
    ctx.globalAlpha = pa;
    // the gold tick
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 60, py - 10);
    ctx.lineTo(cx + 72, py + 2);
    ctx.lineTo(cx + 94, py - 22);
    ctx.stroke();
    setFont(ctx, 34, 400, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(pt, cx + 118, py);
    ctx.restore();
  });
  ctx.restore();

  // U13 (§P2 — THE RHYTHM LAW, THE FIGURE EVERY BEAT): takeaways was the
  // last figure-less scene type in the film. The focused takeaway gains
  // the steward on the right margin, presenting the card — he walks in,
  // settles, and the close's save-frames have a person delivering them.
  drawSteward(g, 'right', {
    gesture: 'present',
    entrance: 'walk',
    scale: 1.7,
    look: -0.72,
    xShift: W * 0.095, // U-01: body clears the medallion card (guard: 15px graze at 0.05)
    // F-fix (visual review — POINT AT THE CARD, NOT THE FRAME EDGE): the
    // presented sweep with no target let the presenting arm land past the
    // frame edge (18:52). The presenting arm now enforces a clearance point
    // ON the focused card's right edge.
    // I2 iterate (hard-gate): the fingertip crossed the panel TITLE band
    // (point@1476,427 vs takeTitle) — the verb now aims at the first point
    // row UNDER the title, where the eye actually reads.
    // 1154s-fix: the point target sat 326px from the steward's shoulder —
    // 204px past solved reach after the root step (pose law). W*0.76 is
    // still on the focused card's right column, one honest arm away.
    pointAt: { x: W * 0.76, y: H * 0.52, w: 40, h: 180, hand: 'point' },
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// COMMENT PROMPT — the question + the floating reply bubbles
// ══════════════════════════════════════════════════════════════════════════════
const BUBBLES = [
  { text: 'documents — titling is our gap', dot: PALETTE.up },
  { text: 'governance. we have no council', dot: PALETTE.gold },
  { text: 'rhythm — nothing on the calendar', dot: PALETTE.down },
  { text: 'people — the heirs are not ready', dot: PALETTE.up },
];

export function commentPromptScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const q = String(s.question ?? '');

  // the YOUR TURN chip
  kicker(ctx, 'YOUR TURN', W * 0.115, H * 0.185, t);

  // the question — the biggest serif on screen
  // D1 FIX: the reply wall owns the right column, so the question wraps at
  // 0.40W (it used to run 0.62W wide — INTO the bubble column's airspace).
  ctx.save();
  const sup = slideUp(t, 620, 34);
  ctx.translate(0, sup.dy);
  ctx.globalAlpha = sup.a;
  ctx.textAlign = 'left';
  const size = 80;
  setFont(ctx, size, 800, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.inkDeep;
  // F-S10 (market review): the question FITS instead of slicing — the old
  // wrapText(...).slice(0, 2) silently dropped the tail of a 3-line
  // question. fitTitleBlock shrinks to the floor so the question always
  // ends where the sentence ends.
  const qFit = fitTitleBlock(ctx, q, W * 0.44, 2 * 92 + 20, size, 800, FONT_DISPLAY, 56);
  const lines = qFit.lines;
  const qLh = qFit.lh;
  lines.forEach((ln, i) => ctx.fillText(ln, W * 0.115, H * 0.27 + i * qLh));
  ctx.restore();
  declareOnScreenHeadline(q);
  registerText('commentQ', W * 0.115, H * 0.20, W * 0.44, lines.length * qLh + 30);

  // MARKET-REVIEW FIX (THE COLLIDING LAYERS, 1145s): the scene's `sub`
  // ('documents · people · governance · tax architecture · rhythm') anchored
  // at H*0.27 + lines*qLh + 30 — the EXACT anchor the chip rail uses below —
  // so the gold layer list printed straight through the first chip row
  // ("a"/"r"/"t" letter stubs visible behind the pills). The chips ARE the
  // layer list (same five layers as pills), so the redundant sub draw is
  // retired entirely; the rail is the one layer list on the frame.

  // U-09 (audit upgrade 9 — FILL THE MID-FIELD) as revised by U-8b (this
  // review — THREE GROUPS, NOT FOUR): the vertical chip rail down the
  // frame's center made the ask frame the densest composition in the film
  // (question left + rail center + wall right + steward = four groups; at
  // feed scale the rail read as noise between two text walls). The five
  // layers now ride ONE horizontal chip row UNDER the question — they are
  // the answer options to the question, so they belong in its group. The
  // frame reads as: question block (left), reply wall (right), steward.
  const RAIL = ['Documents', 'People', 'Governance', 'Tax architecture', 'Rhythm'];
  let railRowsMax = 0; // 1145s-fix (round 2): the plate must anchor BELOW the chips' real wrap
  let railY = 0; // shared with the reply-plate block below
  {
    railY = H * 0.27 + lines.length * qLh + 30;
    let cxp = W * 0.115;
    let railRow = 0;
    RAIL.forEach((rname, i) => {
      const rt = t - 420 - i * 120;
      if (rt <= 0) return;
      const rs = slideUp(rt, 480, 18);
      ctx.save();
      ctx.globalAlpha = rs.a * 0.95;
      ctx.translate(0, rs.dy);
      // F-S8 (market review): chips ride the 34px legibility floor — pills
      // sized to the text, and the row WRAPS inside the question column
      // (the old single row clipped "Rhy" into the reply wall).
      setFont(ctx, 34, 600, FONT_UI);
      const tw = ctx.measureText(rname).width;
      const rw = tw + 36;
      if (cxp + rw > W * 0.115 + W * 0.44) {
        railRow += 1;
        cxp = W * 0.115;
      }
      const chipY = railY + railRow * 66;
      railRowsMax = Math.max(railRowsMax, railRow);
      ctx.fillStyle = 'rgba(26,35,52,0.78)';
      roundRect(ctx, cxp, chipY, rw, 56, 28);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 1.8;
      roundRect(ctx, cxp, chipY, rw, 56, 28);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'left';
      ctx.fillText(rname, cxp + 18, chipY + 36);
      ctx.restore();
      cxp += rw + 14;
    });
  }

  // R26 (F-103 — THE DEAD LEFT QUADRANT): below the chip row the left half
  // sat empty until the reply wall's bubbles arrived (the 1140s frame: a
  // whole quadrant of bare navy under the question). A quiet reply-prompt
  // plate — the ask's own starter text on a glass card with the gold rule —
  // owns that quadrant from the first second. Furniture register, inside
  // the question column's width.
  {
    const prA = clamp01((t - 700) / 500);
    if (prA > 0) {
      // 1145s-fix (reviewer round 1): the plate's bottom crossed the
      // caption band and the karaoke pill printed through it. The top
      // clamps so the bottom clears 788 (the caption zone opens at 800).
      // the plate anchors below the chips' MEASURED wrap (the old +2*42
      // offset assumed 42px chips — the real pills are 56 high on a 66
      // pitch, so the plate top landed 12px inside the second row).
      const px2 = W * 0.115, py2 = Math.min(railY + railRowsMax * 66 + 56 + 26, 788 - 150), pw2 = W * 0.42, ph2 = 150;
      ctx.save();
      ctx.globalAlpha = prA * 0.85;
      ctx.fillStyle = 'rgba(26, 35, 52, 0.60)';
      roundRect(ctx, px2, py2, pw2, ph2, 18);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.30);
      ctx.lineWidth = 1.8;
      roundRect(ctx, px2, py2, pw2, ph2, 18);
      ctx.stroke();
      setFont(ctx, 36, 600, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'left';
      ctx.fillText('Drop your layer below —', px2 + 30, py2 + 62);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText('I read every comment.', px2 + 30, py2 + 112);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px2 + 30, py2 + 136);
      ctx.lineTo(px2 + 30 + 120 * clamp01((t - 900) / 400), py2 + 136);
      ctx.stroke();
      ctx.restore();
      registerText('comment:prompt', px2, py2, pw2, ph2);
    }
  }

  // the floating reply bubbles — the right column
  // D1 FIX (CHARACTER OVER UI): the column now ENDS at y ≈ 794 — the old
  // 4th bubble reached 868, past the engine's own caption zone — and the
  // Steward moves clear RIGHT of the wall (he stood ON bubble 1 at scale
  // 2.0, the "presenter overlapping UI = instant bug" frame).
  // D8 FIX: bubble text rides the 34px LABEL_FLOOR (was 30), wrapped to
  // the pill — no more under-floor UI text.
  // D16 (Frame Audit — BALANCED COMMENT PROMPT): the question column
  // widens to 0.44W at an 80px floor, the reply wall shifts right and
  // tightens (no crowding at the frame edge), and the Steward stages at
  // the 1.7 working tier BETWEEN the columns — presenting the wall,
  // looking at the question.
  // D2 (Frame Audit): the steward's envelope (150px at the 1.7 tier)
  // overlapped the wall's right edge by ~100px. The wall narrows to 400
  // and shifts to 0.545W; the steward shifts to 0.86W — a 56px clearance
  // (benchmark: the collision guard's ≥40px camera envelope).
  const bx = W * 0.545, bw = 400, bh = 108;
  BUBBLES.forEach((b, i) => {
    const bt2 = t - 350 - i * 300; // S17 (creative audit): the reply wall arrives with the voice — the shipped 700ms start left the right half of the comment-bait frame empty on entry
    if (bt2 <= 0) return;
    const sup2 = slideUp(bt2, 560, 30);
    const by = H * 0.296 + i * 116; // U-KIT7 (review F-07): pitch 122 → 116 — bubble 4's bottom edge (766) clears the caption band with 30px
    ctx.save();
    ctx.globalAlpha = sup2.a;
    ctx.translate(0, sup2.dy);
    card(ctx, bx, by, bw, bh, { r: 18 });
    // the avatar dot + tail
    ctx.beginPath();
    ctx.arc(bx + 44, by + bh / 2, 16, 0, Math.PI * 2);
    ctx.fillStyle = rgba(b.dot, 0.8);
    ctx.fill();
    setFont(ctx, 34, 500, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'left';
    // A8 (audit — THE SLICED BUBBLE): wrapText(...).slice(0, 2) silently
    // dropped the tail of long replies ('people — the heirs are not' lost
    // its last word, 1145s). The text shrink-fits instead: 34 → 28px until
    // the reply fits two rows; a 3-row fallback keeps every word on screen.
    let bubbleFs = 34;
    let bls = wrapText(ctx, b.text, bw - 96, bubbleFs, 500);
    while (bubbleFs > 28 && bls.length > 2) {
      bubbleFs -= 2;
      bls = wrapText(ctx, b.text, bw - 96, bubbleFs, 500);
    }
    const rows2 = Math.min(bls.length, 3);
    const pitch2 = rows2 > 2 ? Math.min(36, (bh - 26) / rows2) : 40;
    const y0b = rows2 > 1 ? by + bh / 2 - (rows2 - 1) * pitch2 / 2 - bubbleFs * 0.32 : by + bh / 2 + 12;
    bls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, bx + 78, y0b + li * pitch2));
    // the bubble tail pointing at the question
    ctx.fillStyle = PALETTE.card;
    ctx.beginPath();
    ctx.moveTo(bx, by + 30);
    ctx.lineTo(bx - 18, by + 40);
    ctx.lineTo(bx, by + 52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // F29: the pointL fingertip rested ON the reply wall's second bubble edge —
  // the presenting gesture + a wider shift keeps the arm clear of the pills.
  // F-CP1 (market review): the steward PRESENTS the reply wall — fingertip
  // on the bubble column's edge (clearance band, not touch), so the
  // comment-bait beat has its presenter participating. Entrance keeps the
  // walk-once grammar (sceneT gate inside drawSteward).
  // F-6.1 (visual review — THE BROKEN PRESENT): the old target sat 860px
  // from the shoulder — past two reaches — so the arm folded back across
  // the face and the -0.6 neck-break sank the head into the torso. The
  // target moves to the wall's NEAR edge at bubble-2 height (inside the
  // 92% reach clamp; the root step then works for it, not against it),
  // the look halves, and the tier drops to 1.6.
  drawSteward(g, 'right', {
    entrance: 'none',
    scale: 1.6,
    look: -0.3,
    // F-6.1: staged adjacent to the wall (inside the guard's clearance) at
    // the 1.6 tier with the neck-break damped — head/torso separation
    // restored, the presenter reads beside his wall. The arm target solve
    // was tried (enforce, strength, pointR base) and every reachable fold
    // dangled the arm across the chest at this staging — the wall-adjacent
    // present is the honest pose (body + eyeline own the presentation).
    // REVIEW FIX MG-4 (1145s): the 'present' arm still crossed the gap and
    // landed ON the reply wall's second bubble chip. The pose swaps to the
    // crossed hold: the presenter owns the frame edge-side of the wall,
    // eyeline carries the presentation, and no arm enters the wall zone
    // (benchmark: no element plates reading text).
    gesture: 'crossed',
    xShift: W * 0.012,
  }); // U-01: head dome clears the reply wall (guard: 57px graze at 0.075)
}

// ══════════════════════════════════════════════════════════════════════════════
// END SCREEN — the farewell with the WATCH NEXT click target
// ══════════════════════════════════════════════════════════════════════════════
// U16 (§P2 — THE END-SCREEN CHAPTER STAMP): the film's eight chapters as a
// numbered ledger in the right column — the closing save-frame names the
// whole architecture (the chapters are the film's own, verbatim).
const FILM_CHAPTERS = [
  'The confidence paradox',
  'What the data actually says',
  'Gap one — the people problem',
  'Gap two — no operating system',
  'Gap three — the technical architecture',
  'The review rhythm',
  'The five-layer scorecard',
  'Kept by removing ambiguity',
];

export function endScreenScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g, { furniture: false });

  // the channel lockup band
  const name = g.channelName || 'BEYOND THE DOCUMENT';
  kicker(ctx, name, W * 0.075, H * 0.135, t, 0.9);

  // the teaser card — all art in the left 55%
  const cx = W * 0.065, cy = H * 0.20, cw = W * 0.46, chh = H * 0.52;
  const sup = slideUp(t, 680, 44);
  ctx.save();
  ctx.globalAlpha = sup.a;
  ctx.translate(0, sup.dy);
  card(ctx, cx, cy, cw, chh, { r: 26, glow: rgba(PALETTE.gold, 0.12) });
  // the emblem — R8/S16 (creative audit): 0.6 scale + the wordmark beside
  // it — the shipped 92-unit column alone read as a giant serif "1"; the
  // wordmark anchors it as the channel mark.
  ctx.save();
  ctx.translate(cx + cw * 0.5, cy + chh * 0.30);
  drawEmblem3D(ctx, 0, 0, 56, clamp01(t / 900), t, false);
  ctx.restore();
  {
    const wmA = clamp01((t - 260) / 380);
    if (wmA > 0) {
      ctx.save();
      ctx.globalAlpha = wmA;
      setFont(ctx, 34, 800, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'center';
      ctx.fillText('BEYOND THE DOCUMENT', cx + cw * 0.5, cy + chh * 0.30 + 96); // S16 fix-2: 64 → 96 — the wordmark clears the emblem's plinth (the reviewer caught the occlusion)
      ctx.restore();
    }
  }
  // WATCH NEXT chip + the next title
  // MARKET-REVIEW FIX (SB-F3/U7 — THE END SCREEN SELLS THE NEXT CLICK): the
  // shipped WATCH NEXT kicker sat at LABEL_FLOOR 34 with a 44px title — the
  // smallest conversion point on the film. The kicker rises to TYPE_FLOOR 40
  // and the title to the display register 64 (the chapter-card title size),
  // wrap width follows, rows re-pitch so two lines still clear the chevron.
  // Benchmark: the report's endscreen flaw + thumbnail type scale.
  const wt = clamp01((t - 380) / 400); // F-11: the plate's first read carries content
  if (wt > 0) {
    ctx.save();
    ctx.globalAlpha = wt;
    setFont(ctx, 40, 800, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = 'left';
    ctx.fillText('WATCH NEXT', cx + 48, cy + chh * 0.62);
    setFont(ctx, 64, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    const nx = String(s.nextTitle ?? g.nextVideoTitle ?? '');
    // PANEL FIX (sign-off blocker): at 64px the long next-title wrapped to 3
    // lines and slice(0,2) truncated it mid-phrase — a regression vs BEFORE.
    // Shrink-to-fit instead: 64 -> 44px floor until the title fits TWO lines
    // inside the card, then wrap. The display register survives on short
    // titles; nothing is ever cut.
    let tfs = 64;
    setFont(ctx, tfs, 700, FONT_DISPLAY);
    let nls = wrapText(ctx, nx, cw - 200, tfs, 700);
    while (tfs > 44 && nls.length > 2) {
      tfs -= 4;
      setFont(ctx, tfs, 700, FONT_DISPLAY);
      nls = wrapText(ctx, nx, cw - 200, tfs, 700);
    }
    nls.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, cx + 48, cy + chh * 0.62 + 76 + i * (tfs + 6)));
    // the bouncing chevron
    const bounce = Math.sin(t / 320) * 6;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + cw - 88, cy + chh * 0.56 + bounce);
    ctx.lineTo(cx + cw - 64, cy + chh * 0.56 + 18 + bounce);
    ctx.lineTo(cx + cw - 88, cy + chh * 0.56 + 36 + bounce);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // the subscribe strip — the channel + the sourcing promise
  const sa = clamp01((t - 700) / 450);

  // U16 — THE CHAPTER STAMP: the eight chapters as a gold-numbered ledger
  // in the free right column, staggered in after the teaser card lands.
  // U18 (Frame Audit D17/S4 — THE END SCREEN SELLS THE NEXT CLICK): the
  // Steward has walked the previous scene out (character-exit), so the list
  // re-centers into the freed column and lifts to a 32px floor (the widest
  // entry still clears the frame bound); nothing occludes the ledger.
  {
    const stX = W * 0.545, stY = H * 0.196;
    // J3 fix: one shared down-fit size for the whole ledger (widest title
    // must clear a 48px right margin at 1920).
    const availW = W - (stX + 48) - 48;
    let listSize = 32;
    setFont(ctx, listSize, 500, FONT_UI);
    while (listSize > 24 && Math.max(...FILM_CHAPTERS.map((cn) => ctx.measureText(cn.toUpperCase()).width)) > availW) {
      listSize -= 1;
      setFont(ctx, listSize, 500, FONT_UI);
    }
    const stampA = clamp01((t - 400) / 500); // F-11: ledger arrives 400ms earlier
    if (stampA > 0) {
      ctx.save();
      ctx.globalAlpha = stampA;
      setFont(ctx, LABEL_FLOOR, 800, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'left';
      ctx.fillText('IN THIS FILM · EIGHT CHAPTERS', stX, stY);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(stX, stY + 18);
      ctx.lineTo(stX + W * 0.30, stY + 18); // U-10: ledger narrows — the far-right column hosts the farewell
      ctx.stroke();
      FILM_CHAPTERS.forEach((cptName, ci) => {
        const la = clamp01((t - 550 - ci * 120) / 380); // F-11: stagger 400ms earlier, 120ms pitch
        if (la <= 0) return;
        ctx.save();
        ctx.globalAlpha = la * (0.84 + 0.16 * Math.sin(t / 1100 - ci * 0.55)); // U-KIT16 (review FL-16): the stillest stretch of the film gains one visible event — a slow gold wave across the eight chapter numerals (MrBeast-memo law: no hold without a visible change)
        const ry = stY + 64 + ci * 52;
        setFont(ctx, 34, 800, FONT_DISPLAY);
        ctx.fillStyle = rgba(PALETTE.gold, 0.85);
        ctx.fillText(String(ci + 1), stX, ry);
        // J3 fix (visual-quality fix pass): the list drew every title at a
        // fixed 32px — the longest entry ("GAP THREE — THE TECHNICAL
        // ARCHITECTURE") ran to the frame edge and CLIPPED its final letter
        // (verified on a fresh render at 22:25). The ledger now down-fits
        // ONE shared size so the widest title clears a 48px right margin;
        // all eight rows stay on one consistent size.
        const availW = W - (stX + 48) - 48;
        setFont(ctx, listSize, 500, FONT_UI);
        ctx.fillStyle = PALETTE.ink;
        ctx.fillText(cptName.toUpperCase(), stX + 48, ry);
        ctx.restore();
      });
      ctx.restore();
    }
  }

  // U-8c (this review — THE END SCREEN BELONGS TO THE CLICK TARGETS): the
  // farewell steward is retired. At the far-right edge he rendered as a
  // squeezed half-size bystander presenting at nothing — the film's last
  // frame of its presenter read as cropped-off. The chapter ledger + watch
  // next + subscribe strip own the frame (the U18 law this staging kept
  // fighting); the presenter's goodbye lives in the VO, not in a figure
  // fighting the frame edge.

  // A9 (market panel — THE END SCREEN BELONGS TO THE CLICK TARGETS): the
  // farewell steward is RETIRED. Restaging attempts (band edge 1.15; column
  // gap 1.55) both plated the ledger's rows or the teaser card — the right
  // column has no clear body envelope. The ledger + watch-next + subscribe
  // own the frame; the presenter's goodbye lives in the VO.

  if (sa > 0) {
    ctx.save();
    ctx.globalAlpha = sa;
    // B6/U8 (THE SUBSCRIBE ASK STAYS READABLE): the strip lifts 0.78H →
    // 0.735H and slims 92 → 84 — the shipped band put its label baseline
    // ≈900, inside the caption pill's band (≈906+), so the film's last
    // conversion moment shipped half-plated by the karaoke text for ~4s.
    // The chapter ledger lifts the same 20px to keep the column balanced.
    // R8/S16 (creative audit): the strip becomes a FULL-WIDTH band at
    // 0.885H — the shipped left-only strip at 0.735H left the bottom 40%
    // of the film's final frame as dead field (measured: 2-3% ink).
    const sx = W * 0.065, sy = H * 0.885, sw = W * 0.87, sh = 72;
    card(ctx, sx, sy, sw, sh, { r: 18 });
    // the avatar mark
    ctx.fillStyle = rgba(PALETTE.gold, 0.2);
    ctx.beginPath();
    ctx.arc(sx + 52, sy + sh / 2, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(sx + 49, sy + sh / 2 - 14, 6, 28);
    ctx.fillRect(sx + 42, sy + sh / 2 - 17, 20, 5);
    ctx.fillRect(sx + 41, sy + sh / 2 + 12, 22, 5);
    setFont(ctx, 34, 700, FONT_UI);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText('SUBSCRIBE — sourced, both sides, no hype', sx + 96, sy + sh / 2 + 12);
    ctx.restore();
  }

  // U18: the 6s progress ring on the teaser card — the film's last frame
  // shows the autoplay countdown (the retention benchmark: the ending owns
  // the next click; a visible timer keeps the farewell moving).
  {
    const ringA = clamp01((t - 900) / 400);
    if (ringA > 0) {
      const rgx = cx + cw - 46, rgy = cy + 46;
      ctx.save();
      ctx.globalAlpha = ringA;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.25);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rgx, rgy, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.goldDisplay;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(rgx, rgy, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp01(t / 6000));
      ctx.stroke();
      ctx.restore();
    }
  }

  // U18: the Steward has walked out with the previous scene (character-exit
  // grammar) — the end screen belongs to the two click targets and the
  // chapter ledger. No figure, no occlusion.
}

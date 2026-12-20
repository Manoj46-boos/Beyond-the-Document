/**
 * AURUM data scenes: the vault rooms. Stat cards, comparison bars, split
 * numbers, the donut, the dot field, the governance stack, the balance
 * scale, the state regimes map, and the three-structure board. Every scene
 * sits on the AURUM field with its source line on screen — the citation IS
 * the design.
 */

import { clamp, clamp01, easeOutCubic, easeOutQuad, easeInOutSine, easeOutBack, lerp, springTo, stagger, fmtCountUp, seamArrival, hashStr } from './easing';
import {
  PALETTE, rgba, roundRect, setFont, card, chip, chipWidth, hexLerp, mixHex, readableNote, plate,
  CAPTION_ZONE_TOP, LABEL_FLOOR, FONT_DISPLAY, FONT_UI,
} from './theme';
import { impactRing, sparkles, microShake, slideUp, popIn, dropSettle, camState, depthShift, subjectHalo, logEvent } from './effects';
import { sourceTag, sceneTitle, wrapText, barRow, pieChart, dotGrid as dotField, statCard, lineChart } from './charts';
import { Stickman, walkIn, POSES, blendPose, type Pose } from './stickman';
import { drawStickmanV2, talkAt } from './stickman-v2';
import { qcDrawValue } from './qc';
import { tracePoint } from './upgrade/contact'; // U-03: the chart-follow verb
import { registerRect as registerRectSafe, registerText, declareHostContact, resolveFigureClash } from './collision';
import { noteTruncation } from './theme';
import { registerFigure } from './scale-law';
import { declareOnScreenHeadline, type SceneCtx } from './scene-context';
import { paintBg, scenePlate, chapterFamily, setRoomLook } from './theme';
import { semanticTone, noveltyBeats, consumeRetentionEvents } from './upgrades';
// U-01: the opt-in 3D host path (BTD_3D_HOST=1)
import { host3dEnabled, drawHost3D, plateForGesture } from './upgrade/host3d';
import { SCRIPT } from './script-data';
import { ZONES, assertLayout } from './layout-law';

export { sourceTag };

// ── the shared data room ──────────────────────────────────────────────────────
function bg(
  g: SceneCtx,
  opts: { furniture?: boolean; vault?: boolean } = {}
): void {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? 'neutral';
  setRoomLook(opts.vault ? 'lab' : 'studio');
  paintBg(ctx, W, H, t, tone);
  scenePlate(ctx, W, H, tone, 0.8, chapterFamily(g.chapterIdx), { furniture: opts.furniture !== false });
}

/**
 * U-06 (audit upgrade 6 — RETENTION CADENCE ON THE DATA): fire the engine's
 * impact ring at the scene's HERO OBJECT at each scheduled accent-swap /
 * take moment of the novelty scheduler. The verb rotation inside steward()
 * already changes the FIGURE; this changes the DATA too — the market law
 * that a 20-minute explainer shows a visible image change every few seconds.
 * 420ms pulse, deterministic, scrub-safe (pure function of g.t − nb.at).
 */
function heroRing(g: SceneCtx, hx: number, hy: number, radius = 110): void { // F11: default ring inside the hero object's clear margin (was 150)
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    // the scheduler hash-gates the 0.52 beat as 'accent-swap' OR 'prop'
    // (hash < 0.5 ? accent : prop) — the ring fires on either, plus 'take'
    if (nb.kind !== 'accent-swap' && nb.kind !== 'take' && nb.kind !== 'prop') continue;
    const dt = g.t - nb.at;
    if (dt > 0 && dt < 420) impactRing(g.ctx, hx, hy, g.t, g.t - dt, radius, 1, PALETTE.gold);
  }
}

/** The AURUM scene title — Playfair ivory, gold underline sweep. */
function title(
  g: SceneCtx,
  text: string,
  x: number,
  y: number,
  maxW = 1500
): void {
  const { ctx, t } = g;
  const a = clamp01(t / 420);
  // U15 (§P2 — NUMBERS FIRST): on the data scenes the TITLE shrinks to a
  // KICKER — uppercase 34px in the gold-ink register — so the hero numeral
  // (150-218px) leads the frame, unchallenged.
  const label = text.toUpperCase();
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  const size = fitShrink(ctx, label, maxW, 34, FONT_UI);
  ctx.font = `800 ${size}px ${FONT_UI}`;
  ctx.fillText(label, x, y);
  registerText('sceneTitle', x, y - size, Math.min(maxW, ctx.measureText(label).width), size * 1.2);
  // the gold underline — one sweep, deterministic variant by hash
  const vw = ctx.measureText(label).width;
  const rw = vw * 0.42 * easeOutCubic(clamp01((t - 260) / 620));
  ctx.strokeStyle = rgba(PALETTE.gold, 0.9);
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 22);
  ctx.lineTo(x + 2 + rw, y + 22);
  ctx.stroke();
  ctx.restore();
  declareOnScreenHeadline(text);
}

function fitShrink(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  size: number,
  family: string
): number {
  let s = size;
  setFont(ctx, s, 700, family);
  while (ctx.measureText(text).width > maxW && s > 30) {
    s -= 2;
    setFont(ctx, s, 700, family);
  }
  return s;
}

/**
 * A small side Steward for the data rooms (1.2–1.45 rig, participant
 * register). B1 FIX (market review §2.1 — CHARACTER-IN-DATA): this helper
 * existed with ZERO call sites — the presenter and the data never shared a
 * frame in 20 minutes. Every data scene now stages him beside its hero
 * object with the hand solved ONTO the data (the IK contact / pointAt
 * system), which is the report's "no set piece on screen longer than 8
 * seconds without the figure touching it" rule, wired.
 */
function steward(
  g: SceneCtx,
  xIn: number,
  opts: {
    gesture?: string;
    scale?: number;
    groundY?: number;
    look?: number;
    reactionPose?: string;
    seed?: number;
    /** B2 (CONTACT NUMBERS): IK-solve the near hand onto a scene point —
     *  the grip/brace verb (holding a card edge, loading a pan). */
    contact?: { x: number; y: number; hand?: 'fist' | 'point' | 'palm'; bend?: 1 | -1; easeAt?: number };
    /** B2: pointAt a scene rect — fingertip terminates on its boundary
     *  (touch: 4–8px INSIDE, physically on the data). */
    pointAt?: { x: number; y: number; w: number; h: number; touch?: boolean; hand?: 'point' | 'palm'; strength?: number; enforce?: boolean };
    /** A5 (PROPS WITH CONTEXT): held-card props always carry their real
     *  content — the grey placeholder blob is retired. */
    prop?: 'coffee' | 'thumb' | 'holdCard' | 'coinStack';
    holdCardData?: { value: string; label: string };
    /** U1/U3 (WIRE THE CHARACTER IN — ONE WALK PER CARD): the figure
     *  WALKS to its mark from `walkFrom` (the previous column's stance),
     *  then the C1 arrival settle blends the stride into the contact
     *  pose. A teleport between columns reads as a layout bug; a walk
     *  reads as a presenter moving to the next exhibit. */
    walkFrom?: number;
    walkMs?: number;
    /** S13/R3: the satchel finally ships — the data-room steward carries
     *  his material (the prop existed with ZERO call sites). */
    satchel?: boolean;
  } = {}
): void {
  const { ctx, W, H, t, beatT, speaking, wordTimes, wordTexts } = g;
  logEvent(g.t - 20, g.t + 1350, speaking ? 'steward-talk' : 'steward-hold'); // U15 presence
  const seed = opts.seed ?? 5;
  // U2 (visual audit — THE OWNERSHIP FLOOR), corrected by the market-review
  // pass (F-S2 ROOT CAUSE — THE SILENT RE-SCALE): the old floor clamped every
  // explicit caller rig up to 1.9, so each scene's stance/gutter math — which
  // was computed at the scale the caller PASSED (trioColumns' 1.45 gutter
  // body ~126px, balanceScale's 1.5 stance bounds) — drew ~30% larger than
  // assumed, and the figure crossed card edges (870s) and stance bounds. An
  // explicit caller scale is a designed staging and is honored now, subject
  // to the scale-law subject floor (1.35 ≈ 8% of frame height); the 1.9
  // presenter register stays the default when no scale is passed.
  const scale = opts.scale !== undefined ? Math.max(opts.scale, 1.35) : 1.9;
  // U2 follow-up (guard-verified): the 1.9 rig's feet band grew ~12px past
  // the caption pill band at the old grounds (barsCompare 105s/122.5s).
  // The MARK moves up, never the figure down: the wrapper clamps every data
  // room's ground to 0.705H — inside the floor plane, feet clear of captions.
  const groundY = Math.min(opts.groundY ?? H * 0.68, H * 0.705);
  // R7 (X-1 — THE FIGURE ON THE TEXT LAW): the data rooms resolve the mark
  // against every reading-text rect already registered this frame, so the
  // steward can never ship standing on axis labels, chip rows or card text.
  const x = resolveFigureClash(
    xIn, 105 * (scale / 1.9), groundY - 340 * scale, groundY,
    { dir: xIn < W * 0.5 ? 'left' : 'right' }
  );
  // U-01 (the 3D host, opt-in): with BTD_3D_HOST=1 the HOLD pose draws the
  // rigged 3D Steward plate (assets/host3d/, rendered by the Blender kit)
  // at the same mark/ground/scale the 2D figure would take. Walk-ins and
  // contact/IK beats keep the 2D figure - a static plate cannot walk or
  // solve a fingertip onto a moving target (honest limitation, review App.B).
  // Flag off = the 2D film, byte for byte.
  if (host3dEnabled() && opts.walkFrom === undefined && !opts.contact && !opts.pointAt?.touch) {
    const h3ok = drawHost3D(ctx, plateForGesture(opts.gesture), x, groundY, scale, 1);
    if (h3ok) {
      logEvent(g.t - 20, g.t + 1350, speaking ? 'steward-talk' : 'steward-hold');
      return;
    }
  }
  const look = opts.look ?? 0.72;
  // A2/U6 (STAGING VERB ROTATION — market review §2.2): the side steward
  // shipped ONE verb (stand left, present) across ~25 data beats — the
  // human layer never changed while the camera did, so the figure became
  // wallpaper after the grammar was learned. The film's own retention
  // scheduler (noveltyBeats) now rotates the gesture on the group clock
  // and fires a lean-in reaction at the first swap: a visible change every
  // few seconds at the FIGURE, not just the camera. Applies when the
  // caller gives no gesture or the neutral default; keyed stagings
  // (trioColumns' own rotation, per-beat gestures) are respected.
  const explicitGesture = opts.gesture;
  const wantsRotation = (!explicitGesture || explicitGesture === 'present') && !opts.contact && !opts.pointAt; // U-KIT2b: a solved verb owns the arm; the rotation never fights it (review F-06)
  // U-KIT2e (review FL-06): count keys raise the FAR arm overhead (lAU −96)
  // — with a solved grip or point on the near arm the frame carried two
  // competing arm duties and the overhead fist pointed away from the data.
  // A solved verb owns both arms: counts demote to present beside a verb.
  const safeGesture = explicitGesture && explicitGesture.startsWith('count') && (opts.contact || opts.pointAt) ? 'present' : explicitGesture;
  let pose = Stickman.poseAt(beatT, {
    gesture: safeGesture ?? 'present',
    verbOwned: !!(opts.contact || opts.pointAt), // U-KIT2f (FL-06)
    speaking,
    seed,
    rigScale: scale, // U5: screen-constant accent travel at this rig
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts,
    // B2: the sentence gestures PRESENT TOWARD the data — the cycle's
    // pointing slots aim at the hero object, never into dead space.
    pointBias: look >= 0 ? 'right' : 'left',
  });
  if (wantsRotation) {
    const nbsA = noveltyBeats(g.d, String(g.beat.scene.sceneKey));
    const swaps = nbsA.filter((nb) => nb.kind === 'verb-swap' && g.t >= nb.at).length;
    if (swaps > 0) {
      const rot = ['present', 'thumbUp', 'shrug'];
      const alt = Stickman.poseAt(beatT, {
        gesture: rot[Math.min(swaps, rot.length - 1)],
        speaking,
        seed: seed + swaps,
        sentenceId: g.sentenceId,
        prevSentenceId: g.prevSentenceId,
        sentenceT: g.sentenceT,
        wordTimes,
        words: wordTexts,
        pointBias: look >= 0 ? 'right' : 'left',
      });
      pose = blendPose(pose, alt, 0.8);
      // the lean-in reaction — for ~700ms after the first swap the figure
      // leans INTO the data with a brow raise (anticipation → accent).
      const firstAt = nbsA.find((nb) => nb.kind === 'verb-swap')?.at ?? -1;
      const since = g.t - firstAt;
      if (since >= 0 && since < 700) {
        pose = {
          ...pose,
          lean: (pose.lean ?? 0) + 8 * Math.sin(Math.PI * (since / 700)),
          browRaise: (pose.browRaise ?? 0) + 0.3,
        };
      }
    }
  }
  // R5 (Frame Audit U4 — AIM AT): the head yaw and lean COMMIT to the
  // scene's target — "the figure points at the data" must read as LOOKING
  // at the data (bearing-solved yaw, capped at the rig's 14°, half carried
  // into the lean). Benchmark: the report's C5 eyeline law.
  {
    const tgt5raw = opts.contact ?? (opts.pointAt ? { x: opts.pointAt.x + (opts.pointAt.w ?? 0) / 2, y: opts.pointAt.y + (opts.pointAt.h ?? 0) / 2 } : undefined);
    const tgt5 = tgt5raw ? { ...tgt5raw, y: Math.max(tgt5raw.y, groundY - 205 * scale) } : undefined; // U-KIT2: eyeline follows the clamped target
    if (tgt5) {
      const shX5 = x + 4 * scale;
      const shY5 = groundY - 180 * scale;
      const dx5 = (tgt5.x - shX5) * (look >= 0 ? 1 : -1);
      const dy5 = tgt5.y - shY5;
      const bearing5 = Math.atan2(dx5, Math.max(40, Math.abs(dy5) + 120)) / (Math.PI / 180);
      const yaw5 = Math.max(-14, Math.min(14, bearing5 * 0.5));
      // F06 (visual review — THE HUNCH): the lean carry halves (0.35 → 0.2)
      // and the TOTAL lean clamps to ±6° — the presenter leans in, never
      // cranes (the research law: pose-carried authority, no bowing).
      pose = { ...pose, headYaw: (pose.headYaw ?? 0) + yaw5, lean: (pose.lean ?? 0) + yaw5 * 0.2 };
      // U-2.8 (this review — NO GROTESQUE LEAN): the stacking above (aim
      // lean + verb-rotation lean-in + the sentence strike's ±2°) can
      // compound past 20° on side rigs — the torso reads as about-to-fall
      // (the k-300s frame). When the steward solves toward a target the
      // TOTAL lean clamps to the presenter band (±6°): a presenter leans
      // in, a bow is a different verb.
      pose = { ...pose, lean: Math.max(-6, Math.min(6, pose.lean ?? 0)) };
    }
  }
  // U-KIT2 (review F-05/F-02): THE PRESENTING-ARM LAW. Targets above chest
  // height (groundY − 205·scale) fold the IK back at the presenter's face;
  // the verb then reads 'hand at cheek' (twinNumbers 10s, curve 134s, quote
  // cards, host 560s) and on the toolkit beats the fold holds as a hunch.
  // Every contact/point target clamps to chest-or-below BEFORE the solve.
  {
    const yCap = groundY - 205 * scale;
    if (opts.contact && opts.contact.y < yCap) opts.contact = { ...opts.contact, y: yCap };
    // F-01 (round 2): an ENFORCE pointAt keeps its own rect — enforce
    // semantics are "the solve fires ONLY when the pose's own hand reaches
    // the zone" (stickman-v2), so dragging the target down to the chest band
    // MANUFACTURED touches the caller never staged: trioColumns' header-band
    // rect was silently rewritten to y≈464 — the chip-stack zone — and the
    // solve then parked the fingertip on the "you stay in" chip (870s).
    // Non-enforce targets keep the chest clamp (the U-KIT2 fold law).
    if (opts.pointAt && !opts.pointAt.enforce && opts.pointAt.y < yCap) opts.pointAt = { ...opts.pointAt, y: yCap };
  }
  // U-KIT2g (review FL-06 iterate): with a solved verb the FAR arm keeps
  // the same calm clamp the host path carries (U-2.7 round-2) — it never
  // rides above the shoulder line, so the figure reads one coordinated
  // gesture instead of two competing arm duties.
  if (opts.contact || opts.pointAt) {
    pose = { ...pose, lAU: Math.max(pose.lAU ?? 0, -14), lAL: Math.max(pose.lAL ?? 0, -18) };
  }
  const exitP = camState.exitCharP;
  let ex = x;
  let walkPhase: number | undefined;
  let p2: Pose = pose;
  let exitFade = 1;
  if (exitP > 0) {
    // V10: the walk-out clamps INSIDE the frame (the body never slides
    // half-cropped under the edge) and fades over the last 18% instead.
    // I2 fix (visual-quality fix pass): the exit walked RIGHT (+420px) from
    // every staging — the data rooms sit left, and the incoming scene's
    // cards occupy the content column (x0 >= 0.29W), so the outgoing
    // steward strode straight THROUGH the entering plates: head over the
    // source kicker, torso over the hero numeral ("07"/"iewed", verified on
    // a fresh render at 210 s — the review's statCards occlusion). The exit
    // now leaves AWAY from the content column: figures staged left exit
    // stage-left, figures staged right exit right.
    const halfBody = 78 * scale;
    const exitDir = x < W * 0.42 ? -1 : 1;
    const rawX = ex + exitP * 420 * exitDir;
    ex = Math.max(halfBody + 6, Math.min(W - halfBody - 6, rawX));
    walkPhase = exitP * 2.2;
    p2 = Stickman.walkPose(walkPhase % 1, 1);
    exitFade = exitP > 0.82 ? clamp01(1 - (exitP - 0.82) / 0.18) : 1;
  }
  // U1/U3 — THE WALK-IN + C1 ARRIVAL SETTLE: stride from the mark's
  // neighbor, blend into the keyed contact pose over 700ms with the
  // weight-absorption dip. The contact IK engages only once the figure
  // is on its mark (a solved hand mid-stride reads as a glide).
  let contactDeferred = false;
  if (opts.walkFrom !== undefined && opts.walkFrom !== x) {
    const walkMs = opts.walkMs ?? 820;
    const walkT = clamp01(beatT / walkMs);
    const e = easeOutCubic(walkT);
    ex = opts.walkFrom + (x - opts.walkFrom) * e;
    walkPhase = e * 1.7;
    if (beatT < walkMs) {
      p2 = Stickman.walkPose(walkPhase % 1, 1);
      contactDeferred = true;
    } else {
      const sp = clamp01((beatT - walkMs) / 700);
      if (sp < 1) {
        p2 = blendPose(Stickman.walkPose(walkPhase % 1, 1), pose, easeInOutSine(sp));
        p2 = { ...p2, rootY: (p2.rootY ?? 0) - Math.sin(sp * Math.PI) * 5 };
      } else {
        // U-4.5c (this review — THE ROOT-CAUSE FIX): the walk clock retired
        // once the settle completes. The shipped wrapper kept walkPhase set
        // forever, and the v2 contact solver skips while walkPhase is
        // defined (it draws the walk's swinging arm instead) — so a steward
        // that ever walked could NEVER land a contact verb: the scale
        // scene's fist, the trio grip, the stack grip all fell short.
        // Retiring the clock also stops the walk-dust emitter from firing
        // on a standing figure.
        walkPhase = undefined;
      }
    }
  }
  // the lit halo — the figure reads as lit IN the room (B5's key light)
  subjectHalo(ctx, x, groundY - 130 * scale * 0.6, 300 * scale * 0.62, 0.38); // E1: the halo drops one register - the figure, not its glow, carries the contrast
  if (exitFade < 1) ctx.save();
  if (exitFade < 1) ctx.globalAlpha = exitFade;
  drawStickmanV2(ctx, ex, groundY, scale, t, {
    pose: p2,
    walkPhase,
    look,
    talk: speaking ? talkAt(beatT, wordTimes) : 0,
    scarf: true,
    faceScale: 1.2,
    rigBase: opts.scale, // A13/U3: detail tiers freeze on the scene's base rig
    wordTimes,
    wordTexts,
    beatT,
    hostBody: true,
    subject: true,
    figureTag: 'steward-side',
    subjectGroup: g.beat.scene.sceneKey,
    contact: contactDeferred ? undefined : opts.contact,
    pointAt: opts.pointAt,
    prop: opts.prop,
    holdCardData: opts.holdCardData,
    satchel: opts.satchel ?? false, // U-2.4: the data-room steward PRESENTS exhibits — the bag is a desk-staging costume (scenes-host keeps it via deskMode)
  }, seed);
  if (exitFade < 1) ctx.restore();
  registerFigure(g.beat.scene.sceneKey, 'steward-side', 'subject', scale, H, false);
}

// ══════════════════════════════════════════════════════════════════════════════
// STAT CARDS — the hero number(s) on the value planes
// ══════════════════════════════════════════════════════════════════════════════
// F-SC2 (market review): "$30M" / "501" / "72%" all count — the old
// /^\d+$/ gate popped prefixed numerals fully formed. Pure regex extract,
// fmtCountUp on the numeric core, prefix/suffix re-attached.
const COUNTABLE = /^([$]?)(\d+)(\.\d+)?([M+%]?)$/;
const countBig = (big: string, k: number): string => {
  const m = COUNTABLE.exec(big);
  if (!m) return big;
  // MARKET-REVIEW FIX (MG-F3 — THE SCREENSHOT-PROOF ROLL): the odometer roll
  // passed through arbitrary full-length intermediates (955 while the script
  // says 1014) — a paused feed could capture a wrong number with a real
  // caption under it. The roll is PREFIX-PROGRESSIVE: the integer digits
  // reveal left-to-right (1 -> 10 -> 101 -> 1014), the decimal part follows
  // only after the integer completes, and the suffix lands in the final
  // stretch. No intermediate ever shows a wrong-length value. Duration is
  // unchanged (520 ms — inside the report's <= 1.2 s fast-roll bound).
  const r = clamp01((k - 0.4) / 0.6); // the roll window the callers drive
  const intPart = m[2];
  const decPart = m[3] ?? '';
  const suffix = m[4] ?? '';
  const intProg = clamp01(r / 0.8);
  const intShown = intPart.slice(0, Math.max(1, Math.ceil(intProg * intPart.length)));
  const decProg = clamp01((r - 0.8) / 0.2);
  const decCore = decPart.replace('.', '');
  const decShown = decPart && r >= 0.8
    ? '.' + decCore.slice(0, Math.max(1, Math.ceil(decProg * decCore.length)))
    : '';
  const suffixShown = r >= 0.9 ? suffix : '';
  return m[1] + intShown + decShown + suffixShown;
};

export function statCardsScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const cards = (s.cards as Array<{ big: string; label: string; tag?: string; tone?: string }>) ?? [];
  const n = cards.length;
  const heroW = n === 1 ? 860 : 660;
  const gap = 80;
  const totalW = n * heroW + (n - 1) * gap;
  // B1 (CHARACTER-IN-DATA): the content column shifts right; the Steward
  // owns the left third of the frame and his hand lands ON the hero card.
  const x0 = (W - totalW) / 2 + W * 0.115;
  const cy = H * 0.36;
  const ch = 380;
  // D6 FIX (ONE STAT-CARD LAYOUT, SEVEN USES — 12% OF THE FILM THE SAME
  // FRAME WITH DIFFERENT NUMBERS): three compositions now rotate by
  // sceneKey, deterministic per beat: 'diag' (the cascade — card two drops
  // 64px and tilts −1.3°, a gold connector ties the pair), 'bridge' (the
  // gap made physical — a gold arrow lozenge carries the comparison
  // between the plates), and U14's 'hero' (ONE hero plate carrying the
  // 218px numeral, the second card demoted to a gold-ruled MARGINAL
  // ANNOTATION at the plate's right).
  // U14 (§P2 — VARY THE CARD GRAMMAR): the hash spread covers all three
  // across the six keys — seven identical compositions was a pattern the
  // eye learned to skip.
  // V8 (market panel): the rotation gains a FOURTH grammar — 'ledger', two
  // full-width horizontal rows (numeral cell + label column), a genuinely
  // different silhouette from the plate pair — and the spread widens to
  // hash % 4 so seven uses no longer collapse onto three compositions.
  const vSeed = Math.abs([...String(g.beat.scene.sceneKey ?? 'st')].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  // UPGRADE KIT U4 + U1 (this review): the plate stagger keys to the
  // sceneKey-run clock — NOT min(sceneT, t). The shipped min() always picked
  // the BEAT clock (g.t resets at every beat start), so the sceneT branch
  // was dead code and every multi-beat statCards run re-dealt its cards.
  // sceneT continues across beats inside a run and resets only when the 12s
  // cap opens a new group — the deliberate re-staging case.
  const ct = g.sceneT;
  const HOLD_KEYS = new Set(['da-card', 'pe-methods', 'te-1014']);
  // B9 (Frame Audit — NO 25 S OF THE SAME GRAMMAR): consecutive beats that
  // share a sceneKey must not repeat the variant. The seed now mixes the
  // BEAT's own VO (a pure per-beat identity — scrub-safe), and if the
  // previous beat on the same sceneKey picked the same grammar, this one
  // rotates one slot. Benchmark: the report's four-grammar rotation law.
  // F-SC1 (market review): the variant keys to the SCENE RUN (the existing
  // sceneKey hash), NOT the beat — the per-beat re-seed re-dealt the same
  // facts into a different layout on every beat of a run (layout whiplash
  // that reads as inconsistency). One run, one grammar; the 12s re-split
  // keeps the same key so re-splits do not re-deal either. Benchmark:
  // visual identity = consistent composition language per scene.
  const beatSeed = vSeed;
  const VARIANT_ORDER = ['diag', 'ledger', 'bridge', 'hero'] as const;
  let variant = n === 2 ? VARIANT_ORDER[beatSeed % 4] : 'hero';
  if (HOLD_KEYS.has(String(g.beat.scene.sceneKey ?? '')) && variant === 'ledger') variant = 'hero';
  {
    let prevSame = false;
    let prevVariantPicked: string | null = null;
    outer: for (const ch of SCRIPT) {
      for (let bi = 0; bi < ch.beats.length; bi++) {
        const b = ch.beats[bi];
        if (b === g.beat) {
          for (let pj = bi - 1; pj >= 0; pj--) {
            if (String(ch.beats[pj].scene?.sceneKey) === String(g.beat.scene.sceneKey)) {
              prevSame = true;
              const pvSeed = Math.abs([...(String(g.beat.scene.sceneKey) + '|' + String(ch.beats[pj].vo ?? '').slice(0, 32))].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
              const pn = (ch.beats[pj].scene as { cards?: unknown[] }).cards?.length ?? 0;
              prevVariantPicked = pn === 2 ? VARIANT_ORDER[pvSeed % 4] : 'hero';
              break outer;
            }
            break; // different sceneKey between — stop
          }
          break outer;
        }
      }
    }
    if (prevSame && prevVariantPicked === variant) {
      variant = VARIANT_ORDER[(VARIANT_ORDER.indexOf(variant as 'diag') + 1) % 4];
      if (HOLD_KEYS.has(String(g.beat.scene.sceneKey ?? '')) && variant === 'ledger') variant = 'hero';
    }
  }
  // U9: the card entrance family — hash-rotated per sceneKey: 0 coil-slide,
  // 1 drop-settle, 2 wipe-on (the accent bar sweeps the card's top edge).
  const entranceFam = Math.floor(hashStr(String(g.beat.scene.sceneKey ?? '')) * 3);
  // S9 (frame audit — DEAD GLASS IN THE HERO PLATE): the fixed 420px plate
  // shipped empty glass under short labels. The plate fits its content:
  // label rows measured at the shipped 40px label font, floor 340 (the hero
  // keeps its frame presence), ceiling 420 (the shipped register).
  const heroLabelFitRows = (() => {
    const c0 = cards[0];
    if (!c0) return 2;
    setFont(ctx, 40, 500, FONT_UI);
    return Math.max(1, wrapText(ctx, c0.label, heroW - 88, 40, 500).length);
  })();
  const heroCy = variant === 'hero' ? H * 0.32 : cy;
  const heroCh = variant === 'hero'
    ? Math.max(330, Math.min(420, 44 + (String(cards[0]?.big ?? '').length > 5 ? 170 : 218) + 72 + Math.max(0, heroLabelFitRows - 1) * 48 + 58)) // S9: content-fit (numeral band + label rows + chip slot)
    : ch;
  const cardX = (i: number) => x0 + i * (heroW + gap) - (variant === 'diag' ? i * 70 : 0); // U-01: the cascade card clears the right edge under the reaction camera
  const cardY = (i: number) => heroCy + (variant === 'diag' ? i * 64 : 0);

  // D3 (Frame Audit — THE $ GLYPH READ): Playfair's dollar stroke sits so
  // tight against the following digit that the 150px hero read "Si0M+" in
  // the feed twin. Numerals that start with "$" render the sign with a
  // fixed 10px kern gap — one glyph width, both registers.
  const drawNum = (num: string, x: number, y: number, size: number, color: string, align: 'left' | 'center'): void => {
    setFont(ctx, size, 800, FONT_DISPLAY);
    ctx.textAlign = align;
    ctx.fillStyle = color;
    if (num.startsWith('$')) {
      const restW = ctx.measureText(num.slice(1)).width;
      if (align === 'center') {
        const total = ctx.measureText('$').width + 10 + restW;
        ctx.fillText('$', x - total / 2 + ctx.measureText('$').width / 2, y);
        ctx.fillText(num.slice(1), x - total / 2 + ctx.measureText('$').width + 10 + restW / 2, y);
      } else {
        ctx.fillText('$', x, y);
        ctx.fillText(num.slice(1), x + ctx.measureText('$').width + 10, y);
      }
    } else {
      ctx.fillText(num, x, y);
    }
  };

  // V8 — THE LEDGER GRAMMAR: two full-width horizontal rows with a
  // gold-ruled numeral cell left and the label column right — a different
  // silhouette from every plate composition; the steward POINTS at the
  // top row's numeral cell instead of gripping a plate edge.
  if (variant === 'ledger' && n === 2) {
    const rowW = W * 0.62, rowH = 210, rowX = x0 - 60, rowY0 = H * 0.30;
    cards.forEach((c, i) => {
      const st = stagger(ct, i, 260, 680);
      if (st <= 0) return;
      const ry = rowY0 + i * (rowH + 46);
      const sup = slideUp(ct - i * 260, 680, 42);
      ctx.save();
      ctx.globalAlpha = sup.a;
      ctx.translate(0, sup.dy);
      card(ctx, rowX, ry, rowW, rowH, { r: 26 });
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(rowX + 300, ry + 30);
      ctx.lineTo(rowX + 300, ry + rowH - 30);
      ctx.stroke();
      const numA = clamp01((ct - 300 - i * 260) / 520);
      const num = COUNTABLE.test(c.big) ? countBig(c.big, 0.4 + 0.6 * numA) : c.big;
      // panel round 2: the numeral cell is 232px wide — wide figures like
      // "$30M" shrink to fit it (they crossed the row's divider rule into
      // the label column at the fixed 118px).
      setFont(ctx, 118, 800, FONT_DISPLAY);
      let numSz = 118;
      while (numSz > 64 && ctx.measureText(num).width > 216) {
        numSz -= 6;
        setFont(ctx, numSz, 800, FONT_DISPLAY);
      }
      drawNum(num, rowX + 60, ry + rowH / 2 + numSz * 0.42, numSz,
        c.tone === 'down' ? PALETTE.downVivid : c.tone === 'gold' ? PALETTE.goldDisplay : PALETTE.inkDeep, 'left');
      registerText(`ledgerBig:${i}`, rowX + 56, ry + 26, 232, 132);
      setFont(ctx, 40, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const ls = wrapText(ctx, c.label, rowW - 400, 40, 500);
      ls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, rowX + 340, ry + 76 + li * 50));
      if (c.tag) chip(ctx, c.tag.toUpperCase(), rowX + 340, ry + rowH - 66, { size: 28, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45) });
      ctx.restore();
    });
    steward(g, x0 - 210, {
      scale: 1.7,
      gesture: 'present',
      look: 0.72,
      groundY: H * 0.72,
      pointAt: { x: rowX, y: rowY0, w: 300, h: rowH, hand: 'point' },
    });
    if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
    return;
  }

  // A10 (audit — THE FACT PRINTED TWICE): when the steward HOLDS card 2
  // (holdIt), the marginal annotation draws the same value beside him —
  // 392s shipped '35%' twice on one frame. Card 2 stands down ENTIRELY on
  // the held beats: the held card is the only place that fact exists.
  const holdItEarly = HOLD_KEYS.has(String(g.beat.scene.sceneKey ?? '')) && variant === 'hero' && cards.length > 1;

  cards.forEach((c, i) => {
    if (holdItEarly && variant === 'hero' && i === 1) {
      // U-KIT5 (review F-10): the held card's SLOT stays on the wall — a
      // recessed plate so the right third keeps mass and the hold reads as
      // 'lifted out of the deck', not as a hole.
      // F2 FIX (visual review — THE EMPTY CARD): the shipped slot rendered a
      // chrome-stripped CARD (hairline + breathing gold glow) with nothing
      // in it — the universal read is "layout not finished loading" (review
      // frame 391s, High). Dressed instead of dropped: the slot renders as
      // a RECESSED NICHE — a darker wall inset with a soft inner shadow and
      // NO border chrome, so it reads as architecture (the niche a card
      // was lifted from), never as an empty card. Benchmark: premium UI
      // shades intentional negative space; chrome around nothing reads as
      // placeholder (the dashed-placeholder law this block already cites).
      const sx2 = cardX(1), sy2 = cardY(1);
      const slotA = clamp01((ct - 500) / 500) * 0.52;
      if (slotA > 0.01) {
        ctx.save();
        ctx.globalAlpha = slotA;
        // the recess — one dark inset, no stroke, no glow
        ctx.fillStyle = 'rgba(7, 11, 18, 0.42)';
        roundRect(ctx, sx2 + 8, sy2 + 10, heroW - 16, heroCh - 20, 24);
        ctx.fill();
        // the inner shadow — a soft top-edge gradient, the "depth" cue
        const inset = ctx.createLinearGradient(0, sy2 + 10, 0, sy2 + 74);
        inset.addColorStop(0, 'rgba(0, 0, 0, 0.30)');
        inset.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = inset;
        roundRect(ctx, sx2 + 8, sy2 + 10, heroW - 16, 64, 24);
        ctx.fill();
        ctx.restore();
        // UPGRADE R2 (independent review fix, tested): the bare niche still
        // read as an EMPTY CARD at feed scale (the 101s render verified the
        // "layout not finished loading" read survived the recess). The slot
        // now carries the held card's LABEL in a dim marginal register —
        // the value stays exclusive to the held card (A10 kept), the slot
        // reads as an intentional demoted annotation, never as dead glass.
        const nlA = clamp01((ct - 700) / 500) * 0.8;
        if (nlA > 0.01) {
          ctx.save();
          ctx.globalAlpha = nlA;
          ctx.textAlign = 'left';
          ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx2 + 44, sy2 + 74);
          ctx.lineTo(sx2 + 108, sy2 + 74);
          ctx.stroke();
          setFont(ctx, 38, 500, FONT_UI);
          ctx.fillStyle = rgba(PALETTE.inkSoft, 0.85);
          const nls = wrapText(ctx, String(cards[1]?.label ?? ''), heroW - 96, 38, 500);
          nls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, sx2 + 44, sy2 + 128 + li * 50));
          if (nls.length > 3) {
            setFont(ctx, 30, 600, FONT_UI);
            ctx.fillStyle = rgba(PALETTE.goldInk, 0.75);
            ctx.fillText('— presented on stage', sx2 + 44, sy2 + 128 + 3 * 50);
          }
          ctx.restore();
        }
      }
      return;
    } // U-KIT5: slot replaces the bare return (A10 rule kept — no duplicated facts)
    const st = stagger(ct, i, 220, 680);
    if (st <= 0) return;
    // U9: the rotated entrance family (see entranceFam above)
    const sup = entranceFam === 1 ? dropSettle(ct - i * 220, 620, 20) : slideUp(ct - i * 220, 680, 42);
    const x = cardX(i);
    const y = cardY(i);
    const isHeroPlate = variant === 'hero' && i === 0;
    const isAnno = variant === 'hero' && i > 0;
    ctx.save();
    ctx.globalAlpha = sup.a;
    // A2 fix (visual-quality fix pass): the entrance gains ANTICIPATION and
    // OVERSHOOT — a 90 ms counter-dip (+14px, the wind-up the move resists)
    // before the slide, and an easeOutBack scale settle (1.045 → 1.0) on
    // landing. The shipped entrance was a single ease-out with no wind-up
    // (review strip S5): the cheapest premium tell in the genre.
    const eT = ct - i * 220;
    const dip = eT < 90 ? 14 * (eT / 90) : 0;
    const overK = clamp01((eT - 260) / 420);
    const over = 1 + 0.045 * Math.pow(1 - overK, 2) * (overK < 1 ? 1 : 0);
    ctx.translate(0, sup.dy + dip);
    ctx.translate(x + heroW / 2, y + heroCh / 2);
    ctx.scale(over, over);
    ctx.translate(-(x + heroW / 2), -(y + heroCh / 2));
    // the diag variant tilts the second plate (the cascade read)
    ctx.translate(x, y);
    if (variant === 'diag' && i === 1) ctx.rotate(-0.046); // F24: the cascade tilt doubles so the variant reads as a different composition
    if (!isAnno) card(ctx, 0, 0, heroW, heroCh, { r: 30, glow: c.tone === 'gold' ? rgba(PALETTE.gold, 0.14) : undefined, reg: { x, y: y + sup.dy } }); // U-01: screen-space rect
    // the accent bar — the tone's metal edge, drawing on
    const barW = (entranceFam === 2 ? heroW - 88 : 120) * easeOutCubic(clamp01((ct - 400 - i * 220) / 500)); // U9: wipe-on sweeps the card edge
    if (!isAnno) {
      ctx.fillStyle = c.tone === 'down' ? PALETTE.down : c.tone === 'gold' ? PALETTE.gold : PALETTE.up;
      roundRect(ctx, 44, 44, barW, 8, 4);
      ctx.fill();
    }
    // the big numeral — count-up when numeric
    // U14: the HERO plate rides the top of the report's 150-218 numeral
    // band (218 for short figures, 170 for long); the pair layouts keep
    // the 110/150 register.
    const numA = clamp01((ct - 260 - i * 220) / 520);
    const num = COUNTABLE.test(c.big)
      ? countBig(c.big, 0.4 + 0.6 * numA)
      : c.big;
    const bigSize = isHeroPlate ? (c.big.length > 5 ? 170 : 218) : c.big.length > 5 ? 110 : 150;
    let heroLabelRows = 0;
    if (!isAnno) {
      drawNum(num, 44, 52 + bigSize, bigSize,
        c.tone === 'down' ? PALETTE.downVivid : c.tone === 'gold' ? PALETTE.goldDisplay : PALETTE.inkDeep, 'left');
      qcDrawValue(String(c.big), 'wall-card'); // U-10 dup-value law
      {
        // U-01: register the GLYPH band, not the layout band — the old rect
        // started 44px above the cap (and ran to the label zone), so the
        // guard flagged the card's own tag chip and the contact fist.
        setFont(ctx, bigSize, 800, FONT_DISPLAY);
        const numW = Math.min(ctx.measureText(String(num)).width + 12, heroW - 88);
        const capH = bigSize * 0.72;
        registerText(`statBig:${i}`, x + 44, y + sup.dy + 52 + bigSize - capH, numW, capH * 1.06);
      }
      // the label — wrapped beneath (U8: the feed type ladder — reading
      // labels ride the 40px floor). Panel round 2: the baseline carries a
      // 26px clearance under the numeral's descender — the 40px label may
      // never touch the glyph above it.
      setFont(ctx, 40, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const ls = wrapText(ctx, c.label, heroW - 88, 40, 500);
      heroLabelRows = ls.slice(0, 3).length;
      ls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, 44, 44 + bigSize + 72 + li * 48));
    } else {
      // U14 — THE MARGINAL ANNOTATION: the second card's fact demoted to a
      // gold-ruled margin note beside the hero plate (the grammar the
      // report names: single hero card + marginal annotation).
      // D3 (Frame Audit): the annotation wears a real (smaller) glass plate
      // — bare text beside a plated hero read as a missing card, not a
      // deliberate demotion.
      const noteA = clamp01((ct - 500 - i * 220) / 520);
      ctx.save();
      ctx.globalAlpha = noteA;
      card(ctx, -34, 0, 470, 292, { r: 24 });
      ctx.textAlign = 'left';
      ctx.strokeStyle = rgba(PALETTE.gold, 0.65);
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(96, 44);
      ctx.stroke();
      // F-SC3 (market review): the demoted fact's numeral rides 84px (was
      // 64 — under every floor the engine declares); label reflowed under.
      drawNum(num, 0, 44 + 84, 84,
        c.tone === 'down' ? PALETTE.downVivid : c.tone === 'gold' ? PALETTE.goldDisplay : PALETTE.inkDeep, 'left');
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const nls = wrapText(ctx, c.label, 360, 34, 500);
      nls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, 0, 44 + 124 + li * 40));
      if (c.tag) chip(ctx, c.tag.toUpperCase(), 0, 44 + 124 + nls.slice(0, 3).length * 38 + 16, { size: 26, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45), reg: { x: x, y: y + sup.dy + 44 + 124 + nls.slice(0, 3).length * 38 + 16 } }); // U-01: screen-space
      ctx.restore();
    }
    // the tag chip — panel round 2: the chip rides BELOW the wrapped label
    // block (44+bigSize+72 + rows*48 + 18), never at a fixed heroCh-78
    // where a 3-row label ran its third line through the pill.
    // UPGRADE KIT U3 (frame-audit P0, te-1014 @10:30): with heroCh 420 and
    // the 218px numeral, the below-label slot formula clamped to heroCh−64
    // = 356 — INSIDE the two-row label block (baselines 334/382), printing
    // the "IRC §1014" pill straight through "based for income tax". The
    // chip now sits at the label block's real bottom + 12; when that slot
    // does not exist inside the plate, it moves to the designed header slot
    // (right of the accent bar) instead of overlapping the label.
    if (c.tag && !isAnno) {
      const ta = clamp01((ct - 800 - i * 220) / 420);
      const labelBottom = 44 + bigSize + 72 + Math.max(0, heroLabelRows - 1) * 48 + 14;
      const fitsBelow = labelBottom + 44 <= heroCh - 12;
      // FLAW-4 (visual audit — THE CHIP THAT HUNG OFF-CARD): the header slot
      // right-aligned from a measured width without checking it FIT — a wide
      // citation (BERNSTEIN · WEALTH BEYOND MEASURE 2026) computed a negative
      // tagX, hung off the card's left edge and plated the steward's head.
      // Three honest slots: below-label → header → ABOVE the plate's top-left
      // (always empty air), and the header slot only when the chip fits it.
      const chipW = chipWidth(ctx, c.tag.toUpperCase(), { size: 28 });
      const fitsHeader = chipW <= heroW - 88;
      let tagY: number;
      let tagX: number;
      if (fitsBelow) { tagY = labelBottom; tagX = 44; }
      else if (fitsHeader) { tagY = 30; tagX = heroW - 44 - chipW; }
      else { tagY = -58; tagX = 44; }
      if (ta > 0) chip(ctx, c.tag.toUpperCase(), tagX, tagY, { size: 28, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45), alpha: ta, reg: { x: x + tagX, y: y + sup.dy + tagY } }); // U-01: screen-space
    }
    ctx.restore();
    // the landing event
    const landT = 420 + i * 220; // keyed via ct below
    if (!isAnno && ct - landT > 0 && ct - landT < 700) {
      impactRing(ctx, x + heroW / 2, y + heroCh / 2, ct, ct - landT, 260, 1, PALETTE.gold);
      sparkles(ctx, x + heroW - 90, y + 120, ct, ct - landT, { count: 8, radius: 130 });
    }
  });

  // the D6 connectors — the pair reads as ONE composition, not two cards
  // S3 (creative audit): the connector path moved OFF the presenter's
  // gesture corridor — it now leaves card 1's bottom-right corner (below
  // the steward's arm envelope) and lands on card 2's top-left shoulder.
  if (variant === 'diag' && n === 2) {
    ctx.save();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.75);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cardX(0) + heroW - 24, cardY(0) + heroCh - 26);
    ctx.quadraticCurveTo(cardX(1) - 12, cardY(1) + 34, cardX(1) + 16, cardY(1) + 56);
    ctx.stroke();
    ctx.restore();
  }
  if (variant === 'bridge' && n === 2) {
    const midX = x0 + heroW + gap / 2;
    ctx.save();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, midX - 26, heroCy + heroCh / 2 - 24, 52, 48, 12);
    ctx.fill();
    ctx.strokeStyle = '#20262F';
    ctx.lineWidth = 2;
    roundRect(ctx, midX - 26, heroCy + heroCh / 2 - 24, 52, 48, 12);
    ctx.stroke();
    // the arrow — the comparison's direction
    ctx.strokeStyle = '#20262F';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(midX - 12, heroCy + heroCh / 2);
    ctx.lineTo(midX + 12, heroCy + heroCh / 2);
    ctx.moveTo(midX + 4, heroCy + heroCh / 2 - 8);
    ctx.lineTo(midX + 12, heroCy + heroCh / 2);
    ctx.lineTo(midX + 4, heroCy + heroCh / 2 + 8);
    ctx.stroke();
    ctx.restore();
  }

  // B1/B2 — the Steward IN the frame, fist ON the hero card's edge: the
  // presenter and the number share the frame and the contact is physical
  // (the IK wrist lands on the card edge — a grip, not a point from afar).
  if (n > 0) {
    // U14 (§P2 — VARY THE CARD GRAMMAR): on three of the seven uses the
    // steward HOLDS the card — U1's holdCard prop carrying the beat's real
    // number (the prop and the data path already existed). The other uses
    // keep the fist grip on the plate's edge. (HOLD_KEYS is declared with
    // the variant rotation above — V8.)
    // U-2.5 (this review — THE HELD CARD SHOWS A FACT NOT ALREADY ON SCREEN):
    // hold only on the 'hero' variant, where card 2 is demoted to the
    // marginal annotation and the held card is then the ONLY place that fact
    // exists. On diag/bridge/ledger both cards are already plated — the
    // hands stay free and grip the plate edge (the k-95s prop stack dies).
    const holdIt = holdItEarly;
    // I2 iterate (hard-gate evidence): the 1.8-rig hip envelope grazed card
    // 1's plate rect on the te-obbba beats (hostBodyHip@271,761 vs card
    // @421,580 — persistent in the gate sweep). The mark widens one step;
    // the contact grip stays ON the plate edge.
    steward(g, x0 - 250, {
      scale: 1.8,
      gesture: (s.gesture as string) ?? 'present',
      look: 0.72,
      groundY: H * 0.72,
      prop: holdIt ? 'holdCard' : undefined,
      holdCardData: holdIt
        ? (() => { qcDrawValue(String(cards[1].big), 'held-card'); return { value: cards[1].big, label: cards[1].label }; })()
        : undefined,
      contact: holdIt && cards.length > 1
        ? undefined
        // U-01 sweep + F10 (visual review): the grip lands on the plate's
        // lower-LEFT EDGE at the tag-chip band — beside the glyph column
        // (numerals start at +44), below the big numeral's band. The mitt
        // can never print over "501"/"$15M" again. F15: the mark widens
        // 16px so the head dome keeps air from the tag chip.
        : { x: x0 - 30, y: heroCy + heroCh * 0.82, hand: 'fist' },
    });
  }

    // U-06 + F17 (visual review — RINGS BESIDE, NOT OVER): the landing ring
    // pivots to the plate's top-right corner (the empty margin beside the
    // numeral band) and draws at a smaller radius — impact language fires
    // NEXT TO the hero glyph, never across it.
  heroRing(g, cardX(0) + heroW - 74, heroCy - 118, 104);
if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

// ══════════════════════════════════════════════════════════════════════════════
// BARS COMPARE — the completion curve / the readiness gap
// ══════════════════════════════════════════════════════════════════════════════
export function barsCompareScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const bars = (s.bars as Array<{ label: string; value: number; big?: string; tag?: string; tone?: string }>) ?? [];
  const yMax = (s.yMax as number) ?? 100;
  // UPGRADE KIT U4 (frame-audit P0 — THE SCENE THAT RESETS ITSELF): the
  // build clocks ran on the BEAT clock (`t`), so every beat inside a
  // sceneKey run re-ran the whole build — the finished chart vanished
  // (labels faded out, fills collapsed to zero) and re-grew, and the
  // steward walked in from the far left again, twice per group. The build
  // now keys to g.sceneT — the sceneKey-run clock that never resets inside
  // the run — so the chart builds ONCE and the walk happens once; beats
  // advance the narration over a persistent stage.
  const ct = g.sceneT; // U1: the sceneKey-run clock — builds ONCE per run (min() with the beat clock made every beat re-run the build)
  // B1 (CHARACTER-IN-DATA) + U1 STAGE LAW (audit A1 — THE BODY ON THE CHART):
  // the chart lives in the data zone; the Steward owns the lane. The old
  // x0 0.295W put the label column inside the figure's body envelope at the
  // side-host mark — his head/torso plated the first rows for the whole run.
  let x0 = ZONES.dataZone.x0 * W + 8;
  let chartW = Math.min(bars.length <= 3 ? W * 0.66 : W * 0.585, ZONES.dataZone.x1 * W - 40 - x0);
  assertLayout({ x: x0, y: 0, w: chartW, h: 1 }, 'barsCompare chart', W);
  // F-BC3 (market review): 1-2-bar charts CENTER vertically and scale up —
  // the shipped topY 0.26H pinned two bars to the top quarter and left ~55%
  // of the frame empty navy between chart and caption (verified at 945s).
  const fewBars = bars.length <= 2;
  // F-11 (MID-BARS LAW): 3-5 row charts own the frame's center-right —
  // the drivers-class staging parked four small bars in the top-left
  // quarter and left ~60% of the frame empty (the one-bright-mass law
  // needs a bright mass WORTH owning the frame).
  const midBars = !fewBars && bars.length <= 5;
  // R13b (X2/F-1002 — THE RUN VARIANT): consecutive barsCompare runs keyed
  // the same layout twice (the 100-125s strip read as one held scene). Each
  // RUN now flips its vertical anchor (chart band ±0.05H on 3+-row charts)
  // and its stagger direction by the run's own hash — consecutive runs of
  // the same scene type open on visibly different compositions.
  const runFlip = hashStr(String(g.beat.scene.sceneKey ?? '')) < 0.5;
  const barTrack = fewBars ? 46 : midBars ? 38 : 34;
  // FLAW-5 (visual audit — THE 7-ROW CRAM): the 0.44H band gave a 7-row
  // chart a 67.9px pitch against ~76px of per-row content (38px label band +
  // 34px track) — every label sat inside the row above's fill. The band
  // widens (0.215H top / 0.525H span → 81px pitch at 7 rows) so label and
  // track clear each other with air; source tag and caption zone untouched.
  const topY = fewBars ? H * 0.40 : H * (0.235 + (runFlip && !midBars ? 0.05 : runFlip ? 0.03 : 0)); // F14: air under the title · R13b: per-run anchor flip
  // F-11: mid-bars widen the chart block and shift it center-right
  if (midBars) {
    x0 = W * 0.30;
    chartW = W * 0.585;
  }
  const rowH = fewBars ? 168 : Math.min(108, (H * 0.505) / Math.max(1, bars.length));

  // F-BC3 (gate truth): the chart block REGISTERS as content — the occupancy
  // gate was measuring the 2-bar layout from incidental rects only (5.9%)
  // while the real hero block (labels + tracks + values, centered per F-BC3)
  // is committed ink. Registered beside the F-S3 scale-instrument fix.
  if (bars.length) {
    registerRectSafe('bars-chart', x0 - 8, topY - 56, chartW + 16, bars.length * rowH + 56);
    // U3 contact semantics: the steward's fingertip ON the punchline row's
    // cap is the DESIGNED touch verb (the audit's own character-in-data law)
    // — the plot rect is declared contact so the guard skips the touch
    // column while still policing text rects.
    declareHostContact('bars-chart');
  }

  if (s.title) title(g, String(s.title), x0, H * 0.165);

  // D2 fix (visual-quality fix pass): the stagger direction now alternates
  // by chapter — odd chapters build their bars BOTTOM-UP, even chapters
  // top-down. The shipped grammar always dealt row 0 first with the same
  // 320ms pitch, so the two chart chapters read as the same animation
  // twice (review §Role 4). Same durations, opposite direction.
  // R13b: the direction keys to (chapter + run hash) so two runs inside one
  // chapter still alternate.
  const barDir = ((g.chapterIdx ?? 0) + (runFlip ? 1 : 0)) % 2 === 1 ? -1 : 1;

  bars.forEach((b, i) => {
    // B9/U12b (LABELS NEVER FLOAT ALONE): the TRACK now leads the fill by
    // 240ms — a beat open shows label + empty track (a chart being set
    // up), never label-only over nothing while the steward walks in.
    const ord = barDir === 1 ? i : bars.length - 1 - i;
    const bt = ct - 500 - ord * 320;
    if (ct - 260 - ord * 320 <= 0) return;
    const p = clamp01(bt / 900);
    const y = topY + i * rowH;
    // the track — D4 (Frame Audit): 34px bars (was 30) — the chart's
    // visual mass reads at feed scale without crowding the row pitch.
    ctx.fillStyle = rgba(PALETTE.track, 0.36);
    roundRect(ctx, x0, y, chartW, barTrack, barTrack / 2);
    ctx.fill();
    // the label — above the row (U8: feed type ladder, 32→38), riding the
    // track's early clock so text and track arrive together.
    // FL-latent (audit fix): a label longer than the chart width would run
    // into the value-chip column — shrink-to-fit, never overflow.
    let labelSize = 38;
    setFont(ctx, labelSize, 500, FONT_UI);
    while (ctx.measureText(b.label).width > chartW - 8 && labelSize > 34) { // S4/R9 (creative audit): labels hold the 34px floor — two-row wrap allowed instead
      labelSize -= 2;
      setFont(ctx, labelSize, 500, FONT_UI);
    }
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'left';
    ctx.fillText(b.label, x0 + 4, y - 12);
    if (bt <= 0) return;
    // the fill
    const growE = easeOutQuad(p);
    const bw = Math.max(8, (b.value / yMax) * chartW * growE);
    // R1 (Frame Audit U1 — SEMANTIC TONE LAW): 'neutral' is slate, NEVER the
    // green 'up' family — green is the positive register in every finance
    // chart grammar, so 'low-confidence' rendered green contradicted the VO.
    const col = semanticTone(b.tone).vivid;
    const grad = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
    grad.addColorStop(0, hexLerp(col, PALETTE.bgTop, 0.35));
    grad.addColorStop(1, col);
    ctx.fillStyle = grad;
    roundRect(ctx, x0, y, bw, barTrack, barTrack / 2);
    ctx.fill();
    // the crisp edge
    ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
    ctx.lineWidth = 2;
    roundRect(ctx, x0, y, bw, barTrack, barTrack / 2);
    ctx.stroke();
    // the value numeral — the big override or the count
    const va = clamp01((bt - 380) / 380);
    if (va > 0) {
      ctx.save();
      ctx.globalAlpha = va;
      setFont(ctx, 42, 800, FONT_DISPLAY);
      const label = b.big ?? `${b.value}%`;
      const lw = ctx.measureText(label).width;
      // F-BC2 (market review): when the fill nears full width the value
      // numeral used to clamp onto its OWN bar in the same fill color —
      // self-camouflage. It flips INSIDE the cap in near-ink instead.
      // FL-25: the value rides outside while it fits (>= label width + 40px
      // of air); inside-in-ink only when geometry forces it — the 90% bar's
      // outside label landed ON its own end cap
      const spaceOut = x0 + chartW - bw - 24;
      const inside = spaceOut < lw + 90; // FL-14: decisive — the 90% bar's label flips inside (the outside slot was narrower than the label)
      // U-KIT15 (review FL-15): Playfair's % left bearing opened a hairline
      // gap ('50 %'). The % pulls 4px toward the digits — glyph hygiene.
      const pctPull = (txt: string, px: number, py: number, al: 'left' | 'right'): void => {
        if (!txt.endsWith('%')) { ctx.fillText(txt, px, py); return; }
        const digits = txt.slice(0, -1);
        const dw2 = ctx.measureText(digits).width;
        const pw2 = ctx.measureText('%').width;
        if (al === 'left') {
          ctx.fillText(digits, px, py);
          ctx.fillText('%', px + dw2 - 4, py);
        } else {
          ctx.fillText('%', px, py);
          ctx.fillText(digits, px - pw2 + 4, py);
        }
      };
      if (inside) {
        // FL-25-fix: an inside value sits ON the bar fill — bright ivory
        // inkDeep on the gold cap measured ~1.5:1 (the 962s frame read the
        // 90% bar as "0%"). The contour ink reads on every fill the chart
        // uses (gold, ivory-soft, crimson).
        ctx.fillStyle = '#20262F';
        ctx.textAlign = 'right';
        pctPull(label, Math.min(x0 + bw - 18, x0 + chartW - 18), y + barTrack / 2 + 15, 'right');
      } else {
        // 962/383s-fix (reviewer round 1): the right-edge clamp can push the
        // outside label INTO the cap on ≥90% bars — ivory ink on gold there
        // is the "0%" read (the leading digit swallowed). Dark contour ink
        // whenever the label's box overlaps the fill.
        const vx = Math.min(Math.max(x0 + bw + 20, x0 + 130), x0 + chartW - 60 - lw);
        ctx.fillStyle = vx < x0 + bw - 8 ? '#20262F' : col;
        ctx.textAlign = 'left';
        pctPull(label, vx, y + barTrack / 2 + 15, 'left');
      }
      ctx.restore();
    }
    // the tag chip (right-aligned inside the track)
    if (b.tag && p > 0.8) {
      ctx.save();
      ctx.globalAlpha = clamp01((bt - 780) / 300);
      // A8 (audit — THE CLIPPED CHIP): fixed-x draws ran 'A CALENDAR ENTRY'
      // past the frame edge (958s). The clamp uses the CAMERA-PROOF data-zone
      // edge (0.945W — the camera's ±12% worst case keeps 0.945W on screen),
      // measured at the same clamped font the pill draws with.
      setFont(ctx, 26, 600, FONT_UI);
      const tagW = chipWidth(ctx, String(b.tag).toUpperCase(), { size: 26 });
      const chipX = Math.min(x0 + chartW - 140, ZONES.dataZone.x1 * W - tagW);
      assertLayout({ x: chipX, y: y - 6, w: tagW, h: 60 }, 'bars tag chip', W);
      chip(ctx, b.tag, chipX, y - 6, { size: 26, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.4) });
      ctx.restore();
    }
    // the landing event — F-BC1 (market review): keyed to the RUN clock so
    // the ring + shake fire ONCE per run, not on every beat (the old beat
    // clock re-fired the impact on beats 2..n over an already-built chart).
    const landT = 500 + ord * 320 + 480; // D2 fix: the landing follows the reversed build order
    if (ct - landT > 0 && ct - landT < 500) {
      microShake(t, landT, 5);
      // F-10: the cap ring centers ON the bar fill (40px left of the cap)
      // at bar-hugging radius — the outline can never cross the value
      // label zone right of the cap (the shipped cap-centered 66px ring
      // drew its arc straight through '20%').
      impactRing(ctx, x0 + bw - 40, y + barTrack / 2, t, landT, 34, 1, col);
    }
  });
  // the axis baseline
  ctx.strokeStyle = rgba(PALETTE.grid, 0.6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, topY + bars.length * rowH + 8);
  ctx.lineTo(x0 + chartW, topY + bars.length * rowH + 8);
  ctx.stroke();

  // U13/D4 (Frame Audit — CONTACT ON THE PUNCHLINE ROW): the steward walks
  // the chart's left edge and the fingertip lands ON the punchline row's
  // left edge (a contact verb — the row itself, inside its rect; the old
  // point hovered beside it). Scale rides the 1.7 side tier.
  // UPGRADE KIT U4: the approach stride fires once per sceneKey run —
  // `walkFrom` only when the run is young, so beats 2..n open on a steward
  // already on his mark instead of re-crossing the frame.
  if (bars.length > 0) {
    const lastY = topY + (bars.length - 1) * rowH;
    // F11 + F04 (visual review — THE HAND NEVER SHARES THE LABEL BAND):
    // the fingertip targets the LAST row's left cap at the bar's BOTTOM
    // edge (y lastY+34) — below the label band (label baseline y−12, its
    // descenders end ≈ y−2) and below the shoulder line, so the IK never
    // reaches up to park the hand at head height (the 15:45 defect on
    // 2-row charts). On charts whose last row sits above the shoulder,
    // the hand grounds on the axis baseline instead — always below the
    // shoulder, always a measured chart line, never text.
    const shoulderY = H * 0.74 - 180 * 1.8;
    // F04/F11 iterate (panel): the fingertip must land ON a BAR, never in
    // empty space below the chart and never beside the head. Pick the
    // LOWEST row whose cap sits >= 60px below the shoulder (a clean
    // down-reach); on shallow charts (2 rows) touch the last row's cap
    // from BELOW with the elbow solved downward (bend -1) — the hand
    // rises to the cap while the elbow stays at the hip.
    let touchRow = -1;
    for (let ri = bars.length - 1; ri >= 0; ri--) {
      const cy2 = topY + ri * rowH + 34;
      if (cy2 > shoulderY + 60) { touchRow = ri; break; }
    }
    // REVIEW U4 residual (independent panel, 109s): the shoulder rule
    // skipped the PUNCHLINE row and the fingertip parked on a lower row.
    // The contact now always targets the LAST row — the down-reach when it
    // clears the shoulder line, the from-below solve (bend -1) when not.
    const lastRowIdx = bars.length - 1;
    const lastCy = topY + lastRowIdx * rowH + 34;
    const punchReach = lastCy <= shoulderY + 60;
    if (punchReach) touchRow = lastRowIdx;
    const touchY = touchRow >= 0 ? topY + touchRow * rowH + 34 : lastY + 17;
    // A1 + U1 STAGE LAW (audit): the mark is the lane centre — his body
    // envelope (half-body ~110px at rig 1.8) ends ≈ 504px, and the label
    // column now starts at the data zone (650px): 145px of gutter, the
    // body can never plate the labels again. The fingertip still lands ON
    // the punchline row's cap (the designed contact verb).
    steward(g, W * 0.205, {
      scale: 1.8,
      groundY: H * 0.74,
      look: 0.72,
      walkFrom: g.sceneT < 1400 ? W * 0.06 : undefined,
      walkMs: 900,
      contact: { x: x0 + 12, y: touchY, hand: 'point', ...((touchRow < 0 || punchReach) ? { bend: -1 as const } : {}) },
    });
  }

    // U-06 + F17 (visual review): the novelty ring fires BESIDE the newest
    // bar's cap — in the empty under-track zone below the row, right of the
    // fill, clear of the value numeral (which sits above the bar).
  {
    const li = bars.length - 1;
    const lb = bars[li];
    const ly = topY + li * rowH;
    const capX = x0 + Math.min(chartW, (lb.value / yMax) * chartW);
    heroRing(g, capX, ly + barTrack / 2, 46); // U-KIT8 (review F-11): the ring centers on the bar cap at half radius — never floats below the chart
  }
if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

// ══════════════════════════════════════════════════════════════════════════════
// SPLIT NUMBERS — the two-panel comparison (72% vs 56%, 96% vs 35%)
// ══════════════════════════════════════════════════════════════════════════════
export function splitNumbersScene(g: SceneCtx): void {
  // U9: the panel entrance family for this group (hash-rotated, see dropSettle).
  const splitFam = Math.floor(hashStr(String(g.beat.scene.sceneKey ?? '')) * 3);
  const { ctx, W, H, t, s } = g;
  bg(g);
  const stats = (s.stats as Array<{ big: string; label: string; tone?: string }>) ?? [];
  const mode = String(s.mode ?? 'vs');
  // B1 (CHARACTER-IN-DATA): the two panels shift right; the Steward owns
  // the left third with his fingertip ON the first panel.
  const panelW = W * 0.30, panelH = H * 0.42;
  const py = H * 0.30;
  // U17 (Frame Audit D07 — THE DEAD vs-PUNCH FRAME): the group's prop
  // inheritance carries beat 1's `stats` into the vs-punch beat, and the
  // old guards cancelled EVERYTHING (panels skipped by mode, punch skipped
  // by stats.length===0, steward skipped by mode) — 3:40 rendered as an
  // empty room with one floating source chip for ~5s. The panels now PERSIST
  // through the punch: they dim to 0.35 and step outward 30px, the thesis
  // line owns the freed center, the steward stays on his panel.
  const isPunch = mode === 'vs-punch';
  const px1 = W * 0.315 - (isPunch ? 46 : 0), px2 = W * 0.655 + (isPunch ? 46 : 0); // F17: wings step further out
  const midX = (px1 + panelW + px2) / 2;

  if (stats.length > 0) {
    stats.slice(0, 2).forEach((st, i) => {
      // D5 FIX (DEAD FRAMES WHILE THE NARRATION RUNS): the panels faded in
      // over 660ms on a 260ms stagger — beat openings showed seconds of
      // near-zero alpha with the voice mid-sentence (the 3:25 frame: only
      // the grey kicker). The reveal tightens to 420ms / 180ms stagger —
      // the numbers arrive WITH the sentence, not after it.
      // U9: the panel entrance family rotates by sceneKey hash — 0/2 coil-slide,
      // 1 drop-settle (da-split hashes to fam 1). Benchmark: report U9.
      const sup = splitFam === 1 ? dropSettle(t - i * 180, 460, 20) : slideUp(t - i * 180, 420, 30);
      if (sup.a <= 0) return;
      const x = i === 0 ? px1 : px2;
      ctx.save();
      ctx.globalAlpha = sup.a * (isPunch ? 0.16 : 1); // F16: the wings DEMOTE (0.5 read as two empty dark slabs); the numerals carry the facts
      ctx.translate(0, sup.dy);
      if (isPunch) { // F16: the demoted wings scale to 0.82 about their centers — receding context, not dead mass
        ctx.translate(x + panelW / 2, py + panelH / 2);
        ctx.scale(0.82, 0.82);
        ctx.translate(-(x + panelW / 2), -(py + panelH / 2));
      }
      card(ctx, x, py, panelW, panelH, { r: 30, glow: st.tone === 'gold' ? rgba(PALETTE.gold, 0.12) : undefined });
      // B3/U4 (THE PUNCH LINE NEVER SHARES PIXELS WITH PANEL TEXT — NOW
      // ACTUALLY TRUE): through the punch the panels demote to VALUE
      // GHOSTS — the numeral retired too. The shipped "numeral-only" keep
      // printed 72% at py+190, the same row as the punch headline, so the
      // film's thesis frame shipped as text-on-text (verified 3:31). The
      // dimmed plates stay as wings; the serif owns the center.
      if (!isPunch) {
        setFont(ctx, 128, 800, FONT_DISPLAY);
        ctx.textAlign = 'center';
        ctx.fillStyle = st.tone === 'down' ? PALETTE.downVivid : st.tone === 'gold' ? PALETTE.goldDisplay : PALETTE.inkDeep;
        ctx.fillText(st.big, x + panelW / 2, py + 190);
        registerText(`split:${i}`, x + 40, py + 60, panelW - 80, 150);
        // B4/R3 (Frame Audit — CLEAN PLATE FOR THE THESIS LINE): the label
        // text drops through the punch (it bled through behind the punch
        // line's gold sub). Benchmark: the report's punch-line law.
        setFont(ctx, 34, 500, FONT_UI);
        ctx.fillStyle = PALETTE.inkSoft;
        const ls = wrapText(ctx, st.label, panelW - 100, 34, 500);
        ls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, x + panelW / 2, py + 248 + li * 44));
      } else {
        // F-18 (NO EXIT DEBRIS): the punch beat's numerals no longer ride
        // as floating ghosts above the panels — the demoted plates carry
        // the value in their own label band, so the thesis frame reads as
        // ONE composition (the parked ghosts read as compression debris
        // at feed scale and leave ghost junk in the top-right corner).
        // F15 FIX (visual review — THE GHOST NUMERAL UNDER THE THESIS): the
        // 64px demoted value at alpha 0.9 landed at py+170 — the SAME row
        // as the 88px serif — so "6%"/"56%" printed straight through "The
        // gap is the thesis." (review frame 216s, Medium). The wings now
        // recede fully: plates only, no residual type — the serif owns the
        // center. Nothing is lost: both values had their full reveal in
        // the pre-punch beats of the same scene run.
        // Benchmark: "the punch line never shares pixels with panel text"
        // (the block's own B3/U4 law, now actually true).
      }
      ctx.restore();
      if (!isPunch) {
        const landT = 340 + i * 180;
        if (t - landT > 0 && t - landT < 600) {
          impactRing(ctx, x + panelW / 2, py + 150, t, landT, 220, 1, st.tone === 'down' ? PALETTE.down : PALETTE.gold);
          // C3: the numeral landing fires the follow-through debris (the
          // pop no longer ends in silence)
          sparkles(ctx, x + panelW / 2, py + 150, t, landT, { count: 7, radius: 130 });
        }
      }
    });
    // the center divider — a champagne seam with the VS lozenge
    // B3/U4: both retire through the punch (the VS medallion floated at
    // the right panel's edge behind the thesis line).
    if (!isPunch) {
      const da = clamp01((t - 500) / 400);
      ctx.save();
      ctx.globalAlpha = da;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2.5;
      ctx.setLineDash([2, 10]);
      ctx.beginPath();
      ctx.moveTo(midX, py + 30);
      ctx.lineTo(midX, py + panelH - 30);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(midX, py + panelH / 2, 40, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.chipBg;
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
      ctx.lineWidth = 2;
      ctx.stroke();
      setFont(ctx, 30, 800, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'center';
      ctx.fillText('VS', midX, py + panelH / 2 + 11);
      ctx.restore();
    }
  }

  // the corner note — D5: arrives with the panels (600ms), not 300ms late
  if (s.cornerNote) {
    const a = clamp01((t - 600) / 400);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      // U-05: the corner note rides the readableNote plate — naked
      // inkFaint-on-navy was the film's lowest-contrast reading text.
      readableNote(ctx, String(s.cornerNote), midX, H * 0.225, 30, 'center');
      ctx.restore();
    }
  }

  // B1/B2 — the Steward left of the panels, fingertip ON the first panel.
  // U17: he STAYS through the punch (the frame never loses its person).
  // F14 (visual review — AIM AT THE PANELS, NOT THE NOTE): the point rect
  // moves to the panel's MID-LEFT at the numeral band (below the shoulder
  // line) — the arm reads as presenting the stat, not the corner note.
  if (stats.length > 0) {
    steward(g, px1 - 205, {
      scale: 1.8,
      groundY: H * 0.72,
      look: 0.72,
      pointAt: { x: px1 + 6, y: py + panelH * 0.62, w: 150, h: 90, touch: true, hand: 'point' },
    });
  }

  // the vs-punch — the gap line owns the freed center (U17: the punch no
  // longer depends on stats being absent; the dimmed panels are its wings)
  if (isPunch) {
    const a = clamp01((t - 200) / 450);
    if (a > 0) {
      // R4 FIX (frame review F-402 — THE PLATE NARROWER THAN ITS TEXT): the
      // shipped plate was a fixed W*0.37 while the 88px serif measured
      // ~810px — both plate edges cut through the thesis glyphs (216s).
      // The plate now MEASURES the text and wraps it: serif shrinks to the
      // camera-safe center span, the plate follows the measured width, and
      // the gold sub fits under the same roof.
      setFont(ctx, 88, 800, FONT_DISPLAY);
      let thSize = 88;
      const maxSpan = W * 0.52;
      while (thSize > 56 && ctx.measureText('The gap is the thesis.').width > maxSpan) {
        thSize -= 2;
        setFont(ctx, thSize, 800, FONT_DISPLAY);
      }
      const thW = ctx.measureText('The gap is the thesis.').width;
      setFont(ctx, 44, 600, FONT_UI);
      const subW = Math.min(ctx.measureText('who receives is solved — who runs is not').width, maxSpan);
      const plateW = Math.max(thW, subW) + 130;
      const plateH = 232;
      ctx.save();
      ctx.globalAlpha = a * 0.30; // R3: panels are numeral-only now — the quiet plate drops one register
      ctx.fillStyle = 'rgba(10,14,22,0.72)';
      roundRect(ctx, W / 2 - plateW / 2, H * 0.40 - 34, plateW, plateH, 22);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      setFont(ctx, thSize, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.inkDeep;
      ctx.fillText('The gap is the thesis.', W / 2, H * 0.475);
      setFont(ctx, 44, 600, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText('who receives is solved — who runs is not', W / 2, H * 0.555);
      ctx.restore();
      registerText('vs-punch-thesis', W / 2 - plateW / 2, H * 0.40 - 34, plateW, plateH);
      // B-01: the presenter's punch targets the thesis plate by design.
      declareHostContact('vs-punch-thesis');
      declareOnScreenHeadline('the gap is the thesis');
      if (t < 700) microShake(t, 200);
    }
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// CURVE — the descending completion curve the narration narrates (U5)
// ══════════════════════════════════════════════════════════════════════════════
// U5 (market review — SHOW WHAT THE NARRATION NARRATES): the da-curve beat's
// VO says "Notice the shape of that curve. It descends." while the screen
// showed three serif lines. The beat now draws the completion-anatomy data
// (the film's own barsCompare figures) as a falling line, with the statement
// as the caption below. Benchmark: narration/visual mismatch costs trust
// with exactly the audience (advisors, trustees) most able to comment.
export function curveScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const lines = (s.lines as string[]) ?? [];
  // the film's own completion-anatomy data (da-bars beat, BNY 2026)
  const pts: [number, number][] = [
    [0, 71], [1, 69], [2, 63], [3, 50], [4, 44], [5, 31],
  ];
  // F-02 (the statement zone vs the chart's x-label band): the shipped
  // 0.345H plot put the label band's bottom at ~0.60H - the 0.625H
  // statement's ascender zone grazed the grey 'titling'/'succession'
  // labels and the stack read as one text wall. The plot compresses to
  // 0.315H: the label band ends ~0.53H, leaving a >= 90px clear gap
  // above the statement. Benchmark: report F-02 check (<= 0.5% ink
  // overlap in the headline band).
  const xL = W * 0.315, yT = H * 0.175, cw = W * 0.58, chh = H * 0.315; // S5/R11 + F15-followup: the plot keeps the committed axis but ends above the statement band (0.40H put the x-labels under the serif)
  const p = clamp01(t / 1700);
  // F-13 (THE METAPHOR GETS MASS): an area ramp under the descending
  // completion line — the collapse reads as a shape, not a thread. The
  // ramp fills WITH the draw-on progress (p), scrub-safe.
  lineChart(ctx, {
    x: xL, y: yT, w: cw, h: chh,
    series: [{ name: '% complete', points: pts, tone: 'down', area: true }],
    p, t, yFormat: 'pct', showYAxis: true, gridLines: 6, // F15: committed grid
    axisInside: true, // R6 (F-404): labels inside the plot — the steward's left-third corridor stays clear of the axis band
    axisScale: 1.15, axisWeight: 600, axisColor: 'rgba(195,201,212,0.95)',
    xLabels: [ // F15: the x-axis the chart never had (the completion arc the VO narrates)
      { at: 0, label: 'documents', anchor: 'start' as const },
      { at: 2, label: 'titling' },
      { at: 5, label: 'succession', anchor: 'end' as const },
    ],
    emphasizeLast: true,
  });
  // F-13: the two narrated zones carry their own small annotations —
  // the plateau (cheap documents near-universal) and the collapse
  // (the protective work). 34px floor, gold/inkSoft, off the line.
  {
    const aA = clamp01((t - 900) / 500);
    if (aA > 0) {
      ctx.save();
      ctx.globalAlpha = aA;
      ctx.textAlign = 'left';
      setFont(ctx, 34, 600, FONT_UI);
      ctx.fillStyle = 'rgba(195,201,212,0.9)';
      ctx.fillText('cheap documents — near-universal', xL + 8, yT + 34);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText('the protective work — collapse', xL + cw * 0.52, yT + chh * 0.52 - 18); // reviewer note: lifted clear of the descending line
      ctx.restore();
    }
  }
  // U-03 (THE FINGER RIDES THE DATA): the steward's point target is the
  // tracePoint() sample of the SAME plotted series at the sentence clock —
  // the fingertip slides down the collapse as the VO narrates it and can
  // never drift off the data (contact.ts law).
  const seriesPx = pts.map(([xi, yi]) => ({
    x: xL + (xi / 5) * cw,
    y: yT + (1 - yi / 100) * chh,
  }));
  const rideT = clamp01((g.sentenceT ?? 0) / 4200) * clamp01(p * 1.2);
  if (s.title) title(g, String(s.title), W * 0.30, H * 0.155, 1100);

  // the statement — the beat's serif lines ride UNDER the curve as the caption
  // BUG-TEXT FIX (independent panel round 2 — THE GHOST PARAGRAPH): the
  // shipped ~500ms fade sampled mid-alpha at early-beat frames (the panel's
  // t=141s render) and the paragraph rode the group's enter-dissolve layer —
  // two text layers shared the paragraph zone. Per the finding's own option,
  // the settled line is PERSISTENT (full ink from the group's first frame,
  // no mid-alpha window for a second layer to ghost with) and the entrance
  // rides the underline sweep below instead of an opacity crossfade.
  const stA = 1;
  if (stA > 0) {
    ctx.save();
    ctx.globalAlpha = stA;
    ctx.textAlign = 'center';
    const size = lines.length >= 3 ? 52 : 54;
    lines.forEach((ln, i) => {
      setFont(ctx, size, 800, FONT_DISPLAY);
      ctx.fillStyle = i === lines.length - 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
      // U5 iterate: baselines 0.585/0.645/0.705H — every line clears the
      // chart above AND the caption pill band below (the shipped 0.76H+
      // stack printed the text over the chart fill and under the pill).
      ctx.fillText(ln, W * 0.60, H * 0.625 + i * size * 1.18);
    });
    // BUG-TEXT: the underline IS the entrance — one 460ms gold sweep under
    // the settled line (motion without a second text layer at any alpha).
    {
      const ua3 = clamp01(t / 460);
      if (ua3 < 1 && lines.length) {
        setFont(ctx, size, 800, FONT_DISPLAY);
        const uw3 = ctx.measureText(lines[lines.length - 1]).width * easeOutCubic(ua3);
        ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(W * 0.60 - uw3 / 2, H * 0.625 + (lines.length - 1) * size * 1.18 + 46);
        ctx.lineTo(W * 0.60 + uw3 / 2, H * 0.625 + (lines.length - 1) * size * 1.18 + 46);
        ctx.stroke();
      }
    }
    ctx.restore();
    declareOnScreenHeadline(lines.join(' '));
  } else {
    declareOnScreenHeadline('');
  }

  // the steward — fingertip ON the curve's endpoint (the collapse the VO
  // lands on); one walk per run (F-S5). S5/R11: the point target is the
  // TRUE endpoint (value 31 on the plotted span), not a mid-air offset.
  const endX = xL + cw, endY = yT + chh * 0.62;
  const ride = tracePoint(seriesPx, rideT);
  steward(g, W * 0.15, {
    scale: 1.7,
    groundY: H * 0.72,
    look: 0.72,
    walkFrom: g.sceneT < 1400 ? W * 0.04 : undefined,
    walkMs: 1100,
    // F-6.1 law (visual review): the draw-on head rides right up to 1.8×
    // past reach — the fingertip now aims at the LINE where it passes
    // inside reach (capped at the steward's envelope) instead of chasing
    // the head across the plot. Same read: he traces the descending line.
    pointAt: { x: Math.min(ride.x - 20, W * 0.15 + 235), y: ride.y - 20, w: 40, h: 40, touch: true, hand: 'point' },
  });

  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, endX - 60, endY, g.t, g.t - 120, 150, 1, PALETTE.gold),
  });

  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

// ══════════════════════════════════════════════════════════════════════════════
// PIE CHART — the failure-attribution donut
// ══════════════════════════════════════════════════════════════════════════════
export function pieChartScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const slices = (s.slices as Array<{ label: string; value: number; tone?: string }>) ?? [];
  // B1 (CHARACTER-IN-DATA): the donut shifts into the content column.
  const cx = W * 0.42, cy = H * 0.46, r = H * 0.24;
  // F-PC1 (market review, panel round 2): the sweep + center count key to
  // the SCENE-RUN clock (g.sceneT), not the beat clock — the beat clock
  // re-entered at every beat of the run, so on later beats the wedges
  // re-swept and the center numeral dropped out entirely (p < 0.55 →
  // 'empty donut center' on a hero chart, panel-verified at 252.6s). The
  // run clock never resets inside the run: the donut sweeps ONCE, the
  // center counts up ONCE and persists — same grammar as the barsCompare
  // sceneT fix.
  const p = clamp01(g.sceneT / 1500);

  // F-PC1 (gate truth): the donut + legend register as content — the
  // occupancy gate measured incidental rects only (6.7% < 18% floor) while
  // the hero disc is committed ink. Same law as the F-S3 scale-instrument
  // and F-BC3 bars-chart registrations.
  registerRectSafe('donut', cx - r, cy - r, r * 2, r * 2);

  if (s.title) title(g, String(s.title), W * 0.30, H * 0.165);
  // F-PC1 (market review): the donut's center number COUNTS with the
  // wedge sweep instead of popping fully formed.
  pieChart(ctx, { cx, cy, r, slices, p, t, donut: s.donut as boolean, centerBig: COUNTABLE.test(String(s.centerBig ?? '')) ? countBig(String(s.centerBig), p) : s.centerBig as string });

  // A6 (THE CAST): the failure-attribution donut is ABOUT people — so
  // people are IN the frame. The film's variant cast (prof + worker, cast
  // by gear and mass in the SAME face grammar) reads the chart as the
  // family at the table. The presenter alone for 20 minutes retires here.
  // U7 (Frame Audit D08 — ONE CHARACTER, ONE DESIGN): the prof/worker
  // variant cast retires — a second un-vested design inside the Steward's
  // film broke identity (two mascots in one frame, one half-cropped by the
  // frame edge). The side Steward now presents the donut with a fingertip
  // ON the wedge rim (U13 contact verb), staged clear of the legend column.
  // F12 (visual review — TOUCH THE RIM FROM OUTSIDE): the point rect moves
  // to the donut's outer rim at 8 o'clock (the steward's side) — the
  // fingertip kisses the ring's edge without the forearm crossing the
  // chart mass (the 4:05 defect).
  // R12 (U3/F-802 — THE REACH LAW AT THE DONUT): the shipped staging put
  // the touch target 308px from the shoulder while the 1.8 rig's arm reach
  // is ~194px — the fingertip physically could not land (the 255s frame:
  // hand floating in space below the ring). The steward closes to the
  // ring's 9 o'clock rim: x 0.15W -> 0.22W, ground 0.70H -> 0.665H, and
  // the touch target moves to the nearest rim point (shoulder->target
  // ~146px, inside reach with margin). The fingertip now lands ON the
  // wedge edge; the body column stays clear of the donut mass.
  steward(g, W * 0.22, {
    scale: 1.8,
    groundY: H * 0.665,
    look: 0.72,
    walkFrom: g.sceneT < 1400 ? W * 0.02 : undefined, // F-S5: one walk per RUN — beats 2..n open on his mark
    walkMs: 1100,
    pointAt: { x: cx - r, y: cy + 6, w: r * 0.20, h: r * 0.20, touch: true, hand: 'point' },
  });

  // U-06 + F17 (visual review): the novelty ring fires in the empty upper-
  // left field beside the donut — never centered on the chart.
  heroRing(g, cx - r * 1.12, cy - r * 0.62, r * 0.42);
  // the legend — value-forward rows on the right
  // UPGRADE R1 (independent review fix, tested): the legend wrapped to the
  // DESIGN bound (x ≤ 1880) but this scene rides the ch2 hero push (+10%)
  // and the ±52px drift — at the push's peak the widest line printed past
  // the frame edge and clipped mid-word ("trus|", "prepare|", verified on
  // the 255s render). The legend now wraps to the CAMERA-SAFE right edge:
  // the widest line's screen x stays inside the frame at the worst camera.
  const lx = W * 0.56;
  const total = slices.reduce((n, x) => n + x.value, 0);
  // CAM_SAFE_R: 960 + (x−960)·1.12 + 52 ≤ 1920 ⇒ x ≤ 1757 — round down.
  const CAM_SAFE_R = W - 170;
  slices.forEach((sl, i) => {
    const la = clamp01((t - 600 - i * 340) / 420);
    if (la <= 0) return;
    const ly = H * 0.30 + i * 150; // S15: rows breathe for the bigger labels
    ctx.save();
    ctx.globalAlpha = la;
    // the swatch
    // B4/U5 (SEMANTIC TONE IN THE DONUT): the neutral swatch matches the
    // wedge's new slate fill (#8B95A8) — the shipped PALETTE.ink fallback
    // put an IVORY swatch (the brightest mass in the frame) on the 25%
    // "inadequately prepared heirs" wedge, out-brightening the gold hero.
    const col = sl.tone === 'gold' ? PALETTE.goldDisplay : sl.tone === 'sage' ? '#6F846E' : sl.tone === 'down' ? PALETTE.down : '#64708A'; // F13 FIX: legend swatch matches the lifted wedge fills exactly
    roundRect(ctx, lx, ly - 30, 26, 26, 6);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.6);
    ctx.lineWidth = 2;
    ctx.stroke();
    // the value — big serif
    // F14: value 60 -> 56 and the label gutter 230 -> 252 — the widest
    // serif values ("60%" at 800 weight) no longer crowd the label column.
    setFont(ctx, 56, 800, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.textAlign = 'left';
    ctx.fillText(`${sl.value}%`, lx + 52, ly + 10);
    // the label — R1: the bound is the camera-safe edge, not the frame edge
    setFont(ctx, 36, 500, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const ls = wrapText(ctx, sl.label, CAM_SAFE_R - (lx + 262), 36, 500);
    if (ls.length > 3) noteTruncation('pie:' + sl.label);
    ls.slice(0, 3).forEach((ln, li) => {
      ctx.fillText(ln, lx + 262, ly - 6 + li * 42);
      // R28 (U9/F-1701 — THE LEGEND REGISTERS): the clipped-legend defect
      // shipped because the guard never saw these rects — they were drawn,
      // never registered. Registration makes the camera-edge gate enforce
      // the camera-safe bound forever (a future bound regression fails CI).
      registerText(`pie:legend-${i}-${li}`, lx + 262, ly - 30 + li * 42, Math.min(ctx.measureText(ln).width, CAM_SAFE_R - (lx + 262)), 42);
    });
    ctx.restore();
  });


  // B-02 (every scene group carries scheduled visible changes): this
  // scene had NO event consumer - the scheduler's accent/take/prop
  // slots fired nothing on its long holds. The consumer reads as a
  // gold pulse around the scene's hero object (the stateMap pattern).
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, W * 0.60, H * 0.42, g.t, g.t - 200, 140, 1, PALETTE.gold),
    'take': () => impactRing(ctx, W * 0.60, H * 0.42, g.t, g.t - 200, 90, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, W * 0.60, H * 0.42, g.t, g.t - 200, 110, 1, PALETTE.gold),
  });

  // B-02 (every scene group carries scheduled visible changes): this
  // scene had NO event consumer - the scheduler's accent/take/prop
  // slots fired nothing on its long holds. The consumer reads as a
  // gold pulse around the scene's hero object (the stateMap pattern).
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, W * 0.60, H * 0.42, g.t, g.t - 200, 140, 1, PALETTE.gold),
    'take': () => impactRing(ctx, W * 0.60, H * 0.42, g.t, g.t - 200, 90, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, W * 0.60, H * 0.42, g.t, g.t - 200, 110, 1, PALETTE.gold),
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

// ══════════════════════════════════════════════════════════════════════════════
// DOT GRID — the 100-household field, 55 gold (the delay)
// ══════════════════════════════════════════════════════════════════════════════
export function dotGridScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g, { vault: true });
  const total = (s.total as number) ?? 100;
  const highlight = (s.highlight as number) ?? 55;
  const p = clamp01(t / 1800);

  // the count-up caption — the frame's headline
  // D7 FIX (THE EMPTIEST FRAME IN THE FILM): a unit chart beat must be the
  // most VISCERAL data frame, not a small numeral over a tiny dot patch and
  // half a frame of void. The hero numeral rises 92 → 150, the field grows
  // to 0.58×0.46 of the frame with 2.3× the dot area (14 columns, 0.30
  // fill factor), and the committed ink rises to 0.75 — the 55 counted
  // households now OWN the frame at feed scale.
  const capA = clamp01((t - 400) / 500);
  ctx.save();
  ctx.globalAlpha = capA;
  ctx.textAlign = 'center';
  // U15 (§P2 — NUMBERS FIRST): the 55% IS the frame — the numeral rides
  // the top of the report's band (200px, was 150): the largest object in
  // the frame, the dot field its evidence.
  setFont(ctx, 188, 800, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDisplay;
  const shown = fmtCountUp(highlight, p, { suffix: '%' });
  // D9 (Frame Audit): the numeral settles with a 3% easeOutBack (the old
  // 9% popIn read as a two-frame flicker at 200px / 30fps).
  const numScale = 1 + (1 - easeOutBack(clamp01((t - 300) / 620))) * 0.02; // S8 (creative audit): settle overshoot capped — no top-crop frame at the slam
  ctx.save();
  // F17 FIX (visual review — ZERO TOP HEADROOM): the 200px numeral's cap
  // rode ~12px off the top rail — the stack survived but had no air (review
  // frame 303s, Low; verified NOT clipped at full res). Numeral 200 → 188
  // and the anchor drops to 0.19H: ~30px of clear air above the cap, the
  // caption re-seats at 0.245H and shifts one step left so the % descender
  // zone stays clear. Benchmark: composed margin vs automated layout
  // (art-direction law, review Part 1 role 2).
  ctx.translate(W * 0.57, H * 0.19);
  ctx.scale(numScale, numScale);
  ctx.fillText(shown, 0, 0);
  ctx.restore();
  setFont(ctx, 44, 500, FONT_UI);
  ctx.fillStyle = PALETTE.inkSoft;
  // V3 + A7 (audit): the caption sits BELOW the numeral's descender zone,
  // and the count legend gets its own row above the field — the shipped
  // legend baseline (0.30H − 12) rode on the caption's descenders and the
  // first gold dot row (305s). Numeral 0.19H, caption 0.245H, legend
  // baseline 0.315H − 16: ≥56px of air between all three text rows.
  ctx.fillText(String(s.caption ?? ''), W * 0.555, H * 0.245);
  ctx.restore();
  declareOnScreenHeadline(`${shown} ${String(s.caption ?? '')}`);

  // the field — AURUM's own 100-household renderer
  // U-3 (this review — THE COUNTABLE FIELD): the shipped highlight radius
  // (1.9x + a 14% pulse) overlapped adjacent gold discs into one uncountable
  // mass — the unit chart's whole grammar died. The law now: base radius
  // 0.34 of the cell pitch, highlight ≤ 1.35x, NO pulse on the radius (the
  // breathe moves to the ring's alpha), odd rows offset half a cell (brick
  // pack) so blocks of ten read, and — once the field lands — a gold legend
  // ties the counted block to the numeral: "— 55 of 100 households".
  {
    const fx = W * 0.30, fy = H * 0.315, fw = W * 0.58, fh = H * 0.40; // A7: field top drops below the legend row; bottom 0.715H still clears the caption zone
    registerRectSafe(`dotField@${Math.round(fx)}`, fx, fy, fw, fh);
    const cols = 14;
    const rows = Math.ceil(total / cols);
    const cw = fw / cols, chh = fh / rows;
    // A7 (audit — THE UNCOUNTABLE MASS): base radius 0.36 of the pitch,
    // highlight 1.18x — adjacent gold discs keep ≥8px of air at every cell
    // size, so '55 of 100' stays COUNTABLE at feed scale.
    const dotR = Math.min(cw, chh) * 0.26; // F18: the grey field breathes
    const hiR = Math.min(cw, chh) * 0.36; // F18: gold diameter 0.72 of the pitch — ~12px of air between counted discs
    const brick = (row: number): number => (row % 2 === 1 ? cw / 2 : 0) - cw / 4;
    for (let i = 0; i < total; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const idx = row * cols + col;
      const appear = clamp01((p * total * 1.35 - idx) / 10);
      if (appear <= 0) continue;
      const cx = fx + col * cw + cw / 2 + brick(row);
      const cy = fy + row * chh + chh / 2;
      const isHi = idx < highlight;
      const r = (isHi ? hiR : dotR) * appear;
      ctx.fillStyle = isHi ? PALETTE.gold : rgba(PALETTE.inkSoft, 0.92);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      // F13: the un-counted dots read as HOUSEHOLDS — a small door glyph
      // inside each grey disc (the audit: large flat ivory balls carried no
      // metaphor). Gold dots stay plain (they are the counted families).
      if (!isHi && appear > 0.9 && r > 6) {
        ctx.fillStyle = rgba('#0E1420', 0.72);
        roundRect(ctx, cx - r * 0.22, cy - r * 0.34, r * 0.44, r * 0.68, r * 0.2);
        ctx.fill();
      }
      if (isHi && appear > 0.9) {
        // the breathe rides the ring's ALPHA — the grid stays countable
        const breathe = 0.26 + 0.16 * Math.sin(t / 900 + idx * 1.7);
        ctx.strokeStyle = rgba(PALETTE.gold, breathe);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 3.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // the count legend — the numeral meets the evidence (fires once the
    // field has landed; pure f(t), scrub-safe). A7: the legend owns the row
    // between the caption and the field top — it never touches either again.
    if (t > 2600) {
      const la = clamp01((t - 700) / 420);
      ctx.save();
      ctx.globalAlpha = la * 0.92;
      const ly = fy - 16;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx, ly - 9);
      ctx.lineTo(fx + 56, ly - 9);
      ctx.stroke();
      setFont(ctx, 34, 700, FONT_UI); // F-DG2 (market review): the count anchor rides the legibility floor (was 27)
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'left';
      ctx.fillText(`${highlight} of ${total} households`, fx + 68, ly);
      ctx.restore();
    }
  }

  // U-06: the novelty ring sweeps the household field at accent/take moments
  heroRing(g, W * 0.59, H * 0.53, W * 0.20);
  // B1/B2 — the Steward beside the household field, fingertip ON the gold
  // rows he is counting (the delay made physical).
  // U15 (§P2): the host WALKS the dot rows he counts — one long stride
  // along the field's bottom edge before the fingertip settles on the
  // counted row. The empty bottom half belongs to the walk.
  steward(g, W * 0.148, {
    scale: 1.7,
    groundY: H * 0.70,
    look: 0.72,
    walkFrom: g.sceneT < 1400 ? W * 0.02 : undefined, // F-S5: one walk per RUN
    walkMs: 1400,
    pointAt: { x: W * 0.30 - 4, y: H * 0.30 + H * 0.46 * 0.3, w: 110, h: 70, touch: true, hand: 'point' },
  });


  // B-02 (every scene group carries scheduled visible changes): this
  // scene had NO event consumer - the scheduler's accent/take/prop
  // slots fired nothing on its long holds. The consumer reads as a
  // gold pulse around the scene's hero object (the stateMap pattern).
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, W * 0.58, H * 0.50, g.t, g.t - 200, 140, 1, PALETTE.gold),
    'take': () => impactRing(ctx, W * 0.58, H * 0.50, g.t, g.t - 200, 90, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, W * 0.58, H * 0.50, g.t, g.t - 200, 110, 1, PALETTE.gold),
  });

  // B-02 (every scene group carries scheduled visible changes): this
  // scene had NO event consumer - the scheduler's accent/take/prop
  // slots fired nothing on its long holds. The consumer reads as a
  // gold pulse around the scene's hero object (the stateMap pattern).
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, W * 0.58, H * 0.50, g.t, g.t - 200, 140, 1, PALETTE.gold),
    'take': () => impactRing(ctx, W * 0.58, H * 0.50, g.t, g.t - 200, 90, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, W * 0.58, H * 0.50, g.t, g.t - 200, 110, 1, PALETTE.gold),
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

// ══════════════════════════════════════════════════════════════════════════════
// STACK DIAGRAM — Constitution (why) → Charter (how) → Trusts (what)
// ══════════════════════════════════════════════════════════════════════════════
const STACK_TIERS = [
  {
    tag: 'WHY', name: 'The family constitution', tone: 'gold' as const,
        // REVIEW FIX SB-2: the shipped 118-char desc wrapped to 3 lines — its
    // third baseline (y+188) landed past the 182px slab bottom, printing
    // the last line into the HOW slab's seam (497s). Descs now fit TWO
    // lines inside the slab (plate carries the spine; the VO the rest).
    desc: 'a moral instrument — why the wealth exists, the members\u2019 rights and duties',
  },
  {
    tag: 'HOW', name: 'The governance charter', tone: 'up' as const,
    desc: 'the operating layer — family council, trustees, the investment committee',
  },
  {
    tag: 'WHAT', name: 'The trusts & entities', tone: 'neutral' as const,
    desc: 'the legal instruments — the will, the trusts, the entities',
  },
];

export function stackDiagramScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g, { furniture: false });
  const ct = g.sceneT; // U-KIT3 (review F-04): the stack builds once per run — beat-local clocks re-slid the slabs at 489s
  const tier = typeof s.tier === 'number' ? (s.tier as number) : 1;
  // B1 (CHARACTER-IN-DATA): the stack shifts into the content column; the
  // Steward owns the left third with his fist ON the governance slab.
  // F3 FIX (visual review — THE ANNOTATION-ON-ROWS OVERLAP): the row plates
  // ran to cx+cw = 0.82W while the side annotation plate starts at 0.775W —
  // the quote plate printed ON TOP of the WHY/WHAT slabs (review frames
  // 495s/560s, High). Rows narrow to 0.48W (plates end at 0.78W) and the
  // annotation shifts to 0.795W — a real ~28px gutter, and the desc wrap
  // (cw-330 = 592px) still fits its longest line in THREE lines, so the
  // desc never truncates (an iterate-1 regression this constant pair fixes).
  // Benchmark: "no overlaps, clipping or off-screen elements" (compositor
  // law, review Part 1 role 10).
  const cw = W * 0.48;
  const cx = W * 0.30;
  // U-01 sweep fix: rowH 190 → 182 and topY 0.24H → 0.20H — tier 3's
  // desc block sat 40px inside the caption-clearance band (the pill's
  // 2-row top plated its second line). The header keeps its 0.155H anchor.
  const rowH = 182;
  const topY = H * 0.20;

  // the header
  title(g, 'What sits above the will', cx, H * 0.155);

  STACK_TIERS.forEach((tr, i) => {
    // tier visibility: tier 0 shows constitution; tier 1 shows all three
    const visible = i === 0 ? true : tier >= 1;
    if (!visible) return;
    const st = stagger(ct - i * 500, 0, 0, 640);
    const sup = slideUp(Math.max(120, ct - i * 500), 640, 36);
    const y = topY + i * (rowH + 34);
    ctx.save();
    ctx.globalAlpha = sup.a;
    ctx.translate(0, sup.dy);
    // the slab
    // FLAW-8 / U6 (visual audit — DARK-ON-DARK): the tier plates sat within
    // a few luminance points of the field (#161F30/#1C2638 on #0E1420) and
    // read as faint bands. One value step up + the contrast guard's ink
    // contour: every tier reads as an object at feed scale.
    const isGold = tr.tone === 'gold';
    const tierFill = isGold ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.30) : i === 2 ? '#25334E' : '#2C3B58';
    // FLAW-8 iterate (reviewer-measured): the first lift (+0.088 luma) still
    // read as a whisper on the phone gate. Every tier now carries the ink
    // contour EXPLICITLY (drawn-ink grammar) and the non-gold fills take one
    // further value step — the tiers read as objects, not bands.
    plate(ctx, () => {
      roundRect(ctx, cx, y, cw, rowH, 14);
      ctx.fill();
    }, tierFill, PALETTE.bgTop, 0.30);
    ctx.strokeStyle = 'rgba(32,38,47,0.85)'; // FLAW-8: the explicit ink contour, every tier
    ctx.lineWidth = 2.5;
    roundRect(ctx, cx, y, cw, rowH, 14);
    ctx.stroke();
    ctx.strokeStyle = i === 0 ? rgba(PALETTE.gold, 0.65) : rgba(PALETTE.gold, 0.30);
    ctx.lineWidth = i === 0 ? 2.5 : 1.8;
    roundRect(ctx, cx, y, cw, rowH, 14);
    ctx.stroke();
    // the tag
    ctx.fillStyle = rgba(PALETTE.gold, 0.18);
    roundRect(ctx, cx + 28, y + 28, 96, 42, 8);
    ctx.fill();
    setFont(ctx, 26, 800, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = 'center';
    ctx.fillText(tr.tag, cx + 76, y + 56);
    // the name + desc
    setFont(ctx, 42, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.textAlign = 'left';
    ctx.fillText(tr.name, cx + 152, y + 62);
    // D11 (Frame Audit): desc rides 32px (was 30 — under the label floor).
    setFont(ctx, 32, 400, FONT_UI);
    ctx.fillStyle = rgba(PALETTE.ink, 0.82); // FLAW-8: inkSoft washed out on the navy tiers
    // F3 fix-2: the desc wrap reserved 178px of unused right margin
    // (cw-330 for lines that draw at cx+152) — at the narrowed 0.48W plates
    // that pushed the WHY desc's last words ("responsibilities of") past
    // the 3-line slice. The wrap now runs to the plate's true right edge
    // (cw-190): three lines hold the full sentence, zero truncation.
    const ds = wrapText(ctx, tr.desc, cw - 190, 32, 400);
    ds.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, cx + 152, y + 108 + li * 40));
    registerText(`stack:${i}`, cx + 66, y + 8, cw - 86, 158); // U-01: the text span (tag/name/desc), not the empty card half
    ctx.restore();
    if (tier < 1 && i === 0) { // F19: the upcoming tiers render as ghosts — the stack reads as a stack being built, the frame stops being half-empty field
      for (const gi of [1, 2]) {
        const gy = topY + gi * (rowH + 34);
        ctx.save();
        ctx.globalAlpha = 0.44; // FL-19: decisive value step (panel could not confirm 0.30 at playback scale)
        roundRect(ctx, cx, gy, cw, rowH, 14);
        ctx.fillStyle = '#2C3B58'; // FL-19: one full value step above the field
        ctx.fill();
        ctx.strokeStyle = 'rgba(32,38,47,0.85)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
    }
    // the connector flow to the next tier
    if (i < 2 && tier >= 1) {
      const fa = clamp01((ct - (i + 1) * 500) / 400);
      if (fa > 0) {
        ctx.save();
        ctx.globalAlpha = fa;
        ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        const fy0 = y + rowH + 4;
        const fy1 = fy0 + 26;
        ctx.beginPath();
        ctx.moveTo(cx + cw * 0.24, fy0);
        ctx.lineTo(cx + cw * 0.24, fy1);
        ctx.moveTo(cx + cw * 0.5, fy0);
        ctx.lineTo(cx + cw * 0.5, fy1);
        ctx.moveTo(cx + cw * 0.76, fy0);
        ctx.lineTo(cx + cw * 0.76, fy1);
        ctx.stroke();
        ctx.restore();
      }
    }
  });

  // U-8f (this review — THE TIER-0 EXHIBIT): the constitution-only beat
  // (17s) left the right column as empty field — a reframe on emptiness.
  // The tier-0 beat now exhibits the constitution itself: a designed
  // document plate (page, seal, ruled lines) in the annotation slot. At
  // tier 1 the slot hands off to the "What is this money for?" quote — a
  // real content change between the two beats.
  if (tier === 0) {
    const da = clamp01((ct - 600) / 500); // U-KIT3
    if (da > 0) {
      ctx.save();
      ctx.globalAlpha = da;
      const apx = W * 0.815, apy = H * 0.255, apw = 240, aph = H * 0.185; // F-SD1: right edge 1803px survives the 1.12 push (was 1882, clipping)
      // tie-line to the slab (the F16 grammar)
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(W * 0.82 + 6, H * 0.255 + H * 0.185 * 0.5);
      ctx.lineTo(apx - 8, H * 0.255 + H * 0.185 * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      // the document page
      ctx.fillStyle = 'rgba(26,35,52,0.85)';
      roundRect(ctx, apx, apy, apw, aph, 12);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2;
      ctx.stroke();
      // the ruled lines
      ctx.strokeStyle = rgba(PALETTE.inkSoft, 0.35);
      ctx.lineWidth = 2;
      for (let li = 0; li < 4; li++) {
        ctx.beginPath();
        ctx.moveTo(apx + 26, apy + 58 + li * 26);
        ctx.lineTo(apx + apw - 26, apy + 58 + li * 26);
        ctx.stroke();
      }
      // the gold seal
      ctx.beginPath();
      ctx.arc(apx + apw / 2, apy + 34, 17, 0, Math.PI * 2);
      ctx.fillStyle = rgba(PALETTE.gold, 0.28);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.goldDisplay, 0.85);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // the caption
      setFont(ctx, 34, 800, FONT_UI); // F-SD2 (market review): plate label rides the legibility floor (was 24)
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'center';
      ctx.fillText('THE CONSTITUTION', apx + apw / 2, apy + aph - 12);
      ctx.restore();
    }
  }

  // the side annotation — the constitution's question
  if (tier >= 1) {
    const a = clamp01((ct - 1500) / 500); // U-KIT3
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      // F16: the annotation is no longer a text island — a quiet glass plate
      // grounds it and a gold tie-line connects it to the stack it comments on.
      // F16 fix-2: the annotation column centered at 0.905W ran the 40px
      // quote PAST the frame's right edge (pre-existing truncation visible
      // at 8:17: 'What is this money fo|'). The plate centers at 0.855W and
      // the quote shrink-fits its own column — nothing clips, ever.
      // A4 (audit — THE ANNOTATION OFF THE FRAME): the plate centered its
      // 32px note lines past the frame edge ('eventua…', 'above t…' — 494s)
      // and the note plate overlapped the WHAT slab. The plate now lives
      // fully inside the data zone (U1 law: right edge ≤ 0.945W) and the
      // note wraps inside the plate at the 30px note floor — fit, never clip.
      const apx = W * 0.795, apy = H * 0.315; // F3 fix pairs with rows 0.48W: the plate starts past the row plates' new right edge (0.78W) with a ~28px gutter; the note wrap narrows with the plate (still ≥280px wide)
      const apw = Math.min(360, Math.round(ZONES.dataZone.x1 * W) - apx - 8);
      assertLayout({ x: apx, y: apy, w: apw, h: H * 0.22 }, 'stack annotation', W);
      ctx.fillStyle = rgba(PALETTE.card, 0.62);
      // J-orph fix (visual-quality fix pass): the em-dash ended part 1 and
      // wrapped onto its own line — an orphan "—" the eye reads as a stray
      // mark (verified at 9:33). The dash now LEADS the second segment, so
      // the break reads "…asks / — answered once…" like set typography.
      const noteParts = ['the question every heir eventually asks', '— answered once, in writing, above the legal layer'];
      setFont(ctx, 34, 600, FONT_UI); // S15: the note rides the read band (was 30)
      const noteLines = noteParts.flatMap((pt) => wrapText(ctx, pt, apw - 24, 34, 600));
      const aph = 100 + noteLines.length * 44;
      ctx.fillStyle = rgba(PALETTE.card, 0.62);
      roundRect(ctx, apx, apy, apw, aph, 14);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.30);
      ctx.lineWidth = 2;
      roundRect(ctx, apx, apy, apw, aph, 14);
      ctx.stroke();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(apx, apy + aph * 0.55);
      ctx.lineTo(W * 0.82, H * 0.42);
      ctx.stroke();
      // REVIEW FIX SB-2b: the quote shrank to its 34px floor and STILL
      // overflowed the 240px plate as one line, and the plate read as a
      // one-word-per-line column. The quote now wraps to two lines at the
      // floor inside the plate width.
      let qFs = 40;
      setFont(ctx, qFs, 700, FONT_DISPLAY);
      let qLines = wrapText(ctx, '\u201cWhat is this money for?\u201d', apw - 30, qFs, 700);
      while (qFs > 34 && qLines.length > 2) { // S15: the quote floors at 34
        qFs -= 2;
        setFont(ctx, qFs, 700, FONT_DISPLAY);
        qLines = wrapText(ctx, '\u201cWhat is this money for?\u201d', apw - 30, qFs, 700);
      }
      qLines = qLines.slice(0, 2);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = 'center';
      qLines.forEach((ln, li) => ctx.fillText(ln, apx + apw / 2, apy + 52 + li * (qFs + 8)));
      // A4: the note wraps INSIDE the plate (the old free-centered draw ran
      // past the frame edge); the plate height adapts to the wrapped lines.
      setFont(ctx, 34, 600, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'left';
      // 489s-fix (reviewer round 1): the quote's second-line descenders
      // reached ~apy+112 — the note at apy+108 overprinted it. 24px more air.
      noteLines.forEach((ln, li) => ctx.fillText(ln, apx + 14, apy + 132 + li * 44, apw - 24));
      ctx.restore();
      declareOnScreenHeadline('what is this money for');
    }
  }

  // B1/B2 — the Steward beside the stack: fist ON the governance slab's
  // edge when the full stack is up; a cleared point at the constitution
  // tier on the single-slab beat (contact verbs on the hero object).
  if (tier >= 1) {
    steward(g, cx - 200, {
      scale: 1.7,
      groundY: H * 0.74,
      look: 0.72,
      contact: { x: cx - 34, y: topY + rowH + 34 + rowH * 0.5, hand: 'fist' }, // U-01: grip the slab's left edge, not its text
    });
  } else {
    steward(g, cx - 200, {
      scale: 1.7,
      groundY: H * 0.74,
      look: 0.72,
      pointAt: { x: cx, y: topY, w: cw, h: rowH, hand: 'point' },
    });
  }

  // U-7 (this review — THE PACING CONSUMER): the governance stack's long
  // holds previously fired nothing at their scheduled slots. The ring marks
  // the active slab (the scene's hero object) at every accent/take slot.
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, cx + cw / 2, topY + 60, g.t, g.t - 200, 140, 1, PALETTE.gold),
    'take': () => impactRing(ctx, cx + cw / 2, topY + 60, g.t, g.t - 60, 95, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, cx + cw / 2, topY + rowH * 2 + 40, g.t, g.t - 200, 120, 1, PALETTE.gold),
    'reframe': () => impactRing(ctx, cx + cw / 2, topY + 60, g.t, g.t - 200, 160, 1, PALETTE.gold),
  });

  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

// ══════════════════════════════════════════════════════════════════════════════
// BALANCE SCALE — gift now vs hold until death (the central trade-off)
// ══════════════════════════════════════════════════════════════════════════════
export function balanceScaleScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g, { furniture: false });
  const side = String(s.side ?? 'left');
  const headline = String(s.headline ?? '');
  const sub = String(s.sub ?? '');

  // U-4.4 (this review — ONE LABEL PER IDEA): the shipped frame printed the
  // active pan's name TWICE (the scene title AND the pan slab label, within
  // 300px of each other). The title draws only when it is not duplicating
  // the active pan's label — the title slot carries the trade-off, the pan
  // slab carries the action.
  const PAN_LABELS = ['GIFT NOW', 'HOLD UNTIL DEATH'];
  const dupTitle = PAN_LABELS.some((l) => headline.trim().toUpperCase() === l);
  if (headline && !dupTitle) title(g, headline, W * 0.30, H * 0.155, 900); // F-S3 iterate: 1100px bound + the 1.3 push clipped the tail at the frame edge

  // U16 (§P2 — THE SECOND SAVE-FRAME): the rebuilt scale carries the same
  // "SCREENSHOT THIS" tag the scorecard wears — the film's central
  // metaphor is the mid-film save-frame (the tag is the scorecard's own
  // chip, same register, same border).
  { // F-ST1 (market review): gated fade-in — no full-alpha pop at t=0
    const chipA = clamp01((t - 500) / 380);
    if (chipA > 0) {
      ctx.save();
      ctx.globalAlpha *= chipA;
      // B1/U7 fix (visual-quality fix pass): the meme-native "SCREENSHOT
      // THIS" tag broke the private-banking tone (review §Role 2). The
      // save-prompt keeps its function as a quiet gold plate — same slot,
      // muted border, counsel-first copy (benchmark: the report's U7).
      chip(ctx, 'SAVE THIS — RUN IT WITH COUNSEL', W * 0.545, H * 0.112, { size: 30, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.32) });
      ctx.restore();
    }
  }

  // B1/B2/B3 — the Steward LOADS the heavy pan: the beam's tilt is the
  // data, and the host's fist is ON the active pan's rim (scene-space rim
  // computed from the same rotation the beam draws with). The trade-off
  // beat finally has a person doing the weighing. The host stands on the
  // OUTSIDE of the active pan so the pan's own labels and notes stay clear
  // (a text pass-behind the body reads as a layout bug).
  // THE SCALE — a drawn brass instrument, center-right of the content
  // column (B1: the Steward owns the left third and LOADS the heavy pan).
  // B3 (THE DESIGNED SET PIECE): the whole instrument drops one band lower
  // so a ground-standing figure can physically reach the pans, and the
  // beam strokes thicken from hairline to drawn ink.
  // U3/B2 round-3 (panel note — FIST CONTACT + LABEL REGISTRATION): the
  // instrument RAISES one band (pivot.y 0.44H → 0.38H) so the ingot band
  // clears the steward's head entirely, the pan labels draw INBOARD (away
  // from the stance corridor, the notes' own U4 shift) so the arm can
  // never cross them, the stance closes to 190px and the contact target
  // rides the rim's outer slope (panX+out*95) so the fist LANDS on the
  // dish instead of hovering. Benchmark: no text under the body; contact
  // verbs land (the film's own IK-contact law).
  // F-S3 (market review — THE THESIS SCENE OWNS THE FRAME): the instrument
  // grows one register (arm 0.20W → 0.24W, pivot 0.48→0.46W) and the tilt
  // becomes a real slam (0.075 rad ≈ 4.3° → 0.13 rad ≈ 7.5°, ~59px of pan
  // travel) with the existing spring overshoot. The repo's own occupancy
  // gate measured the shipped scene at 9.3% vs the 18% floor.
  const pivot = { x: W * 0.43, y: H * 0.36 };
  // U3/B2 (THE WHOLE INSTRUMENT STAYS INSIDE THE FRAME): the beam arm
  // shortens one step (0.26W → 0.23W) — with the camera's worst-case push
  // (scale ≤ 1.052 + ±20px, the collision guard's envelope) the shipped
  // 0.26W put the heavy pan's ingot arc and the steward's stance past
  // x=1920 on the "Hold until death" beat (figure head clipped, ingot
  // text cut mid-word). Benchmark: nothing crosses the frame edge under
  // the exact camera (the PANEL-10 edge rule).
  // round-4 (panel: fist contact + head clearance): the arm compacts to
  // 0.20W — the ingot's right edge pulls to ≈1537 screen, opening a clean
  // corridor between the plate and the frame edge for the steward's head.
  const armW = W * 0.21; // F-S3 iterate: 0.24W clipped the right plate under this scene's ~1.3 reaction push
  // the beam tilts to the active side (spring slam, ~7.5°)
  const target = side === 'left' ? -1 : 1;
  const tilt = springTo(0, target * 0.13, clamp01(t / 900) * 1100, 70, 9);
  const baseY = H * 0.78;
  // B3: the instrument's drawn-ink line (one dark, matching the figure's
  // contour — the set piece is drawn by the same pencil as the cast).
  const inkLine = '#20262F';

  // B1/B2/B3 — the Steward LOADS the heavy pan: the beam's tilt is the
  // data, and the host's fist is ON the active pan's rim (scene-space rim
  // computed from the same rotation the beam draws with). The trade-off
  // beat finally has a person doing the weighing. The host stands on the
  // OUTSIDE of the active pan so the pan's own labels and notes stay clear
  // (a text pass-behind the body reads as a layout bug).
  // U-4.5e (this review — THE WEIGHER DRAWS BEHIND THE INSTRUMENT): the
  // steward draws BEFORE the scale — the ingot plate occludes his forearm
  // where the grip crosses it, exactly the trio walk-behind grammar; the
  // mitt itself stays visible below the plate. Drawing him after the scale
  // printed his forearm OVER the plate's first word ("NO" occluded, caught
  // twice on the render check). The elbow also bends DOWNWARD (bend −1) —
  // a downward haul on the dish's bottom curve, not an elbow-up reach.
  // (the weighing figure moves BELOW the instrument — F-S3: he now stands
  //  front-left of the scale and POINTS at the descending pan's plate, so
  //  the gold ingot can never cut across his face the way the shipped
  //  fist-under-the-dish contact did. Rendered evidence: 640s frame.)
  const actPx = side === 'left' ? -armW : armW;
  const cs = Math.cos(tilt), sn = Math.sin(tilt);
  const panEndX = pivot.x + actPx * cs;
  const panEndY = pivot.y + actPx * sn;
  const plateTopY = panEndY + 118 * cs - 60;   // the ingot stack's top edge
  const plateW = Math.max(240, Math.min(306, armW * 0.78));
  const sScale = 1.5;
  const halfBody = 78 * sScale;

  // the pillar + base (the film's emblem rendered as furniture)
  // U2 (§P0 — DESIGNED SET PIECE): the instrument's contour rides the
  // DRAWN-INK register — 6-8px strokes, the same pencil as the cast.
  // The old 2.5px hairlines read as a UI diagram, not a brass scale.
  ctx.save();
  // D12 (Frame Audit): the instrument lifts out of the field — the old
  // pillar/beam fills sat within ~6 luminance points of the background
  // and the set piece read faint at feed scale.
  // R7 (F19): the instrument finally reads as BRASS — gold-family fills
  // (pillar mixHex goldWash->goldDeep, beam PALETTE.gold) with the same ink
  // contour. The slate-blue fills read as a lamppost; the two gold ingot
  // chips were the only brass in the frame.
  ctx.fillStyle = mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.55);
  ctx.strokeStyle = inkLine;
  ctx.lineWidth = 6;
  roundRect(ctx, pivot.x - 16, pivot.y, 32, baseY - pivot.y, 8);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, pivot.x - 110, baseY, 220, 26, 8);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, pivot.x - 70, baseY - 20, 140, 22, 6);
  ctx.fill();
  ctx.stroke();
  // the capital
  roundRect(ctx, pivot.x - 40, pivot.y - 18, 80, 18, 6);
  ctx.fill();
  ctx.stroke();

  // U-06: the novelty ring marks the instrument at accent/take moments
  heroRing(g, pivot.x, pivot.y, 130);
  // F-S3: the instrument REGISTERS as content — the occupancy gate measures
  // registered rects, and the shipped scene registered almost none of its
  // hero object (9.3% < 18% floor). The beam span + base + ingot band are
  // committed ink; the gate now sees them.
  registerRectSafe('scale-instrument', pivot.x - armW - 175, pivot.y - 70, (armW + 175) * 2, baseY - pivot.y + 120);
  // the beam — rotates about the pivot
  ctx.translate(pivot.x, pivot.y);
  ctx.rotate(tilt);
  roundRect(ctx, -armW, -9, armW * 2, 18, 9);
  ctx.fillStyle = mixHex(PALETTE.gold, PALETTE.goldDeep, 0.35);
  ctx.fill();
  ctx.strokeStyle = inkLine;
  ctx.lineWidth = 8;
  ctx.stroke();
  // the pivot finial
  ctx.beginPath();
  ctx.arc(0, -14, 10, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.strokeStyle = inkLine;
  ctx.lineWidth = 5;
  ctx.stroke();

  // the two pans (hang from the beam ends)
  // U-4.2 (this review — THE FULL NOTE STACK): the notes ship as three
  // separate lines drawn IN FULL — the shipped wrapText(...).slice(0, 2)
  // printed 'freeze the value · remove growth ·' and silently dropped the
  // rest (a dangling separator on the film's central-metaphor scene, the
  // S5 'fit, don't slice' law violated on its own save frame).
  const pans = [
    { x: -armW, label: 'GIFT NOW', tone: 'up' as const, notes: ['freeze the value', 'remove growth from the estate', 'heirs keep YOUR low basis'] },
    { x: armW, label: 'HOLD UNTIL DEATH', tone: 'gold' as const, notes: ['keep the step-up', 'the gain is erased', 'stay in the estate'] },
  ];
  pans.forEach((p, i) => {
    const active = (i === 0 && side === 'left') || (i === 1 && side === 'right');
    // the chains — U-4.3: three links per side at committed alpha (3.4px,
    // 0.85) — the shipped 2 chains at 3px/0.7 were invisible on the field
    // and the ingots read as signs floating on a lamppost. U-4.5b: the
    // chains LENGTHEN (64 → 118) so the dish rim hangs at the standing
    // steward's shoulder height — the contact solver measures from the
    // root (max upward reach ≈ 158px at rig 1.5), and a dish at beam−64
    // (y≈474) was ~120px past that envelope: the fist could never land.
    ctx.strokeStyle = rgba(PALETTE.gold, 0.95);
    ctx.lineWidth = 8; // F20: committed chain weight (the ingots hang from visible links, not floating signs)
    for (const dx of [-56, 0, 56]) {
      ctx.beginPath();
      ctx.moveTo(p.x + dx * 0.36, 9);
      ctx.lineTo(p.x + dx, 118);
      ctx.stroke();
    }
    // the pan — a shallow arc dish with a COMMITTED fill (the shipped
    // '#1E2838' sat ~6 luminance points under the field and vanished; the
    // dish now exists as a mass, rim highlighted on the active side)
    ctx.beginPath();
    ctx.moveTo(p.x - 74, 118);
    ctx.quadraticCurveTo(p.x, 164, p.x + 74, 118);
    ctx.closePath();
    ctx.fillStyle = active ? 'rgba(228,196,126,0.85)' : '#2A3549'; // FL-20: the loaded pan is SOLID brass — the wash read as empty
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.goldDisplay : rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = active ? 8 : 5;
    ctx.stroke();
    // B3 (WEIGHT ON THE PANS): each pan CARRIES its outcome as a stacked
    // gold ingot — the trade-off reads as physics, not as floating labels.
    // The labels are the film's own script (no invented figures): gift now
    // hands the heirs YOUR low basis; hold until death buys the step-up and
    // the erased gain.
    const ingot = p.tone === 'gold' ? 'STEP-UP \u00b7 $0 GAIN TAX' : 'NO STEP-UP';
    // U3/B2: the ingot keeps a readable minimum width and its TEXT fits
    // the plate (the film's S5 law: fit, don't slice) — round-2's 274px
    // plate shipped 30px text wider than the plate, printing "ST"/"AX"
    // off-plate dark-on-dark.
    const iw = Math.max(240, Math.min(p.tone === 'gold' ? 306 : 176, armW * 0.78));
    ctx.fillStyle = '#C9A25E';
    roundRect(ctx, p.x - iw / 2, 118 - 46, iw, 40, 7);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2.4;
    roundRect(ctx, p.x - iw / 2, 118 - 46, iw, 40, 7);
    ctx.stroke();
    // the ingot's top bar — the second weight of the stack
    ctx.fillStyle = '#B3944E';
    roundRect(ctx, p.x - iw / 2 + 18, 118 - 74, iw - 36, 26, 6);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2;
    roundRect(ctx, p.x - iw / 2 + 18, 118 - 74, iw - 36, 26, 6);
    ctx.stroke();
    // B7 (Frame Audit): ingot text 30 → 34 with FIT-OR-GROW — the text
    // shrinks only to a 30px floor; below that the PLATE GROWS to fit the
    // text (F26: the film's own LABEL_FLOOR band on the central-metaphor
    // set piece; "fit, don't slice" applies to the plate, not just the type).
    // MARKET-REVIEW FIX (BG-F3 — THE PAN LABELS): the film's screenshot set
    // piece shipped 34px plaque text with tight edges. The label now starts
    // at TYPE_FLOOR 40, floors at 36, and the plate padding widens 36 → 48
    // so the label never touches its container edge. Benchmark: the report's
    // pan-label flaw + the film's own fit-or-grow law.
    let ingotFs = 40;
    setFont(ctx, ingotFs, 800, FONT_UI);
    while (ingotFs > 36 && ctx.measureText(ingot).width > iw - 20) {
      ingotFs -= 1;
      setFont(ctx, ingotFs, 800, FONT_UI);
    }
    const ingotW = ctx.measureText(ingot).width + 48;
    const iwGrown = Math.max(iw, ingotW);
    ctx.fillStyle = '#C9A25E';
    roundRect(ctx, p.x - iwGrown / 2, 118 - 46, iwGrown, 40, 7);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2.4;
    roundRect(ctx, p.x - iwGrown / 2, 118 - 46, iwGrown, 40, 7);
    ctx.stroke();
    // the ingot's top bar — the second weight of the stack
    ctx.fillStyle = '#B3944E';
    roundRect(ctx, p.x - iwGrown / 2 + 18, 118 - 74, iwGrown - 36, 26, 6);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2;
    roundRect(ctx, p.x - iwGrown / 2 + 18, 118 - 74, iwGrown - 36, 26, 6);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#20262F';
    ctx.fillText(ingot, p.x, 118 - 18);
    // the pan label + notes moved INTO the bounded inboard slab (R7/F19) —
    // the old free-floating label draw is retired so the argument is never
    // printed twice.
    // the notes beneath (only the active side reads them)
    // U4 (Frame Audit S4 — TEXT NEVER UNDER THE BODY): the notes shift
    // INBOARD (toward the pivot, away from the steward's outside stance) so
    // the figure's body column never crosses the note band — the old layout
    // printed 'heirs keep YOUR low basis' THROUGH his legs.
    if (active) {
      // S11/X1 (creative audit): the pan impactRing RETIRED — a decorative
      // circle over the chains read as an artifact on the save frame; the
      // beam tilt itself is the scene's designed event (content, not
      // decoration).
    }
  });
  ctx.restore();

  // F-S3: the notes slab — SCREEN space, LEVEL text, anchored under the
  // ACTIVE pan's dish, 30px note floor (was 24px tilted inside the beam
  // transform).
  {
    const activeIdx = side === 'left' ? 0 : 1;
    const ap = pans[activeIdx];
    const na = clamp01((t - 500) / 450);
    if (na > 0) {
      const slabW2 = 340, slabH2 = 172;
      // S11 (creative audit): the slab shifts INBOARD 120px — the shipped
      // anchor (panEndX − slabW2/2) sat square on the steward's outside
      // stance column (his body and the slab's text competed for the same
      // 200px band). The instrument keeps its label; the presenter keeps
      // his lane.
      const slabX2 = clamp(panEndX - slabW2 / 2 + (side === 'left' ? 120 : -120), 24, W - slabW2 - 24);
      const slabY2 = Math.min(H - 250, plateTopY + 118 * cs + 26, 776 - slabH2); // U-KIT6 (review F-08): the slab's bottom never enters the caption band (top ≈ 800)
      ctx.save();
      ctx.globalAlpha = na;
      ctx.fillStyle = rgba(PALETTE.card, 0.78);
      roundRect(ctx, slabX2, slabY2, slabW2, slabH2, 12);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
      ctx.lineWidth = 2;
      roundRect(ctx, slabX2, slabY2, slabW2, slabH2, 12);
      ctx.stroke();
      registerRectSafe('scale-notes', slabX2, slabY2, slabW2, slabH2);
      setFont(ctx, 34, 700, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText(ap.label, slabX2 + 20, slabY2 + 42);
      setFont(ctx, 34, 500, FONT_UI); // F-16: plate notes ride the 34px floor (was 30)
      ctx.fillStyle = PALETTE.inkSoft;
      ap.notes.forEach((ln, li) => ctx.fillText((li === 0 ? '' : '· ') + ln, slabX2 + 20, slabY2 + 78 + li * 30));
      ctx.restore();
    }
  }

  // F-S3: the weighing figure — front-left of the instrument (or beside the
  // right pan when THAT side is heavy), fingertip ON the descending plate's
  // top edge with a clearance band. Drawn AFTER the scale: the plate can
  // never cross his face (the shipped fist-under-dish staging put the gold
  // ingot across his cheek — verified at 640s).
  {
    // A2 (audit — THE FIGURE INSIDE THE INSTRUMENT): the right-side beat
    // staged the steward UNDER the beam (panEndX − plateW/2 − 120) — the
    // chains and the descending ingot crossed his body (651s). Both sides
    // now stage OUTSIDE the instrument's sweep: left of the left pan, right
    // of the right pan — the body never enters the beam span again.
    const stanceX = side === 'left'
      ? Math.max(halfBody + 30, panEndX - plateW / 2 - 76)
      // the right-side clamp is CAMERA-SAFE (band + worst push ≤ frame):
      // at the beat camera's 1.12 the hip band (≈162px half) crossed the
      // right edge by 16px (662s) even at halfBody+12 — the bound is
      // design_right ≤ 1600, i.e. W-320.
      : Math.min(W - 320, panEndX + plateW / 2 + 70);
    steward(g, stanceX, {
      scale: sScale,
      groundY: H * 0.74,
      look: side === 'left' ? 0.72 : -0.72,
      walkFrom: g.sceneT < 1400 ? pivot.x + actPx * 0.3 : undefined, // F-S5: one walk per RUN
      walkMs: 1050,
      // F10 FIX (visual review — THE CONTACT MISS): the verb targeted the
      // plate's FULL top band, so the touch landed on the nearest expanded
      // edge — over the pan sign's "T-A-X" tail at 650s — and past the
      // solve's reach clamp the fist floated short of the rim at 640s.
      // The target is now a slim band on the plate's TOP RIM, right of the
      // centred label: the fingertip lands ON the rim corner (touch), the
      // mitt never crosses the lettering, and the band sits inside the
      // solve's honest reach so the tip actually lands. Benchmark: the
      // presenter touches what it presents — contact beats trust
      // (the film's own R5/C3 law), rim contact like After Skool's
      // hand-on-diagram grammar (review Part 3).
      pointAt: {
        // 650/662s-fix: the target anchored to the plate's FAR side for the
        // right-hand beat (242px past solved reach — pose law) and floated
        // short of the rim on the left. The NEAR rim corner is side-aware,
        // inside reach, and lands on rim metal (the centred label is clear).
        x: side === 'left'
          ? panEndX - plateW / 2 + plateW * 0.12
          : panEndX + plateW / 2 - plateW * 0.12,
        y: plateTopY - 6,
        w: plateW * 0.12,
        h: 18,
        touch: true,
        hand: 'point' as const,
      },
    });
  }

  // (the steward block moved ABOVE the scale — U-4.5e: the weighing figure
  // draws behind the instrument so the grip's forearm never prints over the
  // ingot plate's text)

  // F-S3 iterate (market review — ONE LABEL PER IDEA + TOP-CHIP DENSITY):
  // the top sub chip RETIRES. It duplicated the notes slab's three lines
  // word-for-word, stacked a third chip over the trade-off headline + the
  // SCREENSHOT tag, and at the 34px floor + this scene's ~1.3 reaction push
  // it clipped past the right frame edge. The slab under the pan carries
  // the rule; the header carries the chip + tag. (One label per idea.)
  // F-S3 final: the top sub chip is fully retired — the notes slab under
  // the pan carries the same three lines verbatim (one label per idea),
  // and at the 34px floor the chip could not shrink without clipping.

  // B-02 (every scene group carries scheduled visible changes): this
  // scene had NO event consumer - the scheduler's accent/take/prop
  // slots fired nothing on its long holds. The consumer reads as a
  // gold pulse around the scene's hero object (the stateMap pattern).
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, W * 0.435, H * 0.28, g.t, g.t - 200, 140, 1, PALETTE.gold),
    'take': () => impactRing(ctx, W * 0.435, H * 0.28, g.t, g.t - 200, 90, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, W * 0.435, H * 0.28, g.t, g.t - 200, 110, 1, PALETTE.gold),
  });
  void sub;
}

// ══════════════════════════════════════════════════════════════════════════════
// STATE MAP — the state estate-tax regimes (stylized mainland + pins)
// ══════════════════════════════════════════════════════════════════════════════
// A simplified, recognizable continental outline (hand-authored polygon —
// pure geometry, no external assets).
const US_OUTLINE: Array<[number, number]> = [
  // R8 (F20): a recognizable continental silhouette — west coast, Baja
  // notch, Gulf, Florida peninsula, Hatteras, New England, Great Lakes.
  // Benchmark: the report's "a wrong-shape America costs credibility with
  // US planners" — the map must be a map to the exact audience it names.
  [0.06, 0.10], [0.02, 0.22], [0.03, 0.34], [0.05, 0.46], [0.03, 0.56],
  [0.05, 0.68], [0.10, 0.80], [0.14, 0.87], [0.17, 0.84], [0.21, 0.90],
  [0.27, 0.95], [0.32, 1.00], [0.37, 0.94], [0.41, 0.98], [0.46, 0.92],
  [0.51, 0.96], [0.55, 0.90], [0.60, 0.94], [0.63, 1.00], [0.655, 0.93],
  [0.67, 0.87], [0.70, 0.83], [0.735, 0.79], [0.765, 0.74], [0.79, 0.68],
  [0.825, 0.62], [0.845, 0.56], [0.86, 0.50], [0.875, 0.46], [0.90, 0.43],
  [0.925, 0.40], [0.945, 0.36], [0.935, 0.29], [0.90, 0.30], [0.87, 0.27],
  [0.835, 0.23], [0.795, 0.26], [0.755, 0.19], [0.71, 0.23], [0.665, 0.15],
  [0.60, 0.11], [0.52, 0.07], [0.40, 0.04], [0.24, 0.02], [0.12, 0.05],
];

export function stateMapScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const states = (s.states as Array<{ code: string; label: string; tone?: string }>) ?? [];
  const caption = String(s.caption ?? '');

  title(g, 'State law does not follow federal law', W * 0.295, H * 0.155, 1300);

  // the regime caption chip — the factual frame (12 states + DC)
  {
    const a = clamp01((t - 300) / 400);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      chip(ctx, caption.toUpperCase(), W * 0.295, H * 0.205, { size: 34, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45) }); // I1 fix: the caption chip rides the 34px label floor (was 28 — the smallest text on the densest board)
      ctx.restore();
    }
  }

  // U-8.6 (this review — THE MAP THAT WAS 90% HIDDEN): the floating pins and
  // leader lines are retired. The report's option (b): the plates carry the
  // state identity themselves (the seal ring with the state code, shipped),
  // and the half-visible coastline squiggle + leaders crossing plate edges
  // — decoration the eye could not parse — go with it. The board IS the map.

  // THE REGIME BOARD — four tall state plates, each a different rule.
  // The federal number is not the only number; the states write their own.
  // B1: the board shifts into the content column; the Steward owns the
  // left third with his fingertip ON the first regime plate.
  const pw = W * 0.152, gap = W * 0.020;
  const x0 = W * 0.295;
  // F-SM1 (market review): the VO counts "twelve states plus DC" but the
  // board showed FOUR plates — the number the viewer hears was never on
  // screen. Hero plates compress one register and a mini-plate row (the
  // remaining estate-tax states, code-only, from the beat's cited Tax
  // Foundation source) makes the count REAL.
  const py = H * 0.28, ph = H * 0.36;
  // BG-3 FIX (independent panel round 2 — THE FLOATING CHIP ROW): the state
  // plates and the mini code-chip row floated on the bare field at the 800s
  // hold — no surface under them. A MAP DESK plane grounds the board: a
  // subtle tilted band (fill lighter than the field + one light-gold
  // hairline outline, background register) drawn BEFORE the plates so it
  // sits behind the chips — the analyst's map table the VO narrates. Text
  // legibility unchanged: the band never crosses reading text (the plates
  // draw over it at their own fill).
  // R25 (F-1103/F-202 — THE MAP DRAWS A MAP): the board shipped as cards on
  // a desk plane — the narration promises geography ("state law does not
  // follow federal law", Manhattan vs Miami) and the scene name says map.
  // A simplified contiguous-US silhouette now sits BEHIND the desk plane,
  // with numbered position dots for the four hero states at their true
  // relative geography (WA/OR northwest, NY/MA northeast) — the plates stay
  // in a readable row, the landmass carries the geography. Sub-contention
  // register; no leader lines to misparse.
  {
    const usA = clamp01((t - 260) / 600);
    if (usA > 0) {
      ctx.save();
      ctx.globalAlpha = usA;
      const ux = W * 0.255, uy = H * 0.215, uw = W * 0.70, uh = H * 0.42;
      const P = (px: number, py2: number): [number, number] => [ux + px * uw, uy + py2 * uh];
      const outline: [number, number][] = [
        [0.02, 0.18], [0.10, 0.14], [0.55, 0.10], [0.60, 0.16], [0.66, 0.10],
        [0.72, 0.14], [0.88, 0.04], [0.92, 0.10], [0.88, 0.22], [0.84, 0.32],
        [0.80, 0.52], [0.76, 0.55], [0.74, 0.46], [0.62, 0.44], [0.52, 0.46],
        [0.46, 0.58], [0.40, 0.60], [0.38, 0.48], [0.28, 0.42], [0.16, 0.38],
        [0.06, 0.30], [0.0, 0.22],
      ];
      ctx.fillStyle = rgba('#31405F', 0.52);
      ctx.beginPath();
      outline.forEach(([px, py2], i) => {
        const [ax, ay] = P(px, py2);
        if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
      });
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.52);
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // MARKET-REVIEW FIX (THE ORPHANED NUMBERED DOTS): the four gold
      // position dots were numbered "to match the plate row order", but the
      // plates carry STATE CODES, not numbers — the reference existed on
      // one side only, and on the dim silhouette the bright dots rendered
      // as stray noise near the top plates (697s review frame). The
      // silhouette now carries NO dots; the plate seal rings (OR/MA/NY/WA)
      // are the one state identity on this board.
      ctx.restore();
      registerRectSafe('stateMap:us', ux, uy, uw, uh);
    }
  }
  {
    const deskA = clamp01((t - 200) / 500);
    if (deskA > 0) {
      const mwB = W * 0.058, mgapB = W * 0.008; // the mini row's pitch (F-SM iterate: all 9 in one row)
      const bx0 = x0 - 26, bx1 = x0 + 9 * (mwB + mgapB) - mgapB + 26;
      // MARKET-REVIEW FIX (THE 3px CAPTION BREACH): the backdrop's foot sat
      // 29px inside the caption band (top 800) and the mini plates 3px
      // inside it — the band's law is "content bottom ≤ 796". The row lifts
      // 10px under the hero foot and shrinks 92 → 84, so both land at ~785.
      const by0 = py + ph + 8, by1 = py + ph + 10 + 84 + 14; // hero foot → mini-row foot
      ctx.save();
      ctx.globalAlpha = deskA;
      ctx.fillStyle = rgba('#2E3A54', 0.42); // slightly lighter than the field
      ctx.beginPath();
      ctx.moveTo(bx0 + 14, by0);
      ctx.lineTo(bx1, by0);
      ctx.lineTo(bx1 - 14, by1); // the tilt
      ctx.lineTo(bx0, by1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.30); // light-gold hairline outline
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }
  }
  const minis = states.slice(4);
  states.slice(0, 4).forEach((st, i) => {
    const delay = 500 + i * 280;
    const sup = slideUp(t - delay, 620, 38);
    if (sup.a <= 0) return;
    const x = x0 + i * (pw + gap);
    const code = st.label.slice(0, 2);
    const rest = st.label.slice(5).trim();
    ctx.save();
    ctx.globalAlpha = sup.a;
    // C2 fix (visual-quality fix pass): a two-step reveal emphasis. Step 1 —
    // each priced hero plate LANDS with a scale punch (1.10 → 1 over 260ms)
    // plus a gold border flash, so the four affected states register as the
    // headline before the mini row follows (step 2, delay 1400+). The
    // shipped entrance was a plain slide the eye read as a wall.
    const pPunch = clamp01((t - delay - 560) / 260);
    const punch = 1 + 0.10 * Math.pow(1 - pPunch, 2);
    const flash = pPunch;
    ctx.translate(x + pw / 2, py + ph / 2);
    ctx.scale(punch, punch);
    ctx.translate(-(x + pw / 2), -(py + ph / 2));
    ctx.translate(0, sup.dy);
    card(ctx, x, py, pw, ph, { r: 22 });
    if (flash < 1) {
      ctx.strokeStyle = rgba(PALETTE.goldDisplay, 0.9 * (1 - flash));
      ctx.lineWidth = 3 + 2 * (1 - flash);
      roundRect(ctx, x, py, pw, ph, 22);
      ctx.stroke();
    }
    // the state seal — code in a ring
    ctx.beginPath();
    ctx.arc(x + pw / 2, py + 108, 52, 0, Math.PI * 2);
    ctx.fillStyle = rgba(PALETTE.down, 0.16);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.down, 0.75);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    setFont(ctx, 44, 800, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.textAlign = 'center';
    ctx.fillText(code, x + pw / 2, py + 124);
    // the rule — wrapped in the plate
    setFont(ctx, 36, 600, FONT_UI); // S15: the regime rule rides the read band (was 32)
    ctx.fillStyle = PALETTE.ink;
    const ls = wrapText(ctx, rest, pw - 40, 36, 600);
    ls.slice(0, 4).forEach((ln, li) => ctx.fillText(ln, x + pw / 2, py + 224 + li * 44));
    registerText(`regime:${i}`, x + 24, py + 196, pw - 48, 168); // U-01: the rule text span, not the plate (self-cardPad)
    ctx.restore();
    if (t - delay < 600 && t - delay > 0) {
      impactRing(ctx, x + pw / 2, py + 108, t, delay, 110, 1, PALETTE.down);
    }
  });

  // U-8.6 (this review — option b of the report): the coastline outline is
  // retired. It drew at 0.10 fill / 0.35 stroke UNDER then OVER four plates
  // occupying the same footprint — 90% hidden, unreadable as geography, and
  // read by the panel as decoration. The plates' seal rings (state codes)
  // carry the tie to the states; the footnote chip carries the federal
  // anchor. The board IS the map.

  // the footnote — the Manhattan ≠ Miami line rides the VO; the board carries
  // the federal anchor for contrast
  {
    const a = clamp01((t - 1700) / 450);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      // patch: the federal anchor rides as a SECOND CHIP beside the regime
      // chip (24px, shrink-to-fit) — never a free text line in the caption band
      const fed = 'FEDERAL EXEMPTION 2026: $15M PER PERSON';
      // F27 (visual review): the shrink floor was 18px — sub-floor text the
      // render log flagged (LABEL_FLOOR 22). The bound widens to 0.30W so
      // the chip fits at the floor instead of shrinking past it.
      // VFX REVIEW P5 (F-10, caught by the feed-legibility gate): the chip
      // STARTED at 24px — the shrink loop only ever goes DOWN, so the floor
      // comment was aspirational and the chip shipped at 24px (≈4px on the
      // 320px feed twin). Start at the 34px floor the loop already enforces.
      // F-11 (dead shrink loop): the loop STARTED at its own floor (34),
      // so 'fedSize > 34' was false on entry and the chip shipped at
      // whatever width 34px produced - the fit never ran. The fit is
      // real now: shrink to a 30px floor against the 0.34W cap; past
      // the floor the chip wraps to the second row (fedRow2 below).
      let fedSize = 34;
      setFont(ctx, fedSize, 600, FONT_UI);
      while (ctx.measureText(fed).width > W * 0.34 && fedSize > 30) {
        fedSize -= 1;
        setFont(ctx, fedSize, 600, FONT_UI);
      }
      const fedOver = ctx.measureText(fed).width > W * 0.34;
      const capW = caption ? chipWidth(ctx, caption.toUpperCase(), { size: 34 }) : 0; // I1 fix: match the raised chip size
      // F-S8 iterate: the caption chip grew to the 34px floor, which shoved
      // the federal chip past the frame edge — it wraps to a second row
      // when the first row cannot hold it.
      const fedX = W * 0.295 + capW + 16;
      const fedW2 = ctx.measureText(fed).width + 36;
      // F-11: a width overflow now wraps to the second row too, not just
      // an x-edge overflow - the chip can never print outside its cap.
      const fedRow2 = fedX + fedW2 > W - 40 || fedOver;
      const fedY = fedRow2 ? H * 0.205 + 56 : H * 0.205;
      chip(ctx, fed, fedRow2 ? W * 0.295 : fedX, fedY, { size: fedSize, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.4) });
      ctx.restore();
    }
  }

  // F-SM1b: the mini-plate row — the remaining estate-tax jurisdictions
  // as code-only plates under the hero row (clear of the caption band).
  if (minis.length) {
    // F-SM iterate: ALL nine in ONE row — the 6-per-row wrap put row 2 at
    // ≈837px, inside the caption band, so only six were ever countable.
    const mw = W * 0.058, mgap = W * 0.008;
    minis.forEach((st, i) => {
      const delay2 = 1400 + i * 90;
      const a2 = clamp01((t - delay2) / 320);
      if (a2 <= 0) return;
      const mx = x0 + i * (mw + mgap);
      // MARKET-REVIEW FIX: mini row lifts under the hero foot (bottom ~785,
      // clear of the 800 caption band) — see the backdrop note above.
      const my = py + ph + 10;
      ctx.save();
      // VFX REVIEW P4 (FEED LEGIBILITY): the 34px codes measured ~5.7px on
      // the 320px feed twin — the smallest reading text in the film. The
      // plate rides the LABEL_FLOOR register (40px) at full alpha and now
      // clears the caption band again (84px tall, foot ~785).
      ctx.globalAlpha = a2 * 0.98;
      ctx.fillStyle = 'rgba(26,35,52,0.85)';
      roundRect(ctx, mx, my, mw, 84, 10); // lifted: was 92 at +20 (bottom 803)
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.down, 0.55);
      ctx.lineWidth = 1.8;
      roundRect(ctx, mx, my, mw, 84, 12);
      ctx.stroke();
      setFont(ctx, 40, 800, FONT_DISPLAY); // P4: 34 → 40
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'center';
      ctx.fillText(String(st.code ?? String(st.label).slice(0, 2)), mx + mw / 2, my + 48);
      ctx.restore();
    });
  }

  // B1/B2 — the Steward beside the regime board, fingertip ON the first
  // plate's lower band (a ground-standing figure touches what is in reach;
  // the plate edge carries the touch).
  steward(g, W * 0.15, {
    scale: 1.7,
    groundY: H * 0.72,
    look: 0.72,
    pointAt: { x: x0 + 34, y: py + ph - 150, w: 130, h: 140, touch: true, hand: 'point' },
  });

  // U-7 (this review — THE PACING CONSUMER): the stateMap hold previously
  // had no event consumer — its scheduled slots fired nothing. The ring
  // marks the first regime plate (the scene's hero object) at every
  // accent/take/prop slot the scheduler fires. verb-swap rides the
  // steward wrapper's existing rotation.
  consumeRetentionEvents(g, {
    'accent-swap': () => impactRing(ctx, x0 + pw / 2, py + 108, g.t, g.t - 200, 130, 1, PALETTE.gold),
    'take': () => impactRing(ctx, x0 + pw / 2, py + 108, g.t, g.t - 200, 90, 1, PALETTE.gold),
    'prop': () => impactRing(ctx, x0 + pw / 2, py + ph - 120, g.t, g.t - 200, 110, 1, PALETTE.gold),
    'reframe': () => impactRing(ctx, x0 + pw * 2 + gap / 2, py + 108, g.t, g.t - 200, 150, 1, PALETTE.gold),
  });

  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}

const TRIO = [
  {
    code: 'SLAT', name: 'Spousal Lifetime Access Trust',
    // B4 (FROM TEXT WALLS TO CHIPS): the paragraph retires — the card
    // carries the acronym, the price block, and 3 word-chips restating
    // the film's own card text (no new facts; the detail lives in the VO).
    // U3 (§P0): the chips ride the 34px label floor — the strings tighten
    // to fit the pill at that register; the full sentences stay in the
    // voice and the caption band.
    chips: ['spousal gift', 'access kept', 'workhorse'], // F21: one line at the 3-col bound
    what: 'One spouse gifts into an irrevocable trust; the beneficiary spouse keeps indirect access. The workhorse of married UHNW planning.',
    verdict: 'no step-up on gifts',
    prices: ['no step-up on gifted assets', 'divorce or death can sever access', 'mirror SLATs \u2192 Estate of Grace risk'],
  },
  {
    code: 'GRAT', name: 'Grantor Retained Annuity Trust',
    chips: ['asset in', 'annuity out', 'growth bet'], // F21
    what: 'Transfer an asset, take back annuity payments; growth above the \u00a77520 hurdle passes gift-tax-free. A bet on outperformance.',
    verdict: 'miss hurdle \u2192 a zero',
    prices: ['miss the hurdle \u2192 a zero', 'death in term \u2192 snaps back into the estate', 'the remainder carries no step-up'],
  },
  {
    code: 'DAPT', name: 'Domestic Asset Protection Trust',
    chips: ['AK NV SD WY', 'you stay in', 'creditor shield'], // F21
    what: 'An irrevocable trust (AK \u00b7 NV \u00b7 SD \u00b7 WY) where you stay a discretionary beneficiary \u2014 shielded from future creditors, proactively.',
    verdict: 'court-dependent',
    prices: ['only as strong as the court that respects it', 'In re Huber: Washington law voided an Alaska trust', 'post-claim transfers \u2192 fraudulent conveyance'],
  },
];

export function trioColumnsScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g, { furniture: false });
  const col = typeof s.col === 'number' ? (s.col as number) : -1;
  const isPrice = s.price === true;
  const isSummary = s.summary === true;
  const chipProp = s.chip as { big: string; label: string } | undefined;

  // U-5 (this review — THE CARD THAT CARRIES ITS MECHANIC): the toolkit
  // cards' lower halves shipped empty (~60% dead plate across the chapter's
  // three minutes; the col-0 SLAT card ran 21s on one sparse giant plate).
  // Two fixes: (a) every column draws a THREE-NODE FLOW of its own mechanic
  // in the formerly empty band below the chips (spouse A → trust → spouse B
  // / asset in → annuity out → rest to heirs / you → trust → creditors
  // blocked); (b) on single-column holds ≥ 12s the whole staging SLIDES
  // ±60px and MIRRORS the flow at the group's 50% seam (2.4s ease) — the
  // long hold gets a real reframe instead of one parked plate.
  const TRIO_FLOWS: Record<string, { nodes: [string, string, string]; caption: string; short?: [string, string, string] }> = { // U10: flows gain a fourth THE PRICE node
    SLAT: { nodes: ['SPOUSE A', 'THE TRUST', 'SPOUSE B'], caption: 'gift in · access preserved', short: ['A', 'TRUST', 'B'] },
    GRAT: { nodes: ['ASSET IN', 'ANNUITY OUT', 'REST TO HEIRS'], caption: 'growth above the §7520 hurdle passes', short: ['IN', 'OUT', 'HEIRS'] },
    DAPT: { nodes: ['YOU', 'THE TRUST', 'CREDITORS BLOCKED'], caption: 'discretionary · future-proofed', short: ['YOU', 'TRUST', 'BLOCKED'] },
  };
  // the hold splitter — a pure function of (t, group duration): 0 for the
  // first half, a 2.4s-eased settle at the seam.
  // F21 (visual review — MOTION WITH NO MEANING): the shipped ±60px slide
  // + flow mirror re-staged the whole board mid-sentence at the 12s re-split
  // — the "two systems fighting" read. The seam now carries a subtle 12px
  // settle only; the mirror retires.
  const holdDur = g.d;
  const seamK = holdDur >= 12000 ? clamp01((g.t - holdDur * 0.5) / 2400) : 0;
  const splitDx = seamK > 0 ? 12 * (1 - Math.pow(1 - seamK, 3)) : 0;
  const splitMirror = false;

  // B2/R2 (Frame Audit — BUILD-AWARE BOARD): the built columns always FILL
  // the content column, so no build state leaves half the frame as empty
  // field (the shipped col-0 beat ran 21 s with 49% dead air). The
  // inter-column gap widens to 150px — the steward's body envelope at rig
  // 1.7 is exactly 150px, so he settles BETWEEN cards and never plates one
  // (benchmark: the film's own host-vs-content guard envelope; the report's
  // build-up-board law). col-0 draws ONE full-column card; col-1 two
  // 510px cards; col-2/summary three cards across 0.66W.
  const built = col < 0 ? 3 : col + 1;
  const gap = 150;
  // FLAW-1 follow-up (reviewer-flagged): the 3-col board (0.29W + 0.66W =
  // 0.95W) sat flush to the frame edge — the ch4 camera push (1.12) then
  // carried the DAPT card ~10px past the right crop and squeezed its
  // verdict pill. The 3-col board narrows (0.62W) and shifts left (0.255W):
  // right edge 0.875W lands at 1766 under the same push — inside frame.
  const boardW = built === 3 ? W * 0.62 : W * 0.62;
  const cw = (boardW - (built - 1) * gap) / built;
  const x0 = (built === 3 ? W * 0.255 : W * 0.29) + splitDx; // U-5: the whole staging rides the hold-split slide (the steward mark derives from x0)
  const topY = H * 0.20;
  const chh = H * 0.58;

  // B1/B2 — the Steward walks WITH the toolkit: fist ON the active
  // column's edge; in summary mode he stands left of the board pointing
  // at all three structures.
  // B7 (THE WALK NEVER GLIDES THROUGH A CARD): the gap-to-gap approach
  // crosses the previous column's span, and the shipped draw order (board
  // first, figure after) made that crossing read as the body gliding over
  // the plate. While the walk is in progress the steward draws BEFORE the
  // board — the cards occlude him and the crossing reads as walking
  // behind the exhibits; once settled he draws after the board so the
  // contact grip lands on top.
  const trioWalkMs = col === 0 ? 1000 : 820;
  const drawTrioSteward = (): void => {
    if (col >= 0) {
      const colX = x0 + col * (cw + gap);
      // B1/U2 (THE GRIP NEVER PLATES READING TEXT): the mark widens to a
      // full body envelope + air (colX − 158, was −110 — the 150px body
      // envelope grazed the card edge), and the grip moves to the header
      // band's lower rule (topY + 64 — furniture the hand may touch),
      // clear of the centered name lines (topY+136..+174) the shipped
      // topY+150 grip plated ("Domestic Asset Protection Trust", verified
      // 14:36). Benchmark: the host-vs-content guard envelope.
      // U-01 sweep + F13 (visual review — THE REACH THAT LANDS): for the
      // second and third columns the mark moves INTO the inter-column
      // gutter at a 1.5 rig (feet band 148px inside the 150px gutter) and
      // the fingertip touches the ACTIVE column's left edge at the WHAT
      // band — below the shoulder line, so the point LANDS on the tool
      // being narrated instead of parking mid-air beside card one (the
      // 13:20/14:50 defect). Col 0 keeps the left-of-board header grip.
      // F-S2 (market review): the presenter NEVER stands in the inter-column
      // gutter again — the 150px gutter vs his 148px body envelope meant
      // zero clearance and the shipped frames show his torso plating both
      // adjacent cards (verified 875s). One staging: outside-left of the
      // board, fingertip ON the active column's header band for every col.
      // F8 FIX (visual review — POINTING AT THE WRONG CARD, 805s): from the
      // outside-left mark the ACTIVE column's edge sits ~465 local units
      // away — past any honest reach — so the solved arm parked mid-air
      // over the DIMMED first card while GRAT was the lit, narrated one.
      // The presenter now stands ADJACENT to the active column: col 0 keeps
      // the outside-left mark; col ≥ 1 stages in the inter-column gutter at
      // a 1.45 rig (body envelope ~126px inside the 150px gutter — the F-S2
      // clearance that failed at 1.7 now holds) and the fingertip touches
      // the ACTIVE card's left edge at the WHAT band. The arm bends, the
      // tip lands on the lit card — the referent is unambiguous.
      // Benchmark: contact beats trust (R5/C3 honest-reach law) — the
      // presenter touches what it presents; never mid-air parking.
      // 800/870s-fix (reviewer round 1): at -74 the torso envelope ran
      // ~6px into the card's left edge and the shoulder crossed the header
      // zone ("WHAT IT DOE…"). -118 parks the body fully in the gap.
      const mark = col >= 1
        // 870s-fix (reviewer round 2): -118 left the torso ~15px inside the
        // PREVIOUS card's right edge (the gap is ~150 — the offset must be
        // ≥ halfBody+clearance from BOTH neighbors). colX-74 centers the
        // body in the gap: ~16px clear of the previous card, 68px reach to
        // the active card's header touch.
        ? colX - 130
        : x0 - 280;
      const walkFrom = g.sceneT < 1400 ? Math.max(120, x0 - 380) : undefined; // F-S5: one walk per RUN
      // R7 (Frame Audit U6 — NOVELTY BEATS): verb-swap at 30% of the group
      // swaps the presenter's gesture (present → pointR → shrug) — a visible
      // change on long single-column holds (benchmark: the retention cadence
      // law — something visibly changes every few seconds).
      const nbs = noveltyBeats(g.d, String(g.beat.scene.sceneKey));
      const verbSwaps = nbs.filter((nb) => nb.kind === 'verb-swap' && g.t >= nb.at).length;
      // U-KIT10 (review FL-02/U10): the swap key was 'thumbUp' — not a
      // POSES key ('thumbsUp' is) — so poseAt's ?? POSES.idle fallback turned
      // every verb-swapped toolkit group into the hanging-arms hunch.
      // U-KIT10 iterate 2 (panel): the swap hand must present at CHEST
      // height — palmOpen keys the arm 44° down-forward (hand at belt);
      // pointR extends the index at shoulder/chest height (the report's
      // U10 'verb point' prescription), so the swap chain is
      // present -> pointR -> shrug.
      const gestures = ['present', 'pointR', 'shrug'];
      steward(g, mark, {
        scale: col >= 1 ? 1.45 : 1.7,
        groundY: H * 0.72, // U-01: feet band clears the caption pill band
        look: 0.72,
        walkFrom: col >= 1 ? undefined : walkFrom, // gutter stages enter with the beat cut — no walk through the board
        walkMs: trioWalkMs,
        gesture: gestures[Math.min(verbSwaps, 2)],
        // F-S2/F8: pointAt the ACTIVE column — the target band is the card's
        // HEADER zone only (topY+20..+86), so the touch lands beside the
        // title, never on the chip stack or body text (the iterate-1 render
        // parked the fingertip on "asset in"). Benchmark: the grip never
        // plates reading text (the block's own B1/U2 law).
        // 866s-fix (reviewer round 3): the forearm crossed the card edge
        // at the wrapped states chip's line — the band rides the HEADER
        // only, higher, so the crossing stays above the chip stack.
        // F-01 (round 2, t=870s — THE HAND ON THE CHIP GLYPHS): the shipped
        // header rect was silently rewritten to the chest band by the
        // steward wrapper's U-KIT2 clamp (fixed above), and the enforce
        // solve then landed the fingertip ON the "you stay in" chip. The
        // geometry audit: at groundY 0.705H and rig 1.45 the figure's head
        // top sits ~70px BELOW the header band's bottom — a floor-standing
        // touch CANNOT reach the title band, and every honest landing is
        // the card's left-edge corridor. The touch is now a NARROW EDGE
        // SLIVER (x colX-8..colX+8) spanning the header zone downward: the
        // glyph-free corridor LEFT of every plate element (pills start at
        // colX+24, the centered name at colX+32, labels at colX+28), so the
        // fingertip lands ON the card's edge beside the header/upper band
        // and no glyph is ever occludable by construction. The solve aims
        // from the shoulder (non-enforce touch) and parks the tip at the
        // highest point the reach allows (~shoulder height, in the name/
        // label clear band); the wrist pull-back keeps the palm mass in the
        // gutter. Benchmark: the grip never plates reading text.
        // wraps the chest clamp to y=464 — the LABEL/CHIP gap; h=40 pins the
        // rect's bottom at 504, above the first chip pill (510), so the
        // solved fingertip lands in the glyph-free band between the "WHAT
        // IT DOES" label and the chip stack, ON the card's left edge.
        pointAt: { x: colX - 8, y: topY + 2, w: 16, h: 40, touch: true, hand: 'point' as const },
      });
    } else {
      // ROUND-2 FIX (independent panel — THE HAND OVER THE CHIP TEXT): the
      // summary mark sits at x0-130, inside the sentence-strike arm's reach
      // (mark +196px reach + glyph ≈ x 565) — both the solve and the pose's
      // own strike parked the drawn hand ON the SLAT chips ("spousal gift"/
      // "access kept", mitten blob (555,594)-(606,641) on 1046s). The mark
      // pulls back to x0-240: shoulder ≈ x 259 caps the worst-case hand
      // (reach 196 + step 29 + glyph 25 ≈ x 509) LEFT of the chip column
      // (text starts x 514) for every pose the karaoke strike can produce.
      // The aim/eyeline stay on the first column's header band; the col
      // beats' walk-with-toolkit staging is untouched.
      steward(g, x0 - 240, {
        scale: 1.7,
        groundY: H * 0.74,
        look: 0.72,
        // REVIEW FIX CA-1 (summary aim): the shipped target covered the
        // WHOLE board (w: cw*3+gap*2) — the solved arm crossed the SLAT
        // card's chip stack in the summary frame (916s). The aim is the
        // header band of the first column, the same zone the per-column
        // beats use: the fingertip lands beside the title, never on text.
        // ROUND-2 FIX (independent panel — THE HAND OVER THE CHIP TEXT,
        // 1046s): the summary aim kept a SOLVE-FIRING contact, and the
        // engine's fold clamps (U-KIT2 chest cap → y 371 + the F7 rAL floor)
        // displaced the drawn hand ~150px BELOW the requested header-band
        // rect — onto the SLAT card's chip stack ("spousal gift"/"access
        // kept"; measured mitten blob (555,594)-(606,641) on 1046s). The col
        // beats already stage this contact with enforce semantics (declared
        // target, pose-owned arm — the clean 833s render), so the summary
        // joins them: aim/eyeline stay on the first column's header band,
        // the arm keeps its presenting pose and can never plate chip text.
        pointAt: { x: x0, y: topY, w: 120, h: 60, hand: 'point', touch: true, enforce: true },
      });
    }
  };
  // walking → draws BEFORE the board (the cards occlude the crossing)
  if (col >= 0 && g.beatT < trioWalkMs) drawTrioSteward();

  TRIO.forEach((tr, i) => {
    const x = x0 + i * (cw + gap);
    const built = col < 0 ? isSummary || i <= 2 : i <= col;
    if (!built) return;
    const active = i === col || isSummary;
    // U9/B5 (NO EMPTY STAGE MID-SENTENCE): already-built columns snap in
    // (200ms) so a col-2 open never shows an empty room under the VO; the
    // NEW column keeps a staggered entrance (120 + i*220, was 260+i*260 —
    // the DAPT intro at 14:24 shipped ~1s of bare stage while the board
    // built and the steward walked).
    const prior = i < col;
    // U1-A (visual audit — THE PRICE-BEAT CLOCK BUG): the old delay added
    // the run-clock offset (max(0, g.sceneT - g.t) ≈ 20s on every price
    // beat) to the BEAT-LOCAL clock passed to slideUp — the active column's
    // entrance argument went ~-20,000ms and alpha stayed 0 for the whole
    // beat (SLAT price: no card; GRAT price: card only in the last 2s;
    // DAPT price: DAPT never drew). Entrance progress is measured on the
    // RUN clock (sceneT — never resets inside a run), so the card persists
    // across beats and the price pill still re-arrives on the price beat.
    const delay = prior ? 0 : 120 + i * 220;
    const sup = slideUp(g.sceneT - delay + (col < 0 ? 600 : 0), prior ? 200 : 640, 36);
    if (sup.a <= 0) return;
    ctx.save();
    // C1 fix (visual-quality fix pass): on focused beats (col 0/1/2) the
    // already-built columns DIM to 45% so each structure visually owns its
    // beat — the shipped board kept every column at full value, and the
    // eight toolkit beats read as one repeated staging (review §Role 3).
    // The active column and the summary stay at full value.
    ctx.globalAlpha = sup.a * (active ? 1 : 0.45);
    ctx.translate(0, sup.dy);
    // the slab — the active column lifts and brightens
    const lift = active && !isSummary ? -14 : 0;
    card(ctx, x, topY + lift, cw, chh, {
      r: 24,
      glow: active ? rgba(PALETTE.gold, 0.14) : undefined,
    });
    // the header band
    ctx.fillStyle = active ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.34) : 'rgba(46,58,84,0.5)'; // S13d (creative audit): the active column's header is unmistakable at feed scale
    roundRect(ctx, x, topY + lift, cw, 96, 24);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, active ? 0.75 : 0.25); // S13d
    ctx.lineWidth = 2;
    roundRect(ctx, x, topY + lift, cw, 96, 24);
    ctx.stroke();
    setFont(ctx, 52, 800, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkSoft;
    ctx.fillText(tr.code, x + cw / 2, topY + lift + 66);
    // the name — U3: the label floor inside the cards (34px, was 30)
    // UPGRADE KIT U2 (frame-audit P0): the WHAT/PRICE blocks sat at FIXED
    // offsets (+208/+232 pitch 66 / +452). When the name wrapped to two
    // lines (DAPT, cw ≈ 490px) the gold "WHAT IT DOES" label fused with the
    // name's descenders, and the third chip (bottom ≈ +460) collided with
    // the red "WHAT IT COSTS" label at +452. Every block below the header
    // now starts from the name's MEASURED line count — layout flows, never
    // overlaps, for any name length or card width.
    setFont(ctx, 34, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkFaint;
    const nls = wrapText(ctx, tr.name, cw - 44, 34, 600);
    nls.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, x + cw / 2, topY + lift + 136 + li * 38));
    const nameRows = Math.min(2, nls.length);
    const whatY = topY + lift + 174 + nameRows * 38;   // below the name block
    const chipPitch = 62;
    // FLAW-1 follow-up (THE HONEST CHIP FIT): the shrink loop floored at 26px
    // while setFont clamps to 34 — a fictional fit. The DAPT chips at
    // 3-column width (~322px cards) printed past their own pills once the P0
    // fix made the column visible. Chips now WRAP to two lines inside a
    // taller pill (measured at the real 34px floor) and chipBottom flows
    // from the actual stack height — the price block and mechanic band
    // below stay clear for any chip length.
    setFont(ctx, 34, 500, FONT_UI);
    const chipTextBound = Math.max(140, cw - 88); // S13b (creative audit): pills widen 16px before wrap — fewer two-line cramps in the 3-column board
    const chipLines = tr.chips.map((cpt) => wrapText(ctx, cpt, chipTextBound, 34, 500).slice(0, 2));
    const chipHs = chipLines.map((ls) => (ls.length > 1 ? 84 : 54));
    const chipBottom = whatY + 58 + chipHs.reduce((a, h) => a + h + 8, 0) - 8;
    // A17 v2 (reviewer regression — THE LABEL ACROSS THE CHIP): reserving the
    // card's tail for the price block pushed the 'WHAT IT COSTS' label UP
    // into the last chip ('bets on outgrowth', 820s). The card's tail is now
    // a reserved PRICE ZONE: chips render only above it — a chip the zone
    // cannot hold stands down (its facts were voiced on the mechanic beat;
    // the price beat's content event IS the verdict swap). The label and
    // pill can never cross a chip, by construction.
    const priceCardBottom = topY + lift + chh;
    const priceZoneTop = Math.max(topY + lift + 452, priceCardBottom - 170);
    // the zone only yields chips on beats where the price block draws
    const priceBeat = (isPrice || isSummary) && active && t - delay - 600 > 0;
    let visibleChipBottom = whatY + 58;
    // WHAT block — B4: three WORD-CHIPS, not a paragraph. The card's body
    // was 24-27px paragraph text (below the engine's own floors — 4px mush
    // at the feed twin, the film's weakest visual). Chips carry the same
    // facts at 34px (U3 floor) in readable pills; the detail lives in the
    // voice and the caption band.
    const whatA = clamp01((t - delay - 300) / 420);
    // F23: a built column is a FACT the film already established — its chips
    // persist at 0.55 alpha (was: two-thirds of the board sat as empty dark
    // card faces for minutes). The active column keeps full alpha.
    const chipAlpha = whatA * (active || isSummary ? 1 : 0.55);
    if (chipAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = chipAlpha;
      ctx.textAlign = 'left';
      setFont(ctx, 34, 700, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText('WHAT IT DOES', x + 28, whatY);
      let chipY = whatY + 58;
      tr.chips.forEach((cpt, ci) => {
        const ca = clamp01((t - delay - 380 - ci * 300) / 360);
        if (ca <= 0) return;
        const ls = chipLines[ci];
        const ph = chipHs[ci];
        // A17 v2: a chip the reserved price zone cannot hold stands down.
        if (priceBeat && chipY + ph > priceZoneTop - 12) return;
        ctx.save();
        ctx.globalAlpha = ca;
        setFont(ctx, 34, 500, FONT_UI);
        const pwid = Math.min(Math.max(...ls.map((l) => ctx.measureText(l).width)) + 44, cw - 28); // S13b
        const pxp = x + 24, pyp = chipY;
        ctx.fillStyle = 'rgba(34,44,63,0.88)';
        roundRect(ctx, pxp, pyp, pwid, ph, 12);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
        ctx.lineWidth = 1.8;
        roundRect(ctx, pxp, pyp, pwid, ph, 12);
        ctx.stroke();
        ctx.fillStyle = PALETTE.ink;
        if (ls.length > 1) {
          ctx.fillText(ls[0], pxp + 20, pyp + 34);
          ctx.fillText(ls[1], pxp + 20, pyp + 68);
        } else {
          ctx.fillText(ls[0], pxp + 20, pyp + 37);
        }
        ctx.restore();
        chipY += ph + 8;
        visibleChipBottom = chipY - 8;
      });
      ctx.restore();
    }
    // U-5: the mechanic flow — fills the card's formerly empty lower band
    // on column beats that do not carry the price pill (the price/summary
    // cards are full: the pill owns that zone). Draws only when the band
    // fits (≥ 96px); three rounded nodes + arrows + a caption line.
    // U-KIT18 (review FL-18): the flow retired on price beats and the
    // card's lower ~35% went back to dead plate. It now persists DIMMED
    // under the price pill (the ≥96px band gate still prevents any overlap
    // — the pill eats the band first).
    if (!isSummary) {
      const flow = TRIO_FLOWS[tr.code];
      const cardBottom = topY + lift + chh;
      // U-KIT18 iterate (panel): on price beats the band ends at the
      // reserved PRICE ZONE's top edge — the dimmed flow fills the gap
      // between the chips and the price block, never under the verdict pill.
      const bandBottom = isPrice ? priceZoneTop - 12 : cardBottom - 20;
      const avail = bandBottom - (chipBottom + 16);
      const band = avail;
      // S13a (creative audit): the flow band centers vertically in the space
      // between the chip stack and the card's foot — the shipped top-anchored
      // band left ~35% of the single-column card as dead plate.
      const bhPre = Math.min(avail >= 150 ? 120 : 84, avail - 26); // U10: taller band when the space allows
      const bandY = chipBottom + 16 + Math.max(0, (avail - bhPre - 26) / 2);
      if (flow && band >= 96) { // U10 iterate: the 96 gate stays — the taller band + THE PRICE node adapt to the available height
        const fa = clamp01((t - delay - 700) / 420);
        if (fa > 0) {
          ctx.save();
          ctx.globalAlpha = fa * (active ? 1 : 0.55) * (isPrice ? 0.45 : 1); // U-KIT18: dimmed under the price pill
          const order = splitMirror ? [2, 1, 0] : [0, 1, 2];
          // F27 (visual review — THE SUB-FLOOR FLOW): the mechanic nodes
          // were 19px text in 60px boxes — under the film's own 22px floor
          // (the render log flagged it). The nodes grow to 84px boxes with
          // 30px text — the film's tool mechanics read at the 320 twin.
          // Panel iterate: the box width derives FROM the pitch — three
          // nodes + two arrow gaps must fit the card inset (24px) with
          // >= 22px of arrow gap, or the chips eat each other (the 800s
          // collision the panel caught).
          const inset = 24;
          // F-TC2 (market review): in tight layouts (summary / 3-across)
          // the three boxed nodes collided — 34px labels overflowed 140px
          // boxes into their neighbours (verified 875s). Tight layouts draw
          // a compact TEXT pipeline instead: word → arrow → word, no boxes
          // to collide. Wide single-column layouts keep the boxed flow.
          const compactFlow = cw < 640;
          const priceFits = band >= 112; // U10 iterate: THE PRICE node rides the flow whenever four 140px nodes fit
          const bw = Math.max(140, Math.min(190, (cw - inset * 2) / (priceFits ? 4 : 3) - 24));
          const bh = Math.min(priceFits ? 112 : 84, band - 26); // U10: taller band
          const midLift = -10;
          const nodePitch = (cw - inset * 2 - bw) / (priceFits ? 3 : 2);
          const nxs = order.map((oi) => x + inset + oi * nodePitch); // U10: pitch adapts to the node count
          const priceNx = x + inset + 3 * nodePitch; // U10: THE PRICE rides the flow's foot
          const ny = bandY + bh / 2;
          // the arrows first (behind the nodes)
          ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          const arrowCount = priceFits ? 3 : 2;
          for (let ai = 0; ai < arrowCount; ai++) { // U10: the third arrow runs into THE PRICE when it fits
            const arrowTgt = ai === 2 ? priceNx : nxs[ai + 1];
            const ax0 = nxs[ai] + bw + 8, ax1 = arrowTgt - 8; // FL-24: air around the arrows
            const ay = ny + (ai === 0 ? midLift : 0) * 0.5;
            ctx.lineWidth = 4; // FL-24: committed arrow weight
            ctx.beginPath();
            ctx.moveTo(ax0, ay);
            ctx.lineTo(ax1 - 10, ay);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(ax1 - 10, ay - 7);
            ctx.lineTo(ax1, ay);
            ctx.lineTo(ax1 - 10, ay + 7);
            ctx.stroke();
          }
          if (compactFlow) {
            // F-TC2 iterate 2: tight layouts draw the flow as TWO stacked
            // short lines — node1 → node2 / ↳ node3 — every form measured
            // to fit a ~320px card at the 34px floor (the single-line short
            // forms still clipped DAPT's tail).
            const nodesC = flow.short ?? flow.nodes;
            setFont(ctx, 34, 700, FONT_UI);
            ctx.textAlign = 'left';
            const arrow = '\u2192';
            const arW = ctx.measureText(arrow).width + 14;
            const w0 = ctx.measureText(nodesC[0]).width;
            const w1 = ctx.measureText(nodesC[1]).width;
            const line1 = w0 + arW + w1;
            let sx5 = x + (cw - line1) / 2;
            ctx.fillStyle = PALETTE.inkSoft;
            ctx.fillText(nodesC[0], sx5, bandY + bh / 2 - 4);
            sx5 += w0;
            ctx.fillStyle = rgba(PALETTE.gold, 0.8);
            ctx.fillText(arrow, sx5 + 7, bandY + bh / 2 - 4);
            sx5 += arW;
            ctx.fillStyle = PALETTE.inkSoft;
            ctx.fillText(nodesC[1], sx5, bandY + bh / 2 - 4);
            const w2 = ctx.measureText(nodesC[2]).width;
            ctx.fillStyle = rgba(PALETTE.gold, 0.8);
            ctx.fillText('\u21b3', x + (cw - (w2 + 30)) / 2, bandY + bh / 2 + 34);
            ctx.fillStyle = PALETTE.inkSoft;
            ctx.fillText(nodesC[2], x + (cw - (w2 + 30)) / 2 + 30, bandY + bh / 2 + 34);
            // F-TC2 iterate 3: the per-card caption retires in compact mode —
            // at the 34px floor each caption out-ran its ~320px card and the
            // three captions printed into each other. The boxed (wide)
            // layouts keep theirs; the caption detail lives in the VO.
            ctx.restore();
          } else {
          flow.nodes.forEach((label, ni) => {
            const bx = nxs[ni];
            const by = ny - bh / 2 + (ni === 1 ? midLift : 0);
            ctx.fillStyle = ni === 1 ? 'rgba(201,162,94,0.16)' : 'rgba(34,44,63,0.88)';
            void priceNx;
            roundRect(ctx, bx, by, bw, bh, 10);
            ctx.fill();
            ctx.strokeStyle = ni === 1 ? 'rgba(228,196,126,0.75)' : 'rgba(201,162,94,0.35)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.fillStyle = PALETTE.ink;
            // F27 + panel iterate: 30px floor with shrink-to-fit — a long
            // segment never crowds its box (the text width gates the size,
            // floor 26 — still far above the retired 19px).
            setFont(ctx, 30, 600, FONT_UI);
            const words = label.split(' ');
            const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
            const l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
            let nodeFs = 30;
            while (nodeFs > 26 && Math.max(ctx.measureText(l1).width, l2 ? ctx.measureText(l2).width : 0) > bw - 14) {
              nodeFs -= 1;
              setFont(ctx, nodeFs, 600, FONT_UI);
            }
            ctx.fillText(l1, bx + bw / 2, by + bh / 2 - 8);
            if (l2) ctx.fillText(l2, bx + bw / 2, by + bh / 2 + 24);
          });
          // U10/S13: the fourth node — THE PRICE — closes the flow so the
          // single-column card fills to its foot (report U10).
          {
            const pbx = priceNx;
            const pby = ny - bh / 2;
            ctx.fillStyle = 'rgba(196,89,79,0.16)';
            roundRect(ctx, pbx, pby, bw, bh, 10);
            ctx.fill();
            ctx.strokeStyle = 'rgba(227,118,107,0.7)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            setFont(ctx, 30, 700, FONT_UI);
            ctx.fillStyle = PALETTE.downVivid;
            ctx.textAlign = 'center';
            ctx.fillText('THE', pbx + bw / 2, pby + bh / 2 - 8);
            ctx.fillText('PRICE', pbx + bw / 2, pby + bh / 2 + 24);
            ctx.textAlign = 'left';
          }
          setFont(ctx, 34, 600, FONT_UI); // F-TC1 (market review): flow caption rides the legibility floor (was 24)
          ctx.fillStyle = PALETTE.goldInk;
          ctx.textAlign = 'center';
          ctx.fillText(flow.caption, x + cw / 2, bandY + bh + 26);
          ctx.restore();
          } // F-TC2 else (boxed flow)
        }
      }
    }
    // PRICE block (price mode or summary) — U3: ONE verdict pill carrying
    // the structure's real price in the film's own words; the wrapped
    // sentence list retires to the voice and the caption band.
    if (isPrice || isSummary) {
      const prA = clamp01((t - delay - 600) / 420);
      if (prA > 0 && active) {
        ctx.save();
        ctx.globalAlpha = prA;
        ctx.textAlign = 'left';
        // A17 v2: the label sits below the VISIBLE chips (the reserved price
        // zone), the pill below the label — both inside the card, by
        // construction (see the priceZoneTop reservation above).
        const cardBottom = topY + lift + chh;
        const costY = Math.max(priceZoneTop, visibleChipBottom + 30);
        // ART-4 (visual review — SEMANTIC COLOR): a trade-off is not a
        // danger. The cost label + verdict pill shift from the crimson
        // register (which stays reserved for risk statements — NO EVIDENCE,
        // the 53% reality gap) to the amber trade-off register, so one
        // color carries one meaning. Benchmark: report ART-4.
        setFont(ctx, 34, 700, FONT_UI);
        ctx.fillStyle = PALETTE.goldInk;
        ctx.fillText('WHAT IT COSTS', x + 28, costY);
        const vt = (tr as typeof tr & { verdict?: string }).verdict ?? tr.prices[0];
        // FLAW-1 follow-up (honest fit, mirrors the chip fix): the shrink
        // loop floored at 26px while setFont clamps to 34 — the DAPT verdict
        // ("court-dependent") printed past its pill on the narrow 3-col card.
        // The verdict wraps to two lines inside a taller pill at the real floor.
        setFont(ctx, 34, 700, FONT_UI);
        const vBound = Math.max(120, cw - 144);
        let vls = wrapText(ctx, vt, vBound, 34, 700).slice(0, 2);
        // hyphenated verdicts ("court-dependent") don't space-wrap — break at the hyphen
        if (vls.length === 1 && ctx.measureText(vls[0]).width > vBound && vls[0].includes('-')) {
          const hi = vls[0].indexOf('-');
          vls = [vls[0].slice(0, hi + 1), vls[0].slice(hi + 1)];
        }
        const vph = vls.length > 1 ? 88 : 56;
        const vtw = Math.max(...vls.map((l) => { setFont(ctx, 34, 700, FONT_UI); return ctx.measureText(l).width; }));
        const vpw = Math.min(vtw + 104, cw - 40), vpx = x + 24;
        const vpy = Math.min(costY + 34, cardBottom - 14 - vph); // A17: the pill never leaves the card
        ctx.fillStyle = 'rgba(66,52,28,0.85)';
        roundRect(ctx, vpx, vpy, vpw, vph, 12);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
        ctx.lineWidth = 2.2;
        roundRect(ctx, vpx, vpy, vpw, vph, 12);
        ctx.stroke();
        // the price tick — the amber mark (trade-off register, ART-4)
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(vpx + 20, vpy + 20);
        ctx.lineTo(vpx + 30, vpy + 34);
        ctx.lineTo(vpx + 48, vpy + 14);
        ctx.stroke();
        ctx.fillStyle = PALETTE.ink;
        // FLAW-1 follow-up: wrapped verdict lines (1 or 2), vertically centered
        setFont(ctx, 34, 700, FONT_UI);
        if (vls.length > 1) {
          ctx.fillText(vls[0], vpx + 58, vpy + 38);
          ctx.fillText(vls[1], vpx + 58, vpy + 72);
        } else {
          ctx.fillText(vls[0], vpx + 58, vpy + 38);
        }
        ctx.restore();
      }
    }
    ctx.restore();
    // the active column's landing event
    if (active && t - delay < 700 && t - delay > 0) {
      impactRing(ctx, x + cw / 2, topY + 48, t, delay, 150, 1, PALETTE.gold);
    }
  });

  // B1/B2 — the Steward walks WITH the toolkit: fist ON the active
  // column's edge; in summary mode he stands left of the board pointing
  // at all three structures.
  // B7 (THE WALK NEVER GLIDES THROUGH A CARD): the gap-to-gap approach
  // crosses the previous column's span, and the shipped draw order (board
  // first, figure after) made that crossing read as the body gliding over
  // the plate. While the walk is in progress the steward draws BEFORE the
  // board — the cards occlude him and the crossing reads as walking
  // behind the exhibits; once settled he draws after the board so the
  // contact grip lands on top.
  // settled (or summary) → draws after the board, contact grip on top
  if (col < 0 || g.beatT >= trioWalkMs) drawTrioSteward();

  // the §7520 chip (the GRAT hurdle)
  if (chipProp && col === 1) {
    const a = clamp01((t - 900) / 420);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      // D14 (Frame Audit — NO CHIP CROSSES THE FRAME EDGE): the §7520 chip
      // right-aligns to a hard 30px frame margin and its label shrinks to
      // the bound (the old fixed-x draw ran 'November 2…' off the frame).
      // A5 (audit — THE CHIP ON THE HEADER): at topY − 52 the pill's bottom
      // edge sat on the card's top edge and its ring printed across the
      // 'GRAT' serif (799s/820s). The chip rises to its own row above the
      // board (topY − 96) and the ring fires beside the card's right edge,
      // never across its header.
      const afrText = `${chipProp.big} — ${chipProp.label}`;
      let afrSize = 30;
      setFont(ctx, afrSize, 600, FONT_UI);
      while (ctx.measureText(afrText).width > W * 0.30 && afrSize > 34) { // S13/R9 (creative audit): verdict chip holds the 34px floor
        afrSize -= 2;
        setFont(ctx, afrSize, 600, FONT_UI);
      }
      const afrW = ctx.measureText(afrText).width + 48;
      // A5 + camera-proof law: the pill's right edge anchors to the data
      // zone edge (0.945W) — the raw frame edge is NOT camera-proof (the
      // ±12% worst-case push runs right-edge content past 1920).
      const afrX = Math.min(W - afrW - 40, ZONES.dataZone.x1 * W - afrW);
      assertLayout({ x: afrX, y: topY - 96, w: afrW, h: 60 }, 'trio hurdle chip', W);
      chip(ctx, afrText, afrX, topY - 96, { size: afrSize, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.5) });
      ctx.restore();
    }
  }
  // R7 (Frame Audit U6 — novelty accent): at the scheduled accent-swap /
  // take moments the ACTIVE card pulses (ring + border lift) — a visible
  // change on the long holds the 12s cap only partially covers.
  // A5: the ring rides BESIDE the card (in the column gap), not across the
  // header serif.
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== 'accent-swap' && nb.kind !== 'take' && nb.kind !== 'prop') continue;
    const dt = g.t - nb.at;
    if (dt > 0 && dt < 420) {
      const ax = col >= 0 ? x0 + col * (cw + gap) + cw + 28 : x0 + boardW + 28;
      impactRing(ctx, ax, topY + 90, g.t, g.t - dt, 110, 1, PALETTE.gold);
    }
  }
  // the summary kicker
  if (isSummary) {
    const a = clamp01((t - 700) / 450);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      setFont(ctx, 40, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.inkDeep;
      ctx.textAlign = 'center';
      // D14 + U-5 round-2 (panel): the verdict line moves to the FREE header
      // zone above the cards (0.165H, centered on the content column) — the
      // 0.845/0.828 baselines both sat inside the caption pill band on this
      // beat (the panel caught the line printing behind the pill at 15:20).
      // The header zone is collision-free at every caption width.
      ctx.fillText('Every structure buys protection with a trade-off.', W * 0.62, H * 0.165);
      ctx.restore();
      declareOnScreenHeadline('every structure buys protection with a trade-off');
    }
  }
  // U7 / FLAW-11 (visual audit — THE 21s HOLD GETS ITS SECOND ARRIVAL): the
  // col-0 SLAT intro runs ~21s on one layout. seamArrival grants it one
  // extra content event at ~55% of the beat — ring + sparkles on the active
  // card's header (keyed to beatT: the group clock resets at resplits, the
  // beat clock does not, so the event fires exactly once mid-beat).
  if (col === 0 && !isPrice && !isSummary) {
    const beatDur = g.beatDurMs;
    const arrivalAt = seamArrival(String(g.beat.scene.sceneKey), beatDur, Number.POSITIVE_INFINITY);
    const dt = g.beatT - arrivalAt;
    if (dt > 0 && dt < 420) {
      impactRing(ctx, x0 + cw / 2, topY + 60, g.t, g.t - dt, 190, 1, PALETTE.gold);
      sparkles(ctx, x0 + cw - 60, topY + chh - 70, g.t, g.t - dt, { count: 8, radius: 140 });
    }
  }
}

// chart re-exports for the sibling scene files
export { sceneTitle, wrapText, statCard as statCardChart, barRow as barRowChart, pieChart as pieChartChart };
void Stickman; void walkIn; void POSES; void blendPose; void easeInOutSine; void springTo; void depthShift; void microShake; void CAPTION_ZONE_TOP; void popIn; void camState;

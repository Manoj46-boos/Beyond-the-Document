/** Shared scene drawing context. */
import { BeatSpec } from './script-data';
import { window4 } from './easing';
import { AMP } from './perception';

export interface SceneCtx {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** ms since the start of this beat */
  beatT: number;
  /** ms since the start of the scene group (beats sharing sceneKey) */
  t: number;
  /** U15 (Frame Audit): ABSOLUTE film time (ms) — the event-log's clock
   *  (the scene drawers' own clocks are beat/group-local). */
  absT: number;
  /** PHASE-4 (report §11 Phase 4): ms since the start of the sceneKey run
   *  (every beat sharing this sceneKey, from its first beat). The 12s cap
   *  re-splits long runs into new groups whose gt resets by design (camera,
   *  exit, bokeh machinery) — entrance alphas keyed to the group clock
   *  replayed the host's fade mid-scene at every such seam. The scene clock
   *  never resets inside the run: a character arrives ONCE per scene. */
  sceneT: number;
  /** scene group duration ms */
  d: number;
  /** scene group progress 0..1 */
  p: number;
  /** current beat progress 0..1 */
  beatP: number;
  /** U7: the current beat's duration in ms — the stable clock basis for
   *  seamArrival content events (the group clock resets at resplits). */
  beatDurMs: number;
  /** current beat's scene props */
  s: Record<string, any>;
  beat: BeatSpec;
  speaking: boolean;
  /** word onset times local to the beat (ms) */
  wordTimes: number[];
  /** 100-JUDGE AUDIT (Part 8.2): the word TEXTS aligned 1:1 with wordTimes
   *  (same filter, same order) — the viseme estimator consumes the pair to
   *  shape the mouth per the active word. Beat-local, like wordTimes. */
  wordTexts: string[];
  /** P1-6 (report §12.6): word onset times local to the SCENE GROUP (ms) —
   *  the same onsets as wordTimes, in the g.t clock that poseAt consumes. */
  gWordTimes: number[];
  /** P1-6: the film-wide sentence currently being spoken (or last started):
   *  its manifest line id, the previous sentence's id, and ms since it began.
   *  poseAt keys the talk cycle to SENTENCES, not the wall clock. */
  sentenceId?: string;
  prevSentenceId?: string;
  sentenceT?: number;
  /** P2 U14: the active sentence's total duration — the long-hold
   *  interrupt's key (sentences >= 3.2s in chapters 1-3 fire the take). */
  sentenceDurMs?: number;
  /** U2 (visual review): film-wide sentence index + timeline beat index —
   *  the gesture-bank rotation seed, so consecutive sentences never share
   *  the same silhouette. Stable across re-renders (derived, not random). */
  sentenceIdx?: number;
  beatIndex?: number;
  channelName: string;
  nextVideoTitle: string;
  /** v8: this chapter's ambient wash tone (the chapter color journey).
   *  Scenes pass this to paintBg() so a 20-minute film travels through
   *  color instead of one flat white. Optional for backward compat. */
  chapterTone?: 'up' | 'down' | 'gold' | 'neutral';
  /** 100-JUDGE PANEL / Phase 4 item 4.3 — the beat's chapter index (0-based).
   *  The value-plane rotation keys to it (theme.valuePlaneFor), so a scene's
   *  material alternates with the chapter rhythm without per-beat script
   *  changes. */
  chapterIdx: number;
}

export type SceneDrawer = (g: SceneCtx) => void;

// ── PHASE-0 (panel report §7-D2): the caption-vs-headline dedup registry ────
// The scene drawer DECLARES the big on-screen headline text the moment it
// draws it (hostSceneV2); drawCaptions consults this registry and stands
// down for any karaoke window whose words already sit on screen in the
// serif. The director resets the registry per frame, so a headline only
// ever suppresses captions on ITS OWN frame — scrub-safe, deterministic.
// F-CD1 (market review): the E3 note below is the STALE half of this
// history — R5's follow-up (the live comment on the constant) re-lowered
// the threshold to 0.7 on purpose: case-variant headline matches must
// dedup. Code and comment now agree: INTENDED = 0.7.
// E3 (Frame Audit): 0.6 → 0.85 — partial matches no longer stand the
// captions down mid-sentence; muted-feed viewers keep the spoken words
// unless the headline genuinely IS the caption. Benchmark: the report's
// P0-6 continuation law.
// A9 (audit — THE THESIS PRINTED TWICE): at 0.7, the verdict frame at 39s
// shipped the caption 'That is a perception problem —' UNDER the serif
// headline 'Not a documentation problem. A perception problem.' — the
// karaoke pill restated the thesis in the same frame. Two changes: the
// word-overlap threshold lowers to 0.6, and a NOUN-PHRASE rule dedups
// when the window ends on a consecutive bigram the headline contains
// ('perception problem') — the classic double-print the market reads as
// a template tell.
const DEDUP_THRESHOLD = 0.6;

let headlineWords: string[] = [];

const normWord = (w: string): string => w.toLowerCase().replace(/[^a-z0-9%]/g, '');

export function resetHeadlineDedup(): void {
  headlineWords = [];
}

export function declareOnScreenHeadline(text: string): void {
  const words = text.split(/\s+/).map(normWord).filter(Boolean);
  if (words.length) headlineWords = words;
}

export function captionDuplicatesHeadline(windowWords: string[]): number {
  // U8 (frame audit — QUIETER, NOT VANISHED): the binary stand-down cost
  // muted-feed comprehension on thesis beats. Returns the duplication
  // strength: 1 = full overlap (>= 0.9) — the pill stands down; 0.75 =
  // partial duplication (the old 0.6 gate / the A9 tail rule) — GHOST mode
  // (0.62 alpha, 0.8 scale) keeps the narration thread on screen.
  // Benchmark: report U8.
  if (!headlineWords.length || !windowWords.length) return 0;
  const ws = windowWords.map(normWord).filter(Boolean);
  if (!ws.length) return 0;
  const head = new Set(headlineWords);
  let hits = 0;
  for (const w of ws) if (head.has(w)) hits++;
  const ov = hits / ws.length;
  if (ov >= 0.9) return 1;
  if (ov >= DEDUP_THRESHOLD) return 0.75;
  // A9 noun-phrase rule: the window's trailing bigram appears CONSECUTIVELY
  // in the headline ('…a perception problem' ⊃ 'perception problem').
  if (ws.length >= 2) {
    const tail = `${ws[ws.length - 2]} ${ws[ws.length - 1]}`;
    const headStr = headlineWords.join(' ');
    if (headStr.includes(tail) && !/^(that|this|it|is|a|an|the|of|and|to|in|on|for|with)$/.test(ws[ws.length - 2])) return 0.75;
  }
  return 0;
}

// ── PANEL-12 / P2-6 (report §14.6): REACTION SHOTS ───────────────────────────
// The missing emotional grammar: three held-expression beats per film — on
// the twist (c8-fund), the paradox resolve (c7-paradox) and the final
// takeaway (c9-three). The camera pushes toward the host's head zone while
// faceScale renders at 1.4 and the talk envelope pauses. Keyed by sceneKey
// (NOT type — the takeaways chapters have four groups and only the payoff
// one gets the beat).
//
// `amp` is the camera push (calibrated per scene so the collision guard's
// exact-camera pass stays clean — see the tuning notes in director.ts).
// `px/py` is the push pivot: the host's chest zone, chosen so the head
// RISES into frame while the feet stay clear of the caption band.
export interface ReactionSpec {
  atFrac: number;
  durMs: number;
  amp: number;
  px: number;
  py: number;
}
export const REACTIONS: Record<string, ReactionSpec> = {
  // The AURUM reaction beats — three held-camera pushes per film, keyed by
  // sceneKey. The pivots sit on each frame's hero mass (the colliding
  // numerals, the statement block, the closing line), so the close-up
  // frames the IDEA, not just a face.
  'co-open': { atFrac: 0.55, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.paradox, px: 960, py: 540 },
  'pe-close': { atFrac: 0.35, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.fund, px: 960, py: 470 },
  'cl-kept': { atFrac: 0.35, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.three, px: 960, py: 500 },
  // U10 (§P1 — MAKE THE MOUTH EARN ITS LIP-SYNC): the film's five payoff
  // beats get the reaction close-up (faceScale 1.35 + the DOF veil the
  // director already hangs on rP) — the collide had the grammar; the
  // 1014 stamp, the scale, the price line and the scorecard join it.
  // Lip-sync that cannot be seen is spent effort; these beats frame the
  // face so it reads.
  'te-1014': { atFrac: 0.42, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.fund, px: 960, py: 490 },
  'te-scale': { atFrac: 0.48, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.paradox, px: 960, py: 500 },
  'te-tools': { atFrac: 0.52, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.fund, px: 960, py: 480 },
  'sc-five': { atFrac: 0.40, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.three, px: 960, py: 470 },
};

/**
 * The reaction envelope 0..1 for this frame — a pure function of
 * (sceneKey, group time, group duration), so the camera push in
 * director.cameraV2 and the face/talk changes in the scene drawer key off
 * the SAME clock and can never drift apart. 320ms ease in / hold / 320ms
 * ease out; the window clamps to stay inside the group.
 */
export function reactionAt(sceneKey: string, gt: number, d: number, ampScale = 1): number {
  const spec = REACTIONS[sceneKey];
  if (!spec) return 0;
  const dur = Math.min(spec.durMs, Math.max(900, d * 0.3));
  let start = Math.max(1400, d * spec.atFrac);
  start = Math.min(start, Math.max(800, d - dur - 250));
  // F-S7 (market review): ampScale — re-split groups (every 12s inside a
  // long run) run the SAME reaction envelope at 35% with no DOF/veil
  // repeats in the director. The old per-group envelope re-fired the full
  // close-up every split: a pattern interrupt turned tic.
  return window4(gt, start, start + 320, start + dur - 320, start + dur) * ampScale;
}

/**
 * 100-JUDGE PANEL / Phase 1 item 3 — TAKE GRAMMAR (report §6 Phase 1):
 * the reaction window's absolute start time on the SAME clock
 * reactionAt() consumes — so the take() helper (the 2-frame hold +
 * 20% overshoot + blink + double-bounce) can fire at the window's own
 * start and the two envelopes can never drift apart. Returns -1 when
 * the scene has no reaction window (the caller skips the take).
 */
export function reactionStart(sceneKey: string, gt: number, d: number): number {
  const spec = REACTIONS[sceneKey];
  if (!spec) return -1;
  const dur = Math.min(spec.durMs, Math.max(900, d * 0.3));
  let start = Math.max(1400, d * spec.atFrac);
  start = Math.min(start, Math.max(800, d - dur - 250));
  // the take fires only while the window is actually live at this gt
  return gt >= start && gt <= start + dur ? start : -1;
}

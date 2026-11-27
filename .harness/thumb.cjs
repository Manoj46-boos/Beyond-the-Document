"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/lib/engine/thumbnail.ts
var thumbnail_exports = {};
__export(thumbnail_exports, {
  THUMB_VARIANTS: () => THUMB_VARIANTS,
  drawThumbnail: () => drawThumbnail,
  fitCheck: () => fitCheck
});
module.exports = __toCommonJS(thumbnail_exports);

// src/lib/engine/easing.ts
var clamp = (v, min, max) => v < min ? min : v > max ? max : v;
var clamp01 = (v) => clamp(v, 0, 1);
var easeOutCubic = (t) => {
  const f = 1 - t;
  return 1 - f * f * f;
};
var easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
function hash01(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  x -= Math.floor(x);
  return x;
}

// src/lib/engine/collision.ts
var collisionGuard = {
  enabled: false,
  frame: "",
  content: [],
  texts: [],
  pill: null,
  fixed: [],
  overlay: false,
  violations: [],
  camera: null,
  contactIds: /* @__PURE__ */ new Set()
};
function registerRect(id, x, y, w, h, cls = "content", opts = {}) {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  g.content.push({ id, x, y, w, h, cls, noEdge: opts.edge === false });
}

// src/lib/engine/composition.ts
var AREA_FLOORS = {
  /** figure bbox ≥ this % of frame area on host beats */
  hostFigurePct: 10,
  /** hero object bbox ≥ this % of frame area on data/statement beats */
  dataHeroPct: 18
};
var FAMILY_TEMPLATE = {
  host: {
    darkMass: "figure ink (the INK register \u2014 the presenter is the dark mass)",
    brightMass: "one gold hero accent (scarf / K / gold prop) \u2014 never gold confetti",
    figureFloorPct: AREA_FLOORS.hostFigurePct,
    heroFloorPct: 0
  },
  data: {
    darkMass: "chart ink + the hero numeral",
    brightMass: "the hero data surface (cream panel, gold highlight)",
    figureFloorPct: 0,
    heroFloorPct: AREA_FLOORS.dataHeroPct
  },
  statement: {
    darkMass: "the display headline (inkDeep serif)",
    brightMass: "the gold kicker line",
    figureFloorPct: 0,
    heroFloorPct: AREA_FLOORS.dataHeroPct
  }
};
var FRAME_CTX = {
  W: 1920,
  H: 1080,
  sceneKey: "?",
  sceneType: "?",
  family: "data",
  t: 0
};
function frameContext() {
  return FRAME_CTX;
}
var AREA_REG = [];
function figureAreaPct(wPx, hPx, frameW, frameH) {
  if (frameW <= 0 || frameH <= 0 || wPx <= 0 || hPx <= 0) return 0;
  return wPx * hPx / (frameW * frameH) * 100;
}
function registerFigureArea(sceneKey, label, x, y, wPx, hPx, frameW, frameH, group) {
  AREA_REG.push({
    sceneKey,
    label,
    kind: "figure",
    family: FRAME_CTX.family,
    x: Math.round(x),
    y: Math.round(y),
    wPx: Math.round(wPx),
    hPx: Math.round(hPx),
    pctArea: Math.round(figureAreaPct(wPx, hPx, frameW, frameH) * 10) / 10,
    group
  });
}

// src/lib/engine/theme.ts
var PALETTE = {
  // The field — deep ink-navy, deliberately NOT black: a two-stop gradient
  // with marble grain, warm pools and a lit floor keeps the world alive.
  bgTop: "#0E1420",
  bgBottom: "#1C2536",
  bgSoft: "#243044",
  // Drawing ink — warm ivory.
  ink: "#EFE8D8",
  inkSoft: "#C3C9D4",
  inkFaint: "#8B95A8",
  card: "#1A2334",
  cardBorder: "#3D495E",
  shadow: "#070B12",
  grid: "#39445A",
  track: "#2B3549",
  sage: "#5E7266",
  goldNumeral: "#B3944E",
  gold: "#C9A25E",
  goldDeep: "#96763B",
  // light champagne for small text on the dark field
  goldInk: "#DCBB78",
  goldWash: "#2C3145",
  goldDisplay: "#E4C47E",
  up: "#4E9C7F",
  upSoft: "#1F3A31",
  down: "#C4594F",
  downSoft: "#3B2527",
  upVivid: "#6FCBA4",
  downVivid: "#E3766B",
  inkDeep: "#F8F4E9",
  muted: "#46536B",
  chipBg: "#222C3F",
  white: "#F6F3EA"
};
function typeFloorWarn(site, size) {
  if (process.env.NODE_ENV !== "production" && typeof console !== "undefined") {
    console.warn(`[theme] TYPE_FLOOR clamp at ${site}: text wanted <${size}px>`);
  }
}
var FONT_DISPLAY = '"Playfair Display", "Fraunces", Georgia, "Times New Roman", serif';
var FONT_UI = '"Inter", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
function rgba(hex, a) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
function hexLerp(a, b, t) {
  const pa = a.replace("#", "");
  const pb = b.replace("#", "");
  const ch = (i) => Math.round(
    lerpH(parseInt(pa.slice(i, i + 2), 16), parseInt(pb.slice(i, i + 2), 16), t)
  );
  return `#${ch(0).toString(16).padStart(2, "0")}${ch(2).toString(16).padStart(2, "0")}${ch(4).toString(16).padStart(2, "0")}`;
}
var lerpH = (a, b, t) => a + (b - a) * t;
function roundRect(ctx, x, y, w, h, r) {
  if (w < 10 || h < 10) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.closePath();
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function setFont(ctx, size, weight = 400, family = FONT_UI) {
  const s = Math.max(size, 22);
  if (s !== size) typeFloorWarn("setFont", size);
  ctx.font = `${weight} ${s}px ${family}`;
}

// src/lib/engine/perception.ts
var AMP = {
  /** Line-boil jitter per joint endpoint, LOCAL px.
   *  AUDIT-ROUND-3: 4.5 -> 1.6 — at rig 2.6 the old value displaced every
   *  joint +/-11.7px of SCREEN wobble at 10Hz: a shiver, not drawn ink.
   *  1.6 local x 2.6 rig = 4.2px screen: alive at the 320px gate, calm at
   *  1080p. stickman-v2 boilOff() additionally caps this to 4px SCREEN at
   *  any rig scale.
   *  100-JUDGE DOSSIER (P3 — motion contrast): 1.6 -> 0.8 — quiet scenes
   *  become genuinely still (2.1px screen at rig 2.6, under the feed's
   *  static-perception floor, so ambient ink stops shimmering); hero
   *  moments carry the film's motion through the keyed poses instead.
   *  PHASE 3 (audit §8 — HOLD-LIFE RE-RAISE): 0.8 -> 1.6 — the audit's
   *  re-review found the 0.8 register DEAD at feed scale ("holds read as
   *  still; the breath-hold multipliers are sub-perceptual") and
   *  prescribed re-raising the hold-life TO the feed-perception floor.
   *  1.6 local x 2.6 rig = 4.2px screen — at the floor, alive-but-calm
   *  (boilOff's 4px screen cap still bounds it). */
  boilPx: 1.6,
  /** Contrapposto idle weight shift, px.
   *  AUDIT-ROUND-3: 15 -> 8 — the hip settle reads without the sway of a
   *  boat.
   *  PANEL ACCEPTANCE (audit FIX 5 — THE ALIVE-HOLD): 8 -> 14 — the
   *  audit's 280ms speech strip measured the holds at motion 2.42 (mean
   *  inter-frame diff), a breathing statue. 14px at rig 2.4 is ~12px of
   *  visible hip travel per cycle: the hold breathes again while staying
   *  far under the hero windows' ratio.
   *  PHASE 3 (audit §8 — HOLD-LIFE RE-RAISE): 14 -> 20 — the audit's
   *  frame strips measured the re-damped holds as "a breathing statue"
   *  at feed; 20px restores the visible settle (17px hip travel at rig
   *  2.4) while the hero windows still run 2-3x this register. */
  weightShift: 20,
  /** Shoulder counter-rotation, deg.
   *  AUDIT-ROUND-3: 7.0 -> 4.5 — a counter-line, not a shrug.
   *  PHASE 3 (hold-life re-raise): 4.5 -> 6.0 — the counter-line rides
   *  the weight shift's re-raised register (the pair moves together or
   *  the torso reads as sliding, not settling). */
  shoulderCounterDeg: 6,
  /** Walk pelvis bob, px (informational — the keyed walk derives its bob
   *  from the pose keys themselves; see stickman.ts WALK_KEYS).
   *  AUDIT-ROUND-3: 24 -> 14. */
  walkBobPx: 14,
  /** Contact-squash depth, px.
   *  AUDIT-ROUND-3: 22 -> 12 — the plant lands; the trampoline retires. */
  squashPx: 12,
  /** Swing-foot arc lift, px — the keyed walk carries its own lift values
   *  (WALK_KEYS lift column); kept for any analytic callers.
   *  AUDIT-ROUND-3: 15 -> 11. */
  swingLiftPx: 11,
  /** Toe-off pitch, deg (Pose convention: positive = toe down / toe-off).
   *  AUDIT-ROUND-3: 40 -> 22 — with the keyed roll table the shoe swings
   *  38 deg total (+22/-16): feet ROLL; 74 deg read as flippers. */
  toeUpDeg: 22,
  /** Heel-strike pitch, deg (negative = toe up / heel-strike).
   *  AUDIT-ROUND-3: -34 -> -16. */
  toeDownDeg: -16,
  /** Stride caricature, deg — KEPT (the one raise the external audit
   *  endorsed: "the stride caricature was right - keep it"). */
  swingDeg: 55,
  /** Contact absorb, px (legacy walk pulses; the keyed walk owns its own).
   *  AUDIT-ROUND-3: 18 -> 9. */
  absorbPx: 9,
  /** Passing stretch, px.
   *  AUDIT-ROUND-3: 10 -> 5. */
  passRaisePx: 5,
  /** Chin tuck into each plant, deg.
   *  AUDIT-ROUND-3: 10 -> 6. */
  chinTuckDeg: 6,
  /** The shoe wedge's lever length, px. AUDIT-ROUND-3: 36 -> 30 with the
   *  calmer roll range. */
  shoeLeverPx: 30,
  /** Micro-shake on reveals, px.
   *  AUDIT-ROUND-3: 18 -> 6 — a hit registers; an earthquake annoys. */
  microShakePx: 6,
  /** K brand-object wobble, deg.
   *  AUDIT-ROUND-3: 5 -> 3 — the object breathes; it does not sway. */
  kWobbleDeg: 3,
  kWobblePeriodMs: 2600,
  /** Scene push (single-subject scenes) — breathing zoom travel.
   *  AUDIT-ROUND-3: 0.34 -> 0.22 — the camera settles between gestures;
   *  constant breathing read as drift. */
  scenePush: 0.22,
  /** bigText dolly.
   *  AUDIT-ROUND-3: 0.34 -> 0.24 — slams keep scale; statements stop
   *  hyperventilating. */
  bigTextDolly: 0.24,
  /** Anticipation recoil before bigText — kept (the wind-up must be felt).
   *  100-JUDGE DOSSIER (P3 — motion contrast, the deferred half): 0.06 →
   *  0.12 — the recoil is the HERO gesture's wind-up and must travel 2×
   *  the ambient register: quiet scenes sit at boil 0.8 and tripod drift
   *  0.25; the statement slam's wind-up now pulls 12% against that floor.
   *  Guard: the recoil is a 700ms transient inside the dead-still window
   *  (gt 500-1200) — punch-class, and the statement dolly that releases
   *  from it is cap-clamped in cameraV2. */
  anticipation: 0.12,
  /** Reaction-shot camera push per beat — kept (the close-ups are the
   *  film's best frames; the external audit endorsed them). */
  /** Reaction-shot camera push per beat — the DOSSIER FOLLOW-UP calibration:
   *  the shipped 0.95/1.1/0.9 amplitudes are 2.0-2.1x ZOOMS at peak — the
   *  phone-gate measured the twist close-up emptying 24% of the frame (the
   *  whole composition pushed off-frame). The panel's own numbers were
   *  0.22-0.28 ("a beat, not a hold"); these land between that and the old
   *  register: a 1.3-1.4x push that reads as a close-up while the scene's
   *  content stays IN frame. The faceScale 1.4-1.8x + DOF + veil carry the
   *  close-up read — the camera supports them, it does not replace them. */
  reactionAmp: { paradox: 0.34, fund: 0.4, three: 0.32 },
  /** The head-yaw cap, deg. */
  headYawDeg: 14,
  /** Brow-raise travel, px. PHASE-5 (report §11 Phase 5): 14 -> 21 (+50%)
   *  — the brow's vertical travel is a silhouette emotion; at 14px it died
   *  at the 320px feed. 100-JUDGE VISUAL AUDIT (Fix 1 — CHARACTER
   *  OWNERSHIP): 21 -> 34 — the brow arc is the face's main expression
   *  channel and it still sat inside the glasses wire's band at host scale;
   *  34px puts the raise clearly above the frame at every rig.
   *  100-JUDGE VISUAL AUDIT (Phase 1 — FACE CRAFT): 34 -> 40 — the
   *  caricature band the engine's own audit prescribed: the raise now
   *  clears the glasses frame with a full arc of air above it. */
  /** Brow travel, LOCAL px of the brow base above its rest line.
   *  B4 RE-SPEC (Visual Quality Audit §3.1 — FLOATING BROWS): the old 40
   *  put a full-surprise brow ~106 SCREEN px above the glasses wire at the
   *  hero rig — brows detached from the face and floated in the forehead.
   *  14 keeps a committed arch (~37px at hero) that stays attached to the
   *  glasses line — the expression rides the face, not the forehead. */
  browTravelPx: 14,
  /** Reaction window, ms. */
  reactionWindowMs: 1600,
  /** The whip-truck on scene entry.
   *  AUDIT-ROUND-3: 90 -> 40 — an operator settles the frame; it should
   *  not sting on every entrance. */
  whipPx: 40,
  /** Hard-cut scale punch on scene changes.
   *  AUDIT-ROUND-3: 0.08 -> 0.03 — cuts land with weight at 3%; at 8%
   *  every cut popped. */
  cutPunch: 0.03
};
var INK = {
  /** Near arm taper: shoulder → elbow → wrist (B1: 23.6/17.7/13 → 10/8/6).
   *  U12 (market review §3.3): 10/8/6 → 12/9.5/7.5 — the subject's ink
   *  mass rises with the deepened rooms (legNear rises too) so the figure
   *  carries the frame at feed scale. */
  armNear: [12, 9.5, 7.5],
  /** Far arm taper (B1: 17.7/14.2/10.6 → 8/6.5/5). */
  armFar: [8, 6.5, 5],
  /** Near leg taper (B1: 29.5/22.4/16.5 → 13/10/7).
   *  U12: 13/10/7 → 16/12.5/9 — the near leg is the silhouette's spine. */
  legNear: [16, 12.5, 9],
  /** Far leg taper (B1: 23.6/17.7/13 → 10.6/8.5/6.5). */
  legFar: [10.6, 8.5, 6.5],
  /** Torso taper: hips → shoulders (B1: 19/30 → 21/32 — the torso, not the
   *  limbs, carries the figure's dark mass once the limbs are drawn ink). */
  torso: [21, 32],
  /** Head outline stroke (was 9). AUDIT-PHASE-2: 12 -> 14 — the face's
   *  outline carries the head's identity at 320px (was 2.4px at feed,
   *  now 2.8px). */
  headStroke: 14
};
var INK_WORKING = {
  armNear: [21, 16, 12],
  armFar: [14, 10.5, 8],
  legNear: [26, 20, 15],
  legFar: [17, 13, 10]
};

// src/lib/engine/stickman.ts
var D2R = Math.PI / 180;
var base = () => ({
  rootY: 0,
  lean: 0,
  headTilt: 0,
  lAU: -7,
  lAL: -4,
  rAU: 7,
  rAL: 4,
  // AUDIT-ROUND-3 iter-2 (Fix 1 — KNEES AT REST): the base stance was
  // dead straight (thigh and shin on one line) — "two straight tapered
  // columns meeting the feet... no knee articulation". A natural stance
  // carries a soft bend: shins angle back under the body (~9°), the
  // knuckles in the renderer carry the joint. Every pose built on base()
  // inherits the articulated read.
  lLU: -4,
  lLL: 5,
  rLU: 4,
  rLL: -5,
  browRaise: 0,
  browAngle: 0,
  smile: 0,
  lLift: 0,
  rLift: 0,
  lToe: 0,
  rToe: 0,
  pelvisTilt: 0,
  shoulderTilt: 0,
  eyeL: 1,
  eyeR: 1,
  shoulderDrop: 0,
  headYaw: 0
});
var POSES = {
  // AUDIT-3 / §2.1 (report Phase 2.1 — LINE OF ACTION): the four REST
  // poses (idle + the three talk-cycle gestures) are re-keyed with a
  // weight-shift AND asymmetric arms — one high, one low, shoulders
  // counter-angled. Premium stick figures are never symmetric at rest;
  // symmetric A-poses / V-cheers are the “mannequin salesman” tell the
  // re-verification panel flagged on both BEFORE host frames.
  // B6 RE-SPEC (Visual Quality Audit §3.1 — THE DEFAULT BODY IS A
  // MANNEQUIN): the previous idle keys were tilt-only (arms ±12° from
  // vertical, elbows near-zero) — the render showed soldier-at-parade
  // arms, crossed shins, no weight. A rest pose has BENT ARMS and a
  // committed weight leg: near arm bent ~28° forward (hand in front of
  // the thigh), far arm relaxed behind the hip, left leg straight and
  // bearing (with pelvisTilt + it carries the weight), right leg easy,
  // head committing toward the content side. The figure now rests like
  // a person waits, not like a puppet hangs.
  idle: { ...base(), lean: 5, pelvisTilt: 11, shoulderTilt: -6, headTilt: -2, lLU: -6, lLL: -1, rLU: 16, rLL: 10, lAU: -16, lAL: -34, rAU: 12, rAL: 40 },
  // B13 (Visual Quality Audit — THE CAMERA DOES ALL THE ACTING): the
  // sentence-spring poses are the body's own voice — their gesture
  // register rises ~28% so the BODY carries the energy the camera
  // systems were spending (the arms read at feed scale now).
  talkA: { ...base(), lAU: -18, lAL: -14, rAU: 34, rAL: 46, smile: 0.3, lean: 3, lLU: -7, rLU: 9, rLL: 5 },
  talkB: { ...base(), rAU: 39, rAL: 84, lAU: -13, lAL: -10, smile: 0.25, lean: -2, lLU: -8, lLL: 4, rLU: 6 },
  talkC: { ...base(), lAU: -26, lAL: -36, rAU: 69, rAL: 90, smile: 0.3, lean: 4, lLU: -8, rLU: 9, rLL: 6 },
  // PHASE-1 (100-judge report §11 Phase 1): pointR/pointL raise the dedicated
  // POINT glyph — the mitten with one extended index finger; present presents
  // with the plain mitten (the splay-fan palm is retired).
  pointR: { ...base(), rAU: 78, rAL: 96, lAU: -8, lAL: -6, headTilt: -3, lean: 3, lLU: -8, rLU: 9, rLL: 5, rHand: "point" },
  pointL: { ...base(), lAU: -78, lAL: -96, rAU: 8, rAL: 6, headTilt: 3, lean: -2, lLU: -7, rLU: 9, rLL: 5, lHand: "point" },
  present: { ...base(), lAU: -26, lAL: -32, rAU: 54, rAL: 76, smile: 0.5, lean: 2, lLU: -8, rLU: 9, rLL: 6 },
  // PHASE-1: the mitten presents
  think: { ...base(), rAU: 14, rAL: 150, lAU: -14, lAL: -10, headTilt: 5, browRaise: 0.35 },
  shrug: { ...base(), lAU: -66, lAL: -132, rAU: 68, rAL: 128, headTilt: 6, browRaise: 0.6, smile: 0.15 },
  wave: { ...base(), rAU: 104, rAL: 152, lAU: -8, lAL: -6, smile: 0.7, browRaise: 0.4 },
  count1: { ...base(), lAU: -96, lAL: -110, rAU: 10, rAL: 8, headTilt: -2, lHand: "count1" },
  count2: { ...base(), lAU: -96, lAL: -110, rAU: 104, rAL: 120, headTilt: -2, lHand: "count2" },
  count3: { ...base(), lAU: -96, lAL: -110, rAU: 104, rAL: 120, headTilt: -2, smile: 0.4, lHand: "count3" },
  // PHASE-1 VISUAL AUDIT (report Phase 1 — poses re-keyed AS SILHOUETTES;
  // frame evidence BEFORE_fix3-poses_climb): the old key had BOTH arms
  // overhead (lAU -104 / rAU 134) — the silhouette read as a cheer, not
  // an ascent. A climb silhouette is a DIAGONAL: ONE arm reaching up the
  // slope (right, forearm near-straight to the next rung), ONE arm
  // pulling low behind (left — the ownerWorker call site already forced
  // this with its lAU override; the key now agrees), the trailing leg
  // extended off the rung, the near knee driven high, the torso leaning
  // INTO the ascent. One shape: ascending.
  // 100-JUDGE REPORT (fix D17 — THE SPLITS SCARECROW): the previous key
  // (lLU -30/lLL -58 with rLU 40/rLL 68) still rendered both legs at a
  // ~100-degree total spread — a full split under the 128° reach arm, a
  // skydiving scarecrow at hero scale. A climb is a COMPACT diagonal: the
  // reach arm stays up the slope, the pull arm stays low behind, and BOTH
  // legs stay under the body (near knee driven up, trailing shin extended
  // but inside the shoulder line). One shape: ascending, grounded.
  climb: { ...base(), lAU: -36, lAL: -52, rAU: 128, rAL: 148, lLU: -14, lLL: -34, rLU: 18, rLL: -6, lean: 12, browRaise: 0.35, smile: 0.25 },
  serious: { ...base(), lAU: -14, lAL: -12, rAU: 16, rAL: 12, browAngle: 14, smile: 0 },
  aha: { ...base(), rAU: 96, rAL: 140, lAU: -40, lAL: -60, browRaise: 0.8, smile: 0.6 },
  close: { ...base(), lAU: -30, lAL: -46, rAU: 34, rAL: 48, smile: 0.55, browRaise: 0.15 },
  // v5 (audit P1-3): three new poses — the emotional range the panel asked for.
  // leanIn: curiosity — torso tips toward the content, brows up, held breath
  leanIn: { ...base(), lean: 12, headTilt: -5, rootY: -4, lAU: -20, lAL: -30, rAU: 12, rAL: 26, browRaise: 0.45, smile: 0.35 },
  // facepalm: dismay — palm to forehead, head bowed, concerned brows
  facepalm: { ...base(), lean: 4, headTilt: 12, rootY: 2, lAU: -10, lAL: -6, rAU: 78, rAL: 222, browRaise: 0.1, browAngle: 18, smile: 0 },
  // thumbsUp: earned optimism — fist raised beside the head, big smile
  thumbsUp: { ...base(), lean: -3, headTilt: -4, lAU: -18, lAL: -14, rAU: 85, rAL: 150, browRaise: 0.5, smile: 0.75 },
  // ── P1-1 (report): asymmetric hero poses. The v5 pose set is near-mirror
  // symmetric (both arms at matched angles), so every "big" moment read as
  // the same mannequin stance. Three deliberately ASYMMETRIC hero poses —
  // weight on one leg, one arm high, one low — for the film's signature
  // moments. Still pure data, still blendable with every existing pose.
  // heroPresent: the signature-scene stance — weight back on the near leg,
  // right arm sweeping high to the K, left hand low and open.
  heroPresent: { ...base(), lean: 7, headTilt: -3, rootY: -2, lLU: -9, lLL: 6, rLU: 11, rLL: -7, lAU: -18, lAL: 14, rAU: 72, rAL: 98, browRaise: 0.25, smile: 0.55 },
  // heroPoint: conviction — full-body point up-right, free hand parked on
  // the hip, chin up.
  // heroPoint: conviction — full-body point up-right, free hand parked on
  // P1 hands (100-judge dossier): the contact gestures grip — the near hand
  // takes the FIST glyph (a closed hand on the K's stem / at the point),
  // not the open fan. Contact scenes get contact hands.
  heroPoint: { ...base(), lean: 9, headTilt: -5, lAU: -58, lAL: 118, rAU: 96, rAL: 118, browRaise: 0.4, smile: 0.45, rHand: "fist" },
  // heroExplain: the teacher — near palm open low ("this number"), far arm
  // relaxed, head tilted into the audience.
  heroExplain: { ...base(), lean: -5, headTilt: 6, lAU: -64, lAL: -84, rAU: 16, rAL: 10, browRaise: 0.3, smile: 0.4 },
  // AUDIT-3 / §3.3 (report Phase 3.3 — "the K as a place. The host leans
  // on it"): the signature scene's settled stance — leaning INTO the
  // letter while the raised hand stays ON its stem. Contact + lean in
  // one pose, so the presenter touches what he presents in EVERY frame
  // after the formation completes (the round-5 panel: "proximity ≠
  // contact — you moved the presenter to the object and forgot the
  // pointing").
  // PHASE-1 VISUAL AUDIT (pose re-key AS SILHOUETTE, evidence
  // BEFORE_fix3-poses_leanOnK): the old key leaned 10° with the brace arm
  // at a 24° elbow bend and both legs parallel — the silhouette read as
  // "standing near the letter". The re-key: the lean deepens to 14° (the
  // weight visibly shifts INTO the letter), the brace arm straightens to
  // a 16° bend (a column he rests ON, not a wave), the free arm hangs
  // lower-back, and the brace-side shin tucks back (the crossed-ankle
  // casual lean). One shape: leaning-on.
  leanOnK: { ...base(), lean: 14, headTilt: -4, lLU: -12, lLL: 2, rLU: 13, rLL: -14, lAU: -16, lAL: -22, rAU: 78, rAL: 94, browRaise: 0.25, smile: 0.5, rHand: "grip" },
  // P1 hands: the hand GRIPS the stem
  // ── BLUEPRINT Phase 2 (report §11): the three REACTION pose keys the
  // film's emotional beats were missing — the twist, the resolve and the
  // final takeaway shared the presenting smile before (“a static mask
  // wearing a smile… at the twist, the host is grinning like he's greeting
  // guests at a trade show”). Each is blendable with every existing pose;
  // browRaise ≥ 0.55 trips the sclera-eye rig in stickman-v2.
  // shock: the twist beat (c8-fund) — full recoil: head back 6°, arms flung
  // asymmetric, brows at the ceiling, mouth driven open by the reaction
  // envelope (the 2× jaw in drawMouthV2).
  // PLAYBOOK P6 (report §8.1 — SILHOUETTE EMOTIONS): +shoulderDrop 6 —
  // the chest COLLAPSES on shock (the near shoulder sinks; the panel:
  // "emotions that change silhouette shapes survive" the phone gate).
  // 100-JUDGE PANEL REPORT (fix E1 — THE SHOCK RE-KEY): the old key flung
  // BOTH arms up symmetrically (lAU -104 / rAU 118) with the mouth wide —
  // the silhouette read as jazz hands, as CELEBRATION, on the exact beat
  // the narration says two contradictory numbers collided. A premium
  // shock is asymmetric: the near arm guards high but FLEXED, the far arm
  // recoils LOW with the elbow bent, the head rocks back with the weight
  // settling onto the back foot (pelvisTilt flips), shoulders dropped.
  // Reads as recoil with zero motion — the test a hero shock must pass.
  shock: { ...base(), lean: -6, headTilt: -6, rootY: 7, lAU: -102, lAL: -124, rAU: -26, rAL: -70, lLU: -11, lLL: 4, rLU: 12, rLL: -8, browRaise: 0.95, smile: 0.02, pelvisTilt: -6, shoulderTilt: -3.5, shoulderDrop: 10, eyeL: 1.45, eyeR: 1.45 },
  // PHASE-1 re-key: deeper recoil (lean -6, rootY 7, drop 10) — the flinch silhouette
  // wry: the paradox resolve (c7-paradox) — the knowing half-smile: one brow
  // up, one down, head tilted, hand low like “well, actually”.
  // P1-4: + silhouette terms — the near eye squints to 0.55 while the far
  // opens 1.12 (the squint-smirk reads at 320px where brow values die)
  // and the near shoulder drops 4.5px (the slouch).
  // PHASE-5 (report §11 Phase 5 — LET THE BODY ACT): the amplitudes drive
  // to their limits — the asymmetry eye squints to 0.3 (a near-wink) while
  // the far dilates to 1.3, and the slouch drops the full 8px: the
  // silhouette emotion must survive compression, and these are the terms
  // that do.
  wry: { ...base(), lean: 5, headTilt: 7, lAU: -16, lAL: -12, rAU: 38, rAL: 96, lLU: -8, rLU: 9, rLL: 5, browRaise: 0.62, browAngle: -10, smile: 0.45, pelvisTilt: 3.2, shoulderTilt: -2.6, eyeL: 0.3, eyeR: 1.3, shoulderDrop: 8 },
  // ── 100-JUDGE PANEL / Phase 2 item 3 — A SIT-AND-RISE FOR THE MOOD
  // CHAPTERS (report §6 Phase 2, p.14): "One new pose pair (sitBack on
  // the stat card edge) with the ground-contact math the walk already
  // uses. Staging variety; the 12-second-hold risk dies with it."
  // sitBack: the settled perch — the host sits on a stat card's edge,
  // thighs near-horizontal, shins planted, weight on the hands. The
  // leg angles ride the SAME pelvis anchor the walk uses (hip angles
  // from the pelvis, knees below); rootY drops the pelvis to the seat
  // height (the card edge lives ~92px above the ground line at host
  // scale — rootY +58 sinks the hip onto it).
  sitBack: { ...base(), rootY: 58, lean: 8, headTilt: 4, lLU: 74, lLL: 4, rLU: 94, rLL: 14, lAU: -24, lAL: -40, rAU: 30, rAL: 26, smile: 0.3, browRaise: 0.2, pelvisTilt: 2, shoulderTilt: -1.5 },
  // PHASE-1 re-key: thighs separate (74/94) so the two legs read as two, not one tangle
  // sitRise: the push-up off the edge — weight driving through the
  // planted feet, hands pressing the card, the body at 60% between
  // sitBack and standing. The rise reads as EFFORT: arms straight,
  // brow down, pelvis still on the seat line.
  sitRise: { ...base(), rootY: 22, lean: 14, headTilt: -2, lLU: 56, lLL: 2, rLU: 60, rLL: 6, lAU: -44, lAL: -58, rAU: 48, rAL: 62, browRaise: 0.35, smile: 0.1, pelvisTilt: 1, shoulderTilt: -0.5 },
  // warm: the final takeaway (c9-three) — earned optimism, chest open,
  // soft raised brows, the big smile.
  // P1-4: + silhouette terms — both eyes widen 1.15 (soft wide-eyed
  // warmth) and the shoulders lift (chest open, −3px drop = rise).
  warm: { ...base(), lean: -3, headTilt: -3, lAU: -34, lAL: -44, rAU: 30, rAL: 44, lLU: -9, rLU: 10, rLL: 6, browRaise: 0.42, smile: 0.85, pelvisTilt: -3, shoulderTilt: 2.4, eyeL: 1.15, eyeR: 1.15, shoulderDrop: -3 },
  // ── 100-JUDGE PANEL / PHASE 1 item 1 — THE DELIBERATE REFUSAL ──────────
  // report §6 Phase 1: "Target: 100% of beats with an on-screen host have
  // a contact verb or a deliberate crossed-arm refusal." `crossed` is the
  // refusal's KEY: both forearms fold across the chest (the near arm
  // tucks under, the far arm wraps over — two angle sets that read as one
  // folded stack at any scale), the chin lifts 2°, the brow flattens
  // (browAngle) and the smile zeroes out: the body says "I'm not buying
  // it" without a word. It is the sanctioned NON-contact verb for data
  // beats whose staging keeps every object out of arm's reach — the
  // arms CROSSED AT the data instead of reaching for it.
  // Angle check (degrees from the down axis, + toward screen-right; limb
  // angles are ABSOLUTE — the fold is authored end-to-end):
  //   GEOMETRY (round-4 correction — the panel's pixel reads caught two
  //   wrong folds: −148/−142 was the shrug's splay, −168 planted the fist
  //   at the JAW). The true fold is a near-HORIZONTAL forearm: rAU 55 puts
  //   the near elbow out at (51, −146); rAL −99 swings the forearm almost
  //   level, left and 9px up — the fist lands at (−2, −154), the sternum.
  //   The far arm mirrors (lAU −55, lAL 105 — 6px higher): two fists
  //   stacked at the sternum, the forearms crossing the whole chest.
  // PHASE-1 VISUAL AUDIT (pose re-key AS SILHOUETTE, evidence
  // BEFORE_fix3-poses_crossed): the round-4 fold stacked BOTH fists at
  // the sternum (-2,-154)/(6,-160) — one dark lump across the chest.
  // The re-key separates the fold: the near fist tucks UNDER at the far
  // elbow (rAL -99 → -80, fist rises to -136), the far fist wraps OVER
  // past the near elbow (lAL 105 → 118, fist climbs to -171) — two
  // separated fist masses, two elbow points, a readable X. Hands are the
  // GRIP glyph (closed contact).
  crossed: { ...base(), lean: 2, headTilt: 4, lAU: -55, lAL: 118, rAU: 55, rAL: -80, lLU: -6, rLU: 8, rLL: 4, browAngle: 12, smile: 0.06, browRaise: 0.14, pelvisTilt: -2, shoulderDrop: 4, lHand: "grip", rHand: "grip" }
};

// src/lib/engine/effects.ts
var camState = {
  dx: 0,
  dy: 0,
  scale: 1,
  /** PHASE 3 (audit §8 — THE CHARACTER EXIT): the fourth exit grammar.
   *  director.cameraV2 publishes the exit progress (0..1) when the group's
   *  rotation lands on exitStyle 3; scenes-host walks the host OFF the
   *  stage on it (the host walks the scene, taking the last word with
   *  him) while the camera HOLDS — camera-only exits are why scene changes
   *  felt like slide transitions. 0 = no character exit this frame. */
  exitCharP: 0
};

// src/lib/engine/script-data.ts
var P = (type, sceneKey, props = {}) => ({
  type,
  sceneKey,
  ...props
});
var SCRIPT = [
  // ────────────────────────────────────────────────────────────────────────────
  // COLD OPEN — THE CONFIDENCE PARADOX  [0:00 – 1:05]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "cold",
    title: "The confidence paradox",
    beats: [
      {
        vo: "In 2026, BNY surveyed 501 ultra-high-net-worth individuals \u2014 every one of them with at least ten million dollars in investable assets.",
        pauseAfter: 550,
        scene: P("twinNumbers", "co-open", {
          phase: "intro",
          cornerNote: "BNY Wealth \xB7 Wealth in Motion 2026 \xB7 n = 501 \xB7 $10M+ investable assets"
        })
      },
      {
        vo: "Two numbers from that survey, put side by side, tell you almost everything about the state of wealth transfer at the top of the market.",
        pauseAfter: 550,
        scene: P("twinNumbers", "co-open", { phase: "beside" })
      },
      {
        vo: "Sixty-seven percent said they were highly confident their estate plan would meet its objectives.",
        pauseAfter: 500,
        voStyle: "reveal",
        dropOut: true,
        scene: P("twinNumbers", "co-open", { phase: "revealA" })
      },
      {
        vo: "Fifty-three percent admitted their plan was not complete.",
        pauseAfter: 550,
        voStyle: "reveal",
        dropOut: true,
        scene: P("twinNumbers", "co-open", { phase: "revealB" })
      },
      {
        vo: "Read that again. The majority of the wealthiest people in America are confident in plans they themselves describe as unfinished.",
        pauseAfter: 650,
        voStyle: "reveal",
        scene: P("twinNumbers", "co-open", { phase: "collide" })
      },
      {
        vo: "That is not a documentation problem. That is a perception problem \u2014 and perception problems are the expensive kind, because nobody bills you for them until it's too late.",
        pauseAfter: 650,
        scene: P("twinNumbers", "co-open", { phase: "verdict" })
      },
      {
        vo: "I'm going to show you exactly where these plans break \u2014 in three layers \u2014 what the trust structures actually do and, just as importantly, what they cost you. And at the end, I'll give you a five-layer scorecard you can run your own plan against in about ten minutes.",
        pauseAfter: 600,
        scene: P("host", "co-promise", {
          stage: "desk",
          gesture: "present",
          expression: "measured",
          entrance: "walk",
          kicker: "TODAY",
          headline: "Where the plans break \u2014",
          sub: "three gaps \xB7 the structures \xB7 what they cost \xB7 a five-layer scorecard"
        })
      },
      {
        vo: "One note before we start: nothing here is legal or tax advice. This is education. The execution belongs to a qualified estate attorney in your jurisdiction \u2014 and by the end, you'll know exactly what to ask them.",
        pauseAfter: 500,
        scene: P("host", "co-promise", {
          kicker: "EDUCATION, NOT ADVICE",
          headline: "One note before we start",
          sub: "the execution belongs to a qualified estate attorney in your jurisdiction"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT I — WHAT THE DATA ACTUALLY SAYS  [1:05 – 3:20]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "data",
    title: "What the data actually says",
    beats: [
      {
        vo: "Let's be precise about the evidence, because this topic is full of recycled statistics that fall apart under scrutiny \u2014 we'll deal with the biggest one later in this video.",
        pauseAfter: 550,
        scene: P("host", "da-lead", {
          stage: "shelf",
          gesture: "present",
          entrance: "walk",
          kicker: "ACT I \xB7 THE EVIDENCE",
          headline: "Precision first",
          sub: "every number on screen carries its source \u2014 and one famous statistic dies later"
        })
      },
      {
        vo: "BNY's report is called Wealth in Motion. Five hundred and one respondents, ten million plus in investable assets. Here's the anatomy of their planning, element by element:",
        pauseAfter: 550,
        scene: P("statCards", "da-card", {
          cards: [
            { big: "501", label: "UHNW respondents", tag: "BNY \xB7 Wealth in Motion 2026", tone: "gold" },
            { big: "$10M+", label: "minimum investable assets", tone: "neutral" }
          ],
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "Seventy-one percent have a healthcare directive. Sixty-nine percent have a will. Sixty-three percent have a durable financial power of attorney. Fifty percent have a revocable trust.",
        pauseAfter: 550,
        scene: P("barsCompare", "da-bars", {
          title: "The anatomy of an estate plan \xB7 % complete",
          bars: [
            { label: "healthcare directive", value: 71, tone: "gold" },
            { label: "will", value: 69, tone: "gold" },
            { label: "durable financial POA", value: 63, tone: "gold" },
            { label: "revocable trust", value: 50, tone: "neutral" },
            { label: "asset titling coordinated", value: 44, tone: "down" },
            { label: "irrevocable trust", value: 43, tone: "down" },
            { label: "business succession plan", value: 31, tone: "down" }
          ],
          yMax: 100,
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "Forty-four percent have actually coordinated their asset titling \u2014 meaning the assets are titled to match the documents. Forty-three percent have an irrevocable trust. And thirty-one percent \u2014 less than a third \u2014 have a business succession plan.",
        pauseAfter: 600,
        scene: P("barsCompare", "da-bars", {})
      },
      {
        vo: "Notice the shape of that curve. It descends. The cheap, simple documents are nearly universal. The expensive, complex, genuinely protective work \u2014 titling, irrevocable structures, succession \u2014 is where completion collapses.",
        pauseAfter: 600,
        scene: P("bigText", "da-curve", {
          lines: ["The cheap documents are universal.", "The protective work is where", "completion collapses."]
        })
      },
      {
        vo: "And here's the detail most coverage missed. BNY also surveyed trust and estate attorneys at the Heckerling Institute \u2014 the premier estate planning conference in the United States \u2014 about the top mistakes they see.",
        pauseAfter: 550,
        scene: P("quoteCard", "da-heck", {
          kicker: "THE DETAIL MOST COVERAGE MISSED",
          lines: ["BNY also surveyed the attorneys \u2014", "at the Heckerling Institute \u2014", "about the top mistakes they see."],
          icon: "asterisk",
          soft: true,
          source: "BNY survey of trust & estate attorneys \xB7 Heckerling Institute (2026)"
        })
      },
      {
        vo: "The number one answer, cited by thirty-nine percent: the families don't fully understand their own estate plans. Twenty-six percent cited asset titling errors. Nineteen percent cited outdated documents.",
        pauseAfter: 600,
        scene: P("barsCompare", "da-mistakes", {
          title: "The attorneys\u2019 verdict \xB7 top mistakes cited",
          bars: [
            { label: "families don\u2019t fully understand their own plans", value: 39, tone: "down" },
            { label: "asset titling errors", value: 26, tone: "down" },
            { label: "outdated documents", value: 19, tone: "down" }
          ],
          yMax: 100,
          source: "BNY / Heckerling attorney survey (2026)"
        })
      },
      {
        vo: "So the first finding is uncomfortable but clean: at this wealth level, an estate plan is rarely missing. It's uncomprehended, uncoordinated, and uncurrent.",
        pauseAfter: 650,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "da-3words", {
          lines: ["Uncomprehended.", "Uncoordinated.", "Uncurrent."]
        })
      },
      {
        vo: "Three different failures, and none of them are solved by paying a lawyer to draft one more document.",
        pauseAfter: 550,
        scene: P("host", "da-3words", {
          gesture: "shrug",
          kicker: "FINDING ONE",
          headline: "None of these are solved",
          sub: "by paying a lawyer to draft one more document"
        })
      },
      {
        vo: "There's a second dataset that sharpens this. Bernstein \u2014 the AllianceBernstein unit \u2014 interviewed 107 ultra-wealthy clients with an average net worth of two hundred million dollars for their 2026 Wealth Beyond Measure report. These are not merely rich families; this is family-office territory.",
        pauseAfter: 550,
        scene: P("statCards", "da-bernstein", {
          cards: [
            { big: "107", label: "ultra-wealthy clients interviewed", tag: "Bernstein \xB7 Wealth Beyond Measure 2026", tone: "gold" },
            { big: "$200M", label: "average net worth \u2014 family-office territory", tone: "neutral" }
          ],
          source: "Bernstein \u2014 Wealth Beyond Measure (2026)"
        })
      },
      {
        vo: "Among the business owners in that study: seventy-two percent could clearly articulate their estate plan. Only fifty-six percent could articulate their succession plan.",
        pauseAfter: 600,
        scene: P("splitNumbers", "da-split", {
          mode: "vs",
          cornerNote: "among business owners \xB7 Bernstein 2026",
          stats: [
            { big: "72%", label: "can articulate the estate plan \u2014 who inherits", tone: "gold" },
            { big: "56%", label: "can articulate the succession plan \u2014 who runs it", tone: "down" }
          ]
        })
      },
      {
        vo: "That sixteen-point gap is the entire thesis of this video in one statistic. Wealthy families are excellent at deciding who receives the assets. They are mediocre at deciding who runs things \u2014 the business, the trusts, the family itself.",
        pauseAfter: 550,
        scene: P("splitNumbers", "da-split", { mode: "vs-punch" })
      },
      {
        vo: "Distribution is solved. Continuity is not.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "da-thesis", {
          lines: ["Distribution is solved.", "Continuity is not."]
        })
      },
      {
        vo: "So why does the work stall? Three gaps. And the first one is the one nobody sends an invoice for.",
        pauseAfter: 700,
        scene: P("host", "da-three", {
          gesture: "count1",
          kicker: "THE ROADMAP",
          headline: "Three gaps \u2014 and the first one",
          sub: "is the one nobody sends an invoice for"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT II — GAP ONE: THE PEOPLE PROBLEM  [3:20 – 6:40]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "people",
    title: "Gap one \u2014 the people problem",
    beats: [
      {
        vo: "The most cited research on why wealth transfers fail comes from Roy Williams and Vic Preisser, who studied 3,250 wealthy families over twenty years, published in Preparing Heirs. Their attribution of failure:",
        pauseAfter: 550,
        scene: P("pieChart", "pe-donut", {
          title: "Why wealth transfers fail",
          donut: true,
          slices: [
            { label: "breakdown of communication & trust inside the family", value: 60, tone: "gold" },
            { label: "inadequately prepared heirs", value: 25, tone: "neutral" },
            { label: "legal, tax & technical failures", value: 15, tone: "sage" }
          ],
          source: "Williams & Preisser \xB7 Preparing Heirs (2003) \xB7 3,250 families, 20 years"
        })
      },
      {
        vo: "Sixty percent: breakdown of communication and trust inside the family. Twenty-five percent: inadequately prepared heirs. Fifteen percent: legal, tax, and technical failures \u2014 the stuff estate planning conferences actually talk about.",
        pauseAfter: 550,
        scene: P("pieChart", "pe-donut", {})
      },
      {
        vo: "Now \u2014 both sides, as always on this channel. That study is one body of practitioner research, not a peer-reviewed census. Treat the exact percentages as directional, not gospel. But the direction is corroborated by the live 2026 data, and this is where it gets interesting.",
        pauseAfter: 550,
        scene: P("quoteCard", "pe-caveat", {
          kicker: "BOTH SIDES, AS ALWAYS",
          lines: ["One body of practitioner research \u2014", "not a peer-reviewed census.", "Directional. But corroborated by the 2026 data."],
          icon: "shield",
          soft: true
        })
      },
      {
        vo: "BNY found that only twenty percent of respondents said their heirs are very prepared to manage inherited wealth. Forty-two percent openly fear their heirs lack financial literacy. Forty-five percent say their heirs have limited experience handling significant money.",
        pauseAfter: 600,
        scene: P("barsCompare", "pe-heirs", {
          title: "The readiness gap \xB7 BNY 2026",
          bars: [
            { label: "heirs are \u201Cvery prepared\u201D to manage inherited wealth", value: 20, tone: "down" },
            { label: "fear their heirs lack financial literacy", value: 42, tone: "down" },
            { label: "heirs have limited experience with significant money", value: 45, tone: "down" }
          ],
          yMax: 100,
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "And what do families do with that fear? They delay. BNY's data shows respondents intend to transfer meaningful wealth during their lifetimes \u2014 yet fifty-five percent of total wealth is still expected to move only after the owner dies.",
        pauseAfter: 550,
        scene: P("dotGrid", "pe-delay", {
          total: 100,
          highlight: 55,
          caption: "of total wealth moves only after the owner dies",
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "The plan says \u201Cengage the next generation.\u201D The behavior says \u201Cpostpone until I\u2019m not here to see it.\u201D",
        pauseAfter: 700,
        voStyle: "reveal",
        scene: P("bigText", "pe-plan", {
          lines: ["The plan says: engage.", "The behavior says: postpone."]
        })
      },
      {
        vo: "Now, the statistic you\u2019ve heard \u2014 \u201Cseventy percent of family wealth is gone by the second generation, ninety by the third.\u201D Shirtsleeves to shirtsleeves.",
        pauseAfter: 550,
        scene: P("host", "pe-myth1", {
          gesture: "present",
          kicker: "THE STATISTIC YOU\u2019VE HEARD",
          headline: "\u201C70% gone by generation two.\u201D",
          sub: "shirtsleeves to shirtsleeves \u2014 now hold that thought"
        })
      },
      {
        vo: "I need to be straight with you: the CFA Institute has examined this, and family wealth researcher Jim Grubman traced it back to a single, methodologically flawed study from 1987. There is no robust evidence for a seventy-percent failure rule. None.",
        pauseAfter: 650,
        voStyle: "reveal",
        dropOut: true,
        scene: P("stampCard", "pe-myth2", {
          stamp: "NO EVIDENCE",
          tone: "down",
          sub: "the 70% rule traces to a single, methodologically flawed study",
          dataChip: { big: "1987", label: "one flawed study \u2014 CFA Institute \xB7 Jim Grubman" }
        })
      },
      {
        vo: "But here\u2019s the twist that makes the myth dangerous rather than merely wrong \u2014 and Grubman makes this point himself: when parents believe wealth inevitably destroys heirs, they shield their children from financial decisions entirely.",
        pauseAfter: 550,
        scene: P("quoteCard", "pe-twist", {
          kicker: "WHY THE MYTH IS DANGEROUS, NOT JUST WRONG",
          lines: ["Parents who believe the myth", "shield their children from", "financial decisions entirely."],
          icon: "asterisk"
        })
      },
      {
        vo: "The children arrive at the inheritance with zero practice. And the prophecy fulfills itself. The false statistic causes the failure it predicts.",
        pauseAfter: 700,
        voStyle: "quote",
        voice: "en-GB-SoniaNeural",
        dropOut: true,
        scene: P("quoteCard", "pe-prophecy", {
          kicker: "JIM GRUBMAN \xB7 VIA CFA INSTITUTE",
          lines: ["\u201CIt then becomes", "a self-fulfilling prophecy.\u201D"],
          icon: "quote",
          soft: true
        })
      },
      {
        vo: "So what do the confident families do instead? Back to Bernstein's two-hundred-million-dollar cohort. They split respondents by confidence in their estate planning, and the difference was stark:",
        pauseAfter: 550,
        scene: P("host", "pe-instead", {
          gesture: "present",
          kicker: "WHAT THE CONFIDENT FAMILIES DO",
          headline: "The confidence split",
          sub: "Bernstein \xB7 $200M average cohort \xB7 split by estate-planning confidence"
        })
      },
      {
        vo: "Ninety-three percent of high-confidence families have a concrete plan to prepare the rising generation for leadership. Among low-confidence families: sixty-one percent.",
        pauseAfter: 600,
        scene: P("barsCompare", "pe-confidence", {
          title: "A concrete plan to prepare the rising generation",
          bars: [
            { label: "high-confidence families", value: 93, tone: "gold" },
            { label: "low-confidence families", value: 61, tone: "neutral" }
          ],
          yMax: 100,
          source: "Bernstein \u2014 Wealth Beyond Measure (2026)"
        })
      },
      {
        vo: "And the preparation isn't a lecture. The most common methods: formal education \u2014 thirty-seven percent \u2014 and sharing family history and lessons learned, thirty-five percent. The families that treat wealth as an apprenticeship, not a surprise, are the ones that sleep well.",
        pauseAfter: 600,
        scene: P("statCards", "pe-methods", {
          cards: [
            { big: "37%", label: "formal education", tone: "gold" },
            { big: "35%", label: "shared family history & lessons learned", tone: "neutral" }
          ],
          source: "Bernstein \u2014 Wealth Beyond Measure (2026)"
        })
      },
      {
        vo: "Let me make this concrete. If your children's first exposure to the family balance sheet is a reading of the will, the plan is unfinished \u2014 regardless of how many trusts exist.",
        pauseAfter: 650,
        voStyle: "calm",
        scene: P("host", "pe-concrete", {
          stage: "desk",
          gesture: "leanIn",
          expression: "serious",
          kicker: "THE TEST",
          headline: "If the first exposure to the balance sheet",
          sub: "is a reading of the will \u2014 the plan is unfinished, whatever the binder says"
        })
      },
      {
        vo: "The document transfers assets. Only the process transfers judgment. Gap two is where judgment gets institutionalized.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "pe-close", {
          lines: ["Documents transfer assets.", "Only process transfers judgment."]
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT III — GAP TWO: NO OPERATING SYSTEM  [6:40 – 8:50]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "system",
    title: "Gap two \u2014 no operating system",
    beats: [
      {
        vo: "Here is a finding from Bernstein that I think is the most underrated number in the entire report.",
        pauseAfter: 500,
        scene: P("host", "sy-lead", {
          stage: "shelf",
          entrance: "walk",
          gesture: "present",
          kicker: "GAP TWO \xB7 GOVERNANCE",
          headline: "The most underrated number",
          sub: "in the entire report"
        })
      },
      {
        vo: "Ninety-six percent of these families convene in some form \u2014 dinners, holidays, a family text thread. But only thirty-five percent convene in a structured way: a formal meeting, a retreat, a family council. And only about ten percent do it monthly or quarterly.",
        pauseAfter: 600,
        scene: P("splitNumbers", "sy-talk", {
          mode: "vs",
          cornerNote: "~10% convene monthly or quarterly \xB7 Bernstein (Jul 2026)",
          stats: [
            { big: "96%", label: "convene in some form \u2014 dinners, holidays, a text thread", tone: "gold" },
            { big: "35%", label: "convene in a structured way \u2014 council, retreat, formal meeting", tone: "down" }
          ]
        })
      },
      {
        vo: "Nearly every family communicates. Roughly a third governs. That gap \u2014 between talking and governing \u2014 is where estates quietly go unfinished, because governance is the mechanism that converts your intentions into decisions after you\u2019re gone.",
        pauseAfter: 650,
        voStyle: "reveal",
        scene: P("bigText", "sy-gap", {
          lines: ["96% talk.", "35% govern.", "The gap is where plans quietly go unfinished."]
        })
      },
      {
        vo: "What does the finished version look like? Two documents most families have never heard of, sitting above the will and the trusts:",
        pauseAfter: 550,
        scene: P("host", "sy-above", {
          gesture: "present",
          kicker: "THE FINISHED VERSION",
          headline: "Two documents most families",
          sub: "have never heard of \u2014 sitting above the will and the trusts"
        })
      },
      {
        vo: "One: a family constitution. Not a legal instrument \u2014 a moral one. It records why the wealth exists, the family\u2019s history, its values, and the rights and responsibilities of members. It answers the question every heir eventually asks: what is this money for?",
        pauseAfter: 550,
        scene: P("stackDiagram", "sy-stack", {
          tier: 0,
          source: "practitioner standard \xB7 family governance literature"
        })
      },
      {
        vo: "Two: a governance charter. The operational layer. Who sits on the family council. How trustees are selected and replaced. How the investment committee functions. How disputes get resolved \u2014 mediation before litigation. Who votes, on what, and when.",
        pauseAfter: 600,
        scene: P("stackDiagram", "sy-stack", { tier: 1 })
      },
      {
        vo: "And this is where next-generation preparation stops being a slogan. The strongest families run what practitioners call a \u201Cfamily bank\u201D: heirs pitch real investment or business proposals to a board of family members and advisors. Approved projects get funded \u2014 as loans, with accountability.",
        pauseAfter: 550,
        scene: P("host", "sy-bank", {
          stage: "desk",
          gesture: "present",
          kicker: "THE FAMILY BANK",
          headline: "Heirs pitch real proposals",
          sub: "a board of family + advisors \xB7 funded as loans \xB7 with accountability"
        })
      },
      {
        vo: "The heir learns capital allocation with real consequences at a scale that can't sink the family. That is the opposite of the self-fulfilling prophecy we just discussed.",
        pauseAfter: 550,
        scene: P("host", "sy-bank", {
          kicker: "THE ANTI-PROPHECY",
          headline: "Capital allocation, practiced",
          sub: "real consequences at a scale that can\u2019t sink the family"
        })
      },
      {
        vo: "Note what Bernstein\u2019s data says about why families feel confident. The top drivers weren\u2019t document features. They were: alignment with family goals, ongoing monitoring, and advisor oversight. Process. Not paperwork.",
        pauseAfter: 600,
        scene: P("barsCompare", "sy-drivers", {
          title: "What actually drives confidence",
          bars: [
            { label: "alignment with family goals", value: 37, tone: "gold" },
            { label: "ongoing monitoring", value: 29, tone: "gold" },
            { label: "advisor oversight", value: 27, tone: "gold" }
          ],
          yMax: 100,
          source: "Bernstein (Jul 2026 companion analysis)"
        })
      },
      {
        vo: "Now. I can hear the objection from the technically minded viewers: \u201CThis is soft. Show me the structures.\u201D Fair.",
        pauseAfter: 500,
        scene: P("host", "sy-objection", {
          gesture: "shrug",
          kicker: "THE OBJECTION",
          headline: "\u201CThis is soft.",
          sub: "show me the structures.\u201D \u2014 fair."
        })
      },
      {
        vo: "Gap three is the engineering \u2014 and this is where I'll show you both sides of every tool, because every one of them has a cost that the sales brochures skip.",
        pauseAfter: 700,
        scene: P("host", "sy-objection", {
          kicker: "GAP THREE \xB7 THE ENGINEERING",
          headline: "Both sides of every tool \u2014",
          sub: "including the cost the sales brochures skip"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT IV — GAP THREE: THE TECHNICAL ARCHITECTURE (AND ITS PRICE)  [8:50 – 13:30]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "tech",
    title: "Gap three \u2014 the technical architecture",
    beats: [
      {
        vo: "First, the ground rules changed. The One Big Beautiful Bill Act, signed July 4th, 2025, set the federal estate, gift, and generation-skipping transfer exemption at fifteen million dollars per person \u2014 thirty million per married couple \u2014 starting in 2026, indexed for inflation from 2027, with no sunset.",
        pauseAfter: 600,
        scene: P("statCards", "te-obbba", {
          cards: [
            { big: "$15M", label: "federal exemption \xB7 per person, 2026", tag: "OBBBA \xB7 signed Jul 4, 2025", tone: "gold" },
            { big: "$30M", label: "per married couple \xB7 indexed from 2027 \xB7 no sunset", tone: "neutral" }
          ],
          source: "OBBBA (July 4, 2025) \xB7 IRS 2026 figures"
        })
      },
      {
        vo: "The top federal rate remains forty percent above the exemption. The annual gift exclusion is nineteen thousand dollars per recipient in 2026.",
        pauseAfter: 600,
        scene: P("statCards", "te-obbba", {
          cards: [
            { big: "40%", label: "top federal rate \u2014 above the exemption", tone: "down" },
            { big: "$19K", label: "annual gift exclusion \xB7 per recipient, 2026", tone: "neutral" }
          ],
          source: "OBBBA (July 4, 2025) \xB7 IRS 2026 figures"
        })
      },
      {
        vo: "Two consequences follow, and they pull in opposite directions.",
        pauseAfter: 600,
        scene: P("host", "te-two", {
          gesture: "count1",
          kicker: "POST-2025 PLANNING",
          headline: "Two consequences,",
          sub: "and they pull in opposite directions"
        })
      },
      {
        vo: "Consequence one: for families under thirty million, federal estate tax pressure has genuinely eased. Bernstein observed estate planning activity rising after the law \u2014 twenty percent of respondents reviewed their plan because of it \u2014 but the strategic center of gravity has shifted from transfer taxes to income taxes. Specifically: basis.",
        pauseAfter: 600,
        scene: P("host", "te-consequence1", {
          kicker: "CONSEQUENCE ONE",
          headline: "The center of gravity moves:",
          sub: "transfer taxes \u2192 income taxes. Specifically: basis."
        })
      },
      {
        vo: "Under Section 1014 of the tax code, assets held until death receive a step-up in cost basis to fair market value. The capital gain that accrued over your lifetime is, for income tax purposes, erased.",
        pauseAfter: 600,
        scene: P("statCards", "te-1014", {
          cards: [
            { big: "\xA71014", label: "step-up in basis at death \u2014 the lifetime gain is erased for income tax", tone: "gold" }
          ],
          source: "IRC \xA71014"
        })
      },
      {
        vo: "Which creates the central trade-off of post-2025 planning: Gift an appreciated asset into an irrevocable trust today, and you remove future appreciation from your estate \u2014 but the heirs generally inherit your original cost basis.",
        pauseAfter: 600,
        scene: P("balanceScale", "te-scale", {
          side: "left",
          headline: "Gift now",
          sub: "freeze the value \xB7 remove growth from the estate \xB7 heirs keep your low basis"
        })
      },
      {
        vo: "Hold a low-basis asset until death, and the gain disappears. For a family with, say, decades-old concentrated stock, gifting the wrong asset into the wrong trust can trade a tax they no longer owe for a tax their children will absolutely owe.",
        pauseAfter: 550,
        scene: P("balanceScale", "te-scale", {
          side: "right",
          headline: "Hold until death",
          sub: "keep the step-up \xB7 the gain is erased \xB7 but you stay in the taxable estate"
        })
      },
      {
        vo: "That is what an unfinished technical plan looks like in 2026: structures built for the pre-2025 war.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "te-war", {
          lines: ["Structures built for the pre-2025 war \u2014", "that is an unfinished technical plan."]
        })
      },
      {
        vo: "Consequence two: \u201Cpermanent\u201D in tax law means \u201Cuntil Congress says otherwise.\u201D Proposals to cut the exemption back to three-and-a-half million with rates up to sixty-five percent are live in the Senate.",
        pauseAfter: 550,
        scene: P("statCards", "te-rollback", {
          cards: [
            { big: "$3.5M", label: "proposed rollback exemption \u2014 live in the Senate", tone: "down" },
            { big: "65%", label: "proposed top rate \u2014 up from 40%", tone: "down" }
          ],
          source: "For the 99.5% Act / Sanders proposals \u2014 proposed, not law"
        })
      },
      {
        vo: "I\u2019m not predicting they pass \u2014 the probability is genuinely uncertain. But a plan that only works under today\u2019s law is not a finished plan. It\u2019s a bet.",
        pauseAfter: 650,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "te-bet", {
          lines: ["A plan that only works under today\u2019s law", "is not a finished plan.", "It is a bet."]
        })
      },
      {
        vo: "And the federal exemption is not the only tax. Twelve states and DC levy their own estate taxes. Oregon\u2019s exemption is one million dollars. Massachusetts: two million. New York applies a cliff \u2014 exceed the exemption by five percent and the entire estate is taxed, not just the excess.",
        pauseAfter: 600,
        scene: P("stateMap", "te-map", {
          states: [
            { code: "OR", label: "OR \xB7 $1M exemption", tone: "down" },
            { code: "MA", label: "MA \xB7 $2M", tone: "down" },
            { code: "NY", label: "NY \xB7 5% cliff \u2014 the entire estate is taxed", tone: "down" },
            { code: "WA", label: "WA \xB7 own estate tax", tone: "down" }
          ],
          caption: "12 states + DC levy their own estate tax",
          source: "Tax Foundation \xB7 Estate and Inheritance Taxes by State (2026)"
        })
      },
      {
        vo: "A thirty-million-dollar family in Manhattan has a very different problem than the same family in Miami. If your plan doesn\u2019t name your state\u2019s regime, it\u2019s unfinished.",
        pauseAfter: 600,
        scene: P("host", "te-regime", {
          kicker: "STATE LAW DOES NOT FOLLOW FEDERAL LAW",
          headline: "Manhattan \u2260 Miami",
          sub: "if the plan doesn\u2019t name your state\u2019s regime, it\u2019s unfinished"
        })
      },
      {
        vo: "Now the toolkit \u2014 three structures, each with its real price.",
        pauseAfter: 550,
        scene: P("host", "te-toolkit", {
          stage: "shelf",
          entrance: "walk",
          gesture: "count1",
          kicker: "THE TOOLKIT",
          headline: "Three structures,",
          sub: "each with its real price"
        })
      },
      {
        vo: "The SLAT \u2014 Spousal Lifetime Access Trust. One spouse gifts assets into an irrevocable trust for the benefit of the other spouse and descendants. You use the lifetime exemption, freeze the value, remove future growth from the estate \u2014 and the beneficiary spouse keeps indirect access. It\u2019s the workhorse of married UHNW planning.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", {
          col: 0,
          what: "One spouse gifts into an irrevocable trust; the beneficiary spouse keeps indirect access. The workhorse of married UHNW planning."
        })
      },
      {
        vo: "The price, and there are three. First: no step-up in basis on the gifted assets \u2014 the trade-off we just covered. Second: divorce or the premature death of the beneficiary spouse can sever your access to the money entirely. You have made an irrevocable gift to a trust built around a marriage. Marriages end; mortality is certain.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", { col: 0, price: true })
      },
      {
        vo: "Third: if both spouses create mirror-image SLATs for each other, the IRS can invoke the reciprocal trust doctrine \u2014 a 1969 Supreme Court case, Estate of Grace \u2014 and uncross the trusts, pulling both back into the estates. Competent drafting differentiates trustees, terms, and funding dates. But if your two SLATs were signed on the same day with identical terms, ask your attorney about that this week.",
        pauseAfter: 600,
        scene: P("quoteCard", "te-grace", {
          kicker: "RECIPROCAL TRUST DOCTRINE",
          lines: ["Mirror-image SLATs can be uncrossed \u2014", "both pulled back into the estates.", "Drafting must differentiate trustees, terms, funding."],
          icon: "quote",
          source: "United States v. Estate of Grace, 395 U.S. 316 (1969)"
        })
      },
      {
        vo: "The GRAT \u2014 Grantor Retained Annuity Trust. You transfer an asset, take back annuity payments for a fixed term, and whatever grows above an IRS-assumed interest rate passes to your heirs gift-tax-free. It\u2019s a bet on outperformance, and the hurdle is the Section 7520 rate \u2014 which, as of November 2026, sits at six point two percent.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", {
          col: 1,
          what: "Transfer an asset, take back annuity payments; growth above the \xA77520 rate passes gift-tax-free.",
          chip: { big: "6.2%", label: "\xA77520 hurdle \xB7 November 2026" }
        })
      },
      {
        vo: "The price. If the asset doesn\u2019t beat the hurdle, the GRAT returns everything to you and you\u2019ve paid setup costs for nothing \u2014 a failed GRAT is a zero, not a catastrophe, which is the honest upside. But if you die during the term, the assets snap back into your taxable estate and the strategy is defeated. And the remainder that passes to heirs carries no step-up.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", { col: 1, price: true })
      },
      {
        vo: "In a six-percent-rate environment, a GRAT on an index fund is a weak bet; a GRAT on a pre-IPO position or a rapidly appreciating private business is where the math can work. Practitioners also debate whether GRATs are being overused at all \u2014 the National Association of Estate Planners has published exactly that challenge. Structure follows the asset, not the fashion.",
        pauseAfter: 600,
        scene: P("host", "te-gratnote", {
          kicker: "THE HONEST READ",
          headline: "Structure follows the asset,",
          sub: "not the fashion \u2014 NAEPC has published exactly that challenge"
        })
      },
      {
        vo: "The DAPT \u2014 Domestic Asset Protection Trust. An irrevocable trust in a state like Alaska, Nevada, South Dakota, or Wyoming that lets you be a discretionary beneficiary while shielding assets from future creditors. For physicians, executives, and business owners with liability exposure, it\u2019s genuinely useful \u2014 proactively, before any claim exists.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", {
          col: 2,
          what: "An irrevocable trust (AK \xB7 NV \xB7 SD \xB7 WY) where you stay a discretionary beneficiary, shielded from future creditors \u2014 proactively."
        })
      },
      {
        vo: "The price: a DAPT is only as strong as the court that respects it. In In re Huber, a 2013 case, a Washington bankruptcy court applied Washington law, disregarded the debtor\u2019s Alaska trust, and voided the transfers. A DAPT is a deterrent and a negotiating position \u2014 not a force field.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", { col: 2, price: true })
      },
      {
        vo: "And transfers made after a claim arises can be attacked as fraudulent conveyances. If someone sells you a DAPT as bulletproof, they\u2019re selling, not advising.",
        pauseAfter: 550,
        scene: P("host", "te-daptprice", {
          gesture: "shrug",
          kicker: "THE HONEST READ",
          headline: "Not a force field \u2014",
          sub: "a deterrent and a negotiating position"
        })
      },
      {
        vo: "Notice the pattern across all three tools: every structure buys protection with a trade-off \u2014 basis, access, mortality, or jurisdictional risk.",
        pauseAfter: 550,
        scene: P("trioColumns", "te-tools", { summary: true })
      },
      {
        vo: "The unfinished plan collects structures. The finished plan prices them. And none of this is do-it-yourself \u2014 this is precisely the territory where a qualified estate attorney earns their fee, several times over.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "te-price", {
          lines: ["The unfinished plan collects structures.", "The finished plan prices them."]
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT V — THE REVIEW RHYTHM  [13:30 – 14:20]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "rhythm",
    title: "The review rhythm",
    beats: [
      {
        vo: "Quick, because the data answers it cleanly. How often should a plan be reviewed?",
        pauseAfter: 500,
        scene: P("host", "re-lead", {
          stage: "shelf",
          entrance: "walk",
          gesture: "present",
          kicker: "ACT V \xB7 MAINTENANCE",
          headline: "How often is \u201Cdone\u201D?"
        })
      },
      {
        vo: "BNY: more than half of respondents had not reviewed their plan with an advisor in the past year; about a quarter hadn\u2019t updated it in three years or more.",
        pauseAfter: 550,
        scene: P("barsCompare", "re-bny", {
          title: "The review gap \xB7 BNY 2026",
          bars: [
            { label: "had NOT reviewed with an advisor in the past year", value: 52, big: ">50%", tone: "down" },
            { label: "hadn\u2019t updated the plan in 3+ years", value: 24, big: "~25%", tone: "down" }
          ],
          yMax: 100,
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "Bernstein\u2019s more confident cohort: fifty-three percent reviewed within the past year, nearly ninety percent within five. And the most common trigger for review wasn\u2019t death, divorce, or a tax change \u2014 it was simply the routine planning cycle. Forty-one percent. A calendar entry.",
        pauseAfter: 600,
        scene: P("barsCompare", "re-bernstein", {
          title: "The confident cohort\u2019s rhythm \xB7 Bernstein",
          bars: [
            { label: "reviewed within the past year", value: 53, tone: "gold" },
            { label: "reviewed within five years", value: 90, tone: "gold" },
            { label: "the #1 review trigger: the routine planning cycle", value: 41, tag: "A CALENDAR ENTRY", tone: "neutral" }
          ],
          yMax: 100,
          source: "Bernstein (Jul 2026)"
        })
      },
      {
        vo: "The professional standard that emerges: review annually with your advisory team, and immediately on any trigger event \u2014 a birth, death, marriage, divorce, sale of a business, a move between states, or a change in tax law.",
        pauseAfter: 550,
        scene: P("host", "re-standard", {
          kicker: "THE PROFESSIONAL STANDARD",
          headline: "Annually \u2014 and on every trigger event",
          sub: "birth \xB7 death \xB7 marriage \xB7 divorce \xB7 a sale \xB7 a move \xB7 a law change"
        })
      },
      {
        vo: "A plan is not a monument. It\u2019s software. It ships updates.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("stampCard", "re-software", {
          stamp: "IT SHIPS UPDATES",
          tone: "gold",
          sub: "a plan is not a monument \u2014 it is software"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT VI — THE SCORECARD (SAVE THIS SEGMENT)  [14:20 – 16:10]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "score",
    title: "The five-layer scorecard",
    beats: [
      {
        vo: "So here is the five-layer test. This is the save-worthy part of the video \u2014 run your own plan against it, or better, run it with your attorney. A plan is finished when all five layers are true:",
        pauseAfter: 600,
        scene: P("scorecard", "sc-five", { focus: -1 })
      },
      {
        vo: "Layer one \u2014 Documents. Will, powers of attorney, healthcare directives, and the right trusts \u2014 current, signed, and funded. Remember: forty-four percent titling completion in the BNY data. An unfunded trust is an empty container.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 0 })
      },
      {
        vo: "Layer two \u2014 People. Every heir who will receive significant assets has had real, staged exposure to financial decisions before the transfer. Not a surprise. An apprenticeship.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 1 })
      },
      {
        vo: "Layer three \u2014 Governance. Someone can name who decides what after you\u2019re gone: trustees, successors, the family council if you have one, and a dispute mechanism that isn\u2019t \u201Clitigate.\u201D",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 2 })
      },
      {
        vo: "Layer four \u2014 Tax architecture. Every structure is priced against its trade-off: basis step-up versus estate inclusion, your state\u2019s estate tax, flexibility provisions \u2014 powers of appointment, decanting authority \u2014 so the plan can adapt when the law changes. Because it will.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 3 })
      },
      {
        vo: "Layer five \u2014 Rhythm. A review happened in the last twelve months, and the next one is already on the calendar.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 4 })
      },
      {
        vo: "If you scored five for five, you are statistically rare \u2014 and you should verify that with counsel rather than take a YouTube video\u2019s word for it, including this one.",
        pauseAfter: 550,
        scene: P("host", "sc-fivefive", {
          kicker: "AFTER THE SCORECARD",
          headline: "Five for five? Verify it \u2014",
          sub: "with counsel, not with a YouTube video. Including this one."
        })
      },
      {
        vo: "If you scored three or four, you now know the name of your gap, which means it\u2019s a solvable problem. And if the honest score is lower \u2014 you\u2019re not behind. You\u2019re in the majority of BNY\u2019s five hundred and one. The difference between you and them, as of the next ten minutes, is that you know.",
        pauseAfter: 700,
        scene: P("host", "sc-know", {
          gesture: "warm",
          kicker: "THE POINT",
          headline: "Now you know the name of your gap.",
          sub: "a named gap is a solvable problem"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // CLOSE + CTA  [16:10 – 17:00]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "close",
    title: "Kept by removing ambiguity",
    beats: [
      {
        vo: "Let\u2019s return to where we started. Sixty-seven percent confident; fifty-three percent unfinished.",
        pauseAfter: 550,
        scene: P("twinNumbers", "cl-reprise", { phase: "reprise" })
      },
      {
        vo: "The gap between those numbers is not closed by another document. It\u2019s closed by preparing people, installing governance, pricing your structures honestly, and reviewing on a rhythm.",
        pauseAfter: 550,
        scene: P("host", "cl-bridge", {
          gesture: "present",
          kicker: "THE CLOSING ARGUMENT",
          headline: "Not closed by another document \u2014",
          sub: "people \xB7 governance \xB7 priced structures \xB7 rhythm"
        })
      },
      {
        vo: "Wealth is created by taking risk. It is kept by removing ambiguity.",
        pauseAfter: 800,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "cl-kept", {
          lines: ["Wealth is created by taking risk.", "It is kept by removing ambiguity."]
        })
      },
      {
        vo: "Three things before you go.",
        pauseAfter: 500,
        scene: P("takeaways", "cl-three", { focus: -1 })
      },
      {
        vo: "One \u2014 save this video and run the five-layer scorecard with your estate attorney. Everything discussed here is educational; your facts, your state, and your family are unique, and the execution requires qualified legal counsel.",
        pauseAfter: 550,
        scene: P("takeaways", "cl-three", {
          focus: 0,
          title: "Run the scorecard with your attorney",
          points: ["save this video", "your facts, your state, your family are unique", "the execution requires qualified legal counsel"]
        })
      },
      {
        vo: "Two \u2014 in the comments, tell me which layer your family is weakest on: documents, people, governance, tax architecture, or rhythm. I read them, and the patterns in your answers shape what I research next.",
        pauseAfter: 550,
        scene: P("commentPrompt", "cl-ask", {
          question: "Which layer is your family weakest on?",
          sub: "documents \xB7 people \xB7 governance \xB7 tax architecture \xB7 rhythm"
        })
      },
      {
        vo: "Three \u2014 if you know a family with a beautiful binder and no operating system, send them this video. It\u2019s a more useful gift than most things money buys.",
        pauseAfter: 550,
        scene: P("takeaways", "cl-three", {
          focus: 2,
          title: "Send it to the family with the binder",
          points: ["a beautiful binder and no operating system", "a more useful gift than most things money buys"]
        })
      },
      {
        vo: "And if this is the level of research you want applied to the money questions that actually matter at the top of the market \u2014 sourced, both sides, no hype \u2014 subscribe. That\u2019s the standard every video on this channel is held to.",
        pauseAfter: 500,
        scene: P("host", "cl-sub", {
          stage: "desk",
          gesture: "close",
          expression: "warm",
          kicker: "THE STANDARD",
          headline: "Sourced. Both sides. No hype.",
          sub: "that is the standard every video on this channel is held to"
        })
      },
      {
        vo: "Every source is linked in the description \u2014 including the full BNY and Bernstein reports, the CFA Institute analysis, and every case cited.",
        pauseAfter: 400,
        scene: P("endScreen", "cl-end", {})
      }
    ]
  }
];

// src/lib/engine/scene-props.ts
var PROP_DRAWS = /* @__PURE__ */ new Set();
function notePropDraw(prop) {
  PROP_DRAWS.add(prop);
}

// src/lib/engine/stickman-v2.ts
var D2R2 = Math.PI / 180;
var FIG_BB = { on: false, minX: 0, maxX: 0, minY: 0, maxY: 0 };
function bbReset() {
  FIG_BB.on = true;
  FIG_BB.minX = 1e9;
  FIG_BB.maxX = -1e9;
  FIG_BB.minY = 1e9;
  FIG_BB.maxY = -1e9;
}
function bbTouch(x, y, pad = 0) {
  if (!FIG_BB.on) return;
  if (x - pad < FIG_BB.minX) FIG_BB.minX = x - pad;
  if (x + pad > FIG_BB.maxX) FIG_BB.maxX = x + pad;
  if (y - pad < FIG_BB.minY) FIG_BB.minY = y - pad;
  if (y + pad > FIG_BB.maxY) FIG_BB.maxY = y + pad;
}
var OUTFIT = { tee: "#2E3A54", vest: "#C9A25E", trouser: "#1B2434" };
var lerp2 = (a, b, t) => a + (b - a) * t;
function armIk(sx, sy, tx, ty, lenU, lenL, bend) {
  const dx = tx - sx;
  const dy = ty - sy;
  const d = Math.max(12, Math.min(lenU + lenL - 2, Math.hypot(dx, dy)));
  const base2 = Math.atan2(dx, dy);
  const cosA = Math.max(-1, Math.min(1, (lenU * lenU + d * d - lenL * lenL) / (2 * lenU * d)));
  const A = Math.acos(cosA);
  const aU = base2 + bend * A;
  const ex = sx + Math.sin(aU) * lenU;
  const ey = sy + Math.cos(aU) * lenU;
  const aL = Math.atan2(tx - ex, ty - ey);
  return { aU: aU * 180 / Math.PI, aL: aL * 180 / Math.PI };
}
var VISIEME_BY_FIRST_LETTER = {
  b: "A",
  m: "A",
  p: "A",
  // bilabial (closed)
  k: "B",
  s: "B",
  t: "B",
  g: "B",
  z: "B",
  c: "B",
  // velar/alveolar (slightly open)
  e: "C",
  a: "C",
  // front vowel (open)
  f: "D",
  v: "D",
  // labiodental (wide)
  o: "E",
  // rounded back (OW)
  u: "F",
  w: "F",
  // rounded high (UW)
  i: "H",
  y: "H"
  // open back (AH)
};
function visemeAt(t, wordTimes, words) {
  let activeIdx = -1;
  let lastIdx = -1;
  for (let i = 0; i < wordTimes.length; i++) {
    if (wordTimes[i] <= t && t < wordTimes[i] + 280) activeIdx = i;
    if (wordTimes[i] + 280 <= t) lastIdx = i;
    if (wordTimes[i] > t + 50) break;
  }
  const idx = activeIdx >= 0 ? activeIdx : lastIdx >= 0 && t - (wordTimes[lastIdx] + 280) < 400 ? lastIdx : -1;
  if (idx < 0 || idx >= words.length) return "X";
  const w = words[idx].toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return "X";
  if (w.startsWith("th")) return "G";
  if (w.startsWith("sh") || w.startsWith("ch")) return "B";
  if (w.startsWith("oo")) return "F";
  const v = VISIEME_BY_FIRST_LETTER[w[0]];
  return v ?? "X";
}
function drawMouthV2(ctx, eyeDX, smile, talk, jawX = 1, col = "#20262F", bigFace = false, viseme = "X") {
  jawX = Math.min(jawX, 1.25);
  const wFloor = bigFace ? 13 : 9;
  const mouthCavity = (cx, cy, rw, rh) => {
    ctx.fillStyle = "rgba(28,22,16,0.32)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + rh * 0.18, rw * 0.62, rh * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(PALETTE.down, 0.26);
    ctx.beginPath();
    ctx.ellipse(cx, cy + rh * 0.42, rw * 0.44, rh * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const mx = eyeDX * 0.6;
  ctx.lineCap = "round";
  ctx.strokeStyle = col;
  if (viseme !== "X" && talk > 0.15) {
    const w = Math.max(wFloor, 6 + talk * 4);
    const h = (2.5 + talk * 4.5) * jawX;
    switch (viseme) {
      case "A":
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(mx - w * 0.7, 15);
        ctx.lineTo(mx + w * 0.7, 15);
        ctx.stroke();
        return;
      case "C":
      // wide-open register (EH)
      case "H": {
        const rw = w * (viseme === "H" ? 0.9 : 1);
        const rh = h * (viseme === "H" ? 1.05 : 0.8) * jawX;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(mx, 15, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        mouthCavity(mx, 15, rw, rh);
        ctx.fillStyle = "#FDFCF8";
        ctx.beginPath();
        ctx.ellipse(mx, 15 - rh * 0.32, rw * 0.55, rh * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      case "E":
      // round-O register (OW)
      case "F": {
        const rw = w * (viseme === "E" ? 0.6 : 0.45);
        const rh = h * (viseme === "E" ? 1.06 : 0.5) * jawX;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(mx, 15, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        if (viseme === "E") {
          mouthCavity(mx, 15, rw, rh);
          ctx.fillStyle = "#FDFCF8";
          ctx.beginPath();
          ctx.ellipse(mx, 15 - rh * 0.35, rw * 0.55, rh * 0.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }
      // B / D / G — the small-open slot register (one shape; G keeps its
      // single teeth bar — the only viseme-specific detail that survives
      // the transcode)
      // B4 RE-SPEC (Visual Quality Audit §3.1 — THE CURL-MOUTH): the G
      // teeth bar rendered as a white worm across the dark slot below hero
      // scales — the "bug on the face" read. The bar is a hero-scale detail
      // only: below bigFace the slot runs clean.
      default: {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(mx, 15, w * 0.75, h * 0.4 * jawX, 0, 0, Math.PI * 2);
        ctx.fill();
        if (viseme === "G" && bigFace) {
          ctx.fillStyle = "#FDFCF8";
          ctx.fillRect(mx - w * 0.55, 13.8, w * 1.1, 2.5);
        }
        return;
      }
    }
  }
  if (talk > 0.85) {
    const w = Math.min(wFloor + 1, 7 + (talk - 0.85) * 6);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(mx, 15, w, w * 0.85 * jawX, 0, 0, Math.PI * 2);
    ctx.fill();
    mouthCavity(mx, 15, w, w * 0.85 * jawX);
    ctx.fillStyle = "#FDFCF8";
    ctx.beginPath();
    ctx.ellipse(mx, 15 - w * 0.38 * jawX, w * 0.5, w * 0.18 * jawX, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (talk > 0.55) {
    const w = Math.max(wFloor, 7.5 + talk * 3);
    const h = (4.5 + (talk - 0.55) * 9) * jawX;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(mx, 15, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    mouthCavity(mx, 15, w, h);
    ctx.fillStyle = "#FDFCF8";
    ctx.beginPath();
    ctx.ellipse(mx, 15 - h * 0.42, w * 0.55, h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (talk > 0.18) {
    const w = Math.max(wFloor - 1, 6 + talk * 4);
    const h = (3 + talk * 5.5) * jawX;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(mx, 15, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    mouthCavity(mx, 15, w, h);
    ctx.fillStyle = "#FDFCF8";
    ctx.beginPath();
    ctx.ellipse(mx, 15 - h * 0.45, w * 0.55, h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (smile > 0.05) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-9 + mx, 13);
    ctx.quadraticCurveTo(mx, 14 + smile * 11, 9 + mx, 13);
    ctx.quadraticCurveTo(mx, 16.5 + smile * 3, -9 + mx, 13);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-8.5 + mx, 13.6);
    ctx.quadraticCurveTo(mx, 16.2, 8.5 + mx, 13.6);
    ctx.quadraticCurveTo(mx, 17.6, -8.5 + mx, 13.6);
    ctx.closePath();
    ctx.fill();
  }
}
var BOIL_MS = 100;
var boilT = -1;
var boilJoint = 0;
var boilFast = false;
var boilRigScale = 1;
var BOIL_CAP_PX = 4;
function boilReset(t, fast = false, rigScale = 1) {
  boilT = t;
  boilJoint = 0;
  boilFast = fast;
  boilRigScale = Math.max(0.5, rigScale);
  lineTexReset();
}
function boilOff() {
  if (boilT < 0) return { dx: 0, dy: 0 };
  const mod = boilFast ? 2 : 3;
  const capPx = boilRigScale >= 2 ? 6 : BOIL_CAP_PX;
  const amp = (boilFast ? 0.5 : 1) * Math.min(AMP.boilPx, capPx / boilRigScale);
  const phase = Math.floor(boilT / BOIL_MS) % mod;
  const j = boilJoint++;
  const stroke = j >> 1;
  const sx = (hash01(stroke * 13.71 + phase * 7.7) - 0.5) * amp * 1.2;
  const sy = (hash01(stroke * 29.7 + phase * 11.3 + 5) - 0.5) * amp * 1.2;
  const vx = (hash01(j * 17.31 + phase * 3.1) - 0.5) * amp * 0.5;
  const vy = (hash01(j * 29.7 + phase * 5.9 + 5) - 0.5) * amp * 0.5;
  return { dx: sx + vx, dy: sy + vy };
}
var LINE_TEX_VARIATIONS = [0.92, 0.96, 1, 1.04, 1.08, 0.98];
function lineTexScale(jointIdx) {
  if (boilT < 0) return 1;
  const phase = Math.floor(boilT / BOIL_MS);
  const idx = ((jointIdx >> 1) * 7 + phase) % LINE_TEX_VARIATIONS.length;
  return LINE_TEX_VARIATIONS[(idx + LINE_TEX_VARIATIONS.length) % LINE_TEX_VARIATIONS.length];
}
var lineTexJoint = 0;
function lineTexReset() {
  lineTexJoint = 0;
}
function lineTexNext() {
  return lineTexScale(lineTexJoint++);
}
function taper(ctx, x, y, ex, ey, w0, w1, col) {
  drawnBone(ctx, x, y, ex, ey, w0, w1, col, 0);
}
function drawnBone(ctx, x, y, ex, ey, w0, w1, col, bow) {
  const SEG = 14;
  const mx = (x + ex) / 2, my = (y + ey) / 2;
  const dx = ex - x, dy = ey - y;
  const L = Math.hypot(dx, dy) || 1;
  const cx = mx + -dy / L * bow, cy = my + dx / L * bow;
  const qx = [], qy = [], tx = [], ty = [], ww = [];
  for (let i = 0; i <= SEG; i++) {
    const k = i / SEG;
    const ax = lerp2(x, cx, k), ay = lerp2(y, cy, k);
    const bx = lerp2(cx, ex, k), by = lerp2(cy, ey, k);
    const px = lerp2(ax, bx, k), py = lerp2(ay, by, k);
    const dax = 2 * (cx - x), day = 2 * (cy - y);
    const dbx = 2 * (ex - cx), dby = 2 * (ey - cy);
    const vx = lerp2(dax, dbx, k), vy = lerp2(day, dby, k);
    const vl = Math.hypot(vx, vy) || 1;
    qx.push(px);
    qy.push(py);
    tx.push(vx / vl);
    ty.push(vy / vl);
    ww.push(Math.max(lerp2(w0, w1, k), 0.5));
  }
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i <= SEG; i++) {
    const nx = -ty[i], ny = tx[i], hw = ww[i] / 2;
    const lx = qx[i] + nx * hw, ly = qy[i] + ny * hw;
    if (i === 0) ctx.moveTo(lx, ly);
    else ctx.lineTo(lx, ly);
  }
  const endA = Math.atan2(ty[SEG], tx[SEG]);
  ctx.arc(qx[SEG], qy[SEG], ww[SEG] / 2, endA + Math.PI / 2, endA - Math.PI / 2, true);
  for (let i = SEG; i >= 0; i--) {
    const nx = -ty[i], ny = tx[i], hw = ww[i] / 2;
    ctx.lineTo(qx[i] - nx * hw, qy[i] - ny * hw);
  }
  const startA = Math.atan2(ty[0], tx[0]);
  ctx.arc(x, y, ww[0] / 2, startA - Math.PI / 2, startA + Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
}
function limb2(ctx, x, y, aUpper, aLower, lenU, lenL, w0, wJ, w1, col, lift = 0, jointK = 1) {
  const mx = x + Math.sin(aUpper * D2R2) * lenU;
  const my = y + Math.cos(aUpper * D2R2) * lenU;
  let ex = mx + Math.sin(aLower * D2R2) * lenL;
  let ey = my + Math.cos(aLower * D2R2) * lenL - lift;
  const b1 = boilOff();
  const b2 = boilOff();
  const jx = mx + b1.dx, jy = my + b1.dy;
  ex += b2.dx;
  ey += b2.dy;
  const t0 = lineTexNext();
  const t1 = lineTexNext();
  const v1x = jx - x, v1y = jy - y, v2x = ex - jx, v2y = ey - jy;
  const L1 = Math.hypot(v1x, v1y) || 1, L2 = Math.hypot(v2x, v2y) || 1;
  const rawBend = Math.min(1, Math.abs((v1x * v2y - v1y * v2x) / (L1 * L2)));
  const bend = Math.min(1, Math.max(0.25, rawBend));
  const BOW = Math.max(2.8 * bend, 1.5);
  const n1x = -v1y / L1, n1y = v1x / L1;
  const side1 = n1x * v2x + n1y * v2y < 0 ? 1 : -1;
  const n2x = -v2y / L2, n2y = v2x / L2;
  const side2 = n2x * v1x + n2y * v1y < 0 ? 1 : -1;
  drawnBone(ctx, x, y, jx, jy, w0 * t0, wJ * t0, col, side1 * BOW);
  drawnBone(ctx, jx, jy, ex, ey, wJ * t1, w1 * t1, col, side2 * BOW);
  const inner = hexLerp(col, PALETTE.gold, 0.35);
  const ls1 = n1x * 0.7 + n1y * -0.7 >= 0 ? 1 : -1;
  const ls2 = n2x * 0.7 + n2y * -0.7 >= 0 ? 1 : -1;
  drawnBone(
    ctx,
    x + n1x * ls1 * w0 * t0 * 0.15,
    y + n1y * ls1 * w0 * t0 * 0.15,
    jx + n1x * ls1 * wJ * t0 * 0.15,
    jy + n1y * ls1 * wJ * t0 * 0.15,
    w0 * t0 * 0.55,
    wJ * t0 * 0.32,
    inner,
    side1 * BOW * 0.85
  );
  drawnBone(
    ctx,
    jx + n2x * ls2 * wJ * t1 * 0.15,
    jy + n2y * ls2 * wJ * t1 * 0.15,
    ex + n2x * ls2 * w1 * t1 * 0.15,
    ey + n2y * ls2 * w1 * t1 * 0.15,
    wJ * t1 * 0.55,
    w1 * t1 * 0.25,
    inner,
    side2 * BOW * 0.85
  );
  if (rawBend > 0.45) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(jx, jy, wJ * 0.42 * jointK, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(ex, ey, w1 * 0.46 * t1, 0, Math.PI * 2);
  ctx.fill();
  return { ex, ey };
}
function rrSub(ctx, x, y, w, h, r) {
  if (w < 10 || h < 10) {
    ctx.rect(x, y, w, h);
    ctx.closePath();
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function handGlyph(ctx, x, y, forearmAngle, s, col, rigScale = 1, mode = void 0, grip = 1) {
  const HAND_SCALE = 0.72;
  s *= HAND_SCALE;
  const a = forearmAngle * D2R2;
  s = Math.max(s, 24 / Math.max(0.5, rigScale));
  if (mode === "palm") {
    mode = "point";
  }
  if (mode === "grip") {
    mode = rigScale >= 1 ? "open" : "fist";
  }
  if (!mode && rigScale >= 1) {
    mode = "open";
  }
  if (mode === "count1" && rigScale >= 1) {
    mode = "pinch";
  }
  if (mode === "fist" || mode === "count1" || mode === "count2" || mode === "count3") {
    const n = mode === "fist" ? 0 : Number(mode.slice(5));
    ctx.save();
    ctx.translate(x + Math.sin(a) * s * 0.1, y + Math.cos(a) * s * 0.1);
    ctx.rotate(a);
    ctx.beginPath();
    roundRect(ctx, -s * 0.42, -s * 0.34, s * 0.56, s * 0.7, s * 0.26);
    if (rigScale >= 1.25) {
      for (const fy of [-0.32, -0.115, 0.09, 0.295]) {
        rrSub(ctx, s * 0.05, fy * s, s * 0.46, Math.max(s * 0.13, 5), s * 0.055);
      }
    }
    ctx.restore();
    for (let f = 0; f < n; f++) {
      const off = (f - (n - 1) / 2) * 0.34 * grip;
      const fa = a + off;
      const bx = x + Math.sin(a) * s * 0.14, by = y + Math.cos(a) * s * 0.14;
      const ex = x + Math.sin(fa) * s * 1.04, ey = y + Math.cos(fa) * s * 1.04;
      const px2 = Math.sin(fa + Math.PI / 2), py2 = Math.cos(fa + Math.PI / 2);
      const w0 = s * 0.34, w1 = s * 0.15, dx = Math.sin(fa), dy = Math.cos(fa);
      ctx.moveTo(bx - px2 * w0 / 2, by - py2 * w0 / 2);
      ctx.lineTo(ex - px2 * w1 / 2, ey - py2 * w1 / 2);
      ctx.quadraticCurveTo(ex + dx * w1 * 0.7, ey + dy * w1 * 0.7, ex + px2 * w1 / 2, ey + py2 * w1 / 2);
      ctx.lineTo(bx + px2 * w0 / 2, by + py2 * w0 / 2);
      ctx.closePath();
    }
    ctx.fillStyle = col;
    ctx.fill();
    taper(
      ctx,
      x + Math.sin(a) * s * 0.06,
      y + Math.cos(a) * s * 0.06,
      x + Math.sin(a + 1.15) * s * 0.52,
      y + Math.cos(a + 1.15) * s * 0.52,
      s * 0.28,
      s * 0.15,
      col
    );
    return;
  }
  if (mode === "point") {
    const tipW = Math.max(s * 0.16, 16);
    const distW = Math.max(s * 0.27, 15.5);
    const proxW = Math.max(s * 0.36, 17);
    const knX = x + Math.sin(a) * s * 0.8, knY = y + Math.cos(a) * s * 0.8;
    const tiX = x + Math.sin(a) * s * 1.48, tiY = y + Math.cos(a) * s * 1.48;
    taper(
      ctx,
      x + Math.sin(a) * s * 0.06,
      y + Math.cos(a) * s * 0.06,
      knX,
      knY,
      proxW,
      distW,
      col
    );
    taper(ctx, knX, knY, tiX, tiY, distW, tipW, col);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(knX, knY, s * 0.185, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x + Math.sin(a) * s * 0.36, y + Math.cos(a) * s * 0.36);
    ctx.rotate(a);
    ctx.beginPath();
    roundRect(ctx, -s * 0.62, -s * 0.44, s * 0.84, s * 0.9, s * 0.4);
    if (rigScale >= 1.25) {
      for (const fy of [-0.33, -0.15, 0.03]) {
        rrSub(ctx, s * 0.02, fy * s, s * 0.44, s * 0.13, s * 0.055);
      }
    }
    ctx.restore();
    {
      const fa = a + 1.05;
      const bx = x + Math.sin(a) * s * 0.36, by = y + Math.cos(a) * s * 0.36;
      const ex = x + Math.sin(fa) * s * 0.78, ey = y + Math.cos(fa) * s * 0.78;
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(ex + Math.sin(a) * s * 0.18, ey + Math.cos(a) * s * 0.18, ex, ey);
      ctx.quadraticCurveTo(
        x + Math.sin(a) * s * 0.28 + Math.sin(a + Math.PI / 2) * s * 0.32,
        y + Math.cos(a) * s * 0.28 + Math.cos(a + Math.PI / 2) * s * 0.32,
        bx,
        by
      );
      ctx.closePath();
    }
    ctx.fillStyle = col;
    ctx.fill();
    return;
  }
  if (mode === "open") {
    const fa = a;
    const pxn = Math.sin(fa + Math.PI / 2), pyn = Math.cos(fa + Math.PI / 2);
    const hs = Math.max(s, 24 / 1.04);
    ctx.save();
    ctx.translate(x + Math.sin(fa) * hs * 0.3, y + Math.cos(fa) * hs * 0.3);
    ctx.rotate(fa);
    ctx.fillStyle = col;
    ctx.beginPath();
    roundRect(ctx, -hs * 0.52, -hs * 0.4, hs * 1.04, hs * 0.82, hs * 0.32);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    const fingerN = rigScale < 1.6 ? 3 : 4;
    for (let f = 0; f < fingerN; f++) {
      const off = (f - (fingerN - 1) / 2) * 0.2 * grip;
      const ffa = fa + off;
      const bx = x + Math.sin(fa) * hs * 0.48 + pxn * off * hs * 1.1;
      const by = y + Math.cos(fa) * hs * 0.48 + pyn * off * hs * 1.1;
      const ex = x + Math.sin(ffa) * hs * 1.1, ey = y + Math.cos(ffa) * hs * 1.1;
      const px2 = Math.sin(ffa + Math.PI / 2), py2 = Math.cos(ffa + Math.PI / 2);
      const w0 = Math.min(7, Math.max(hs * 0.19, 5)), w1 = Math.min(4.5, Math.max(hs * 0.13, 3.2)), dx2 = Math.sin(ffa), dy2 = Math.cos(ffa);
      ctx.moveTo(bx - px2 * w0, by - py2 * w0);
      ctx.lineTo(ex - px2 * w1, ey - py2 * w1);
      ctx.quadraticCurveTo(ex + dx2 * w1 * 0.9, ey + dy2 * w1 * 0.9, ex + px2 * w1, ey + py2 * w1);
      ctx.lineTo(bx + px2 * w0, by + py2 * w0);
      ctx.closePath();
    }
    ctx.fillStyle = col;
    ctx.fill();
    taper(
      ctx,
      x + Math.sin(fa) * hs * 0.14,
      y + Math.cos(fa) * hs * 0.14,
      x + Math.sin(fa + 1.1) * hs * 0.72,
      y + Math.cos(fa + 1.1) * hs * 0.72,
      hs * 0.26,
      hs * 0.14,
      col
    );
    return;
  }
  if (mode === "pinch") {
    const fa = a;
    ctx.save();
    ctx.translate(x + Math.sin(fa) * s * 0.08, y + Math.cos(fa) * s * 0.08);
    ctx.rotate(fa);
    ctx.fillStyle = col;
    ctx.beginPath();
    roundRect(ctx, -s * 0.4, -s * 0.34, s * 0.62, s * 0.7, s * 0.26);
    if (rigScale >= 1.25) {
      for (const fy of [-0.2, -0.02, 0.16]) {
        rrSub(ctx, s * 0.02, fy * s, s * 0.4, s * 0.13, s * 0.05);
      }
    }
    ctx.fill();
    ctx.restore();
    taper(
      ctx,
      x + Math.sin(fa) * s * 0.18,
      y + Math.cos(fa) * s * 0.18,
      x + Math.sin(fa) * s * 0.86,
      y + Math.cos(fa) * s * 0.86,
      s * 0.22,
      s * 0.13,
      col
    );
    const tx = x + Math.sin(fa) * s * 0.98, ty = y + Math.cos(fa) * s * 0.98;
    ctx.strokeStyle = col;
    ctx.lineWidth = s * 0.13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(tx, ty, s * 0.16, s * 0.19, fa, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  ctx.save();
  ctx.translate(x + Math.sin(a) * s * 0.4, y + Math.cos(a) * s * 0.4);
  ctx.rotate(a);
  ctx.beginPath();
  roundRect(ctx, -s * 0.65, -s * 0.46, s * 1.3, s * 0.98, s * 0.44);
  ctx.restore();
  if (rigScale >= 1.25) {
    const fxc = x + Math.sin(a) * s * 0.58, fyc = y + Math.cos(a) * s * 0.58;
    const pxs = Math.sin(a + Math.PI / 2), pys = Math.cos(a + Math.PI / 2);
    for (const f of [-1, 0, 1]) {
      const sx = fxc + pxs * f * 0.28 * s, sy = fyc + pys * f * 0.28 * s;
      const fr = s * 0.15;
      ctx.moveTo(sx + Math.sin(a) * s * 0.14 + fr, sy + Math.cos(a) * s * 0.14);
      ctx.arc(sx + Math.sin(a) * s * 0.14, sy + Math.cos(a) * s * 0.14, fr, 0, Math.PI * 2);
    }
  }
  {
    const fa = a + 1.05;
    const bx = x + Math.sin(a) * s * 0.4, by = y + Math.cos(a) * s * 0.4;
    const ex = x + Math.sin(fa) * s * 0.78, ey = y + Math.cos(fa) * s * 0.78;
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(ex + Math.sin(a) * s * 0.18, ey + Math.cos(a) * s * 0.18, ex, ey);
    ctx.quadraticCurveTo(
      x + Math.sin(a) * s * 0.3 + Math.sin(a + Math.PI / 2) * s * 0.32,
      y + Math.cos(a) * s * 0.3 + Math.cos(a + Math.PI / 2) * s * 0.32,
      bx,
      by
    );
    ctx.closePath();
  }
  ctx.fillStyle = col;
  ctx.fill();
  return;
}
function followChain(t, seed, anchor, restDir, seg1, seg2, gravX, gravY, damp = 0.9) {
  const DT = 60, STEPS = 8;
  const t0 = t - DT * STEPS;
  const a0 = anchor(t0);
  let n1 = { x: a0.x + restDir.x * seg1, y: a0.y + restDir.y * seg1 };
  let n2 = { x: n1.x + restDir.x * seg2, y: n1.y + restDir.y * seg2 };
  let o1x = n1.x, o1y = n1.y, o2x = n2.x, o2y = n2.y;
  for (let i = 0; i < STEPS; i++) {
    const a = anchor(t0 + (i + 1) * DT);
    const n1x = n1.x + (n1.x - o1x) * damp + gravX * DT * DT;
    const n1y = n1.y + (n1.y - o1y) * damp + gravY * DT * DT;
    const n2x = n2.x + (n2.x - o2x) * damp + gravX * DT * DT;
    const n2y = n2.y + (n2.y - o2y) * damp + gravY * DT * DT;
    o1x = n1.x;
    o1y = n1.y;
    n1 = { x: n1x, y: n1y };
    o2x = n2.x;
    o2y = n2.y;
    n2 = { x: n2x, y: n2y };
    for (let it = 0; it < 2; it++) {
      let dx = n1.x - a.x, dy = n1.y - a.y;
      let dl = Math.hypot(dx, dy) || 1e-6;
      n1.x = a.x + dx / dl * seg1;
      n1.y = a.y + dy / dl * seg1;
      dx = n2.x - n1.x;
      dy = n2.y - n1.y;
      dl = Math.hypot(dx, dy) || 1e-6;
      const c = (dl - seg2) / dl * 0.5;
      n2.x -= dx * c;
      n2.y -= dy * c;
    }
  }
  return [n1, n2];
}
function scarfTail(ctx, x0, y0, wave, colTop, colUnder, t = 0, seed = 0, walkMul = 1, talkMul = 1) {
  const anchor = (ti) => ({
    x: x0 + Math.sin(ti / 700 + seed) * 7 * walkMul,
    y: y0 + Math.sin(ti / 240 + seed * 2) * 3 * talkMul + (walkMul > 1 ? Math.sin(ti / 140) * 2.5 : 0)
  });
  const rl = Math.hypot(14, 5);
  const [fp, tp] = followChain(t, seed, anchor, { x: -14 / rl, y: 5 / rl }, 17, 14, -2e-4, 11e-4, 0.86);
  const fxp = fp.x, fyp = fp.y;
  const ex = tp.x, ey = tp.y;
  taper(ctx, x0, y0, fxp, fyp, 8.5, 6, colUnder);
  taper(ctx, fxp, fyp, ex, ey, 6, 3.8, colUnder);
  taper(ctx, x0, y0, fxp, fyp, 7.2, 5, colTop);
  taper(ctx, fxp, fyp, ex, ey, 5, 3.2, colTop);
  ctx.strokeStyle = rgba(colUnder, 0.85);
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(fxp - 3, fyp - 1.2);
  ctx.lineTo(fxp + 3, fyp + 1.2);
  ctx.stroke();
}
function groundShadowV2(ctx, cx, groundY, scale, skewX = 0, rot = 0) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);
  if (rot !== 0) ctx.rotate(rot);
  const g = ctx.createRadialGradient(-4 + skewX, 4, 6, -4 + skewX, 4, 88);
  g.addColorStop(0, rgba(PALETTE.shadow, 0.52));
  g.addColorStop(0.5, rgba(PALETTE.shadow, 0.17));
  g.addColorStop(1, rgba(PALETTE.shadow, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(-4 + skewX, 7, 86, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.shadow, 0.68);
  ctx.lineWidth = 4.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-40, 10);
  ctx.lineTo(40, 10);
  ctx.stroke();
  ctx.restore();
}
function drawStickmanV2(ctx, cx0, groundY0, scale, t, r, seed = 0) {
  const pose0 = r.pose;
  const alpha = r.alpha ?? 1;
  if (alpha <= 1e-3) return;
  bbReset();
  const isSubject = r.subject === true;
  boilReset(t, (r.smear ?? 0) > 0.45, scale);
  let squash = r.squash ?? 0;
  let stretch = Math.min(1, r.stretch ?? 0);
  if (r.walkPhase !== void 0 && r.squash === void 0) {
    const cyc = (r.walkPhase % 1 + 1) % 1;
    const strikePulse = (ph) => {
      const d = ((cyc - ph) % 1 + 1) % 1;
      return d < 0.18 ? Math.exp(-(d / 0.18) * 4) : 0;
    };
    squash = Math.max(strikePulse(0.18), strikePulse(0.68)) * 0.16;
    stretch = Math.max(strikePulse(0.45), strikePulse(0.95)) * 0.1;
  }
  const jaw2x = r.jaw2x ?? 1;
  let cx = cx0;
  let groundY = groundY0;
  if (r.parallax) {
    const pAmt = r.parallaxAmt ?? 0.4;
    cx += camState.dx * pAmt;
    groundY += camState.dy * pAmt;
  }
  if (r.contact) {
    const REACH = 1 * scale * 180 * 0.62;
    const shSceneX0 = cx + (r.flip ? -1 : 1) * 4 * scale;
    const shSceneY0 = groundY - 180 * scale;
    const pdx = r.contact.x - shSceneX0;
    const pdy = r.contact.y - shSceneY0;
    const pdist = Math.hypot(pdx, pdy) || 1;
    if (pdist > REACH) {
      const pull = (pdist - REACH) / pdist;
      const shift = pdx / pdist * (pdist - REACH) * 0.85;
      const maxShift = REACH * 0.35;
      cx += Math.max(-maxShift, Math.min(maxShift, shift));
    }
    void pdy;
  }
  if (r.hostBody) {
    const envHalf = r.contact ? 56 : 88;
    registerRect(
      `hostBody@${Math.round(cx)},${Math.round(groundY)}`,
      cx - 40 * scale,
      groundY - 161 * scale,
      80 * scale,
      43 * scale,
      "host"
    );
    registerRect(
      `hostBodyDome@${Math.round(cx)},${Math.round(groundY)}`,
      cx - 26 * scale,
      groundY - 211 * scale,
      52 * scale,
      50 * scale,
      "host"
    );
    registerRect(
      `hostBodyApex@${Math.round(cx)},${Math.round(groundY)}`,
      cx - 17 * scale,
      groundY - 241 * scale,
      34 * scale,
      30 * scale,
      "host"
    );
    if (cx > envHalf * scale + 2) {
      registerRect(
        `hostBodyHip@${Math.round(cx)},${Math.round(groundY)}`,
        cx - envHalf * scale,
        groundY - 118 * scale,
        envHalf * 2 * scale,
        142 * scale,
        "host"
      );
    }
    const feetHalf = r.walkPhase !== void 0 ? 80 : r.contact ? 70 : 48;
    registerRect(
      `stickman@${Math.round(cx)},${Math.round(groundY)}`,
      cx - feetHalf * scale,
      groundY - 12 * scale,
      feetHalf * 2 * scale,
      37 * scale,
      "host"
    );
  } else {
    registerRect(
      `stickman@${Math.round(cx)},${Math.round(groundY)}`,
      cx - 122 * scale,
      groundY - 12 * scale,
      244 * scale,
      48 * scale
    );
  }
  const phase = r.phase ?? "all";
  const drawFar = phase === "far" || phase === "all";
  const drawRest = phase === "rest" || phase === "all";
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, groundY);
  const walkAmp = Math.min(1.4, Math.max(1, 1 + Math.max(0, 1.4 - scale) * 0.75));
  if (squash > 1e-3) ctx.scale(1 + 0.15 * squash * walkAmp, 1 - 0.18 * squash * walkAmp);
  else if (squash < -1e-3) ctx.scale(1 - 0.09 * -squash * walkAmp, 1 + 0.11 * -squash * walkAmp);
  if (stretch > 1e-3) ctx.scale(1 - 0.05 * stretch * walkAmp, 1 + 0.06 * stretch * walkAmp);
  ctx.scale(r.flip ? -scale : scale, scale);
  ctx.rotate(Math.sin(t / 2400 + seed * 1.7) * 4e-3);
  const idleClock = t / 7200 + seed * 0.61;
  const idlePhase = idleClock % 1;
  const idleIdx = Math.floor(idleClock);
  const stanceDir = idleIdx % 2 === 0 ? 1 : -1;
  let idleK;
  if (idlePhase < 0.58) idleK = 1;
  else if (idlePhase < 0.65) idleK = 1 - easeInOutSine((idlePhase - 0.58) / 0.07);
  else if (idlePhase < 0.95) idleK = 0;
  else idleK = easeInOutSine((idlePhase - 0.95) / 0.05);
  const holdK = idleIdx % 3 === 2 ? 0.8 : 1;
  const weight = stanceDir * AMP.weightShift * idleK * holdK;
  const counter = stanceDir * idleK * holdK;
  ctx.translate(weight, 0);
  ctx.rotate(Math.sin(t / 6200 + seed * 0.9) * 3e-3);
  const grip = 1 + 0.16 * Math.sin(t / 3100 + seed * 2.1);
  const pose = {
    ...pose0,
    lAU: pose0.lAU - counter * AMP.shoulderCounterDeg,
    rAU: pose0.rAU + counter * AMP.shoulderCounterDeg,
    // A7 FIX (100-JUDGE PANEL REPORT §2.1 — THE RE-SETTLE): the head and
    // torso RE-SETTLE after every accent — a small counter-lean under the
    // gesture's smear (the strike's follow-through the report names). The
    // body answers the accent instead of returning to the same pose two
    // seconds running. Pure function of the rig's own smear term.
    lean: (pose0.lean ?? 0) - (r.smear ?? 0) * 1.5
  };
  const hipT = (pose.pelvisTilt ?? 0) * D2R2;
  const shT = (pose.shoulderTilt ?? 0) * D2R2;
  const U_LEG = 50, L_LEG = 46, TORSO = 84, U_ARM = 58, L_ARM = 54;
  const pelvisY = -U_LEG - L_LEG + pose.rootY;
  const hipRise = Math.sin(hipT) * 6.5;
  const hipLX = -6 * Math.cos(hipT), hipRX = 6 * Math.cos(hipT);
  const hipLY = pelvisY + hipRise, hipRY = pelvisY - hipRise;
  const leanR2 = pose.lean * D2R2 + hipT * 0.5;
  const leanR = leanR2;
  const neckX = Math.sin(leanR2) * TORSO;
  const neckY = (hipLY + hipRY) / 2 - Math.cos(leanR2) * TORSO;
  if ((r.shadow ?? 1) > 0 && drawFar) groundShadowV2(ctx, 0, 0, 1, r.shadowSkew ?? 0, r.shadowRot ?? 0);
  const ink = PALETTE.ink;
  const inkDark = "#20262F";
  const farInk = ink;
  const shoeWedge = (f, col, rotDeg = 0) => {
    ctx.save();
    ctx.translate(f.ex, f.ey - 4);
    ctx.rotate(rotDeg * D2R2);
    ctx.scale(scale < 1.4 ? 0.74 : 0.85, scale < 1.4 ? 0.74 : 0.85);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-8.5, -3.2);
    ctx.quadraticCurveTo(-11.5, 2, -8.2, 6.4);
    ctx.lineTo(15.5, 7.6);
    ctx.quadraticCurveTo(22.5, 7.4, 24.2, 4.6);
    ctx.quadraticCurveTo(24.8, 1.6, 19.5, 0.6);
    ctx.quadraticCurveTo(6, -1.8, -8.5, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.white, 0.92);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7.2, 4.4);
    ctx.quadraticCurveTo(7.4, 5.8, 21.2, 4.2);
    ctx.stroke();
    ctx.strokeStyle = rgba(PALETTE.shadow, 0.9);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8.2, 7);
    ctx.quadraticCurveTo(7.4, 8, 22.4, 6);
    ctx.stroke();
    ctx.restore();
  };
  let farFoot = null;
  let farHandRef = null;
  const prof = r.variant === "prof";
  const worker = r.variant === "worker";
  const regT = easeInOutSine(clamp01((scale - 1.2) / 1));
  const blendTaper = (w, h) => [w[0] + (h[0] - w[0]) * regT, w[1] + (h[1] - w[1]) * regT, w[2] + (h[2] - w[2]) * regT];
  const IKr = {
    armNear: blendTaper(INK_WORKING.armNear, INK.armNear),
    armFar: blendTaper(INK_WORKING.armFar, INK.armFar),
    legNear: blendTaper(INK_WORKING.legNear, INK.legNear),
    legFar: blendTaper(INK_WORKING.legFar, INK.legFar)
  };
  if (drawFar) {
    ctx.save();
    ctx.globalAlpha = alpha;
    farFoot = limb2(ctx, hipLX, hipLY, pose.lLU, pose.lLL, U_LEG, L_LEG, IKr.legFar[0], IKr.legFar[1], IKr.legFar[2], farInk, pose.lLift ?? 0, 1.14);
    if (farFoot) bbTouch(farFoot.ex, farFoot.ey, 24);
    const counterSmear = (r.smear ?? 0) * 0.4;
    const farAU = pose.lAU + counterSmear * 8;
    const farAL = pose.lAL - counterSmear * 12;
    const farHand = limb2(ctx, neckX - 4 + Math.sin(shT) * -4, neckY + 3 + Math.sin(shT) * 9 - (pose.shoulderDrop ?? 0) * 0.6, farAU, farAL, U_ARM, L_ARM, IKr.armFar[0], IKr.armFar[1], IKr.armFar[2], farInk, 0, 0.92);
    farHandRef = farHand;
    bbTouch(farHand.ex, farHand.ey, 18);
    handGlyph(ctx, farHand.ex, farHand.ey, farAL, 15, farInk, scale, pose.lHand, grip);
    shoeWedge(farFoot, farInk, pose.lToe ?? 0);
    ctx.restore();
  }
  if (!drawRest) {
    ctx.restore();
    ctx.restore();
    return;
  }
  const nearFoot = limb2(ctx, hipRX, hipRY, pose.rLU, pose.rLL, U_LEG, L_LEG, IKr.legNear[0], IKr.legNear[1], IKr.legNear[2], ink, pose.rLift ?? 0, 1.14);
  bbTouch(nearFoot.ex, nearFoot.ey, 24);
  shoeWedge(nearFoot, ink, pose.rToe ?? 0);
  if ((r.legSmear ?? 0) > 0.12) {
    const lsm = clamp01(r.legSmear ?? 0);
    const aU4 = pose.rLU * D2R2;
    const aL4 = pose.rLL * D2R2;
    const fex = hipRX + Math.sin(aU4) * U_LEG + Math.sin(aL4) * L_LEG;
    const fey = hipRY + Math.cos(aU4) * U_LEG + Math.cos(aL4) * L_LEG - (pose.rLift ?? 0);
    const swingAgo = aL4 - 34 * D2R2 * lsm;
    const fpx = hipRX + Math.sin(aU4) * U_LEG + Math.sin(swingAgo) * L_LEG;
    const fpy = hipRY + Math.cos(aU4) * U_LEG + Math.cos(swingAgo) * L_LEG;
    ctx.save();
    const nxs = -(fey - fpy), nys = fex - fpx;
    const nl = Math.hypot(nxs, nys) || 1;
    for (const k of [-1, 0, 1]) {
      const off = k * 11;
      ctx.globalAlpha = alpha * (k === 0 ? 0.3 : 0.2) * lsm;
      taper(
        ctx,
        fpx + nxs / nl * off,
        fpy + nys / nl * off,
        fex + (fex - fpx) * 0.1 + nxs / nl * off,
        fey + (fey - fpy) * 0.1 + nys / nl * off,
        IKr.legNear[1] * 0.5,
        IKr.legNear[2] * 0.25,
        ink
      );
    }
    ctx.restore();
  }
  if (r.walkPhase !== void 0) {
    for (const c of [0, 0.5]) {
      const age = ((r.walkPhase - c) % 1 + 1) % 1;
      if (age >= 0.12) continue;
      const p = age / 0.12;
      const foot = c === 0 ? nearFoot : farFoot;
      if (!foot) continue;
      for (let k = 0; k < 3; k++) {
        const h = hash01(k * 7.3 + Math.floor(r.walkPhase * 2) * 13.1 + c * 100 + seed);
        const dir = k === 0 ? -1 : k === 1 ? 1 : 0.3;
        ctx.fillStyle = rgba(PALETTE.shadow, 0.25 * (1 - p));
        ctx.beginPath();
        ctx.arc(
          foot.ex + dir * (5 + 16 * p) * (0.5 + h * 0.5),
          foot.ey - 4 - 10 * p * h,
          4 * (1 - p * 0.45),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }
  if (r.scarf !== false && !prof && scale >= 0.9) {
    const talkEnv0 = r.talk ?? 0;
    scarfTail(
      ctx,
      neckX - 3,
      neckY + 2,
      0,
      PALETTE.gold,
      PALETTE.goldDeep,
      // A5 FIX (100-JUDGE PANEL REPORT §2.1 — THE SCARF FLICK): the tail's
      // anchor register now carries the accent strikes — on every gesture
      // smear the cloth flicks visibly (the follow-through the report
      // prescribes), so the brand's one cloth element answers the body's
      // emphasis beats instead of riding only the ambient clocks.
      t,
      seed,
      r.walkPhase !== void 0 ? 1.6 : 1,
      1 + talkEnv0 * 1.2 + (r.smear ?? 0) * 2.5
    );
  }
  {
    const tx0 = 0, ty0 = pelvisY + 4, tx1 = neckX, ty1 = neckY;
    const tdx = tx1 - tx0, tdy = ty1 - ty0;
    const tL = Math.hypot(tdx, tdy) || 1;
    const tnx = -tdy / tL, tny = tdx / tL;
    const chestBreathe = 1 + Math.sin(t / 2400 + seed * 3.1) * 0.04;
    const wH = prof ? 20.6 : worker ? 19.4 : 17.7, wW = prof ? 15.3 : worker ? 14.5 : 13;
    const wC = (prof ? 28.3 : worker ? 27 : 26) * chestBreathe, wS = (prof ? 23.6 : worker ? 23 : 22.4) * chestBreathe;
    const rX = (h, w) => tdx * h + tnx * w;
    const rY = (h, w) => ty0 + tdy * h + tny * w;
    const lX = (h, w) => tdx * h - tnx * w;
    const lY = (h, w) => ty0 + tdy * h - tny * w;
    const torsoMass = prof ? ink : worker ? "#8E8266" : OUTFIT.vest;
    ctx.fillStyle = torsoMass;
    ctx.beginPath();
    ctx.moveTo(rX(0, wH), rY(0, wH));
    ctx.quadraticCurveTo(rX(0.25, wH * 0.7), rY(0.25, wH * 0.7), rX(0.45, wW), rY(0.45, wW));
    ctx.quadraticCurveTo(rX(0.6, wW * 1.1), rY(0.6, wW * 1.1), rX(0.75, wC), rY(0.75, wC));
    ctx.quadraticCurveTo(rX(0.9, wC * 0.95), rY(0.9, wC * 0.95), rX(1, wS), rY(1, wS));
    ctx.lineTo(lX(1, wS), lY(1, wS));
    ctx.quadraticCurveTo(lX(0.9, wC * 0.95), lY(0.9, wC * 0.95), lX(0.75, wC), lY(0.75, wC));
    ctx.quadraticCurveTo(lX(0.6, wW * 1.1), lY(0.6, wW * 1.1), lX(0.45, wW), lY(0.45, wW));
    ctx.quadraticCurveTo(lX(0.25, wH * 0.7), lY(0.25, wH * 0.7), lX(0, wH), lY(0, wH));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    if (!prof && !worker) {
      ctx.fillStyle = OUTFIT.vest;
      ctx.beginPath();
      ctx.moveTo(rX(0.28, wW * 0.9), rY(0.28, wW * 0.9));
      ctx.quadraticCurveTo(rX(0.62, wW * 0.96), rY(0.62, wW * 0.96), rX(0.75, wC * 0.82), rY(0.75, wC * 0.82));
      ctx.quadraticCurveTo(rX(0.9, wC * 0.8), rY(0.9, wC * 0.8), rX(0.98, wS * 0.78), rY(0.98, wS * 0.78));
      ctx.lineTo(lX(0.98, wS * 0.78), lY(0.98, wS * 0.78));
      ctx.quadraticCurveTo(lX(0.9, wC * 0.8), lY(0.9, wC * 0.8), lX(0.75, wC * 0.82), lY(0.75, wC * 0.82));
      ctx.quadraticCurveTo(lX(0.62, wW * 0.96), lY(0.62, wW * 0.96), lX(0.28, wW * 0.9), lY(0.28, wW * 0.9));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      if (scale >= 2.2) {
        const kx = rX(0.74, 0), ky = rY(0.74, 0);
        const u = 4.2;
        ctx.strokeStyle = rgba(OUTFIT.tee, 0.85);
        ctx.lineWidth = 1.7;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.beginPath();
        ctx.moveTo(kx, ky - u);
        ctx.lineTo(kx, ky + u);
        ctx.moveTo(kx - u * 0.8, ky - u);
        ctx.lineTo(kx + u * 0.8, ky - u);
        ctx.moveTo(kx - u * 0.95, ky + u);
        ctx.lineTo(kx + u * 0.95, ky + u);
        ctx.stroke();
      }
      ctx.fillStyle = OUTFIT.tee;
      ctx.beginPath();
      ctx.moveTo(rX(0.97, wS * 0.34), rY(0.97, wS * 0.34));
      ctx.lineTo(rX(0.62, 0), rY(0.62, 0));
      ctx.lineTo(lX(0.97, wS * 0.34), lY(0.97, wS * 0.34));
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = prof || worker ? torsoMass : OUTFIT.vest;
    ctx.beginPath();
    ctx.arc(rX(0.92, wS * 0.6), rY(0.92, wS * 0.6), wS * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lX(0.92, wS * 0.6), lY(0.92, wS * 0.6), wS * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = prof || worker ? torsoMass : OUTFIT.trouser;
    ctx.beginPath();
    ctx.ellipse(tx0 + tdx * 0.08, ty0 + tdy * 0.08, wH * 1.1, wH * 0.45, Math.atan2(tdx, -tdy), 0, Math.PI * 2);
    ctx.fill();
    if (!prof) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lX(0.045, wH * 0.86), lY(0.045, wH * 0.86));
      ctx.lineTo(rX(0.045, wH * 0.86), rY(0.045, wH * 0.86));
      ctx.stroke();
    }
  }
  if (r.scarf !== false && prof) {
    const bandY = pelvisY - TORSO * 0.55;
    const bandW = INK.torso[0] * 0.9 + 8;
    ctx.save();
    ctx.translate(neckX * 0.5, bandY);
    ctx.rotate(leanR2);
    ctx.fillStyle = rgba(PALETTE.gold, 0.75);
    ctx.beginPath();
    ctx.moveTo(-bandW, -6);
    ctx.lineTo(bandW, -6);
    ctx.lineTo(bandW * 0.85, 6);
    ctx.lineTo(-bandW * 0.85, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(PALETTE.goldDeep, 0.5);
    ctx.fillRect(-bandW * 0.85, 4, bandW * 1.7, 2);
    ctx.restore();
  }
  if (r.scarf !== false) {
    taper(ctx, neckX - 4, neckY + 1, neckX - 13, neckY + 13, 7, 3.5, ink);
    taper(ctx, neckX + 4, neckY + 1, neckX + 13, neckY + 13, 7, 3.5, ink);
  }
  if (r.scarf !== false) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.ellipse(neckX, neckY + 10, 10, 6.5, leanR * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(neckX, neckY + 10, 10, 6.5, leanR * 0.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, neckX - 10, neckY + 1, 20, 9, 4.5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = 2;
    roundRect(ctx, neckX - 10, neckY + 1, 20, 9, 4.5);
    ctx.stroke();
  }
  const surpriseT = clamp01(((pose.browRaise ?? 0) - 0.55) / 0.45);
  const concernedT = clamp01(((pose.browAngle ?? 0) - 8) / 12);
  const exprDrop = concernedT * 6 - surpriseT * 5;
  const shDrop = (pose.shoulderDrop ?? 0) + exprDrop;
  if (r.contact && r.walkPhase === void 0) {
    const shX2 = neckX + 4 + Math.sin(shT) * 4;
    const shY2 = neckY + 3 - Math.sin(shT) * 9 + shDrop;
    const flipS = r.flip ? -1 : 1;
    const tLx = (r.contact.x - cx) / scale * flipS;
    const tLy = (r.contact.y - groundY) / scale;
    const NATURAL = (U_ARM + L_ARM) * 0.94;
    const rigDist = Math.hypot(tLx - shX2, tLy - shY2) || 1;
    let tLx2 = rigDist > NATURAL ? shX2 + (tLx - shX2) / rigDist * NATURAL : tLx;
    let tLy2 = rigDist > NATURAL ? shY2 + (tLy - shY2) / rigDist * NATURAL : tLy;
    const handRaw = r.contact.hand ?? pose.rHand ?? "mitten";
    const handMode = handRaw === "palm" ? "point" : handRaw;
    if (handMode === "point") {
      const sG = Math.max(19, 20 / Math.max(0.5, scale));
      const pull = Math.min(sG * 1.48 - 6 / scale, Math.max(0, rigDist - 14));
      const dxA = tLx2 - shX2, dyA = tLy2 - shY2;
      const dA = Math.hypot(dxA, dyA) || 1;
      const pulled = Math.max(12, dA - pull);
      tLx2 = shX2 + dxA / dA * pulled;
      tLy2 = shY2 + dyA / dA * pulled;
    }
    const ik = armIk(shX2, shY2, tLx2, tLy2, U_ARM, L_ARM, r.contact.bend ?? 1);
    if (r.contact.easeAt !== void 0) {
      const ep = clamp01((t - r.contact.easeAt) / 480);
      if (ep < 1) {
        const eb = easeOutCubic(ep);
        pose.rAU = lerp2(pose.rAU, ik.aU, eb);
        pose.rAL = lerp2(pose.rAL, ik.aL, eb);
        if (r.contact.hand) pose.rHand = r.contact.hand;
      } else {
        pose.rAU = ik.aU;
        pose.rAL = ik.aL;
        if (r.contact.hand) pose.rHand = r.contact.hand;
      }
    } else {
      pose.rAU = ik.aU;
      pose.rAL = ik.aL;
      if (r.contact.hand) pose.rHand = r.contact.hand;
    }
    const hLx = shX2 + Math.sin(pose.rAU * D2R2) * U_ARM + Math.sin(pose.rAL * D2R2) * L_ARM;
    const hLy = shY2 + Math.cos(pose.rAU * D2R2) * U_ARM + Math.cos(pose.rAL * D2R2) * L_ARM;
    const hsx = cx + flipS * hLx * scale;
    const hsy = groundY + hLy * scale;
    registerRect(
      `contact@${Math.round(hsx)},${Math.round(hsy)}`,
      hsx - 30 * scale,
      hsy - 30 * scale,
      60 * scale,
      60 * scale,
      "contact"
    );
  }
  if (r.pointAt && !r.contact) {
    const shXp = neckX + 4 + Math.sin(shT) * 4;
    const shYp = neckY + 3 - Math.sin(shT) * 9 + shDrop;
    const flipP = r.flip ? -1 : 1;
    const pt = r.pointAt;
    const cl = pt.touch ? -(4 + hash01(seed * 3.7 + 2.1) * 4) : 40 + hash01(seed * 7.31 + 1.7) * 20;
    const shSceneX = cx + flipP * shXp * scale;
    const shSceneY = groundY + shYp * scale;
    const ownAL = pose.rAL * D2R2;
    const ownAU = pose.rAU * D2R2;
    const ownRx = shXp + Math.sin(ownAU) * U_ARM + Math.sin(ownAL) * L_ARM;
    const ownRy = shYp + Math.cos(ownAU) * U_ARM + Math.cos(ownAL) * L_ARM;
    const ownSceneX = cx + flipP * ownRx * scale;
    const ownSceneY = groundY + ownRy * scale;
    const exp = { x: pt.x - cl, y: pt.y - cl, w: pt.w + cl * 2, h: pt.h + cl * 2 };
    const nearOn = (sx2, sy2) => {
      const qx = Math.max(exp.x, Math.min(sx2, exp.x + exp.w));
      const qy = Math.max(exp.y, Math.min(sy2, exp.y + exp.h));
      const insideExp = qx === sx2 && qy === sy2;
      if (!insideExp) return { x: qx, y: qy, inside: false };
      const cxr = pt.x + pt.w / 2;
      const cyr = pt.y + pt.h / 2;
      const dx2 = sx2 - cxr;
      const dy2 = sy2 - cyr;
      const l2 = Math.hypot(dx2, dy2) || 1;
      const exX = Math.abs(dx2 / l2) > 1e-6 ? exp.w / 2 / Math.abs(dx2 / l2) : Infinity;
      const exY = Math.abs(dy2 / l2) > 1e-6 ? exp.h / 2 / Math.abs(dy2 / l2) : Infinity;
      const t2 = Math.min(exX, exY);
      return { x: cxr + dx2 / l2 * t2, y: cyr + dy2 / l2 * t2, inside: true };
    };
    let fire = false;
    if (pt.enforce) {
      const dRect = Math.hypot(
        Math.max(pt.x - ownSceneX, 0, ownSceneX - (pt.x + pt.w)),
        Math.max(pt.y - ownSceneY, 0, ownSceneY - (pt.y + pt.h))
      );
      fire = dRect < cl;
    } else {
      fire = (pt.strength ?? 1) > 0.02;
    }
    if (fire) {
      const target = nearOn(pt.enforce ? ownSceneX : shSceneX, pt.enforce ? ownSceneY : shSceneY);
      const tLxp0 = (target.x - cx) / scale * flipP;
      const tLyp0 = (target.y - groundY) / scale;
      const natP = (U_ARM + L_ARM) * 0.92;
      const dxT = tLxp0 - shXp, dyT = tLyp0 - shYp;
      const distT = Math.hypot(dxT, dyT) || 1;
      const tLxp = distT > natP ? shXp + dxT / distT * natP : tLxp0;
      const tLyp = distT > natP ? shYp + dyT / distT * natP : tLyp0;
      if (distT > natP) {
        const leanDir = (r.flip ? -1 : 1) * Math.sign(dxT || 1);
        pose.lean = (pose.lean ?? 0) + Math.min((distT - natP) * 0.06, 5) * leanDir;
      }
      const handRawP = pt.hand ?? pose.rHand ?? "mitten";
      const handModeP = handRawP === "palm" ? "point" : handRawP;
      let wx = tLxp, wy = tLyp;
      if (pt.touch && handModeP === "point") {
        const sG = Math.max(19, 20 / Math.max(0.5, scale));
        const pull = Math.min(sG * 1.48 - 6 / scale, Math.max(0, distT - 14));
        const dA = Math.hypot(tLxp - shXp, tLyp - shYp) || 1;
        const pulled = Math.max(12, dA - pull);
        wx = shXp + (tLxp - shXp) / dA * pulled;
        wy = shYp + (tLyp - shYp) / dA * pulled;
      }
      const ikP = armIk(shXp, shYp, wx, wy, U_ARM, L_ARM, pt.bend ?? 1);
      const st = pt.enforce ? 1 : pt.strength ?? 1;
      pose.rAU = pose.rAU + (ikP.aU - pose.rAU) * st;
      pose.rAL = pose.rAL + (ikP.aL - pose.rAL) * st;
      if (pt.hand) pose.rHand = pt.hand;
    }
    {
      const aUf = pose.rAU * D2R2;
      const aLf = pose.rAL * D2R2;
      const hfx = shXp + Math.sin(aUf) * U_ARM + Math.sin(aLf) * L_ARM;
      const hfy = shYp + Math.cos(aUf) * U_ARM + Math.cos(aLf) * L_ARM;
      const hsxP = cx + flipP * hfx * scale;
      const hsyP = groundY + hfy * scale;
      registerRect(
        `point@${Math.round(hsxP)},${Math.round(hsyP)}`,
        hsxP - 13 * scale,
        hsyP - 13 * scale,
        26 * scale,
        26 * scale,
        "contact"
      );
    }
  }
  if (r.satchel && scale >= 0.9) {
    notePropDraw("satchel");
    const bagW = 50, bagH = 40;
    const bagX = hipRX + 24, bagY = pelvisY + 30 + Math.sin(t / 2400 + seed * 3.1) * 1.2;
    taper(ctx, neckX - 5, neckY + 8, bagX - bagW * 0.3, bagY - bagH * 0.42, 10.5, 6.5, PALETTE.shadow);
    taper(ctx, neckX - 5, neckY + 8, bagX - bagW * 0.3, bagY - bagH * 0.42, 8.5, 4.8, PALETTE.ink);
    ctx.fillStyle = rgba(PALETTE.shadow, 0.3);
    ctx.beginPath();
    ctx.ellipse(bagX + 3, bagY + bagH / 2 + 7, bagW * 0.52, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(bagX, bagY);
    ctx.rotate((r.walkPhase !== void 0 ? Math.sin(t / 260 + seed) * 0.06 : 0) + (pose.pelvisTilt ?? 0) * 4e-3);
    ctx.fillStyle = "#F6F1E3";
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.4;
    roundRect(ctx, -bagW / 2, -bagH / 2, bagW, bagH, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EFE7D2";
    roundRect(ctx, -bagW / 2 + 1.7, -bagH / 2 + 1.7, bagW - 3.4, bagH * 0.52, 6);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = rgba(PALETTE.ink, 0.75);
    ctx.beginPath();
    ctx.moveTo(-bagW / 2 + 3, -bagH / 2 + bagH * 0.52);
    ctx.lineTo(bagW / 2 - 3, -bagH / 2 + bagH * 0.52);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, -4.5, -bagH / 2 + bagH * 0.52 - 4, 9, 8, 2);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.55);
    ctx.lineWidth = 1.6;
    roundRect(ctx, -4.5, -bagH / 2 + bagH * 0.52 - 4, 9, 8, 2);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, -bagW / 2 + 7, -2, bagW - 14, bagH / 2 - 6, 4);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.4);
    ctx.lineWidth = 1.4;
    roundRect(ctx, -bagW / 2 + 7, -2, bagW - 14, bagH / 2 - 6, 4);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.up;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-bagW / 2 + 13, bagH / 2 - 11);
    ctx.lineTo(-bagW / 2 + 20, bagH / 2 - 19);
    ctx.lineTo(-bagW / 2 + 26, bagH / 2 - 14);
    ctx.lineTo(-bagW / 2 + 34, bagH / 2 - 22);
    ctx.stroke();
    ctx.restore();
  }
  const nearArmCol = ink;
  if ((r.armSmear ?? 0) > 0.12) {
    const asm = clamp01(r.armSmear ?? 0);
    const aU5 = (pose.rAU - 24 * asm) * D2R2;
    const aL5 = (pose.rAL - 26 * asm) * D2R2;
    const shX3 = neckX + 4 + Math.sin(shT) * 4;
    const shY3 = neckY + 3 - Math.sin(shT) * 9 + shDrop;
    const hex = shX3 + Math.sin(pose.rAU * D2R2) * U_ARM + Math.sin((pose.rAU + pose.rAL) * D2R2) * L_ARM;
    const hey = shY3 + Math.cos(pose.rAU * D2R2) * U_ARM + Math.cos((pose.rAU + pose.rAL) * D2R2) * L_ARM;
    const hpX = shX3 + Math.sin(aU5) * U_ARM + Math.sin(aU5 + aL5) * L_ARM;
    const hpY = shY3 + Math.cos(aU5) * U_ARM + Math.cos(aU5 + aL5) * L_ARM;
    ctx.save();
    const nx2 = -(hey - hpY), ny2 = hex - hpX;
    const nl2 = Math.hypot(nx2, ny2) || 1;
    for (const k of [-1, 0, 1]) {
      const off = k * 10;
      ctx.globalAlpha = alpha * (k === 0 ? 0.3 : 0.18) * asm;
      taper(
        ctx,
        hpX + nx2 / nl2 * off,
        hpY + ny2 / nl2 * off,
        hex + (hex - hpX) * 0.12 + nx2 / nl2 * off,
        hey + (hey - hpY) * 0.12 + ny2 / nl2 * off,
        IKr.armNear[1] * 0.5,
        IKr.armNear[2] * 0.25,
        nearArmCol
      );
    }
    ctx.restore();
  }
  const hand = limb2(ctx, neckX + 4 + Math.sin(shT) * 4, neckY + 3 - Math.sin(shT) * 9 + shDrop, pose.rAU, pose.rAL, U_ARM, L_ARM, IKr.armNear[0], IKr.armNear[1], IKr.armNear[2], nearArmCol, 0, 0.92);
  bbTouch(hand.ex, hand.ey, 18);
  if (r.kContact || r.contact) {
    ctx.fillStyle = rgba(PALETTE.shadow, 0.42);
    ctx.beginPath();
    ctx.ellipse(hand.ex, hand.ey, 30, 12, Math.PI / 2 - pose.rAL * D2R2, 0, Math.PI * 2);
    ctx.fill();
  }
  handGlyph(ctx, hand.ex, hand.ey, pose.rAL, r.contact ? 19 : 16, ink, scale, pose.rHand, grip);
  if (pose.rHand && pose.rHand.startsWith("count") && !prof) {
    const aL = pose.rAL * D2R2;
    const sx3 = neckX + 4 + Math.sin(shT) * 4;
    const sy3 = neckY + 3 - Math.sin(shT) * 9 + shDrop;
    const aU3 = pose.rAU * Math.PI / 180;
    const exU = sx3 + Math.sin(aU3) * U_ARM;
    const eyU = sy3 + Math.cos(aU3) * U_ARM;
    const cfx = exU + Math.sin(aL) * L_ARM * 0.3;
    const cfy = eyU + Math.cos(aL) * L_ARM * 0.3;
    ctx.save();
    ctx.translate(cfx, cfy);
    ctx.rotate(aL);
    ctx.fillStyle = "#F7EFD8";
    roundRect(ctx, -6.5, -9, 13, 18, 4);
    ctx.fill();
    ctx.restore();
  }
  if (r.prop === "holdCard") {
    notePropDraw("holdCard");
    ctx.save();
    ctx.translate(hand.ex + 10, hand.ey - 26);
    ctx.rotate(-0.12 + Math.sin(t / 900 + seed) * 0.02);
    ctx.fillStyle = PALETTE.card;
    roundRect(ctx, -4, -30, 52, 64, 7);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -4, -30, 52, 64, 7);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, 4, -20, 36, 14, 4);
    ctx.fill();
    if (r.holdCardData) {
      ctx.font = "700 13px Inter, sans-serif";
      let vSize = 13;
      while (vSize > 8 && ctx.measureText(r.holdCardData.value).width > 40) {
        vSize -= 1;
        ctx.font = `700 ${vSize}px Inter, sans-serif`;
      }
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "left";
      ctx.fillText(r.holdCardData.value, 4, 9);
      ctx.font = "600 6.5px Inter, sans-serif";
      ctx.fillStyle = rgba(PALETTE.inkSoft, 0.9);
      const lab = r.holdCardData.label.length > 20 ? r.holdCardData.label.slice(0, 19) + "..." : r.holdCardData.label;
      ctx.fillText(lab, 4, 22);
    } else {
      ctx.fillStyle = rgba(PALETTE.inkSoft, 0.75);
      roundRect(ctx, 4, 2, 30, 5, 2.5);
      ctx.fill();
      roundRect(ctx, 4, 12, 24, 5, 2.5);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = ink;
    roundRect(ctx, hand.ex + 2, hand.ey - 34, 12, 30, 5);
    ctx.fill();
  }
  if (r.prop === "coinStack") {
    notePropDraw("coinStack");
    const sway = Math.sin(t / 2400 + seed * 3.1) * 1.6;
    for (let c = 0; c < 5; c++) {
      const cy2 = hand.ey - 8 - c * 7.5;
      const cxo = hand.ex + 14 + sway * (c / 4);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.ellipse(cxo, cy2, 13, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  if (r.prop === "thumb") {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hand.ex, hand.ey - 4);
    ctx.lineTo(hand.ex + 3, hand.ey - 24);
    ctx.stroke();
  }
  if (r.prop === "coffee") {
    notePropDraw("coffee");
    ctx.save();
    ctx.translate(hand.ex, hand.ey + 6);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    roundRect(ctx, -14, -12, 28, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17, 4, 9, -Math.PI / 2.2, Math.PI / 2.2);
    ctx.stroke();
    ctx.fillStyle = rgba("#8F6E12", 0.9);
    roundRect(ctx, -10, -9, 20, 6, 3);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.shadow, 0.55);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let s = 0; s < 2; s++) {
      const ph = t / 640 + s * 2.4;
      ctx.beginPath();
      ctx.moveTo(-4 + s * 9, -14);
      ctx.quadraticCurveTo(
        -4 + s * 9 + Math.sin(ph) * 7,
        -26,
        -4 + s * 9 + Math.sin(ph + 1.2) * 9,
        -38
      );
      ctx.stroke();
    }
    ctx.restore();
  }
  if ((r.briefcase || r.lunchbox) && farHandRef) {
    const swing = Math.sin(t / 340 + seed * 2.2) * 0.09;
    ctx.save();
    ctx.translate(farHandRef.ex, farHandRef.ey + 2);
    ctx.rotate(swing);
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    if (r.briefcase) {
      notePropDraw("briefcase");
      ctx.fillStyle = PALETTE.ink;
      roundRect(ctx, -27, -6, 54, 40, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = rgba("#F7EFD8", 0.85);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-27, 9);
      ctx.lineTo(27, 9);
      ctx.stroke();
      ctx.fillStyle = PALETTE.gold;
      roundRect(ctx, -6, 5, 12, 9, 3);
      ctx.fill();
    } else {
      notePropDraw("lunchbox");
      ctx.fillStyle = "#F6F1E3";
      roundRect(ctx, -22, -4, 44, 34, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.down;
      roundRect(ctx, -22, -4, 44, 13, 6);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(0, -6, 10, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = PALETTE.gold;
      roundRect(ctx, -5, 8, 10, 7, 2.5);
      ctx.fill();
    }
    ctx.restore();
  }
  const tiltR = (pose.lean + pose.headTilt) * D2R2;
  const yawR = (pose.headYaw ?? 0) * D2R2;
  const headCX = neckX + Math.sin(tiltR) * (10 + 24);
  const headCY = neckY - Math.cos(tiltR) * (10 + 24);
  bbTouch(headCX, headCY, 31 * (r.faceScale ?? 1) + 6);
  const nod = (r.nod ?? 0) * 11;
  const faceS = r.faceScale ?? 1.1;
  const hostIvory = !r.variant || r.variant === "prof" || r.variant === "worker";
  const headStyle = r.headStyle ?? (hostIvory ? "ivory" : "becker");
  const becker = headStyle === "becker";
  const ivory = headStyle === "ivory";
  const headStroke = becker ? 0 : headStyle === "thin" || ivory ? 9.5 : INK.headStroke;
  ctx.save();
  if (yawR !== 0) {
    ctx.translate(neckX, neckY);
    ctx.rotate(yawR);
    ctx.translate(-neckX, -neckY);
  }
  const neckBreak = Math.min(1, Math.abs(pose.headYaw ?? 0) / AMP.headYawDeg) * 5 * Math.sign((pose.headYaw ?? 0) || 1);
  ctx.translate(headCX + neckBreak, headCY + nod);
  const yawMag = Math.abs((pose.headYaw ?? 0) / AMP.headYawDeg);
  let jawOpen = 0;
  {
    let vmPre = "X";
    if (r.talk && r.talk > 0.15 && r.wordTexts && r.wordTimes) {
      vmPre = visemeAt(r.beatT ?? 0, r.wordTimes ?? [], r.wordTexts ?? []);
    }
    const openShape = vmPre === "C" || vmPre === "E" || vmPre === "F" || vmPre === "H";
    jawOpen = openShape ? clamp01(r.talk ?? 0) : (r.talk ?? 0) > 0.55 ? ((r.talk ?? 0) - 0.55) / 0.45 : 0;
  }
  const HEAD_SHRINK = 0.78;
  ctx.scale(faceS * HEAD_SHRINK * (1 - 0.12 * yawMag) * (1 + jawOpen * 0.04), faceS * HEAD_SHRINK * (1 - jawOpen * 0.04));
  ctx.rotate(tiltR * 0.6 + yawR * 0.45);
  ctx.fillStyle = rgba(PALETTE.shadow, 0.1);
  ctx.beginPath();
  ctx.ellipse(-4, 4, 35, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = becker ? inkDark : "#F6F1E3";
  ctx.strokeStyle = inkDark;
  ctx.lineWidth = headStroke === 0 ? 0 : 4.5 / (scale * faceS * HEAD_SHRINK);
  const hb = boilOff();
  const headTex = headStroke > 0 ? lineTexNext() : 1;
  ctx.beginPath();
  ctx.ellipse(hb.dx, -1 + hb.dy, 35, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9 + hb.dx, 37 + hb.dy);
  ctx.quadraticCurveTo(hb.dx, 46 + hb.dy, 9 + hb.dx, 37 + hb.dy);
  ctx.fill();
  if (prof) {
    ctx.fillStyle = becker ? scale < 1 ? "#F7EFD8" : "#FFFFFF" : inkDark;
    ctx.beginPath();
    ctx.ellipse(hb.dx, 33, 15.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-13 + hb.dx, 30 + hb.dy);
    ctx.quadraticCurveTo(hb.dx, 50 + hb.dy, 13 + hb.dx, 30 + hb.dy);
    ctx.fill();
  }
  if (headStroke > 0) {
    ctx.lineWidth = 4.5 / (scale * faceS * HEAD_SHRINK) * headTex;
    ctx.beginPath();
    ctx.ellipse(hb.dx, -1 + hb.dy, 35, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!worker) {
    const tuftAnchor = (ti) => ({
      x: -1 + Math.sin(ti / 460 + seed) * (r.talk ?? 0) * 1.2,
      y: -26 + Math.sin(ti / 300 + seed * 1.7) * ((r.talk ?? 0) * 1.4 + (r.walkPhase !== void 0 ? 0.9 : 0))
    });
    const [tn1r, tn2r] = followChain(t, seed, tuftAnchor, { x: -0.1, y: -0.995 }, 10, 8, 0, 6e-4, 0.9);
    const tn1 = { x: tn1r.x, y: Math.min(tn1r.y, -22) };
    const tn2 = { x: Math.max(Math.min(tn2r.x, 6), -14), y: Math.min(tn2r.y, -17) };
    const cr = scale < 1.5 ? 1.32 : 1;
    ctx.fillStyle = inkDark;
    ctx.beginPath();
    ctx.moveTo(-13 * cr, -26 * cr);
    ctx.quadraticCurveTo(tn1.x * cr, tn1.y * cr, tn2.x * cr, tn2.y * cr);
    ctx.quadraticCurveTo(tn2.x * 0.35 * cr, tn2.y * 0.55 * cr, -4 * cr, -30 * cr);
    ctx.quadraticCurveTo(-10 * cr, -33 * cr, -13 * cr, -26 * cr);
    ctx.closePath();
    ctx.fill();
  }
  if (worker) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -1, 35, 42, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = inkDark;
    ctx.beginPath();
    ctx.ellipse(0, -27, 35, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba("#F7EFD8", 0.9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -27, 35, 24, 0, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
    const brimDir = (r.look ?? 0) >= 0 ? 1 : -1;
    ctx.fillStyle = inkDark;
    ctx.save();
    ctx.translate(brimDir * 6, -23);
    ctx.rotate(brimDir * -0.08);
    roundRect(ctx, brimDir > 0 ? 0 : -26, -5, 26, 10, 4);
    ctx.fill();
    ctx.restore();
  }
  if (!becker) {
    ctx.strokeStyle = rgba(inkDark, 0.5);
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(4.5, -1.5);
    ctx.quadraticCurveTo(9.5, 5, 5.5, 9.5);
    ctx.stroke();
    ctx.fillStyle = rgba(inkDark, 0.28);
    ctx.beginPath();
    ctx.ellipse(3.5, 10.5, 3.2, 2.1, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  {
    if (!ivory) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -1, 35, 42, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = "#F7EFD8";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(0, -1, 35 - 1.8, 42 - 1.8, 0, -Math.PI * 0.52, -Math.PI * 0.02);
      ctx.stroke();
      ctx.restore();
    }
  }
  const lookBase = clamp01((r.look ?? 0) * 0.5 + 0.5) * 2 - 1;
  const look = clamp(lookBase + Math.sin(t / 7400 + seed * 1.4) * 0.15, -1, 1);
  const eyeDX = look * 7;
  const bt = (t + seed * 700) % 4200;
  let closed = 0;
  if (bt < 60) closed = 0.5 * (1 - Math.cos(bt / 60 * Math.PI));
  else if (bt < 90) closed = 1;
  else if (bt < 150) closed = 0.5 * (1 + Math.cos((bt - 90) / 60 * Math.PI));
  closed = Math.max(closed, pose.blinkT ?? 0);
  const blink = 1 - closed * 0.88;
  const surprise = clamp01((pose.browRaise - 0.55) / 0.45);
  const concerned = clamp01((pose.browAngle - 8) / 12);
  const squint = clamp01((0.35 - pose.browRaise) / 0.35) * clamp01(pose.smile) * 0.45;
  const lid = Math.max(concerned * 0.5, squint);
  const eyeOpen = blink * (1 - lid);
  const eyeSL = pose.eyeL ?? 1;
  const eyeSR = pose.eyeR ?? 1;
  const headXform = scale * faceS * HEAD_SHRINK;
  const featureFloor = (screenPx) => screenPx / headXform;
  const eyeR = Math.max(5.2, featureFloor(9.1), scale >= 0.9 ? 8.4 : 0);
  const smallHead = scale < 1;
  const faceInk = smallHead ? "#39445A" : "#FFFFFF";
  const beckerEyeR = Math.max(smallHead ? 7.5 : 8.5, featureFloor(11.5));
  const scleraR = Math.max(5.5, featureFloor(6.2), scale >= 0.9 ? 7.4 : 0);
  const lensR = Math.max(9, featureFloor(6.5), Math.min(scleraR * 1.18, scleraR + 2.5));
  const ivoryPupR = Math.max(3.9, featureFloor(4.9), scleraR * 0.64);
  if (becker) {
    ctx.fillStyle = faceInk;
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, beckerEyeR * eyeSL, beckerEyeR * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, beckerEyeR * eyeSR, beckerEyeR * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = inkDark;
    const pupR = Math.max(3.8 * (1 + surprise * 0.28), featureFloor(5));
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, pupR * eyeSL, pupR * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, pupR * eyeSR, pupR * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (ivory) {
    const surSclera = scleraR * (1 + surprise * 0.12);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, surSclera * eyeSL, surSclera * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, surSclera * eyeSR, surSclera * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = inkDark;
    const pup = Math.min(ivoryPupR * (1 + surprise * 0.1), surSclera * (0.74 - 0.14 * surprise));
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, pup * eyeSL, pup * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, pup * eyeSR, pup * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-14 + eyeDX - pup * 0.38, -6 - pup * 0.42, Math.max(1.5, pup * 0.18), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14 + eyeDX + pup * 0.38, -6 - pup * 0.42, Math.max(1.5, pup * 0.18), 0, Math.PI * 2);
    ctx.fill();
  } else if (pose.browRaise > 0.55) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, eyeR * 1.19 * eyeSL, eyeR * 1.19 * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, eyeR * 1.19 * eyeSR, eyeR * 1.19 * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = inkDark;
    const pupR = 4.4 * (1 + surprise * 0.28);
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, pupR * eyeSL, pupR * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, pupR * eyeSR, pupR * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = inkDark;
    ctx.beginPath();
    ctx.ellipse(-14 + eyeDX, -6, eyeR * eyeSL, eyeR * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(14 + eyeDX, -6, eyeR * eyeSR, eyeR * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lid > 0.08 && !becker) {
    ctx.strokeStyle = inkDark;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    const lidY = -6 - 5.2 * (1 - lid);
    ctx.beginPath();
    ctx.moveTo(-19 + eyeDX, lidY);
    ctx.lineTo(-7.5 + eyeDX, lidY - 1.5);
    ctx.moveTo(7.5 + eyeDX, lidY - 1.5);
    ctx.lineTo(19 + eyeDX, lidY);
    ctx.stroke();
  }
  if (!becker && scale >= 1.4) {
    ctx.strokeStyle = rgba(inkDark, 0.45);
    ctx.lineWidth = Math.max(1.8, featureFloor(2.6));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(eyeDX * 0.35, 2);
    ctx.quadraticCurveTo(eyeDX * 0.35 + 2.2, 8, eyeDX * 0.35 - 0.8, 11.5);
    ctx.stroke();
  }
  const browEmo = surprise - concerned;
  const drawBrow = (dir) => {
    const bRaise = pose.browRaise * AMP.browTravelPx;
    const bAng = pose.browAngle * D2R2;
    const x0 = dir * (8 + eyeDX), x1 = dir * (24 + eyeDX);
    const lift = (ivory ? 3.2 : 0) + 2;
    const y0 = -15.5 - lift - bRaise - dir * Math.tan(bAng) * 4.5;
    const y1 = -13.5 - lift - bRaise + dir * Math.tan(bAng) * 4.5;
    ctx.strokeStyle = becker ? faceInk : inkDark;
    ctx.lineWidth = Math.max(smallHead ? 4.2 : 4.6, featureFloor(4.6), scale >= 1.5 ? 5 : 0);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 12 * browEmo, x1, y1);
    ctx.stroke();
  };
  drawBrow(-1);
  drawBrow(1);
  if (!becker && !ivory) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-12 + eyeDX, -7.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(15.5 + eyeDX, -7.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ivory) {
    ctx.strokeStyle = rgba(inkDark, 0.9);
    ctx.lineWidth = Math.max(1, featureFloor(3.4));
    ctx.lineCap = "round";
    const gR = lensR;
    ctx.beginPath();
    ctx.arc(-14 + eyeDX, -6, gR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14 + eyeDX, -6, gR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14 + gR + eyeDX, -8.5);
    ctx.quadraticCurveTo(eyeDX, -13, 14 - gR + eyeDX, -8.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14 - gR + eyeDX, -7);
    ctx.lineTo(-36 + eyeDX * 0.4, -11);
    ctx.moveTo(14 + gR + eyeDX, -7);
    ctx.lineTo(36 + eyeDX * 0.4, -11);
    ctx.stroke();
  }
  if (prof) {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.arc(-14 + eyeDX, -5.5, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14 + eyeDX, -5.5, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = inkDark;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-14 + eyeDX, -5.5, 15.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14 + eyeDX, -5.5, 15.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2 + eyeDX, -8.5);
    ctx.lineTo(2 + eyeDX, -8.5);
    ctx.stroke();
  }
  {
    let vm = "X";
    if (r.talk && r.talk > 0.15 && r.wordTexts && r.wordTimes) {
      vm = visemeAt(r.beatT ?? 0, r.wordTimes ?? [], r.wordTexts ?? []);
    }
    const mouthTalk = (r.talk ?? 0) > 0.18 ? r.talk ?? 0 : surprise > 0.55 ? Math.max(0.86, surprise) : r.talk ?? 0;
    drawMouthV2(ctx, eyeDX, pose.smile, mouthTalk, jaw2x, becker ? faceInk : inkDark, scale > 1.5, vm);
  }
  if (!becker) {
    ctx.fillStyle = rgba(PALETTE.down, 0.09);
    ctx.beginPath();
    ctx.ellipse(-21, 7, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(21, 7, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  if (isSubject && FIG_BB.maxX > FIG_BB.minX) {
    const fc = frameContext();
    const bbX0 = r.flip ? cx - FIG_BB.maxX * scale : cx + FIG_BB.minX * scale;
    const bbX1 = r.flip ? cx - FIG_BB.minX * scale : cx + FIG_BB.maxX * scale;
    registerFigureArea(
      fc.sceneKey,
      r.figureTag ?? "subject",
      bbX0,
      groundY + FIG_BB.minY * scale,
      bbX1 - bbX0,
      (FIG_BB.maxY - FIG_BB.minY) * scale,
      fc.W,
      fc.H,
      r.subjectGroup
    );
  }
}

// src/lib/engine/thumbnail.ts
var THUMB_CROP_MARGIN = 0.08;
function fitCheck(ctx, lines, startSize, minSize, plateW, family) {
  const limit = plateW * (1 - THUMB_CROP_MARGIN);
  let size = startSize;
  setFont(ctx, size, 700, family);
  const widest = () => Math.max(...lines.map((l) => ctx.measureText(l).width));
  while (size > minSize && widest() > limit) {
    size -= 2;
    setFont(ctx, size, 700, family);
  }
  return size;
}
var THUMB_VARIANTS = [
  // A — the packaging spec verbatim: 53% UNFINISHED + the BNY source badge
  { punch: ["53%", "UNFINISHED."], tone: ["gold", "ivory"], badge: { big: "BNY", label: "501 UHNW FAMILIES" }, pose: "shock" },
  // B — the contradiction pair: the cold open's two numbers side by side
  { punch: ["67% CONFIDENT.", "53% UNFINISHED."], tone: ["gold", "down"], badge: { big: "BOTH", label: "SAME SURVEY" }, pose: "wry" },
  // C — the verdict: the perception problem
  { punch: ["THE PLAN", "IS UNFINISHED."], tone: ["ivory", "gold"], badge: { big: "53%", label: "SAY SO THEMSELVES" }, pose: "pointR" },
  // D — the thesis: distribution solved, continuity not
  { punch: ["WHO INHERITS: SOLVED.", "WHO RUNS IT: NOT."], tone: ["ivory", "down"], badge: { big: "$200M", label: "THE 2026 COHORT" }, pose: "think" }
];
function posterField(ctx, W, H) {
  const base2 = ctx.createLinearGradient(0, 0, 0, H);
  base2.addColorStop(0, "#0E1420");
  base2.addColorStop(0.62, "#16202f");
  base2.addColorStop(1, "#1C2536");
  ctx.fillStyle = base2;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.85, H * 0.12, 0, W * 0.85, H * 0.12, W * 0.55);
  g.addColorStop(0, rgba(PALETTE.gold, 0.2));
  g.addColorStop(1, rgba(PALETTE.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const yBase = H * (0.25 + i * 0.28);
    ctx.beginPath();
    ctx.moveTo(-20, yBase);
    for (let x = 0; x <= W + 20; x += W / 5) {
      ctx.lineTo(x, yBase + Math.sin(x / 380 + i * 1.9) * 26);
    }
    ctx.strokeStyle = rgba(i === 2 ? PALETTE.gold : "#E8E2D2", 0.05);
    ctx.lineWidth = i === 2 ? 3 : 4;
    ctx.stroke();
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(4,7,12,0.5)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
function drawThumbnail(ctx, W, H, variant = 0) {
  const spec = THUMB_VARIANTS[(variant % THUMB_VARIANTS.length + THUMB_VARIANTS.length) % THUMB_VARIANTS.length];
  posterField(ctx, W, H);
  const plateW = W * 0.6;
  const size = fitCheck(ctx, spec.punch, spec.punch.length > 2 ? 92 : 108, 56, plateW, FONT_DISPLAY);
  const lh = size * 1.16;
  const startY = H * 0.3;
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  spec.punch.forEach((ln, i) => {
    const tone = spec.tone?.[i] ?? "ivory";
    setFont(ctx, size, 900, FONT_DISPLAY);
    ctx.lineWidth = size * 0.1;
    ctx.strokeStyle = "rgba(6,9,15,0.9)";
    ctx.strokeText(ln, W * 0.075, startY + i * lh);
    ctx.fillStyle = tone === "gold" ? PALETTE.goldDisplay : tone === "down" ? "#F08A80" : PALETTE.inkDeep;
    ctx.fillText(ln, W * 0.075, startY + i * lh);
  });
  const bY = H * 0.775;
  setFont(ctx, 40, 800, FONT_UI);
  const bw = ctx.measureText(spec.badge.label).width + 150;
  ctx.fillStyle = "rgba(13,18,28,0.92)";
  roundRect(ctx, W * 0.075, bY, bw, 86, 16);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.75);
  ctx.lineWidth = 3;
  roundRect(ctx, W * 0.075, bY, bw, 86, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldDisplay;
  roundRect(ctx, W * 0.075 + 20, bY + 20, 96, 46, 10);
  ctx.fill();
  setFont(ctx, 34, 900, FONT_UI);
  ctx.fillStyle = "#0B0F18";
  ctx.fillText(spec.badge.big, W * 0.075 + 30, bY + 54);
  setFont(ctx, 34, 700, FONT_UI);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(spec.badge.label, W * 0.075 + 132, bY + 55);
  const pose = POSES[spec.pose ?? "shock"] ?? POSES.shock;
  drawStickmanV2(ctx, W * 0.8, H * 0.86, 1.62, 0, {
    pose,
    faceScale: 1.75,
    talk: 0.5,
    jaw2x: 1.35,
    scarf: true,
    look: -0.7
  }, 11);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  THUMB_VARIANTS,
  drawThumbnail,
  fitCheck
});

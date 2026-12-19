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

// tools/harness-entry.ts
var harness_entry_exports = {};
__export(harness_entry_exports, {
  POSES: () => POSES,
  SCRIPT: () => SCRIPT,
  areaRegistry: () => areaRegistry,
  beatAt: () => beatAt,
  buildTimeline: () => buildTimeline,
  chapterAt: () => chapterAt,
  collectViolations: () => collectViolations,
  collisionGuard: () => collisionGuard,
  drainDupValueViolations: () => drainDupValueViolations,
  drainEventLog: () => drainEventLog,
  drainLawViolations: () => drainLawViolations,
  drainPoseLawViolations: () => drainPoseLawViolations,
  drawFrame: () => drawFrame,
  drawIdleFrame: () => drawIdleFrame,
  drawShortFrame: () => drawShortFrame,
  drawStickmanV2: () => drawStickmanV2,
  floorViolationCount: () => floorViolationCount,
  gapAfter: () => gapAfter,
  handGlyph: () => handGlyph,
  labelDebug: () => labelDebug,
  lawViolationCount: () => lawViolationCount,
  noveltyBeats: () => noveltyBeats,
  pacingGateLog: () => pacingGateLog,
  pickShortMoments: () => pickShortMoments,
  registerText: () => registerText,
  renderMix: () => renderMix,
  resetEventLog: () => resetEventLog,
  resetFloorViolations: () => resetFloorViolations,
  resetLabelDebug: () => resetLabelDebug,
  resetLawViolations: () => resetLawViolations,
  resetOccupancy: () => resetOccupancy,
  resetQcViolations: () => resetQcViolations,
  retentionEvents: () => retentionEvents,
  splitSentences: () => splitSentences,
  youtubeChapters: () => youtubeChapters
});
module.exports = __toCommonJS(harness_entry_exports);

// src/lib/engine/easing.ts
var clamp = (v, min, max) => v < min ? min : v > max ? max : v;
var lerp = (a, b, t) => a + (b - a) * t;
var clamp01 = (v) => clamp(v, 0, 1);
function seededRandom(seed) {
  let s = seed * 2654435761 >>> 0 || 42;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
}
var easeInQuad = (t) => t * t;
var easeOutQuad = (t) => t * (2 - t);
var easeOutCubic = (t) => {
  const f = 1 - t;
  return 1 - f * f * f;
};
var easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
var easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const f = 1 - t;
  return 1 + c3 * f * f * f + c1 * f * f;
};
var easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
function window4(t, a, b, c, d) {
  if (t < a || t > d) return 0;
  if (t >= b && t <= c) return 1;
  if (t < b) return easeInOutSine(clamp01((t - a) / Math.max(1, b - a)));
  return 1 - easeInOutSine(clamp01((t - c) / Math.max(1, d - c)));
}
function springTo(from, to, tMs, stiffness = 170, damping = 21) {
  const w0 = Math.sqrt(stiffness);
  const zeta = damping / (2 * w0);
  const t = tMs / 1e3;
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const decay2 = Math.exp(-zeta * w0 * t);
    return to + (from - to) * decay2 * (Math.cos(wd * t) + zeta * w0 / wd * Math.sin(wd * t));
  }
  const decay = Math.exp(-w0 * t);
  return to + (from - to) * (1 + w0 * t) * decay;
}
function stagger(t, i, per = 90, dur = 520, start = 0, fn = easeOutCubic) {
  return fn(clamp01((t - (start + i * per)) / dur));
}
function hash01(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  x -= Math.floor(x);
  return x;
}
function seamArrival(sceneKey, groupDur, demoteMs) {
  if (!(groupDur >= 9500)) return demoteMs;
  let h = 0;
  for (let i = 0; i < sceneKey.length; i++) h += sceneKey.charCodeAt(i) * (i + 7);
  return (0.5 + 0.06 * hash01(h)) * groupDur;
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}
function drift(t, seed = 0) {
  return Math.sin(t * 0.9 + seed * 12.9) * 0.5 + Math.sin(t * 0.31 + seed * 7.1 + 1.7) * 0.3 + Math.sin(t * 1.7 + seed * 3.3 + 4.2) * 0.2;
}
function fmtCountUp(target, p, opts = {}) {
  if (typeof target === "string") return target;
  const { decimals = 0, prefix = "", suffix = "" } = opts;
  const eased = easeOutCubic(clamp01(p));
  const v = target * eased;
  const formatted = v.toFixed(decimals);
  return `${prefix}${formatted}${suffix}`;
}
var ABBREV = [
  "U.S.",
  "Mr.",
  "Ms.",
  "Dr.",
  "St.",
  "vs.",
  "e.g.",
  "i.e.",
  "a.m.",
  "p.m.",
  "No.",
  "Co.",
  "Inc.",
  "Ltd.",
  "J.P."
];
function splitSentences(text) {
  let guarded = text;
  for (let i = 0; i < ABBREV.length; i++) {
    guarded = guarded.split(ABBREV[i]).join(`\u27E6A${i}\u27E7`);
  }
  const parts = guarded.split(/(?<=[.!?])\s+(?=[“"A-Z0-9])/).map((s) => s.trim()).filter(Boolean);
  const restored = parts.map((p) => {
    let r = p;
    for (let i = 0; i < ABBREV.length; i++) {
      r = r.split(`\u27E6A${i}\u27E7`).join(ABBREV[i]);
    }
    return r;
  });
  const out = [];
  for (const s of restored) {
    if (out.length > 0 && s.split(/\s+/).length < 3 && out[out.length - 1].length < 90) {
      out[out.length - 1] += " " + s;
    } else {
      out.push(s);
    }
  }
  return out.length ? out : [text];
}
function settleSquash(dt) {
  const p = dt >= 0 && dt < 226 ? landPulse(dt) : 0;
  return { sy: 1 - 0.06 * p, sx: 1 + 0.05 * p };
}
function landPulse(dt, riseMs = 66, decayMs = 160) {
  if (dt < 0 || dt > riseMs + decayMs) return 0;
  if (dt <= riseMs) return 1 - easeOutCubic(dt / riseMs) * 0.25;
  return (1 - easeInOutSine((dt - riseMs) / decayMs)) * 0.75;
}

// src/lib/engine/collision.ts
var CARD_TEXT_PAD_BOTTOM = 14;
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
var ANCHORS = /* @__PURE__ */ new Map();
function registerAnchor(id, x, y, w, h) {
  if (w <= 0 || h <= 0) return;
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  ANCHORS.set(id, { id, x, y, w, h });
}
function nearestAnchor(x, y, prefix) {
  let best = null;
  let bd = Infinity;
  for (const a of ANCHORS.values()) {
    if (prefix && !a.id.startsWith(prefix)) continue;
    const d = Math.hypot(a.x + a.w / 2 - x, a.y + a.h / 2 - y);
    if (d < bd) {
      bd = d;
      best = a;
    }
  }
  return best;
}
function clearAnchors() {
  ANCHORS.clear();
}
function resetGuard(frame) {
  if (!collisionGuard.enabled) return;
  collisionGuard.frame = frame;
  collisionGuard.content = [];
  collisionGuard.texts = [];
  collisionGuard.pill = null;
  collisionGuard.fixed = [];
  collisionGuard.overlay = false;
  collisionGuard.violations = [];
  collisionGuard.camera = null;
  collisionGuard.contactIds = /* @__PURE__ */ new Set();
}
function declareHostContact(...ids) {
  if (!collisionGuard.enabled) return;
  for (const id of ids) collisionGuard.contactIds.add(id);
}
function setGuardCamera(dx, dy, scale) {
  if (!collisionGuard.enabled) return;
  collisionGuard.camera = { dx, dy, scale };
}
function setGuardOverlay(on) {
  if (!collisionGuard.enabled) return;
  collisionGuard.overlay = on;
}
function registerRect(id, x, y, w, h, cls = "content", opts = {}) {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  g.content.push({ id, x, y, w, h, cls, noEdge: opts.edge === false });
}
function registerText(id, x, y, w, h, screen = false) {
  registerAnchor(id, x, y, w, h);
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  const entry = { id, x, y, w, h, screen };
  if (!screen) g.content.push({ id, x, y, w, h });
  g.texts.push(entry);
}
function registerPill(x, y, w, h, ghost = false) {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  if (ghost) return;
  g.pill = { x, y, w, h };
}
function registerFixed(id, x, y, w, h) {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  g.fixed.push({ id, x, y, w, h });
}
var CAMERA_ENVELOPE = 20;
var MIN_DEPTH = 10;
var EDGE_PAD = 10;
function registeredAreaFraction(W, H) {
  let sum = 0;
  for (const r of collisionGuard.content) {
    const x0 = Math.max(0, r.x);
    const y0 = Math.max(0, r.y);
    const x1 = Math.min(W, r.x + r.w);
    const y1 = Math.min(H, r.y + r.h);
    if (x1 > x0 && y1 > y0) sum += (x1 - x0) * (y1 - y0);
  }
  return Math.min(1, sum / (W * H));
}
function collectViolations() {
  const g = collisionGuard;
  if (!g.enabled) return [];
  const obstacles = [];
  if (g.pill && !g.overlay) obstacles.push(g.pill);
  for (const f of g.fixed) obstacles.push({ ...f, kind: "fixed" });
  const cam = g.camera;
  const out = [];
  if (obstacles.length || cam) {
    for (const r0 of g.content) {
      let r = r0;
      if (cam) {
        const x2 = (r0.x - 960) * cam.scale + 960 + cam.dx;
        const y2 = (r0.y - 540) * cam.scale + 540 + cam.dy;
        r = { id: r0.id, x: x2, y: y2, w: r0.w * cam.scale, h: r0.h * cam.scale };
      }
      for (const ob of obstacles) {
        if (ob.id === r0.id) continue;
        if (g.contactIds.has(r0.id) || g.contactIds.has(ob.id)) continue;
        const camSafe = cam ?? { dx: 0, dy: 0, scale: 1 };
        const transitioning = Math.abs(camSafe.dy) > 30 || camSafe.scale > 1.08;
        const isFigure = r0.cls === "host" || r0.id.startsWith("stickman@");
        if (transitioning && isFigure && (ob.kind === "pill" || ob.kind === void 0)) continue;
        if (isFigure && (ob.id === "roomrail" || ob.id === "watermark")) continue;
        if (ob.id === "roomrail" && r0.cls === "contact") continue;
        const eps = cam ? ob.kind === "pill" ? 4 : 0 : CAMERA_ENVELOPE;
        const p = {
          x: ob.x - eps,
          y: ob.y - eps,
          w: ob.w + eps * 2,
          h: ob.h + eps * 2
        };
        const ox = Math.min(r.x + r.w, p.x + p.w) - Math.max(r.x, p.x);
        const oy = Math.min(r.y + r.h, p.y + p.h) - Math.max(r.y, p.y);
        if (ox > 0 && oy > 0 && Math.min(ox, oy) >= MIN_DEPTH) {
          if (ox * oy >= 400) {
            out.push({
              frame: g.frame,
              id: r.id,
              rect: { x: r.x, y: r.y, w: r.w, h: r.h },
              pill: p,
              depth: Math.round(Math.min(ox, oy)),
              kind: ob.kind
            });
          }
        }
      }
      if (cam && !r0.noEdge && !(r0.id.startsWith("stickman@") && (r0.x < 0 || r0.x + r0.w > 1920))) {
        const overL = EDGE_PAD - r.x;
        const overR = r.x + r.w - (1920 - EDGE_PAD);
        const diving = Math.abs(cam.dy) > 120 || cam.scale > 1.08;
        const overT = r0.cls === "host" && !diving ? EDGE_PAD - r.y : 0;
        const depth = Math.max(overL, overR, overT);
        if (depth >= MIN_DEPTH) {
          out.push({
            frame: g.frame,
            id: r.id,
            rect: { x: r.x, y: r.y, w: r.w, h: r.h },
            pill: { x: overL >= Math.max(overR, overT) ? 0 : 1920, y: overT > Math.max(overL, overR) ? 0 : r.y, w: 0, h: 0 },
            depth: Math.round(depth),
            kind: "edge"
          });
        }
      }
    }
  }
  if (g.pill && !g.overlay) {
    const CLEAR = 40;
    const zone = { x: g.pill.x, y: g.pill.y - CLEAR, w: g.pill.w, h: CLEAR };
    const cam2 = g.camera;
    for (const r0 of g.content) {
      if (r0.cls === "host" || r0.id.startsWith("stickman@")) continue;
      if (g.contactIds.has(r0.id)) continue;
      if (r0.h > 200) continue;
      let r = r0;
      if (cam2) {
        const x2 = (r0.x - 960) * cam2.scale + 960 + cam2.dx;
        const y2 = (r0.y - 540) * cam2.scale + 540 + cam2.dy;
        r = { ...r0, x: x2, y: y2, w: r0.w * cam2.scale, h: r0.h * cam2.scale };
      }
      const ox = Math.min(r.x + r.w, zone.x + zone.w) - Math.max(r.x, zone.x);
      const oy = Math.min(r.y + r.h, zone.y + zone.h) - Math.max(r.y, zone.y);
      if (ox > 20 && oy > 0) {
        out.push({
          frame: g.frame,
          id: r.id,
          rect: { x: r.x, y: r.y, w: r.w, h: r.h },
          pill: { x: zone.x, y: zone.y, w: zone.w, h: zone.h },
          depth: Math.round(oy),
          kind: "captionClearance"
        });
      }
    }
  }
  g.violations = out;
  const hosts = g.content.filter((r) => r.cls === "host");
  for (const hst of hosts) {
    for (const c of g.content) {
      if (c.cls === "host") continue;
      if (c.cls === "contact" || g.contactIds.has(c.id)) continue;
      if (c.id.startsWith("stickman@")) continue;
      if (c.id.startsWith("stickman@") && (c.id === `stickman@${hst.id.split("@")[1]}` || hst.x - 1 <= c.x && c.x + c.w <= hst.x + hst.w + 1 && hst.y - 1 <= c.y && c.y + c.h <= hst.y + hst.h + 1)) continue;
      const ox = Math.min(hst.x + hst.w, c.x + c.w) - Math.max(hst.x, c.x);
      const oy = Math.min(hst.y + hst.h, c.y + c.h) - Math.max(hst.y, c.y);
      if (ox >= 12 && oy >= 12 && ox * oy >= 900) {
        out.push({
          frame: g.frame,
          id: `${hst.id}\u21C4${c.id}`,
          rect: { x: hst.x, y: hst.y, w: hst.w, h: hst.h },
          pill: { x: c.x, y: c.y, w: c.w, h: c.h },
          depth: Math.round(Math.min(ox, oy)),
          kind: "host"
        });
      }
    }
  }
  for (const t of g.texts) {
    if (t.screen) continue;
    for (const c of g.content) {
      if (!c.id.startsWith("card@")) continue;
      if (t.x < c.x - 2 || t.x + t.w > c.x + c.w + 2) continue;
      if (t.y + t.h <= c.y + 2 || t.y >= c.y + c.h - 2) continue;
      const pad = c.y + c.h - (t.y + t.h);
      if (pad < CARD_TEXT_PAD_BOTTOM - 1) {
        out.push({
          frame: g.frame,
          id: t.id,
          rect: { x: t.x, y: t.y, w: t.w, h: t.h },
          pill: { x: c.x, y: c.y, w: c.w, h: c.h },
          depth: Math.round(CARD_TEXT_PAD_BOTTOM - pad),
          kind: "cardPad"
        });
      }
    }
  }
  const texts = g.texts;
  const toScreen = (r0) => cam && !r0.screen ? {
    x: (r0.x - 960) * cam.scale + 960 + cam.dx,
    y: (r0.y - 540) * cam.scale + 540 + cam.dy,
    w: r0.w * cam.scale,
    h: r0.h * cam.scale
  } : { x: r0.x, y: r0.y, w: r0.w, h: r0.h };
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      if (a.id.split(":")[0] === b.id.split(":")[0]) continue;
      const ra = toScreen(a);
      const rb = toScreen(b);
      const ox = Math.min(ra.x + ra.w, rb.x + rb.w) - Math.max(ra.x, rb.x);
      const oy = Math.min(ra.y + ra.h, rb.y + rb.h) - Math.max(ra.y, rb.y);
      if (ox > 0 && oy > 0 && Math.min(ox, oy) >= MIN_DEPTH && ox * oy >= 400) {
        out.push({
          frame: g.frame,
          id: a.id,
          rect: { x: ra.x, y: ra.y, w: ra.w, h: ra.h },
          pill: { x: rb.x, y: rb.y, w: rb.w, h: rb.h },
          depth: Math.round(Math.min(ox, oy)),
          kind: "text"
        });
      }
    }
  }
  const handRects = g.content.filter((r0) => r0.cls === "contact");
  for (const hnd of handRects) {
    for (const t of texts) {
      if (g.contactIds.has(t.id)) continue;
      const ts2 = toScreen(t);
      const oxH = Math.min(hnd.x + hnd.w, ts2.x + ts2.w) - Math.max(hnd.x, ts2.x);
      const oyH = Math.min(hnd.y + hnd.h, ts2.y + ts2.h) - Math.max(hnd.y, ts2.y);
      if (oxH > 0 && oyH > 0 && Math.min(oxH, oyH) >= 8 && oxH * oyH >= 300) {
        out.push({
          frame: g.frame,
          id: `${hnd.id}\u21C4${t.id}`,
          rect: { x: hnd.x, y: hnd.y, w: hnd.w, h: hnd.h },
          pill: { x: ts2.x, y: ts2.y, w: ts2.w, h: ts2.h },
          depth: Math.round(Math.min(oxH, oyH)),
          kind: "hand"
        });
      }
    }
  }
  return out;
}

// src/lib/engine/composition.ts
var AREA_FLOORS = {
  /** figure bbox ≥ this % of frame area on host beats */
  hostFigurePct: 10,
  /** hero object bbox ≥ this % of frame area on data/statement beats */
  dataHeroPct: 18
};
var HOST_FAMILY_TYPES = /* @__PURE__ */ new Set([
  "host",
  "endScreen",
  "commentPrompt",
  "takeaways"
]);
var STATEMENT_FAMILY_TYPES = /* @__PURE__ */ new Set([
  "bigText",
  "stampCard",
  "quoteCard",
  "twinNumbers",
  "scorecard"
]);
function familyOf(sceneType) {
  if (HOST_FAMILY_TYPES.has(sceneType)) return "host";
  if (STATEMENT_FAMILY_TYPES.has(sceneType)) return "statement";
  return "data";
}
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
    // U2 (visual audit — THE FIGURE OWNS THE FRAME TOO): data beats gain the
    // same 10% figure floor host beats carry — the side steward is a
    // presenter, not a watermark beside the data. The harness now measures
    // him on every data frame.
    figureFloorPct: AREA_FLOORS.hostFigurePct,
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
  t: 0,
  chapter: 0
};
function setFrameContext(ctx) {
  FRAME_CTX = ctx;
}
function frameContext() {
  return FRAME_CTX;
}
var AREA_REG = [];
function resetOccupancy() {
  AREA_REG.length = 0;
}
function areaRegistry() {
  return AREA_REG.slice();
}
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

// src/lib/engine/stage.ts
var STAGE_TABLE = {
  // A14/U5 (audit — THE VOID ROOM): every register rises one step and each
  // family gains a committed furniture kit (the shelf + book masses, and a
  // window-light parallelogram on the floor) — the office must EXIST at the
  // 320px twin, not hover as a void with a lamp dot. Still sub-contention:
  // the room is structure at 0.30-0.44 alpha, never a competing mass.
  host: { horizonY: 0.7, panels: 5, panelAlpha: 0.62, floorAlpha: 0.46, floorLines: 4 },
  // U5: the office reads at feed scale
  data: { horizonY: 0.72, panels: 4, panelAlpha: 0.48, floorAlpha: 0.38, floorLines: 3 },
  // U5
  statement: { horizonY: 0.74, panels: 3, panelAlpha: 0.42, floorAlpha: 0.36, floorLines: 2 }
  // U5
};
var STAGE_SCENE_OVERRIDES = {
  balanceScale: { floorLines: 2, floorAlpha: 0.11 },
  stackDiagram: { floorLines: 0, floorAlpha: 0.09 },
  trioColumns: { floorLines: 0, floorAlpha: 0.09 },
  scorecard: { floorLines: 0, floorAlpha: 0.09 },
  stateMap: { floorLines: 0, floorAlpha: 0.09 }
};
function drawStageWorld(ctx, W, H, t) {
  const family = frameContext().family;
  const sceneType = frameContext().sceneType;
  const ov = STAGE_SCENE_OVERRIDES[sceneType] ?? {};
  const base2 = STAGE_TABLE[family];
  const st = {
    horizonY: ov.horizonY ?? base2.horizonY,
    panels: base2.panels,
    panelAlpha: base2.panelAlpha,
    floorAlpha: ov.floorAlpha ?? base2.floorAlpha,
    floorLines: ov.floorLines ?? base2.floorLines
  };
  const horizonY = H * st.horizonY;
  let g = ctx.createLinearGradient(0, horizonY - H * 0.02, 0, H);
  g.addColorStop(0, rgba("#3A4763", 0));
  g.addColorStop(0.28, rgba("#3A4763", st.floorAlpha));
  g.addColorStop(1, rgba("#2E3A54", st.floorAlpha * 0.9));
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY - H * 0.02, W, H - horizonY + H * 0.02);
  g = ctx.createLinearGradient(0, horizonY - H * 0.014, 0, horizonY + H * 4e-3);
  g.addColorStop(0, rgba(PALETTE.gold, 0));
  g.addColorStop(0.6, rgba(PALETTE.gold, 0.16));
  g.addColorStop(1, rgba(PALETTE.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY - H * 0.014, W, H * 0.018);
  const vpx = W * 0.5;
  const vpy = horizonY;
  ctx.strokeStyle = rgba(PALETTE.gold, st.floorAlpha * 0.9);
  ctx.lineWidth = Math.max(3, W * 22e-4);
  for (let i = 0; i < st.floorLines; i++) {
    const spread = 0.28 + hash01(i * 7.3 + 11) * 0.9;
    const footX = W * (0.06 + spread * 0.88);
    ctx.beginPath();
    ctx.moveTo(vpx + (footX - vpx) * 0.18, vpy + H * 8e-3);
    ctx.lineTo(footX, H);
    ctx.stroke();
  }
  {
    const chapter = frameContext().chapter ?? 0;
    const roomKind = chapter === 1 || chapter === 2 ? "library" : chapter === 4 || chapter === 6 ? "boardroom" : "office";
    const shelfY = H * 0.205;
    const shelfX0 = W * 0.052, shelfW = W * 0.155;
    const shelfA = family === "statement" ? 0.28 : 0.34;
    if (roomKind !== "boardroom") {
      ctx.strokeStyle = rgba(PALETTE.gold, shelfA);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(shelfX0, shelfY);
      ctx.lineTo(shelfX0 + shelfW, shelfY);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(70, 84, 122, 0.44)";
    const bh2 = H * 0.052;
    if (roomKind === "boardroom") {
      const tY = horizonY + H * 0.012;
      ctx.fillStyle = "rgba(38, 49, 74, 0.62)";
      ctx.fillRect(W * 0.16, tY, W * 0.8, H * 0.03);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(W * 0.16, tY);
      ctx.lineTo(W * 0.96, tY);
      ctx.stroke();
      ctx.fillStyle = "rgba(7, 11, 18, 0.35)";
      ctx.fillRect(W * 0.16, tY + H * 0.03, W * 0.8, H * 0.014);
      for (let ci = 0; ci < 3; ci++) {
        const cx2 = W * (0.3 + ci * 0.22);
        const cw2 = W * 0.052, ch2 = H * 0.075;
        ctx.fillStyle = "rgba(46, 58, 84, 0.58)";
        roundRect(ctx, cx2 - cw2 / 2, tY - ch2, cw2, ch2, 12);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.34);
        ctx.lineWidth = 1.8;
        roundRect(ctx, cx2 - cw2 / 2, tY - ch2, cw2, ch2, 12);
        ctx.stroke();
      }
    } else {
      const bookRows = roomKind === "library" ? 2 : 1;
      for (let row = 0; row < bookRows; row++) {
        const sy = shelfY + row * H * 0.115;
        const books = roomKind === "library" ? 8 : 5;
        for (let bi = 0; bi < books; bi++) {
          const bw2 = shelfW / (books + 2.2);
          const bx2 = shelfX0 + shelfW * 0.1 + bi * (bw2 * 1.3);
          const hMul = 0.78 + hash01(bi * 17.3 + row * 31 + (family === "host" ? 5 : 9)) * 0.34;
          ctx.fillRect(bx2, sy - bh2 * hMul, bw2, bh2 * hMul);
        }
        ctx.save();
        ctx.translate(shelfX0 + shelfW * 0.92, sy);
        ctx.rotate(-0.16);
        ctx.fillRect(0, -bh2 * 0.9, shelfW / 11, bh2 * 0.9);
        ctx.restore();
        if (row > 0) {
          ctx.strokeStyle = rgba(PALETTE.gold, shelfA);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(shelfX0, sy);
          ctx.lineTo(shelfX0 + shelfW, sy);
          ctx.stroke();
        }
      }
      if (roomKind === "library") {
        const lX = shelfX0 + shelfW + W * 0.012;
        ctx.strokeStyle = rgba(PALETTE.gold, 0.32);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lX, shelfY + H * 0.24);
        ctx.lineTo(lX + W * 0.035, shelfY - H * 0.02);
        ctx.moveTo(lX + W * 0.052, shelfY + H * 0.24);
        ctx.lineTo(lX + W * 0.087, shelfY - H * 0.02);
        for (let ri = 0; ri < 4; ri++) {
          const u = 0.2 + ri * 0.22;
          const ry2 = shelfY + H * 0.24 - H * 0.26 * u;
          ctx.moveTo(lX + W * 0.035 * u, ry2);
          ctx.lineTo(lX + W * 0.035 * u + W * 0.052, ry2);
        }
        ctx.stroke();
      }
    }
    const wlY = horizonY + H * 0.055;
    const wlA = family === "host" ? 0.1 : 0.07;
    ctx.fillStyle = rgba("#C9A25E", wlA);
    ctx.beginPath();
    ctx.moveTo(W * 0.615, wlY);
    ctx.lineTo(W * 0.785, wlY);
    ctx.lineTo(W * 0.865, H * 0.955);
    ctx.lineTo(W * 0.655, H * 0.955);
    ctx.closePath();
    ctx.fill();
  }
  if (family === "statement") {
    const dx0 = W * 0.635, dy0 = H * 0.845, dw = W * 0.3, dh = H * 0.115;
    ctx.fillStyle = rgba("#26314A", 0.4);
    roundRect(ctx, dx0, dy0, dw, dh, 10);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.16);
    ctx.lineWidth = 2.4;
    roundRect(ctx, dx0, dy0, dw, dh, 10);
    ctx.stroke();
    const lx = dx0 + dw * 0.16, ly = dy0 - H * 0.052, lw2 = dw * 0.3, lh2 = H * 0.058;
    ctx.fillStyle = rgba("#33415F", 0.96);
    roundRect(ctx, lx, ly, lw2, lh2, 6);
    ctx.fill();
    ctx.fillStyle = rgba("#EFE8D8", 0.72);
    ctx.fillRect(lx + lw2 - 6, ly + 3, 5, lh2 - 6);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
    ctx.lineWidth = 2;
    roundRect(ctx, lx, ly, lw2, lh2, 6);
    ctx.stroke();
    ctx.strokeStyle = rgba(PALETTE.goldInk, 0.5);
    ctx.lineWidth = 3;
    for (const tr of [0.32, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(lx + 12, ly + lh2 * tr);
      ctx.lineTo(lx + lw2 * 0.62, ly + lh2 * tr);
      ctx.stroke();
    }
    ctx.fillStyle = rgba(PALETTE.down, 0.5);
    ctx.fillRect(lx + lw2 * 0.62, ly + lh2, 7, lh2 * 0.34);
    const px0 = dx0 + dw * 0.56, py0 = dy0 + dh * 0.3;
    ctx.save();
    ctx.translate(px0, py0);
    ctx.rotate(-0.1);
    ctx.fillStyle = rgba("#EFE8D8", 0.5);
    roundRect(ctx, 0, 0, dw * 0.26, 7, 3.5);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dw * 0.26, 3.5);
    ctx.lineTo(dw * 0.26 + 14, 3.5);
    ctx.stroke();
    ctx.restore();
  }
  const bandTop = H * 0.1;
  const bandBottom = horizonY - H * 0.03;
  for (let i = 0; i < st.panels; i++) {
    const u = hash01(i * 13.7 + 3);
    const wBand = W * (0.05 + hash01(i * 5.1 + 29) * 0.035);
    const x = W * (0.1 + u * 0.8) - wBand / 2;
    const a = st.panelAlpha * (0.75 + hash01(i * 3.3) * 0.5);
    const breathe = Math.sin(t / 7e3 + i * 2.1) * 0.01;
    g = ctx.createLinearGradient(0, bandTop, 0, bandBottom);
    g.addColorStop(0, rgba("#2E3A54", 0));
    g.addColorStop(0.35, rgba("#2E3A54", Math.max(0, a + breathe)));
    g.addColorStop(0.85, rgba("#26314A", a * 0.5));
    g.addColorStop(1, rgba("#26314A", 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, bandTop, wBand, bandBottom - bandTop);
    ctx.strokeStyle = rgba(PALETTE.gold, a * 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 1, bandTop + (bandBottom - bandTop) * 0.12);
    ctx.lineTo(x + 1, bandBottom - (bandBottom - bandTop) * 0.1);
    ctx.stroke();
  }
  g = ctx.createLinearGradient(0, H - H * 0.075, 0, H);
  g.addColorStop(0, rgba(PALETTE.shadow, 0));
  g.addColorStop(1, rgba(PALETTE.shadow, 0.42));
  ctx.fillStyle = g;
  ctx.fillRect(0, H - H * 0.075, W, H * 0.075);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.1);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H - H * 0.072);
  ctx.lineTo(W, H - H * 0.072);
  ctx.stroke();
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
  // MARKET-REVIEW FIX (AR-F1 — THE AA DANGER RED): both tokens are lifted at
  // the bottom of this object through ensureContrast() against the WORST
  // dark surface they draw on (bgBottom #1C2536 and the card #1A2334).
  // Shipped values measured 2.6–4.5:1 (the review's seven red probes all
  // failed); the lifted family measures 4.9–5.7:1. Hue family unchanged.
  down: "#B23C35",
  // F-25: two steps from the scarf crimson — the owned pair is owned
  downSoft: "#3B2527",
  upVivid: "#6FCBA4",
  downVivid: "#D06A5C",
  // F-25
  inkDeep: "#F8F4E9",
  muted: "#46536B",
  chipBg: "#222C3F",
  white: "#F6F3EA"
};
PALETTE.down = ensureContrast(PALETTE.down, PALETTE.bgBottom, 5.4);
PALETTE.downVivid = ensureContrast(PALETTE.downVivid, PALETTE.bgBottom, 6.4);
var TYPE_FLOOR = 40;
var LABEL_FLOOR = 38;
function readableNote(ctx, text, x, y, size = 30, align = "left") {
  ctx.save();
  ctx.font = `600 ${size}px Inter, sans-serif`;
  ctx.textAlign = align;
  const w = ctx.measureText(text).width;
  const bx = align === "left" ? x : align === "right" ? x - w : x - w / 2;
  ctx.fillStyle = "rgba(13,18,28,0.55)";
  roundRect(ctx, bx - 22, y - size - 10, w + 44, size + 20, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(text, x, y);
  ctx.restore();
}
var FLOOR_WARNED = /* @__PURE__ */ new Set();
var FLOOR_VIOLATIONS = 0;
function floorViolationCount() {
  return FLOOR_VIOLATIONS;
}
function resetFloorViolations() {
  FLOOR_VIOLATIONS = 0;
}
function typeFloorWarn(site, size) {
  FLOOR_VIOLATIONS += 1;
  if (process.env.NODE_ENV !== "production" && typeof console !== "undefined") {
    const key = `${site}:${size}`;
    if (FLOOR_WARNED.has(key)) return;
    FLOOR_WARNED.add(key);
    const caller = typeof Error.captureStackTrace === "function" ? (() => {
      const o = { stack: "" };
      Error.captureStackTrace(o, typeFloorWarn);
      const lines = o.stack.split("\n").map((l) => l.trim().replace(/^at /, ""));
      return (lines[1] ?? lines[0] ?? "").replace(/\(.*$/, "").trim();
    })() : "";
    console.warn(`[theme] TYPE_FLOOR clamp at ${site}: text wanted <${size}px> ${caller}`);
  }
}
var FONT_DISPLAY = '"Playfair Display", "Fraunces", Georgia, "Times New Roman", serif';
var FONT_UI = '"Inter", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
var TONE = (tone) => {
  switch (tone) {
    case "up":
      return { main: PALETTE.up, soft: PALETTE.upSoft, vivid: PALETTE.upVivid };
    case "down":
      return { main: PALETTE.down, soft: PALETTE.downSoft, vivid: PALETTE.downVivid };
    case "gold":
      return { main: PALETTE.goldDisplay, soft: PALETTE.goldWash, vivid: PALETTE.goldDisplay };
    case "muted":
      return { main: PALETTE.sage, soft: rgba(PALETTE.sage, 0.16) };
    default:
      return { main: PALETTE.ink, soft: PALETTE.bgSoft };
  }
};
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
function card(ctx, x, y, w, h, opts = {}) {
  const { r = 26, alpha = 1, border = true, glow } = opts;
  const reg = opts.reg ?? { x, y };
  registerRect(`card@${Math.round(reg.x)},${Math.round(reg.y)}`, reg.x, reg.y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.settle) {
    const sq = settleSquash(opts.settle.t - opts.settle.landT);
    if (sq.sy !== 1) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(sq.sx, sq.sy);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
  }
  ctx.fillStyle = rgba(PALETTE.shadow, 0.55);
  roundRect(ctx, x - 4, y + 16, w, h, r + 4);
  ctx.fill();
  ctx.fillStyle = rgba(PALETTE.shadow, 0.35);
  roundRect(ctx, x - 2, y + 9, w, h, r + 2);
  ctx.fill();
  if (glow) {
    ctx.fillStyle = glow;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, r + 3);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.card;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  const lit = ctx.createLinearGradient(0, y, 0, y + Math.min(64, h));
  lit.addColorStop(0, rgba("#FFFFFF", 0.07));
  lit.addColorStop(1, rgba("#FFFFFF", 0));
  ctx.fillStyle = lit;
  roundRect(ctx, x, y, w, Math.min(64, h), r);
  ctx.fill();
  if (border) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.cardBorder;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
  }
  ctx.restore();
}
function setFont(ctx, size, weight = 400, family = FONT_UI) {
  const s = Math.max(size, 34);
  if (s !== size) typeFloorWarn("setFont", size);
  ctx.font = `${weight} ${s}px ${family}`;
  return s;
}
function luma(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function lumaWcag(hex) {
  const h = hex.replace("#", "");
  const ch = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map(
    (v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function contrastRatio(fg, bg4) {
  const a = lumaWcag(fg);
  const b = lumaWcag(bg4);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}
function ensureContrast(hex, bg4, min = 4.5) {
  if (contrastRatio(hex, bg4) >= min) return hex;
  const h = hex.replace("#", "");
  let rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  for (let step = 0; step < 24; step++) {
    rgb = rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.08)));
    const cand = "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
    if (contrastRatio(cand, bg4) >= min) return cand;
  }
  return "#ffffff";
}
function plate(ctx, draw, fill, field = PALETTE.bgTop, contourWidth = 2.5) {
  ctx.fillStyle = fill;
  draw();
  if (Math.abs(luma(fill) - luma(field)) < 0.13) {
    ctx.strokeStyle = "rgba(32,38,47,0.85)";
    ctx.lineWidth = contourWidth;
    ctx.stroke();
  }
}
function chip(ctx, text, x, y, opts = {}) {
  const {
    size: sizeReq = 32,
    padX = 22,
    padY = 13,
    bg: bg4 = PALETTE.chipBg,
    fg = PALETTE.inkSoft,
    border = PALETTE.cardBorder,
    weight = 600,
    alpha = 1,
    iconDot
  } = opts;
  const size = Math.max(sizeReq, 24);
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, size, weight);
  const tw = ctx.measureText(text).width;
  const dotW = iconDot ? size * 0.9 + 10 : 0;
  const w = tw + padX * 2 + dotW;
  const h = size + padY * 2;
  const reg = opts.reg ?? { x, y };
  registerRect(`chip:${text.slice(0, 14)}`, reg.x, reg.y, w, h);
  {
    const ro = opts.reg;
    const ox = ro ? ro.x - x : 0, oy = ro ? ro.y - y : 0;
    registerText(`chipText:${text.slice(0, 14)}`, x + ox + padX + (iconDot ? size * 0.9 + 10 : 0), y + oy + h / 2 - size * 0.7, tw, size * 1.4);
  }
  if (opts.settle) {
    const sq = settleSquash(opts.settle.t - opts.settle.landT);
    if (sq.sy !== 1) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(sq.sx, sq.sy);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
  }
  ctx.fillStyle = rgba(PALETTE.shadow, 0.4);
  roundRect(ctx, x - 3, y + 6, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = bg4;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = border;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  if (iconDot) {
    ctx.fillStyle = iconDot;
    ctx.beginPath();
    ctx.arc(x + padX + size * 0.45, y + h / 2, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fg;
  ctx.fillText(text, x + padX + dotW, y + h / 2 + size * 0.36);
  ctx.restore();
  return w;
}
function chipWidth(ctx, text, opts = {}) {
  const { padX = 22, iconDot } = opts;
  const size = Math.max(opts.size ?? 28, 24);
  setFont(ctx, size, 600);
  return ctx.measureText(text).width + padX * 2 + (iconDot ? size * 0.9 + 10 : 0);
}
function glowBlob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.6, rgba(color, alpha * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sa, sb) => Math.round(sa + (sb - sa) * t);
  const r = ch(pa >> 16 & 255, pb >> 16 & 255);
  const g = ch(pa >> 8 & 255, pb >> 8 & 255);
  const bl = ch(pa & 255, pb & 255);
  return "#" + (1 << 24 | r << 16 | g << 8 | bl).toString(16).slice(1);
}
var NEUTRAL_TINT = "#5A6C8C";
function setNeutralTint(col) {
  NEUTRAL_TINT = col;
}
function neutralTintNow() {
  return NEUTRAL_TINT;
}
var roomLook = "studio";
function setRoomLook(look) {
  roomLook = look;
}
function roomLookNow() {
  return roomLook;
}
function roomInk() {
  if (roomLook !== "lab") {
    return { ink: PALETTE.ink, inkSoft: PALETTE.inkSoft, inkFaint: PALETTE.inkFaint };
  }
  return { ink: "#E6E9F2", inkSoft: "rgba(230, 233, 242, 0.8)", inkFaint: "rgba(230, 233, 242, 0.52)" };
}
var LINE_WEIGHTS = {
  hairline: 1.5,
  // grids, plate borders, guides
  rule: 3,
  // desk rule, room rails, dividers
  chart: 8,
  // chart series strokes (the hero ink)
  headContour: 4.5
  // the figure's head outline (screen px at rig 1.0)
};
function scenePlate(ctx, W, H, tone = "neutral", strength = 0.8, family = null, opts = {}) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const lift = strength * 0.05;
  ctx.fillStyle = rgba("#3A4258", lift);
  ctx.fillRect(-96, -96, W + 192, H + 192);
  const toneMain = tone === "up" ? PALETTE.up : tone === "down" ? PALETTE.down : tone === "gold" ? PALETTE.gold : "#5A6C8C";
  const veilA = (tone === "neutral" ? 0.16 : 0.17) * (strength / 0.8);
  const toneMain2 = tone === "neutral" ? neutralTintNow() : toneMain;
  if (opts.keyBeam !== false) {
    glowBlob(ctx, W * 0.84, H * 0.14, W * 0.42, toneMain2, veilA);
  }
  glowBlob(ctx, W * 0.1, H * 0.88, W * 0.34, toneMain2, veilA * 0.55);
  ctx.globalCompositeOperation = "source-over";
  {
    const bandTop = H * 0.66;
    const fg = ctx.createLinearGradient(0, bandTop, 0, H);
    fg.addColorStop(0, rgba(PALETTE.shadow, 0));
    fg.addColorStop(0.45, rgba(PALETTE.shadow, 0.2));
    fg.addColorStop(1, rgba(PALETTE.shadow, 0.34));
    ctx.fillStyle = fg;
    ctx.fillRect(0, bandTop, W, H - bandTop);
  }
  if (H > W) {
  } else if (opts.furniture !== false) {
    const py = H * 0.72, px0 = W * 0.045, pw = W * 0.068;
    ctx.save();
    ctx.fillStyle = "rgba(7, 11, 18, 0.38)";
    ctx.beginPath();
    ctx.ellipse(px0 + pw * 0.5, py + H * 0.052, pw * 0.62, H * 0.01, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (const pass of [{ w: 6, c: "rgba(32,38,47,0.55)" }, { w: 3.5, c: rgba(PALETTE.gold, 0.62) }]) {
      ctx.strokeStyle = pass.c;
      ctx.lineWidth = pass.w;
      ctx.beginPath();
      ctx.moveTo(px0, py);
      ctx.lineTo(px0 + pw, py);
      ctx.moveTo(px0 + pw * 0.12, py);
      ctx.lineTo(px0 + pw * 0.12, py + H * 0.05);
      ctx.moveTo(px0 + pw * 0.88, py);
      ctx.lineTo(px0 + pw * 0.88, py + H * 0.05);
      ctx.stroke();
    }
    glowBlob(ctx, px0 + pw * 0.5, py - H * 0.05, W * 0.05, PALETTE.gold, 0.32);
  }
  setRoomFamily(family ?? null);
  ctx.restore();
}
function drawRoomRail(ctx, W, H, family, channelName) {
  ctx.save();
  ctx.lineCap = "round";
  let startX = W * 0.46;
  if (channelName) {
    ctx.font = "600 " + TYPE_FLOOR + "px Inter, sans-serif";
    startX = Math.min(W * 0.62, Math.max(startX, 82 + ctx.measureText(channelName.toUpperCase()).width + 30));
  }
  const span0 = W * 0.94 - W * 0.17;
  const span1 = W - 56 - startX;
  ctx.translate(startX - W * 0.17, 0);
  ctx.scale(span1 / span0, 1);
  const fy = 34;
  if (family === "evidence") {
    const marks = [
      [0.17, "", PALETTE.gold],
      [0.31, "", PALETTE.inkSoft],
      [0.45, "", PALETTE.down],
      [0.59, "", PALETTE.down],
      [0.73, "", PALETTE.inkFaint]
    ];
    ctx.strokeStyle = rgba(PALETTE.gold, 0.3);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 16);
    ctx.lineTo(W * 0.94, fy + 16);
    ctx.stroke();
    marks.forEach(([fx, label, col]) => {
      const tx = W * fx;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx, fy - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx, fy + 2);
      ctx.lineTo(tx, fy + 16);
      ctx.stroke();
      if (label) {
        setFont(ctx, 24, 600, FONT_UI);
        ctx.textAlign = "center";
        ctx.fillStyle = rgba(col, 0.85);
        ctx.fillText(label, tx, fy + 40);
      }
    });
  } else if (family === "people") {
    ctx.strokeStyle = rgba(PALETTE.gold, 0.3);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 12);
    ctx.bezierCurveTo(W * 0.35, fy - 6, W * 0.55, fy + 26, W * 0.75, fy + 10);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const tx = W * (0.17 + i * 0.145);
      ctx.fillStyle = i % 2 === 0 ? rgba(PALETTE.gold, 0.55) : rgba(PALETTE.inkSoft, 0.45);
      ctx.beginPath();
      ctx.arc(tx, fy + 12 + (i % 2 === 0 ? -4 : 6), i === 2 ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (family === "system") {
    const layers = [
      [0.17, "WHY"],
      [0.36, "HOW"],
      [0.55, "WHAT"]
    ];
    layers.forEach(([fx, label], i) => {
      const tx = W * fx;
      ctx.fillStyle = rgba(PALETTE.gold, 0.16 + i * 0.06);
      roundRect(ctx, tx, fy - 14, 112, 40, 8);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 1.8;
      roundRect(ctx, tx, fy - 14, 112, 40, 8);
      ctx.stroke();
      setFont(ctx, 34, 700, FONT_UI);
      ctx.textAlign = "center";
      ctx.fillStyle = rgba(PALETTE.goldInk, 0.9);
      ctx.fillText(label, tx + 56, fy + 12);
    });
  } else if (family === "tech") {
    ctx.strokeStyle = rgba(PALETTE.gold, 0.32);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 16);
    ctx.lineTo(W * 0.94, fy + 16);
    ctx.stroke();
    for (const fx of [0.2, 0.78]) {
      const tx = W * fx;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(tx, fy + 16, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, fy + 16, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    setFont(ctx, 26, 600, FONT_DISPLAY);
    ctx.textAlign = "center";
    ctx.fillStyle = rgba(PALETTE.goldInk, 0.6);
    ctx.fillText("\xA7", W * 0.5, fy + 26);
  } else if (family === "rhythm") {
    for (let i = 0; i < 12; i++) {
      const tx = W * (0.17 + i * 0.064);
      const isGold = i === 8;
      ctx.strokeStyle = isGold ? rgba(PALETTE.goldDisplay, 0.75) : rgba(PALETTE.inkFaint, 0.4);
      ctx.lineWidth = isGold ? 4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(tx, fy + 2);
      ctx.lineTo(tx, fy + (isGold ? 22 : 14));
      ctx.stroke();
    }
  }
  registerFixed("roomrail", Math.round(startX), 12, Math.max(120, Math.round(W * 0.94) - Math.round(startX)), 46);
  ctx.restore();
}
var roomFamily = null;
function setRoomFamily(f) {
  roomFamily = f;
}
function getRoomFamily() {
  return roomFamily;
}
function chapterFamily(chapterIdx) {
  return [
    null,
    // c0 — the cold open: clean stage (the numbers own the frame)
    "evidence",
    // c1 — the data chapter
    "people",
    // c2 — the people chapter
    "system",
    // c3 — the governance chapter
    "tech",
    // c4 — the technical chapter
    "rhythm",
    // c5 — the review rhythm
    null,
    // c6 — the scorecard: full-bleed composition
    null
    // c7 — the close: clean stage
  ][chapterIdx] ?? null;
}
function paintBg(ctx, W, H, t = 0, chapterTone = "neutral", opts = {}) {
  const base2 = ctx.createLinearGradient(0, -96, 0, H + 96);
  base2.addColorStop(0, PALETTE.bgTop);
  base2.addColorStop(0.62, mixHex(PALETTE.bgTop, PALETTE.bgBottom, 0.7));
  base2.addColorStop(1, PALETTE.bgBottom);
  ctx.fillStyle = base2;
  ctx.fillRect(-96, -96, W + 192, H + 192);
  const pulse = 0.5 + 0.5 * Math.sin(t / 7500);
  const wash = chapterTone === "up" ? PALETTE.up : chapterTone === "down" ? PALETTE.down : chapterTone === "gold" ? PALETTE.gold : "#6B7B99";
  const strength = (
    // R10 (S12): washes lifted to the perceptible register (was 0.12-0.155)
    chapterTone === "neutral" ? 0.16 : chapterTone === "gold" ? 0.2 : chapterTone === "down" ? 0.17 : 0.18
  );
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  if (opts.keyBeam !== false) {
    glowBlob(ctx, W * 0.82, H * 0.16 + driftY(t), W * 0.52, wash, strength + 0.012 * pulse);
  }
  glowBlob(ctx, W * 0.09, H * 0.88, W * 0.44, "#3E4E6E", 0.1 + 8e-3 * (1 - pulse));
  if (opts.keyBeam !== false) {
    const key = ctx.createLinearGradient(0, 0, W * 0.55, H * 0.85);
    key.addColorStop(0, rgba(PALETTE.gold, 0.06));
    key.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = key;
    ctx.fillRect(-96, -96, W + 192, H + 192);
  }
  ctx.restore();
  drawMarbleVeins(ctx, W, H, t);
  drawStageWorld(ctx, W, H, t);
}
var driftY = (t) => Math.sin(t / 5200) * 26;
function drawMarbleVeins(ctx, W, H, t) {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const gold = i >= 3;
    const yBase = H * (0.12 + hash012(i * 3.7) * 0.7);
    const amp = H * (0.05 + hash012(i * 9.1) * 0.06);
    const drift2 = Math.sin(t / 9e3 + i * 2.4) * 8;
    ctx.beginPath();
    ctx.moveTo(-40, yBase + drift2);
    for (let x = 0; x <= W + 40; x += W / 6) {
      ctx.lineTo(x, yBase + Math.sin(x / (W / 3.2) + i * 1.7) * amp + drift2);
    }
    ctx.strokeStyle = gold ? rgba(PALETTE.gold, 0.1) : rgba("#E8E2D2", 0.11);
    ctx.lineWidth = gold ? 2.2 : 3;
    ctx.stroke();
  }
  ctx.restore();
}
function hash012(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function drawChapterRoom(ctx, W, H, family) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  {
    const hy = H * 0.64;
    const fy = H * 0.8;
    const g = ctx.createLinearGradient(0, hy, 0, fy);
    g.addColorStop(0, rgba("#2E3A54", 0.16));
    g.addColorStop(1, rgba("#141B2B", 0.3));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(W * 0.03, fy);
    ctx.lineTo(W * 0.115, hy);
    ctx.lineTo(W * 0.885, hy);
    ctx.lineTo(W * 0.97, fy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.07);
    ctx.lineWidth = 2;
    for (const u of [0.28, 0.58, 0.84]) {
      const y0 = hy + (fy - hy) * u;
      const half = W * (0.425 - 0.085 * u);
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - half, y0);
      ctx.lineTo(W * 0.5 + half, y0);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(PALETTE.gold, 0.22);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.03, fy);
    ctx.lineTo(W * 0.97, fy);
    ctx.stroke();
  }
  {
    const py = H * 0.672, px0 = W * 0.05, pw = W * 0.07;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.2);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px0, py);
    ctx.lineTo(px0 + pw, py);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px0 + pw * 0.14, py);
    ctx.lineTo(px0 + pw * 0.14, py + H * 0.048);
    ctx.moveTo(px0 + pw * 0.86, py);
    ctx.lineTo(px0 + pw * 0.86, py + H * 0.048);
    ctx.stroke();
    ctx.fillStyle = rgba("#2A3550", 0.3);
    ctx.beginPath();
    ctx.roundRect(px0 + pw * 0.22, py - H * 0.046, pw * 0.4, H * 0.046, 5);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.3);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px0 + pw * 0.42, py - H * 0.023, H * 0.013, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  void family;
}
var washChapter = -1;
function setWashChapter(i) {
  washChapter = i;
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
   *  (boilOff's 4px screen cap still bounds it).
   *  C2 FIX (market review §2.1 — ALIVE HOLDS ABOVE THE FLOOR): the hold
   *  register sat AT the perception floor, which the re-review reads as
   *  "a breathing statue" at the 320 twin. The boil rises one step above
   *  the floor (1.6 -> 2.2 local — 5.7px screen at the hero rig, ~1px at
   *  the twin) so drawn ink LIVES on holds without shivering; boilOff's
   *  4px screen cap still bounds the shiver class. */
  boilPx: 2.2,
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
  // U5 (visual review — THE UNSTEADY SWAY): 34 local units at the hero rig
  // (~2.4-2.6) is ~87 screen px of hip travel per 7.2s cycle — the figure
  // visibly sways side to side on holds (read as unsteady, not alive).
  // The register returns to 12 (≈28px screen at the hero rig): a visible
  // weight swap, under the sway threshold. The alive-hold still comes from
  // the breath + blink + the 4.5s gesture clock.
  weightShift: 12,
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
var HERO = {
  /** Micro-shake amplitude on hero slams (ambient AMP.microShakePx = 6). */
  shakePx: 14,
  /** Impact-ring scale multiplier on hero slams (radius + stroke). */
  ringScale: 1.7,
  /** Statement cut-punch (ambient AMP.cutPunch = 0.03, statements 0.05). */
  punch: 0.075,
  /** Statement block overshoot: the slam text travels from 0.90 (not 0.94)
   *  to 1.10 (not 1.06) — double the arrival travel.
   *  PHASE 2 VISUAL AUDIT (Fix 3 — OVERSHOOT 20-25% ON HERO EVENTS): the
   *  statement slam is a hero event; its travel overshoot rises 10% → 22%
   *  (the middle of the report's 20-25% band) — the block lands at 1.0
   *  scale having VISIBLY overshot to ~1.024 and settled back (the
   *  easeOutBack peak rides 1.1× the travel). The gesture strike spring's
   *  22.5% damping overshoot (stickman.ts) completes the register. */
  blockTravel: 0.22,
  /** PHASE 3 (audit §8 — THE HERO AMPLITUDE REGISTER): the BODY-action
   *  hero terms the register was missing. The audit's verdict: "the
   *  extreme register fires mostly as camera scale, not as body action."
   *  contact strikes / prop arrivals / head-lead takes now run at
   *  strikeMul x the ambient accent amplitude (2.4x = inside the audit's
   *  2-3x band), the head LEADS its take by headLeadDeg before the body
   *  follows (the follow-through lag already ships), and arrival snaps
   *  feed the event smear. Measured by the novelty-audit extension:
   *  every 6s window must rise above the static-perception floor. */
  strikeMul: 1.5,
  // U-02: hero multiplier 2.4 -> 1.5 (the 2.4x strike drove the forearm into the face plane)
  headLeadDeg: 8
};
var INK = {
  /** Near arm taper: shoulder → elbow → wrist. U-2.1 (this review): the
   *  hero limbs widen ~25-35% (12/9.5/7.5 → 15/12/9) — at the 2.55 rig the
   *  arms read as wire tubes under the capsule torso; the limb taper now
   *  holds ~55% of the torso half-width instead of ~40% (the Becker-grade
   *  mass law: limbs share the body's silhouette). */
  armNear: [19, 15, 11],
  // U1
  /** Far arm taper — keeps the film's ~0.66 occlusion ratio of the near limb. */
  armFar: [13, 10, 8],
  // U1
  /** Near leg taper (U-2.1: 16/12.5/9 → 19/15/11 — legs hold the mass too). */
  legNear: [24, 19, 14],
  // U1
  /** Far leg taper (U-2.1: 10.6/8.5/6.5 → 12.5/10/7.6). */
  legFar: [16, 13, 10],
  // U1
  /** Torso taper: hips → shoulders (B1: 19/30 → 21/32 — the torso, not the
   *  limbs, carries the figure's dark mass once the limbs are drawn ink). */
  torso: [21, 32],
  /** Head outline stroke (was 9). AUDIT-PHASE-2: 12 -> 14 — the face's
   *  outline carries the head's identity at 320px (was 2.4px at feed,
   *  now 2.8px). */
  headStroke: 14
};
var INK_WORKING = {
  // A2 (Frame Audit): limb mass lifts ~12% at the working register — the
  // arms stopped reading as wire against the vest mass at side rigs
  // (1.4–1.7). Benchmark: Becker-grade limb mass as a constant share of
  // head mass at every camera distance (the report's B5/U2 law).
  armNear: [28, 21.5, 15.5],
  // U1
  armFar: [18.5, 14.5, 11],
  // U1
  legNear: [34, 26.5, 20],
  // U1
  legFar: [23, 18, 13.5]
  // U1
};
var INK_RIM = {
  near: "rgba(32,38,47,0.85)",
  rim: 1.5,
  far: "rgba(32,38,47,0.45)"
};
var K3D = {
  /** Extrusion depth as a fraction of letter size (was 0.14 — "a sliver,
   *  not volume"). */
  depthFrac: 0.4,
  /** AUDIT-ROUND-2 (fix 16): THE fixed extrusion axis — 30° below the
   *  horizontal, pointing down-left (away from the film's upper-right
   *  light). Every stroke's walls run along this ONE vector; the upper
   * arm's depth is foreshortened 12% (it sits "higher" in the oblique
   *  projection). Replaces `vp` — per-stroke VP convergence is dead. */
  axisDeg: 30
};

// src/lib/engine/effects.ts
var camState = {
  dx: 0,
  dy: 0,
  scale: 1,
  /** F-19 (THE CARD OWNS THE FRAME): 0..1 veil while a chapter card is up —
   *  the incoming scene's host draws at 1-veil alpha so the overlay never
   *  traps a half-veiled figure. Published by director.drawFrame. */
  cardVeil: 0,
  /** PHASE 3 (audit §8 — THE CHARACTER EXIT): the fourth exit grammar.
   *  director.cameraV2 publishes the exit progress (0..1) when the group's
   *  rotation lands on exitStyle 3; scenes-host walks the host OFF the
   *  stage on it (the host walks the scene, taking the last word with
   *  him) while the camera HOLDS — camera-only exits are why scene changes
   *  felt like slide transitions. 0 = no character exit this frame. */
  exitCharP: 0
};
var guardCamState = { dx: 0, dy: 0, scale: 1 };
var BG_PARALLAX = 0.45;
var GRAIN_TILES = [];
var GRAIN_TILE_N = 3;
function getGrainTiles(size = 192) {
  if (GRAIN_TILES.length) return GRAIN_TILES;
  for (let k = 0; k < GRAIN_TILE_N; k++) {
    const c = typeof document !== "undefined" ? document.createElement("canvas") : new OffscreenCanvas(size, size);
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const img = g.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (hash01(i / 4 + k * 9241) - 0.5) * 160;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 96;
    }
    g.putImageData(img, 0, 0);
    GRAIN_TILES.push(c);
  }
  return GRAIN_TILES;
}
function drawGrain(ctx, W, H, alpha = 0.5, t = 0) {
  const tiles = getGrainTiles();
  const tile = tiles[Math.floor(t / 16.67) % GRAIN_TILE_N] ?? tiles[0];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "overlay";
  const pat = ctx.createPattern(tile, "repeat");
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
function bokehField(ctx, W, H, t, opts = {}) {
  const { intensity = 1, seed = 3 } = opts;
  const N = 10;
  const camX2 = camState.dx * (1 - BG_PARALLAX);
  const camY2 = camState.dy * (1 - BG_PARALLAX);
  for (let i = 0; i < N; i++) {
    const band = 0;
    const depth = 0.95;
    const speed = 16;
    const bx = (hash01(i * 3.7 + seed) * W + drift(t / 9e3 + i * 3, i) * 40 * depth - camX2 * depth + W) % W;
    const by = (hash01(i * 7.1 + seed * 5) * H - t / 1e3 * speed - camY2 * depth + Math.sin(t / 5e3 + i) * 20 + H * 4) % H;
    const isGold = false;
    const r = Math.min(
      (band === 0 ? 54 + hash01(i * 2.3) * 14 : 36 + hash01(i * 2.3) * 10) * (isGold ? 0.72 : 1),
      isGold ? 14 : 1e9
    ) * camState.scale;
    const discA = 0.085 * intensity;
    const g2 = ctx.createRadialGradient(bx, by, r * 0.15, bx, by, r);
    g2.addColorStop(0, rgba("#D8CBB0", discA));
    g2.addColorStop(0.75, rgba("#D8CBB0", discA * 0.6));
    g2.addColorStop(1, rgba("#D8CBB0", 0));
    ctx.save();
    ctx.translate(bx, by);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
function lightRays(ctx, W, H, t, opts = {}) {
  const { alpha = 0.5, x = W * 0.86, hostX = -1, hostR = 160 } = opts;
  const crossing = hostX >= 0 && Math.abs(hostX - x) < hostR + W * 0.09;
  if (crossing) {
    const shadowSide = hostX < x ? x : x;
    const dir = hostX < x ? -1 : 1;
    const edge = dir < 0 ? 0 : W;
    const plate2 = ctx.createLinearGradient(x, 0, edge, 0);
    plate2.addColorStop(0, rgba(PALETTE.shadow, 0.14 * (alpha / 0.5)));
    plate2.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.save();
    ctx.fillStyle = plate2;
    ctx.beginPath();
    ctx.rect(Math.min(shadowSide, edge), 0, Math.abs(edge - shadowSide), H);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const rot = -0.5 + Math.sin(t / 8e3) * 0.04;
  ctx.translate(x, -80);
  ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    const wRay = 90 + i * 70;
    const a = (0.16 + hash01(i) * 0.06) * alpha;
    const g = ctx.createLinearGradient(0, 0, 0, H * 1.3);
    g.addColorStop(0, rgba("#FFEFC9", a));
    g.addColorStop(1, rgba("#FFEFC9", 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wRay / 2, 0);
    ctx.lineTo(wRay / 2, 0);
    ctx.lineTo(wRay * 1.6 + 200, H * 1.3);
    ctx.lineTo(-wRay * 1.6 + 60, H * 1.3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
var DOF_BUF = null;
function getDofBuf() {
  if (DOF_BUF) return DOF_BUF;
  DOF_BUF = typeof document !== "undefined" ? document.createElement("canvas") : new OffscreenCanvas(960, 540);
  DOF_BUF.width = 960;
  DOF_BUF.height = 540;
  return DOF_BUF;
}
function dofPass(ctx, W, H, strength, subject) {
  const k = clamp01(strength);
  if (k < 0.02) return;
  const buf = getDofBuf();
  const g = buf.getContext("2d");
  g.clearRect(0, 0, 960, 540);
  g.imageSmoothingQuality = "high";
  g.drawImage(ctx.canvas, 0, 0, W, H, 0, 0, 960, 540);
  g.drawImage(buf, 0, 0, 960, 540, 0, 0, 480, 270);
  g.drawImage(buf, 0, 0, 480, 270, 0, 0, 960, 540);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.arc(subject.x, subject.y, subject.r, 0, Math.PI * 2, true);
  ctx.clip("evenodd");
  ctx.globalAlpha = 0.85 * k;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(buf, 0, 0, 960, 540, 0, 0, W, H);
  const STEPS = 5;
  for (let i = 0; i < STEPS; i++) {
    const rInner = subject.r + subject.r * 1.2 * (i / STEPS);
    const rOuter = subject.r + subject.r * 1.2 * ((i + 1) / STEPS);
    ctx.globalAlpha = 0.85 * k * (1 - i / STEPS);
    ctx.save();
    ctx.beginPath();
    ctx.arc(subject.x, subject.y, rOuter, 0, Math.PI * 2);
    ctx.arc(subject.x, subject.y, rInner, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.drawImage(buf, 0, 0, 960, 540, 0, 0, W, H);
    ctx.restore();
  }
  ctx.restore();
}
function lightVignette(ctx, W, H, strength = 1) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, rgba(PALETTE.shadow, 0));
  g.addColorStop(0.45, rgba(PALETTE.shadow, 0));
  g.addColorStop(1, rgba(PALETTE.shadow, 0.42 * strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
function sparkles(ctx, cx, cy, t, t0, opts = {}) {
  const { count = 14, radius = 120, gold = true } = opts;
  const n = Math.min(count, 10);
  const age = t - t0;
  logEvent(t0, t0 + 900, "sparkles");
  if (age < 0 || age > 900) return;
  const p = age / 900;
  const cam = camState.scale;
  for (let i = 0; i < n; i++) {
    const ang = hash01(i * 12.9) * Math.PI * 2;
    const dist = radius * cam * (0.3 + hash01(i * 4.4) * 0.7) * easeOutCubic(p);
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist - p * 30 * cam;
    const a = (1 - p) * 0.85;
    const s = (5 + hash01(i * 7.7) * 6) * (1 - p * 0.6) * cam;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(hash01(i * 3.1) * Math.PI + p * 1.2);
    drawGlint(ctx, 0, 0, s, gold ? PALETTE.goldDisplay : PALETTE.upVivid);
    ctx.restore();
  }
}
var EVENT_LOG = [];
var EVENT_CLOCK = 0;
function setEventClock(absMs) {
  EVENT_CLOCK = absMs;
}
function logEvent(localFrom, localTo, kind) {
  if (localTo > localFrom) EVENT_LOG.push({ from: EVENT_CLOCK + localFrom, to: EVENT_CLOCK + localTo, kind });
}
function drainEventLog() {
  const out = EVENT_LOG.slice();
  EVENT_LOG.length = 0;
  return out;
}
function resetEventLog() {
  EVENT_LOG.length = 0;
}
function drawGlint(ctx, x, y, s, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.18, y - s * 0.18, x + s, y);
  ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.18, x, y + s);
  ctx.quadraticCurveTo(x - s * 0.18, y + s * 0.18, x - s, y);
  ctx.quadraticCurveTo(x - s * 0.18, y - s * 0.18, x, y - s);
  ctx.closePath();
  ctx.fill();
}
function chapterAccent(ctx, W, H, t, tone) {
  ctx.save();
  const x = Math.min(W - 300, W * 0.84 + Math.sin(t / 7e3) * 8 - camState.dx * (1 - BG_PARALLAX) * 0.6);
  const y = H * 0.72 + Math.cos(t / 6e3) * 6;
  if (tone === "down") {
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.stroke();
    const ang = Math.PI * 0.62 + Math.sin(t / 5e3) * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * 38, y + Math.sin(ang) * 38);
    ctx.stroke();
  } else if (tone === "up") {
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = PALETTE.up;
    for (let i = 0; i < 3; i++) {
      const bw = 22;
      const bh = 34 + i * 22;
      ctx.fillRect(x - 40 + i * (bw + 12), y + 44 - bh, bw, bh);
    }
  } else {
    ctx.globalAlpha = 0.16;
    drawEmblem3D(ctx, x, y - 40, 46, 1, t, false);
  }
  ctx.restore();
}
function subjectHalo(ctx, cx, cy, r, strength = 0.5) {
  const rr = r * 1.18;
  const g = ctx.createRadialGradient(cx, cy, rr * 0.12, cx, cy, rr);
  g.addColorStop(0, rgba("#F2DDB0", 0.34 * strength));
  g.addColorStop(0.55, rgba("#F2DDB0", 0.16 * strength));
  g.addColorStop(1, rgba("#F2DDB0", 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, rr, 0, Math.PI * 2);
  ctx.fill();
}
function drawK(ctx, x, y, s, lineWidth, color = PALETTE.ink, grow = 1) {
  ctx.save();
  ctx.fillStyle = color;
  const g1 = clamp01(grow * 3);
  const g2 = clamp01((grow - 0.3) / 0.5);
  const g3 = clamp01((grow - 0.8) / 0.2);
  const shaftW = Math.max(2, lineWidth);
  const capW = shaftW * 2.5;
  const capH = Math.max(2.5, s * 0.085);
  const baseW = shaftW * 2.9;
  const baseH = Math.max(2.5, s * 0.11);
  const shaftTop = y - s + capH + s * 0.05;
  const shaftBot = y + s - baseH - s * 0.02;
  const shaftH = Math.max(2, shaftBot - shaftTop);
  if (g1 > 0) {
    const w1 = baseW * (0.55 + 0.45 * g1);
    ctx.beginPath();
    ctx.roundRect(x - w1 / 2, y + s - baseH, w1, baseH, Math.min(baseH * 0.3, w1 / 2));
    ctx.fill();
    const w2 = shaftW * 1.7 * g1;
    const h2 = Math.max(2, s * 0.06);
    ctx.beginPath();
    ctx.roundRect(x - w2 / 2, y + s - baseH - h2, w2, h2, Math.min(h2 * 0.4, w2 / 2));
    ctx.fill();
  }
  if (g2 > 0) {
    const h = shaftH * g2;
    const wTop = shaftW * 0.84;
    ctx.beginPath();
    ctx.moveTo(x - wTop / 2, shaftBot - h);
    ctx.lineTo(x + wTop / 2, shaftBot - h);
    ctx.lineTo(x + shaftW / 2, shaftBot);
    ctx.lineTo(x - shaftW / 2, shaftBot);
    ctx.closePath();
    ctx.fill();
    if (g2 > 0.92 && shaftW > 10) {
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = Math.max(1.2, shaftW * 0.07);
      ctx.lineCap = "round";
      for (const fx of [-0.42, 0, 0.42]) {
        ctx.beginPath();
        ctx.moveTo(x + shaftW * fx * 0.9, shaftTop + shaftH * 0.06);
        ctx.lineTo(x + shaftW * fx, shaftBot - shaftH * 0.03);
        ctx.stroke();
      }
    }
  }
  if (g3 > 0) {
    ctx.beginPath();
    ctx.roundRect(x - capW * g3 / 2, y - s, capW * g3, capH, Math.min(capH * 0.3, capW / 2));
    ctx.fill();
    const eW = shaftW * 1.5 * g3;
    const eH = Math.max(2, s * 0.055);
    ctx.beginPath();
    ctx.roundRect(x - eW / 2, y - s + capH, eW, eH, eH * 0.45);
    ctx.fill();
  }
  ctx.restore();
}
function drawEmblem3D(ctx, x, y, s, grow, t, face = true, turn = 0) {
  void face;
  ctx.save();
  const wPh = Math.sin(t / AMP.kWobblePeriodMs);
  if (grow > 0.15) {
    const shX = x - 4 + wPh * s * 0.04;
    const shY = y + 8 + s * 1.18;
    const a = 0.5 * clamp01(grow * 1.35);
    const g = ctx.createRadialGradient(shX, shY, 2, shX, shY, s * 0.8);
    g.addColorStop(0, rgba(PALETTE.shadow, a));
    g.addColorStop(0.45, rgba(PALETTE.shadow, a * 0.55));
    g.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(shX, shY, s * 0.72 * (0.88 + 0.12 * grow), s * 0.16 * (0.88 + 0.12 * grow), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.shadow, 0.45);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(shX - s * 0.4, shY);
    ctx.lineTo(shX + s * 0.4, shY);
    ctx.stroke();
    const ao = ctx.createRadialGradient(shX, shY, 1, shX, shY, s * 0.3);
    ao.addColorStop(0, rgba(PALETTE.shadow, Math.min(0.62, a * 1.3)));
    ao.addColorStop(0.6, rgba(PALETTE.shadow, a * 0.7));
    ao.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.fillStyle = ao;
    ctx.beginPath();
    ctx.ellipse(shX, shY, s * 0.34, s * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const pivY = y + s * 0.05;
  ctx.translate(x, pivY);
  ctx.rotate(wPh * AMP.kWobbleDeg * Math.PI / 180);
  ctx.translate(-x, -pivY);
  const depth = s * K3D.depthFrac * (0.9 + 0.1 * clamp01(grow)) * (0.85 + 0.15 * camState.scale);
  const axis = (K3D.axisDeg + (80 - K3D.axisDeg) * easeOutCubic(clamp01(turn))) * Math.PI / 180;
  const d = { x: -Math.cos(axis) * depth, y: Math.sin(axis) * depth };
  const W_SHAFT = Math.max(10, s * 0.36);
  drawK(ctx, x + d.x * 0.5, y + d.y * 0.5, s, W_SHAFT + 14, rgba(PALETTE.gold, 0.3), grow);
  drawK(ctx, x + d.x, y + d.y, s, W_SHAFT, PALETTE.goldDeep, grow);
  drawK(ctx, x + d.x * 0.55, y + d.y * 0.55, s, W_SHAFT, "#B08D46", grow);
  drawK(ctx, x, y, s, W_SHAFT + 7, PALETTE.ink, grow);
  drawK(ctx, x, y, s, W_SHAFT, PALETTE.goldDisplay, grow);
  ctx.save();
  ctx.beginPath();
  const L = s * 4;
  ctx.rect(x - L, y - L * 3.2, L * 2, L * 3.2);
  ctx.clip();
  drawK(ctx, x, y, s, W_SHAFT, "#F3DC9E", grow);
  ctx.restore();
  if (grow > 0.1) {
    const ga = clamp01((grow - 0.1) / 0.5);
    const capW = W_SHAFT * 1.75, plW1 = W_SHAFT * 2, plW2 = W_SHAFT * 2.4;
    const capH = s * 0.11, plH = s * 0.1;
    ctx.save();
    ctx.globalAlpha *= ga;
    for (const [pw, ph, pyy, fill] of [
      [capW, capH, -s * 1.02, PALETTE.goldDisplay],
      [plW1, plH, s * 0.94, "#B08D46"],
      [plW2, plH, s * 1.06, PALETTE.goldDeep]
    ]) {
      ctx.fillStyle = fill;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      const rx = x - pw / 2, ry = y + pyy;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(rx, ry, pw, ph, 4) : ctx.rect(rx, ry, pw, ph);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  if (grow > 0.8) {
    ctx.globalAlpha *= clamp01((grow - 0.8) / 0.2);
    const gl = ctx.createRadialGradient(x - s * 0.08, y - s * 0.45, 0.5, x - s * 0.08, y - s * 0.45, s * 0.14);
    gl.addColorStop(0, "rgba(255, 250, 230, 0.9)");
    gl.addColorStop(1, "rgba(255, 250, 230, 0)");
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.ellipse(x - s * 0.08, y - s * 0.45, s * 0.14, s * 0.09, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawK3D(ctx, x, y, s, grow, t, face = true, turn = 0) {
  drawEmblem3D(ctx, x, y, s, grow, t, face, turn);
}
function slideUp(t, dur = 620, dist = 46) {
  const ANT = 250;
  const e = springTo(0, 1, Math.min(Math.max(t - ANT, 0), dur), 200, 18);
  const coil = t < ANT ? Math.sin(t / ANT * Math.PI) * 16 : 0;
  const p = clamp01(t / (dur + ANT));
  return { dy: (1 - e) * dist + coil, a: Math.min(1, p * 2.4) };
}
function popIn(t, dur = 560) {
  const p = clamp01(t / dur);
  return { s: 0.86 + 0.14 * springTo(0, 1, Math.min(Math.max(p, 0) * dur, dur), 170, 21), a: Math.min(1, p * 2) };
}
function dropSettle(t, dur = 560, dist = 18) {
  const e = easeOutBack(clamp01(t / dur));
  return { dy: (1 - e) * dist, a: Math.min(1, t / dur * 2.2) };
}
function scalePunch(age, dur = 200, amp = 0.035) {
  if (age < 0 || age > dur) return 1;
  const p = age / dur;
  return 1 + amp * Math.sin(p * Math.PI) * (1 - p);
}
function kWipe(ctx, W, H, tMs, dur = 420) {
  if (tMs < 0 || tMs > dur) return;
  const p = tMs / dur;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const a = Math.sin(p * Math.PI);
  const cx = -W * 0.25 + e * W * 1.5;
  const ribbonW = W * 0.16;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(W / 2, H / 2);
  ctx.rotate(0.244);
  ctx.translate(-W / 2, -H / 2);
  const g = ctx.createLinearGradient(cx - ribbonW / 2, 0, cx + ribbonW / 2, 0);
  g.addColorStop(0, rgba(PALETTE.gold, 0));
  g.addColorStop(0.35, rgba(PALETTE.gold, 0.14 * a));
  g.addColorStop(0.55, rgba("#F2E2B8", 0.2 * a));
  g.addColorStop(0.8, rgba(PALETTE.gold, 0.12 * a));
  g.addColorStop(1, rgba(PALETTE.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - ribbonW / 2, -H * 0.25, ribbonW, H * 1.5);
  const edgeX = cx + ribbonW * 0.42;
  const eg = ctx.createLinearGradient(edgeX - 44, 0, edgeX + 44, 0);
  eg.addColorStop(0, rgba("#FFF6DC", 0));
  eg.addColorStop(0.5, rgba("#FFF6DC", 0.34 * a));
  eg.addColorStop(1, rgba("#FFF6DC", 0));
  ctx.fillStyle = eg;
  ctx.fillRect(edgeX - 44, -H * 0.25, 88, H * 1.5);
  for (let i = 0; i < 5; i++) {
    const gy = H * (0.12 + hash01(i * 7.7) * 0.76);
    const gx = cx - ribbonW * (0.3 + hash01(i * 3.1) * 0.5);
    const gs = (10 + hash01(i * 9.3) * 12) * a;
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.beginPath();
    ctx.moveTo(gx, gy - gs);
    ctx.quadraticCurveTo(gx + gs * 0.2, gy - gs * 0.2, gx + gs, gy);
    ctx.quadraticCurveTo(gx + gs * 0.2, gy + gs * 0.2, gx, gy + gs);
    ctx.quadraticCurveTo(gx - gs * 0.2, gy + gs * 0.2, gx - gs, gy);
    ctx.quadraticCurveTo(gx - gs * 0.2, gy - gs * 0.2, gx, gy - gs);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
function microShake(t, t0, amp) {
  logEvent(t0, t0 + 450, "microShake");
  const age = t - t0;
  if (age < 0 || age > 80) return { dx: 0, dy: 0 };
  const decay = Math.sin(age / 80 * Math.PI);
  const f = Math.floor(t / 33.33);
  const a = amp ?? AMP.microShakePx;
  return {
    dx: (hash01(f * 13.7 + 0.5) - 0.5) * a * 2 * decay,
    dy: (hash01(f * 29.3 + 5.5) - 0.5) * a * 2 * decay
  };
}
function impactRing(ctx, cx, cy, t, t0, r = 150, scale = 1, col = PALETTE.gold) {
  const age = t - t0;
  logEvent(t0, t0 + 380, "impactRing");
  if (age < 0 || age > 380) return;
  const p = age / 380;
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.85;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(2.5, 22 * (1 - p)) * (scale > 1 ? 1.4 : 1);
  ctx.beginPath();
  ctx.arc(cx, cy, r * scale * (0.22 + 0.78 * easeOutCubic(p)), 0, Math.PI * 2);
  ctx.stroke();
  if (scale > 1 && age > 130) {
    const p2 = (age - 130) / 380;
    ctx.globalAlpha = (1 - p2) * 0.45;
    ctx.lineWidth = Math.max(2, 14 * (1 - p2));
    ctx.beginPath();
    ctx.arc(cx, cy, r * scale * (0.22 + 0.78 * easeOutCubic(p2)) * 1.25, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
function heroImpact(ctx, cx, cy, t, t0, opts = {}) {
  const r = opts.r ?? 320;
  const col = opts.col ?? PALETTE.gold;
  const nDebris = opts.debris ?? 9;
  if (opts.ring !== false) impactRing(ctx, cx, cy, t, t0, r, 1.3, col);
  const age = t - t0;
  if (age >= 0 && age < 460) {
    const p = age / 460;
    ctx.save();
    for (let i = 0; i < nDebris; i++) {
      const a = hash01(i * 11.3) * Math.PI * 2;
      const dist = (0.25 + 0.75 * easeOutCubic(p)) * r * (0.55 + hash01(i * 5.1) * 0.5);
      const x = cx + Math.cos(a) * dist;
      const y = cy + Math.sin(a) * dist * 0.7;
      const s = (7 + hash01(i * 7.7) * 8) * (1 - p);
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.fillStyle = i % 3 === 0 ? PALETTE.goldDisplay : col;
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.7, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s * 0.7, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  {
    const a2 = t - t0;
    if (a2 >= 0 && a2 < 220) {
      const decay = 1 - a2 / 220;
      const f = Math.floor(t / 33.33);
      const amp = opts.shakeAmp ?? HERO.shakePx;
      return {
        dx: (hash01(f * 17.3 + 0.5) - 0.5) * amp * 2 * decay,
        dy: (hash01(f * 31.9 + 5.5) - 0.5) * amp * 1.4 * decay
      };
    }
  }
  return { dx: 0, dy: 0 };
}

// src/lib/engine/particles.ts
var SCENE_KIND = {
  // E1 FIX (market review §2.2 — THE FOG FLATTENS THE MID-FIELD): every
  // frame stacked grain + 10 bg bokeh + up to 18 fg discs + vignette +
  // subject halo — the atmosphere stack diluted the engine's own law
  // (ONE dark mass + ONE bright mass) into mush. The fg bokeh pass is
  // already cut (B19) and the grain sits below the feed floor; the
  // remaining fog is THIS emitter layer: 46 gold discs at up to 0.52
  // alpha over the data scenes. Premium dark-field work is HIGH
  // CONTRAST — the emitters halve in count and drop one full alpha
  // register: they stay as a whisper of room air, never as fog over the
  // reading surfaces.
  // the estate register — gold dust in the wealth/data rooms
  statCards: "gold",
  barsCompare: "gold",
  splitNumbers: "gold",
  pieChart: "gold",
  dotGrid: "gold",
  stackDiagram: "gold",
  trioColumns: "gold",
  balanceScale: "gold",
  stateMap: "gold",
  twinNumbers: "ember",
  scorecard: "gold",
  // the gravity register — cool mist
  stampCard: "mist",
  quoteCard: "mist",
  // the conviction register — warm embers
  // F-S11/U4 (market review): statement frames still own the frame, but a
  // sparse cool-mist register keeps 6-9s holds alive (MonitorYT: life on
  // holds, not churn) — mist is the lowest-alpha emitter by design.
  bigText: "mist",
  takeaways: "ember",
  endScreen: "ember",
  commentPrompt: "gold",
  // the walk scenes — foot-level dust
  host: "dust"
};
function emitterKindFor(sceneType) {
  return SCENE_KIND[sceneType] ?? "none";
}
function drawParticles(ctx, W, H, t, kind, seed) {
  if (kind === "none") return;
  const camX = camState.dx * (1 - 0.45);
  const camY = camState.dy * (1 - 0.45);
  const counts = { dust: 8, gold: 9, mist: 6, ember: 4 };
  const N = counts[kind] ?? 0;
  ctx.save();
  for (let i = 0; i < N; i++) {
    const band = i % 2;
    const depth = band === 0 ? 0.95 : 0.6;
    const r = (band === 0 ? 4.6 : 3.2) * camState.scale;
    let x, y, a, col;
    if (kind === "gold") {
      const ph = (t / 5200 * (0.7 + hash01(i * 3.3) * 0.6) + hash01(i)) % 1;
      x = (hash01(i * 5.1 + seed) * W + drift(t / 8e3 + i, i) * 30 - camX * depth + W) % W;
      y = (H * (1.05 - ph) - camY * depth + H * 2) % H;
      a = (0.15 + hash01(i * 7.9) * 0.11) * Math.sin(ph * Math.PI) * depth;
      col = hash01(i * 11.1) < 0.75 ? PALETTE.goldDisplay : "#E8DCC0";
    } else if (kind === "mist") {
      const ph = (t / 9e3 * (0.6 + hash01(i * 2.9) * 0.8) + hash01(i * 1.7)) % 1;
      x = (hash01(i * 6.7 + seed) * W + Math.sin(t / 4600 + i) * 46 - camX * depth + W) % W;
      y = (H * ph - camY * depth + H * 2) % H;
      a = (0.09 + hash01(i * 9.7) * 0.06) * Math.sin(ph * Math.PI) * depth;
      col = "#8FA0BC";
    } else if (kind === "ember") {
      const ph = (t / 3400 * (0.8 + hash01(i * 4.1) * 0.5) + hash01(i * 2.3)) % 1;
      x = (hash01(i * 8.3 + seed) * W + drift(t / 5200 + i * 2, i) * 44 - camX * depth + W) % W;
      y = (H * (1.08 - ph) - camY * depth + H * 2) % H;
      a = (0.19 + hash01(i * 5.7) * 0.13) * Math.sin(ph * Math.PI) * depth;
      col = hash01(i * 13.3) < 0.6 ? "#E9C97E" : "#C96A4E";
    } else {
      const cyc = 2400;
      const ph = (t + i * 380) % cyc / cyc;
      if (ph > 0.27) continue;
      const kick = Math.sin(ph / 0.27 * Math.PI);
      x = (hash01(i * 9.2 + seed) * W + kick * 30 * (hash01(i) < 0.5 ? -1 : 1) - camX * depth + W) % W;
      y = H * 0.86 - kick * 26 * depth - camY * depth;
      a = 0.12 * kick * depth;
      col = "#9D947E";
    }
    ctx.globalAlpha = Math.max(0, Math.min(0.6, a));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
    g.addColorStop(0, rgba(col, 1));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// src/lib/engine/scene-context.ts
var DEDUP_THRESHOLD = 0.6;
var headlineWords = [];
var normWord = (w) => w.toLowerCase().replace(/[^a-z0-9%]/g, "");
function resetHeadlineDedup() {
  headlineWords = [];
}
function declareOnScreenHeadline(text) {
  const words = text.split(/\s+/).map(normWord).filter(Boolean);
  if (words.length) headlineWords = words;
}
function captionDuplicatesHeadline(windowWords) {
  if (!headlineWords.length || !windowWords.length) return 0;
  const ws = windowWords.map(normWord).filter(Boolean);
  if (!ws.length) return 0;
  const head = new Set(headlineWords);
  let hits = 0;
  for (const w of ws) if (head.has(w)) hits++;
  const ov = hits / ws.length;
  if (ov >= 0.9) return 1;
  if (ov >= DEDUP_THRESHOLD) return 0.75;
  if (ws.length >= 2) {
    const tail = `${ws[ws.length - 2]} ${ws[ws.length - 1]}`;
    const headStr = headlineWords.join(" ");
    if (headStr.includes(tail) && !/^(that|this|it|is|a|an|the|of|and|to|in|on|for|with)$/.test(ws[ws.length - 2])) return 0.75;
  }
  return 0;
}
var REACTIONS = {
  // The AURUM reaction beats — three held-camera pushes per film, keyed by
  // sceneKey. The pivots sit on each frame's hero mass (the colliding
  // numerals, the statement block, the closing line), so the close-up
  // frames the IDEA, not just a face.
  "co-open": { atFrac: 0.55, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.paradox, px: 960, py: 540 },
  "pe-close": { atFrac: 0.35, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.fund, px: 960, py: 470 },
  "cl-kept": { atFrac: 0.35, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.three, px: 960, py: 500 },
  // U10 (§P1 — MAKE THE MOUTH EARN ITS LIP-SYNC): the film's five payoff
  // beats get the reaction close-up (faceScale 1.35 + the DOF veil the
  // director already hangs on rP) — the collide had the grammar; the
  // 1014 stamp, the scale, the price line and the scorecard join it.
  // Lip-sync that cannot be seen is spent effort; these beats frame the
  // face so it reads.
  "te-1014": { atFrac: 0.42, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.fund, px: 960, py: 490 },
  "te-scale": { atFrac: 0.48, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.paradox, px: 960, py: 500 },
  "te-tools": { atFrac: 0.52, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.fund, px: 960, py: 480 },
  "sc-five": { atFrac: 0.4, durMs: AMP.reactionWindowMs, amp: AMP.reactionAmp.three, px: 960, py: 470 }
};
function reactionAt(sceneKey, gt, d, ampScale = 1) {
  const spec = REACTIONS[sceneKey];
  if (!spec) return 0;
  const dur = Math.min(spec.durMs, Math.max(900, d * 0.3));
  let start = Math.max(1400, d * spec.atFrac);
  start = Math.min(start, Math.max(800, d - dur - 250));
  return window4(gt, start, start + 320, start + dur - 320, start + dur) * ampScale;
}

// src/lib/engine/textfx.ts
function drawCaptions(ctx, W, H, tMs, lines, style) {
  if (style.mode === "off" || !lines.length) return;
  let active = null;
  for (const l of lines) {
    if (tMs >= l.start - 120 && tMs <= l.end + 260) active = l;
  }
  if (!active) return;
  const words = active.words;
  const maxRows = Math.max(1, Math.min(2, style.maxRows ?? 2));
  const maxWords = Math.max(3, style.maxWords ?? 6);
  const fontSize = 46;
  const maxW = Math.min(W - 460, W * 0.66);
  setFont(ctx, fontSize, 700, FONT_UI);
  const spaceW = ctx.measureText(" ").width;
  let lastSpoken = -1;
  for (let i = 0; i < words.length; i++) {
    if (tMs >= words[i].t) lastSpoken = i;
  }
  const len = words.length;
  let winStart = len <= maxWords ? 0 : Math.max(0, Math.min(lastSpoken - 2, len - maxWords));
  let winEnd = Math.min(len, winStart + maxWords);
  if (lastSpoken >= 0 && winEnd <= lastSpoken) {
    winStart = Math.max(0, lastSpoken - 1);
    winEnd = Math.min(len, winStart + maxWords);
  }
  const continued = winStart > 0;
  const MARK_W = 20;
  const ellW = continued ? MARK_W : 0;
  let trails = winEnd < len;
  let trlW = trails ? MARK_W : 0;
  let winWords = words.slice(winStart, winEnd);
  const measure = (ws) => ws.reduce((n, wd) => n + ctx.measureText(wd.w).width + spaceW, 0) - (ws.length ? spaceW : 0);
  let rows = [];
  if (maxRows === 1) {
    while (winWords.length && measure(winWords) + ellW + trlW > maxW && winWords.length > Math.min(3, lastSpoken - winStart + 1)) {
      winWords = winWords.slice(0, -1);
    }
    if (winWords.length < winEnd - winStart) trails = true;
    if (winWords.length) rows = [winWords];
  } else {
    const total = measure(winWords);
    if (total + ellW + trlW <= maxW) {
      rows = [winWords];
    } else {
      const breaks = [];
      winWords.forEach((wd, i) => {
        if (i < winWords.length - 1 && /[,;:.!?—–”)%]$/.test(wd.w)) breaks.push(i + 1);
      });
      let best = -1;
      let bestScore = Infinity;
      for (const b of breaks) {
        const w1 = measure(winWords.slice(0, b));
        const w2 = total - w1 - spaceW;
        if (w1 + ellW <= maxW && w2 + trlW <= maxW) {
          const score = Math.abs(w1 - total / 2);
          if (score < bestScore) {
            bestScore = score;
            best = b;
          }
        }
      }
      if (best > 0) {
        while (best > 1 && (best < 2 || winWords.length - best < 2)) best--;
        rows = [winWords.slice(0, best), winWords.slice(best)];
      } else {
        const r0 = [];
        const r1 = [];
        let rw = ellW;
        let cur = 0;
        let placed = 0;
        for (const wd of winWords) {
          const ww = ctx.measureText(wd.w).width;
          if (rw + ww > maxW && (cur === 0 ? r0.length : r1.length) > 0) {
            if (cur === 1) break;
            cur = 1;
          }
          (cur === 0 ? r0 : r1).push(wd);
          placed++;
          rw = (cur === 0 ? measure(r0) : measure(r1)) + (cur === 0 ? ellW : 0);
        }
        if (placed < winWords.length) trails = true;
        rows = [r0, r1].filter((r) => r.length);
      }
    }
  }
  if (!rows.length) return;
  trlW = trails ? MARK_W : 0;
  const dupStrength = style.dedup ? captionDuplicatesHeadline(rows.flat().map((wd) => wd.w)) : 0;
  if (dupStrength === 1) return;
  const ghostCaption = dupStrength === 0.75;
  const rowH = fontSize + 22;
  const pillRows = maxRows === 2 ? 2 : rows.length;
  const totalH = pillRows * rowH + 24;
  const baseY = style.baseY ?? H - 128;
  const widest = Math.max(
    ...rows.map((r, i) => measure(r) + (i === 0 ? ellW : 0) + (i === rows.length - 1 ? trlW : 0))
  );
  const fadeIn = clamp01((tMs - (active.start - 380)) / 120);
  const fadeOut = 1 - clamp01((tMs - active.end) / 120);
  const fade = Math.min(fadeIn, fadeOut);
  const enterMs = tMs - active.start;
  const enterE = springTo(0, 1, Math.min(Math.max(enterMs, 0), 420), 200, 24);
  const enterDy = (1 - enterE) * 14;
  registerPill(W / 2 - widest / 2 - 34, baseY - totalH + 4, widest + 68, totalH, ghostCaption);
  ctx.save();
  const px = W / 2 - widest / 2 - 34;
  const py = baseY - totalH + 4;
  ctx.globalAlpha = fade;
  ctx.translate(0, enterDy);
  if (ghostCaption) {
    ctx.globalAlpha = fade * 0.62;
    const pcY = baseY - totalH / 2;
    ctx.translate(W / 2, pcY);
    ctx.scale(0.8, 0.8);
    ctx.translate(-W / 2, -pcY);
  }
  ctx.fillStyle = rgba(PALETTE.shadow, 0.38);
  roundRect(ctx, px - 4, py, widest + 68, totalH, 18);
  ctx.fill();
  ctx.fillStyle = "rgba(13,18,28,0.72)";
  roundRect(ctx, px, py, widest + 68, totalH, 18);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
  roundRect(ctx, px, py, widest + 68, totalH, 18);
  ctx.stroke();
  ctx.fillStyle = rgba(PALETTE.gold, 0.55);
  roundRect(ctx, px + 3, py + 24, 7, Math.max(10, totalH - 48), 3.5);
  ctx.fill();
  ctx.fillStyle = PALETTE.goldDisplay;
  roundRect(ctx, px + 3, py + 24, 7, Math.max(10, (totalH - 48) * 0.42), 3.5);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(0, enterDy);
  ctx.textBaseline = "middle";
  setFont(ctx, fontSize, 700, FONT_UI);
  rows.forEach((row, ri) => {
    const last2 = ri === rows.length - 1;
    const rowW = measure(row) + (ri === 0 ? ellW : 0) + (last2 ? trlW : 0);
    let x = W / 2 - widest / 2;
    const y = py + 22 + (pillRows - rows.length) * rowH + ri * rowH + fontSize / 2;
    for (const w of row) {
      const spoken = tMs >= w.t;
      const activeW = spoken && tMs <= w.t + w.d + 90;
      const since = tMs - w.t;
      const punch = activeW && since >= 0 && since < 260;
      if (punch) {
        const k = 1 + 0.06 * Math.sin(clamp01(since / 260) * Math.PI);
        const ww = ctx.measureText(w.w).width;
        ctx.save();
        ctx.translate(x + ww / 2, y);
        ctx.scale(k, k);
        ctx.fillStyle = PALETTE.goldInk;
        ctx.fillText(w.w, -ww / 2, 0);
        ctx.restore();
      } else {
        ctx.fillStyle = spoken ? PALETTE.ink : rgba("#98A2B4", 0.92);
        ctx.fillText(w.w, x, y);
      }
      if (style.mode === "karaoke" && activeW) {
        const ww = ctx.measureText(w.w).width;
        const sweep = clamp01((tMs - w.t) / Math.max(w.d, 80));
        ctx.fillStyle = PALETTE.goldDisplay;
        roundRect(ctx, x - 2, y + fontSize * 0.6, (ww + 4) * easeOutQuad(sweep), 8, 4);
        ctx.fill();
      }
      x += ctx.measureText(w.w).width + spaceW;
    }
    if (last2 && trails && trlW > 0) {
      ctx.fillStyle = rgba(PALETTE.gold, 0.75);
      for (let di = 0; di < 3; di++) {
        ctx.beginPath();
        ctx.arc(x + 8 + di * 9, y + 4, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  ctx.restore();
}
function drawChapterCard(ctx, W, H, t, dur, index, title2, progress, totalChapters = 10, tone = "up") {
  const p = clamp01((t - 240) / Math.max(1, Math.min(dur - 240, 300)));
  const out = clamp01((t - (dur - 300)) / 300);
  const a = Math.min(1, p * 1.4) * (1 - easeInOutSine(out));
  ctx.save();
  ctx.globalAlpha = a;
  const base2 = ctx.createLinearGradient(0, 0, 0, H);
  base2.addColorStop(0, PALETTE.bgTop);
  base2.addColorStop(1, PALETTE.bgBottom);
  ctx.fillStyle = base2;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const toneMain = tone === "down" ? PALETTE.down : tone === "gold" ? PALETTE.gold : tone === "neutral" ? "#5A6C8C" : PALETTE.up;
  glowBlob(ctx, W * 0.82, H * 0.16, W * 0.5, toneMain, 0.17);
  glowBlob(ctx, W * 0.1, H * 0.9, W * 0.42, "#3E4E6E", 0.12);
  ctx.restore();
  drawStageWorld(ctx, W, H, t);
  ctx.save();
  ctx.globalAlpha = a * 0.88 * easeOutCubic(clamp01(t / 400));
  setFont(ctx, 460, 700, FONT_DISPLAY);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = PALETTE.goldNumeral;
  ctx.fillText(String(index).padStart(2, "0"), W * 0.46, H * 0.335);
  ctx.restore();
  {
    const capTop = H * 0.335 - 460 * 0.73;
    if (capTop < 12) {
      throw new Error("chapterCard: ghost numeral cap enters the top crop-safe area (B6 regression)");
    }
  }
  ctx.save();
  ctx.globalAlpha = a * 0.5;
  drawEmblem3D(ctx, W * 0.76, H * 0.44, 250, 0.45 + 0.45 * easeOutCubic(clamp01(t / 700)), t, false);
  ctx.restore();
  chapterAccent(ctx, W, H, t, tone);
  {
    const total2 = 8;
    const mapY = H * 0.72;
    setFont(ctx, 64, 700, FONT_DISPLAY);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (let i = 1; i <= total2; i++) {
      const mx = W * (0.5 + (i - (total2 + 1) / 2) * 0.088);
      const cur = i === index;
      const mapA = easeOutCubic(clamp01((t - 180 - i * 40) / 320));
      ctx.globalAlpha = a * mapA;
      ctx.fillStyle = cur ? PALETTE.goldNumeral : rgba(PALETTE.ink, 0.3);
      ctx.fillText(String(i).padStart(2, "0"), mx, mapY);
      if (i < total2) {
        ctx.strokeStyle = rgba(PALETTE.ink, 0.16);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(mx + 70, mapY - 24);
        ctx.lineTo(mx + W * 0.088 - 70, mapY - 24);
        ctx.stroke();
      }
    }
  }
  {
    const ga = a * 0.12 * easeOutCubic(clamp01((t - 500) / 600));
    if (ga > 4e-3) {
      ctx.save();
      ctx.globalAlpha = ga;
      ctx.strokeStyle = PALETTE.gold;
      ctx.fillStyle = PALETTE.gold;
      ctx.lineWidth = 10;
      const gx = W * 0.235, gy = H * 0.58;
      if (index === 1) {
        ctx.beginPath();
        ctx.arc(gx, gy, 118, -Math.PI / 2, Math.PI * 0.7);
        ctx.stroke();
        ctx.globalAlpha = ga * 0.7;
        ctx.beginPath();
        ctx.arc(gx, gy, 118, Math.PI * 0.7, Math.PI * 1.5);
        ctx.stroke();
      } else if (index === 2) {
        for (const [pxo, pr] of [[-52, 60], [58, 48]]) {
          ctx.beginPath();
          ctx.arc(gx + pxo, gy - pr - 20, pr, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(gx + pxo, gy + 96, pr * 1.7, pr * 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (index === 3) {
        for (let si = 0; si < 3; si++) {
          const sw = 250 - si * 52;
          ctx.fillRect(gx - sw / 2, gy + 110 - si * 58, sw, 42);
        }
      } else if (index === 4) {
        ctx.beginPath();
        ctx.moveTo(gx - 148, gy - 78);
        ctx.lineTo(gx + 148, gy - 98);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(gx, gy - 88);
        ctx.lineTo(gx, gy + 128);
        ctx.stroke();
        for (const [pxo, pyo] of [[-148, -78], [148, -98]]) {
          ctx.beginPath();
          ctx.moveTo(gx + pxo, gy + pyo);
          ctx.lineTo(gx + pxo - 42, gy + pyo + 58);
          ctx.lineTo(gx + pxo + 42, gy + pyo + 58);
          ctx.closePath();
          ctx.fill();
        }
      } else if (index === 5) {
        for (const pxo of [-118, 0, 118]) {
          ctx.fillRect(gx + pxo - 25, gy - 86, 50, 200);
          ctx.fillRect(gx + pxo - 38, gy - 112, 76, 20);
        }
      } else {
        for (let ri = 0; ri < 5; ri++) {
          ctx.globalAlpha = ga * (0.7 + ri * 0.07);
          ctx.fillRect(gx - 148, gy - 98 + ri * 50, 296 - ri % 2 * 38, 24);
        }
      }
      ctx.restore();
    }
  }
  const cw = 120 + 480 * easeOutCubic(p);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - cw / 2, H * 0.44);
  ctx.lineTo(W / 2 + cw / 2, H * 0.44);
  ctx.stroke();
  setFont(ctx, 30, 600);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = "center";
  const kicker2 = `CHAPTER ${String(index).padStart(2, "0")}`;
  const kw = ctx.measureText(kicker2).width;
  ctx.fillText(kicker2, W / 2, H * 0.485);
  const kY = H * 0.485;
  for (const side of [-1, 1]) {
    const kx = W / 2 + side * (kw / 2 + 40);
    ctx.save();
    ctx.fillStyle = PALETTE.gold;
    const u = 13;
    ctx.fillRect(kx - 2.5, kY - u, 5, u * 2);
    ctx.fillRect(kx - 7, kY - u - 3, 14, 4);
    ctx.fillRect(kx - 8, kY + u, 16, 4);
    ctx.restore();
  }
  setFont(ctx, 62, 700, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.ink;
  const size = fitShrink(ctx, title2, W - 400, 62, FONT_DISPLAY);
  void size;
  ctx.fillText(title2, W / 2, H * 0.56);
  const total = Math.max(2, totalChapters);
  const dotR = 9;
  const gap = 32;
  const startX = W / 2 - (total - 1) * gap / 2;
  const dotY = H * 0.63;
  if (total > 1) {
    ctx.strokeStyle = rgba(PALETTE.grid, 0.55);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(startX, dotY);
    ctx.lineTo(startX + (total - 1) * gap, dotY);
    ctx.stroke();
    const activeX = startX + (index - 1) * gap;
    const fillP = easeOutCubic(clamp01((t - 600) / 500));
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(startX, dotY);
    ctx.lineTo(startX + (activeX - startX) * fillP, dotY);
    ctx.stroke();
  }
  for (let i = 0; i < total; i++) {
    const filled = i / (total - 1) <= progress;
    const active = i === index - 1;
    const x = startX + i * gap;
    if (active) {
      ctx.beginPath();
      ctx.arc(x, dotY, dotR + 6, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.65);
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, dotY, active ? dotR + 3 : filled ? dotR : dotR * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = filled ? active ? PALETTE.goldDeep : PALETTE.gold : rgba(PALETTE.grid, 0.6);
    ctx.fill();
  }
  {
    ctx.save();
    ctx.globalAlpha = a * 0.2 * easeOutCubic(clamp01((t - 150) / 600));
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    const kS = H * 0.4;
    const kx = W * 0.3, ky = H * 0.46;
    ctx.beginPath();
    ctx.rect(kx - kS * 0.14, ky - kS, kS * 0.28, 548 - (ky - kS));
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(kx - kS * 0.14, 634, kS * 0.28, 822 - 634);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(kx - kS * 0.14, 886, kS * 0.28, 925 - 886);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(kx - kS * 0.2, ky - kS - kS * 0.09, kS * 0.4, kS * 0.09);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(kx - kS * 0.22, ky + kS, kS * 0.44, kS * 0.08);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function fitShrink(ctx, text, maxW, size, family) {
  let s = size;
  let rendered = setFont(ctx, s, 700, family);
  while (ctx.measureText(text).width > maxW && s > 30) {
    s -= 2;
    const next = setFont(ctx, s, 700, family);
    if (next === rendered) break;
    rendered = next;
  }
  return rendered;
}
function drawWatermark(ctx, W, channelName, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(58, 52);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-2.5, -14, 5, 28);
  ctx.fillRect(-9, -17, 18, 5);
  ctx.fillRect(-10, 13, 20, 5);
  setFont(ctx, TYPE_FLOOR, 600);
  ctx.fillStyle = rgba(PALETTE.ink, 0.92);
  ctx.textAlign = "left";
  const wn = channelName.toUpperCase();
  ctx.fillText(wn, 24, 8);
  const tw = ctx.measureText(wn).width;
  ctx.restore();
  registerFixed("watermark", 40, 30, Math.max(240, 42 + tw), 46);
  void W;
}
function drawChapterLabel(ctx, W, label, t, showFor = 4200) {
  if (t > showFor) return;
  const aIn = clamp01(t / 400);
  const aOut = 1 - clamp01((t - (showFor - 500)) / 500);
  const a = aIn * aOut;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a * 0.9;
  setFont(ctx, TYPE_FLOOR, 600);
  const tw = ctx.measureText(label).width;
  const x = W - 96 - tw - 40;
  const pillH = 60;
  ctx.fillStyle = "rgba(13,18,28,0.85)";
  roundRect(ctx, x, 44, tw + 44, pillH, pillH / 2);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
  roundRect(ctx, x, 44, tw + 44, pillH, pillH / 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.textAlign = "left";
  ctx.fillText(label, x + 22, 44 + pillH / 2 + TYPE_FLOOR * 0.35);
  registerFixed("chapterLabel", x, 44, tw + 44, pillH);
  ctx.restore();
}
function drawProgressBar(ctx, W, H, progress, chapterFracs) {
  const y = H - 8;
  ctx.save();
  ctx.fillStyle = rgba("#8B95A8", 0.35);
  roundRect(ctx, 0, y, W, 8, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.goldDisplay;
  roundRect(ctx, 0, y, W * clamp01(progress), 8, 0);
  ctx.fill();
  for (const f of chapterFracs) {
    ctx.fillStyle = rgba(PALETTE.goldDisplay, 0.9);
    ctx.beginPath();
    ctx.arc(f * W, y + 4, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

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
          title: "The anatomy of an estate plan \xB7 % of families",
          // F-12: the % is a share of families, not a progress bar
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
        // U5 (market review): the VO narrates a DESCENDING CURVE — the beat
        // now draws one (the completion-anatomy data as a falling line) with
        // the statement as its caption. Narration and screen finally match.
        scene: P("curve", "da-curve", {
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
          lines: ["Uncomprehended.", "Uncoordinated.", "Out of date."]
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
        dropOutHard: true,
        scene: P("bigText", "da-thesis", {
          lines: ["Distribution is solved.", "Continuity is not."],
          stamp: "THE THESIS"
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
          centerBig: "60%",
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
          dataChip: { big: "1987", label: "one flawed study \u2014 CFA Institute \xB7 Jim Grubman" },
          // U3: the myth debunk gets the body's own dismay (facepalm), not
          // a presenting smile — the pose exists, the beat never used it.
          gesture: "facepalm"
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
        // U13 (§P2 — THE RHYTHM LAW): this beat broke the law twice over —
        // the third quote/typography plate in a row (stampCard → quote →
        // quote) and 48s without the figure in the window. The quote's own
        // words move to the host's serif headline: the figure DELIVERS the
        // prophecy instead of a card narrating it. Same VO, existing grammar.
        scene: P("host", "pe-prophecy", {
          kicker: "JIM GRUBMAN \xB7 VIA CFA INSTITUTE",
          headline: "\u201CIt then becomes a self-fulfilling prophecy.\u201D"
        })
      },
      {
        vo: "So what do the confident families do instead? Back to Bernstein's two-hundred-million-dollar cohort. They split respondents by confidence in their estate planning, and the difference was stark:",
        pauseAfter: 550,
        scene: P("host", "pe-instead", {
          // U3: earned optimism — the raised fist beside the head (thumbsUp)
          gesture: "thumbsUp",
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
          lines: ["Documents transfer assets.", "Only process transfers judgment."],
          stamp: "THE PROCESS",
          // U3: the close beat hurries IN (one fast stride) — urgency the
          // camera cannot fake. stewardText maps this to walkFrom + 700ms.
          entrance: "hurry"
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
          lines: ["96% talk.", "35% govern.", "The gap is where plans quietly go unfinished."],
          stamp: "THE GAP"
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
          sub: "transfer taxes \u2192 income taxes. Specifically: basis.",
          // U5 (SHOW WHAT THE NARRATION NARRATES): the VO cites "twenty
          // percent of respondents reviewed their plan because of it" —
          // the number now draws as the inline stat chip under the sub.
          stat: { big: "20%", label: "reviewed their plan after the law" }
        })
      },
      {
        vo: "Under Section 1014 of the tax code, assets held until death receive a step-up in cost basis to fair market value. The capital gain that accrued over your lifetime is, for income tax purposes, erased.",
        pauseAfter: 600,
        scene: P("statCards", "te-1014", {
          // V11: the section sign at display weight reads as "$" in the
          // feed twin — the numeral is clean, the citation rides the tag.
          cards: [
            { big: "1014", label: "step-up in basis at death \u2014 the lifetime gain is erased for income tax", tone: "gold", tag: "IRC \xA71014" }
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
          // U3: the risk register gets the recoil body (shock), not a smile
          gesture: "shock",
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
            { code: "WA", label: "WA \xB7 own estate tax", tone: "down" },
            // F-SM1 (market review): the remaining estate-tax jurisdictions
            // (the beat's cited Tax Foundation 2026 list) render as the
            // mini-plate row — "twelve states plus DC" becomes countable.
            { code: "CT", label: "CT", tone: "down" },
            { code: "HI", label: "HI", tone: "down" },
            { code: "IL", label: "IL", tone: "down" },
            { code: "ME", label: "ME", tone: "down" },
            { code: "MD", label: "MD", tone: "down" },
            { code: "MN", label: "MN", tone: "down" },
            { code: "RI", label: "RI", tone: "down" },
            { code: "VT", label: "VT", tone: "down" },
            { code: "DC", label: "DC", tone: "down" }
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
        dropOutHard: true,
        scene: P("bigText", "te-price", {
          lines: ["The unfinished plan collects structures.", "The finished plan prices them."],
          stamp: "PRICE IT"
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
        dropOut: true,
        dropOutHard: true,
        scene: P("scorecard", "sc-five", {
          // U3: the save frame gets the run-the-test-with-me staging — the
          // steward settles onto a perch beside the ledger (sitBack) instead
          // of standing through the test.
          seat: true,
          focus: -1
        })
      },
      {
        vo: "Layer one \u2014 Documents. Will, powers of attorney, healthcare directives, and the right trusts \u2014 current, signed, and funded. Remember: forty-four percent titling completion in the BNY data. An unfunded trust is an empty container.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", {
          // A4 (Frame Audit): the sitBack perch ships on two focus beats (the
          // sit+touch blend lowered to the 0.45 register — it stopped reading
          // as a crouch), restoring the staging variety the keyed pose was
          // built for. Benchmark: the report's staging-variety note.
          seat: true,
          focus: 0
        })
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
        scene: P("scorecard", "sc-five", { seat: true, focus: 4 })
        // A4: the Rhythm focus beat takes the perch too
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
        dropOutHard: true,
        scene: P("bigText", "cl-kept", {
          lines: ["Wealth is created by taking risk.", "It is kept by removing ambiguity."]
        })
      },
      {
        vo: "Three things before you go.",
        pauseAfter: 500,
        // U13 (§P2 — THE RHYTHM LAW): the takeaways preview was the third
        // typography-led beat in a row (bigText → takeaways → takeaways)
        // and the longest figure-less stretch of the close. The film's own
        // rail line becomes the host's headline — he walks in and SAYS the
        // three takeaways are coming; the focused cards keep their beats.
        scene: P("host", "cl-three", {
          kicker: "THE CLOSE",
          headline: "Three things before you go.",
          // U3: he counts 1-2-3 on his fingers — the beat announces a
          // three-item list; the count glyphs exist, the beat never used them.
          gesture: "count1"
        })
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

// src/lib/engine/analytics-data.json
var analytics_data_default = {
  video: {
    videoId: "",
    publishedAt: "",
    fetchedAt: ""
  },
  beats: {},
  thumbnails: [
    {
      variant: 0,
      label: "A",
      hypothesis: 'The teal K + rocket chart + "FEELING BROKE?" \u2014 identity-first: the chart proves the story before the click.'
    },
    {
      variant: 1,
      label: "B",
      hypothesis: "Gold K on the split field \u2014 warmth-first: the brand color carries the emotion the words don't have to."
    },
    {
      variant: 2,
      label: "C",
      hypothesis: '"STILL BROKE?" stacked headline \u2014 question-first: skips the visual metaphor and goes straight at the viewer.'
    }
  ]
};

// src/lib/engine/analytics.ts
var data = analytics_data_default;
function beatKey(chapterId, beatIndex) {
  return `${chapterId}-${beatIndex}`;
}
function beatRetention(chapterId, beatIndex) {
  return data.beats[beatKey(chapterId, beatIndex)];
}

// src/lib/engine/timeline.ts
var SENTENCE_GAP = 110;
var BEAT_LEAD_IN = 70;
var CHAPTER_CARD_DUR = 1800;
var CHAPTER_CARD_COST = 900;
var END_SCREEN_HOLD = 6500;
function gapAfter(sentence) {
  const s = sentence.replace(/[""''\u201d\u2019]+$/u, "").trim();
  let gap = 110;
  if (/[.!?]/.test(s.slice(-2))) {
    gap += 260;
  } else if (/[,;:\u2014\u2013]/.test(s.slice(-2))) {
    gap += 90;
  }
  if (/[.!?]$/.test(s) && /\b(twist|stark|paradox|record|ever|know|behind|hanging|flip)\b/i.test(s)) {
    gap += 240;
  }
  return gap;
}
function buildTimeline(manifest, fps) {
  const beats = [];
  const chapterCards = [];
  const captionLines = [];
  const voIntervals = [];
  let now = 0;
  const jitterFor = /* @__PURE__ */ new Map();
  SCRIPT.forEach((chapter, ci) => {
    const js = chapter.beats.map((_b, bi) => {
      const seed = ci * 131 + bi * 17.17;
      const r = Math.sin(seed * 12.9898) * 43758.5453 % 1;
      return Math.round((Math.abs(r) - 0.5) * 2 * 500);
    });
    const mean = js.reduce((a, b) => a + b, 0) / Math.max(1, js.length);
    chapter.beats.forEach((_b, bi) => jitterFor.set(`${ci}-${bi}`, js[bi] - Math.round(mean)));
  });
  SCRIPT.forEach((chapter, ci) => {
    const startOfChapter = now;
    if (ci > 0) {
      chapterCards.push({
        startMs: now,
        endMs: now + CHAPTER_CARD_DUR,
        index: ci,
        title: chapter.title,
        chapter: ci
      });
      now += CHAPTER_CARD_COST;
    }
    chapter.beats.forEach((beat, bi) => {
      const sentences = [];
      const chunks = beat.vo.split(/\n/).map((sx) => sx.trim()).filter(Boolean);
      const prefix = `${ci}-${bi}-`;
      const sentIdxs = [];
      let k = 0;
      while (manifest.lines[`${prefix}${k}`]) {
        sentIdxs.push(k);
        k++;
      }
      let local = BEAT_LEAD_IN;
      let lastGap = SENTENCE_GAP;
      for (const si of sentIdxs) {
        const entry = manifest.lines[`${prefix}${si}`];
        sentences.push({
          lineId: `${prefix}${si}`,
          startMs: now + local,
          audioDurMs: entry.durationMs,
          words: entry.words,
          text: ""
        });
        const gap = chunks[si] !== void 0 ? gapAfter(chunks[si]) : SENTENCE_GAP;
        lastGap = gap;
        local += entry.durationMs + gap;
      }
      const speakDur = Math.max(0, local - BEAT_LEAD_IN - lastGap);
      const jitter = jitterFor.get(`${ci}-${bi}`) ?? 0;
      const pause = Math.max(120, (beat.pauseAfter ?? 350) + jitter);
      const isEndScreen = beat.scene.type === "endScreen";
      const beatDur = BEAT_LEAD_IN + speakDur + pause + (isEndScreen ? END_SCREEN_HOLD : 0);
      beats.push({
        chapter: ci,
        chapterTitle: chapter.title,
        beatIndex: bi,
        beat,
        startMs: now,
        endMs: now + beatDur,
        sentences,
        speakStartMs: BEAT_LEAD_IN,
        speakEndMs: BEAT_LEAD_IN + speakDur,
        // v6 (audit P2-3): measured retention rides on the beat, so the
        // studio (and any render-time tooling) can see where viewers left
        retention: beatRetention(chapter.id, bi)
      });
      if (sentences.length) {
        voIntervals.push({ start: now + BEAT_LEAD_IN, end: now + BEAT_LEAD_IN + speakDur });
        for (const s of sentences) {
          captionLines.push({
            start: s.startMs,
            end: s.startMs + s.audioDurMs,
            words: s.words.map((w) => ({ t: s.startMs + w.t, d: w.d, w: w.w }))
          });
        }
      }
      now += beatDur;
    });
  });
  const chapters = SCRIPT.map((c, ci) => {
    const first = beats.find((b) => b.chapter === ci);
    const lastBeats = beats.filter((b) => b.chapter === ci);
    const last2 = lastBeats[lastBeats.length - 1];
    return { index: ci, title: c.title, startMs: first.startMs, endMs: last2.endMs };
  });
  const durationMs = Math.ceil(now + 400);
  const cutTimes = [];
  for (let i = 0; i < beats.length; i++) {
    const prevKey = i > 0 ? beats[i - 1].beat.scene.sceneKey : null;
    if (beats[i].beat.scene.sceneKey !== prevKey && beats[i].startMs > 0) {
      cutTimes.push(beats[i].startMs);
    }
  }
  const dataDingTimes = [];
  for (const b of beats) {
    if (["statCards", "recessionGauge", "barsCompare"].includes(b.beat.scene.type)) {
      dataDingTimes.push(b.startMs + 1400);
    }
  }
  const silenceWindows = [];
  for (const b of beats) {
    if (b.beat.dropOut) {
      const hard = b.beat.dropOutHard === true;
      const silenceDur = hard ? Math.min(2e3, Math.max(1800, (b.speakEndMs - b.speakStartMs) * 0.5)) : Math.min(1400, Math.max(400, (b.speakEndMs - b.speakStartMs) * 0.35));
      const payoffStart = b.startMs + b.speakStartMs;
      silenceWindows.push({ start: Math.max(0, payoffStart - silenceDur), end: payoffStart });
    }
  }
  return {
    durationMs,
    fps,
    totalFrames: Math.ceil(durationMs / 1e3 * fps),
    beats,
    chapterCards,
    chapters,
    captionLines,
    voIntervals,
    cutTimes,
    dataDingTimes,
    silenceWindows
  };
}
function beatAt(tl, tMs) {
  const beats = tl.beats;
  let lo = 0;
  let hi = beats.length - 1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    const b = beats[mid];
    if (tMs < b.startMs) hi = mid - 1;
    else if (tMs >= b.endMs) lo = mid + 1;
    else return b;
  }
  return beats.length ? beats[Math.min(beats.length - 1, Math.max(0, lo))] : null;
}
function chapterAt(tl, tMs) {
  let c = 0;
  for (const ch of tl.chapters) {
    if (tMs >= ch.startMs) c = ch.index;
  }
  return c;
}
function youtubeChapters(tl) {
  return tl.chapters.map((c) => {
    const s = Math.floor(c.startMs / 1e3);
    const m = Math.floor(s / 60);
    const sec = String(s % 60).padStart(2, "0");
    return `${m}:${sec} ${c.title.replace(/[""]/g, '"')}`;
  }).join("\n");
}

// src/lib/engine/qc.ts
var poseViolations = [];
var dupViolations = [];
var frameValues = [];
var frameCtx = { sceneKey: "", tMs: 0 };
function qcFrameBegin(sceneKey, tMs) {
  frameCtx = { sceneKey, tMs };
  frameValues = [];
}
function qcPoseViolation(kind, detail) {
  poseViolations.push({ kind, sceneKey: frameCtx.sceneKey, tMs: frameCtx.tMs, detail });
}
function qcDrawValue(value, site) {
  frameValues.push({ value: String(value), site });
}
function qcFrameEnd() {
  const seen = /* @__PURE__ */ new Map();
  for (const v of frameValues) {
    const arr = seen.get(v.value) ?? [];
    arr.push(v.site);
    seen.set(v.value, arr);
  }
  for (const [value, sites] of seen) {
    if (sites.length > 1 && value.length > 0) {
      dupViolations.push({ value, sceneKey: frameCtx.sceneKey, tMs: frameCtx.tMs, sites });
    }
  }
}
function drainPoseLawViolations() {
  const out = poseViolations;
  poseViolations = [];
  return out;
}
function drainDupValueViolations() {
  const out = dupViolations;
  dupViolations = [];
  return out;
}
function resetQcViolations() {
  poseViolations = [];
  dupViolations = [];
  frameValues = [];
}

// src/lib/engine/scale-law.ts
var STICK_BASE_HEIGHT = 258;
function figureHeightPx(rig) {
  return STICK_BASE_HEIGHT * rig;
}
var REGISTRY = [];
function registerFigure(sceneKey, label, tier, rig, frameH, contact) {
  REGISTRY.push({
    sceneKey,
    label,
    tier,
    heightPx: Math.round(figureHeightPx(rig)),
    pctOfH: Math.round(figureHeightPx(rig) / frameH * 1e3) / 10,
    contact
  });
}
function resetFigureRegistry() {
  REGISTRY.length = 0;
}

// src/lib/engine/scene-props.ts
var PROP_DRAWS = /* @__PURE__ */ new Set();
function notePropDraw(prop) {
  PROP_DRAWS.add(prop);
}
function resetPropDraws() {
  PROP_DRAWS.clear();
}
var PROP_USAGE = [];
function resetPropLedger() {
  PROP_USAGE.length = 0;
}

// src/lib/engine/charts.ts
var chartDebug = { pills: [], reveal: [] };
function settleReveal(r) {
  if (r <= 0.85) return r;
  const s = Math.min(1, (r - 0.85) / 0.15);
  return 0.85 + 0.15 * (s + s * s - s * s * s);
}
function yBounds(opts) {
  let min = Infinity;
  let max = -Infinity;
  for (const s of opts.series) {
    for (const [, v] of s.points) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  if (opts.band) {
    min = Math.min(min, opts.band.from);
    max = Math.max(max, opts.band.to);
  }
  const pad = (max - min) * 0.18 || 1;
  return [min - pad, max + pad];
}
function niceStep(raw) {
  if (raw <= 0 || !Number.isFinite(raw)) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}
function lineChart(ctx, opts) {
  const {
    x,
    y,
    w,
    h,
    series,
    p,
    t,
    yFormat = "index",
    gridLines = 4,
    lineWidth = LINE_WEIGHTS.chart,
    showYAxis = true
  } = opts;
  const [yMin, yMax] = yBounds(opts);
  registerRect(`lineChart:plot@${Math.round(x)}`, x, y, w, h + 8);
  if (opts.xLabels && opts.xLabels.length) {
    const lastX = series[0].points[series[0].points.length - 1][0] || 1;
    const axScale = opts.axisScale ?? 1;
    const axSize = Math.round(TYPE_FLOOR * axScale);
    const axWeight = opts.axisWeight ?? 400;
    const axColor = opts.axisColor ?? roomInk().inkFaint;
    ctx.save();
    setFont(ctx, axSize, axWeight);
    ctx.textBaseline = "alphabetic";
    const bandH = Math.ceil(axSize * 1.2);
    registerRect("lineChart:xLabels", x, y + h - bandH, w, bandH);
    const claimed = [];
    for (const xl of opts.xLabels) {
      const trueLx = x + xl.at / lastX * w;
      const halfW = ctx.measureText(xl.label).width / 2 + 4;
      const tw = ctx.measureText(xl.label).width;
      let lx, lo, hi;
      if (xl.anchor === "start") {
        lx = Math.min(Math.max(trueLx + 6, x + 4), x + w - tw - 4);
        lo = lx - 4;
        hi = lx + tw + 4;
      } else if (xl.anchor === "end") {
        lx = Math.max(Math.min(trueLx - 6, x + w - 4), x + tw + 4);
        lo = lx - tw - 4;
        hi = lx + 4;
      } else {
        lx = Math.min(Math.max(trueLx, x + halfW), x + w - halfW);
        lo = lx - halfW;
        hi = lx + halfW;
      }
      ctx.strokeStyle = rgba(PALETTE.grid, 0.72);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(trueLx, y + h);
      ctx.lineTo(trueLx, y + h + 6);
      ctx.stroke();
      if (claimed.some(([a, b]) => lo < b && hi > a)) continue;
      claimed.push([lo, hi]);
      ctx.fillStyle = axColor;
      ctx.textAlign = xl.anchor === "start" ? "left" : xl.anchor === "end" ? "right" : "center";
      ctx.fillText(xl.label, lx, y + h - 12);
    }
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const span = yMax - yMin;
  let step = niceStep(span / Math.max(2, gridLines));
  while (span / step > 8) step *= 2;
  const v0 = Math.ceil(yMin / step) * step;
  const label = (v) => yFormat === "ndx" ? Math.round(v / 100) / 10 + "k" : yFormat === "eci" ? Math.round(v).toString() : yFormat === "pct" ? Math.round(v) + "%" : yFormat === "idx100" ? (v >= 100 ? "+" : "") + Math.round(v - 100) + "%" : Math.round(v).toString();
  const ticks = [];
  for (let v = v0; v <= yMax + step * 1e-6; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  if (!ticks.length) ticks.push(Math.round((yMin + yMax) / 2));
  for (const v of ticks) {
    const gy = y + h - (v - yMin) / span * h;
    const isBase = v === ticks[ticks.length - 1];
    ctx.strokeStyle = rgba(PALETTE.grid, 0.5);
    ctx.lineWidth = 1.5;
    ctx.setLineDash(isBase ? [] : [6, 8]);
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
    ctx.setLineDash([]);
    if (showYAxis) {
      const axScale = opts.axisScale ?? 1;
      setFont(ctx, Math.round(TYPE_FLOOR * axScale), opts.axisWeight ?? 400);
      ctx.fillStyle = opts.axisColor ?? roomInk().inkFaint;
      ctx.fillText(label(v), x - 14 * axScale, gy);
    }
  }
  void gridLines;
  if (opts.band) {
    const by1 = y + h - (opts.band.to - yMin) / (yMax - yMin) * h;
    const by2 = y + h - (opts.band.from - yMin) / (yMax - yMin) * h;
    ctx.fillStyle = rgba(PALETTE.gold, 0.14);
    roundRect(ctx, x, Math.min(by1, by2), w, Math.abs(by2 - by1), 14);
    ctx.fill();
    setFont(ctx, 42, 600);
    ctx.textAlign = "left";
    ctx.fillStyle = roomLookNow() === "lab" ? mixHex(PALETTE.gold, "#FFFFFF", 0.42) : PALETTE.goldDeep;
    ctx.textAlign = "right";
    ctx.fillText(opts.band.label, x + w - 16, Math.min(by1, by2) + 24);
    ctx.textAlign = "left";
  }
  if (opts.peakBand) {
    const all = series[0].points;
    const xFrac0 = opts.peakBand.from / all[all.length - 1][0];
    const xFrac1 = opts.peakBand.to / all[all.length - 1][0];
    const bx = x + xFrac0 * w;
    const bw = (xFrac1 - xFrac0) * w;
    ctx.fillStyle = rgba(PALETTE.gold, 0.16);
    roundRect(ctx, bx, y, bw, h, 12);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
    ctx.lineWidth = 3;
    roundRect(ctx, bx, y, bw, h, 12);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx + bw / 2, y + 26);
    setFont(ctx, TYPE_FLOOR, 600);
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE.goldDeep;
    ctx.fillText(opts.peakBand.label, 0, 0);
    ctx.restore();
  }
  const rawReveal = Math.max(0.06, clamp01((opts.revealFrac ?? 1) * p));
  const reveal = settleReveal(rawReveal);
  chartDebug.reveal.push({ raw: rawReveal, settled: reveal });
  const s0 = series[0];
  const tone0 = TONE(s0.tone).vivid ?? TONE(s0.tone).main;
  if (series.length === 1) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w * reveal, h);
    ctx.clip();
    const pts0 = toPx(s0, x, y, w, h, yMin, yMax);
    ctx.beginPath();
    ctx.moveTo(pts0[0].x, y + h);
    for (const pt of pts0) ctx.lineTo(pt.x, pt.y);
    ctx.lineTo(pts0[pts0.length - 1].x, y + h);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, rgba(tone0, 0.16));
    g.addColorStop(1, rgba(tone0, 0.06));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }
  const seriesPxAll = series.map((s) => toPx(s, x, y, w, h, yMin, yMax));
  series.forEach((s, si) => {
    const tone = TONE(s.tone);
    const strokeCol = roomLookNow() === "lab" ? mixHex(tone.vivid ?? tone.main, "#FFFFFF", 0.34) : tone.vivid ?? tone.main;
    const pts = seriesPxAll[si];
    const segLen = [0];
    for (let k = 1; k < pts.length; k++) {
      segLen[k] = segLen[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
    }
    const totalL = segLen[segLen.length - 1];
    const targetL = totalL * reveal;
    let nVisible = 1;
    while (nVisible < pts.length && segLen[nVisible] < targetL) nVisible++;
    let vis = pts.slice(0, Math.max(2, nVisible));
    if (reveal < 0.999 && nVisible < pts.length) {
      const seg0 = segLen[nVisible - 1];
      const seg1 = segLen[nVisible];
      if (seg1 > seg0) {
        const f = (targetL - seg0) / (seg1 - seg0);
        const lastVis = vis[vis.length - 1];
        vis = [...vis, {
          x: lastVis.x + (pts[nVisible].x - lastVis.x) * f,
          y: lastVis.y + (pts[nVisible].y - lastVis.y) * f
        }];
      }
    }
    if (s.area && vis.length >= 2) {
      const grad = ctx.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, rgba(strokeCol, 0.2));
      grad.addColorStop(1, rgba(strokeCol, 0.02));
      ctx.beginPath();
      ctx.moveTo(vis[0].x, y + h);
      for (const vpt of vis) ctx.lineTo(vpt.x, vpt.y);
      ctx.lineTo(vis[vis.length - 1].x, y + h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      const headX = vis[vis.length - 1].x;
      const backX = Math.max(vis[0].x, headX - 110);
      if (headX - backX > 12) {
        const fade = ctx.createLinearGradient(backX, 0, headX, 0);
        fade.addColorStop(0, "rgba(0,0,0,0)");
        fade.addColorStop(1, "rgba(0,0,0,0.85)");
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = fade;
        ctx.beginPath();
        ctx.moveTo(vis[0].x, y + h);
        for (const vpt of vis) ctx.lineTo(vpt.x, vpt.y);
        ctx.lineTo(vis[vis.length - 1].x, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.strokeStyle = rgba(strokeCol, 0.24);
    ctx.lineWidth = lineWidth * 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    strokePath(ctx, vis);
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = lineWidth;
    strokePath(ctx, vis);
    const headFade = 1 - clamp01((reveal - 0.962) / 0.034);
    if (reveal < 0.999 && vis.length > 1 && headFade > 0) {
      const head = vis[vis.length - 1];
      ctx.save();
      ctx.globalAlpha = headFade;
      const gr = 26 * (0.7 + 0.3 * headFade);
      const g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, gr);
      g.addColorStop(0, rgba(strokeCol, 0.55));
      g.addColorStop(1, rgba(strokeCol, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(head.x, head.y, gr, 0, Math.PI * 2);
      ctx.fill();
      const cr = 7 * (0.6 + 0.4 * headFade);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(head.x, head.y, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = strokeCol;
      ctx.beginPath();
      ctx.arc(head.x, head.y, cr * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (opts.doneAt !== void 0 && reveal >= 0.999 && vis.length > 1) {
      const over = landPulse(t - opts.doneAt);
      if (over > 0.02) {
        const a2 = vis[vis.length - 2];
        const b2 = vis[vis.length - 1];
        const dx2 = b2.x - a2.x, dy2 = b2.y - a2.y;
        const L2 = Math.hypot(dx2, dy2) || 1;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(b2.x, b2.y);
        ctx.lineTo(b2.x + dx2 / L2 * 3 * over, b2.y + dy2 / L2 * 3 * over);
        ctx.stroke();
      }
    }
    if (reveal >= 0.999 && opts.emphasizeLast !== false) {
      const last2 = vis[vis.length - 1];
      const pop = opts.doneAt !== void 0 ? clamp01((t - opts.doneAt) / 140) : 1;
      if (pop > 0) {
        const pulse = pop >= 1 ? 0.5 + 0.5 * Math.sin(t / 350) : 0;
        const scale = easeOutBack(pop);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(last2.x, last2.y, Math.max(0.5, (9 + pulse * 2) * scale), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = strokeCol;
        ctx.beginPath();
        ctx.arc(last2.x, last2.y, Math.max(0.4, 6.5 * scale), 0, Math.PI * 2);
        ctx.fill();
      }
      if (opts.doneAt !== void 0) {
        sparkles(ctx, last2.x, last2.y, t, opts.doneAt, { count: 8, gold: true, radius: 90 });
      }
    }
    void si;
  });
  if (opts.annotations) {
    let prevLy = -Infinity;
    const annOccupied = [];
    const anns = opts.annotations;
    opts.annotations.forEach((a, i) => {
      const s = opts.series[a.series ?? 0];
      const [ax, av] = atX(s.points, a.at);
      const xf = ax / s.points[s.points.length - 1][0];
      const app = clamp01((reveal - xf) / 0.1);
      if (app <= 0) return;
      let exit = 0;
      const later = anns[i + 2];
      if (later) {
        const [lxP2] = atX(opts.series[later.series ?? 0].points, later.at);
        const xf2 = lxP2 / opts.series[later.series ?? 0].points[opts.series[later.series ?? 0].points.length - 1][0];
        exit = clamp01((reveal - xf2 + 0.04) / 0.1);
      }
      const alpha = app * (1 - exit);
      if (alpha <= 0.01) {
        const pyKeep = y + h - (av - yMin) / (yMax - yMin) * h;
        const pxKeep = x + xf * w;
        const toneKeep = TONE(a.tone).main;
        ctx.save();
        ctx.globalAlpha = app;
        ctx.fillStyle = toneKeep;
        ctx.beginPath();
        ctx.arc(pxKeep, pyKeep, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pxKeep, pyKeep, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }
      const px = x + xf * w;
      const py = y + h - (av - yMin) / (yMax - yMin) * h;
      const tone = TONE(a.tone).main;
      const rise = (1 - easeOutCubic(app)) * 18;
      const dyA = a.dy ?? 40;
      const pillFS = 62;
      const pillH = 62;
      const pillTop = 46;
      const pillBot = 16;
      setFont(ctx, pillFS, 600);
      ctx.textAlign = "center";
      const tw = ctx.measureText(a.label).width;
      const dotR = 6;
      const LEAD_MIN = 14;
      const half = tw / 2 + pillTop;
      const lx = Math.min(Math.max(px, x + half), Math.max(x + half, x + w - half));
      const lyMax = opts.xLabels && opts.xLabels.length ? y + h - 56 : y + h - 12;
      const yMin2 = opts.peakBand ? y + 88 : y + 52;
      const crownBand = opts.crownTopY;
      const crownX = opts.crownX;
      const lyMaxC = lyMax;
      const clampRow = (v) => Math.min(Math.max(v, yMin2), lyMaxC);
      const walkerHit = (row, lxA) => {
        if (crownBand === void 0) return false;
        if (crownX !== void 0) {
          const laneL = lxA - tw / 2 - 16;
          const laneR = lxA + tw / 2 + 16;
          if (laneR > crownX - 210 && laneL < crownX + 210) return true;
        }
        if (row + pillBot <= crownBand - 14) return false;
        if (crownX === void 0) return true;
        const pL = lxA - tw / 2 - 16;
        const pR = lxA + tw / 2 + 16;
        return pR > crownX - 170 && pL < crownX + 170;
      };
      const bandRect = (() => {
        if (!opts.band) return null;
        setFont(ctx, TYPE_FLOOR, 600);
        const blw = ctx.measureText(opts.band.label).width;
        const by1 = y + h - (opts.band.to - yMin) / (yMax - yMin) * h;
        const by2 = y + h - (opts.band.from - yMin) / (yMax - yMin) * h;
        const bTop = Math.min(by1, by2);
        setFont(ctx, pillFS, 600);
        return [x + w - 16 - blw, bTop - 22, blw + 32, 46];
      })();
      const bandHit = (row, lxA) => {
        if (!bandRect) return false;
        const pL = lxA - tw / 2 - 16;
        const pR = lxA + tw / 2 + 16;
        const pT = row - pillTop;
        const pB = row + pillBot;
        return pR > bandRect[0] && pL < bandRect[0] + bandRect[2] && pB > bandRect[1] && pT < bandRect[1] + bandRect[3];
      };
      const lyRaw = py + dyA;
      const belowLy = py + dotR + 2 + LEAD_MIN + pillTop;
      const aboveLy = py - dotR - 2 - LEAD_MIN - pillH - Math.min(60, Math.abs(dyA));
      const coversPoint = (row) => {
        const top = row - pillTop;
        const bot = row + pillBot;
        if (top <= py && bot >= py) return true;
        if (bot < py) return py - dotR - 2 - bot < LEAD_MIN;
        return top - (py + dotR + 2) < LEAD_MIN;
      };
      const strokeW = 8;
      const plateBand = (row) => [row - pillTop, row + pillBot];
      const strokeOverlap = (row, lxA) => {
        const [top, bot] = plateBand(row);
        const pL = lxA - tw / 2 - 16;
        const pR = lxA + tw / 2 + 16;
        let area = 0;
        for (const pts of seriesPxAll) {
          for (let k = 1; k < pts.length; k++) {
            const x0 = pts[k - 1].x, y0 = pts[k - 1].y, x1 = pts[k].x, y1 = pts[k].y;
            const dx = x1 - x0, dy = y1 - y0;
            let t0 = 0, t1 = 1;
            let ok = true;
            const clip = (p2, q) => {
              if (p2 === 0) {
                if (q < 0) ok = false;
                return;
              }
              const r = q / p2;
              if (p2 < 0) {
                if (r > t1) ok = false;
                else if (r > t0) t0 = r;
              } else {
                if (r < t0) ok = false;
                else if (r < t1) t1 = r;
              }
            };
            clip(-dx, x0 - pL);
            clip(dx, pR - x0);
            clip(-dy, y0 - top);
            clip(dy, bot - y0);
            if (!ok || t1 <= t0) continue;
            const len = Math.hypot(dx, dy) * (t1 - t0);
            area += len * strokeW;
          }
        }
        return area;
      };
      const rowCands = [lyRaw, belowLy, aboveLy];
      for (let k = 1; k <= 6; k++) rowCands.push(belowLy + 30 * k, aboveLy - 30 * k);
      const dxCands = [0, 80, -80, 160, -160, 240, -240, 320, -320, 400, -400, 480, -480];
      const slideRight = opts.slideRightMax ?? x + w;
      let lyT = -Infinity;
      let lxF = lx;
      let bestArea = Infinity;
      let bestRow = -Infinity;
      let bestLx = lx;
      outer:
        for (const dx of dxCands) {
          const lxS = Math.min(Math.max(px + dx, x + half), Math.max(x + half, slideRight - half));
          if (dx !== 0 && Math.abs(lxS - lx) < Math.abs(dx) - 1) continue;
          for (const cand of rowCands) {
            const cr = clampRow(cand);
            if (coversPoint(cr)) continue;
            if (prevLy !== -Infinity && Math.abs(cr - prevLy) < 56) continue;
            if (strokeOverlap(cr, lxS) > 0) continue;
            if (walkerHit(cr, lxS)) continue;
            if (bandHit(cr, lxS)) continue;
            lyT = cr;
            lxF = lxS;
            break outer;
          }
        }
      if (lyT === -Infinity) {
        for (const dx of [0, 160, -160, 320, -320]) {
          const lxS = Math.min(Math.max(px + dx, x + half), Math.max(x + half, slideRight - half));
          for (const cand of [lyRaw, belowLy, aboveLy]) {
            const cr = clampRow(cand);
            if (coversPoint(cr)) continue;
            const area = strokeOverlap(cr, lxS) + (walkerHit(cr, lxS) ? 4e3 : 0) + (bandHit(cr, lxS) ? 4e3 : 0);
            if (area < bestArea) {
              bestArea = area;
              bestRow = cr;
              bestLx = lxS;
            }
          }
        }
        if (bestRow !== -Infinity) {
          lyT = bestRow;
          lxF = bestLx;
        } else {
          lyT = clampRow(lyRaw);
          if (coversPoint(lyT)) {
            if (belowLy <= lyMax) lyT = clampRow(Math.max(lyRaw, belowLy));
            else if (aboveLy >= yMin2) lyT = clampRow(Math.min(lyRaw, aboveLy));
          }
        }
      }
      let lx2 = lxF;
      if (walkerHit(lyT, lxF) || bandHit(lyT, lxF)) {
        const pyKeep2 = y + h - (av - yMin) / (yMax - yMin) * h;
        const pxKeep2 = x + xf * w;
        ctx.save();
        ctx.globalAlpha = app;
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.arc(pxKeep2, pyKeep2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pxKeep2, pyKeep2, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }
      const lyC = clampRow(lyT - rise);
      let lyCrown = lyC;
      {
        const pillW = tw + 32;
        const boundsLo = yMin2;
        const boundsHi = lyMaxC;
        const half2 = tw / 2;
        const xLo = x + half2 + 40;
        const xHi = x + w - half2 - 40;
        let placed = false;
        let best = { lx: lx2, ly: lyC, area: Infinity };
        for (const xOff of [0, pillW * 0.62, -pillW * 0.62, pillW * 1.15, -pillW * 1.15]) {
          const lxTry = Math.min(xHi, Math.max(xLo, lx2 + xOff));
          const pillXt = lxTry - half2 - 16;
          let lyTry = lyC;
          for (let step2 = 0; step2 < 6; step2++) {
            const r = { x: pillXt - 10, y: lyTry - pillTop - 10, w: pillW + 20, h: pillH + 20 };
            let area = 0;
            for (const o of annOccupied) {
              const ox = Math.max(0, Math.min(r.x + r.w, o.x + o.w) - Math.max(r.x, o.x));
              const oy = Math.max(0, Math.min(r.y + r.h, o.y + o.h) - Math.max(r.y, o.y));
              area += ox * oy;
            }
            if (area === 0) {
              lx2 = lxTry;
              lyCrown = lyTry;
              placed = true;
              break;
            }
            if (area < best.area) best = { lx: lxTry, ly: lyTry, area };
            const down = lyTry + pillH + 16;
            const up = lyTry - pillH - 16;
            lyTry = down <= boundsHi ? down : Math.max(up, boundsLo);
          }
          if (placed) break;
        }
        if (!placed) {
          if (best.area > pillW * pillH * 0.1) {
            const pyYield = y + h - (av - yMin) / (yMax - yMin) * h;
            const pxYield = x + xf * w;
            ctx.save();
            ctx.globalAlpha = app;
            ctx.fillStyle = TONE(a.tone).main;
            ctx.beginPath();
            ctx.arc(pxYield, pyYield, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(pxYield, pyYield, 6, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            chartDebug.pills.push({ label: a.label, rect: [0, 0, 0, 0], alpha: 0, strokeOverlapPx: 0 });
            prevLy = lyC;
            return;
          }
          lx2 = best.lx;
          lyCrown = best.ly;
        }
        annOccupied.push({ x: lx2 - half2 - 16, y: lyCrown - pillTop, w: pillW, h: pillH });
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = rgba(tone, 0.75);
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 5]);
      {
        const pillL = lx2 - tw / 2 - 16;
        const pillR = lx2 + tw / 2 + 16;
        const pillT = lyCrown - pillTop;
        const pillB = lyCrown + pillBot;
        const below = pillT > py;
        ctx.beginPath();
        if (px >= pillL && px <= pillR) {
          ctx.moveTo(px, below ? py + dotR + 2 : py - dotR - 2);
          ctx.lineTo(px, below ? pillT : pillB);
        } else {
          const edgeX = px < pillL ? pillL : pillR;
          const rowY = (pillT + pillB) / 2;
          ctx.moveTo(px, below ? py + dotR + 2 : py - dotR - 2);
          ctx.lineTo(px, rowY);
          ctx.lineTo(edgeX, rowY);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
      registerRect(`annotation:${a.label.slice(0, 14)}`, lx2 - tw / 2 - 16, lyCrown - pillTop, tw + 32, pillH);
      registerText(`annotationTxt:${a.label.slice(0, 14)}`, lx2 - tw / 2 - 16, lyCrown - pillTop, tw + 32, pillH);
      prevLy = lyCrown;
      chartDebug.pills.push({
        label: a.label,
        rect: [lx2 - tw / 2 - 16, lyCrown - pillTop, tw + 32, pillH],
        alpha,
        strokeOverlapPx: strokeOverlap(lyCrown, lx2)
      });
      ctx.fillStyle = rgba(PALETTE.shadow, 0.1);
      roundRect(ctx, lx2 - tw / 2 - 16 - 5, lyCrown - pillTop + 7, tw + 32, pillH, pillH / 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      roundRect(ctx, lx2 - tw / 2 - 16, lyCrown - pillTop, tw + 32, pillH, pillH / 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = rgba(tone, 0.55);
      roundRect(ctx, lx2 - tw / 2 - 16, lyCrown - pillTop, tw + 32, pillH, pillH / 2);
      ctx.stroke();
      ctx.fillStyle = tone;
      ctx.fillText(a.label, lx2, lyCrown - pillTop + pillH / 2 + 22);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = app;
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }
  ctx.restore();
}
function toPx(s, x, y, w, h, yMin, yMax) {
  const lastX = s.points[s.points.length - 1][0];
  return s.points.map(([mx, mv]) => ({
    x: x + mx / lastX * w,
    y: y + h - (mv - yMin) / (yMax - yMin) * h
  }));
}
function atX(points, at) {
  for (let i = 0; i < points.length - 1; i++) {
    if (points[i][0] <= at && points[i + 1][0] >= at) {
      const f = (at - points[i][0]) / (points[i + 1][0] - points[i][0]);
      return [at, lerp(points[i][1], points[i + 1][1], f)];
    }
  }
  return points[points.length - 1];
}
function strokePath(ctx, pts) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = (pts[i].x + pts[i + 1].x) / 2;
    const yc = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
  }
  const last2 = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  ctx.quadraticCurveTo(prev.x + (last2.x - prev.x) * 0.25, prev.y + (last2.y - prev.y) * 0.25, last2.x, last2.y);
  ctx.stroke();
}
function pieChart(ctx, opts) {
  const { cx, cy, r, slices, p, t } = opts;
  const total = slices.reduce((n, s) => n + s.value, 0);
  const sweep = easeInOutCubic(clamp01(p / 0.6)) * Math.PI * 2;
  let a0 = -Math.PI / 2;
  const gap = 0.028;
  slices.forEach((s, i) => {
    const frac = s.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const drawA1 = Math.min(a1, a0 + frac * sweep);
    const appeared = clamp01((p - 0.08 * i) / 0.4);
    if (appeared > 0 && drawA1 > a0 + 1e-3) {
      const toneObj = s.tone === "neutral" || s.tone === "muted" ? { main: "#64708A", soft: "#2A3549", vivid: "#8B95A8" } : s.tone === "sage" ? { main: "#6F846E", soft: "#2A3549", vivid: "#7A8F7C" } : TONE(s.tone);
      const tone = toneObj.main;
      const isHi = !!s.tone && s.tone !== "muted" && s.tone !== "sage";
      const pop = 1 + (isHi ? easeOutBack(appeared) * 0.09 : 0);
      const rr = r * pop * (0.94 + 0.06 * easeOutQuad(appeared));
      ctx.save();
      ctx.fillStyle = s.tone === "neutral" || s.tone === "muted" ? "#64708A" : s.tone === "sage" ? "#6F846E" : isHi ? toneObj.vivid ?? tone : rgba(PALETTE.sage, 0.92);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rr, a0 + gap, drawA1 - gap);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(32,38,47,0.9)";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
    }
    a0 = a1;
  });
  if (opts.donut) {
    ctx.fillStyle = rgba(PALETTE.card, 0.9);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.cardBorder;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (opts.centerBig && p > 0.55) {
    const ap = clamp01((p - 0.55) / 0.3);
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(ctx, Math.round(r * 0.52), 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(opts.centerBig, cx, cy - 6);
    setFont(ctx, Math.round(r * 0.13), 600);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText("of the whole", cx, cy + r * 0.26);
    ctx.restore();
  }
  void t;
}
function barRow(ctx, opts) {
  const { x, y, w, rowH, label, value, maxV, p, tone = "up", suffix = "%" } = opts;
  const growE = easeOutQuad(clamp01(p / 0.55));
  const overshoot = easeOutBack(clamp01(p / 0.7));
  const bw = Math.max(6, value / maxV * w * growE * (0.94 + 0.06 * overshoot));
  const c = TONE(tone).main;
  const cVivid = TONE(tone).vivid ?? c;
  const muted = tone === "muted";
  const cFill = muted ? mixHex(PALETTE.sage, PALETTE.ink, 0.45) : cVivid;
  const landAge = opts.t !== void 0 && opts.landT !== void 0 ? opts.t - opts.landT : -1;
  const shake = landAge >= 0 && landAge < 60 ? microShake(opts.t, opts.landT, 5) : { dx: 0, dy: 0 };
  ctx.save();
  if (shake.dx || shake.dy) ctx.translate(shake.dx, shake.dy);
  ctx.textBaseline = "alphabetic";
  setFont(ctx, 34, 600);
  ctx.fillStyle = roomInk().ink;
  ctx.textAlign = "left";
  registerRect(`barRow:${label.slice(0, 14)}`, x, y + rowH * 0.5 - 44, Math.min(ctx.measureText(label).width, w), 40);
  ctx.fillText(label, x, y + rowH * 0.5 - 14);
  const by = y + rowH * 0.5 - 2;
  ctx.fillStyle = rgba(PALETTE.track, 0.3);
  roundRect(ctx, x, by, w, 30, 15);
  ctx.fill();
  const stub = value <= 0 ? 0 : Math.max(30, bw);
  if (stub > 0) {
    ctx.fillStyle = cFill;
    roundRect(ctx, x, by, stub, 30, 15);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, by, stub, 30, 15);
    ctx.stroke();
  }
  if (landAge >= 0 && landAge < 380 && stub > 0) {
    impactRing(ctx, x + value / maxV * w, by + 15, opts.t, opts.landT, 60, 1, c);
  }
  const isGold = tone === "gold";
  setFont(ctx, 34, 700);
  ctx.fillStyle = isGold ? PALETTE.goldDeep : muted ? PALETTE.ink : c;
  ctx.textAlign = "left";
  ctx.fillText(`+${value}${suffix}`, x + stub + 18, by + 25);
  if (opts.tag) {
    const ap = clamp01((p - 0.5) / 0.4);
    if (ap > 0) {
      setFont(ctx, TYPE_FLOOR, 600);
      const tw = ctx.measureText(opts.tag).width;
      const capX = x + (value <= 0 ? 0 : Math.max(30, bw));
      const chipW = tw + 30;
      const fitsRight = capX + 126 + chipW <= x + w;
      let chipX;
      let chipY;
      if (fitsRight) {
        chipX = capX + 126;
        chipY = by - 1;
      } else {
        chipX = capX - chipW;
        chipY = by + 40;
      }
      ctx.globalAlpha = ap;
      registerRect(`barTag:${opts.tag.slice(0, 12)}`, chipX, chipY, chipW, 34);
      ctx.fillStyle = PALETTE.goldWash;
      roundRect(ctx, chipX, chipY, chipW, 34, 17);
      ctx.fill();
      ctx.fillStyle = PALETTE.goldDeep;
      ctx.fillText(opts.tag, chipX + 15, chipY + 24);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
  return rowH;
}
function gauge(ctx, opts) {
  const { cx, cy, r, value, p, t } = opts;
  const a0 = Math.PI;
  const a1 = 2 * Math.PI;
  const wob = springTo(0, 1, clamp01(p / 0.8) * 900, 60, 7.5);
  const displayed = Math.max(0, Math.min(100, value * wob));
  const frac = clamp01(displayed / 100) * easeOutCubic(clamp01(p / 0.8));
  const needleA = lerp(a0, a1, frac);
  ctx.save();
  ctx.lineCap = "round";
  ctx.fillStyle = rgba(PALETTE.white, 0.42);
  ctx.beginPath();
  ctx.arc(cx, cy, r - 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.shadow, 0.22);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.track, 0.4);
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(cx, cy, r, a0, a1);
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.up, 0.55);
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(cx, cy, r, a0, lerp(a0, a1, 0.3));
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
  ctx.beginPath();
  ctx.arc(cx, cy, r, lerp(a0, a1, 0.3), lerp(a0, a1, 0.55));
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.down, 0.6);
  ctx.beginPath();
  ctx.arc(cx, cy, r, lerp(a0, a1, 0.55), a1);
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.42);
  ctx.lineWidth = 2.5;
  for (let v = 10; v < 100; v += 10) {
    if (v % 25 === 0) continue;
    const a = lerp(a0, a1, v / 100);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20));
    ctx.lineTo(cx + Math.cos(a) * (r - 33), cy + Math.sin(a) * (r - 33));
    ctx.stroke();
  }
  ctx.strokeStyle = rgba(PALETTE.ink, 0.55);
  ctx.lineWidth = 3;
  for (const zv of [30, 55, 100]) {
    const a = lerp(a0, a1, zv / 100);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13));
    ctx.lineTo(cx + Math.cos(a) * (r + 13), cy + Math.sin(a) * (r + 13));
    ctx.stroke();
  }
  setFont(ctx, TYPE_FLOOR, 600);
  ctx.fillStyle = PALETTE.inkFaint;
  ctx.textAlign = "center";
  for (let v = 0; v <= 100; v += 25) {
    const a = lerp(a0, a1, v / 100);
    const isEnd = v === 0 || v === 100;
    const tx = cx + Math.cos(a) * (r + (isEnd ? 58 : 34));
    const ty = cy + Math.sin(a) * (r + (isEnd ? 58 : 34)) + 6;
    ctx.fillText(`${v}%`, tx, ty);
  }
  const na = needleA + (wob - 1) * 0.055 + (opts.needleBias ?? 0) * easeOutCubic(clamp01(p / 0.8));
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(na) * 22, cy - Math.sin(na) * 22);
  ctx.lineTo(cx + Math.cos(na) * (r - 8), cy + Math.sin(na) * (r - 8));
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.shadow, 0.35);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  {
    ctx.globalAlpha = clamp01(p * 4);
    ctx.textAlign = "center";
    setFont(ctx, 64, 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`${Math.round(displayed)}%`, cx, cy - r * 0.18);
    if (opts.label) {
      setFont(ctx, TYPE_FLOOR, 600);
      ctx.fillStyle = PALETTE.inkSoft;
      const maxLabelW = 300;
      const labelText = opts.label.length > 0 ? opts.label : "";
      ctx.fillText(labelText, cx, cy + 48);
      void maxLabelW;
    }
  }
  ctx.restore();
  void t;
}
function wrapText(ctx, text, maxW, size, weight = 400) {
  setFont(ctx, size, weight);
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function sourceTag(ctx, W, source, y, alpha = 1) {
  if (!source) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  setFont(ctx, TYPE_FLOOR, 400);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.textAlign = "right";
  const txt = `Source: ${source}`;
  const tw = ctx.measureText(txt).width;
  ctx.fillText(txt, W - 110, y);
  registerFixed(`sourceTag:${source.slice(0, 14)}`, W - 130 - tw, y - 26, tw + 40, 38);
  registerText(`sourceTag:${source.slice(0, 14)}`, W - 130 - tw, y - 26, tw + 40, 38, true);
  ctx.restore();
}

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
  idle: { ...base(), lean: 5, pelvisTilt: 11, shoulderTilt: -6, headTilt: -2, lLU: -6, lLL: -1, rLU: 16, rLL: 10, lAU: 10, lAL: 22, rAU: -14, rAL: -36 },
  // U9 (§P1 — MAKE HOLDS ALIVE): the MIRRORED idle — the contrapposto
  // swap's second key. Same stance, weight on the OTHER hip: left/right
  // limb keys exchange and every lateral tilt flips sign. Every ~6s a
  // hold blends idle → idleMirror over 600ms — the weight visibly swaps
  // hips instead of the figure standing at parade rest for 40 seconds.
  // F08 (visual review — ARMS PINNED BACK): the near arm re-keys FORWARD
  // of the hip line (hand rests in front of the thigh, elbow bent) and
  // the far arm relaxes slightly back — the resting read is "hands in
  // front", never "waiting at a bus stop".
  idleMirror: { ...base(), lean: -5, pelvisTilt: -11, shoulderTilt: 6, headTilt: 2, lLU: 16, lLL: 10, rLU: -6, rLL: -1, lAU: -14, lAL: -36, rAU: 10, rAL: 22 },
  // B13 (Visual Quality Audit — THE CAMERA DOES ALL THE ACTING): the
  // sentence-spring poses are the body's own voice — their gesture
  // register rises ~28% so the BODY carries the energy the camera
  // systems were spending (the arms read at feed scale now).
  // F7 FIX (final pair — THE SENTENCE-CYCLE HIGH KEYS): talkB's rAL 84 and
  // talkC's 69/90 solved the forearm into the head band at the hero rig
  // (the review's 50s silhouette) even after present/count were re-keyed.
  // Both drop onto the chest-height register (hand tops out at the
  // shoulder line, the same ceiling pointR/pointL carry).
  talkA: { ...base(), lAU: -18, lAL: -14, rAU: 34, rAL: 46, smile: 0.3, lean: 3, lLU: -7, rLU: 9, rLL: 5 },
  talkB: { ...base(), rAU: 39, rAL: 52, lAU: -13, lAL: -10, smile: 0.25, lean: -2, lLU: -8, lLL: 4, rLU: 6 },
  talkC: { ...base(), lAU: -26, lAL: -36, rAU: 38, rAL: 52, smile: 0.3, lean: 4, lLU: -8, rLU: 9, rLL: 6 },
  // PHASE-1 (100-judge report §11 Phase 1): pointR/pointL raise the dedicated
  // POINT glyph — the mitten with one extended index finger; present presents
  // with the plain mitten (the splay-fan palm is retired).
  pointR: { ...base(), rAU: 52, rAL: 58, lAU: -8, lAL: -6, headTilt: -3, lean: 3, lLU: -8, rLU: 9, rLL: 5, rHand: "point" },
  // U4: chest-height point — the hand never approaches the head
  pointL: { ...base(), lAU: -52, lAL: -58, rAU: 8, rAL: 6, headTilt: 3, lean: -2, lLU: -7, rLU: 9, rLL: 5, lHand: "point" },
  // U4: chest-height point
  // U9 — THE WIND-UP KEYS: the coil before the strike (arm pulled back and
  // low, torso coiled opposite, root dipped, brow lifting). blendPose toward
  // these before every sentence-point; the release is the existing strike.
  windup: { ...base(), rAU: -22, rAL: -26, lAU: 16, lAL: 12, lean: -5, rootY: 4, headTilt: -2, browRaise: 0.3 },
  windupL: { ...base(), lAU: -22, lAL: -26, rAU: 16, rAL: 12, lean: 5, rootY: 4, headTilt: 2, browRaise: 0.3 },
  // F7 FIX (visual review 50s — THE PRESENTING HAND AT HEAD HEIGHT): the
  // host's default 'present' (rAU 54 / rAL 76) solved the hand at the HEAD
  // band at the 2.55 hero rig — combined with the R5 strike and the aim
  // system it produced the film's signature "arm folded behind the head"
  // silhouette on every editorial beat. Present re-keys onto the same
  // chest-height register as pointR (38/64): the open hand presents at the
  // sternum line — the classic presenter's V, never near the face.
  // Benchmark: chest-height gesture register (U-KIT2 / F-H2 law).
  present: { ...base(), lAU: -26, lAL: -32, rAU: 38, rAL: 64, smile: 0.5, lean: 2, lLU: -8, rLU: 9, rLL: 6 },
  // PHASE-1: the mitten presents
  // U7 (market review — SIGNATURE AMPLIFICATION): two-hand gesture entries
  // for the rotation. doublePoint: BOTH hands sweep toward the data — the
  // "look at BOTH numbers" beat (twinNumbers collide, splitNumbers compare);
  // left arm mirrors the right's forward arc (left register is sign-flipped,
  // see shrug/aha). palmOpen: the flat presenting hand (data rooms).
  doublePoint: { ...base(), lAU: -50, lAL: -70, rAU: 54, rAL: 76, smile: 0.55, lean: 3, browRaise: 0.5, lLU: -10, lLL: -6, rLU: 9, rLL: 6 },
  palmOpen: { ...base(), lAU: -30, lAL: -46, rAU: 44, rAL: 64, smile: 0.5, lean: 2, browRaise: 0.3, lLU: -10, rLU: 10, rLL: 7, rHand: "open" },
  // F7 FIX: think's rAL 150 folded the forearm behind the head plane (the
  // review's most-repeated "broken elbow" silhouette). Chin-rest register:
  // the hand stays forward of the chest, below the chin line.
  think: { ...base(), rAU: 30, rAL: 118, lAU: -14, lAL: -10, headTilt: 5, browRaise: 0.35 },
  // A4 FIX: the shrug was a matched double splay (lAU -66 / rAU 68, both
  // elbows folded flat) — the same mannequin V at shoulder height. A shrug
  // that reads: the NEAR arm carries the palm-up question, the far arm
  // stays relaxed at the side, the head tilts into it.
  // F7 FIX (THE LAST FOLD): lAL -98 folded the forearm back behind the
  // head plane (the review's 12s/21s/50s silhouette). -64 keeps the
  // palm-up question at shoulder height — the elbow never crosses the
  // chin line. Benchmark: chest-height gesture register (U-KIT2/F-H2).
  shrug: { ...base(), lAU: -38, lAL: -64, rAU: 18, rAL: 16, headTilt: 6, browRaise: 0.6, smile: 0.15 },
  wave: { ...base(), rAU: 104, rAL: 152, lAU: -8, lAL: -6, smile: 0.7, browRaise: 0.4 },
  // F7 FIX (visual review — THE FOLDED-OVER-HEAD ARM): the count keys raised
  // the far arm straight overhead (lAU -96) with the forearm folding back
  // 110° — on every host beat the silhouette read as a broken elbow hanging
  // behind the head (review frames 12s/21s/50s/75s). Re-keyed to the rig's own
  // CHEST-HEIGHT LAW (the register pointR/pointL already carry: "the hand
  // never approaches the head"): counting hand at shoulder height, fingers
  // toward the viewer, forearm never crossing the head plane. Benchmark:
  // chest-height gesture register (the film's own U-KIT2/F-H2 law).
  count1: { ...base(), lAU: -56, lAL: -74, rAU: 10, rAL: 8, headTilt: -2, lHand: "count1" },
  // A4 FIX (market review §2.1 — THE MANNEQUIN V): count2/count3 keyed BOTH
  // arms overhead (lAU -96 / rAU 104) — the symmetric cheer silhouette the
  // panel flagged on the film's biggest beats (8:48, 9:20, 15:08). A count
  // is ONE hand counting on fingers; the far arm stays low and open toward
  // the content. The countN hand glyphs keep counting.
  // F7 FIX: count2/count3 re-keyed off the overhead lAU -96 (folded forearm
  // behind the head) onto the same chest-height register as count1.
  count2: { ...base(), lAU: -56, lAL: -74, rAU: 16, rAL: 12, headTilt: -2, lHand: "count2" },
  count3: { ...base(), lAU: -56, lAL: -74, rAU: 34, rAL: 38, headTilt: -2, smile: 0.4, lHand: "count3" },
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
  // F7 FIX (visual review 1120s — THE FOREARM THROUGH THE FACE): facepalm's
  // rAU 78 / rAL 222 drove the hand onto the forehead with the elbow above
  // the chin plane — on the film's thesis line it read as the arm melting
  // into the skull. Re-keyed: dismay still reads (bowed head, flat brows)
  // but the palm stops at brow height with the elbow below the chin line.
  facepalm: { ...base(), lean: 4, headTilt: 12, rootY: 2, lAU: -10, lAL: -6, rAU: 44, rAL: 148, browRaise: 0.1, browAngle: 18, smile: 0 },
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
  sitBack: { ...base(), rootY: 50, lean: 4, headTilt: 4, lLU: 74, lLL: 4, rLU: 94, rLL: 14, lAU: -24, lAL: -40, rAU: 30, rAL: 26, smile: 0.3, browRaise: 0.2, pelvisTilt: 2, shoulderTilt: -1.5 },
  // U10: the torso stops leaning past the hips // PHASE-1 re-key: thighs separate (74/94) so the two legs read as two, not one tangle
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
function blendPose(a, b, t) {
  const o = {};
  Object.keys(a).forEach((k) => {
    const av = a[k];
    const bv = b[k];
    if (typeof av === "string" || typeof bv === "string") {
      o[k] = t < 0.5 ? av ?? bv : bv ?? av;
      return;
    }
    o[k] = lerp(av ?? 0, bv ?? 0, t);
  });
  return o;
}
var Stickman = class _Stickman {
  /** deterministic time-based pose evaluation */
  static poseAt(t, opts) {
    const seed = opts.seed ?? 0;
    const gesture = opts.gesture || "idle";
    let leanDelayed = null;
    let pose;
    if (opts.speaking && (gesture === "present" || gesture === "idle" || gesture === "close")) {
      if (opts.sentenceId !== void 0) {
        const list0 = opts.pointBias === "right" ? ["talkA", "pointR", "present", "count2", "pointR", "talkB", "count1"] : opts.pointBias === "left" ? ["talkB", "pointL", "present", "count2", "pointL", "talkA", "count1"] : ["talkA", "talkB", "present", "count2", "pointR", "count3", "talkC"];
        const list = opts.verbOwned ? list0.filter((g5) => !g5.startsWith("count")) : list0;
        const pick = (id) => POSES[list[Math.min(list.length - 1, Math.floor(hashStr(id) * list.length))]];
        const ROTATE_MS = 4500;
        const stRaw = opts.sentenceT ?? 1e9;
        const gSlot = Math.floor(Math.max(0, stRaw) / ROTATE_MS);
        const idx0 = Math.min(list.length - 1, Math.floor(hashStr(String(opts.sentenceId)) * list.length));
        const poseForSlot = (k) => POSES[list[(idx0 + k) % list.length]];
        const cyc = poseForSlot(gSlot);
        const prevPose = gSlot > 0 ? poseForSlot(gSlot - 1) : pick(opts.prevSentenceId ?? opts.sentenceId);
        const st = gSlot > 0 ? stRaw - gSlot * ROTATE_MS : stRaw;
        let holdD = null;
        if (opts.wordTimes && opts.words) {
          for (let wi = 0; wi < opts.wordTimes.length; wi++) {
            const d = opts.wordTimes[wi] - t;
            if (d > 0 && d <= 200 && accentFire(opts.words[wi] ?? "")) {
              holdD = holdD === null ? d : Math.min(holdD, d);
            }
          }
        }
        const stEff = holdD !== null ? st - (200 - holdD) : st;
        const anti = stEff < 150 ? Math.sin(stEff / 150 * Math.PI) * 0.45 : 0;
        const sT = Math.max(0, stEff - 150);
        const antiLag = stEff - 105 < 150 && stEff > 105 ? Math.sin((stEff - 105) / 150 * Math.PI) * 0.45 : 0;
        const fUpLag = Math.max(0, springTo(0, 1, Math.max(0, sT - 105), 150, 10.5) - antiLag);
        leanDelayed = lerp(prevPose.lean, cyc.lean, fUpLag);
        const fUp = Math.max(0, springTo(0, 1, sT, 150, 10.5) - anti);
        const fLo = Math.max(0, springTo(0, 1, Math.max(0, sT - 90), 150, 10.5) - anti * 0.7);
        const up = blendPose(prevPose, cyc, fUp);
        const lo = blendPose(prevPose, cyc, fLo);
        pose = { ...up, lAL: lo.lAL, rAL: lo.rAL };
        {
          const dArmR = Math.abs(cyc.rAU - prevPose.rAU) + Math.abs(cyc.rAL - prevPose.rAL);
          const dArmL = Math.abs(cyc.lAU - prevPose.lAU) + Math.abs(cyc.lAL - prevPose.lAL);
          const side = dArmR >= dArmL ? "r" : "l";
          const U = 58, L = 54;
          const fkHand = (au, al) => {
            const ex = Math.sin(au * D2R) * U, ey = Math.cos(au * D2R) * U;
            return { x: ex + Math.sin(al * D2R) * L, y: ey + Math.cos(al * D2R) * L };
          };
          const A = side === "r" ? fkHand(prevPose.rAU, prevPose.rAL) : fkHand(prevPose.lAU, prevPose.lAL);
          const B = side === "r" ? fkHand(cyc.rAU, cyc.rAL) : fkHand(cyc.lAU, cyc.lAL);
          const dist = Math.hypot(B.x - A.x, B.y - A.y);
          if (dist > 26) {
            const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
            const nx = -(B.y - A.y) / dist, ny = (B.x - A.x) / dist;
            const lift = Math.min(dist * 0.18, 20) * (mx >= 0 ? 1 : -1);
            const C = { x: mx + nx * lift, y: my + ny * lift };
            const w = Math.max(fUp, fLo);
            const k = Math.max(0, 1 - w);
            const px = k * k * A.x + 2 * k * w * C.x + w * w * B.x;
            const py = k * k * A.y + 2 * k * w * C.y + w * w * B.y;
            const dc = Math.min(Math.hypot(px, py), U + L - 1);
            const cosE = Math.min(1, Math.max(-1, (U * U + L * L - dc * dc) / (2 * U * L)));
            const cosA = Math.min(1, Math.max(-1, (U * U + dc * dc - L * L) / (2 * U * dc)));
            const alpha = Math.acos(cosA);
            const thT = Math.atan2(px, py);
            let best = null;
            for (const sgn of [1, -1]) {
              const au = thT + sgn * alpha;
              const ex = Math.sin(au) * U, ey = Math.cos(au) * U;
              const al = Math.atan2(px - ex, py - ey);
              const auD = (side === "r" ? pose.rAU : pose.lAU) * D2R;
              const alD = (side === "r" ? pose.rAL : pose.lAL) * D2R;
              const e = Math.abs(au - auD) + Math.abs(al - alD);
              if (best === null || e < best.e) best = { au: au / D2R, al: al / D2R, e };
            }
            if (best) {
              const arcK = Math.sin(Math.PI * clamp01(fUp)) * 0.9;
              if (side === "r") {
                pose = { ...pose, rAU: lerp(pose.rAU, best.au, arcK), rAL: lerp(pose.rAL, best.al, arcK) };
              } else {
                pose = { ...pose, lAU: lerp(pose.lAU, best.au, arcK), lAL: lerp(pose.lAL, best.al, arcK) };
              }
            }
          }
        }
        if (holdD !== null) {
          const dArmR2 = Math.abs(cyc.rAU - prevPose.rAU) + Math.abs(cyc.rAL - prevPose.rAL);
          const away = dArmR2 >= Math.abs(cyc.lAU - prevPose.lAU) + Math.abs(cyc.lAL - prevPose.lAL) ? -1 : 1;
          const loadK = clamp01((200 - holdD) / 200) * 0.35;
          pose = {
            ...pose,
            lean: pose.lean + away * 5 * loadK,
            rAU: pose.rAU + away * 9 * loadK,
            lAU: pose.lAU - away * 9 * loadK,
            rootY: pose.rootY + 2.5 * loadK
          };
        }
        let accent = 0;
        let full = 0;
        if (opts.wordTimes) {
          for (let wi = 0; wi < opts.wordTimes.length; wi++) {
            const wt = opts.wordTimes[wi];
            if (t >= wt && t < wt + ACCENT_WINDOW_MS) {
              const w = opts.words?.[wi];
              const isFull = w ? accentFire(w) : false;
              const tier = w ? isFull ? 1 : 12 / 44 : 1;
              accent = Math.max(accent, accentEnv(t - wt) * tier);
              if (isFull) full = Math.max(full, accentEnv(t - wt));
            }
          }
        }
        const arc = Math.sin(Math.PI * clamp01(fUp));
        const rigK = Math.min(1, 2.55 / Math.max(0.9, opts.rigScale ?? 2.55));
        const ralInc = (accent * 24 + full * 24 * (HERO.strikeMul - 1) + arc * 10) * rigK;
        const ralCap = Math.max(pose.rAL, 96 - pose.rAU);
        pose = {
          ...pose,
          // PHASE 3: the hero strike rides ON TOP of the two-tier accent —
          // the tier-1 envelope drives the 2.4x increment, the whisper tier
          // stays at the ambient register (motion contrast, not louder noise).
          // U5: every accent increment scales by rigK (screen-constant travel).
          rAL: Math.min(pose.rAL + ralInc, ralCap),
          // U-02: 44/20 -> 24/10 + F7 ceiling
          lAU: pose.lAU - (accent * 14 + full * 14 * (HERO.strikeMul - 1) + arc * 7) * rigK,
          // U-02: 26/14 -> 14/7
          lean: pose.lean + (accent * 2 + arc * 1.2) * rigK,
          headTilt: pose.headTilt - accent * 1.6 * rigK,
          shoulderTilt: (pose.shoulderTilt ?? 0) + (accent * 6 + full * 4) * rigK,
          // PANEL ACCEPTANCE (audit FIX 5 — THE HEAD LEAD): the head answers
          // the voice INSIDE the sentence — a small yaw into the presenting
          // side on every accent, on top of the content-bias yaw. The body
          // follows the emphasis instead of waiting for the next sentence.
          // PHASE 3 (hero register): on tier-1 strikes the head LEADS the
          // take by HERO.headLeadDeg — the head-lead take the audit lists
          // as one of the three body-action hero events.
          headYaw: (pose.headYaw ?? 0) + accent * 3.5 * rigK + full * HERO.headLeadDeg
        };
        if (opts.pointBias === "right") {
          pose = { ...pose, lAU: Math.max(pose.lAU, -12), lAL: Math.max(pose.lAL ?? 0, -16) };
        } else if (opts.pointBias === "left") {
          pose = { ...pose, rAU: Math.min(pose.rAU, 12), rAL: Math.min(pose.rAL ?? 0, 16) };
        }
      } else {
        const cyc = ["talkA", "talkB", "talkC"];
        const raw = t / 2900 + seed;
        const idx = (Math.floor(raw) % 3 + 3) % 3;
        const phT = raw - Math.floor(raw);
        const prev = POSES[cyc[(idx + 2) % 3]];
        const cur = POSES[cyc[idx]];
        const TRANS = 620;
        const k = clamp01(phT * 2900 / TRANS);
        pose = blendPose(prev, cur, clamp01(springTo(0, 1, k * TRANS, 150, 19)));
      }
    } else if (opts.speaking && gesture === "pointR") {
      pose = POSES.pointR;
      const stU9 = opts.sentenceT ?? 1e9;
      if (stU9 < 200) {
        pose = blendPose(POSES.pointR, POSES.windup, Math.sin(stU9 / 200 * Math.PI) * 0.35);
      }
    } else if (opts.speaking && gesture === "pointL") {
      pose = POSES.pointL;
      const stU9 = opts.sentenceT ?? 1e9;
      if (stU9 < 200) {
        pose = blendPose(POSES.pointL, POSES.windupL, Math.sin(stU9 / 200 * Math.PI) * 0.35);
      }
    } else if (opts.speaking && gesture === "think") {
      pose = POSES.think;
    } else if (!opts.speaking) {
      const cyc = t % 6e3;
      const k = Math.floor(t / 6e3) % 2;
      const base2 = k === 0 ? POSES.idle : POSES.idleMirror;
      const alt = k === 0 ? POSES.idleMirror : POSES.idle;
      pose = cyc < 600 ? blendPose(base2, alt, easeInOutSine(cyc / 600)) : base2;
    } else {
      pose = POSES[gesture] ?? POSES.idle;
    }
    if (opts.speaking && typeof opts.sentenceT === "number" && opts.sentenceT >= 0 && opts.sentenceT < 450) {
      const leadP = easeOutCubic(1 - opts.sentenceT / 450);
      pose = { ...pose, headYaw: (pose.headYaw ?? 0) + HERO.headLeadDeg * leadP * (opts.pointBias === "left" ? -1 : 1) };
    }
    if (opts.speaking && typeof opts.sentenceT === "number" && opts.sentenceT >= 4500 && opts.sentenceT < 4880) {
      pose = take(pose, t, t - (opts.sentenceT - 4500));
    }
    const sway = Math.sin(t / 1900 + seed * 7.3) * 2.2 + drift(t / 3100 + seed * 2.6, 3) * 1.4;
    const breathe = Math.sin(t / 4e3 + seed * 3.1) * 3 + drift(t / 5300 + seed * 1.2, 5) * 1.1;
    const jitter = opts.speaking ? Math.sin(t / 610 + seed) * 1.1 + drift(t / 1700 + seed, 9) * 0.5 : 0;
    const leaned = {
      ...pose,
      lean: pose.lean + sway * 0.4,
      rootY: pose.rootY + breathe + (opts.speaking ? jitter : 0),
      headTilt: pose.headTilt + sway * 0.25
    };
    const leanLagged = leaned.lean * 0.82 + 0.18 * (POSES[gesture]?.lean ?? 0);
    const headLag = leanDelayed !== null ? (leaned.lean - leanDelayed) * 0.55 : (leaned.lean - leanLagged) * 0.6;
    const clAU = Math.max(-100, Math.min(140, leaned.rAU));
    const clLAU = Math.max(-100, Math.min(140, leaned.lAU));
    const foldR = leaned.rAL - clAU;
    const foldL = leaned.lAL - clLAU;
    return {
      ...leaned,
      headTilt: leaned.headTilt + headLag,
      rAU: clAU,
      lAU: clLAU,
      rAL: foldR > 150 ? clAU + 150 : foldR < -150 ? clAU - 150 : leaned.rAL,
      lAL: foldL > 150 ? clLAU + 150 : foldL < -150 ? clLAU - 150 : leaned.lAL
    };
  }
  /** walk-cycle pose: phase 0..1 one full stride pair.
   *  AUDIT-ROUND-3 (Fix 2 — THE KEYED WALK): the external panel's walk
   *  verdict was 2/10 — "a standing pose smeared with ghost trails...
   *  a mannequin... rig-pivot animation with motion-blur layered on top
   *  to fake walk energy." Root cause, architectural: a continuous
   *  function has no extremes — every frame is the average, and the eye
   *  reads the average as a puppet mid-glide. Ten rounds of amplitude
   *  patches (M1's spread/pass/push pulses) never changed that verdict
   *  because they patched amplitudes, not construction.
   *
   *  THE KEYED WALK: one stride drawn as EIGHT keyed poses — the four
   *  classical extremes (CONTACT / DOWN / PASS / PUSH) plus their
   *  in-between anchors — interpolated with a smoothstep hold between
   *  keys, the way hand-drawn walks are built. Every frame now bends
   *  toward an extreme. The caricature lives IN the keys (the DOWN key
   *  sinks past the anatomical floor with the knee flexed; the PASS key
   *  drives the swing knee high while the body stretches tall); the
   *  analytic pulse layer retires entirely.
   *
   *  What survives unchanged:
   *   - the GROUND-ANCHORED pelvis: rootY is still the stance leg's
   *     vertical reach (analytic, exact, scrub-safe), so the planted
   *     foot stays on the ground line BY CONSTRUCTION;
   *   - the contrapposto rig terms (pelvis tilt / shoulder counter);
   *   - the phase convention (left swings (0, 0.5), plants at 0.5;
   *     right at +0.5) — walkIn's stride coupling and walkSmear's
   *     mid-swing window stay aligned.
   *  What is FIXED on the way: the arm swing is now CONTRALATERAL (the
   *  same-side arm opposes the same-side leg — the analytic cycle
   *  coupled them ipsilaterally, an anatomy bug the still-frame audits
   *  never caught).
   *  Pure function of phase — scrub-determinism preserved exactly. */
  static walkPose(phase, speed = 1) {
    const ph = (phase % 1 + 1) % 1;
    const WK = [
      // PUSH / toe-off — the trailing leg extends, body drives forward
      // B11: the push toe 22 -> 12 — the pointed-toe kick read as a
      // goose-step; 12 keeps the roll-through without the ballet foot.
      // C5 FIX (market review §2.1): the mid-stride toe extremes soften
      // (12 → 8, -16 → -10, -14 → -9, 16 → 10) — a still frame taken
      // mid-stride (the sweep frames) must not show a ballet turnout; the
      // roll-through survives at a quieter register.
      { at: 0, lu: -24, ll: -30, lift: 2, toe: 8, root: 0, lean: 5, chin: 1 },
      // knee-high swing — the caricatured pass of the SWING leg
      // (AUDIT-ROUND-3 iter-2: -46 → -50, the knee drives harder)
      // B11: the knee drives -44 (was -50) and the ankle flexes toe-UP
      // (-16) — the swing leg leads with the HEEL like a walked step, not
      // the pointed-toe kick the audit named the goose-step.
      // U-2.6 (this review — NO LEG CROSS): the pass knee softens -44 →
      // -34 — at -44 the swing shin crossed the stance shin mid-pass (the
      // X silhouette the walk strip caught); -34 keeps the knee-high pass
      // with the shins inside the shoulder line.
      { at: 0.1, lu: -6, ll: -34, lift: 15, toe: -10, root: -2, lean: 4, chin: 0 },
      // mid-swing — the thigh sweeps forward, the foot clears the ground
      { at: 0.25, lu: 12, ll: -26, lift: 17, toe: -10, root: -3, lean: 3, chin: 0 },
      // REACH — the leg extends, the heel presents ahead
      // U-2.6: the reach thigh 25 → 20 — the stride stays wide without the
      // plant leg's shin crossing the trailing leg at the contact frame.
      { at: 0.4, lu: 20, ll: -6, lift: 4, toe: -9, root: 2, lean: 4, chin: -2 },
      // CONTACT — the lunge: leg extended ahead, heel strikes, body LOW,
      // the chin tucks INTO the plant
      // P1 (Verdict report — MOTION RE-REGISTRATION): the vertical extremes
      // DOUBLE (contact 6 -> 12, down 9 -> 18, pass -7 -> -12) so the four
      // beats differ in head height by >= 4% of the figure at the 320 twin —
      // the verdict's acceptance test. The ground anchor keeps the planted
      // foot ON the line (rootY stays the stance leg's reach).
      { at: 0.5, lu: 23, ll: 2, lift: 0, toe: -9, root: 12, lean: 5, chin: -4 },
      // DOWN — the absorb: weight lands, the knee flexes, pelvis LOWEST
      { at: 0.6, lu: 18, ll: -18, lift: 0, toe: -4, root: 18, lean: 4, chin: -2 },
      // P1 — THE 2-FRAME HOLD ON THE DOWN KEY: a duplicate DOWN at 0.645
      // makes the sample HOLD at the absorb for ~50-60ms (2 frames at 30fps
      // on the film's stride clock) — the weight visibly LANDS instead of
      // kissing the floor and bouncing on.
      { at: 0.645, lu: 18, ll: -18, lift: 0, toe: -4, root: 18, lean: 4, chin: -2 },
      // PASS — the tall crossing: stance leg near-vertical, body TALLEST
      { at: 0.75, lu: 4, ll: -10, lift: 0, toe: 2, root: -12, lean: 3, chin: 2 },
      // ROLL-THROUGH — the heel lifts, the toe loads toward the next push
      // (iter-2: stays tall into the push, root -1 → -3)
      { at: 0.9, lu: -12, ll: -8, lift: 0, toe: 10, root: -3, lean: 4, chin: 1 }
    ];
    const sample = (p) => {
      const q = (p % 1 + 1) % 1;
      let i = WK.length - 1;
      for (let k2 = 0; k2 < WK.length; k2++) if (q >= WK[k2].at) i = k2;
      const a = WK[i];
      const b = WK[(i + 1) % WK.length];
      const span = (b.at > a.at ? b.at : b.at + 1) - a.at;
      const u = clamp01((q - a.at) / span);
      const k = u * u * (3 - 2 * u);
      const L2 = (x, y) => lerp(x, y, k);
      return {
        at: 0,
        lu: L2(a.lu, b.lu),
        ll: L2(a.ll, b.ll),
        lift: L2(a.lift, b.lift),
        toe: L2(a.toe, b.toe),
        root: L2(a.root, b.root),
        lean: L2(a.lean, b.lean),
        chin: L2(a.chin, b.chin)
      };
    };
    const sL = sample(ph);
    const sR = sample(ph + 0.5);
    const S = speed;
    let lLU = sL.lu;
    const lLL = sL.ll;
    let rLU = sR.lu;
    const rLL = sR.ll;
    const sep = lLU - rLU;
    const sepNeed = 6;
    if (sep < sepNeed && sep > -sepNeed) {
      const push = (sepNeed - Math.abs(sep)) / 2 * Math.sign(sep || 1);
      lLU += push;
      rLU -= push;
    }
    const liftL = sL.lift * S, liftR = sR.lift * S;
    const U = 54, L = 50;
    const reachL = Math.cos(lLU * D2R) * U + Math.cos(lLL * D2R) * L - liftL;
    const reachR = Math.cos(rLU * D2R) * U + Math.cos(rLL * D2R) * L - liftR;
    const rootY = U + L - Math.max(reachL, reachR) + sL.root * S;
    const armAmp = 1.7;
    const lAUw = -lLU * armAmp - 7;
    const rAUw = -rLU * armAmp + 7;
    const swingL = liftL / (17 * Math.max(0.3, S) || 1);
    const swingR = liftR / (17 * Math.max(0.3, S) || 1);
    return {
      ...base(),
      rootY,
      lean: sL.lean,
      headTilt: sL.chin,
      lLU,
      lLL,
      rLU,
      rLL,
      lAU: lAUw,
      // B11: the elbow FOLDS on BOTH arms now — the forward arm folds
      // hard (the elbow leads the swing, flexion grows with forwardness),
      // the back arm keeps a drawn ~14° bend instead of snapping straight
      // (the old Math.max(0, lAUw) gate left the trailing arm a straight
      // stick — the audit's "the elbows never bend").
      lAL: lAUw + 14 + 30 * clamp01(lAUw / 40) * (0.7 + 0.3 * swingL) - 4,
      rAU: rAUw,
      rAL: rAUw + 14 + 30 * clamp01(rAUw / 40) * (0.7 + 0.3 * swingR) + 4,
      smile: 0.35,
      browRaise: 0.1,
      lLift: liftL,
      rLift: liftR,
      lToe: sL.toe,
      rToe: sR.toe,
      pelvisTilt: Math.sin(ph * Math.PI * 4 + Math.PI / 2) * 4 * S,
      shoulderTilt: -Math.sin(ph * Math.PI * 4 + Math.PI / 2) * 3 * S
    };
  }
  /**
   * 100-JUDGE PANEL / Phase 2 item 1 — LOCOMOTION SET (report §6 Phase
   * 2, p.14): "Add runPose (a 70-degree-stride, 2-phase, airborne-pass
   * walkPose variant with a flight term), hurryWalk (cadence 1.6x, lean
   * 14 degrees), and slumpWalk (stride 30 degrees, head down 12) as pure
   * functions beside walkPose. The pelvis-anchoring math generalizes
   * directly. The host's body can answer urgency and defeat, not only
   * composure."
   *
   * RUNPOSE — a 2-phase run derived from the same analytic machinery:
   *   • STRIDE: swing amplitude 38° -> 70° (the caricatured run
   *     spread; ~62% of body height reads as sprint at this rig).
   *   • 2-PHASE: the legs swap roles exactly once per cycle (no
   *     double-support window — stance is a single instant, the way a
   *     run actually works).
   *   • FLIGHT TERM: both feet leave the ground through the pass —
   *     rootY gains a −(liftL + liftR − 2·min) term so the pelvis
   *     RISES when both swings peak; when both lifts exceed the stance
   *     reach, the root offsets ABOVE the anatomical floor (airborne).
   *     The math stays pure: rootY remains a closed function of the
   *     pose's own angles.
   *   • ARMS PUMP: 84° amplitude, elbows flexed to 96° (a run pumps,
   *     it never swings); torso leans 12° into the velocity.
   *   • GROUND TRUTH preserved: at each contact instant the stance
   *     foot reaches exactly rootY (the anchor math carries over).
   */
  static runPose(phase, speed = 1) {
    const ph = (phase % 1 + 1) % 1;
    const s = Math.sin(ph * Math.PI * 2);
    const c = Math.cos(ph * Math.PI * 2);
    const phR = ph + 0.5;
    const sR = Math.sin(phR * Math.PI * 2);
    const cR = Math.cos(phR * Math.PI * 2);
    const swing = 70 * speed;
    const strikeL = Math.pow(Math.max(0, (-c - 0.86) / 0.14), 2);
    const strikeR = Math.pow(Math.max(0, (-cR - 0.86) / 0.14), 2);
    const liftL = Math.max(0, s) * AMP.swingLiftPx * 1.6 * speed;
    const liftR = Math.max(0, sR) * AMP.swingLiftPx * 1.6 * speed;
    const lLU = -c * swing * 0.5 - 5;
    const rLU = -cR * swing * 0.5 + 5;
    const lLL = lLU - Math.max(0, s) * 34 * speed - strikeL * 26;
    const rLL = rLU - Math.max(0, sR) * 34 * speed - strikeR * 26;
    const U = 54, L = 50;
    const reachL = Math.cos(lLU * D2R) * U + Math.cos(lLL * D2R) * L - liftL;
    const reachR = Math.cos(rLU * D2R) * U + Math.cos(rLL * D2R) * L - liftR;
    const flight = Math.pow(Math.abs(Math.sin(ph * Math.PI * 2)), 3);
    const rootY = U + L - Math.max(reachL, reachR) - flight * 16 * speed;
    const pelvisTilt = Math.sin(ph * Math.PI * 4) * 7 * speed;
    const shoulderTilt = -Math.sin(ph * Math.PI * 4) * 5.5 * speed;
    const toeFor = (p) => {
      const sp = (p % 1 + 1) % 1;
      if (sp < 0.5) {
        return AMP.toeUpDeg - (AMP.toeUpDeg - AMP.toeDownDeg) * (sp * 2);
      }
      const u = (sp - 0.5) * 2;
      const settle = AMP.toeDownDeg * 0.7;
      return u < 0.2 ? settle * (1 - u / 0.2) : settle + (AMP.toeUpDeg - settle) * ((u - 0.2) / 0.8);
    };
    const armAmp = 1.1;
    const lAUr = -c * swing * armAmp * 0.6 - 10 + s * 5;
    const rAUr = c * swing * armAmp * 0.6 + 10 - s * 5;
    return {
      ...base(),
      rootY,
      lean: 12 + s * 3 + (strikeL + strikeR) * 4,
      // torso drives INTO the velocity
      headTilt: -6 - (strikeL + strikeR) * 4 + s * 1.5,
      // chin leads; strikes tuck it
      lLU,
      lLL,
      rLU,
      rLL,
      lAU: lAUr,
      lAL: lAUr - 96,
      // pumping elbow flexion
      rAU: rAUr,
      rAL: rAUr + 96,
      smile: 0.15,
      browRaise: 0.3,
      // the effort read
      lLift: liftL,
      rLift: liftR,
      lToe: toeFor(ph) + 6,
      rToe: toeFor(ph + 0.5) + 6,
      pelvisTilt,
      shoulderTilt
    };
  }
  /**
   * Phase 2 item 1 — HURRYWALK: "cadence 1.6x, lean 14 degrees." The
   * urgent walk — the presenter crossing his stage faster than composure
   * allows. Pure wrapper: walkPose's analytic machinery at 1.6× tempo
   * (the caller advances phase 1.6× per unit ground distance), with the
   * lean and cadence caricature layered on. Arms pre-flex (a hurried man
   * never lets his arms hang), the brow reads effort, the stride rides
   * the walk's exact planting math.
   */
  static hurryWalk(phase, speed = 1.6) {
    const p = _Stickman.walkPose(phase, speed);
    return {
      ...p,
      lean: p.lean + 14,
      // the report's 14° forward drive
      headTilt: p.headTilt - 3,
      // chin leads the lean
      lAU: p.lAU - 12,
      // pre-flexed arms — hurry carries in the elbows
      rAU: p.rAU + 12,
      lAL: p.lAL - 14,
      rAL: p.rAL + 14,
      browRaise: Math.max(p.browRaise, 0.25),
      smile: Math.min(p.smile, 0.15)
    };
  }
  /**
   * Phase 2 item 1 — SLUMPWALK: "stride 30 degrees, head down 12." The
   * defeat walk — the mood chapters' body language. Walk machinery at a
   * 30° stride (speed 0.79 scales swing 38° -> 30°), with the head
   * DOWN 12°, shoulders rolled forward, the pelvis sagging. The same
   * pelvis-anchored math; the EMOTION is three additive terms.
   */
  static slumpWalk(phase, speed = 0.79) {
    const p = _Stickman.walkPose(phase, speed);
    return {
      ...p,
      headTilt: p.headTilt + 12,
      // the report's head-down 12°
      lean: p.lean - 5,
      // the shoulders roll back off the hip
      rootY: p.rootY + 4,
      // the pelvis sags toward the ground
      lAU: p.lAU + 18,
      // arms hang — no swing left in them
      rAU: p.rAU - 18,
      lAL: p.lAL - 8,
      rAL: p.rAL - 8,
      shoulderTilt: (p.shoulderTilt ?? 0) * 0.5,
      browRaise: 0.05,
      browAngle: 10,
      // the concern read
      smile: 0
    };
  }
  static blinkScale(t, seed) {
    const cycle = 3400 + Math.floor(hash01(seed + 1) * 1200);
    const ph = t % cycle / cycle;
    if (ph > 0.96) {
      const b = (ph - 0.96) / 0.04;
      return Math.max(0.06, 1 - Math.sin(b * Math.PI) * 1.05);
    }
    return 1;
  }
};
function walkEase(p) {
  const A = 0.22, B = 0.78;
  const vMax = 1 / (B - A + A / 2 + (1 - B) / 2);
  const sInt = (k) => k * k * k - k * k * k * k / 2;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  if (p < A) return vMax * A * sInt(p / A);
  if (p <= B) return vMax * (A / 2 + (p - A));
  const m = (1 - p) / (1 - B);
  return 1 - vMax * (1 - B) * sInt(m);
}
function walkIn(t, from, to, dur, arrive, rigScale = 1, pSeed) {
  const p = dur > 0 ? clamp01(t / dur) : 1;
  const e = walkEase(p);
  const x = lerp(from, to, e);
  const walking = p < 0.995;
  const seedN = pSeed !== void 0 ? hash01(pSeed) : hash01(from * 0.0137 + to * 73e-4);
  const speed = 1.15 * (0.9 + 0.22 * seedN);
  const stridePx = 152 * (0.92 + 0.16 * seedN) * speed * Math.max(0.1, rigScale);
  const cruiseWob = Math.sin(t / 900 + seedN * 6.28) * 0.03;
  const phase = (to - from) * e / stridePx;
  let pose;
  if (walking) {
    pose = Stickman.walkPose(phase, speed * (1 + cruiseWob));
    if (p < 0.22) {
      pose = { ...pose, lean: pose.lean + 5 * (1 - p / 0.22) };
    } else if (p > 0.78) {
      pose = { ...pose, lean: pose.lean - 4 * ((p - 0.78) / 0.22) };
    }
    if (arrive && p > 0.76) {
      const k = (p - 0.76) / 0.24;
      const kk = k * k * (3 - 2 * k);
      const kb = clamp01((p - 0.86) / 0.14);
      const settled = blendPose(pose, arrive, kk);
      const dragT = clamp01((p - 0.8) / 0.18);
      pose = {
        ...settled,
        // the back foot closes (the drag): the near leg's angle eases
        // toward the arrival's stance while the FAR leg lags 120ms —
        // the classic closing step
        rootY: settled.rootY + Math.sin(Math.min(1, kb) * Math.PI) * 3 + Math.sin(clamp01((p - 0.9) / 0.1) * Math.PI) * 1.5,
        pelvisTilt: (settled.pelvisTilt ?? 0) + (1 - kb) * 6,
        lLift: Math.max(0, (settled.lLift ?? 0) - dragT * 4)
      };
    }
  } else {
    pose = arrive ?? Stickman.poseAt(t - dur, { gesture: "idle", speaking: false });
  }
  return { x, pose, walking, phase };
}
var ACCENT_WINDOW_MS = 440;
function accentEnv(dt) {
  if (dt < 0 || dt > ACCENT_WINDOW_MS) return 0;
  if (dt < 80) return -0.4 * Math.sin(dt / 80 * Math.PI * 0.5);
  if (dt < 170) return Math.sin((dt - 80) / 90 * Math.PI * 0.5);
  const p = (dt - 170) / 270;
  const travel = p < 0.8 ? 0.8 * (1 - Math.pow(1 - p / 0.8, 2)) : 0.8 + 0.2 * Math.pow(Math.sin((p - 0.8) / 0.2 * Math.PI * 0.5), 2);
  return 1 - travel;
}
var ACCENT_STOPWORDS = /* @__PURE__ */ new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "nor",
  "so",
  "yet",
  "for",
  "of",
  "to",
  "in",
  "on",
  "at",
  "by",
  "up",
  "off",
  "out",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "am",
  "do",
  "does",
  "did",
  "doing",
  "have",
  "has",
  "had",
  "will",
  "would",
  "can",
  "could",
  "should",
  "shall",
  "may",
  "might",
  "must",
  "it",
  "its",
  "this",
  "that",
  "these",
  "those",
  "he",
  "she",
  "his",
  "her",
  "him",
  "they",
  "them",
  "their",
  "we",
  "our",
  "us",
  "you",
  "your",
  "me",
  "my",
  "if",
  "then",
  "than",
  "when",
  "while",
  "what",
  "which",
  "who",
  "whom",
  "whose",
  "why",
  "how",
  "all",
  "any",
  "both",
  "each",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "not",
  "only",
  "own",
  "same",
  "too",
  "very",
  "just",
  "also",
  "there",
  "here",
  "now",
  "even",
  "ever",
  "into",
  "over",
  "under",
  "about",
  "from",
  "with",
  "without",
  "within",
  "because",
  "after",
  "before",
  "between",
  "through",
  "during",
  "against",
  "one",
  "two",
  "get",
  "got",
  "gonna",
  "going",
  "want",
  "like"
]);
function accentFire(word) {
  if (!word) return false;
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length < 3 || ACCENT_STOPWORDS.has(w)) return false;
  return hashStr(w) < 0.52;
}
function take(pose, t, t0) {
  const dt = t - t0;
  if (dt < 0 || dt > 380) return pose;
  if (dt < 66) {
    return { ...pose, rootY: (pose.rootY ?? 0) + 2 };
  }
  const over = clamp01(easeOutCubic(Math.min(1, (dt - 66) / 134)));
  const settle = dt >= 200 ? Math.sin((dt - 200) / 180 * Math.PI) : 0;
  const bounce = dt < 200 ? over : -0.35 * settle;
  return {
    ...pose,
    browRaise: clamp01(pose.browRaise + 0.2 * (dt < 200 ? over : 1 - 0.5 * settle)),
    headTilt: (pose.headTilt ?? 0) - 4 * bounce,
    lean: (pose.lean ?? 0) + 2.4 * bounce,
    rootY: (pose.rootY ?? 0) + 1.5 * bounce,
    // the blink: closed through the overshoot, opening across the settle
    // F-S12 (market review): the consumer reads blinkT as CLOSURE
    // (stickman-v2 draw: closed = max(closed, pose.blinkT ?? 0)) — the old 0
    // meant "eyes forced OPEN" and the take's recognition blink never fired.
    blinkT: dt < 200 ? 1 : void 0
  };
}

// src/lib/engine/upgrade/style.ts
var LAYOUT = {
  W: 1920,
  H: 1080,
  marginX: 110,
  marginTop: 96,
  marginBottom: 108,
  captionZoneTop: 800,
  titleY: 150,
  sourceY: 1012,
  captionY: 952,
  cols: 12,
  gutter: 24,
  contentTop: 210,
  contentBottom: 790,
  staging: {
    laneLeftX: 0.215,
    laneRightX: 0.775,
    readingColX: [0.42, 0.44, 0.055],
    groundY: 0.665,
    minFigureMargin: 90
    // THE CLIP LAW — figure bbox stays >= 90px off the edges
  }
};
function clampFigureX(x, envelopeHalfW, W = LAYOUT.W) {
  const m = LAYOUT.staging.minFigureMargin;
  return Math.max(m + envelopeHalfW, Math.min(W - m - envelopeHalfW, x));
}

// src/lib/engine/upgrade/character.ts
var PAYOFF_WORDS = /\b(twist|paradox|record|know|verify|proof|evidence|never|always)\b/i;
function payoffLock(vo) {
  return PAYOFF_WORDS.test(vo);
}

// src/lib/engine/arm-clarity.ts
var D2R2 = Math.PI / 180;
var PAD = 14;
var wrap180 = (d) => (d % 360 + 540) % 360 - 180;
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
function inHead(px, py, o, pad) {
  const rx = o.headRx + pad, ry = o.headRy + pad;
  return ((px - o.headCx) / rx) ** 2 + ((py - o.headCy) / ry) ** 2 < 1;
}
function inFaceZone(px, py, o, pad) {
  if (!inHead(px, py, o, pad)) return false;
  return py > o.headCy - (o.headRy + pad) * 0.22;
}
function fk(o, aU, aL) {
  const ex = o.shX + Math.sin(aU * D2R2) * o.uArm;
  const ey = o.shY + Math.cos(aU * D2R2) * o.uArm;
  return {
    ex,
    ey,
    hx: ex + Math.sin(aL * D2R2) * o.lArm,
    hy: ey + Math.cos(aL * D2R2) * o.lArm
  };
}
function ik(o, tx, ty, bend) {
  const dx = tx - o.shX, dy = ty - o.shY;
  const d = Math.max(12, Math.min(o.uArm + o.lArm - 2, Math.hypot(dx, dy)));
  const base2 = Math.atan2(dx, dy);
  const cosA = Math.max(-1, Math.min(1, (o.uArm * o.uArm + d * d - o.lArm * o.lArm) / (2 * o.uArm * d)));
  const A = Math.acos(cosA);
  const aU = base2 + bend * A;
  const ex = o.shX + Math.sin(aU) * o.uArm;
  const ey = o.shY + Math.cos(aU) * o.uArm;
  const aL = Math.atan2(tx - ex, ty - ey);
  return { aU: aU * 180 / Math.PI, aL: aL * 180 / Math.PI };
}
function applyArmClarity(pose, o) {
  const aU0 = pose.rAU, aL0 = pose.rAL;
  const f0 = fk(o, aU0, aL0);
  const segIn = segDist(o.headCx, o.headCy, f0.ex, f0.ey, f0.hx, f0.hy) < Math.min(o.headRx, o.headRy) + PAD * 0.4;
  const handIn = inFaceZone(f0.hx, f0.hy, o, PAD) || inFaceZone((f0.ex + f0.hx) / 2, (f0.ey + f0.hy) / 2, o, PAD * 0.6);
  let aU = aU0, aL = aL0;
  if ((handIn || segIn) && !o.preserveTarget) {
    const dxh = f0.hx - o.shX, dyh = f0.hy - o.shY;
    let tx = f0.hx, ty = f0.hy;
    for (let s = 1; s <= 12; s++) {
      const u = 1 + s * 0.12;
      tx = o.shX + dxh * u;
      ty = o.shY + dyh * u;
      if (!inHead(tx, ty, o, PAD)) break;
    }
    const maxReach = (o.uArm + o.lArm) * 0.94;
    const dTarget = Math.hypot(tx - o.shX, ty - o.shY);
    if (dTarget > maxReach) {
      tx = o.shX + (tx - o.shX) / dTarget * maxReach;
      ty = o.shY + (ty - o.shY) / dTarget * maxReach;
    }
    const tryBend = (b) => {
      const s = ik(o, tx, ty, b);
      return { ...s, ey: o.shY + Math.cos(s.aU * D2R2) * o.uArm };
    };
    const down = tryBend(1).ey > tryBend(-1).ey ? tryBend(1) : tryBend(-1);
    const crosses = (s) => {
      const f = fk(o, s.aU, s.aL);
      return f.ex > 6 && f.hx < -6 || f.ex < -6 && f.hx > 6;
    };
    let solved = down;
    if (crosses(solved)) {
      const other = tryBend(down === tryBend(1) ? -1 : 1);
      if (!crosses(other)) solved = other;
    }
    const bad = (au, al) => {
      const f = fk(o, au, al);
      const inRawSkull = ((f.hx - o.headCx) / o.headRx) ** 2 + ((f.hy - o.headCy) / o.headRy) ** 2 < 1;
      return inFaceZone(f.hx, f.hy, o, PAD) || inFaceZone((f.ex + f.hx) / 2, (f.ey + f.hy) / 2, o, PAD * 0.6) || inRawSkull || segDist(o.headCx, o.headCy, f.ex, f.ey, f.hx, f.hy) < Math.min(o.headRx, o.headRy) - 2;
    };
    const dU = wrap180(solved.aU - aU0);
    const dL = wrap180(solved.aL - aL0);
    if (!bad(aU0 + dU * 0.55, aL0 + dL * 0.55)) {
      aU = aU0 + dU * 0.55;
      aL = aL0 + dL * 0.55;
    } else {
      aU = solved.aU;
      aL = solved.aL;
    }
  } else if (handIn && o.preserveTarget) {
    const f = fk(o, aU0, aL0);
    const fMidIn = inFaceZone((f.ex + f.hx) / 2, (f.ey + f.hy) / 2, o, PAD * 0.5);
    if (fMidIn) aL = aL0 + (wrap180(aL0 - aU0) > 0 ? -18 : 18);
  } else {
    const rel0 = wrap180(aL0 - aU0);
    const clamped0 = Math.max(-150, Math.min(150, rel0));
    const crosses = (rel) => {
      const f = fk(o, aU0, aU0 + rel);
      return f.ex > 6 && f.hx < -6 || f.ex < -6 && f.hx > 6;
    };
    let mag = clamped0;
    while (crosses(mag) && Math.abs(mag) > 30) mag -= Math.sign(mag) * 10;
    aL = aU0 + mag;
  }
  return { ...pose, rAU: aU, rAL: aL };
}
function nearArmInFrontOfHead(pose, o) {
  const f = fk(o, pose.rAU, pose.rAL);
  const raised = f.hy < o.shY - 10;
  const pad = PAD + 6;
  const hx0 = Math.min(o.shX, f.ex, f.hx) - pad, hx1 = Math.max(o.shX, f.ex, f.hx) + pad;
  const hy0 = Math.min(o.shY, f.ey, f.hy) - pad, hy1 = Math.max(o.shY, f.ey, f.hy) + pad;
  const headBoxHit = hx1 > o.headCx - o.headRx - pad && hx0 < o.headCx + o.headRx + pad && hy1 > o.headCy - o.headRy - pad && hy0 < o.headCy + o.headRy + pad;
  return raised && headBoxHit;
}

// src/lib/engine/stickman-v2.ts
var D2R3 = Math.PI / 180;
var INK_CONTOUR = "#20262F";
var HAND_INK = "#DFD6BC";
var HAND_INK_FAR = "#D9D0B6";
var SCARF_MAIN = "#C0524A";
var SCARF_DEEP = "#8C3530";
var SHOW_FOB = true;
var SHOW_MONOGRAM = true;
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
var OUTFIT = { tee: "#E9E2CF", shirtShade: "#D8CFB6", vest: "#C9A25E", vestDeep: "#96763B", trouser: "#1B2434" };
var lerp2 = (a, b, t) => a + (b - a) * t;
function armIk(sx, sy, tx, ty, lenU, lenL, bend) {
  const dx = tx - sx;
  const dy = ty - sy;
  const span = lenU + lenL;
  const d = Math.max(12, Math.min(span * 0.9, Math.hypot(dx, dy)));
  const base2 = Math.atan2(dx, dy);
  const cosA = Math.max(-1, Math.min(1, (lenU * lenU + d * d - lenL * lenL) / (2 * lenU * d)));
  const A = Math.acos(cosA);
  const aU = base2 + bend * A;
  const ex = sx + Math.sin(aU) * lenU;
  const ey = sy + Math.cos(aU) * lenU;
  const aL = Math.atan2(tx - ex, ty - ey);
  return { aU: aU * 180 / Math.PI, aL: aL * 180 / Math.PI };
}
function talkAt(t, wordTimes) {
  let open = 0;
  let lastWordEnd = -1e9;
  for (const wt of wordTimes) {
    const a = t - wt;
    if (a >= -20 && a <= 260) {
      const p = a < 0 ? 0 : a / 260;
      const env = Math.sin(Math.PI * Math.min(1, p * 1.35));
      open = Math.max(open, env);
    }
    if (wt + 260 <= t) lastWordEnd = Math.max(lastWordEnd, wt + 260);
    if (wt > t + 300) break;
  }
  if (open === 0 && lastWordEnd > -1e8) {
    const d = t - lastWordEnd;
    if (d >= 0 && d < 200) open = (1 - d / 200) * 0.55;
  }
  return open;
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
  return v ?? "D";
}
function drawMouthV2(ctx, eyeDX, smile, talk, jawX = 1, col = "#20262F", bigFace = false, viseme = "X") {
  jawX = Math.min(jawX, 1.25);
  const wFloor = bigFace ? 19 : 15;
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
  const MY = 15;
  ctx.lineCap = "round";
  ctx.strokeStyle = col;
  if (viseme !== "X" && talk > 0.15) {
    const w = Math.max(wFloor, 8 + talk * 5);
    const h = (2.5 + talk * 4.5) * jawX;
    switch (viseme) {
      case "A":
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(mx - w * 0.7, MY);
        ctx.lineTo(mx + w * 0.7, MY);
        ctx.stroke();
        return;
      case "C":
      // wide-open register (EH)
      case "H": {
        const rw = w * (viseme === "H" ? 0.9 : 1);
        const rh = h * (viseme === "H" ? 1.05 : 0.8) * jawX;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(mx, MY, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        mouthCavity(mx, MY, rw, rh);
        ctx.fillStyle = "#FDFCF8";
        ctx.beginPath();
        ctx.ellipse(mx, MY - rh * 0.32, rw * 0.55, rh * 0.22, 0, 0, Math.PI * 2);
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
        ctx.ellipse(mx, MY, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        if (viseme === "E") {
          mouthCavity(mx, MY, rw, rh);
          ctx.fillStyle = "#FDFCF8";
          ctx.beginPath();
          ctx.ellipse(mx, MY - rh * 0.35, rw * 0.55, rh * 0.2, 0, 0, Math.PI * 2);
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
        ctx.ellipse(mx, MY, w * 0.75, h * 0.4 * jawX, 0, 0, Math.PI * 2);
        ctx.fill();
        if (viseme === "G" && bigFace) {
          ctx.fillStyle = "#FDFCF8";
          ctx.fillRect(mx - w * 0.55, MY - 0.4, w * 1.1, 2.5);
        }
        return;
      }
    }
  }
  if (talk > 0.85) {
    const w = Math.min(wFloor + 1, 7 + (talk - 0.85) * 6);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(mx, MY, w, w * 0.6 * jawX, 0, 0, Math.PI * 2);
    ctx.fill();
    mouthCavity(mx, MY, w, w * 0.6 * jawX);
    ctx.fillStyle = "#FDFCF8";
    ctx.beginPath();
    ctx.ellipse(mx, MY - w * 0.38 * jawX, w * 0.5, w * 0.18 * jawX, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (talk > 0.55) {
    const w = Math.max(wFloor, 7.5 + talk * 3);
    const h = (4.5 + (talk - 0.55) * 9) * jawX;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(mx, MY, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    mouthCavity(mx, MY, w, h);
    ctx.fillStyle = "#FDFCF8";
    ctx.beginPath();
    ctx.ellipse(mx, MY - h * 0.42, w * 0.55, h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (talk > 0.18) {
    const w = Math.max(wFloor - 1, 6 + talk * 4);
    const h = (3 + talk * 5.5) * jawX;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(mx, MY, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    mouthCavity(mx, MY, w, h);
    ctx.fillStyle = "#FDFCF8";
    ctx.beginPath();
    ctx.ellipse(mx, MY - h * 0.45, w * 0.55, h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (smile > 0.05) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-8 + mx, 13);
    ctx.quadraticCurveTo(mx, 14 + smile * 9, 8 + mx, 13);
    ctx.quadraticCurveTo(mx, 16.5 + smile * 3, -8 + mx, 13);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-8.5 + mx, 13.2);
    ctx.quadraticCurveTo(mx, 15.6, 8.5 + mx, 13.2);
    ctx.quadraticCurveTo(mx, 16.6, -8.5 + mx, 13.2);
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
function boilOff(capScreen) {
  if (boilT < 0) return { dx: 0, dy: 0 };
  const mod = boilFast ? 2 : 3;
  const capPx = Math.min(boilRigScale >= 2 ? 6 : BOIL_CAP_PX, capScreen ?? 99);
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
function limb2(ctx, x, y, aUpper, aLower, lenU, lenL, w0, wJ, w1, col, lift = 0, jointK = 1, rim = 0, rimCol = "#20262F") {
  const mx = x + Math.sin(aUpper * D2R3) * lenU;
  const my = y + Math.cos(aUpper * D2R3) * lenU;
  let ex = mx + Math.sin(aLower * D2R3) * lenL;
  let ey = my + Math.cos(aLower * D2R3) * lenL - lift;
  const minW = Math.min(wJ, w1);
  const thinStroke = minW < 5.5 || minW * boilRigScale < 4;
  const b1 = boilOff(thinStroke ? 2 : void 0);
  const b2 = boilOff(thinStroke ? 2 : void 0);
  const jx = mx + b1.dx, jy = my + b1.dy;
  ex += b2.dx;
  ey += b2.dy;
  const t0 = thinStroke ? 1 : lineTexNext();
  const t1 = thinStroke ? 1 : lineTexNext();
  const v1x = jx - x, v1y = jy - y, v2x = ex - jx, v2y = ey - jy;
  const L1 = Math.hypot(v1x, v1y) || 1, L2 = Math.hypot(v2x, v2y) || 1;
  const rawBend = Math.min(1, Math.abs((v1x * v2y - v1y * v2x) / (L1 * L2)));
  const bend = Math.min(1, Math.max(0.25, rawBend));
  const BOW = Math.max(2.8 * bend, 1.5);
  const n1x = -v1y / L1, n1y = v1x / L1;
  const side1 = n1x * v2x + n1y * v2y < 0 ? 1 : -1;
  const n2x = -v2y / L2, n2y = v2x / L2;
  const side2 = n2x * v1x + n2y * v1y < 0 ? 1 : -1;
  if (rim > 0) {
    drawnBone(ctx, x, y, jx, jy, w0 * t0 + rim * 2, wJ * t0 + rim * 2, rimCol, side1 * BOW);
    drawnBone(ctx, jx, jy, ex, ey, wJ * t1 + rim * 2, w1 * t1 + rim * 2, rimCol, side2 * BOW);
    if (rawBend > 0.45) {
      ctx.fillStyle = rimCol;
      ctx.beginPath();
      ctx.arc(jx, jy, wJ * 0.42 * jointK + rim, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = rimCol;
    ctx.beginPath();
    ctx.arc(ex, ey, w1 * 0.46 * t1 + rim, 0, Math.PI * 2);
    ctx.fill();
  }
  drawnBone(ctx, x, y, jx, jy, w0 * t0, wJ * t0, col, side1 * BOW);
  drawnBone(ctx, jx, jy, ex, ey, wJ * t1, w1 * t1, col, side2 * BOW);
  const inner = hexLerp(col, "#FFFDF4", 0.42);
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
function handGlyph(ctx, x, y, forearmAngle, s, col, rigScale = 1, mode = void 0, grip = 1, contour = true) {
  const HAND_SCALE = 0.84;
  s *= HAND_SCALE;
  const tierFade = (rs, T) => clamp((rs - (T - 0.05)) / 0.1, 0, 1);
  const a = forearmAngle * D2R3;
  s = rigScale < 0.85 ? Math.max(s, 12 / Math.max(0.5, rigScale)) : s;
  {
    ctx.save();
    ctx.fillStyle = col;
    for (const [d, w] of [[0.5, 1.04], [0.76, 0.94]]) {
      ctx.save();
      ctx.translate(x - Math.sin(a) * s * d, y - Math.cos(a) * s * d);
      ctx.rotate(-a);
      roundRect(ctx, -s * w / 2, -s * 0.21, s * w, s * 0.42, s * 0.19);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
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
    if (rigScale >= 1.2) {
      const _fa = tierFade(rigScale, 1.25);
      const _ga0 = ctx.globalAlpha;
      ctx.globalAlpha = _ga0 * _fa;
      for (const fy of [-0.32, -0.115, 0.09, 0.295]) {
        rrSub(ctx, s * 0.05, fy * s, s * 0.46, Math.max(s * 0.13, 5), s * 0.055);
      }
      ctx.globalAlpha = _ga0;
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
    ctx.save();
    ctx.translate(x + Math.sin(a) * s * 0.1, y + Math.cos(a) * s * 0.1);
    ctx.rotate(a);
    ctx.beginPath();
    roundRect(ctx, -s * 0.42, -s * 0.34, s * 0.56, s * 0.7, s * 0.26);
    if (contour) {
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = Math.max(3.4, 5 / Math.max(0.9, rigScale));
      ctx.stroke();
    }
    ctx.restore();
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
    const tipW = rigScale < 1.4 ? Math.max(s * 0.16, 12 / Math.max(0.5, rigScale)) : Math.max(s * 0.16, 3.4);
    const distW = rigScale < 1.4 ? Math.max(s * 0.27, 14 / Math.max(0.5, rigScale)) : Math.max(s * 0.27, 4.6);
    const proxW = rigScale < 1.4 ? Math.max(s * 0.36, 16 / Math.max(0.5, rigScale)) : Math.max(s * 0.36, 5.8);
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
    if (rigScale >= 1.2) {
      const _fa = tierFade(rigScale, 1.25);
      const _ga0 = ctx.globalAlpha;
      ctx.globalAlpha = _ga0 * _fa;
      for (const fy of [-0.36, -0.16, 0.04]) {
        rrSub(ctx, s * 0, fy * s, s * 0.54, s * 0.17, s * 0.07);
      }
      ctx.globalAlpha = _ga0;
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
    ctx.save();
    ctx.translate(x + Math.sin(a) * s * 0.36, y + Math.cos(a) * s * 0.36);
    ctx.rotate(a);
    ctx.beginPath();
    roundRect(ctx, -s * 0.62, -s * 0.44, s * 0.84, s * 0.9, s * 0.4);
    if (contour) {
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = Math.max(3.4, 5 / Math.max(0.9, rigScale));
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (mode === "open") {
    const fa = a;
    const pxn = Math.sin(fa + Math.PI / 2), pyn = Math.cos(fa + Math.PI / 2);
    const hs = rigScale < 1.4 ? Math.max(s, 12 / Math.max(0.5, rigScale)) : s;
    ctx.save();
    ctx.translate(x + Math.sin(fa) * hs * 0.3, y + Math.cos(fa) * hs * 0.3);
    ctx.rotate(fa);
    ctx.fillStyle = col;
    ctx.beginPath();
    roundRect(ctx, -hs * 0.52, -hs * 0.4, hs * 1.04, hs * 0.82, hs * 0.32);
    ctx.fill();
    if (contour) {
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = Math.max(3.4, 5 / Math.max(0.9, rigScale));
      ctx.stroke();
    }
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
    if (rigScale >= 1.2) {
      const _fa = tierFade(rigScale, 1.25);
      const _ga0 = ctx.globalAlpha;
      ctx.globalAlpha = _ga0 * _fa;
      for (const fy of [-0.2, -0.02, 0.16]) {
        rrSub(ctx, s * 0.02, fy * s, s * 0.4, s * 0.13, s * 0.05);
      }
      ctx.globalAlpha = _ga0;
    }
    ctx.fill();
    if (contour) {
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = Math.max(3.4, 5 / Math.max(0.9, rigScale));
      ctx.stroke();
    }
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
  if (rigScale >= 1) {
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
  ctx.save();
  ctx.translate(x + Math.sin(a) * s * 0.4, y + Math.cos(a) * s * 0.4);
  ctx.rotate(a);
  ctx.beginPath();
  roundRect(ctx, -s * 0.65, -s * 0.46, s * 1.3, s * 0.98, s * 0.44);
  ctx.strokeStyle = INK_CONTOUR;
  ctx.lineWidth = Math.max(3.4, 5 / Math.max(0.9, rigScale));
  ctx.stroke();
  ctx.restore();
  return;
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
    const REACH = 1 * scale * 180 * 0.52;
    const shSceneX0 = cx + (r.flip ? -1 : 1) * 4 * scale;
    const shSceneY0 = groundY - 180 * scale;
    const pdx = r.contact.x - shSceneX0;
    const pdy = r.contact.y - shSceneY0;
    const pdist = Math.hypot(pdx, pdy) || 1;
    if (pdist > REACH) {
      const shift = pdx / pdist * (pdist - REACH) * 0.6;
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
  ctx.translate(weight, Math.abs(weight) * 0.18);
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
  const hipT = (pose.pelvisTilt ?? 0) * D2R3;
  const shT = (pose.shoulderTilt ?? 0) * D2R3;
  const U_LEG = 50, L_LEG = 46, TORSO = 84, U_ARM = 58, L_ARM = 54;
  const pelvisY = -U_LEG - L_LEG + pose.rootY;
  const hipRise = Math.sin(hipT) * 6.5;
  const hipLX = -6 * Math.cos(hipT), hipRX = 6 * Math.cos(hipT);
  const hipLY = pelvisY + hipRise, hipRY = pelvisY - hipRise;
  const leanR2 = pose.lean * D2R3 + hipT * 0.5;
  const leanR = leanR2;
  const neckX = Math.sin(leanR2) * TORSO;
  const neckY = (hipLY + hipRY) / 2 - Math.cos(leanR2) * TORSO;
  const headGuard = () => {
    const shXa = neckX, shYa = neckY + 6;
    const headCx = neckX, headCy = neckY - 36, guardR = 34;
    const elbowHand = (aLdeg) => {
      const aU = pose.rAU * D2R3, aL = aLdeg * D2R3;
      const ex = shXa + Math.sin(aU) * U_ARM, ey = shYa + Math.cos(aU) * U_ARM;
      const hx = ex + Math.sin(aU + aL) * L_ARM, hy = ey + Math.cos(aU + aL) * L_ARM;
      return { ex, ey, hx, hy };
    };
    const segDist2 = (px, py, ax, ay, bx, by) => {
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
      const tt = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
      return Math.hypot(px - (ax + dx * tt), py - (ay + dy * tt));
    };
    const segClear = (aLdeg) => {
      const e = elbowHand(aLdeg);
      return segDist2(headCx, headCy, e.ex, e.ey, e.hx, e.hy);
    };
    const h0 = elbowHand(pose.rAL);
    const handIn = Math.hypot(h0.hx - headCx, h0.hy - headCy) < guardR + 6;
    if (segClear(pose.rAL) < guardR || handIn) {
      const dir = h0.hx >= headCx ? 1 : -1;
      let fixed = pose.rAL;
      for (let cand = 5; cand <= 75; cand += 5) {
        if (segClear(pose.rAL + dir * cand) >= guardR + 3) {
          fixed = pose.rAL + dir * cand;
          break;
        }
      }
      pose.rAL = fixed;
    }
  };
  headGuard();
  if ((r.shadow ?? 1) > 0 && drawFar) {
    const sqA = squash > 1e-3 ? squash * walkAmp : 0;
    const stA = stretch > 1e-3 ? stretch * walkAmp : 0;
    ctx.save();
    if (sqA !== 0 || stA !== 0) {
      const sx = (1 + 0.15 * sqA) * (1 - 0.05 * stA);
      const sy = (1 - 0.18 * sqA) * (1 + 0.06 * stA);
      ctx.scale(1 / sx, 1 / sy);
    }
    groundShadowV2(ctx, 0, 0, 1, r.shadowSkew ?? 0, r.shadowRot ?? 0);
    ctx.restore();
  }
  const ink = PALETTE.ink;
  const limbInk = "#E8DFC8";
  const inkDark = "#20262F";
  const farInk = "#D8CDB0";
  const shoeWedge = (f, col, rotDeg = 0) => {
    ctx.save();
    ctx.translate(f.ex, f.ey - 4);
    ctx.rotate(rotDeg * D2R3);
    ctx.scale(1, 1);
    ctx.fillStyle = OUTFIT.trouser;
    ctx.beginPath();
    ctx.moveTo(-8.5, -3.2);
    ctx.quadraticCurveTo(-11.5, 2, -8.2, 6.4);
    ctx.lineTo(15.5, 7.6);
    ctx.quadraticCurveTo(22.5, 7.4, 24.2, 4.6);
    ctx.quadraticCurveTo(24.8, 1.6, 19.5, 0.6);
    ctx.quadraticCurveTo(6, -1.8, -8.5, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(32,38,47,0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8.5, -3.2);
    ctx.quadraticCurveTo(-11.5, 2, -8.2, 6.4);
    ctx.lineTo(15.5, 7.6);
    ctx.quadraticCurveTo(22.5, 7.4, 24.2, 4.6);
    ctx.quadraticCurveTo(24.8, 1.6, 19.5, 0.6);
    ctx.quadraticCurveTo(6, -1.8, -8.5, -3.2);
    ctx.stroke();
    ctx.strokeStyle = rgba(PALETTE.white, 0.5);
    ctx.lineWidth = 2.2;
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
  const heroMul = scale >= 2.2 ? 1.35 : 1;
  const lift = (t3) => [t3[0] * heroMul, t3[1] * heroMul, t3[2] * heroMul];
  const IKr = {
    armNear: lift(blendTaper(INK_WORKING.armNear, INK.armNear)),
    armFar: lift(blendTaper(INK_WORKING.armFar, INK.armFar)),
    legNear: lift(blendTaper(INK_WORKING.legNear, INK.legNear)),
    legFar: lift(blendTaper(INK_WORKING.legFar, INK.legFar))
  };
  const surpriseT = clamp01(((pose.browRaise ?? 0) - 0.55) / 0.45);
  const concernedT = clamp01(((pose.browAngle ?? 0) - 8) / 12);
  const exprDrop = concernedT * 6 - surpriseT * 5;
  const shDrop = (pose.shoulderDrop ?? 0) + exprDrop;
  if (r.pointAt && !r.contact) {
    const shXp = neckX + 4 + Math.sin(shT) * 4;
    const shYp = neckY + 3 - Math.sin(shT) * 9 + shDrop;
    const flipP = r.flip ? -1 : 1;
    const pt = r.pointAt;
    const cl = pt.touch ? -(4 + hash01(seed * 3.7 + 2.1) * 4) : 40 + hash01(seed * 7.31 + 1.7) * 20;
    const shSceneX = cx + flipP * shXp * scale;
    const shSceneY = groundY + shYp * scale;
    const ownAL = pose.rAL * D2R3;
    const ownAU = pose.rAU * D2R3;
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
      let tLxp0 = (target.x - cx) / scale * flipP;
      let tLyp0 = (target.y - groundY) / scale;
      const natP = (U_ARM + L_ARM) * 0.92;
      let dxT = tLxp0 - shXp, dyT = tLyp0 - shYp;
      let distT = Math.hypot(dxT, dyT) || 1;
      if (distT > natP) {
        const stepScene = Math.min((distT - natP) * 0.85, natP * 0.35) * scale;
        cx += Math.sign(target.x - cx) * stepScene;
        tLxp0 = (target.x - cx) / scale * flipP;
        tLyp0 = (target.y - groundY) / scale;
        dxT = tLxp0 - shXp;
        dyT = tLyp0 - shYp;
        distT = Math.hypot(dxT, dyT) || 1;
      }
      const tLxp = distT > natP ? shXp + dxT / distT * natP : tLxp0;
      const tLyp = distT > natP ? shYp + dyT / distT * natP : tLyp0;
      if (distT > natP) {
        const leanDir = (r.flip ? -1 : 1) * Math.sign(dxT || 1);
        pose.lean = (pose.lean ?? 0) + Math.min((distT - natP) * 0.06, 5) * leanDir;
        if (distT > natP * 1.5) {
          qcPoseViolation("unreachable-point", `target ${Math.round(distT)}px vs reach ${Math.round(natP)}px after root step`);
        }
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
      const bendP = pt.bend ?? (wy < shYp - 14 ? -1 : 1);
      const ikP = armIk(shXp, shYp, wx, wy, U_ARM, L_ARM, bendP);
      const st = pt.enforce ? 1 : pt.strength ?? 1;
      pose.rAU = pose.rAU + (ikP.aU - pose.rAU) * st;
      pose.rAL = pose.rAL + (ikP.aL - pose.rAL) * st;
      if (pt.hand) pose.rHand = pt.hand;
    }
    {
      const aUf = pose.rAU * D2R3;
      const aLf = pose.rAL * D2R3;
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
  if (drawFar) {
    ctx.save();
    ctx.globalAlpha = alpha;
    farFoot = limb2(ctx, hipLX, hipLY, pose.lLU, pose.lLL, U_LEG, L_LEG, IKr.legFar[0], IKr.legFar[1], IKr.legFar[2], farInk, pose.lLift ?? 0, 1.14);
    if (farFoot) bbTouch(farFoot.ex, farFoot.ey, 24);
    const counterSmear = (r.smear ?? 0) * 0.4;
    const farAU = pose.lAU + counterSmear * 8;
    const farAL = pose.lAL - counterSmear * 12;
    const farHand = limb2(ctx, neckX - 10 + Math.sin(shT) * -4, neckY + 13 + Math.sin(shT) * 5 - (pose.shoulderDrop ?? 0) * 0.6, farAU, farAL, U_ARM, L_ARM, IKr.armFar[0], IKr.armFar[1], IKr.armFar[2], farInk, 0, 0.92);
    farHandRef = farHand;
    bbTouch(farHand.ex, farHand.ey, 18);
    handGlyph(
      ctx,
      farHand.ex,
      farHand.ey,
      farAL,
      15,
      HAND_INK_FAR,
      scale,
      pose.lHand,
      grip,
      // FL (audit fix — ONE FINISH): the far hand drew bare while the near
      // hand carried the ink contour — two finishes on one figure, most
      // visible at hero close-ups. U-03: the contour now fires from rig 1.0
      // (the contour width law drops to 1.8px at working rigs so the wrist
      // pocket read cannot return) and the glyph takes the U-03 hand tint.
      scale >= 1
    );
    shoeWedge(farFoot, farInk, pose.lToe ?? 0);
    ctx.restore();
  }
  if (!drawRest) {
    ctx.restore();
    ctx.restore();
    return;
  }
  const nearFoot = limb2(ctx, hipRX, hipRY, pose.rLU, pose.rLL, U_LEG, L_LEG, IKr.legNear[0], IKr.legNear[1], IKr.legNear[2], limbInk, pose.rLift ?? 0, 1.14);
  bbTouch(nearFoot.ex, nearFoot.ey, 24);
  shoeWedge(nearFoot, ink, pose.rToe ?? 0);
  if ((r.legSmear ?? 0) > 0.12) {
    const lsm = clamp01(r.legSmear ?? 0);
    const aU4 = pose.rLU * D2R3;
    const aL4 = pose.rLL * D2R3;
    const fex = hipRX + Math.sin(aU4) * U_LEG + Math.sin(aL4) * L_LEG;
    const fey = hipRY + Math.cos(aU4) * U_LEG + Math.cos(aL4) * L_LEG - (pose.rLift ?? 0);
    const swingAgo = aL4 - 34 * D2R3 * lsm;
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
  {
    const tx0 = 0, ty0 = pelvisY + 4, tx1 = neckX, ty1 = neckY;
    const tdx = tx1 - tx0, tdy = ty1 - ty0;
    const tL = Math.hypot(tdx, tdy) || 1;
    const tnx = -tdy / tL, tny = tdx / tL;
    const chestBreathe = 1 + Math.sin(t / 2400 + seed * 3.1) * 0.04;
    const stoutK = scale < 2 ? 1.1 : 1;
    const wH = (prof ? 24 : worker ? 22 : 21) * stoutK, wW = (prof ? 18 : worker ? 17 : 16.5) * stoutK;
    const wC = (prof ? 34 : worker ? 32 : 33) * chestBreathe, wS = (prof ? 29 : worker ? 27.5 : 29.5) * chestBreathe;
    const rX = (h, w) => tdx * h + tnx * w;
    const rY = (h, w) => ty0 + tdy * h + tny * w;
    const lX = (h, w) => tdx * h - tnx * w;
    const lY = (h, w) => ty0 + tdy * h - tny * w;
    const torsoMass = prof ? "#2E3A54" : worker ? "#8E8266" : OUTFIT.tee;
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
    ctx.strokeStyle = INK_CONTOUR;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    if (prof) {
      const psX = lX(0.58, wW * 0.92), psY = lY(0.58, wW * 0.92);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.moveTo(psX - 6, psY - 2);
      ctx.lineTo(psX + 6, psY - 2);
      ctx.lineTo(psX, psY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    if (!prof && !worker) {
      ctx.fillStyle = OUTFIT.vest;
      ctx.beginPath();
      ctx.moveTo(rX(0.06, wW * 0.94), rY(0.06, wW * 0.94));
      ctx.quadraticCurveTo(rX(0.44, wW * 1), rY(0.44, wW * 1), rX(0.7, wC * 0.92), rY(0.7, wC * 0.92));
      ctx.quadraticCurveTo(rX(0.78, wC * 0.88), rY(0.78, wC * 0.88), rX(0.86, wS * 0.76), rY(0.86, wS * 0.76));
      ctx.lineTo(rX(0.8, wS * 0.28), rY(0.8, wS * 0.28));
      ctx.lineTo(rX(0.55, 1.5), rY(0.55, 1.5));
      ctx.lineTo(lX(0.8, wS * 0.28), lY(0.8, wS * 0.28));
      ctx.lineTo(lX(0.86, wS * 0.76), lY(0.86, wS * 0.76));
      ctx.quadraticCurveTo(lX(0.78, wC * 0.88), lY(0.78, wC * 0.88), lX(0.7, wC * 0.92), lY(0.7, wC * 0.92));
      ctx.quadraticCurveTo(lX(0.52, wW * 1), lY(0.52, wW * 1), lX(0.06, wW * 0.94), lY(0.06, wW * 0.94));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(lX(0.06, wW * 0.94), lY(0.06, wW * 0.94));
      ctx.lineTo(rX(0.06, wW * 0.94), rY(0.06, wW * 0.94));
      ctx.stroke();
      ctx.fillStyle = INK_CONTOUR;
      for (const bh of [0.46, 0.6]) {
        ctx.beginPath();
        ctx.arc(rX(bh, 0) + tdx * 0.02, rY(bh, 0) + tdy * 0.02, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      if (SHOW_FOB && String(r.subjectGroup ?? "").startsWith("te-") && scale >= 1) {
        const chainX0 = lX(0.86, wC * 0.58), chainY0 = lY(0.86, wC * 0.58);
        const watchX = lX(0.99, wC * 0.66), watchY = lY(0.99, wC * 0.66) + 2.5;
        ctx.strokeStyle = rgba(PALETTE.goldDisplay, 0.95);
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(chainX0, chainY0);
        ctx.quadraticCurveTo((chainX0 + watchX) / 2 + 2.4, (chainY0 + watchY) / 2 + 2.8, watchX, watchY - 2.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(watchX, watchY, 3.1, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.goldDisplay;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(watchX, watchY - 3.1);
        ctx.lineTo(watchX + 1.4, watchY - 4.4);
        ctx.stroke();
      }
      if (SHOW_MONOGRAM && scale >= 2.2) {
        const kx = rX(0.74, 0), ky = rY(0.74, 0);
        const u = 4.2;
        ctx.strokeStyle = rgba(OUTFIT.tee, 0.85);
        ctx.lineWidth = 1.7;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(kx, ky - u);
        ctx.lineTo(kx, ky + u);
        ctx.moveTo(kx - u * 0.8, ky - u);
        ctx.lineTo(kx + u * 0.8, ky - u);
        ctx.moveTo(kx - u * 0.95, ky + u);
        ctx.lineTo(kx + u * 0.95, ky + u);
        ctx.stroke();
      }
      ctx.fillStyle = OUTFIT.shirtShade;
      ctx.beginPath();
      ctx.moveTo(rX(0.8, wS * 0.26), rY(0.8, wS * 0.26));
      ctx.lineTo(rX(0.55, 0.5), rY(0.55, 0.5));
      ctx.lineTo(lX(0.8, wS * 0.26), lY(0.8, wS * 0.26));
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = torsoMass;
    ctx.beginPath();
    ctx.arc(rX(0.92, wS * 0.6), rY(0.92, wS * 0.6), wS * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lX(0.92, wS * 0.6), lY(0.92, wS * 0.6), wS * 0.45, 0, Math.PI * 2);
    ctx.fill();
    if (!worker) {
      ctx.fillStyle = OUTFIT.trouser;
      ctx.beginPath();
      ctx.ellipse(tx0 + tdx * 0.04, ty0 + tdy * 0.05, wH * 1.08, wH * 0.74, Math.atan2(tdx, -tdy), 0, Math.PI * 2);
      ctx.fill();
      const trouserLeg = (hipX, hipY, aU, aL, lift2, wRoot, wKnee, wAnkle) => {
        const kX = hipX + Math.sin(aU * D2R3) * U_LEG;
        const kY = hipY + Math.cos(aU * D2R3) * U_LEG - lift2;
        const aX = kX + Math.sin(aL * D2R3) * (L_LEG + 8);
        const aY = kY + Math.cos(aL * D2R3) * (L_LEG + 8);
        const seg = (x0, y0, x1, y1, w0, w1) => {
          const dx = x1 - x0, dy = y1 - y0;
          const L = Math.hypot(dx, dy) || 1;
          const px = -dy / L, py = dx / L;
          ctx.beginPath();
          ctx.moveTo(x0 + px * w0, y0 + py * w0);
          ctx.lineTo(x1 + px * w1, y1 + py * w1);
          ctx.lineTo(x1 - px * w1, y1 - py * w1);
          ctx.lineTo(x0 - px * w0, y0 - py * w0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = rgba(PALETTE.shadow, 0.5);
          ctx.lineWidth = 2;
          ctx.stroke();
        };
        seg(kX, kY, aX, aY, wKnee * 0.9, wAnkle);
        seg(hipX, hipY - lift2 * 0.4, kX, kY, wRoot, wKnee);
        ctx.beginPath();
        ctx.arc(kX, kY, wKnee * 0.98, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.shadow, 0.45);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo((hipX + kX) / 2, (hipY + kY) / 2 - lift2 * 0.4);
        ctx.lineTo((kX + aX) / 2, (kY + aY) / 2);
        ctx.stroke();
      };
      trouserLeg(
        hipRX,
        hipRY,
        pose.rLU,
        pose.rLL,
        pose.rLift ?? 0,
        IKr.legNear[0] * 0.62 + 3,
        IKr.legNear[1] * 0.66 + 3,
        IKr.legNear[2] * 0.74 + 3.5
      );
      trouserLeg(
        hipLX,
        hipLY,
        pose.lLU,
        pose.lLL,
        pose.lLift ?? 0,
        IKr.legFar[0] * 0.62 + 3,
        IKr.legFar[1] * 0.66 + 3,
        IKr.legFar[2] * 0.74 + 3.5
      );
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lX(0.02, wH * 0.94), lY(0.02, wH * 0.94));
      ctx.lineTo(rX(0.02, wH * 0.94), rY(0.02, wH * 0.94));
      ctx.stroke();
    } else {
      ctx.fillStyle = torsoMass;
      ctx.beginPath();
      ctx.ellipse(tx0 + tdx * 0.08, ty0 + tdy * 0.08, wH * 1.1, wH * 0.45, Math.atan2(tdx, -tdy), 0, Math.PI * 2);
      ctx.fill();
    }
    if (true) {
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lX(0.045, wH * 0.86), lY(0.045, wH * 0.86));
      ctx.lineTo(rX(0.045, wH * 0.86), rY(0.045, wH * 0.86));
      ctx.stroke();
    }
    if (SHOW_FOB && !prof && !worker && scale >= 1) {
      const chX0 = lX(0.62, wW * 0.62), chY0 = lY(0.62, wW * 0.62);
      const chX1 = lX(0.16, wW * 0.3), chY1 = lY(0.16, wW * 0.3);
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(chX0, chY0);
      ctx.quadraticCurveTo((chX0 + chX1) / 2 - 3.5, (chY0 + chY1) / 2, chX1, chY1);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.arc(chX1, chY1 + 4.4, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK_CONTOUR;
      ctx.lineWidth = 2.2 / scale;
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
    const swy = Math.sin(t / 760 + seed * 1.3) * 0.14 + (r.walkPhase !== void 0 ? Math.sin(t / 150) * 0.2 : 0);
    const kx = neckX + Math.sin(0.5 + swy * 0.5) * 20;
    const ky = neckY + 22;
    const swyTip = Math.sin(t / 760 + seed * 1.3 - 0.9) * 0.14 + (r.walkPhase !== void 0 ? Math.sin(t / 150 - 1.1) * 0.2 : 0);
    const tx = kx + Math.sin(0.8 + swyTip) * 19;
    const ty = ky + 11;
    const tailSeg = (x0, y0, x1, y1, w0, w1, col) => {
      ctx.strokeStyle = col;
      ctx.lineCap = "round";
      ctx.lineWidth = w0;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      const mx2 = (x0 + x1) / 2 + w0 * 0.2, my2 = (y0 + y1) / 2;
      ctx.quadraticCurveTo(mx2, my2, x1, y1);
      ctx.stroke();
      ctx.lineWidth = w1;
      ctx.beginPath();
      ctx.moveTo(mx2, my2);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };
    const scarfHero = scale >= 2.2 ? 1.25 : 1;
    tailSeg(neckX, neckY + 6, kx, ky, 9 * scarfHero, 6 * scarfHero, rgba(r.scarfDeep ?? SCARF_DEEP, 0.95));
    tailSeg(kx, ky, tx, ty, 6 * scarfHero, 3.4 * scarfHero, rgba(r.scarfDeep ?? SCARF_DEEP, 0.95));
    tailSeg(neckX, neckY + 4, kx, ky - 1.5, 9.5 * scarfHero, 6 * scarfHero, r.scarfMain ?? SCARF_MAIN);
    tailSeg(kx, ky - 1.5, tx, ty - 1.5, 6 * scarfHero, 3 * scarfHero, r.scarfMain ?? SCARF_MAIN);
    ctx.strokeStyle = rgba(r.scarfDeep ?? SCARF_DEEP, 0.85);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(kx - 3, ky - 2);
    ctx.lineTo(kx + 3, ky + 1);
    ctx.stroke();
    ctx.fillStyle = r.scarfMain ?? SCARF_MAIN;
    roundRect(ctx, neckX - 13, neckY + 1, 26, 12, 6);
    ctx.fill();
    ctx.strokeStyle = r.scarfDeep ?? SCARF_DEEP;
    ctx.lineWidth = 2.2;
    roundRect(ctx, neckX - 13, neckY + 1, 26, 12, 6);
    ctx.stroke();
    ctx.fillStyle = r.scarfMain ?? SCARF_MAIN;
    ctx.beginPath();
    ctx.ellipse(neckX, neckY + 12, 15, 9.5, leanR * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = r.scarfDeep ?? SCARF_DEEP;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(neckX, neckY + 12, 15, 9.5, leanR * 0.6, 0, Math.PI * 2);
    ctx.stroke();
  }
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
    const ik2 = armIk(shX2, shY2, tLx2, tLy2, U_ARM, L_ARM, r.contact.bend ?? 1);
    if (r.contact.easeAt !== void 0) {
      const ep = clamp01((t - r.contact.easeAt) / 480);
      if (ep < 1) {
        const eb = easeOutCubic(ep);
        pose.rAU = lerp2(pose.rAU, ik2.aU, eb);
        pose.rAL = lerp2(pose.rAL, ik2.aL, eb);
        if (r.contact.hand) pose.rHand = r.contact.hand;
      } else {
        pose.rAU = ik2.aU;
        pose.rAL = ik2.aL;
        if (r.contact.hand) pose.rHand = r.contact.hand;
      }
    } else {
      pose.rAU = ik2.aU;
      pose.rAL = ik2.aL;
      if (r.contact.hand) pose.rHand = r.contact.hand;
    }
    const hLx = shX2 + Math.sin(pose.rAU * D2R3) * U_ARM + Math.sin(pose.rAL * D2R3) * L_ARM;
    const hLy = shY2 + Math.cos(pose.rAU * D2R3) * U_ARM + Math.cos(pose.rAL * D2R3) * L_ARM;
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
    headGuard();
    ;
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
  const nearArmCol = limbInk;
  const walkArm = r.walkPhase !== void 0;
  const rAUd = walkArm ? Math.min(pose.rAU, 96) : Math.min(pose.rAU, 74);
  const rALd = walkArm ? Math.min(pose.rAL, 112) : Math.max(-64, Math.min(pose.rAL, 112));
  if ((r.armSmear ?? 0) > 0.12) {
    const asm = clamp01(r.armSmear ?? 0);
    const aU5 = (pose.rAU - 24 * asm) * D2R3;
    const aL5 = (pose.rAL - 26 * asm) * D2R3;
    const shX3 = neckX + 4 + Math.sin(shT) * 4;
    const shY3 = neckY + 3 - Math.sin(shT) * 9 + shDrop;
    const hex = shX3 + Math.sin(pose.rAU * D2R3) * U_ARM + Math.sin((pose.rAU + pose.rAL) * D2R3) * L_ARM;
    const hey = shY3 + Math.cos(pose.rAU * D2R3) * U_ARM + Math.cos((pose.rAU + pose.rAL) * D2R3) * L_ARM;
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
  const fsE = r.faceScale ?? 1.1;
  const HEAD_SHRINK_E = scale < 2 ? 0.8 : 0.88;
  const armGeom = {
    headCx: neckX + Math.sin((pose.lean + pose.headTilt) * D2R3) * 34,
    headCy: neckY - Math.cos((pose.lean + pose.headTilt) * D2R3) * 34,
    headRx: 35 * fsE * HEAD_SHRINK_E,
    headRy: 42 * fsE * HEAD_SHRINK_E,
    shX: neckX + 4 + Math.sin(shT) * 4,
    shY: neckY + 3 - Math.sin(shT) * 9 + shDrop,
    uArm: U_ARM,
    lArm: L_ARM,
    preserveTarget: r.contact !== void 0 || r.prop !== void 0
  };
  const clearedPose = applyArmClarity(pose, armGeom);
  pose.rAU = clearedPose.rAU;
  pose.rAL = clearedPose.rAL;
  const zArmFront = nearArmInFrontOfHead(pose, armGeom);
  const hand = limb2(ctx, neckX + 10 + Math.sin(shT) * 4, neckY + 13 - Math.sin(shT) * 5 + shDrop, rAUd, rALd, U_ARM, L_ARM, IKr.armNear[0], IKr.armNear[1], IKr.armNear[2], nearArmCol, 0, 0.92, INK_RIM.rim, INK_RIM.near);
  bbTouch(hand.ex, hand.ey, 18);
  if (r.kContact || r.contact) {
    if (scale >= 1.2) {
      ctx.fillStyle = rgba(PALETTE.shadow, 0.2);
      ctx.beginPath();
      ctx.ellipse(hand.ex, hand.ey, 22, 9, Math.PI / 2 - pose.rAL * D2R3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  handGlyph(ctx, hand.ex, hand.ey, pose.rAL, r.contact ? 19 : 16, HAND_INK, r.rigBase ?? scale, pose.rHand, grip);
  if (pose.rHand && pose.rHand.startsWith("count") && !prof) {
    const aL = pose.rAL * D2R3;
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
    const cardW = 64;
    ctx.save();
    ctx.translate(hand.ex - cardW + 18, hand.ey - 76);
    ctx.rotate(-0.14 + Math.sin(t / 900 + seed) * 0.06);
    ctx.fillStyle = PALETTE.card;
    roundRect(ctx, -4, -34, 64, 82, 8);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    roundRect(ctx, -4, -34, 64, 82, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, 4, -24, 46, 16, 4);
    ctx.fill();
    if (r.holdCardData) {
      ctx.font = "800 20px Inter, sans-serif";
      ctx.fillStyle = rgba(PALETTE.gold, 0.9);
      ctx.textAlign = "left";
      ctx.fillText("NEXT", 6, 42);
      ctx.font = "800 24px Inter, sans-serif";
      let vSize = 24;
      while (vSize > 14 && ctx.measureText(r.holdCardData.value).width > 52) {
        vSize -= 1;
        ctx.font = `800 ${vSize}px Inter, sans-serif`;
      }
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.fillText(r.holdCardData.value, 6, 20);
    }
    ctx.restore();
    ctx.fillStyle = ink;
    roundRect(ctx, hand.ex + 2, hand.ey - 88, 12, 34, 5);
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
  const tiltR = (pose.lean + pose.headTilt) * D2R3;
  const yawR = (pose.headYaw ?? 0) * D2R3;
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
  const verbOwns = !!(r.pointAt || r.contact);
  const neckBreak = Math.min(1, Math.abs(pose.headYaw ?? 0) / AMP.headYawDeg) * (verbOwns ? 1.6 : 5) * Math.sign((pose.headYaw ?? 0) || 1);
  if (verbOwns && Math.abs(neckBreak) >= 2) {
    qcPoseViolation("neck-break-under-verb", `break ${neckBreak.toFixed(2)} head-units with a verb active`);
  }
  ctx.translate(headCX + neckBreak, headCY + nod);
  const yawMag = Math.abs((pose.headYaw ?? 0) / AMP.headYawDeg);
  let jawOpen = 0;
  let browPump = 0;
  {
    const wt = r.wordTimes ?? [];
    const wtx = r.wordTexts ?? [];
    const bT = r.beatT ?? 0;
    let wi = -1;
    for (let i = 0; i < wt.length; i++) {
      const w = wt[i];
      if (bT >= (w.t ?? 0) && bT <= (w.t ?? 0) + (w.d ?? 400)) wi = i;
    }
    if (wi >= 0 && wi < wtx.length) {
      const word = String(wtx[wi] || "").replace(/[^a-zA-Z]/g, "");
      const stressed = word.length >= 5 && (word.length * 31 + word.charCodeAt(0) * 7) % 4 === 0;
      if (stressed) {
        const dtw = bT - (wt[wi].t ?? 0);
        browPump = 0.9 * Math.exp(-dtw / 180);
      }
    }
  }
  {
    let vmPre = "X";
    if (r.talk && r.talk > 0.15 && r.wordTexts && r.wordTimes) {
      vmPre = visemeAt(r.beatT ?? 0, r.wordTimes ?? [], r.wordTexts ?? []);
    }
    const openShape = vmPre === "C" || vmPre === "E" || vmPre === "F" || vmPre === "H";
    jawOpen = openShape ? clamp01(r.talk ?? 0) : (r.talk ?? 0) > 0.55 ? ((r.talk ?? 0) - 0.55) / 0.45 : 0;
  }
  const HEAD_SHRINK = scale < 2 ? 0.73 : 0.83;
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
    ctx.ellipse(hb.dx, 37, 10.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9 + hb.dx, 34 + hb.dy);
    ctx.quadraticCurveTo(hb.dx, 45 + hb.dy, 9 + hb.dx, 34 + hb.dy);
    ctx.fill();
  }
  if (headStroke > 0) {
    ctx.lineWidth = 4.5 / (scale * faceS * HEAD_SHRINK) * headTex;
    ctx.beginPath();
    ctx.ellipse(hb.dx, -1 + hb.dy, 35, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!worker) {
    const cr = scale < 1.5 ? 1.32 : 1;
    ctx.strokeStyle = inkDark;
    ctx.lineWidth = 3.4 * cr;
    ctx.lineCap = "round";
    const hx = hb.dx, hy = hb.dy;
    if (scale >= 2) {
      ctx.beginPath();
      ctx.moveTo(-8 * cr + hx, -27 * cr + hy);
      ctx.quadraticCurveTo(0 * cr + hx, -40 * cr + hy, 10 * cr + hx, -34 * cr + hy);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-10 * cr + hx, -27 * cr + hy);
      ctx.quadraticCurveTo(-2 * cr + hx, -42 * cr + hy, 9 * cr + hx, -36 * cr + hy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9 * cr + hx, -36 * cr + hy);
      ctx.quadraticCurveTo(12 * cr + hx, -30 * cr + hy, 7 * cr + hx, -27.5 * cr + hy);
      ctx.stroke();
    }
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
    ctx.strokeStyle = rgba(inkDark, 0.55);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(4.5, -2);
    ctx.quadraticCurveTo(7.5, 3.5, 6.5, 7.5);
    ctx.quadraticCurveTo(6, 9, 4.5, 9);
    ctx.stroke();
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
  const rawEyeL = pose.eyeL ?? 1;
  const rawEyeR = pose.eyeR ?? 1;
  const wryEyes = rawEyeL < 0.85 && rawEyeR > 1.05 || rawEyeR < 0.85 && rawEyeL > 1.05;
  const damp = (v) => wryEyes ? v : clamp(1 - Math.max(0, 1 - v) * 0.32, 0.9, 1.1);
  const eyeSL = damp(rawEyeL);
  const eyeSR = damp(rawEyeR);
  const headXform = scale * faceS * HEAD_SHRINK;
  const featureFloor = (screenPx) => screenPx / headXform;
  const eyeR = Math.max(5.2, featureFloor(9.1), scale >= 0.9 ? 8.4 : 0);
  const smallHead = scale < 1;
  const faceInk = smallHead ? "#39445A" : "#FFFFFF";
  const beckerEyeR = Math.max(smallHead ? 7.5 : 8.5, featureFloor(11.5));
  const scleraR = Math.max(5.5, featureFloor(6.2), scale >= 0.9 ? 7.4 : 0);
  const lensR = Math.max(9, featureFloor(6.5), Math.min(scleraR * 1.3, scleraR + 3.2));
  const ivoryPupR = Math.max(3.9, featureFloor(4.9), scleraR * 0.64);
  if (becker) {
    ctx.fillStyle = faceInk;
    ctx.beginPath();
    ctx.ellipse(-12 + eyeDX, -6, beckerEyeR * eyeSL, beckerEyeR * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(12 + eyeDX, -6, beckerEyeR * eyeSR, beckerEyeR * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = inkDark;
    const pupR = Math.max(3.8 * (1 + surprise * 0.28), featureFloor(5));
    ctx.beginPath();
    ctx.ellipse(-12 + eyeDX, -6, pupR * eyeSL, pupR * eyeOpen * eyeSL, 0, 0, Math.PI * 2);
    ctx.ellipse(12 + eyeDX, -6, pupR * eyeSR, pupR * eyeOpen * eyeSR, 0, 0, Math.PI * 2);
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
  const browEmo = surprise - concerned;
  const drawBrow = (dir) => {
    const bRaise = pose.browRaise * AMP.browTravelPx + browPump * 1;
    const bAng = pose.browAngle * D2R3;
    const x0 = dir * (8 + eyeDX), x1 = dir * (24 + eyeDX);
    const lift2 = (ivory ? 3.2 : 0) - 0.6;
    const y0 = -15.5 - lift2 - bRaise - dir * Math.tan(bAng) * 4.5;
    const y1 = -13.5 - lift2 - bRaise + dir * Math.tan(bAng) * 4.5;
    ctx.strokeStyle = becker ? faceInk : inkDark;
    ctx.lineWidth = Math.max(smallHead ? 4.2 : 4.6, featureFloor(4.6), scale >= 1.5 ? 5 : 0) * (prof ? 1.45 : 1);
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
    ctx.lineWidth = Math.max(1, featureFloor(5.4));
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
    ctx.fillStyle = "rgba(255,255,255,0.18)";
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
    drawMouthV2(ctx, eyeDX, pose.smile, mouthTalk, jaw2x, becker ? faceInk : inkDark, scale > 1, vm);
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
  if (zArmFront) {
    limb2(
      ctx,
      neckX + 4 + Math.sin(shT) * 4,
      neckY + 3 - Math.sin(shT) * 9 + shDrop,
      rAUd,
      rALd,
      U_ARM,
      L_ARM,
      IKr.armNear[0],
      IKr.armNear[1],
      IKr.armNear[2],
      nearArmCol,
      0,
      0.92,
      INK_RIM.rim,
      INK_RIM.near
    );
    handGlyph(ctx, hand.ex, hand.ey, pose.rAL, r.contact ? 19 : 16, HAND_INK, r.rigBase ?? scale, pose.rHand, grip);
  }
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

// src/lib/engine/upgrades.ts
var D2R4 = Math.PI / 180;
function semanticTone(tone) {
  switch (tone) {
    case "gold":
      return { main: PALETTE.gold, vivid: PALETTE.goldDisplay, soft: PALETTE.goldWash };
    case "down":
      return { main: PALETTE.down, vivid: PALETTE.downVivid, soft: PALETTE.downSoft };
    case "up":
      return { main: PALETTE.up, vivid: PALETTE.upVivid, soft: PALETTE.upSoft };
    case "muted":
    case "neutral":
    default:
      return { main: "#55627B", vivid: "#8B95A8", soft: "#2A3549" };
  }
}
function aimAt(pose, shoulderScene, target, flip = false) {
  const dx = (target.x - shoulderScene.x) * (flip ? -1 : 1);
  const dy = target.y - shoulderScene.y;
  const bearing = Math.atan2(dx, Math.max(40, Math.abs(dy) + 120)) / D2R4;
  const yaw = Math.max(-14, Math.min(14, bearing * 0.5));
  return {
    ...pose,
    headYaw: (pose.headYaw ?? 0) + yaw,
    lean: (pose.lean ?? 0) + yaw * 0.35
  };
}
function noveltyBeats(groupDur, seed) {
  const h = hashStr(seed);
  const out = [];
  if (groupDur < 4200) return out;
  if (groupDur >= 4200) out.push({ at: groupDur * 0.3, kind: "verb-swap" });
  if (groupDur >= 7e3) out.push({ at: groupDur * 0.52, kind: h < 0.5 ? "prop" : "accent-swap" });
  if (groupDur >= 10500) out.push({ at: groupDur * 0.66, kind: "take" });
  if (groupDur >= 12e3) out.push({ at: groupDur * 0.82, kind: "reframe" });
  return out;
}
function retentionEvents(groupDur, sceneKey) {
  const out = [];
  if (groupDur < 4200) return out;
  const kinds = groupDur >= 12e3 ? ["verb-swap", "accent-swap", "take", "accent-swap", "reframe"] : groupDur >= 8e3 ? ["verb-swap", "accent-swap", "take"] : ["verb-swap", "accent-swap"];
  kinds.forEach((kind, i) => {
    const base2 = (i + 1) / (kinds.length + 1) * groupDur;
    const jitter = (hashStr(sceneKey + ":" + kind) - 0.5) * 600;
    out.push({ at: Math.max(1200, Math.min(groupDur - 800, base2 + jitter)), kind });
  });
  return out;
}
function consumeRetentionEvents(g, handlers) {
  const evs = retentionEvents(g.d, String(g.beat.scene.sceneKey));
  for (const ev of evs) {
    const dt = g.t - ev.at;
    if (dt > 0 && dt < 420) handlers[ev.kind]?.();
  }
}
function pacingGateLog(groupDur, sceneKey, fired) {
  const need = Math.max(1, Math.floor(groupDur / 3500));
  return fired >= need ? [] : [`PACING: ${sceneKey} fired ${fired}/${need} events in ${(groupDur / 1e3).toFixed(1)}s hold`];
}

// src/lib/engine/pivots.ts
function estSentenceMs(text) {
  const words = text.split(/\s+/).filter(Boolean);
  let t = 0;
  for (const w of words) t += Math.min(650, 180 + w.length * 38) + 45;
  return Math.max(900, Math.round(t));
}
var SENT_GAP_MS = 340;
var STATIC_BUDGET_MS = 8200;
var STAY_TRIGGER_MS = 6500;
var MIN_SEG_MS = 2600;
var BLOCK_COUNT = 3;
var plan = /* @__PURE__ */ new Map();
var SENTENCES = [];
SCRIPT.forEach((chapter, ci) => {
  chapter.beats.forEach((beat, bi) => {
    splitSentences(beat.vo).map((s) => s.trim()).filter(Boolean).forEach((text, si) => {
      SENTENCES.push({ id: `${ci}-${bi}-${si}`, text });
    });
  });
});
(function buildPlan() {
  const hashBlock = (id) => Math.floor(hashStr(id) * BLOCK_COUNT) % BLOCK_COUNT;
  const pickAlt = (salt, from) => {
    const p = (from + 1 + Math.floor(hashStr(salt) * 2) % 2) % BLOCK_COUNT;
    return p === from ? (from + 1) % BLOCK_COUNT : p;
  };
  const scheduleMoves = (id, est, beforeMs, fromIdx) => {
    const avail1 = Math.max(MIN_SEG_MS, STATIC_BUDGET_MS - beforeMs - SENT_GAP_MS);
    let K = 0;
    while (K < 3 && est / (K + 1) > Math.min(avail1, STATIC_BUDGET_MS)) K++;
    if (K === 0) return [];
    const segs = K + 1;
    const weights = [];
    let wSum = 0;
    for (let i = 0; i < segs; i++) {
      const w = 0.75 + hashStr(id + ":seg" + i) * 0.5;
      weights.push(w);
      wSum += w;
    }
    const ats = [];
    let acc = 0;
    for (let i = 0; i < K; i++) {
      acc += est * weights[i] / wSum;
      ats.push(acc);
    }
    if (ats.length) {
      ats[0] = Math.min(ats[0], avail1 - 200);
      for (let i = 1; i < ats.length; i++) {
        ats[i] = Math.min(Math.max(ats[i], ats[i - 1] + MIN_SEG_MS), est - MIN_SEG_MS * (ats.length - i));
      }
      for (let i = 0; i < ats.length; i++) {
        ats[i] = Math.round(Math.max(MIN_SEG_MS, Math.min(est - MIN_SEG_MS, ats[i])));
      }
      ats.sort((a, b) => a - b);
    }
    const moves = [];
    let from = fromIdx;
    ats.forEach((at, i) => {
      const idx = pickAlt(id + ":mv" + i, from);
      moves.push({ at, from, idx });
      from = idx;
    });
    return moves;
  };
  let cur = 0;
  let staticMs = 0;
  SENTENCES.forEach(({ id, text }, i) => {
    const est = estSentenceMs(text);
    const gate = hashStr(id + ":blk") < 0.65;
    const target = hashBlock(id);
    let startIdx;
    let beforeMs;
    let moves = [];
    if (i === 0) {
      startIdx = target;
      beforeMs = 0;
      staticMs = est;
    } else if (target !== cur && gate) {
      startIdx = target;
      beforeMs = 0;
      cur = startIdx;
      staticMs = est;
    } else {
      startIdx = cur;
      beforeMs = staticMs;
      const projected = staticMs + SENT_GAP_MS + est;
      const canSplit = beforeMs + SENT_GAP_MS + MIN_SEG_MS <= STATIC_BUDGET_MS;
      if (projected > STAY_TRIGGER_MS && canSplit) {
        moves = scheduleMoves(id, est, beforeMs, startIdx);
        cur = moves.length ? moves[moves.length - 1].idx : startIdx;
        staticMs = moves.length ? est - moves[moves.length - 1].at : est;
      } else if (projected > STATIC_BUDGET_MS) {
        startIdx = pickAlt(id + ":force", cur);
        beforeMs = 0;
        cur = startIdx;
        staticMs = est;
      } else {
        staticMs = projected;
      }
    }
    if (!moves.length && est > STATIC_BUDGET_MS) {
      moves = scheduleMoves(id, est, beforeMs, startIdx);
      cur = moves.length ? moves[moves.length - 1].idx : startIdx;
      staticMs = moves.length ? est - moves[moves.length - 1].at : est;
    }
    const restIdx = moves.length ? moves[moves.length - 1].idx : startIdx;
    plan.set(id, { startIdx, restIdx, moves });
  });
})();
function stageStartIdx(id) {
  if (!id) return -1;
  const e = plan.get(id);
  return e ? e.startIdx : -1;
}
function stageMoves(id) {
  if (!id) return [];
  const e = plan.get(id);
  return e ? e.moves : [];
}
var CHAPTER_OPENER_SCENES = new Set(
  SCRIPT.slice(1).map((ch) => ch.beats[0].scene.sceneKey)
);
var PIVOT_LINES = new Set(
  SENTENCES.filter(({ text }) => /\bparadox/i.test(text) || /^(but\b|and yet\b|except\b|wait\b|here's\b|here is\b)/i.test(text)).map(
    ({ id }) => id
  )
);

// src/lib/engine/scenes-text.ts
function stewardText(g, x, opts = {}) {
  const { ctx, H, t, beatT, speaking, wordTimes, wordTexts } = g;
  const scale = opts.scale ?? 1.4;
  const groundY = opts.groundY ?? H * 0.72;
  const look = opts.look ?? 0.72;
  const pose = Stickman.poseAt(beatT, {
    gesture: opts.gesture ?? "present",
    speaking,
    seed: 5,
    rigScale: opts.scale ?? 1.4,
    // U5: screen-constant accent travel at this rig
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts,
    pointBias: look >= 0 ? "right" : "left"
  });
  let holdPose = pose;
  if (!opts.gesture) {
    const HOLD = 4400;
    const slot = Math.floor(g.t / HOLD);
    const alt = Stickman.poseAt(beatT, {
      gesture: slot % 2 === 1 ? "think" : "present",
      speaking,
      seed: 5,
      rigScale: opts.scale ?? 1.4,
      sentenceId: g.sentenceId,
      prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT,
      wordTimes,
      words: wordTexts,
      pointBias: look >= 0 ? "right" : "left"
    });
    const ph = g.t % HOLD / HOLD;
    const blend = ph < 600 / HOLD ? easeInOutSine(ph * HOLD / 600) : 1;
    holdPose = blendPose(pose, alt, blend);
  }
  const arrived = opts.seat ? blendPose(POSES.sitBack, holdPose, 0.45) : holdPose;
  const effWalkFrom = opts.walkFrom ?? (opts.entrance === "hurry" ? x - 320 : void 0);
  const effWalkMs = opts.walkMs ?? (opts.entrance === "hurry" ? 700 : void 0);
  let ex = x;
  let walkPhase;
  let p2 = arrived;
  let settleSquash2 = 0;
  if (effWalkFrom !== void 0 && effWalkFrom !== x) {
    const walkMs = effWalkMs ?? 900;
    const walkT = clamp01(beatT / walkMs);
    const e = easeOutCubic(walkT);
    ex = effWalkFrom + (x - effWalkFrom) * e;
    walkPhase = e * 1.7;
    if (beatT < walkMs) {
      p2 = Stickman.walkPose(walkPhase % 1, 1);
    } else {
      const sp = clamp01((beatT - walkMs) / 700);
      p2 = blendPose(Stickman.walkPose(walkPhase % 1, 1), arrived, easeInOutSine(sp));
      p2 = { ...p2, rootY: (p2.rootY ?? 0) - Math.sin(sp * Math.PI) * 5 };
      settleSquash2 = Math.sin(sp * Math.PI);
    }
  }
  const tgtT = opts.pointAt ?? opts.contact;
  if (tgtT && walkPhase === void 0) {
    p2 = aimAt(p2, { x: ex + 4 * scale, y: groundY - 180 * scale }, {
      x: tgtT.x + (tgtT.w ?? 160) / 2,
      y: tgtT.y + (tgtT.h ?? 90) / 2
    }, false);
  }
  logEvent(g.t - 20, g.t + 1350, speaking ? "steward-talk" : "steward-hold");
  if (opts.seat) {
    const perchY = groundY - 58 * scale;
    ctx.save();
    ctx.fillStyle = "rgba(26,35,52,0.9)";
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
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }
  subjectHalo(ctx, ex, groundY - 130 * scale * 0.6, 300 * scale * 0.62, 0.38);
  ctx.save();
  if (settleSquash2 > 0) {
    ctx.translate(ex, groundY);
    ctx.scale(1 + 0.045 * settleSquash2, 1 - 0.055 * settleSquash2);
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
    figureTag: "steward-statement",
    subjectGroup: g.beat.scene.sceneKey,
    pointAt: opts.pointAt,
    contact: opts.contact
  }, 5);
  ctx.restore();
}
function fitTitleBlock(ctx, text, maxW, maxH, size, weight, family, floor = 34) {
  let s = size;
  for (; ; ) {
    setFont(ctx, s, weight, family);
    const ls = wrapText(ctx, text, maxW, s, weight);
    const lh = s * 1.18;
    if (ls.length * lh <= maxH || s <= floor) {
      return { lines: ls, size: s, lh };
    }
    s -= 2;
  }
}
function bg(g) {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? "neutral";
  const noBeam = String(g.beat.scene.type ?? "") === "quoteCard";
  paintBg(ctx, W, H, t, tone, { keyBeam: !noBeam });
  scenePlate(ctx, W, H, tone, 0.88, null, { furniture: false, keyBeam: !noBeam });
}
function bigTextCentered(sceneKey) {
  return hashStr(String(sceneKey ?? "")) < 0.34;
}
function bigTextScene(g) {
  const { ctx, W, H, t, s } = g;
  bg(g);
  {
    const shaftA = 0.1 * clamp01(t / 600);
    ctx.save();
    ctx.globalAlpha = shaftA;
    const shaft = ctx.createLinearGradient(W * 0.3, 0, W * 0.78, H);
    shaft.addColorStop(0, rgba(PALETTE.goldDisplay, 0));
    shaft.addColorStop(0.5, rgba(PALETTE.goldDisplay, 0.55));
    shaft.addColorStop(1, rgba(PALETTE.goldDisplay, 0));
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(W * 0.4, 0);
    ctx.lineTo(W * 0.62, 0);
    ctx.lineTo(W * 0.86, H);
    ctx.lineTo(W * 0.52, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawEmblem3D(ctx, W * 0.845, H * 0.44, 205, 0.3 * clamp01(t / 700), t, false);
  }
  const lines = s.lines ?? [];
  const n = lines.length;
  const size = n >= 3 ? 84 : n === 2 ? 92 : 100;
  const lh = size * 1.24;
  const centered = bigTextCentered(String(g.beat.scene.sceneKey ?? "")) && n <= 2;
  const centerX = centered ? W * 0.5 : W * 0.6;
  const fitSize = (ln, base2) => {
    let fs = base2;
    setFont(ctx, fs, 800, FONT_DISPLAY);
    const maxW = centered ? W * 0.62 - 120 : W * 0.46 - 120;
    while (ctx.measureText(ln).width > maxW && fs > 52) {
      fs -= 2;
      setFont(ctx, fs, 800, FONT_DISPLAY);
    }
    return fs;
  };
  const lineSizes = lines.map((ln) => fitSize(ln, size));
  const lineHeights = lineSizes.map((fs) => fs * 1.24);
  const totalH = lineHeights.reduce((a, b) => a + b, 0);
  const startY = (centered ? H * 0.28 : H / 2) - totalH / 2 + lineHeights[0] * 0.5 + 10;
  const yOf = (i) => startY + lineHeights.slice(0, i).reduce((a, b) => a + b, 0);
  const landT = (n - 1) * 240 + 160;
  const slamShake = heroImpact(ctx, centerX, yOf(n - 1), t, landT, { r: 340, debris: 10, ring: n <= 2 });
  lines.forEach((ln, i) => {
    const la = clamp01((t - i * 170) / 200);
    if (la <= 0) return;
    const sizeI = lineSizes[i];
    const sc = 1 + (1 - easeOutBack(clamp01((t - i * 240) / 520))) * 0.09;
    const drop = (1 - easeOutCubic(clamp01((t - i * 240) / 300))) * -22;
    ctx.save();
    ctx.globalAlpha = la;
    ctx.translate(centerX + slamShake.dx, yOf(i) + drop + slamShake.dy);
    ctx.scale(sc, sc);
    ctx.textAlign = "center";
    setFont(ctx, sizeI, 800, FONT_DISPLAY);
    ctx.fillStyle = i === n - 1 && n > 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.fillText(ln, 0, 0);
    {
      const lw = ctx.measureText(ln).width;
      registerText(`bigText:${i}`, centerX - lw / 2, yOf(i) - sizeI, lw, sizeI * 1.3);
    }
    ctx.restore();
  });
  declareOnScreenHeadline(lines.join(" "));
  const ua = clamp01((t - landT - 120) / 500);
  if (ua > 0 && !centered) {
    const uw = Math.min(560, W * 0.36) * easeOutCubic(ua);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(centerX - uw / 2, yOf(n - 1) + 52);
    ctx.lineTo(centerX + uw / 2, yOf(n - 1) + 52);
    ctx.stroke();
  }
  const stampText = String(s.stamp ?? "");
  if (stampText) {
    const sa = popIn(t - 240, 520);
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
      ctx.textAlign = "center";
      ctx.fillText(stampText.toUpperCase(), 0, 14);
      ctx.restore();
    }
  }
  stewardText(g, centered ? W * 0.36 : W * 0.152, {
    // F-07 (VFX review): the centered figure rises 1.12 -> 1.5 and anchors
    // in the lower third at 0.36W — a presenter beside the statement, not a
    // stamp under it. Head top clears the text band by ~20px; feet clear the
    // 1-row caption pill (864) with the ground at 0.745H. Benchmark: the
    // report's bigText flaw — premium statements humanize, not decorate.
    scale: centered ? 1.5 : 1.7,
    groundY: centered ? H * 0.745 : H * 0.72,
    look: centered ? 0.5 : 0.72,
    gesture: s.gesture ?? void 0,
    entrance: s.entrance ?? void 0,
    pointAt: centered ? {
      x: centerX - Math.min(560, W * 0.3),
      y: yOf(n - 1) - size * 0.9,
      w: Math.min(1120, W * 0.6),
      h: size * 1.3,
      hand: "point"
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
      hand: "point"
    }
  });
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== "accent-swap" && nb.kind !== "take" && nb.kind !== "prop") continue;
    const dt = g.t - nb.at;
    if (dt <= 0 || dt >= 460) continue;
    const pr = clamp01(dt / 440);
    const lw = ctx.measureText(lines[n - 1]).width;
    ctx.save();
    ctx.globalAlpha = (1 - pr * 0.55) * 0.9;
    ctx.strokeStyle = PALETTE.goldDisplay;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(centerX - lw / 2, yOf(n - 1) + size * 0.62);
    ctx.lineTo(centerX - lw / 2 + lw * pr, yOf(n - 1) + size * 0.62);
    ctx.stroke();
    ctx.restore();
  }
}
function stampCardScene(g) {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const stamp = String(s.stamp ?? "STAMPED");
  const sub = String(s.sub ?? "");
  const dataChip = s.dataChip;
  const tone = s.tone ?? "gold";
  const p = clamp01(t / 560);
  const sc = 1.5 - 0.5 * easeOutBack(p);
  const rot = -0.1 + hash01(3) * 0.05;
  const main = tone === "down" ? PALETTE.down : PALETTE.gold;
  const cx = W * 0.58, cy = H * 0.4;
  const slamShake = heroImpact(ctx, cx, cy, t, 340, { r: 320, debris: 9, col: main });
  const bounce = t > 560 && t < 860 ? Math.sin((t - 560) / 300 * Math.PI) * 0.015 : 0;
  ctx.save();
  ctx.translate(slamShake.dx, slamShake.dy);
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(sc * (1 + bounce), sc * (1 + bounce * 0.6));
  ctx.globalAlpha = clamp01(t / 240);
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
  ctx.fillStyle = main;
  ctx.textAlign = "center";
  ctx.fillText(stamp, 0, 38);
  registerText("stamp", cx - pw / 2, cy - ph / 2, pw, ph);
  ctx.restore();
  if (sub) {
    const sa = clamp01((t - 620) / 450);
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha = sa;
      setFont(ctx, 44, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = "center";
      ctx.fillText(sub, W * 0.58, H * 0.585);
      ctx.restore();
    }
  }
  if (dataChip) {
    const a = clamp01((t - 900) / 420);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const label = `${dataChip.big} \u2014 ${dataChip.label}`;
      const cw2 = chipWidth(ctx, label, { size: 32, padX: 22 });
      chip(ctx, label, W * 0.58 - cw2 / 2, H * 0.66, { size: 32, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.5) });
      ctx.restore();
    }
  }
  declareOnScreenHeadline(stamp);
  const SUB_LEFT = W * 0.58 - (sub ? (() => {
    setFont(ctx, 44, 500, FONT_UI);
    return ctx.measureText(String(sub)).width / 2;
  })() : 0);
  const stewardMark = Math.min(cx - pw / 2 - 130, SUB_LEFT - 190);
  stewardText(g, stewardMark, {
    scale: 1.7,
    // A10: the working register (was 1.45)
    groundY: H * 0.72,
    look: 0.72,
    // U3: the beat's gesture rides through (pe-myth2 = facepalm — the
    // dismay body, not a presenting smile, on the myth-debunk beat).
    gesture: s.gesture ?? void 0,
    walkFrom: g.sceneT < 1400 ? Math.max(W * 0.06, stewardMark - W * 0.16) : void 0,
    // F-S5: one walk per RUN
    walkMs: 950,
    pointAt: { x: Math.min(cx - pw / 2 - 74, stewardMark + 320), y: cy + ph / 2 - 40, w: pw - 12, h: ph * 0.6, touch: true, hand: "point" }
    // U-01: fingertip beside the stamp text (28px graze at +6)
  });
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== "accent-swap" && nb.kind !== "take" && nb.kind !== "prop") continue;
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
function quoteCardScene(g) {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const lines = s.lines ?? [];
  const kicker2 = String(s.kicker ?? "");
  const icon = String(s.icon ?? "quote");
  const by = H * 0.235, bh = H * 0.46;
  const sup = slideUp(t - 40, 220, 30);
  ctx.save();
  ctx.globalAlpha = sup.a;
  ctx.translate(0, sup.dy);
  ctx.fillStyle = "rgba(26,35,52,0.92)";
  roundRect(ctx, W * 0.275, by, W * 0.645, bh, 24);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
  ctx.lineWidth = 2;
  roundRect(ctx, W * 0.275, by, W * 0.645, bh, 24);
  ctx.stroke();
  const lit = ctx.createLinearGradient(0, by, 0, by + 70);
  lit.addColorStop(0, rgba("#FFFFFF", 0.06));
  lit.addColorStop(1, rgba("#FFFFFF", 0));
  ctx.fillStyle = lit;
  roundRect(ctx, W * 0.275, by, W * 0.645, 70, 24);
  ctx.fill();
  ctx.restore();
  const qa = clamp01(t / 700) * 0.16;
  ctx.save();
  ctx.globalAlpha = qa * (0.9 + Math.sin(t / 3400) * 0.1);
  setFont(ctx, 340, 900, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDisplay;
  ctx.fillText("\u201C", W * 0.295, by + 300);
  ctx.restore();
  {
    const beatDur = g.beatDurMs;
    const arrivalAt = seamArrival(String(g.beat.scene.sceneKey), beatDur, Number.POSITIVE_INFINITY);
    const dt = g.beatT - arrivalAt;
    if (dt > 0 && dt < 460) {
      const pr = clamp01(dt / 440);
      ctx.save();
      ctx.globalAlpha = 1 - pr * 0.5;
      ctx.strokeStyle = PALETTE.goldDisplay;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(W * 0.275 + 14, by + 44);
      ctx.lineTo(W * 0.275 + 14, by + 44 + (bh - 88) * pr);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (kicker2) {
    const ka = clamp01((t - 200) / 380);
    ctx.save();
    ctx.globalAlpha = ka;
    setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = "left";
    ctx.fillText(kicker2.toUpperCase(), W * 0.34, by + 96);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.34 - 26, by + 86);
    ctx.lineTo(W * 0.34 - 8, by + 86);
    ctx.stroke();
    ctx.restore();
  }
  const quoteBound = W * 0.55;
  const fitQuote = (ln) => {
    let fs = 56;
    setFont(ctx, fs, 700, FONT_DISPLAY);
    while (ctx.measureText(ln).width > quoteBound && fs > 40) {
      fs -= 2;
      setFont(ctx, fs, 700, FONT_DISPLAY);
    }
    return fs;
  };
  const qPitch = lines.length >= 5 ? 60 : lines.length === 4 ? 68 : 76;
  const qStart = by + (lines.length >= 4 ? 178 : 200);
  lines.forEach((ln, i) => {
    const la = clamp01((t - 160 - i * 160) / 300);
    if (la <= 0) return;
    const qFs = fitQuote(ln);
    ctx.save();
    ctx.globalAlpha = la;
    setFont(ctx, qFs, 700, FONT_DISPLAY);
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.textAlign = "left";
    ctx.fillText(ln, W * 0.345, qStart + i * qPitch);
    registerText(`quote:${i}`, W * 0.34, qStart - 40 + i * qPitch, W * 0.52, 64);
    ctx.restore();
  });
  declareOnScreenHeadline(lines.join(" "));
  const barH = (lines.length * qPitch + 40) * clamp01((t - 300) / 700);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(W * 0.325, by + 150);
  ctx.lineTo(W * 0.325, by + 150 + barH);
  ctx.stroke();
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
    ctx.textAlign = "center";
    if (icon === "shield") {
      ctx.beginPath();
      ctx.moveTo(ix - 11, iy - 10);
      ctx.lineTo(ix + 11, iy - 10);
      ctx.lineTo(ix + 11, iy + 2);
      ctx.quadraticCurveTo(ix, iy + 14, ix - 11, iy + 2);
      ctx.closePath();
      ctx.fill();
    } else if (icon === "asterisk") {
      ctx.strokeStyle = PALETTE.goldInk;
      ctx.lineWidth = 4;
      for (const a of [0, Math.PI / 3, 2 * Math.PI / 3]) {
        ctx.beginPath();
        ctx.moveTo(ix - Math.cos(a) * 11, iy - Math.sin(a) * 11);
        ctx.lineTo(ix + Math.cos(a) * 11, iy + Math.sin(a) * 11);
        ctx.stroke();
      }
    } else {
      setFont(ctx, 44, 900, FONT_DISPLAY);
      ctx.fillText("\u201D", ix, iy + 14);
    }
    ctx.restore();
  }
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    const dt = g.t - nb.at;
    if (dt <= 0 || dt >= 460) continue;
    const pr = clamp01(dt / 440);
    ctx.save();
    ctx.globalAlpha = 1 - pr * 0.5;
    ctx.strokeStyle = nb.kind === "take" ? PALETTE.gold : PALETTE.goldDisplay;
    ctx.lineWidth = nb.kind === "take" ? 10 : 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W * 0.275 + 14, by + 44 + (bh - 88) * pr);
    ctx.lineTo(W * 0.275 + 14, by + 44 + (bh - 88) * Math.min(1, pr + 0.18));
    ctx.stroke();
    ctx.restore();
  }
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
  stewardText(g, W * 0.152, {
    // U-01: cleared the line-2 graze
    scale: 1.7,
    // A10: the working register (was 1.45)
    groundY: H * 0.72,
    look: 0.72,
    gesture: s.gesture ?? void 0,
    entrance: s.entrance ?? void 0,
    pointAt: { x: W * 0.275, y: by, w: 70, h: bh, hand: "point" }
  });
}
var LAYERS = [
  // FLAW-6 (visual audit — THE SAVE FRAME IS A SCREENSHOT): the two-line
  // descriptions made the save frame a text wall at 320px and the active
  // row's second line crossed its plate's bottom edge. Each layer carries
  // ONE short verdict line — the name names it, the line prices it, the
  // detail lives in the voice (the script's VO is unchanged).
  { n: 1, name: "Documents", desc: "signed, funded, and current" },
  { n: 2, name: "People", desc: "an apprenticeship, not a lecture" },
  { n: 3, name: "Governance", desc: "decisions named \u2014 a dispute path" },
  { n: 4, name: "Tax architecture", desc: "every structure priced" },
  { n: 5, name: "Rhythm", desc: "reviewed in the last 12 months" }
];
function drawLayerIcon(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.strokeStyle = PALETTE.goldInk;
  ctx.fillStyle = PALETTE.goldInk;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const h = s / 2;
  ctx.beginPath();
  if (kind === 0) {
    ctx.rect(cx - h * 0.7, cy - h, h * 1.4, h * 2);
    ctx.stroke();
    for (const dy of [-h * 0.45, 0, h * 0.45]) {
      ctx.beginPath();
      ctx.moveTo(cx - h * 0.4, cy + dy);
      ctx.lineTo(cx + h * 0.4, cy + dy);
      ctx.stroke();
    }
  } else if (kind === 1) {
    ctx.arc(cx, cy - h * 0.45, h * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + h * 0.9, h * 0.85, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (kind === 2) {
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
function scorecardScene(g) {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const ct = g.sceneT;
  const focus = typeof s.focus === "number" ? s.focus : -1;
  ctx.save();
  ctx.globalAlpha = clamp01(t / 360);
  setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = "left";
  ctx.fillText("THE FIVE-LAYER TEST", W * 0.285, H * 0.135);
  if (focus >= 0 && focus !== 4) {
    const chipA = clamp01((ct - 500) / 380);
    if (chipA > 0) {
      ctx.save();
      ctx.globalAlpha *= chipA;
      chip(ctx, "SAVE THIS \u2014 RUN IT WITH COUNSEL", W * 0.545, H * 0.062, { size: 30, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.32) });
      ctx.restore();
    }
  }
  ctx.restore();
  const rowH = focus >= 0 ? 114 : 112;
  const rowGap = 8;
  const topY = H * 0.165;
  const lw = W * 0.62;
  const lx = W * 0.285;
  let truckX = 0;
  if (focus === 2 || focus === 4) {
    truckX = (focus === 2 ? 18 : -18) * Math.sin(Math.PI * clamp01(t / 2400));
  }
  const rowCy = focus >= 0 ? topY + focus * (rowH + rowGap) + rowH / 2 : topY + 2 * (rowH + rowGap);
  const pushS = focus >= 0 ? 1 + 0.045 * easeInOutSine(clamp01(t / 700)) : 1;
  const pushPt = (x, y) => [W / 2 + (x - W / 2) * pushS, rowCy + (y - rowCy) * pushS];
  ctx.save();
  ctx.translate(W / 2, rowCy);
  ctx.scale(pushS, pushS);
  ctx.translate(-W / 2, -rowCy);
  ctx.translate(truckX, 0);
  LAYERS.forEach((layer, i) => {
    const ra = clamp01((ct - 200 - i * 200) / 380);
    if (ra <= 0) return;
    const y = topY + i * (rowH + rowGap);
    const active = i === focus;
    const passed = focus < 0 ? false : i < focus;
    const sup = slideUp(ct - 200 - i * 200, 520, 28);
    ctx.save();
    ctx.globalAlpha = ra * sup.a;
    ctx.translate(0, sup.dy);
    ctx.fillStyle = active ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.26) : passed ? "rgba(38,50,74,0.85)" : "rgba(30,40,60,0.72)";
    roundRect(ctx, lx, y, lw, rowH, 14);
    ctx.fill();
    ctx.strokeStyle = active ? rgba(PALETTE.goldDisplay, 0.85) : passed ? rgba(PALETTE.gold, 0.4) : rgba(PALETTE.cardBorder, 0.7);
    ctx.lineWidth = active ? 3 : 1.6;
    roundRect(ctx, lx, y, lw, rowH, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx + 64, y + rowH / 2, active ? 38 : 32, 0, Math.PI * 2);
    ctx.fillStyle = active ? rgba(PALETTE.gold, 0.22) : rgba(PALETTE.gold, 0.1);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, active ? 0.9 : 0.4);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    setFont(ctx, active ? 40 : 34, 800, FONT_DISPLAY);
    ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkSoft;
    ctx.textAlign = "center";
    ctx.fillText(String(layer.n), lx + 64, y + rowH / 2 + (active ? 14 : 11));
    setFont(ctx, active ? 40 : 36, 700, FONT_DISPLAY);
    ctx.fillStyle = active ? PALETTE.inkDeep : PALETTE.ink;
    ctx.textAlign = "left";
    ctx.fillText(layer.name, lx + 128, y + (active ? 42 : 44));
    {
      const rx = lx + 8 + truckX;
      const [prx, pry] = pushPt(rx, y);
      const [prx2, pry2] = pushPt(rx + lw - 16, y + rowH - 14);
      registerText(`layer:${i}`, prx, pry, prx2 - prx, pry2 - pry);
    }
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
    setFont(ctx, 34, 400, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const ds = wrapText(ctx, layer.desc, lw - 340, 34, 400);
    ds.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, lx + 128, y + (active ? 82 : 80) + li * 32));
    if (active) {
      const ia = clamp01((t - 420) / 420);
      if (ia > 0) {
        ctx.save();
        ctx.globalAlpha = ia;
        drawLayerIcon(ctx, i, lx + lw - 148, y + rowH / 2, 30);
        ctx.restore();
      }
    }
    if (passed) {
      ctx.save();
      ctx.globalAlpha = clamp01((ct - 200 - i * 200 - 400) / 380);
      ctx.strokeStyle = PALETTE.upVivid;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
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
  ctx.restore();
  if (focus === 4) {
    const fa = clamp01((ct - 1600) / 500);
    if (fa > 0) {
      const footerY = H * 0.062 + 12;
      ctx.save();
      ctx.globalAlpha = fa;
      setFont(ctx, 34, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = "right";
      ctx.fillText("A plan is finished when all five are true.", W * 0.955 - 140, footerY);
      ctx.restore();
      registerText("scorecard-footer", W * 0.955 - 140 - 760, footerY - 34, 760, 46, true);
      declareOnScreenHeadline("a plan is finished when all five are true");
    }
  } else if (focus < 0) {
    const fa = clamp01((ct - 1300) / 500);
    if (fa > 0) {
      const footerY = H * 0.062 + 12;
      ctx.save();
      ctx.globalAlpha = fa;
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = "right";
      ctx.fillText("run your own plan against it \u2014 with counsel", W * 0.955 - 140, footerY);
      ctx.restore();
      registerText("scorecard-footer-intro", W * 0.955 - 140 - 780, footerY - 28, 780, 42, true);
    }
  }
  if (focus >= 0) {
    stewardText(g, lx - 155, {
      // S14a: the ledger holds one anchor — the steward's mark no longer compensates a shift that no longer exists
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
      pointAt: { x: lx + 12, y: topY + focus * (rowH + rowGap) + 20, w: 120, h: rowH - 40, touch: true, hand: "point" }
    });
  } else {
    stewardText(g, lx - 170, {
      scale: 1.7,
      groundY: H * 0.74,
      look: 0.72,
      seat: s.seat ?? false,
      pointAt: { x: lx + 12, y: topY, w: lw - 12, h: 5 * (rowH + rowGap), hand: "point" }
    });
  }
}

// src/lib/engine/scenes-host.ts
function bg2(g, opts = {}) {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? "neutral";
  paintBg(ctx, W, H, t, tone);
  scenePlate(ctx, W, H, tone, 0.8, chapterFamily(g.chapterIdx), { furniture: opts.furniture !== false });
}
var HOST_SCALE = 2.55;
function hostGroupMirrored(sceneKey, chapterIdx) {
  return hashStr(String(sceneKey ?? "") + chapterIdx) < 0.34;
}
var HOST_GROUND = (H) => H * 0.66;
var HOST_X = (W, side) => side === "left" ? W * 0.215 : W * 0.775;
function drawSteward(g, side, opts = {}) {
  const { ctx, W, H, t, beatT, speaking, wordTimes, wordTexts, s } = g;
  const seed = opts.seed ?? 3;
  const groundY = opts.groundY ?? HOST_GROUND(H);
  const scale = Math.min(opts.scale ?? HOST_SCALE, (groundY - 130) / 241);
  {
    const yCapH = groundY - 205 * scale;
    if (opts.contact && opts.contact.y < yCapH) opts.contact = { ...opts.contact, y: yCapH };
    if (opts.pointAt && opts.pointAt.y < yCapH) opts.pointAt = { ...opts.pointAt, y: yCapH };
  }
  const faceBoost = opts.faceScale ?? (reactionAt(g.beat.scene.sceneKey, t, g.d) > 0.2 ? 1.28 : 1.1);
  let x = clampFigureX(HOST_X(W, side) + (opts.xShift ?? 0), 80);
  const blkIdx = opts.blockWalk ? stageStartIdx(g.sentenceId) : -1;
  const mv = opts.blockWalk ? stageMoves(g.sentenceId).find((m) => (g.sentenceT ?? 0) >= m.at) : void 0;
  const blockX = blkIdx >= 0 || mv ? x + ((mv ? mv.idx : blkIdx) - 1) * W * 0.05 : x;
  const prevBlockX = mv ? x + (mv.from - 1) * W * 0.05 : blockX;
  let pose;
  let walkPhase;
  const enterMs = opts.entrance === "walk" ? opts.walkMs ?? 1100 : 0;
  let arrivedPose = Stickman.poseAt(beatT, {
    verbOwned: !!(opts.contact || opts.pointAt),
    // U-KIT2f (FL-06): the host path obeys the same verb-ownership law
    gesture: opts.gesture ?? "present",
    speaking,
    seed,
    rigScale: scale,
    // U5: screen-constant accent travel at this rig
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts
  });
  if (opts.expression === "serious") arrivedPose = blendPose(arrivedPose, POSES.serious, 0.6);
  if (opts.expression === "warm") arrivedPose = blendPose(arrivedPose, POSES.warm, 0.6);
  if (enterMs > 0 && beatT < enterMs + 260) {
    const w = walkIn(beatT, side === "left" ? -140 : W + 140, x, enterMs, arrivedPose, scale, seed);
    x = w.x;
    pose = w.pose;
    walkPhase = w.phase;
  } else {
    pose = arrivedPose;
  }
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
  let settleSquash2 = 0;
  {
    const settleP = enterMs > 0 ? clamp01((beatT - enterMs) / 900) : 1;
    if (settleP < 1) {
      const e = easeInOutSine(settleP);
      const walkP = Stickman.walkPose(((walkPhase ?? 0) + 0.02) % 1, 1);
      pose = blendPose(walkP, arrivedPose, e);
      pose = { ...pose, rootY: (pose.rootY ?? 0) - Math.sin(settleP * Math.PI) * 6 };
      if (settleP > 0.7) {
        const coil = Math.sin((settleP - 0.7) / 0.3 * Math.PI) * 4;
        pose = { ...pose, lean: (pose.lean ?? 0) - coil };
      }
      const armP = easeInOutSine(clamp01((settleP - 0.12) / 0.88));
      const armPose = blendPose(walkP, arrivedPose, armP);
      pose = { ...pose, lAU: armPose.lAU, lAL: armPose.lAL, rAU: armPose.rAU, rAL: armPose.rAL };
      settleSquash2 = Math.sin(settleP * Math.PI);
    }
  }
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
    const rawX = x + exitP * (side === "left" ? 460 : -460);
    const minX = halfBody + 6, maxX = W - halfBody - 6;
    x = Math.max(minX, Math.min(maxX, rawX));
    walkPhase = (walkPhase ?? 0) + exitP * 2.4;
    pose = Stickman.walkPose((walkPhase ?? 0) % 1, 1);
    exitFade = exitP > 0.82 ? clamp01(1 - (exitP - 0.82) / 0.18) : 1;
  }
  if (walkPhase === void 0 && exitP === 0 && g.sentenceT !== void 0) {
    const st5 = g.sentenceT;
    if (st5 < 160) {
      const e5 = easeInOutSine(clamp01(st5 / 160));
      pose = { ...pose, lean: (pose.lean ?? 0) - 6 * e5, rAU: (pose.rAU ?? 0) - 10 * e5, rootY: (pose.rootY ?? 0) + 3 * e5, headTilt: (pose.headTilt ?? 0) + 2.5 * e5 };
    } else if (st5 < 500) {
      const k5 = (st5 - 160) / 340;
      const over5 = k5 < 0.55 ? easeOutCubic(k5 / 0.55) * 1.22 : 1.22 - 0.22 * easeInOutSine(clamp01((k5 - 0.55) / 0.45));
      const rAUBase = pose.rAU ?? 0;
      const strikeCap = payoffLock(String(g.beat?.beat?.vo ?? "")) ? 30 : 48;
      const rAUBoost = Math.min(14 * over5, Math.max(0, strikeCap - rAUBase));
      pose = { ...pose, lean: (pose.lean ?? 0) + 5 * over5, rAU: rAUBase + rAUBoost, rAL: (pose.rAL ?? 0) + 12 * over5, rootY: (pose.rootY ?? 0) - 2.5 * over5, headTilt: (pose.headTilt ?? 0) - 3.5 * over5 };
    } else if (st5 < 920) {
      const dt5 = st5 - 500;
      const s5 = Math.sin(dt5 / 420 * Math.PI) * Math.exp(-dt5 / 210);
      pose = { ...pose, lean: (pose.lean ?? 0) - 3.5 * s5, headTilt: (pose.headTilt ?? 0) + 2.2 * s5, rootY: (pose.rootY ?? 0) + 1.6 * s5 };
    }
  }
  logEvent(g.t - 20, g.t + 1350, speaking ? "host-talk" : "host-hold");
  subjectHalo(ctx, x, groundY - 130 * scale * 0.6, 300 * scale * 0.62, 0.38);
  {
    const tgtA = opts.pointAt ?? opts.contact;
    if (tgtA && walkPhase === void 0) {
      pose = aimAt(pose, { x: x + 4 * scale, y: groundY - 180 * scale }, {
        x: tgtA.x + (tgtA.w ?? 160) / 2,
        y: tgtA.y + (tgtA.h ?? 90) / 2
      }, side === "right");
    }
  }
  if ((camState.cardVeil ?? 0) > 0.02) {
    registerFigure(g.beat.scene.sceneKey, "steward", "subject", scale, H, false);
    return;
  }
  ctx.save();
  if (exitFade < 1) ctx.globalAlpha = exitFade;
  if (settleSquash2 > 0) {
    ctx.translate(x, groundY);
    ctx.scale(1 + 0.045 * settleSquash2, 1 - 0.055 * settleSquash2);
    ctx.translate(-x, -groundY);
  }
  drawStickmanV2(ctx, x, groundY, scale, t, {
    pose,
    walkPhase,
    look: opts.look ?? (side === "left" ? 0.72 : -0.72),
    talk: speaking ? talkAt(beatT, wordTimes) : 0,
    nod: g.speaking ? 1 : 0,
    scarf: true,
    faceScale: faceBoost,
    rigBase: opts.scale,
    // A13/U3: detail tiers freeze on the scene's base rig
    wordTimes,
    wordTexts,
    beatT,
    hostBody: true,
    subject: true,
    figureTag: "steward",
    subjectGroup: g.beat.scene.sceneKey,
    satchel: opts.satchel ?? false,
    ...opts.pointAt ? { pointAt: opts.pointAt } : {}
  }, seed);
  ctx.restore();
  registerFigure(g.beat.scene.sceneKey, "steward", "subject", scale, H, false);
}
function kicker(ctx, text, x, y, t, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha * clamp01(t / 320);
  setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
  ctx.fillStyle = PALETTE.goldInk;
  const tx = x + 34;
  ctx.textAlign = "left";
  ctx.fillText(text.toUpperCase(), tx, y);
  ctx.fillStyle = rgba(PALETTE.gold, 0.9);
  roundRect(ctx, x, y - 18, 22, 5, 2.5);
  ctx.fill();
  ctx.restore();
  return tx + ctx.measureText(text.toUpperCase()).width;
}
function wrapBalanced(ctx, text, maxW, size, weight) {
  const lines = wrapText(ctx, text, maxW, size, weight);
  if (lines.length !== 2) return lines;
  const words = text.split(/\s+/).filter(Boolean);
  setFont(ctx, size, weight, FONT_DISPLAY);
  let best = lines;
  let bestD = Infinity;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(" ");
    const b = words.slice(k).join(" ");
    const wa = ctx.measureText(a).width;
    const wb = ctx.measureText(b).width;
    if (wa <= maxW && wb <= maxW) {
      const d = Math.abs(wa - wb);
      if (d < bestD) {
        bestD = d;
        best = [a, b];
      }
    }
  }
  return best;
}
function serifHeadline(ctx, text, x, y, maxW, size, p) {
  const lines = wrapBalanced(ctx, text, maxW, size, 700);
  const lh = size * 1.14;
  const shown = Math.max(1, Math.round(lines.length * clamp01(p * 1.6)));
  let yy = y;
  for (let i = 0; i < shown; i++) {
    const lp = clamp01((p * lines.length - i) * 2.2);
    ctx.save();
    ctx.globalAlpha = lp;
    const slide = (1 - easeOutCubic(lp)) * 26;
    setFont(ctx, size, 700, FONT_DISPLAY);
    ctx.fillStyle = i === 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.textAlign = "left";
    ctx.fillText(lines[i], x, yy + slide);
    registerText(`headline:${i}`, x, yy - size, Math.min(maxW, ctx.measureText(lines[i]).width), size * 1.2);
    ctx.restore();
    yy += lh;
  }
  declareOnScreenHeadline(lines.slice(0, shown).join(" "));
  return yy;
}
function hostScene(g) {
  const { ctx, W, H, t, s } = g;
  bg2(g);
  let side = "left";
  const HOST_STAGINGS = ["standard", "desk", "twoShot", "standard", "desk", "twoShot", "standard", "standard"];
  const mode = HOST_STAGINGS[g.chapterIdx % HOST_STAGINGS.length];
  const mirror = mode === "standard" && hostGroupMirrored(String(g.beat.scene.sceneKey ?? ""), g.chapterIdx);
  if (mirror) side = "right";
  const colX = mirror ? W * 0.055 : W * (mode === "twoShot" ? 0.44 : 0.42);
  const colW = mirror ? W * 0.6 : W * (mode === "twoShot" ? 0.5 : 0.52);
  const headY = H * 0.3;
  const deskMode = mode === "desk" || s.stage === "desk";
  const twoShot = mode === "twoShot" && s.stage !== "desk";
  if (twoShot) {
    const p2x = W * 0.14;
    const ground2 = H * 0.665;
    const profRig = 2.15;
    const react = reactionAt(g.beat.scene.sceneKey, t, g.d);
    const nodClock = Math.sin(t / 2400 + 1.3) * 0.5 + 0.5;
    const sT = g.sentenceT ?? 0;
    const leanIn = 0.5 * Math.exp(-sT / 300);
    const listenPose = blendPose(
      Stickman.poseAt(t, { gesture: "crossed", speaking: false, seed: 11 }),
      // R3 round-2: crossed arms hold the mug LOW — the raised-mug band plated the sub line
      blendPose(POSES.wry, POSES.leanIn, clamp01(leanIn + react * 0.3)),
      0.35 + 0.45 * nodClock + react * 0.2
    );
    logEvent(g.t - 20, g.t + 1350, "companion-listen");
    subjectHalo(ctx, p2x, ground2 - 130 * profRig * 0.6, 300 * profRig * 0.62, 0.3);
    drawStickmanV2(ctx, p2x, ground2, profRig, t, {
      pose: listenPose,
      look: 0.55,
      // F01: he looks RIGHT, toward the host he is listening to
      scarf: true,
      // VFX REVIEW P3 (SIGNATURE CAST): the prof wears the deep-teal scarf —
      // a second accent color the film never uses on the Steward — so the
      // two-shot reads as two different people at feed scale, not clones.
      scarfMain: "#3E7C6F",
      scarfDeep: "#2C5A50",
      faceScale: 1.1,
      variant: "prof",
      // U-8d round-3 (panel): the coffee mug plated the sub line's first
      // words at the same-bench staging — the prop retires; the crossed-arms
      // listen pose carries the "second person in the room" read alone.
      prop: void 0,
      beatT: t,
      hostBody: false,
      subject: true,
      figureTag: "steward-prof",
      subjectGroup: g.beat.scene.sceneKey
    }, 11);
  }
  drawSteward(g, side, {
    gesture: s.gesture ?? "present",
    expression: s.expression ?? void 0,
    entrance: s.entrance ?? "walk",
    walkMs: s.walkMs ?? void 0,
    // desk mode: the steward stands AT the desk edge (a clear shift, not a
    // new silhouette) and carries his material — the satchel ships here too.
    // F01: in twoShot mode the host steps to 0.30W at a 2.4 rig — the
    // separated pair the staging law requires.
    scale: twoShot ? 2.4 : void 0,
    xShift: twoShot ? W * 0.085 : deskMode ? W * 0.03 : 0,
    // U1 iterate: the desk-edge shift keeps the hip envelope clear of the column
    satchel: false,
    // U-2.4 final (panel): the white board reads as a sticker on every staging — the bag retires; the desk beat keeps the desk silhouette itself
    // A16 (audit — THE FINGERTIP ON THE KICKER) + reviewer pass 2/3: the
    // enforce solve re-anchors the target ON the reading column's edge, so
    // any gutter rect still delivered the fingertip to the first glyph.
    // The host beats use the CLEARANCE-BAND solve (enforce:false): the
    // fingertip holds 40-60px off the gutter rect — glyphs stay clear at
    // every camera.
    // U7: the clearance gutter follows the column edge on the mirrored groups
    pointAt: { x: mirror ? colX + colW + 110 : colX - 150, y: headY + 40, w: 40, h: 120, hand: "point" },
    blockWalk: true
  });
  if (s.kicker) {
    kicker(ctx, String(s.kicker), colX, headY - 64, t, slideUp(t, 560, 24).a);
  }
  if (s.headline) {
    const sup = slideUp(t, 620, 40);
    ctx.save();
    ctx.translate(0, sup.dy);
    serifHeadline(ctx, String(s.headline), colX, headY + 34, colW, 84, clamp01(t / 900));
    ctx.restore();
    const rw = Math.min(colW * 0.42, 420) * easeOutCubic(clamp01((t - 500) / 700));
    ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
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
        const lw = Math.min(ctx.measureText(ln).width, colW - 60);
        registerText(`hostSub:${i}`, colX, headY + 164 + i * 56, lw, 52);
      });
      ctx.restore();
    }
  }
  if (s.stat) {
    const st = s.stat;
    const sa = clamp01((t - 900) / 420);
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha = sa;
      const statY = headY + 186 + wrapText(ctx, String(s.sub ?? ""), colW - 60, 42, 400).length * 56 + 30;
      card(ctx, colX, statY, 380, 120, { r: 18 });
      setFont(ctx, 64, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = "left";
      ctx.fillText(String(st.big), colX + 28, statY + 62);
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const statLs = wrapText(ctx, String(st.label), 380 - 210, 34, 500);
      statLs.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, colX + 196, statY + 48 + li * 40));
      registerText("hostStat", colX, statY, 380, 120);
      ctx.restore();
    }
  }
  if (deskMode) {
    ctx.save();
    const dy = H * 0.955, dx0 = W * 0.085, dw = W * 0.26;
    for (const pass of [{ w: 6, c: "rgba(32,38,47,0.55)" }, { w: 3.5, c: rgba(PALETTE.gold, 0.55) }]) {
      ctx.strokeStyle = pass.c;
      ctx.lineWidth = pass.w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(dx0, dy);
      ctx.lineTo(dx0 + dw, dy);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (s.stage === "shelf") {
    ctx.save();
    const sx0 = W * 0.055, sx1 = W * 0.3, sy1 = H * 0.24, sy2 = H * 0.4;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.18);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx0, sy1);
    ctx.lineTo(sx1, sy1);
    ctx.moveTo(sx0, sy2);
    ctx.lineTo(sx1, sy2);
    ctx.stroke();
    const heights = [44, 32, 38, 28, 36, 30, 40];
    heights.forEach((bh, i) => {
      const bx = sx0 + 16 + i * ((sx1 - sx0 - 40) / 7);
      ctx.fillStyle = rgba("#2E3A54", 0.55);
      ctx.fillRect(bx, sy1 - bh, 13, bh);
      ctx.fillStyle = rgba(PALETTE.gold, 0.3);
      ctx.fillRect(bx + 2, sy1 - bh + 7, 9, 4);
    });
    ctx.restore();
  }
}
var labelDebug = [];
function resetLabelDebug() {
  labelDebug.length = 0;
}
function twinNumbersScene(g) {
  const { ctx, W, H, t, s, beatT, speaking, wordTimes, wordTexts } = g;
  bg2(g, { furniture: false });
  const phase = String(s.phase ?? "intro");
  const cy = H * 0.4;
  const noteA = { big: "67%", label: "highly confident their plan", tone: "gold" };
  const noteB = { big: "53%", label: "admit the plan is unfinished", tone: "down" };
  const corner = String(s.cornerNote ?? "");
  if (corner) {
    const ia = clamp01((t - (phase === "intro" ? 2600 : 500)) / 500);
    if (ia > 0) {
      ctx.save();
      ctx.globalAlpha = ia;
      const noteX = W * 0.075;
      const noteW = W * 0.28;
      const segs = corner.split(" \xB7 ").map((x) => x.trim()).filter(Boolean);
      const lineA = segs.slice(0, Math.ceil(segs.length / 2)).join(" \xB7 ");
      const lineB = segs.slice(Math.ceil(segs.length / 2)).join(" \xB7 ");
      const noteLines = lineB ? [lineA, lineB] : [lineA];
      let ns = 34;
      setFont(ctx, ns, 600, FONT_UI);
      while (ns > 28 && noteLines.some((ln) => ctx.measureText(ln).width > noteW)) {
        ns -= 1;
        setFont(ctx, ns, 600, FONT_UI);
      }
      noteLines.forEach((ln, li) => readableNote(ctx, ln, noteX + 22, H * 0.245 + li * (ns + 12), ns, "left"));
      registerText("twin:note", noteX, H * 0.245 - ns, noteW, noteLines.length * (ns + 12));
      ctx.strokeStyle = rgba(PALETTE.gold, 0.35);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(noteX, H * 0.245 + noteLines.length * (ns + 12) + 8);
      ctx.lineTo(noteX + noteW * 0.92, H * 0.245 + noteLines.length * (ns + 12) + 8);
      ctx.stroke();
      ctx.restore();
    }
  }
  const numeral = (n, x, showAt, big = 218, maxLabelW = 460) => {
    const a = clamp01((t - showAt) / 420);
    if (a <= 0) return;
    const pop = popIn(t - showAt, 560);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, cy);
    ctx.scale(pop.s, pop.s);
    ctx.textAlign = "center";
    setFont(ctx, big, 800, FONT_DISPLAY);
    ctx.fillStyle = n.tone === "gold" ? PALETTE.goldDisplay : PALETTE.downVivid;
    ctx.fillText(n.big, 0, big * 0.34);
    setFont(ctx, big, 800, FONT_DISPLAY);
    const gw2 = Math.min(ctx.measureText(n.big).width + 16, big * 1.9);
    registerText(`twin:${n.big}`, x - gw2 / 2, cy - big * 0.2, gw2, big * 0.9);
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
    labelLines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, 0, big * 0.34 + 66 + li * (fs + 10)));
    labelDebug.push({ key: n.label, lines: labelLines.slice(0, 2).map(String), size: fs });
    ctx.restore();
    if (t - showAt < 900 && t - showAt > 0) {
      impactRing(ctx, x, cy, t, showAt, 210, 1, n.tone === "gold" ? PALETTE.gold : PALETTE.down);
      sparkles(ctx, x, cy - 60, t, showAt, { count: 9, radius: 150 });
    }
  };
  let ax = W * 0.435, bx = W * 0.715;
  let aAt = -1, bAt = -1;
  if (phase === "intro") {
    ax = W * 0.44;
    bx = W * 0.72;
    aAt = -400;
    bAt = 450;
  }
  if (phase === "beside") {
    aAt = 200;
    bAt = -1;
  }
  if (phase === "revealA") {
    ax = W * 0.5;
    bx = W * 0.84;
    aAt = 120;
    bAt = -1;
  }
  if (phase === "revealB") {
    ax = W * 0.48;
    bx = W * 0.84;
    aAt = -400;
    bAt = -1;
  }
  if (phase === "collide") {
    ax = W * 0.435;
    bx = W * 0.715;
    aAt = -800;
    bAt = 400;
  }
  if (phase === "verdict" || phase === "reprise") {
    aAt = -800;
    bAt = -800;
  }
  const heroBig = phase === "revealA" || phase === "revealB" ? 300 : 218;
  if (phase === "collide") {
    const bt = g.beatT;
    const cp = easeInOutSine(clamp01((bt - 400) / 1100));
    ax = lerp(W * 0.435, W * 0.452, cp);
    bx = lerp(W * 0.715, W * 0.698, cp);
    aAt = -800;
    bAt = 400;
    const contactAt = 1600;
    if (bt > contactAt && bt < contactAt + 600) {
      const cp2 = easeInOutSine(clamp01((bt - contactAt) / 600));
      const push = Math.sin(cp2 * Math.PI) * 40;
      const shAge = bt - contactAt;
      const shK = shAge >= 0 && shAge < 640 ? Math.exp(-shAge / 220) : 0;
      const shFrame = Math.floor(bt / 33.33);
      const shH = Math.sin(shFrame * 12.9898) * 43758.5453 - Math.floor(Math.sin(shFrame * 12.9898) * 43758.5453);
      const shDx = shK > 0 ? (shH - 0.5) * 32 * shK : 0;
      ax += push + shDx;
      bx -= push + shDx;
      const driftT = bt - contactAt - 600;
      if (driftT > 0) {
        ax += Math.sin(driftT / 1700) * 5;
        bx -= Math.sin(driftT / 2100 + 1.1) * 5;
      }
      if (t - contactAt < 640) {
        impactRing(ctx, (ax + bx) / 2, cy, t, contactAt, 320, 1.6, PALETTE.gold);
        sparkles(ctx, (ax + bx) / 2, cy - 40, t, contactAt, { count: 14, radius: 190 });
      }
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
  if (phase === "verdict" || phase === "reprise") {
    ax = W * 0.445;
    bx = W * 0.705;
    aAt = -800;
    bAt = -800;
  }
  if (aAt !== -1 || bAt !== -1) {
    const labelBound = Math.max(180, Math.abs(bx - ax) / 2 - 44);
    let pulseA = false;
    consumeRetentionEvents(g, { "accent-swap": () => {
      pulseA = true;
    }, "verb-swap": () => {
      pulseA = true;
    } });
    numeral(noteA, ax, aAt, heroBig, labelBound);
    if (bAt !== -1) numeral(noteB, bx, bAt, heroBig, labelBound);
    if (pulseA && (bAt === -1 || phase === "intro" || phase === "beside")) {
      impactRing(ctx, ax, cy - 14, t, t - 60, 78, 1, PALETTE.gold);
      sparkles(ctx, ax, cy - 40, t, t - 60, { count: 8, radius: 80 });
    }
    if ((phase === "revealA" || phase === "revealB") && (g.absT ?? 0) >= 12e3 && bAt === -1) {
      const tA = clamp01(((g.absT ?? 0) - 12e3) / 700) * (phase === "revealB" ? 0.5 : 0.3);
      ctx.save();
      ctx.globalAlpha = tA;
      setFont(ctx, 218, 800, FONT_DISPLAY);
      ctx.textAlign = "center";
      ctx.fillStyle = noteB.tone === "down" ? PALETTE.downVivid : PALETTE.goldDisplay;
      ctx.fillText(noteB.big, bx, cy + 218 * 0.34);
      ctx.restore();
    }
  }
  if (phase === "intro" && t > 120) {
    const walkT = t - 150;
    const wx = lerp(-60, W * 0.235, easeOutCubic(clamp01(walkT / 900)));
    const arrived = Stickman.poseAt(t, { gesture: "present", speaking: false, seed: 5, rigScale: 1.7 });
    const holdPose = walkT > 900 ? blendPose(arrived, POSES.pointR, 0.52 * easeOutCubic(clamp01((walkT - 900) / 500))) : arrived;
    const w = walkIn(walkT, -60, wx, 900, holdPose, 1.7, 5);
    subjectHalo(ctx, wx, H * 0.7 - 130 * 1.7 * 0.6, 300 * 1.7 * 0.62, 0.38);
    logEvent(g.t - 20, g.t + 1350, "steward-walk");
    drawStickmanV2(ctx, wx, H * 0.7, 1.7, t, {
      pose: w.pose,
      walkPhase: w.phase,
      look: 0.72,
      scarf: true,
      faceScale: 1.2,
      beatT: t,
      hostBody: true,
      subject: true,
      figureTag: "steward-twin",
      subjectGroup: g.beat.scene.sceneKey
    }, 5);
  }
  if (phase !== "intro") {
    subjectHalo(ctx, W * 0.245, H * 0.72 - 130 * 1.7 * 0.6, 300 * 1.7 * 0.62, 0.38);
    const collideBt = phase === "collide" ? g.beatT : 0;
    const twinPose = Stickman.poseAt(beatT, {
      gesture: phase === "collide" ? collideBt < 1600 ? "crossed" : "present" : "present",
      speaking,
      seed: 5,
      rigScale: 1.7,
      // A10: the working register (was 1.5)
      sentenceId: g.sentenceId,
      prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT,
      wordTimes,
      words: wordTexts,
      pointBias: "right"
    });
    logEvent(g.t - 20, g.t + 1350, speaking ? "steward-talk" : "steward-hold");
    if (phase !== "intro") {
      const twinTgt = phase === "collide" ? { x: (ax + bx) / 2, y: cy - 150 } : { x: ax - 96, y: cy + 148 };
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
      figureTag: "steward-twin",
      subjectGroup: g.beat.scene.sceneKey,
      ...aAt !== -1 && (phase !== "collide" || collideBt >= 1600) ? { pointAt: (() => {
        const a = nearestAnchor(ax, cy, "twin:");
        const r = a ?? { x: ax - 109, y: cy - 44, w: 218, h: 196 };
        return phase === "collide" ? { x: (ax + bx) / 2 - 150, y: cy - 96, w: 300, h: 180, touch: true, hand: "point" } : { x: r.x - 60, y: r.y - 30, w: r.w + 90, h: r.h + 60, touch: true, hand: "point" };
      })() } : {}
    }, 5);
  }
  if (phase === "collide" || phase === "verdict") {
    const mapA = clamp01((t - 900) / 450);
    if (mapA > 0) {
      ctx.save();
      ctx.globalAlpha = mapA;
      setFont(ctx, 38, 700, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = "right";
      const mapItems = ["three gaps", "the structures", "the prices", "the scorecard"];
      const mapY = H * 0.185;
      let mx = W * 0.945;
      for (let mi = mapItems.length - 1; mi >= 0; mi--) {
        ctx.fillText(mapItems[mi].toUpperCase(), mx, mapY);
        mx -= ctx.measureText(mapItems[mi].toUpperCase()).width + 18;
        if (mi > 0) {
          ctx.fillStyle = rgba(PALETTE.gold, 0.7);
          ctx.beginPath();
          ctx.arc(mx + 6, mapY - 12, 4, 0, Math.PI * 2);
          ctx.fill();
          mx -= 20;
          ctx.fillStyle = PALETTE.goldInk;
        }
      }
      ctx.restore();
    }
  }
  if (phase === "collide" && t > 600) {
    const a = clamp01((t - 600) / 400);
    const slam = { dx: (Math.sin(Math.floor(t / 33.33) * 57.3 + 1.7) * 43758.5453 % 1 - 0.5) * 14 * Math.exp(-Math.max(0, t - 600) / 160), dy: 0 };
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(slam.dx, slam.dy);
    ctx.textAlign = "center";
    setFont(ctx, 66, 800, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.fillText("Confident.", W * 0.575, H * 0.645);
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.fillText("And unfinished.", W * 0.575, H * 0.645 + 56);
    ctx.restore();
  }
  if (phase === "verdict") {
    const a = clamp01((t - 300) / 500);
    const a2 = clamp01((t - 2200) / 500);
    logEvent(2200, 2800, "verdict-line-2");
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = "center";
    setFont(ctx, 54, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.fillText("Not a documentation problem.", W * 0.575, H * 0.655);
    ctx.globalAlpha = a2;
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.fillText("A perception problem.", W * 0.575, H * 0.655 + 64);
    const rw = 360 * easeOutCubic(clamp01((t - 2600) / 600));
    ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.575 - rw / 2, H * 0.655 + 106);
    ctx.lineTo(W * 0.575 + rw / 2, H * 0.655 + 106);
    ctx.stroke();
    ctx.restore();
    declareOnScreenHeadline("not a documentation problem \u2014 a perception problem");
  }
  if (phase === "reprise") {
    const a = clamp01((t - 400) / 500);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = "center";
    setFont(ctx, 34, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkFaint;
    ctx.fillText("where we started", W * 0.575, H * 0.175);
    ctx.restore();
  }
}
var TAKE_TITLES = [
  "Run the scorecard with your attorney",
  "Tell me your weakest layer",
  "Send it to the family with the binder"
];
function takeawaysScene(g) {
  const { ctx, W, H, t, s } = g;
  bg2(g);
  const focus = typeof s.focus === "number" ? s.focus : -1;
  const railY = H * 0.185;
  const railX0 = W * 0.1;
  ctx.save();
  setFont(ctx, 46, 800, FONT_DISPLAY);
  for (let i2 = 0; i2 < 3; i2++) {
    const x = railX0 + i2 * 92;
    const done = focus >= 0 ? i2 < focus : false;
    const active = i2 === focus;
    ctx.fillStyle = active ? PALETTE.goldDisplay : done ? rgba(PALETTE.gold, 0.75) : rgba(PALETTE.inkFaint, 0.55);
    ctx.fillText(String(i2 + 1), x, railY);
    if (i2 < 2) {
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
  ctx.fillText("THREE THINGS BEFORE YOU GO", railX0 + 300, railY);
  ctx.restore();
  if (focus < 0) {
    TAKE_TITLES.forEach((title3, i2) => {
      const st = stagger(t, i2, 160, 620);
      if (st <= 0) return;
      const sup2 = slideUp(t - i2 * 160, 620, 36);
      const cw2 = W * 0.24, chh2 = 250;
      const cx2 = W * (0.14 + i2 * 0.29), cy2 = H * 0.36;
      ctx.save();
      ctx.globalAlpha = sup2.a;
      ctx.translate(0, sup2.dy);
      card(ctx, cx2, cy2, cw2, chh2, { r: 22 });
      ctx.beginPath();
      ctx.arc(cx2 + 74, cy2 + 74, 40, 0, Math.PI * 2);
      ctx.fillStyle = rgba(PALETTE.gold, 0.16);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      setFont(ctx, 40, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = "center";
      ctx.fillText(String(i2 + 1), cx2 + 74, cy2 + 88);
      const fit2 = fitTitleBlock(ctx, title3, cw2 - 64, chh2 - 172, 34, 600, FONT_UI);
      setFont(ctx, fit2.size, 600, FONT_UI);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "left";
      fit2.lines.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, cx2 + 34, cy2 + 150 + li * fit2.lh));
      ctx.restore();
    });
    return;
  }
  let dockSlot = 0;
  TAKE_TITLES.forEach((ttl, j) => {
    if (j === focus) return;
    const slot = dockSlot++;
    const dockX = W * (0.5 + slot * 0.155), dockY = H * 0.208;
    const da = clamp01((t - 500 - j * 140) / 420);
    if (da <= 0) return;
    ctx.save();
    ctx.globalAlpha = da;
    card(ctx, dockX, dockY, W * 0.135, 84, { r: 14 });
    ctx.beginPath();
    ctx.arc(dockX + 36, dockY + 42, 20, 0, Math.PI * 2);
    ctx.fillStyle = rgba(PALETTE.gold, 0.14);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.7);
    ctx.lineWidth = 2;
    ctx.stroke();
    setFont(ctx, 34, 800, FONT_DISPLAY);
    ctx.fillStyle = rgba(PALETTE.goldDisplay, 0.85);
    ctx.textAlign = "center";
    ctx.fillText(String(j + 1), dockX + 36, dockY + 54);
    setFont(ctx, 34, 600, FONT_UI);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = "left";
    const dockBound = W * 0.135 - 78;
    let dLabel = ttl;
    if (ctx.measureText(dLabel).width > dockBound) {
      const dWords = ttl.split(/\s+/);
      let dAcc = dWords[0];
      for (let dw = 1; dw < dWords.length; dw++) {
        const dTest = `${dAcc} ${dWords[dw]}`;
        if (ctx.measureText(`${dTest}\u2026`).width > dockBound) break;
        dAcc = dTest;
      }
      dLabel = `${dAcc}\u2026`;
    }
    ctx.fillText(dLabel, dockX + 66, dockY + 52);
    ctx.restore();
  });
  const i = focus;
  const sup = slideUp(t, 620, 40);
  const cw = W * 0.6, chh = 440;
  const cx = W * 0.155, cy = H * 0.3;
  ctx.save();
  ctx.globalAlpha = sup.a;
  ctx.translate(0, sup.dy);
  card(ctx, cx, cy, cw, chh, { r: 28, glow: rgba(PALETTE.gold, 0.1) });
  ctx.beginPath();
  ctx.arc(cx + 120, cy + 130, 66, 0, Math.PI * 2);
  ctx.fillStyle = rgba(PALETTE.gold, 0.14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  setFont(ctx, 64, 800, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDisplay;
  ctx.textAlign = "center";
  ctx.fillText(String(i + 1), cx + 120, cy + 152);
  const title2 = s.title ?? TAKE_TITLES[i] ?? "";
  const fit = fitTitleBlock(ctx, title2, cw - 260, 170, 52, 700, FONT_DISPLAY, 40);
  setFont(ctx, fit.size, 700, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.inkDeep;
  ctx.textAlign = "left";
  fit.lines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cx + 220, cy + 96 + li * fit.lh));
  setFont(ctx, fit.size, 700, FONT_DISPLAY);
  const titleW = Math.max(...fit.lines.slice(0, 2).map((ln) => ctx.measureText(ln).width));
  registerText("takeTitle", cx + 220, cy + 40, titleW + 8, fit.lines.length * fit.lh + 20);
  const points = s.points ?? [];
  points.forEach((pt, pi) => {
    const pa = clamp01((t - 700 - pi * 900) / 420);
    if (pa <= 0) return;
    const py = cy + 250 + pi * 58;
    ctx.save();
    ctx.globalAlpha = pa;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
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
  drawSteward(g, "right", {
    gesture: "present",
    entrance: "walk",
    scale: 1.7,
    look: -0.72,
    xShift: W * 0.095,
    // U-01: body clears the medallion card (guard: 15px graze at 0.05)
    // F-fix (visual review — POINT AT THE CARD, NOT THE FRAME EDGE): the
    // presented sweep with no target let the presenting arm land past the
    // frame edge (18:52). The presenting arm now enforces a clearance point
    // ON the focused card's right edge.
    // I2 iterate (hard-gate): the fingertip crossed the panel TITLE band
    // (point@1476,427 vs takeTitle) — the verb now aims at the first point
    // row UNDER the title, where the eye actually reads.
    pointAt: { x: W * 0.7, y: H * 0.52, w: 40, h: 180, hand: "point" }
  });
}
var BUBBLES = [
  { text: "documents \u2014 titling is our gap", dot: PALETTE.up },
  { text: "governance. we have no council", dot: PALETTE.gold },
  { text: "rhythm \u2014 nothing on the calendar", dot: PALETTE.down },
  { text: "people \u2014 the heirs are not ready", dot: PALETTE.up }
];
function commentPromptScene(g) {
  const { ctx, W, H, t, s } = g;
  bg2(g);
  const q = String(s.question ?? "");
  const sub = String(s.sub ?? "");
  kicker(ctx, "YOUR TURN", W * 0.115, H * 0.185, t);
  ctx.save();
  const sup = slideUp(t, 620, 34);
  ctx.translate(0, sup.dy);
  ctx.globalAlpha = sup.a;
  ctx.textAlign = "left";
  const size = 80;
  setFont(ctx, size, 800, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.inkDeep;
  const qFit = fitTitleBlock(ctx, q, W * 0.44, 2 * 92 + 20, size, 800, FONT_DISPLAY, 56);
  const lines = qFit.lines;
  const qLh = qFit.lh;
  lines.forEach((ln, i) => ctx.fillText(ln, W * 0.115, H * 0.27 + i * qLh));
  ctx.restore();
  declareOnScreenHeadline(q);
  registerText("commentQ", W * 0.115, H * 0.2, W * 0.44, lines.length * qLh + 30);
  if (sub) {
    const a = clamp01((t - 500) / 450);
    ctx.save();
    ctx.globalAlpha = a;
    setFont(ctx, 34, 600, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    const subLines = wrapText(ctx, sub, W * 0.4, 34, 600);
    subLines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, W * 0.115, H * 0.27 + lines.length * qLh + 30 + li * 42));
    ctx.restore();
  }
  const RAIL = ["Documents", "People", "Governance", "Tax architecture", "Rhythm"];
  {
    const railY = H * 0.27 + lines.length * qLh + 30 + 2 * 42 + 26;
    let cxp = W * 0.115;
    let railRow = 0;
    RAIL.forEach((rname, i) => {
      const rt = t - 420 - i * 120;
      if (rt <= 0) return;
      const rs = slideUp(rt, 480, 18);
      ctx.save();
      ctx.globalAlpha = rs.a * 0.95;
      ctx.translate(0, rs.dy);
      setFont(ctx, 34, 600, FONT_UI);
      const tw = ctx.measureText(rname).width;
      const rw = tw + 36;
      if (cxp + rw > W * 0.115 + W * 0.44) {
        railRow += 1;
        cxp = W * 0.115;
      }
      const chipY = railY + railRow * 66;
      ctx.fillStyle = "rgba(26,35,52,0.78)";
      roundRect(ctx, cxp, chipY, rw, 56, 28);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 1.8;
      roundRect(ctx, cxp, chipY, rw, 56, 28);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = "left";
      ctx.fillText(rname, cxp + 18, chipY + 36);
      ctx.restore();
      cxp += rw + 14;
    });
  }
  const bx = W * 0.545, bw = 400, bh = 108;
  BUBBLES.forEach((b, i) => {
    const bt2 = t - 350 - i * 300;
    if (bt2 <= 0) return;
    const sup2 = slideUp(bt2, 560, 30);
    const by = H * 0.296 + i * 116;
    ctx.save();
    ctx.globalAlpha = sup2.a;
    ctx.translate(0, sup2.dy);
    card(ctx, bx, by, bw, bh, { r: 18 });
    ctx.beginPath();
    ctx.arc(bx + 44, by + bh / 2, 16, 0, Math.PI * 2);
    ctx.fillStyle = rgba(b.dot, 0.8);
    ctx.fill();
    setFont(ctx, 34, 500, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = "left";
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
    ctx.fillStyle = PALETTE.card;
    ctx.beginPath();
    ctx.moveTo(bx, by + 30);
    ctx.lineTo(bx - 18, by + 40);
    ctx.lineTo(bx, by + 52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  drawSteward(g, "right", {
    entrance: "none",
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
    gesture: "crossed",
    xShift: W * 0.012
  });
}
var FILM_CHAPTERS = [
  "The confidence paradox",
  "What the data actually says",
  "Gap one \u2014 the people problem",
  "Gap two \u2014 no operating system",
  "Gap three \u2014 the technical architecture",
  "The review rhythm",
  "The five-layer scorecard",
  "Kept by removing ambiguity"
];
function endScreenScene(g) {
  const { ctx, W, H, t, s } = g;
  bg2(g, { furniture: false });
  const name = g.channelName || "BEYOND THE DOCUMENT";
  kicker(ctx, name, W * 0.075, H * 0.135, t, 0.9);
  const cx = W * 0.065, cy = H * 0.2, cw = W * 0.46, chh = H * 0.52;
  const sup = slideUp(t, 680, 44);
  ctx.save();
  ctx.globalAlpha = sup.a;
  ctx.translate(0, sup.dy);
  card(ctx, cx, cy, cw, chh, { r: 26, glow: rgba(PALETTE.gold, 0.12) });
  ctx.save();
  ctx.translate(cx + cw * 0.5, cy + chh * 0.3);
  drawEmblem3D(ctx, 0, 0, 56, clamp01(t / 900), t, false);
  ctx.restore();
  {
    const wmA = clamp01((t - 260) / 380);
    if (wmA > 0) {
      ctx.save();
      ctx.globalAlpha = wmA;
      setFont(ctx, 34, 800, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = "center";
      ctx.fillText("BEYOND THE DOCUMENT", cx + cw * 0.5, cy + chh * 0.3 + 96);
      ctx.restore();
    }
  }
  const wt = clamp01((t - 380) / 400);
  if (wt > 0) {
    ctx.save();
    ctx.globalAlpha = wt;
    setFont(ctx, 40, 800, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = "left";
    ctx.fillText("WATCH NEXT", cx + 48, cy + chh * 0.62);
    setFont(ctx, 64, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    const nx = String(s.nextTitle ?? g.nextVideoTitle ?? "");
    let tfs = 64;
    setFont(ctx, tfs, 700, FONT_DISPLAY);
    let nls = wrapText(ctx, nx, cw - 200, tfs, 700);
    while (tfs > 44 && nls.length > 2) {
      tfs -= 4;
      setFont(ctx, tfs, 700, FONT_DISPLAY);
      nls = wrapText(ctx, nx, cw - 200, tfs, 700);
    }
    nls.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, cx + 48, cy + chh * 0.62 + 76 + i * (tfs + 6)));
    const bounce = Math.sin(t / 320) * 6;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + cw - 88, cy + chh * 0.56 + bounce);
    ctx.lineTo(cx + cw - 64, cy + chh * 0.56 + 18 + bounce);
    ctx.lineTo(cx + cw - 88, cy + chh * 0.56 + 36 + bounce);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  const sa = clamp01((t - 700) / 450);
  {
    const stX = W * 0.545, stY = H * 0.196;
    const availW = W - (stX + 48) - 48;
    let listSize = 32;
    setFont(ctx, listSize, 500, FONT_UI);
    while (listSize > 24 && Math.max(...FILM_CHAPTERS.map((cn) => ctx.measureText(cn.toUpperCase()).width)) > availW) {
      listSize -= 1;
      setFont(ctx, listSize, 500, FONT_UI);
    }
    const stampA = clamp01((t - 400) / 500);
    if (stampA > 0) {
      ctx.save();
      ctx.globalAlpha = stampA;
      setFont(ctx, LABEL_FLOOR, 800, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = "left";
      ctx.fillText("IN THIS FILM \xB7 EIGHT CHAPTERS", stX, stY);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(stX, stY + 18);
      ctx.lineTo(stX + W * 0.3, stY + 18);
      ctx.stroke();
      FILM_CHAPTERS.forEach((cptName, ci) => {
        const la = clamp01((t - 550 - ci * 120) / 380);
        if (la <= 0) return;
        ctx.save();
        ctx.globalAlpha = la * (0.84 + 0.16 * Math.sin(t / 1100 - ci * 0.55));
        const ry = stY + 64 + ci * 52;
        setFont(ctx, 34, 800, FONT_DISPLAY);
        ctx.fillStyle = rgba(PALETTE.gold, 0.85);
        ctx.fillText(String(ci + 1), stX, ry);
        const availW2 = W - (stX + 48) - 48;
        setFont(ctx, listSize, 500, FONT_UI);
        ctx.fillStyle = PALETTE.ink;
        ctx.fillText(cptName.toUpperCase(), stX + 48, ry);
        ctx.restore();
      });
      ctx.restore();
    }
  }
  if (sa > 0) {
    ctx.save();
    ctx.globalAlpha = sa;
    const sx = W * 0.065, sy = H * 0.885, sw = W * 0.87, sh = 72;
    card(ctx, sx, sy, sw, sh, { r: 18 });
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
    ctx.textAlign = "left";
    ctx.fillText("SUBSCRIBE \u2014 sourced, both sides, no hype", sx + 96, sy + sh / 2 + 12);
    ctx.restore();
  }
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
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(rgx, rgy, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp01(t / 6e3));
      ctx.stroke();
      ctx.restore();
    }
  }
}

// src/lib/engine/upgrade/rig.ts
var D2R5 = Math.PI / 180;

// src/lib/engine/upgrade/contact.ts
function tracePoint(points, t01) {
  const n = points.length;
  if (!n) return { x: 0, y: 0 };
  const f = Math.max(0, Math.min(1, t01)) * (n - 1);
  const i = Math.floor(f);
  const a = points[i], b = points[Math.min(n - 1, i + 1)];
  const u = f - i;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

// src/lib/engine/layout-law.ts
var ZONES = {
  charLane: { x0: 0.055, x1: 0.295 },
  dataZone: { x0: 0.335, x1: 0.945 }
};
var violations = [];
function resetLawViolations() {
  violations = [];
}
function drainLawViolations() {
  const out = violations;
  violations = [];
  return out;
}
function lawViolationCount() {
  return violations.length;
}
function assertLayout(rect, tag, W, opts = {}) {
  const left = opts.minX ?? ZONES.dataZone.x0 * W - 2;
  const right = ZONES.dataZone.x1 * W + 2;
  if (rect.x < left || rect.x + rect.w > right) {
    violations.push({
      tag,
      kind: opts.minX !== void 0 ? "body-clearance" : "out-of-data-zone",
      detail: `${tag}: ${Math.round(rect.x)}..${Math.round(rect.x + rect.w)} (allowed ${Math.round(left)}..${Math.round(right)})`
    });
  }
}

// src/lib/engine/scenes-data.ts
function bg3(g, opts = {}) {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? "neutral";
  setRoomLook(opts.vault ? "lab" : "studio");
  paintBg(ctx, W, H, t, tone);
  scenePlate(ctx, W, H, tone, 0.8, chapterFamily(g.chapterIdx), { furniture: opts.furniture !== false });
}
function heroRing(g, hx, hy, radius = 110) {
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== "accent-swap" && nb.kind !== "take" && nb.kind !== "prop") continue;
    const dt = g.t - nb.at;
    if (dt > 0 && dt < 420) impactRing(g.ctx, hx, hy, g.t, g.t - dt, radius, 1, PALETTE.gold);
  }
}
function title(g, text, x, y, maxW = 1500) {
  const { ctx, t } = g;
  const a = clamp01(t / 420);
  const label = text.toUpperCase();
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = "left";
  const size = fitShrink2(ctx, label, maxW, 34, FONT_UI);
  ctx.font = `800 ${size}px ${FONT_UI}`;
  ctx.fillText(label, x, y);
  registerText("sceneTitle", x, y - size, Math.min(maxW, ctx.measureText(label).width), size * 1.2);
  const vw = ctx.measureText(label).width;
  const rw = vw * 0.42 * easeOutCubic(clamp01((t - 260) / 620));
  ctx.strokeStyle = rgba(PALETTE.gold, 0.9);
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 22);
  ctx.lineTo(x + 2 + rw, y + 22);
  ctx.stroke();
  ctx.restore();
  declareOnScreenHeadline(text);
}
function fitShrink2(ctx, text, maxW, size, family) {
  let s = size;
  setFont(ctx, s, 700, family);
  while (ctx.measureText(text).width > maxW && s > 30) {
    s -= 2;
    setFont(ctx, s, 700, family);
  }
  return s;
}
function steward(g, x, opts = {}) {
  const { ctx, W, H, t, beatT, speaking, wordTimes, wordTexts } = g;
  logEvent(g.t - 20, g.t + 1350, speaking ? "steward-talk" : "steward-hold");
  const seed = opts.seed ?? 5;
  const scale = Math.max(opts.scale ?? 1.9, 1.9);
  const groundY = Math.min(opts.groundY ?? H * 0.68, H * 0.705);
  const look = opts.look ?? 0.72;
  const explicitGesture = opts.gesture;
  const wantsRotation = (!explicitGesture || explicitGesture === "present") && !opts.contact && !opts.pointAt;
  const safeGesture = explicitGesture && explicitGesture.startsWith("count") && (opts.contact || opts.pointAt) ? "present" : explicitGesture;
  let pose = Stickman.poseAt(beatT, {
    gesture: safeGesture ?? "present",
    verbOwned: !!(opts.contact || opts.pointAt),
    // U-KIT2f (FL-06)
    speaking,
    seed,
    rigScale: scale,
    // U5: screen-constant accent travel at this rig
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts,
    // B2: the sentence gestures PRESENT TOWARD the data — the cycle's
    // pointing slots aim at the hero object, never into dead space.
    pointBias: look >= 0 ? "right" : "left"
  });
  if (wantsRotation) {
    const nbsA = noveltyBeats(g.d, String(g.beat.scene.sceneKey));
    const swaps = nbsA.filter((nb) => nb.kind === "verb-swap" && g.t >= nb.at).length;
    if (swaps > 0) {
      const rot = ["present", "thumbUp", "shrug"];
      const alt = Stickman.poseAt(beatT, {
        gesture: rot[Math.min(swaps, rot.length - 1)],
        speaking,
        seed: seed + swaps,
        sentenceId: g.sentenceId,
        prevSentenceId: g.prevSentenceId,
        sentenceT: g.sentenceT,
        wordTimes,
        words: wordTexts,
        pointBias: look >= 0 ? "right" : "left"
      });
      pose = blendPose(pose, alt, 0.8);
      const firstAt = nbsA.find((nb) => nb.kind === "verb-swap")?.at ?? -1;
      const since = g.t - firstAt;
      if (since >= 0 && since < 700) {
        pose = {
          ...pose,
          lean: (pose.lean ?? 0) + 8 * Math.sin(Math.PI * (since / 700)),
          browRaise: (pose.browRaise ?? 0) + 0.3
        };
      }
    }
  }
  {
    const tgt5raw = opts.contact ?? (opts.pointAt ? { x: opts.pointAt.x + (opts.pointAt.w ?? 0) / 2, y: opts.pointAt.y + (opts.pointAt.h ?? 0) / 2 } : void 0);
    const tgt5 = tgt5raw ? { ...tgt5raw, y: Math.max(tgt5raw.y, groundY - 205 * scale) } : void 0;
    if (tgt5) {
      const shX5 = x + 4 * scale;
      const shY5 = groundY - 180 * scale;
      const dx5 = (tgt5.x - shX5) * (look >= 0 ? 1 : -1);
      const dy5 = tgt5.y - shY5;
      const bearing5 = Math.atan2(dx5, Math.max(40, Math.abs(dy5) + 120)) / (Math.PI / 180);
      const yaw5 = Math.max(-14, Math.min(14, bearing5 * 0.5));
      pose = { ...pose, headYaw: (pose.headYaw ?? 0) + yaw5, lean: (pose.lean ?? 0) + yaw5 * 0.2 };
      pose = { ...pose, lean: Math.max(-6, Math.min(6, pose.lean ?? 0)) };
    }
  }
  {
    const yCap = groundY - 205 * scale;
    if (opts.contact && opts.contact.y < yCap) opts.contact = { ...opts.contact, y: yCap };
    if (opts.pointAt && opts.pointAt.y < yCap) opts.pointAt = { ...opts.pointAt, y: yCap };
  }
  if (opts.contact || opts.pointAt) {
    pose = { ...pose, lAU: Math.max(pose.lAU ?? 0, -14), lAL: Math.max(pose.lAL ?? 0, -18) };
  }
  const exitP = camState.exitCharP;
  let ex = x;
  let walkPhase;
  let p2 = pose;
  let exitFade = 1;
  if (exitP > 0) {
    const halfBody = 78 * scale;
    const exitDir = x < W * 0.42 ? -1 : 1;
    const rawX = ex + exitP * 420 * exitDir;
    ex = Math.max(halfBody + 6, Math.min(W - halfBody - 6, rawX));
    walkPhase = exitP * 2.2;
    p2 = Stickman.walkPose(walkPhase % 1, 1);
    exitFade = exitP > 0.82 ? clamp01(1 - (exitP - 0.82) / 0.18) : 1;
  }
  let contactDeferred = false;
  if (opts.walkFrom !== void 0 && opts.walkFrom !== x) {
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
        walkPhase = void 0;
      }
    }
  }
  subjectHalo(ctx, x, groundY - 130 * scale * 0.6, 300 * scale * 0.62, 0.38);
  if (exitFade < 1) ctx.save();
  if (exitFade < 1) ctx.globalAlpha = exitFade;
  drawStickmanV2(ctx, ex, groundY, scale, t, {
    pose: p2,
    walkPhase,
    look,
    talk: speaking ? talkAt(beatT, wordTimes) : 0,
    scarf: true,
    faceScale: 1.2,
    rigBase: opts.scale,
    // A13/U3: detail tiers freeze on the scene's base rig
    wordTimes,
    wordTexts,
    beatT,
    hostBody: true,
    subject: true,
    figureTag: "steward-side",
    subjectGroup: g.beat.scene.sceneKey,
    contact: contactDeferred ? void 0 : opts.contact,
    pointAt: opts.pointAt,
    prop: opts.prop,
    holdCardData: opts.holdCardData,
    satchel: opts.satchel ?? false
    // U-2.4: the data-room steward PRESENTS exhibits — the bag is a desk-staging costume (scenes-host keeps it via deskMode)
  }, seed);
  if (exitFade < 1) ctx.restore();
  registerFigure(g.beat.scene.sceneKey, "steward-side", "subject", scale, H, false);
}
var COUNTABLE = /^([$]?)(\d+)(\.\d+)?([M+%]?)$/;
var countBig = (big, k) => {
  const m = COUNTABLE.exec(big);
  if (!m) return big;
  const r = clamp01((k - 0.4) / 0.6);
  const intPart = m[2];
  const decPart = m[3] ?? "";
  const suffix = m[4] ?? "";
  const intProg = clamp01(r / 0.8);
  const intShown = intPart.slice(0, Math.max(1, Math.ceil(intProg * intPart.length)));
  const decProg = clamp01((r - 0.8) / 0.2);
  const decCore = decPart.replace(".", "");
  const decShown = decPart && r >= 0.8 ? "." + decCore.slice(0, Math.max(1, Math.ceil(decProg * decCore.length))) : "";
  const suffixShown = r >= 0.9 ? suffix : "";
  return m[1] + intShown + decShown + suffixShown;
};
function statCardsScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g);
  const cards = s.cards ?? [];
  const n = cards.length;
  const heroW = n === 1 ? 860 : 660;
  const gap = 80;
  const totalW = n * heroW + (n - 1) * gap;
  const x0 = (W - totalW) / 2 + W * 0.115;
  const cy = H * 0.36;
  const ch = 380;
  const vSeed = Math.abs([...String(g.beat.scene.sceneKey ?? "st")].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const ct = g.sceneT;
  const HOLD_KEYS = /* @__PURE__ */ new Set(["da-card", "pe-methods", "te-1014"]);
  const beatSeed = vSeed;
  const VARIANT_ORDER = ["diag", "ledger", "bridge", "hero"];
  let variant = n === 2 ? VARIANT_ORDER[beatSeed % 4] : "hero";
  if (HOLD_KEYS.has(String(g.beat.scene.sceneKey ?? "")) && variant === "ledger") variant = "hero";
  {
    let prevSame = false;
    let prevVariantPicked = null;
    outer: for (const ch2 of SCRIPT) {
      for (let bi = 0; bi < ch2.beats.length; bi++) {
        const b = ch2.beats[bi];
        if (b === g.beat) {
          for (let pj = bi - 1; pj >= 0; pj--) {
            if (String(ch2.beats[pj].scene?.sceneKey) === String(g.beat.scene.sceneKey)) {
              prevSame = true;
              const pvSeed = Math.abs([...String(g.beat.scene.sceneKey) + "|" + String(ch2.beats[pj].vo ?? "").slice(0, 32)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
              const pn = ch2.beats[pj].scene.cards?.length ?? 0;
              prevVariantPicked = pn === 2 ? VARIANT_ORDER[pvSeed % 4] : "hero";
              break outer;
            }
            break;
          }
          break outer;
        }
      }
    }
    if (prevSame && prevVariantPicked === variant) {
      variant = VARIANT_ORDER[(VARIANT_ORDER.indexOf(variant) + 1) % 4];
      if (HOLD_KEYS.has(String(g.beat.scene.sceneKey ?? "")) && variant === "ledger") variant = "hero";
    }
  }
  const entranceFam = Math.floor(hashStr(String(g.beat.scene.sceneKey ?? "")) * 3);
  const heroLabelFitRows = (() => {
    const c0 = cards[0];
    if (!c0) return 2;
    setFont(ctx, 40, 500, FONT_UI);
    return Math.max(1, wrapText(ctx, c0.label, heroW - 88, 40, 500).length);
  })();
  const heroCy = variant === "hero" ? H * 0.32 : cy;
  const heroCh = variant === "hero" ? Math.max(330, Math.min(420, 44 + (String(cards[0]?.big ?? "").length > 5 ? 170 : 218) + 72 + Math.max(0, heroLabelFitRows - 1) * 48 + 58)) : ch;
  const cardX = (i) => x0 + i * (heroW + gap) - (variant === "diag" ? i * 70 : 0);
  const cardY = (i) => heroCy + (variant === "diag" ? i * 64 : 0);
  const drawNum = (num, x, y, size, color, align) => {
    setFont(ctx, size, 800, FONT_DISPLAY);
    ctx.textAlign = align;
    ctx.fillStyle = color;
    if (num.startsWith("$")) {
      const restW = ctx.measureText(num.slice(1)).width;
      if (align === "center") {
        const total = ctx.measureText("$").width + 10 + restW;
        ctx.fillText("$", x - total / 2 + ctx.measureText("$").width / 2, y);
        ctx.fillText(num.slice(1), x - total / 2 + ctx.measureText("$").width + 10 + restW / 2, y);
      } else {
        ctx.fillText("$", x, y);
        ctx.fillText(num.slice(1), x + ctx.measureText("$").width + 10, y);
      }
    } else {
      ctx.fillText(num, x, y);
    }
  };
  if (variant === "ledger" && n === 2) {
    const rowW = W * 0.62, rowH = 210, rowX = x0 - 60, rowY0 = H * 0.3;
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
      setFont(ctx, 118, 800, FONT_DISPLAY);
      let numSz = 118;
      while (numSz > 64 && ctx.measureText(num).width > 216) {
        numSz -= 6;
        setFont(ctx, numSz, 800, FONT_DISPLAY);
      }
      drawNum(
        num,
        rowX + 60,
        ry + rowH / 2 + numSz * 0.42,
        numSz,
        c.tone === "down" ? PALETTE.downVivid : c.tone === "gold" ? PALETTE.goldDisplay : PALETTE.inkDeep,
        "left"
      );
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
      gesture: "present",
      look: 0.72,
      groundY: H * 0.72,
      pointAt: { x: rowX, y: rowY0, w: 300, h: rowH, hand: "point" }
    });
    if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
    return;
  }
  const holdItEarly = HOLD_KEYS.has(String(g.beat.scene.sceneKey ?? "")) && variant === "hero" && cards.length > 1;
  cards.forEach((c, i) => {
    if (holdItEarly && variant === "hero" && i === 1) {
      const sx2 = cardX(1), sy2 = cardY(1);
      const slotA = clamp01((ct - 500) / 500) * 0.52;
      if (slotA > 0.01) {
        ctx.save();
        ctx.globalAlpha = slotA;
        ctx.fillStyle = "rgba(7, 11, 18, 0.42)";
        roundRect(ctx, sx2 + 8, sy2 + 10, heroW - 16, heroCh - 20, 24);
        ctx.fill();
        const inset = ctx.createLinearGradient(0, sy2 + 10, 0, sy2 + 74);
        inset.addColorStop(0, "rgba(0, 0, 0, 0.30)");
        inset.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = inset;
        roundRect(ctx, sx2 + 8, sy2 + 10, heroW - 16, 64, 24);
        ctx.fill();
        ctx.restore();
      }
      return;
    }
    const st = stagger(ct, i, 220, 680);
    if (st <= 0) return;
    const sup = entranceFam === 1 ? dropSettle(ct - i * 220, 620, 20) : slideUp(ct - i * 220, 680, 42);
    const x = cardX(i);
    const y = cardY(i);
    const isHeroPlate = variant === "hero" && i === 0;
    const isAnno = variant === "hero" && i > 0;
    ctx.save();
    ctx.globalAlpha = sup.a;
    const eT = ct - i * 220;
    const dip = eT < 90 ? 14 * (eT / 90) : 0;
    const overK = clamp01((eT - 260) / 420);
    const over = 1 + 0.045 * Math.pow(1 - overK, 2) * (overK < 1 ? 1 : 0);
    ctx.translate(0, sup.dy + dip);
    ctx.translate(x + heroW / 2, y + heroCh / 2);
    ctx.scale(over, over);
    ctx.translate(-(x + heroW / 2), -(y + heroCh / 2));
    ctx.translate(x, y);
    if (variant === "diag" && i === 1) ctx.rotate(-0.046);
    if (!isAnno) card(ctx, 0, 0, heroW, heroCh, { r: 30, glow: c.tone === "gold" ? rgba(PALETTE.gold, 0.14) : void 0, reg: { x, y: y + sup.dy } });
    const barW = (entranceFam === 2 ? heroW - 88 : 120) * easeOutCubic(clamp01((ct - 400 - i * 220) / 500));
    if (!isAnno) {
      ctx.fillStyle = c.tone === "down" ? PALETTE.down : c.tone === "gold" ? PALETTE.gold : PALETTE.up;
      roundRect(ctx, 44, 44, barW, 8, 4);
      ctx.fill();
    }
    const numA = clamp01((ct - 260 - i * 220) / 520);
    const num = COUNTABLE.test(c.big) ? countBig(c.big, 0.4 + 0.6 * numA) : c.big;
    const bigSize = isHeroPlate ? c.big.length > 5 ? 170 : 218 : c.big.length > 5 ? 110 : 150;
    let heroLabelRows = 0;
    if (!isAnno) {
      drawNum(
        num,
        44,
        52 + bigSize,
        bigSize,
        c.tone === "down" ? PALETTE.downVivid : c.tone === "gold" ? PALETTE.goldDisplay : PALETTE.inkDeep,
        "left"
      );
      qcDrawValue(String(c.big), "wall-card");
      {
        setFont(ctx, bigSize, 800, FONT_DISPLAY);
        const numW = Math.min(ctx.measureText(String(num)).width + 12, heroW - 88);
        const capH = bigSize * 0.72;
        registerText(`statBig:${i}`, x + 44, y + sup.dy + 52 + bigSize - capH, numW, capH * 1.06);
      }
      setFont(ctx, 40, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const ls = wrapText(ctx, c.label, heroW - 88, 40, 500);
      heroLabelRows = ls.slice(0, 3).length;
      ls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, 44, 44 + bigSize + 72 + li * 48));
    } else {
      const noteA = clamp01((ct - 500 - i * 220) / 520);
      ctx.save();
      ctx.globalAlpha = noteA;
      card(ctx, -34, 0, 470, 292, { r: 24 });
      ctx.textAlign = "left";
      ctx.strokeStyle = rgba(PALETTE.gold, 0.65);
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(96, 44);
      ctx.stroke();
      drawNum(
        num,
        0,
        44 + 84,
        84,
        c.tone === "down" ? PALETTE.downVivid : c.tone === "gold" ? PALETTE.goldDisplay : PALETTE.inkDeep,
        "left"
      );
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      const nls = wrapText(ctx, c.label, 360, 34, 500);
      nls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, 0, 44 + 124 + li * 40));
      if (c.tag) chip(ctx, c.tag.toUpperCase(), 0, 44 + 124 + nls.slice(0, 3).length * 38 + 16, { size: 26, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45), reg: { x, y: y + sup.dy + 44 + 124 + nls.slice(0, 3).length * 38 + 16 } });
      ctx.restore();
    }
    if (c.tag && !isAnno) {
      const ta = clamp01((ct - 800 - i * 220) / 420);
      const labelBottom = 44 + bigSize + 72 + Math.max(0, heroLabelRows - 1) * 48 + 14;
      const fitsBelow = labelBottom + 44 <= heroCh - 12;
      const chipW = chipWidth(ctx, c.tag.toUpperCase(), { size: 28 });
      const fitsHeader = chipW <= heroW - 88;
      let tagY;
      let tagX;
      if (fitsBelow) {
        tagY = labelBottom;
        tagX = 44;
      } else if (fitsHeader) {
        tagY = 30;
        tagX = heroW - 44 - chipW;
      } else {
        tagY = -58;
        tagX = 44;
      }
      if (ta > 0) chip(ctx, c.tag.toUpperCase(), tagX, tagY, { size: 28, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45), alpha: ta, reg: { x: x + tagX, y: y + sup.dy + tagY } });
    }
    ctx.restore();
    const landT = 420 + i * 220;
    if (!isAnno && ct - landT > 0 && ct - landT < 700) {
      impactRing(ctx, x + heroW / 2, y + heroCh / 2, ct, ct - landT, 260, 1, PALETTE.gold);
      sparkles(ctx, x + heroW - 90, y + 120, ct, ct - landT, { count: 8, radius: 130 });
    }
  });
  if (variant === "diag" && n === 2) {
    ctx.save();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.75);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cardX(0) + heroW - 24, cardY(0) + heroCh - 26);
    ctx.quadraticCurveTo(cardX(1) - 12, cardY(1) + 34, cardX(1) + 16, cardY(1) + 56);
    ctx.stroke();
    ctx.restore();
  }
  if (variant === "bridge" && n === 2) {
    const midX = x0 + heroW + gap / 2;
    ctx.save();
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, midX - 26, heroCy + heroCh / 2 - 24, 52, 48, 12);
    ctx.fill();
    ctx.strokeStyle = "#20262F";
    ctx.lineWidth = 2;
    roundRect(ctx, midX - 26, heroCy + heroCh / 2 - 24, 52, 48, 12);
    ctx.stroke();
    ctx.strokeStyle = "#20262F";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(midX - 12, heroCy + heroCh / 2);
    ctx.lineTo(midX + 12, heroCy + heroCh / 2);
    ctx.moveTo(midX + 4, heroCy + heroCh / 2 - 8);
    ctx.lineTo(midX + 12, heroCy + heroCh / 2);
    ctx.lineTo(midX + 4, heroCy + heroCh / 2 + 8);
    ctx.stroke();
    ctx.restore();
  }
  if (n > 0) {
    const holdIt = holdItEarly;
    steward(g, x0 - 250, {
      scale: 1.8,
      gesture: s.gesture ?? "present",
      look: 0.72,
      groundY: H * 0.72,
      prop: holdIt ? "holdCard" : void 0,
      holdCardData: holdIt ? (() => {
        qcDrawValue(String(cards[1].big), "held-card");
        return { value: cards[1].big, label: cards[1].label };
      })() : void 0,
      contact: holdIt && cards.length > 1 ? void 0 : { x: x0 - 30, y: heroCy + heroCh * 0.82, hand: "fist" }
    });
  }
  heroRing(g, cardX(0) + heroW - 74, heroCy - 118, 104);
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
function barsCompareScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g);
  const bars = s.bars ?? [];
  const yMax = s.yMax ?? 100;
  const ct = g.sceneT;
  let x0 = ZONES.dataZone.x0 * W + 8;
  let chartW = Math.min(bars.length <= 3 ? W * 0.66 : W * 0.585, ZONES.dataZone.x1 * W - 40 - x0);
  assertLayout({ x: x0, y: 0, w: chartW, h: 1 }, "barsCompare chart", W);
  const fewBars = bars.length <= 2;
  const midBars = !fewBars && bars.length <= 5;
  const barTrack = fewBars ? 46 : midBars ? 38 : 34;
  const topY = fewBars ? H * 0.4 : H * 0.235;
  if (midBars) {
    x0 = W * 0.3;
    chartW = W * 0.585;
  }
  const rowH = fewBars ? 168 : Math.min(108, H * 0.505 / Math.max(1, bars.length));
  if (bars.length) {
    registerRect("bars-chart", x0 - 8, topY - 56, chartW + 16, bars.length * rowH + 56);
    declareHostContact("bars-chart");
  }
  if (s.title) title(g, String(s.title), x0, H * 0.165);
  const barDir = (g.chapterIdx ?? 0) % 2 === 1 ? -1 : 1;
  bars.forEach((b, i) => {
    const ord = barDir === 1 ? i : bars.length - 1 - i;
    const bt = ct - 500 - ord * 320;
    if (ct - 260 - ord * 320 <= 0) return;
    const p = clamp01(bt / 900);
    const y = topY + i * rowH;
    ctx.fillStyle = rgba(PALETTE.track, 0.36);
    roundRect(ctx, x0, y, chartW, barTrack, barTrack / 2);
    ctx.fill();
    let labelSize = 38;
    setFont(ctx, labelSize, 500, FONT_UI);
    while (ctx.measureText(b.label).width > chartW - 8 && labelSize > 34) {
      labelSize -= 2;
      setFont(ctx, labelSize, 500, FONT_UI);
    }
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = "left";
    ctx.fillText(b.label, x0 + 4, y - 12);
    if (bt <= 0) return;
    const growE = easeOutQuad(p);
    const bw = Math.max(8, b.value / yMax * chartW * growE);
    const col = semanticTone(b.tone).vivid;
    const grad = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
    grad.addColorStop(0, hexLerp(col, PALETTE.bgTop, 0.35));
    grad.addColorStop(1, col);
    ctx.fillStyle = grad;
    roundRect(ctx, x0, y, bw, barTrack, barTrack / 2);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
    ctx.lineWidth = 2;
    roundRect(ctx, x0, y, bw, barTrack, barTrack / 2);
    ctx.stroke();
    const va = clamp01((bt - 380) / 380);
    if (va > 0) {
      ctx.save();
      ctx.globalAlpha = va;
      setFont(ctx, 42, 800, FONT_DISPLAY);
      const label = b.big ?? `${b.value}%`;
      const lw = ctx.measureText(label).width;
      const spaceOut = x0 + chartW - bw - 24;
      const inside = spaceOut < lw + 90;
      const pctPull = (txt, px, py, al) => {
        if (!txt.endsWith("%")) {
          ctx.fillText(txt, px, py);
          return;
        }
        const digits = txt.slice(0, -1);
        const dw2 = ctx.measureText(digits).width;
        const pw2 = ctx.measureText("%").width;
        if (al === "left") {
          ctx.fillText(digits, px, py);
          ctx.fillText("%", px + dw2 - 4, py);
        } else {
          ctx.fillText("%", px, py);
          ctx.fillText(digits, px - pw2 + 4, py);
        }
      };
      if (inside) {
        ctx.fillStyle = PALETTE.inkDeep;
        ctx.textAlign = "right";
        pctPull(label, Math.min(x0 + bw - 18, x0 + chartW - 18), y + barTrack / 2 + 15, "right");
      } else {
        ctx.fillStyle = col;
        ctx.textAlign = "left";
        const vx = Math.max(x0 + bw + 20, x0 + 130);
        pctPull(label, Math.min(vx, x0 + chartW - 60 - lw), y + barTrack / 2 + 15, "left");
      }
      ctx.restore();
    }
    if (b.tag && p > 0.8) {
      ctx.save();
      ctx.globalAlpha = clamp01((bt - 780) / 300);
      setFont(ctx, 26, 600, FONT_UI);
      const tagW = chipWidth(ctx, String(b.tag).toUpperCase(), { size: 26 });
      const chipX = Math.min(x0 + chartW - 140, ZONES.dataZone.x1 * W - tagW);
      assertLayout({ x: chipX, y: y - 6, w: tagW, h: 60 }, "bars tag chip", W);
      chip(ctx, b.tag, chipX, y - 6, { size: 26, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.4) });
      ctx.restore();
    }
    const landT = 500 + ord * 320 + 480;
    if (ct - landT > 0 && ct - landT < 500) {
      microShake(t, landT, 5);
      impactRing(ctx, x0 + bw - 40, y + barTrack / 2, t, landT, 34, 1, col);
    }
  });
  ctx.strokeStyle = rgba(PALETTE.grid, 0.6);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, topY + bars.length * rowH + 8);
  ctx.lineTo(x0 + chartW, topY + bars.length * rowH + 8);
  ctx.stroke();
  if (bars.length > 0) {
    const lastY = topY + (bars.length - 1) * rowH;
    const shoulderY = H * 0.74 - 180 * 1.8;
    let touchRow = -1;
    for (let ri = bars.length - 1; ri >= 0; ri--) {
      const cy2 = topY + ri * rowH + 34;
      if (cy2 > shoulderY + 60) {
        touchRow = ri;
        break;
      }
    }
    const lastRowIdx = bars.length - 1;
    const lastCy = topY + lastRowIdx * rowH + 34;
    const punchReach = lastCy <= shoulderY + 60;
    if (punchReach) touchRow = lastRowIdx;
    const touchY = touchRow >= 0 ? topY + touchRow * rowH + 34 : lastY + 17;
    steward(g, W * 0.205, {
      scale: 1.8,
      groundY: H * 0.74,
      look: 0.72,
      walkFrom: g.sceneT < 1400 ? W * 0.06 : void 0,
      walkMs: 900,
      contact: { x: x0 + 12, y: touchY, hand: "point", ...touchRow < 0 || punchReach ? { bend: -1 } : {} }
    });
  }
  {
    const li = bars.length - 1;
    const lb = bars[li];
    const ly = topY + li * rowH;
    const capX = x0 + Math.min(chartW, lb.value / yMax * chartW);
    heroRing(g, capX, ly + barTrack / 2, 46);
  }
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
function splitNumbersScene(g) {
  const splitFam = Math.floor(hashStr(String(g.beat.scene.sceneKey ?? "")) * 3);
  const { ctx, W, H, t, s } = g;
  bg3(g);
  const stats = s.stats ?? [];
  const mode = String(s.mode ?? "vs");
  const panelW = W * 0.3, panelH = H * 0.42;
  const py = H * 0.3;
  const isPunch = mode === "vs-punch";
  const px1 = W * 0.315 - (isPunch ? 46 : 0), px2 = W * 0.655 + (isPunch ? 46 : 0);
  const midX = (px1 + panelW + px2) / 2;
  if (stats.length > 0) {
    stats.slice(0, 2).forEach((st, i) => {
      const sup = splitFam === 1 ? dropSettle(t - i * 180, 460, 20) : slideUp(t - i * 180, 420, 30);
      if (sup.a <= 0) return;
      const x = i === 0 ? px1 : px2;
      ctx.save();
      ctx.globalAlpha = sup.a * (isPunch ? 0.16 : 1);
      ctx.translate(0, sup.dy);
      if (isPunch) {
        ctx.translate(x + panelW / 2, py + panelH / 2);
        ctx.scale(0.82, 0.82);
        ctx.translate(-(x + panelW / 2), -(py + panelH / 2));
      }
      card(ctx, x, py, panelW, panelH, { r: 30, glow: st.tone === "gold" ? rgba(PALETTE.gold, 0.12) : void 0 });
      if (!isPunch) {
        setFont(ctx, 128, 800, FONT_DISPLAY);
        ctx.textAlign = "center";
        ctx.fillStyle = st.tone === "down" ? PALETTE.downVivid : st.tone === "gold" ? PALETTE.goldDisplay : PALETTE.inkDeep;
        ctx.fillText(st.big, x + panelW / 2, py + 190);
        registerText(`split:${i}`, x + 40, py + 60, panelW - 80, 150);
        setFont(ctx, 34, 500, FONT_UI);
        ctx.fillStyle = PALETTE.inkSoft;
        const ls = wrapText(ctx, st.label, panelW - 100, 34, 500);
        ls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, x + panelW / 2, py + 248 + li * 44));
      } else {
      }
      ctx.restore();
      if (!isPunch) {
        const landT = 340 + i * 180;
        if (t - landT > 0 && t - landT < 600) {
          impactRing(ctx, x + panelW / 2, py + 150, t, landT, 220, 1, st.tone === "down" ? PALETTE.down : PALETTE.gold);
          sparkles(ctx, x + panelW / 2, py + 150, t, landT, { count: 7, radius: 130 });
        }
      }
    });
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
      ctx.textAlign = "center";
      ctx.fillText("VS", midX, py + panelH / 2 + 11);
      ctx.restore();
    }
  }
  if (s.cornerNote) {
    const a = clamp01((t - 600) / 400);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      readableNote(ctx, String(s.cornerNote), midX, H * 0.225, 30, "center");
      ctx.restore();
    }
  }
  if (stats.length > 0) {
    steward(g, px1 - 205, {
      scale: 1.8,
      groundY: H * 0.72,
      look: 0.72,
      pointAt: { x: px1 + 6, y: py + panelH * 0.62, w: 150, h: 90, touch: true, hand: "point" }
    });
  }
  if (isPunch) {
    const a = clamp01((t - 200) / 450);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a * 0.3;
      ctx.fillStyle = "rgba(10,14,22,0.72)";
      roundRect(ctx, W * 0.315, H * 0.4, W * 0.37, 170, 22);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = "center";
      setFont(ctx, 88, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.inkDeep;
      ctx.fillText("The gap is the thesis.", W / 2, H * 0.475);
      setFont(ctx, 44, 600, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText("who receives is solved \u2014 who runs is not", W / 2, H * 0.555);
      ctx.restore();
      declareOnScreenHeadline("the gap is the thesis");
      if (t < 700) microShake(t, 200);
    }
  }
}
function curveScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g);
  const lines = s.lines ?? [];
  const pts = [
    [0, 71],
    [1, 69],
    [2, 63],
    [3, 50],
    [4, 44],
    [5, 31]
  ];
  const xL = W * 0.315, yT = H * 0.175, cw = W * 0.58, chh = H * 0.345;
  const p = clamp01(t / 1700);
  lineChart(ctx, {
    x: xL,
    y: yT,
    w: cw,
    h: chh,
    series: [{ name: "% complete", points: pts, tone: "down", area: true }],
    p,
    t,
    yFormat: "pct",
    showYAxis: true,
    gridLines: 6,
    // F15: committed grid
    axisScale: 1.15,
    axisWeight: 600,
    axisColor: "rgba(195,201,212,0.95)",
    xLabels: [
      // F15: the x-axis the chart never had (the completion arc the VO narrates)
      { at: 0, label: "documents", anchor: "start" },
      { at: 2, label: "titling" },
      { at: 5, label: "succession", anchor: "end" }
    ],
    emphasizeLast: true
  });
  {
    const aA = clamp01((t - 900) / 500);
    if (aA > 0) {
      ctx.save();
      ctx.globalAlpha = aA;
      ctx.textAlign = "left";
      setFont(ctx, 34, 600, FONT_UI);
      ctx.fillStyle = "rgba(195,201,212,0.9)";
      ctx.fillText("cheap documents \u2014 near-universal", xL + 8, yT + 34);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText("the protective work \u2014 collapse", xL + cw * 0.52, yT + chh * 0.52 - 18);
      ctx.restore();
    }
  }
  const seriesPx = pts.map(([xi, yi]) => ({
    x: xL + xi / 5 * cw,
    y: yT + (1 - yi / 100) * chh
  }));
  const rideT = clamp01((g.sentenceT ?? 0) / 4200) * clamp01(p * 1.2);
  if (s.title) title(g, String(s.title), W * 0.3, H * 0.155, 1100);
  const stA = clamp01((t - 800) / 500);
  if (stA > 0) {
    ctx.save();
    ctx.globalAlpha = stA;
    ctx.textAlign = "center";
    const size = lines.length >= 3 ? 52 : 60;
    lines.forEach((ln, i) => {
      setFont(ctx, size, 800, FONT_DISPLAY);
      ctx.fillStyle = i === lines.length - 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
      ctx.fillText(ln, W * 0.6, H * 0.585 + i * size * 1.18);
    });
    ctx.restore();
    declareOnScreenHeadline(lines.join(" "));
  } else {
    declareOnScreenHeadline("");
  }
  const endX = xL + cw, endY = yT + chh * 0.62;
  const ride = tracePoint(seriesPx, rideT);
  steward(g, W * 0.15, {
    scale: 1.7,
    groundY: H * 0.72,
    look: 0.72,
    walkFrom: g.sceneT < 1400 ? W * 0.04 : void 0,
    walkMs: 1100,
    // F-6.1 law (visual review): the draw-on head rides right up to 1.8×
    // past reach — the fingertip now aims at the LINE where it passes
    // inside reach (capped at the steward's envelope) instead of chasing
    // the head across the plot. Same read: he traces the descending line.
    pointAt: { x: Math.min(ride.x - 20, W * 0.15 + 235), y: ride.y - 20, w: 40, h: 40, touch: true, hand: "point" }
  });
  consumeRetentionEvents(g, {
    "accent-swap": () => impactRing(ctx, endX - 60, endY, g.t, g.t - 120, 150, 1, PALETTE.gold)
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
function pieChartScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g);
  const slices = s.slices ?? [];
  const cx = W * 0.42, cy = H * 0.46, r = H * 0.24;
  const p = clamp01(g.sceneT / 1500);
  registerRect("donut", cx - r, cy - r, r * 2, r * 2);
  if (s.title) title(g, String(s.title), W * 0.3, H * 0.165);
  pieChart(ctx, { cx, cy, r, slices, p, t, donut: s.donut, centerBig: COUNTABLE.test(String(s.centerBig ?? "")) ? countBig(String(s.centerBig), p) : s.centerBig });
  steward(g, W * 0.15, {
    scale: 1.8,
    groundY: H * 0.7,
    look: 0.72,
    walkFrom: g.sceneT < 1400 ? W * 0.02 : void 0,
    // F-S5: one walk per RUN — beats 2..n open on his mark
    walkMs: 1100,
    pointAt: { x: cx - r * 0.94, y: cy + r * 0.34, w: r * 0.2, h: r * 0.2, touch: true, hand: "point" }
  });
  heroRing(g, cx - r * 1.12, cy - r * 0.62, r * 0.42);
  const lx = W * 0.6;
  const total = slices.reduce((n, x) => n + x.value, 0);
  slices.forEach((sl, i) => {
    const la = clamp01((t - 600 - i * 340) / 420);
    if (la <= 0) return;
    const ly = H * 0.3 + i * 150;
    ctx.save();
    ctx.globalAlpha = la;
    const col = sl.tone === "gold" ? PALETTE.goldDisplay : sl.tone === "sage" ? "#6F846E" : sl.tone === "down" ? PALETTE.down : "#64708A";
    roundRect(ctx, lx, ly - 30, 26, 26, 6);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.6);
    ctx.lineWidth = 2;
    ctx.stroke();
    setFont(ctx, 56, 800, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.textAlign = "left";
    ctx.fillText(`${sl.value}%`, lx + 52, ly + 10);
    setFont(ctx, 36, 500, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const ls = wrapText(ctx, sl.label, W - 40 - (lx + 262), 36, 500);
    ls.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, lx + 262, ly - 6 + li * 42));
    ctx.restore();
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
function dotGridScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g, { vault: true });
  const total = s.total ?? 100;
  const highlight = s.highlight ?? 55;
  const p = clamp01(t / 1800);
  const capA = clamp01((t - 400) / 500);
  ctx.save();
  ctx.globalAlpha = capA;
  ctx.textAlign = "center";
  setFont(ctx, 188, 800, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDisplay;
  const shown = fmtCountUp(highlight, p, { suffix: "%" });
  const numScale = 1 + (1 - easeOutBack(clamp01((t - 300) / 620))) * 0.02;
  ctx.save();
  ctx.translate(W * 0.57, H * 0.19);
  ctx.scale(numScale, numScale);
  ctx.fillText(shown, 0, 0);
  ctx.restore();
  setFont(ctx, 44, 500, FONT_UI);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(String(s.caption ?? ""), W * 0.555, H * 0.245);
  ctx.restore();
  declareOnScreenHeadline(`${shown} ${String(s.caption ?? "")}`);
  {
    const fx = W * 0.3, fy = H * 0.315, fw = W * 0.58, fh = H * 0.4;
    registerRect(`dotField@${Math.round(fx)}`, fx, fy, fw, fh);
    const cols = 14;
    const rows = Math.ceil(total / cols);
    const cw = fw / cols, chh = fh / rows;
    const dotR = Math.min(cw, chh) * 0.26;
    const hiR = Math.min(cw, chh) * 0.36;
    const brick = (row) => (row % 2 === 1 ? cw / 2 : 0) - cw / 4;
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
      if (!isHi && appear > 0.9 && r > 6) {
        ctx.fillStyle = rgba("#0E1420", 0.72);
        roundRect(ctx, cx - r * 0.22, cy - r * 0.34, r * 0.44, r * 0.68, r * 0.2);
        ctx.fill();
      }
      if (isHi && appear > 0.9) {
        const breathe = 0.26 + 0.16 * Math.sin(t / 900 + idx * 1.7);
        ctx.strokeStyle = rgba(PALETTE.gold, breathe);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 3.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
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
      setFont(ctx, 34, 700, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = "left";
      ctx.fillText(`${highlight} of ${total} households`, fx + 68, ly);
      ctx.restore();
    }
  }
  heroRing(g, W * 0.59, H * 0.53, W * 0.2);
  steward(g, W * 0.148, {
    scale: 1.7,
    groundY: H * 0.7,
    look: 0.72,
    walkFrom: g.sceneT < 1400 ? W * 0.02 : void 0,
    // F-S5: one walk per RUN
    walkMs: 1400,
    pointAt: { x: W * 0.3 - 4, y: H * 0.3 + H * 0.46 * 0.3, w: 110, h: 70, touch: true, hand: "point" }
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
var STACK_TIERS = [
  {
    tag: "WHY",
    name: "The family constitution",
    tone: "gold",
    // REVIEW FIX SB-2: the shipped 118-char desc wrapped to 3 lines — its
    // third baseline (y+188) landed past the 182px slab bottom, printing
    // the last line into the HOW slab's seam (497s). Descs now fit TWO
    // lines inside the slab (plate carries the spine; the VO the rest).
    desc: "a moral instrument \u2014 why the wealth exists, the members\u2019 rights and duties"
  },
  {
    tag: "HOW",
    name: "The governance charter",
    tone: "up",
    desc: "the operating layer \u2014 family council, trustees, the investment committee"
  },
  {
    tag: "WHAT",
    name: "The trusts & entities",
    tone: "neutral",
    desc: "the legal instruments \u2014 the will, the trusts, the entities"
  }
];
function stackDiagramScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g, { furniture: false });
  const ct = g.sceneT;
  const tier = typeof s.tier === "number" ? s.tier : 1;
  const cw = W * 0.48;
  const cx = W * 0.3;
  const rowH = 182;
  const topY = H * 0.2;
  title(g, "What sits above the will", cx, H * 0.155);
  STACK_TIERS.forEach((tr, i) => {
    const visible = i === 0 ? true : tier >= 1;
    if (!visible) return;
    const st = stagger(ct - i * 500, 0, 0, 640);
    const sup = slideUp(Math.max(120, ct - i * 500), 640, 36);
    const y = topY + i * (rowH + 34);
    ctx.save();
    ctx.globalAlpha = sup.a;
    ctx.translate(0, sup.dy);
    const isGold = tr.tone === "gold";
    const tierFill = isGold ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.3) : i === 2 ? "#25334E" : "#2C3B58";
    plate(ctx, () => {
      roundRect(ctx, cx, y, cw, rowH, 14);
      ctx.fill();
    }, tierFill, PALETTE.bgTop, 0.3);
    ctx.strokeStyle = "rgba(32,38,47,0.85)";
    ctx.lineWidth = 2.5;
    roundRect(ctx, cx, y, cw, rowH, 14);
    ctx.stroke();
    ctx.strokeStyle = i === 0 ? rgba(PALETTE.gold, 0.65) : rgba(PALETTE.gold, 0.3);
    ctx.lineWidth = i === 0 ? 2.5 : 1.8;
    roundRect(ctx, cx, y, cw, rowH, 14);
    ctx.stroke();
    ctx.fillStyle = rgba(PALETTE.gold, 0.18);
    roundRect(ctx, cx + 28, y + 28, 96, 42, 8);
    ctx.fill();
    setFont(ctx, 26, 800, FONT_UI);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = "center";
    ctx.fillText(tr.tag, cx + 76, y + 56);
    setFont(ctx, 42, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.textAlign = "left";
    ctx.fillText(tr.name, cx + 152, y + 62);
    setFont(ctx, 32, 400, FONT_UI);
    ctx.fillStyle = rgba(PALETTE.ink, 0.82);
    const ds = wrapText(ctx, tr.desc, cw - 190, 32, 400);
    ds.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, cx + 152, y + 108 + li * 40));
    registerText(`stack:${i}`, cx + 66, y + 8, cw - 86, 158);
    ctx.restore();
    if (tier < 1 && i === 0) {
      for (const gi of [1, 2]) {
        const gy = topY + gi * (rowH + 34);
        ctx.save();
        ctx.globalAlpha = 0.44;
        roundRect(ctx, cx, gy, cw, rowH, 14);
        ctx.fillStyle = "#2C3B58";
        ctx.fill();
        ctx.strokeStyle = "rgba(32,38,47,0.85)";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
    }
    if (i < 2 && tier >= 1) {
      const fa = clamp01((ct - (i + 1) * 500) / 400);
      if (fa > 0) {
        ctx.save();
        ctx.globalAlpha = fa;
        ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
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
  if (tier === 0) {
    const da = clamp01((ct - 600) / 500);
    if (da > 0) {
      ctx.save();
      ctx.globalAlpha = da;
      const apx = W * 0.815, apy = H * 0.255, apw = 240, aph = H * 0.185;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(W * 0.82 + 6, H * 0.255 + H * 0.185 * 0.5);
      ctx.lineTo(apx - 8, H * 0.255 + H * 0.185 * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(26,35,52,0.85)";
      roundRect(ctx, apx, apy, apw, aph, 12);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = rgba(PALETTE.inkSoft, 0.35);
      ctx.lineWidth = 2;
      for (let li = 0; li < 4; li++) {
        ctx.beginPath();
        ctx.moveTo(apx + 26, apy + 58 + li * 26);
        ctx.lineTo(apx + apw - 26, apy + 58 + li * 26);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(apx + apw / 2, apy + 34, 17, 0, Math.PI * 2);
      ctx.fillStyle = rgba(PALETTE.gold, 0.28);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.goldDisplay, 0.85);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      setFont(ctx, 34, 800, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = "center";
      ctx.fillText("THE CONSTITUTION", apx + apw / 2, apy + aph - 12);
      ctx.restore();
    }
  }
  if (tier >= 1) {
    const a = clamp01((ct - 1500) / 500);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const apx = W * 0.795, apy = H * 0.315;
      const apw = Math.min(360, Math.round(ZONES.dataZone.x1 * W) - apx - 8);
      assertLayout({ x: apx, y: apy, w: apw, h: H * 0.22 }, "stack annotation", W);
      ctx.fillStyle = rgba(PALETTE.card, 0.62);
      const noteParts = ["the question every heir eventually asks", "\u2014 answered once, in writing, above the legal layer"];
      setFont(ctx, 34, 600, FONT_UI);
      const noteLines = noteParts.flatMap((pt) => wrapText(ctx, pt, apw - 24, 34, 600));
      const aph = 100 + noteLines.length * 44;
      ctx.fillStyle = rgba(PALETTE.card, 0.62);
      roundRect(ctx, apx, apy, apw, aph, 14);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.3);
      ctx.lineWidth = 2;
      roundRect(ctx, apx, apy, apw, aph, 14);
      ctx.stroke();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(apx, apy + aph * 0.55);
      ctx.lineTo(W * 0.82, H * 0.42);
      ctx.stroke();
      let qFs = 40;
      setFont(ctx, qFs, 700, FONT_DISPLAY);
      let qLines = wrapText(ctx, "\u201CWhat is this money for?\u201D", apw - 30, qFs, 700);
      while (qFs > 34 && qLines.length > 2) {
        qFs -= 2;
        setFont(ctx, qFs, 700, FONT_DISPLAY);
        qLines = wrapText(ctx, "\u201CWhat is this money for?\u201D", apw - 30, qFs, 700);
      }
      qLines = qLines.slice(0, 2);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = "center";
      qLines.forEach((ln, li) => ctx.fillText(ln, apx + apw / 2, apy + 52 + li * (qFs + 8)));
      setFont(ctx, 34, 600, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = "left";
      noteLines.forEach((ln, li) => ctx.fillText(ln, apx + 14, apy + 108 + li * 44, apw - 24));
      ctx.restore();
      declareOnScreenHeadline("what is this money for");
    }
  }
  if (tier >= 1) {
    steward(g, cx - 200, {
      scale: 1.7,
      groundY: H * 0.74,
      look: 0.72,
      contact: { x: cx - 34, y: topY + rowH + 34 + rowH * 0.5, hand: "fist" }
      // U-01: grip the slab's left edge, not its text
    });
  } else {
    steward(g, cx - 200, {
      scale: 1.7,
      groundY: H * 0.74,
      look: 0.72,
      pointAt: { x: cx, y: topY, w: cw, h: rowH, hand: "point" }
    });
  }
  consumeRetentionEvents(g, {
    "accent-swap": () => impactRing(ctx, cx + cw / 2, topY + 60, g.t, g.t - 200, 140, 1, PALETTE.gold),
    "take": () => impactRing(ctx, cx + cw / 2, topY + 60, g.t, g.t - 60, 95, 1, PALETTE.gold),
    "prop": () => impactRing(ctx, cx + cw / 2, topY + rowH * 2 + 40, g.t, g.t - 200, 120, 1, PALETTE.gold),
    "reframe": () => impactRing(ctx, cx + cw / 2, topY + 60, g.t, g.t - 200, 160, 1, PALETTE.gold)
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
function balanceScaleScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g, { furniture: false });
  const side = String(s.side ?? "left");
  const headline = String(s.headline ?? "");
  const sub = String(s.sub ?? "");
  const PAN_LABELS = ["GIFT NOW", "HOLD UNTIL DEATH"];
  const dupTitle = PAN_LABELS.some((l) => headline.trim().toUpperCase() === l);
  if (headline && !dupTitle) title(g, headline, W * 0.3, H * 0.155, 900);
  {
    const chipA = clamp01((t - 500) / 380);
    if (chipA > 0) {
      ctx.save();
      ctx.globalAlpha *= chipA;
      chip(ctx, "SAVE THIS \u2014 RUN IT WITH COUNSEL", W * 0.545, H * 0.112, { size: 30, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.32) });
      ctx.restore();
    }
  }
  const pivot = { x: W * 0.43, y: H * 0.36 };
  const armW = W * 0.21;
  const target = side === "left" ? -1 : 1;
  const tilt = springTo(0, target * 0.13, clamp01(t / 900) * 1100, 70, 9);
  const baseY = H * 0.78;
  const inkLine = "#20262F";
  const actPx = side === "left" ? -armW : armW;
  const cs = Math.cos(tilt), sn = Math.sin(tilt);
  const panEndX = pivot.x + actPx * cs;
  const panEndY = pivot.y + actPx * sn;
  const plateTopY = panEndY + 118 * cs - 60;
  const plateW = Math.max(240, Math.min(306, armW * 0.78));
  const sScale = 1.5;
  const halfBody = 78 * sScale;
  ctx.save();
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
  roundRect(ctx, pivot.x - 40, pivot.y - 18, 80, 18, 6);
  ctx.fill();
  ctx.stroke();
  heroRing(g, pivot.x, pivot.y, 130);
  registerRect("scale-instrument", pivot.x - armW - 175, pivot.y - 70, (armW + 175) * 2, baseY - pivot.y + 120);
  ctx.translate(pivot.x, pivot.y);
  ctx.rotate(tilt);
  roundRect(ctx, -armW, -9, armW * 2, 18, 9);
  ctx.fillStyle = mixHex(PALETTE.gold, PALETTE.goldDeep, 0.35);
  ctx.fill();
  ctx.strokeStyle = inkLine;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -14, 10, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.strokeStyle = inkLine;
  ctx.lineWidth = 5;
  ctx.stroke();
  const pans = [
    { x: -armW, label: "GIFT NOW", tone: "up", notes: ["freeze the value", "remove growth from the estate", "heirs keep YOUR low basis"] },
    { x: armW, label: "HOLD UNTIL DEATH", tone: "gold", notes: ["keep the step-up", "the gain is erased", "stay in the estate"] }
  ];
  pans.forEach((p, i) => {
    const active = i === 0 && side === "left" || i === 1 && side === "right";
    ctx.strokeStyle = rgba(PALETTE.gold, 0.95);
    ctx.lineWidth = 8;
    for (const dx of [-56, 0, 56]) {
      ctx.beginPath();
      ctx.moveTo(p.x + dx * 0.36, 9);
      ctx.lineTo(p.x + dx, 118);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(p.x - 74, 118);
    ctx.quadraticCurveTo(p.x, 164, p.x + 74, 118);
    ctx.closePath();
    ctx.fillStyle = active ? "rgba(228,196,126,0.85)" : "#2A3549";
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.goldDisplay : rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = active ? 8 : 5;
    ctx.stroke();
    const ingot = p.tone === "gold" ? "STEP-UP \xB7 $0 GAIN TAX" : "NO STEP-UP";
    const iw = Math.max(240, Math.min(p.tone === "gold" ? 306 : 176, armW * 0.78));
    ctx.fillStyle = "#C9A25E";
    roundRect(ctx, p.x - iw / 2, 118 - 46, iw, 40, 7);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2.4;
    roundRect(ctx, p.x - iw / 2, 118 - 46, iw, 40, 7);
    ctx.stroke();
    ctx.fillStyle = "#B3944E";
    roundRect(ctx, p.x - iw / 2 + 18, 118 - 74, iw - 36, 26, 6);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2;
    roundRect(ctx, p.x - iw / 2 + 18, 118 - 74, iw - 36, 26, 6);
    ctx.stroke();
    let ingotFs = 40;
    setFont(ctx, ingotFs, 800, FONT_UI);
    while (ingotFs > 36 && ctx.measureText(ingot).width > iw - 20) {
      ingotFs -= 1;
      setFont(ctx, ingotFs, 800, FONT_UI);
    }
    const ingotW = ctx.measureText(ingot).width + 48;
    const iwGrown = Math.max(iw, ingotW);
    ctx.fillStyle = "#C9A25E";
    roundRect(ctx, p.x - iwGrown / 2, 118 - 46, iwGrown, 40, 7);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2.4;
    roundRect(ctx, p.x - iwGrown / 2, 118 - 46, iwGrown, 40, 7);
    ctx.stroke();
    ctx.fillStyle = "#B3944E";
    roundRect(ctx, p.x - iwGrown / 2 + 18, 118 - 74, iwGrown - 36, 26, 6);
    ctx.fill();
    ctx.strokeStyle = inkLine;
    ctx.lineWidth = 2;
    roundRect(ctx, p.x - iwGrown / 2 + 18, 118 - 74, iwGrown - 36, 26, 6);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#20262F";
    ctx.fillText(ingot, p.x, 118 - 18);
    if (active) {
    }
  });
  ctx.restore();
  {
    const activeIdx = side === "left" ? 0 : 1;
    const ap = pans[activeIdx];
    const na = clamp01((t - 500) / 450);
    if (na > 0) {
      const slabW2 = 340, slabH2 = 172;
      const slabX2 = clamp(panEndX - slabW2 / 2 + (side === "left" ? 120 : -120), 24, W - slabW2 - 24);
      const slabY2 = Math.min(H - 250, plateTopY + 118 * cs + 26, 776 - slabH2);
      ctx.save();
      ctx.globalAlpha = na;
      ctx.fillStyle = rgba(PALETTE.card, 0.78);
      roundRect(ctx, slabX2, slabY2, slabW2, slabH2, 12);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
      ctx.lineWidth = 2;
      roundRect(ctx, slabX2, slabY2, slabW2, slabH2, 12);
      ctx.stroke();
      registerRect("scale-notes", slabX2, slabY2, slabW2, slabH2);
      setFont(ctx, 34, 700, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText(ap.label, slabX2 + 20, slabY2 + 42);
      setFont(ctx, 34, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ap.notes.forEach((ln, li) => ctx.fillText((li === 0 ? "" : "\xB7 ") + ln, slabX2 + 20, slabY2 + 78 + li * 30));
      ctx.restore();
    }
  }
  {
    const stanceX = side === "left" ? Math.max(halfBody + 30, panEndX - plateW / 2 - 235) : Math.min(W - halfBody - 30, panEndX + plateW / 2 + 150);
    steward(g, stanceX, {
      scale: sScale,
      groundY: H * 0.74,
      look: side === "left" ? 0.72 : -0.72,
      walkFrom: g.sceneT < 1400 ? pivot.x + actPx * 0.3 : void 0,
      // F-S5: one walk per RUN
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
        x: panEndX - plateW / 2 + plateW * 0.86,
        y: plateTopY - 6,
        w: plateW * 0.12,
        h: 18,
        touch: true,
        hand: "point"
      }
    });
  }
  void sub;
}
function stateMapScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g);
  const states = s.states ?? [];
  const caption = String(s.caption ?? "");
  title(g, "State law does not follow federal law", W * 0.295, H * 0.155, 1300);
  {
    const a = clamp01((t - 300) / 400);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      chip(ctx, caption.toUpperCase(), W * 0.295, H * 0.205, { size: 34, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.45) });
      ctx.restore();
    }
  }
  const pw = W * 0.152, gap = W * 0.02;
  const x0 = W * 0.295;
  const py = H * 0.28, ph = H * 0.36;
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
    const pPunch = clamp01((t - delay - 560) / 260);
    const punch = 1 + 0.1 * Math.pow(1 - pPunch, 2);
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
    ctx.beginPath();
    ctx.arc(x + pw / 2, py + 108, 52, 0, Math.PI * 2);
    ctx.fillStyle = rgba(PALETTE.down, 0.16);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.down, 0.75);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    setFont(ctx, 44, 800, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.textAlign = "center";
    ctx.fillText(code, x + pw / 2, py + 124);
    setFont(ctx, 36, 600, FONT_UI);
    ctx.fillStyle = PALETTE.ink;
    const ls = wrapText(ctx, rest, pw - 40, 36, 600);
    ls.slice(0, 4).forEach((ln, li) => ctx.fillText(ln, x + pw / 2, py + 224 + li * 44));
    registerText(`regime:${i}`, x + 24, py + 196, pw - 48, 168);
    ctx.restore();
    if (t - delay < 600 && t - delay > 0) {
      impactRing(ctx, x + pw / 2, py + 108, t, delay, 110, 1, PALETTE.down);
    }
  });
  {
    const a = clamp01((t - 1700) / 450);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const fed = "FEDERAL EXEMPTION 2026: $15M PER PERSON";
      let fedSize = 34;
      setFont(ctx, fedSize, 600, FONT_UI);
      while (ctx.measureText(fed).width > W * 0.34 && fedSize > 34) {
        fedSize -= 1;
        setFont(ctx, fedSize, 600, FONT_UI);
      }
      const capW = caption ? chipWidth(ctx, caption.toUpperCase(), { size: 34 }) : 0;
      const fedX = W * 0.295 + capW + 16;
      const fedW2 = ctx.measureText(fed).width + 36;
      const fedY = fedX + fedW2 > W - 40 ? H * 0.205 + 56 : H * 0.205;
      chip(ctx, fed, fedX + fedW2 > W - 40 ? W * 0.295 : fedX, fedY, { size: fedSize, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.4) });
      ctx.restore();
    }
  }
  if (minis.length) {
    const mw = W * 0.058, mgap = W * 8e-3;
    minis.forEach((st, i) => {
      const delay2 = 1400 + i * 90;
      const a2 = clamp01((t - delay2) / 320);
      if (a2 <= 0) return;
      const mx = x0 + i * (mw + mgap);
      const my = py + ph + 20;
      ctx.save();
      ctx.globalAlpha = a2 * 0.98;
      ctx.fillStyle = "rgba(26,35,52,0.85)";
      roundRect(ctx, mx, my, mw, 92, 10);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.down, 0.55);
      ctx.lineWidth = 1.8;
      roundRect(ctx, mx, my, mw, 92, 12);
      ctx.stroke();
      setFont(ctx, 40, 800, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = "center";
      ctx.fillText(String(st.code ?? String(st.label).slice(0, 2)), mx + mw / 2, my + 52);
      ctx.restore();
    });
  }
  steward(g, W * 0.15, {
    scale: 1.7,
    groundY: H * 0.72,
    look: 0.72,
    pointAt: { x: x0 + 34, y: py + ph - 150, w: 130, h: 140, touch: true, hand: "point" }
  });
  consumeRetentionEvents(g, {
    "accent-swap": () => impactRing(ctx, x0 + pw / 2, py + 108, g.t, g.t - 200, 130, 1, PALETTE.gold),
    "take": () => impactRing(ctx, x0 + pw / 2, py + 108, g.t, g.t - 200, 90, 1, PALETTE.gold),
    "prop": () => impactRing(ctx, x0 + pw / 2, py + ph - 120, g.t, g.t - 200, 110, 1, PALETTE.gold),
    "reframe": () => impactRing(ctx, x0 + pw * 2 + gap / 2, py + 108, g.t, g.t - 200, 150, 1, PALETTE.gold)
  });
  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);
}
var TRIO = [
  {
    code: "SLAT",
    name: "Spousal Lifetime Access Trust",
    // B4 (FROM TEXT WALLS TO CHIPS): the paragraph retires — the card
    // carries the acronym, the price block, and 3 word-chips restating
    // the film's own card text (no new facts; the detail lives in the VO).
    // U3 (§P0): the chips ride the 34px label floor — the strings tighten
    // to fit the pill at that register; the full sentences stay in the
    // voice and the caption band.
    chips: ["spousal gift", "access kept", "workhorse"],
    // F21: one line at the 3-col bound
    what: "One spouse gifts into an irrevocable trust; the beneficiary spouse keeps indirect access. The workhorse of married UHNW planning.",
    verdict: "no step-up on gifts",
    prices: ["no step-up on gifted assets", "divorce or death can sever access", "mirror SLATs \u2192 Estate of Grace risk"]
  },
  {
    code: "GRAT",
    name: "Grantor Retained Annuity Trust",
    chips: ["asset in", "annuity out", "growth bet"],
    // F21
    what: "Transfer an asset, take back annuity payments; growth above the \xA77520 hurdle passes gift-tax-free. A bet on outperformance.",
    verdict: "miss hurdle \u2192 a zero",
    prices: ["miss the hurdle \u2192 a zero", "death in term \u2192 snaps back into the estate", "the remainder carries no step-up"]
  },
  {
    code: "DAPT",
    name: "Domestic Asset Protection Trust",
    chips: ["AK NV SD WY", "you stay in", "creditor shield"],
    // F21
    what: "An irrevocable trust (AK \xB7 NV \xB7 SD \xB7 WY) where you stay a discretionary beneficiary \u2014 shielded from future creditors, proactively.",
    verdict: "court-dependent",
    prices: ["only as strong as the court that respects it", "In re Huber: Washington law voided an Alaska trust", "post-claim transfers \u2192 fraudulent conveyance"]
  }
];
function trioColumnsScene(g) {
  const { ctx, W, H, t, s } = g;
  bg3(g, { furniture: false });
  const col = typeof s.col === "number" ? s.col : -1;
  const isPrice = s.price === true;
  const isSummary = s.summary === true;
  const chipProp = s.chip;
  const TRIO_FLOWS = {
    // U10: flows gain a fourth THE PRICE node
    SLAT: { nodes: ["SPOUSE A", "THE TRUST", "SPOUSE B"], caption: "gift in \xB7 access preserved", short: ["A", "TRUST", "B"] },
    GRAT: { nodes: ["ASSET IN", "ANNUITY OUT", "REST TO HEIRS"], caption: "growth above the \xA77520 hurdle passes", short: ["IN", "OUT", "HEIRS"] },
    DAPT: { nodes: ["YOU", "THE TRUST", "CREDITORS BLOCKED"], caption: "discretionary \xB7 future-proofed", short: ["YOU", "TRUST", "BLOCKED"] }
  };
  const holdDur = g.d;
  const seamK = holdDur >= 12e3 ? clamp01((g.t - holdDur * 0.5) / 2400) : 0;
  const splitDx = seamK > 0 ? 12 * (1 - Math.pow(1 - seamK, 3)) : 0;
  const splitMirror = false;
  const built = col < 0 ? 3 : col + 1;
  const gap = 150;
  const boardW = built === 3 ? W * 0.62 : W * 0.62;
  const cw = (boardW - (built - 1) * gap) / built;
  const x0 = (built === 3 ? W * 0.255 : W * 0.29) + splitDx;
  const topY = H * 0.2;
  const chh = H * 0.58;
  const trioWalkMs = col === 0 ? 1e3 : 820;
  const drawTrioSteward = () => {
    if (col >= 0) {
      const colX = x0 + col * (cw + gap);
      const mark = col >= 1 ? colX - gap * 0.5 - 74 : x0 - 280;
      const walkFrom = g.sceneT < 1400 ? Math.max(120, x0 - 380) : void 0;
      const nbs = noveltyBeats(g.d, String(g.beat.scene.sceneKey));
      const verbSwaps = nbs.filter((nb) => nb.kind === "verb-swap" && g.t >= nb.at).length;
      const gestures = ["present", "pointR", "shrug"];
      steward(g, mark, {
        scale: col >= 1 ? 1.45 : 1.7,
        groundY: H * 0.72,
        // U-01: feet band clears the caption pill band
        look: 0.72,
        walkFrom: col >= 1 ? void 0 : walkFrom,
        // gutter stages enter with the beat cut — no walk through the board
        walkMs: trioWalkMs,
        gesture: gestures[Math.min(verbSwaps, 2)],
        // F-S2/F8: pointAt the ACTIVE column — the target band is the card's
        // HEADER zone only (topY+20..+86), so the touch lands beside the
        // title, never on the chip stack or body text (the iterate-1 render
        // parked the fingertip on "asset in"). Benchmark: the grip never
        // plates reading text (the block's own B1/U2 law).
        pointAt: { x: colX - 6, y: topY + 20, w: 120, h: 60, touch: true, hand: "point", enforce: true }
      });
    } else {
      steward(g, x0 - 130, {
        scale: 1.7,
        groundY: H * 0.74,
        look: 0.72,
        // REVIEW FIX CA-1 (summary aim): the shipped target covered the
        // WHOLE board (w: cw*3+gap*2) — the solved arm crossed the SLAT
        // card's chip stack in the summary frame (916s). The aim is the
        // header band of the first column, the same zone the per-column
        // beats use: the fingertip lands beside the title, never on text.
        pointAt: { x: x0, y: topY, w: 120, h: 60, hand: "point", touch: true }
      });
    }
  };
  if (col >= 0 && g.beatT < trioWalkMs) drawTrioSteward();
  TRIO.forEach((tr, i) => {
    const x = x0 + i * (cw + gap);
    const built2 = col < 0 ? isSummary || i <= 2 : i <= col;
    if (!built2) return;
    const active = i === col || isSummary;
    const prior = i < col;
    const delay = prior ? 0 : 120 + i * 220;
    const sup = slideUp(g.sceneT - delay + (col < 0 ? 600 : 0), prior ? 200 : 640, 36);
    if (sup.a <= 0) return;
    ctx.save();
    ctx.globalAlpha = sup.a * (active ? 1 : 0.45);
    ctx.translate(0, sup.dy);
    const lift = active && !isSummary ? -14 : 0;
    card(ctx, x, topY + lift, cw, chh, {
      r: 24,
      glow: active ? rgba(PALETTE.gold, 0.14) : void 0
    });
    ctx.fillStyle = active ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.34) : "rgba(46,58,84,0.5)";
    roundRect(ctx, x, topY + lift, cw, 96, 24);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, active ? 0.75 : 0.25);
    ctx.lineWidth = 2;
    roundRect(ctx, x, topY + lift, cw, 96, 24);
    ctx.stroke();
    setFont(ctx, 52, 800, FONT_DISPLAY);
    ctx.textAlign = "center";
    ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkSoft;
    ctx.fillText(tr.code, x + cw / 2, topY + lift + 66);
    setFont(ctx, 34, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkFaint;
    const nls = wrapText(ctx, tr.name, cw - 44, 34, 600);
    nls.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, x + cw / 2, topY + lift + 136 + li * 38));
    const nameRows = Math.min(2, nls.length);
    const whatY = topY + lift + 174 + nameRows * 38;
    const chipPitch = 62;
    setFont(ctx, 34, 500, FONT_UI);
    const chipTextBound = Math.max(140, cw - 88);
    const chipLines = tr.chips.map((cpt) => wrapText(ctx, cpt, chipTextBound, 34, 500).slice(0, 2));
    const chipHs = chipLines.map((ls) => ls.length > 1 ? 84 : 54);
    const chipBottom = whatY + 58 + chipHs.reduce((a, h) => a + h + 8, 0) - 8;
    const priceCardBottom = topY + lift + chh;
    const priceZoneTop = Math.max(topY + lift + 452, priceCardBottom - 170);
    const priceBeat = (isPrice || isSummary) && active && t - delay - 600 > 0;
    let visibleChipBottom = whatY + 58;
    const whatA = clamp01((t - delay - 300) / 420);
    const chipAlpha = whatA * (active || isSummary ? 1 : 0.55);
    if (chipAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = chipAlpha;
      ctx.textAlign = "left";
      setFont(ctx, 34, 700, FONT_UI);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.fillText("WHAT IT DOES", x + 28, whatY);
      let chipY = whatY + 58;
      tr.chips.forEach((cpt, ci) => {
        const ca = clamp01((t - delay - 380 - ci * 300) / 360);
        if (ca <= 0) return;
        const ls = chipLines[ci];
        const ph = chipHs[ci];
        if (priceBeat && chipY + ph > priceZoneTop - 12) return;
        ctx.save();
        ctx.globalAlpha = ca;
        setFont(ctx, 34, 500, FONT_UI);
        const pwid = Math.min(Math.max(...ls.map((l) => ctx.measureText(l).width)) + 44, cw - 28);
        const pxp = x + 24, pyp = chipY;
        ctx.fillStyle = "rgba(34,44,63,0.88)";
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
    if (!isSummary) {
      const flow = TRIO_FLOWS[tr.code];
      const cardBottom = topY + lift + chh;
      const bandBottom = isPrice ? priceZoneTop - 12 : cardBottom - 20;
      const avail = bandBottom - (chipBottom + 16);
      const band = avail;
      const bhPre = Math.min(avail >= 150 ? 120 : 84, avail - 26);
      const bandY = chipBottom + 16 + Math.max(0, (avail - bhPre - 26) / 2);
      if (flow && band >= 96) {
        const fa = clamp01((t - delay - 700) / 420);
        if (fa > 0) {
          ctx.save();
          ctx.globalAlpha = fa * (active ? 1 : 0.55) * (isPrice ? 0.45 : 1);
          const order = splitMirror ? [2, 1, 0] : [0, 1, 2];
          const inset = 24;
          const compactFlow = cw < 640;
          const priceFits = band >= 112;
          const bw = Math.max(140, Math.min(190, (cw - inset * 2) / (priceFits ? 4 : 3) - 24));
          const bh = Math.min(priceFits ? 112 : 84, band - 26);
          const midLift = -10;
          const nodePitch = (cw - inset * 2 - bw) / (priceFits ? 3 : 2);
          const nxs = order.map((oi) => x + inset + oi * nodePitch);
          const priceNx = x + inset + 3 * nodePitch;
          const ny = bandY + bh / 2;
          ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          const arrowCount = priceFits ? 3 : 2;
          for (let ai = 0; ai < arrowCount; ai++) {
            const arrowTgt = ai === 2 ? priceNx : nxs[ai + 1];
            const ax0 = nxs[ai] + bw + 8, ax1 = arrowTgt - 8;
            const ay = ny + (ai === 0 ? midLift : 0) * 0.5;
            ctx.lineWidth = 4;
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
            const nodesC = flow.short ?? flow.nodes;
            setFont(ctx, 34, 700, FONT_UI);
            ctx.textAlign = "left";
            const arrow = "\u2192";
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
            ctx.fillText("\u21B3", x + (cw - (w2 + 30)) / 2, bandY + bh / 2 + 34);
            ctx.fillStyle = PALETTE.inkSoft;
            ctx.fillText(nodesC[2], x + (cw - (w2 + 30)) / 2 + 30, bandY + bh / 2 + 34);
            ctx.restore();
          } else {
            flow.nodes.forEach((label, ni) => {
              const bx = nxs[ni];
              const by = ny - bh / 2 + (ni === 1 ? midLift : 0);
              ctx.fillStyle = ni === 1 ? "rgba(201,162,94,0.16)" : "rgba(34,44,63,0.88)";
              void priceNx;
              roundRect(ctx, bx, by, bw, bh, 10);
              ctx.fill();
              ctx.strokeStyle = ni === 1 ? "rgba(228,196,126,0.75)" : "rgba(201,162,94,0.35)";
              ctx.lineWidth = 1.8;
              ctx.stroke();
              ctx.fillStyle = PALETTE.ink;
              setFont(ctx, 30, 600, FONT_UI);
              const words = label.split(" ");
              const l1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
              const l2 = words.slice(Math.ceil(words.length / 2)).join(" ");
              let nodeFs = 30;
              while (nodeFs > 26 && Math.max(ctx.measureText(l1).width, l2 ? ctx.measureText(l2).width : 0) > bw - 14) {
                nodeFs -= 1;
                setFont(ctx, nodeFs, 600, FONT_UI);
              }
              ctx.fillText(l1, bx + bw / 2, by + bh / 2 - 8);
              if (l2) ctx.fillText(l2, bx + bw / 2, by + bh / 2 + 24);
            });
            {
              const pbx = priceNx;
              const pby = ny - bh / 2;
              ctx.fillStyle = "rgba(196,89,79,0.16)";
              roundRect(ctx, pbx, pby, bw, bh, 10);
              ctx.fill();
              ctx.strokeStyle = "rgba(227,118,107,0.7)";
              ctx.lineWidth = 1.8;
              ctx.stroke();
              setFont(ctx, 30, 700, FONT_UI);
              ctx.fillStyle = PALETTE.downVivid;
              ctx.textAlign = "center";
              ctx.fillText("THE", pbx + bw / 2, pby + bh / 2 - 8);
              ctx.fillText("PRICE", pbx + bw / 2, pby + bh / 2 + 24);
              ctx.textAlign = "left";
            }
            setFont(ctx, 34, 600, FONT_UI);
            ctx.fillStyle = PALETTE.goldInk;
            ctx.textAlign = "center";
            ctx.fillText(flow.caption, x + cw / 2, bandY + bh + 26);
            ctx.restore();
          }
        }
      }
    }
    if (isPrice || isSummary) {
      const prA = clamp01((t - delay - 600) / 420);
      if (prA > 0 && active) {
        ctx.save();
        ctx.globalAlpha = prA;
        ctx.textAlign = "left";
        const cardBottom = topY + lift + chh;
        const costY = Math.max(priceZoneTop, visibleChipBottom + 30);
        setFont(ctx, 34, 700, FONT_UI);
        ctx.fillStyle = PALETTE.downVivid;
        ctx.fillText("WHAT IT COSTS", x + 28, costY);
        const vt = tr.verdict ?? tr.prices[0];
        setFont(ctx, 34, 700, FONT_UI);
        const vBound = Math.max(120, cw - 144);
        let vls = wrapText(ctx, vt, vBound, 34, 700).slice(0, 2);
        if (vls.length === 1 && ctx.measureText(vls[0]).width > vBound && vls[0].includes("-")) {
          const hi = vls[0].indexOf("-");
          vls = [vls[0].slice(0, hi + 1), vls[0].slice(hi + 1)];
        }
        const vph = vls.length > 1 ? 88 : 56;
        const vtw = Math.max(...vls.map((l) => {
          setFont(ctx, 34, 700, FONT_UI);
          return ctx.measureText(l).width;
        }));
        const vpw = Math.min(vtw + 104, cw - 40), vpx = x + 24;
        const vpy = Math.min(costY + 34, cardBottom - 14 - vph);
        ctx.fillStyle = "rgba(64,34,42,0.85)";
        roundRect(ctx, vpx, vpy, vpw, vph, 12);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.down, 0.85);
        ctx.lineWidth = 2.2;
        roundRect(ctx, vpx, vpy, vpw, vph, 12);
        ctx.stroke();
        ctx.strokeStyle = PALETTE.down;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(vpx + 20, vpy + 20);
        ctx.lineTo(vpx + 30, vpy + 34);
        ctx.lineTo(vpx + 48, vpy + 14);
        ctx.stroke();
        ctx.fillStyle = PALETTE.ink;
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
    if (active && t - delay < 700 && t - delay > 0) {
      impactRing(ctx, x + cw / 2, topY + 48, t, delay, 150, 1, PALETTE.gold);
    }
  });
  if (col < 0 || g.beatT >= trioWalkMs) drawTrioSteward();
  if (chipProp && col === 1) {
    const a = clamp01((t - 900) / 420);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const afrText = `${chipProp.big} \u2014 ${chipProp.label}`;
      let afrSize = 30;
      setFont(ctx, afrSize, 600, FONT_UI);
      while (ctx.measureText(afrText).width > W * 0.3 && afrSize > 34) {
        afrSize -= 2;
        setFont(ctx, afrSize, 600, FONT_UI);
      }
      const afrW = ctx.measureText(afrText).width + 48;
      const afrX = Math.min(W - afrW - 40, ZONES.dataZone.x1 * W - afrW);
      assertLayout({ x: afrX, y: topY - 96, w: afrW, h: 60 }, "trio hurdle chip", W);
      chip(ctx, afrText, afrX, topY - 96, { size: afrSize, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.5) });
      ctx.restore();
    }
  }
  for (const nb of noveltyBeats(g.d, String(g.beat.scene.sceneKey))) {
    if (nb.kind !== "accent-swap" && nb.kind !== "take" && nb.kind !== "prop") continue;
    const dt = g.t - nb.at;
    if (dt > 0 && dt < 420) {
      const ax = col >= 0 ? x0 + col * (cw + gap) + cw + 28 : x0 + boardW + 28;
      impactRing(ctx, ax, topY + 90, g.t, g.t - dt, 110, 1, PALETTE.gold);
    }
  }
  if (isSummary) {
    const a = clamp01((t - 700) / 450);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      setFont(ctx, 40, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.inkDeep;
      ctx.textAlign = "center";
      ctx.fillText("Every structure buys protection with a trade-off.", W * 0.62, H * 0.165);
      ctx.restore();
      declareOnScreenHeadline("every structure buys protection with a trade-off");
    }
  }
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

// src/lib/engine/director.ts
var SCENES = {
  host: hostScene,
  twinNumbers: twinNumbersScene,
  endScreen: endScreenScene,
  commentPrompt: commentPromptScene,
  takeaways: takeawaysScene,
  statCards: statCardsScene,
  barsCompare: barsCompareScene,
  splitNumbers: splitNumbersScene,
  pieChart: pieChartScene,
  dotGrid: dotGridScene,
  stackDiagram: stackDiagramScene,
  balanceScale: balanceScaleScene,
  stateMap: stateMapScene,
  trioColumns: trioColumnsScene,
  bigText: bigTextScene,
  stampCard: stampCardScene,
  quoteCard: quoteCardScene,
  scorecard: scorecardScene,
  curve: curveScene
  // U5: the descending completion curve (da-curve)
};
var CHAPTER_TONES = [
  "neutral",
  // c0 — the cold open: steel composure
  "up",
  // c1 — the evidence (emerald)
  "gold",
  // c2 — the people problem (the human chapter)
  "up",
  // c3 — governance (structure)
  "down",
  // c4 — the technical architecture and its prices (risk)
  "neutral",
  // c5 — the review rhythm (maintenance)
  "gold",
  // c6 — the scorecard (the save moment)
  "gold"
  // c7 — the close
];
function computeGroups(tl) {
  const groups = [];
  const SCENE_CAP_MS = 9e3;
  let i = 0;
  while (i < tl.beats.length) {
    const key = tl.beats[i].beat.scene.sceneKey;
    let end = i;
    while (end + 1 < tl.beats.length && tl.beats[end + 1].beat.scene.sceneKey === key) end++;
    const noCap = tl.beats.slice(i, end + 1).some((b) => b.beat.scene.opening === true);
    const seams = [];
    for (let b = i; b <= end; b++) {
      const beat = tl.beats[b];
      seams.push(beat.startMs);
      if (beat.endMs - beat.startMs > SCENE_CAP_MS) {
        for (const s of beat.sentences.slice(1)) {
          seams.push(s.startMs);
        }
      }
    }
    const runStart = seams[0];
    const runEnd = tl.beats[end].endMs;
    if (noCap) {
      groups.push({ startMs: runStart, endMs: runEnd, beatIdx: i });
      i = end + 1;
      continue;
    }
    let gFrom = runStart;
    while (gFrom < runEnd) {
      let gTo = gFrom;
      for (let si = 0; si < seams.length; si++) {
        const cand = seams[si];
        if (cand > gFrom && cand - gFrom <= SCENE_CAP_MS) {
          gTo = cand;
        }
      }
      if (runEnd - gFrom <= SCENE_CAP_MS) {
        gTo = runEnd;
      }
      if (gTo <= gFrom) {
        gTo = seams.find((c) => c > gFrom) ?? runEnd;
      }
      groups.push({ startMs: gFrom, endMs: gTo, beatIdx: i, resplit: gFrom > runStart + 250 });
      gFrom = gTo;
    }
    i = end + 1;
  }
  for (const b of tl.beats) {
    const dur = b.endMs - b.startMs;
    if (dur > 12e3 && b.beat.scene.opening !== true) {
      logEvent(b.startMs + dur * 0.55 - 300, b.startMs + dur * 0.55 + 300, "seam-arrival-due");
    }
  }
  return groups;
}
var cachedTimeline = null;
var cachedGroups = [];
var cachedSentTl = null;
var cachedSentences = [];
function sentencesFor(tl) {
  if (cachedSentTl !== tl) {
    cachedSentences = [];
    for (const b of tl.beats) {
      for (const s of b.sentences) {
        cachedSentences.push({ lineId: s.lineId, startMs: s.startMs, endMs: s.startMs + s.audioDurMs, idx: cachedSentences.length });
      }
    }
    cachedSentTl = tl;
  }
  return cachedSentences;
}
var sceneRenderErrors = [];
function groupsFor(tl) {
  if (cachedTimeline !== tl) {
    cachedGroups = computeGroups(tl);
    cachedTimeline = tl;
  }
  return cachedGroups;
}
function groupAt(tl, tMs) {
  const gs = groupsFor(tl);
  let lo = 0;
  let hi = gs.length - 1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    const g = gs[mid];
    if (tMs < g.startMs) hi = mid - 1;
    else if (tMs >= g.endMs) lo = mid + 1;
    else return g;
  }
  return gs.length ? gs[Math.min(gs.length - 1, Math.max(0, lo))] : null;
}
var HERO_MOVES = {
  0: { scene: "twinNumbers", move: "pullback", amt: 0.14 },
  // c0 — the two numbers part as the camera retreats
  // U2/D14 (Frame Audit): the hero trucks clamp to ±55px of travel — the
  // old ±75-80px push (150/-160 amt) shoved the DAPT card's chips and the
  // bars' value numerals past the frame edge at the trucks' extremes.
  1: { scene: "barsCompare", move: "truck", amt: 110 },
  // c1 — travel down the completion curve
  2: { scene: "pieChart", move: "push", amt: 0.1 },
  // c2 — into the 60% human failure
  3: { scene: "stackDiagram", move: "pullback", amt: 0.13 },
  // c3 — the architecture breathes out
  4: { scene: "trioColumns", move: "truck", amt: -110 },
  // c4 — pan across the three structures
  5: { scene: "barsCompare", move: "push", amt: 0.09 },
  // c5 — into the review rhythm
  6: { scene: "scorecard", move: "push", amt: 0.08 },
  // c6 — lean into the scorecard
  7: { scene: "endScreen", move: "pullback", amt: 0.16 }
  // c7 — the wide farewell
};
function cameraV2(ctx, gt, groupDur, sceneType, chapterIdx, groupIdx, sceneKey, isFinalGroup = false, resplit = false) {
  const p = clamp01(gt / Math.max(1, groupDur));
  const isComparison = sceneType === "splitNumbers" || sceneType === "barsCompare" || sceneType === "trioColumns" || sceneType === "balanceScale" || sceneType === "stateMap";
  const isStat = sceneType === "statCards" || sceneType === "pieChart" || sceneType === "dotGrid" || sceneType === "stackDiagram";
  const isStatement = sceneType === "bigText" || sceneType === "stampCard" || sceneType === "scorecard";
  const isJourney = sceneType === "chartJourney" || sceneType === "chartTwin";
  let camScale;
  if (isStat) {
    const pushT = easeInOutSine(clamp01((gt - 1600) / Math.max(1, groupDur - 1600)));
    camScale = 1 + 0.06 * pushT;
  } else if (isStatement) {
    const rel = easeInOutSine(clamp01((gt - 280) / Math.max(1, groupDur - 280)));
    camScale = 0.94 + (AMP.bigTextDolly + 0.04) * rel;
  } else {
    const target = sceneType === "bigText" ? AMP.bigTextDolly : isComparison ? -0.036 : AMP.scenePush;
    const zBase = sceneType === "bigText" ? 0.9 : isComparison ? 1 : 0.93;
    camScale = zBase + target * easeInOutSine(p);
  }
  if (sceneType === "bigText" && gt > 280 && gt < 980) {
    camScale *= 1 - AMP.anticipation * Math.sin((gt - 280) / 700 * Math.PI);
  }
  const driftK = isStat ? 0.32 : isStatement ? 0.14 : 1;
  let camX = Math.sin(gt / 6100) * 52 * driftK;
  let camY = Math.cos(gt / 7600) * 30 * driftK;
  const whipDur = chapterIdx % 2 === 0 ? 240 : 380;
  const whipAmp = chapterIdx % 2 === 0 ? 0.9 : 1.12;
  if (gt < whipDur) {
    const dir = groupIdx % 2 === 0 ? 1 : -1;
    const whip = 1 - easeOutCubic(clamp01(gt / whipDur));
    const wMul = resplit ? 0.3 : 1;
    camX += dir * AMP.whipPx * whip * wMul * whipAmp;
    camY += 4 * whip * wMul * whipAmp;
  }
  const _ = chapterIdx;
  if (sceneType === "chartTwin") {
    const drawP = clamp01(gt / 2600);
    camX += (0.5 - easeOutCubic(drawP)) * 32;
  }
  const hero = HERO_MOVES[chapterIdx];
  let roll = 0;
  if (hero && hero.scene === sceneType) {
    const e = easeInOutSine(p);
    if (hero.move === "pullback") camScale -= hero.amt * e;
    else if (hero.move === "push") camScale += hero.amt * e;
    else if (hero.move === "truck") {
      camX += hero.amt * (e - 0.5);
      roll = 0.2 * (Math.PI / 180) * Math.sin(Math.PI * e);
    } else if (hero.move === "rise") camY -= hero.amt * e;
  }
  if (groupDur >= 8e3 && reactionAt(sceneKey, gt, groupDur, resplit ? 0.35 : 1) === 0) {
    const reP = clamp01((gt - groupDur * 0.5) / 2400);
    if (reP > 0) {
      const dir = groupIdx % 2 === 0 ? 1 : -1;
      const e = easeOutCubic(reP);
      camX += dir * 18 * e;
      camScale *= 1 + 8e-3 * e;
    }
  }
  if ((sceneType === "quoteCard" || sceneType === "takeaways") && reactionAt(sceneKey, gt, groupDur) === 0) {
    camScale += 0.035 * easeInOutSine(clamp01(gt / Math.max(6e3, groupDur * 0.8)));
  }
  const rP = reactionAt(sceneKey, gt, groupDur, resplit ? 0.35 : 1);
  const prX = camX, prY = camY, prS = camScale;
  if (rP > 0) {
    const spec = REACTIONS[sceneKey];
    const ampEff = sceneType === "bigText" ? Math.min(spec.amp, 0.06) : spec.amp;
    const rsCap = sceneType === "host" ? 1.18 : 1.3;
    const rs = Math.min(1 + ampEff * rP, rsCap);
    camX = camX * rs + (960 - spec.px) * (rs - 1);
    if (isStatement) camX = Math.sign(camX || 1) * Math.min(Math.abs(camX), 90);
    camY = camY * rs + (540 - spec.py) * (rs - 1);
    camScale *= rs;
  }
  let charExit = 0;
  if (groupDur > 1400 && !isFinalGroup) {
    const exitP = clamp01((gt - (groupDur - 420)) / 420);
    const exitStyle = resplit ? 2 : (groupIdx % 4 + 4) % 4;
    if (exitP > 0) {
      const e = Math.pow(exitP, 1.5);
      if (exitStyle === 0) {
        if (sceneType === "host") {
          camX -= 26 * easeInQuad(exitP);
          camScale *= 1 - 0.012 * exitP;
        } else {
          camY -= 34 * e;
          camScale *= 1 - 0.015 * e;
        }
      } else if (exitStyle === 1) {
        camX -= 26 * easeInQuad(exitP);
        camScale *= 1 - 0.012 * exitP;
      }
      if (exitStyle === 3) {
        charExit = sceneType === "host" && hostGroupMirrored(sceneKey, chapterIdx) ? 0 : e;
        camX -= 26 * easeInQuad(exitP);
        camScale *= 1 - 0.012 * exitP;
      }
    }
  }
  camState.exitCharP = charExit;
  if (camScale > 1.12) camScale = 1.12;
  if (groupDur > 1400) {
    const exitP0 = clamp01((gt - (groupDur - 420)) / 420);
    if (exitP0 > 0 && camScale > 1.06) {
      camScale = 1.06 + (camScale - 1.06) * (1 - exitP0);
    }
  }
  if (sceneType === "bigText" && camScale > 1.05) camScale = 1.05;
  camState.dx = camX * camScale;
  camState.dy = camY * camScale;
  camState.scale = camScale;
  guardCamState.dx = rP > 0 ? prX : camX;
  guardCamState.dy = rP > 0 ? prY : camY;
  guardCamState.scale = rP > 0 ? prS : camScale;
  ctx.translate(960 + camX, 540 + camY);
  ctx.scale(camScale, camScale);
  ctx.translate(-960, -540);
  if (roll !== 0) {
    ctx.translate(960, 540);
    ctx.rotate(roll);
    ctx.translate(-960, -540);
  }
}
function chapterEntry(ctx, W, H, gt, chapterIdx) {
  const DUR = 380;
  if (gt < 0 || gt > DUR) return;
  const p = clamp01(gt / DUR);
  const fade = 1 - p;
  const style = chapterIdx % 4;
  ctx.save();
  if (style === 0) {
    ctx.globalAlpha = 0.1 * fade;
    ctx.fillStyle = "#0E1420";
    ctx.fillRect(0, 0, W, H);
  } else if (style === 1) {
    const k = 0.12 + 0.95 * easeOutCubic(p);
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.78);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(Math.min(0.98, k), "rgba(255,255,255,0)");
    g.addColorStop(1, `rgba(255,252,244,${0.5 * fade})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (style === 2) {
    const x = easeOutCubic(p) * W;
    ctx.globalAlpha = 0.26 * fade + 0.06;
    ctx.fillStyle = "#0E1420";
    ctx.fillRect(x, 0, W - x, H);
  } else {
    kWipe(ctx, W, H, gt * 1.6, DUR * 1.6);
    ctx.globalAlpha = 0.1 * fade;
    ctx.fillStyle = "#0E1420";
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
function drawFrame(ctx, tl, tMs, opts) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const t = clamp01(tMs / Math.max(1, tl.durationMs)) * tl.durationMs;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.bgTop;
  ctx.fillRect(0, 0, W, H);
  collisionGuard.enabled = true;
  resetGuard(`t=${Math.round(t)}ms`);
  clearAnchors();
  resetFigureRegistry();
  resetOccupancy();
  resetPropLedger();
  resetPropDraws();
  resetHeadlineDedup();
  const beat = beatAt(tl, t);
  const group = groupAt(tl, t);
  if (!beat || !group) {
    ctx.restore();
    paintBg(ctx, W, H, t);
    return;
  }
  setEventClock(t);
  const gt = t - group.startMs;
  const groupDur = Math.max(1, group.endMs - group.startMs);
  const bt = t - beat.startMs;
  const beatDur = Math.max(1, beat.endMs - beat.startMs);
  {
    const sceneType = beat.beat.scene.type;
    setFrameContext({
      W,
      H,
      sceneKey: beat.beat.scene.sceneKey ?? sceneType,
      sceneType,
      family: familyOf(sceneType),
      t,
      chapter: beat.chapter
    });
  }
  const chapterTone = CHAPTER_TONES[Math.min(beat.chapter, CHAPTER_TONES.length - 1)];
  setNeutralTint(chapterTone === "neutral" ? beat.chapter === 0 ? "#5A6C8C" : "#5E7266" : "#5A6C8C");
  setWashChapter(beat.chapter);
  const wordTimes = [];
  const wordTexts = [];
  let speaking = false;
  for (const s of beat.sentences) {
    const sLocal = s.startMs - beat.startMs;
    if (bt >= sLocal - 60 && bt <= sLocal + s.audioDurMs + 200) speaking = true;
    for (const w of s.words) {
      const wt = sLocal + w.t;
      if (wt >= bt - 2e3 && wt <= bt + 400) {
        wordTimes.push(wt);
        wordTexts.push(w.w);
      }
      if (wt > bt + 400) break;
    }
  }
  const flat = sentencesFor(tl);
  let sIdx = -1;
  for (let i = 0; i < flat.length; i++) {
    if (flat[i].startMs <= t) sIdx = i;
    else break;
  }
  const activeSent = sIdx >= 0 ? flat[sIdx] : null;
  const prevSent = sIdx >= 1 ? flat[sIdx - 1] : null;
  const beatToGroup = beat.startMs - group.startMs;
  const gWordTimes = wordTimes.map((wt) => wt + beatToGroup);
  const groupFirstBeat = tl.beats[group.beatIdx];
  const sceneProps = groupFirstBeat && groupFirstBeat !== beat ? { ...groupFirstBeat.beat.scene, ...beat.beat.scene } : beat.beat.scene;
  const chFirstBeat = tl.beats.find((b) => b.chapter === beat.chapter);
  const isChapterOpen = chFirstBeat ? group.beatIdx === tl.beats.indexOf(chFirstBeat) : false;
  const openBoost = isChapterOpen && bt < 620 ? 240 : bt < 260 ? 120 : 0;
  const g = {
    ctx,
    W,
    H,
    absT: t,
    beatT: bt + openBoost,
    // B18 (Visual Quality Audit — ENTRANCES STILL ON-SCREEN AT MID-SCENE):
    // the scene clock IS the beat clock now. The old g.t (= sceneT) reset
    // at every 12s-cap re-split (traced: 5738 -> 14 mid-beat), so every
    // entrance keyed on it RE-RAN mid-scene — the pie legend ghosted at
    // 55% of its beat, the +44% bar a stub at 55%, pills re-landing over
    // chart titles. beatT (t - beat.startMs) runs the whole scene run
    // continuously (traced 238 -> 13738 without a reset): entrances fire
    // ONCE, loops never snap. sceneT stays for the few callers that
    // genuinely want the re-split-local clock.
    t: bt + openBoost,
    sceneT: bt + openBoost + (beat.startMs - tl.beats[group.beatIdx].startMs),
    d: groupDur,
    p: clamp01(gt / groupDur),
    beatP: clamp01(bt / beatDur),
    beatDurMs: beatDur,
    // U7: the beat's own duration — scene drawers key seamArrival on it (the group clock resets at resplits)
    s: sceneProps,
    beat: beat.beat,
    speaking,
    wordTimes,
    wordTexts,
    gWordTimes,
    sentenceId: activeSent?.lineId,
    prevSentenceId: prevSent?.lineId,
    sentenceT: activeSent !== null ? t - activeSent.startMs : void 0,
    sentenceDurMs: activeSent ? activeSent.endMs - activeSent.startMs : void 0,
    // U2 (visual review): per-sentence + per-beat seeds for the gesture bank
    sentenceIdx: activeSent ? activeSent.idx : void 0,
    beatIndex: beat.beatIndex,
    channelName: opts.channelName,
    nextVideoTitle: opts.nextVideoTitle,
    // 100-JUDGE PANEL / Phase 4 item 4.3: the beat's chapter index — the
    // value-plane rotation's key (theme.valuePlaneFor(g.chapterIdx)).
    chapterIdx: beat.chapter
  };
  const sx = W / 1920;
  const sy = H / 1080;
  ctx.save();
  ctx.scale(sx, sy);
  const allGroups = groupsFor(tl);
  const groupIdx = allGroups.indexOf(group);
  cameraV2(
    ctx,
    gt,
    groupDur,
    beat.beat.scene.type,
    beat.chapter,
    groupIdx,
    beat.beat.scene.sceneKey,
    groupIdx === allGroups.length - 1,
    group.resplit === true
  );
  const punchAmp = beat.beat.scene.type === "bigText" || beat.beat.scene.type === "stampCard" ? HERO.punch : AMP.cutPunch;
  const punch = scalePunch(gt, 200, punchAmp);
  if (punch !== 1) {
    ctx.translate(960, 540);
    ctx.scale(punch, punch);
    ctx.translate(-960, -540);
  }
  const drawer = SCENES[beat.beat.scene.type] ?? hostScene;
  const slamGhost = (beat.beat.scene.type === "bigText" || beat.beat.scene.type === "stampCard") && gt < 66 ? Math.sin(gt / 66 * Math.PI) : 0;
  if (slamGhost > 0.02) {
    const gEnabled = collisionGuard.enabled;
    collisionGuard.enabled = false;
    ctx.save();
    ctx.globalAlpha = 0.45 * slamGhost;
    const gx = (groupIdx % 2 === 0 ? 1 : -1) * 10 * slamGhost;
    ctx.translate(gx, 0);
    try {
      g.chapterTone = chapterTone;
      drawer(g);
    } catch {
    }
    ctx.restore();
    collisionGuard.enabled = gEnabled;
  }
  setRoomFamily(null);
  setRoomLook("studio");
  qcFrameBegin(String(beat.beat.scene.sceneKey), t);
  try {
    g.chapterTone = chapterTone;
    drawer(g);
    qcFrameEnd();
  } catch (err) {
    const sceneId = `ch${beat.chapter + 1}\xB7${beat.beat.scene.type}@${(t / 1e3).toFixed(1)}s`;
    if (!sceneRenderErrors.some((e) => e.scene === sceneId)) {
      const msg = err instanceof Error ? err.message : String(err);
      sceneRenderErrors.push({ scene: sceneId, message: msg });
      console.warn(`[director] scene render error (${sceneId}):`, msg);
    }
    paintBg(ctx, 1920, 1080, gt, chapterTone);
  }
  {
    const kind = emitterKindFor(beat.beat.scene.type);
    if (kind !== "none") {
      drawParticles(ctx, 1920, 1080, t, kind, beat.chapter * 13 + 7);
    }
  }
  {
    const firstBeatOfChapter = tl.beats.find((b) => b.chapter === beat.chapter);
    if (firstBeatOfChapter && beat.beatIndex === firstBeatOfChapter.beatIndex) {
      chapterAccent(ctx, 1920, 1080, t, chapterTone);
    }
  }
  ctx.restore();
  const chromeA = registeredAreaFraction(1920, 1080) < 0.18 ? 0.5 : 1;
  if (process.env.BTD_QA) {
    const fam = familyOf(beat.beat.scene.type);
    const frac = registeredAreaFraction(1920, 1080);
    const floor = fam === "host" ? 0.1 : 0.18;
    if (frac < floor) {
      console.warn(`[occupancy] ${beat.beat.scene.type} @${Math.round(t)}ms registered ${(frac * 100).toFixed(1)}% < ${Math.round(floor * 100)}% floor (${fam})`);
    }
  }
  {
    const rf = getRoomFamily();
    if (rf) {
      ctx.save();
      if (chromeA < 1) ctx.globalAlpha = chromeA;
      drawRoomRail(ctx, 1920, 1080, rf, opts.channelName);
      drawChapterRoom(ctx, 1920, 1080, rf);
      ctx.restore();
    }
  }
  let reactionNow = 0;
  {
    const rP = reactionAt(beat.beat.scene.sceneKey, gt, groupDur, group.resplit ? 0.35 : 1);
    if (rP > 0.04) {
      const spec = REACTIONS[beat.beat.scene.sceneKey];
      const sc = camState.scale;
      const camXs = camState.dx / sc;
      const camYs = camState.dy / sc;
      const px = spec?.px ?? 960;
      const py = (spec?.py ?? 540) - 140;
      const cx = sx * (960 + camXs + sc * (px - 960));
      const cy = sy * (540 + camYs + sc * (py - 540));
      const k = sc * sx;
      if (beat.beat.scene.type !== "bigText") {
        dofPass(ctx, W, H, rP * 0.8, { x: cx, y: cy, r: 420 * (W / 1920) * k });
      }
      const veil2 = ctx.createRadialGradient(cx, cy, 340 * (W / 1920) * k, cx, cy, 1250 * (W / 1920) * k);
      veil2.addColorStop(0, "rgba(255,255,255,0)");
      veil2.addColorStop(1, rgba("#F2E9D4", 0.16 * rP));
      ctx.fillStyle = veil2;
      ctx.fillRect(0, 0, W, H);
    }
    reactionNow = rP;
  }
  {
    const groups = groupsFor(tl);
    const gIdx = groups.indexOf(group);
    const isChapterBoundary = gIdx === groups.length - 1 || groups[gIdx + 1]?.beatIdx !== void 0 ? (() => {
      const nextG = groups[gIdx + 1];
      const nextBeat = tl.beats[nextG?.beatIdx ?? 0];
      return nextBeat ? nextBeat.chapter !== beat.chapter : true;
    })() : true;
    const exitStyle = group.resplit ? 2 : (gIdx % 4 + 4) % 4;
    let white = 0;
    if (groupDur > 1400) {
      const exitP = clamp01((gt - (groupDur - 420)) / 420);
      const reactive = reactionNow > 0.04;
      const veilCap = familyOf(beat.beat.scene.type) === "data" ? 0.12 : 0.5;
      const cap = reactive ? 0 : isChapterBoundary ? exitStyle === 0 ? veilCap : 0.22 : exitStyle === 2 ? 0.22 : 0;
      white = Math.max(white, cap * Math.pow(exitP, 1.6));
      if (exitStyle === 2 && exitP > 0 && !reactive) {
        kWipe(ctx, W, H, exitP * 420 * 1.6, 672);
      }
    }
    const enterP = clamp01(gt / 140);
    white = Math.max(white, 0.022 * (1 - enterP));
    if (white > 4e-3) {
      ctx.save();
      ctx.globalAlpha = white;
      ctx.fillStyle = "#0E1420";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }
  {
    const firstBeatOfChapter = tl.beats.find((b) => b.chapter === beat.chapter);
    if (firstBeatOfChapter && group.beatIdx === tl.beats.indexOf(firstBeatOfChapter)) {
      chapterEntry(ctx, W, H, gt, beat.chapter);
    }
  }
  if (collisionGuard.enabled) setGuardCamera(guardCamState.dx, guardCamState.dy, guardCamState.scale);
  camState.cardVeil = 0;
  for (const cc of tl.chapterCards) {
    if (t >= cc.startMs && t < cc.endMs) {
      logEvent(cc.startMs - t, cc.endMs - t, "chapterCard");
      setGuardOverlay(true);
      camState.cardVeil = clamp01((cc.endMs - t) / 600);
      const cct = t - cc.startMs;
      const overall = clamp01(t / tl.durationMs);
      const veilA = clamp01(cct / 260) * clamp01((cc.endMs - t) / 380);
      if (veilA > 0.01) {
        ctx.save();
        ctx.globalAlpha = veilA;
        ctx.fillStyle = "#0E1420";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      kWipe(ctx, W, H, cct);
      drawChapterCard(ctx, W, H, cct, cc.endMs - cc.startMs, cc.index + 1, cc.title, overall, tl.chapters.length, CHAPTER_TONES[Math.min(cc.chapter, CHAPTER_TONES.length - 1)]);
    }
  }
  const chIdx = tl.chapters.findIndex((c) => t >= c.startMs && t < c.endMs);
  if (chIdx >= 0) {
    const chT = t - tl.chapters[chIdx].startMs;
    const inCard = tl.chapterCards.some((c) => t >= c.startMs && t < c.endMs);
    if (!inCard && chT < 5e3 && chIdx > 0) {
      if (chromeA < 1) {
        ctx.save();
        ctx.globalAlpha = chromeA;
        drawChapterLabel(ctx, W, tl.chapters[chIdx].title, chT);
        ctx.restore();
      } else {
        drawChapterLabel(ctx, W, tl.chapters[chIdx].title, chT);
      }
    }
  }
  const isHostScene = beat.beat.scene.type === "host";
  const isCenteredStatement = beat.beat.scene.type === "bigText" && Array.isArray(beat.beat.scene.lines) && beat.beat.scene.lines.length <= 2 && bigTextCentered(String(beat.beat.scene.sceneKey ?? ""));
  const isOneRowScene = isHostScene || beat.beat.scene.type === "splitNumbers" || beat.beat.scene.type === "endScreen" || beat.beat.scene.type === "twinNumbers" || beat.beat.scene.type === "scorecard" || isCenteredStatement;
  const isStatementType = beat.beat.scene.type === "bigText" || beat.beat.scene.type === "stampCard" || beat.beat.scene.type === "scorecard";
  const isDataScene = !isHostScene && !isStatementType && [
    "statCards",
    "barsCompare",
    "splitNumbers",
    "pieChart",
    "dotGrid",
    "stackDiagram",
    "balanceScale",
    "stateMap",
    "trioColumns"
  ].includes(beat.beat.scene.type);
  const inCardNow = tl.chapterCards.some((c) => t >= c.startMs && t < c.endMs);
  if (beat.beat.scene.type !== "endScreen" && !inCardNow) drawCaptions(ctx, W, H, t, tl.captionLines, {
    mode: opts.captions,
    maxRows: isOneRowScene || isDataScene ? 1 : 2,
    maxWords: isOneRowScene ? 5 : 6,
    // S9: quieter windows
    // PHASE-0 (§7-D2): the 16:9 path opts into the caption-vs-headline
    // dedup — while a scene's serif headline is on screen, the karaoke
    // pill stands down for windows that repeat its words.
    dedup: true
  });
  if (opts.watermark) {
    if (chromeA < 1) {
      ctx.save();
      ctx.globalAlpha = chromeA;
      drawWatermark(ctx, W, opts.channelName);
      ctx.restore();
    } else {
      drawWatermark(ctx, W, opts.channelName);
    }
  }
  if (opts.progressBar) {
    const fracs = tl.chapters.slice(1).map((c) => c.startMs / tl.durationMs);
    if (chromeA < 1) {
      ctx.save();
      ctx.globalAlpha = chromeA;
      drawProgressBar(ctx, W, H, t / tl.durationMs, fracs);
      ctx.restore();
    } else {
      drawProgressBar(ctx, W, H, t / tl.durationMs, fracs);
    }
  }
  if (collisionGuard.enabled) {
    collectViolations();
    for (const v of collisionGuard.violations.slice(0, 4)) {
      logEvent(t - 10, t + 30, `layout:${v.kind}:${v.id}@${Math.round(v.depth)}px`);
    }
  }
  {
    const sceneType = beat.beat.scene.type;
    const grainAlpha = [
      "host",
      "twinNumbers",
      "takeaways",
      "endScreen",
      "commentPrompt",
      "stampCard",
      "quoteCard"
    ].includes(sceneType) ? 0.28 : sceneType === "bigText" || sceneType === "scorecard" ? 0.32 : 0.22;
    drawGrain(ctx, W, H, grainAlpha, t);
  }
  lightVignette(ctx, W, H, [0, 1, 4, 5, 6, 7].includes(beat.chapter) ? 0.1 : 0.14);
  const fadeOut = clamp01((t - (tl.durationMs - 1100)) / 1100);
  const veil = fadeOut;
  if (veil > 1e-3) {
    ctx.fillStyle = rgba("#0E1420", veil * 0.3);
    ctx.fillRect(0, 0, W, H);
  }
  {
    const lockA = clamp01((t - 1200) / 420) * (1 - clamp01((t - 3800) / 600));
    if (lockA > 0.01) {
      const drop = (1 - easeOutCubic(clamp01((t - 1200) / 420))) * -26;
      ctx.save();
      ctx.globalAlpha = lockA * 0.92;
      ctx.translate(0, drop);
      const bx0 = W * 0.075, by0 = H * 0.155;
      drawK3D(ctx, bx0, by0, 64, 1, 0, false);
      ctx.strokeStyle = rgba("#C9A25E", 0.8);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx0 + 52, by0 - 26);
      ctx.lineTo(bx0 + 52, by0 + 30);
      ctx.stroke();
      ctx.fillStyle = "#EFE8D8";
      ctx.font = "700 26px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("BEYOND", bx0 + 68, by0 - 12);
      ctx.fillStyle = "#C9A25E";
      ctx.fillText("THE DOCUMENT", bx0 + 68, by0 + 18);
      ctx.restore();
    }
  }
  ctx.restore();
}
function drawIdleFrame(ctx, tMs, channelName) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const sx = W / 1920;
  const sy = H / 1080;
  camState.dx = 0;
  camState.dy = 0;
  camState.scale = 1;
  ctx.save();
  ctx.scale(sx, sy);
  paintBg(ctx, 1920, 1080, tMs);
  ctx.restore();
  ctx.save();
  ctx.scale(sx, sy);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 76px ${FONT_DISPLAY}`;
  ctx.fillText("Why Wealthy Estate Plans Are Unfinished", 960, 420);
  ctx.font = `600 40px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText("67% confident \xB7 53% unfinished \u2014 the BNY data, both sides", 960, 500);
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.font = `600 30px ${FONT_UI}`;
  ctx.fillText(channelName.toUpperCase() + " \xB7 VIDEO STUDIO", 960, 940);
  ctx.restore();
  void H;
  void W;
  void easeOutCubic;
}

// src/lib/engine/score.ts
var SR_BGM = 24e3;
var BPM = 66;
var BEAT = 60 / BPM;
var BAR = BEAT * 4;
var LOOP_BARS = 4;
var LOOP_DUR = BAR * LOOP_BARS;
var LOOP_LEN = Math.round(LOOP_DUR * SR_BGM);
var NOTE_VALUES = {
  C: 0,
  "C#": 1,
  D: 2,
  "D#": 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  "G#": 8,
  A: 9,
  "A#": 10,
  B: 11
};
function midiOf(note) {
  const m = note.match(/^([A-G]#?)(-?\d)$/);
  if (!m) return 60;
  return NOTE_VALUES[m[1]] + (Number(m[2]) + 1) * 12;
}
var CHORDS = {
  Dm9: { root: "D3", notes: ["D3", "F3", "A3", "E4", "C5"] },
  Gm9: { root: "G3", notes: ["G3", "Bb3", "D4", "F4", "A4"] },
  Bbmaj7: { root: "Bb2", notes: ["Bb2", "D3", "F3", "A3", "D4"] },
  Fmaj9: { root: "F3", notes: ["F3", "A3", "C4", "E4", "G4"] },
  C9: { root: "C3", notes: ["C3", "E3", "G3", "Bb3", "D4"] },
  A7: { root: "A2", notes: ["A2", "C#4", "E4", "G4", "A3"] }
};
var PROGRESSIONS = {
  overture: ["Dm9", "Bbmaj7", "Fmaj9", "Gm9"],
  evidence: ["Gm9", "Dm9", "Bbmaj7", "Fmaj9"],
  gravity: ["Dm9", "A7", "Bbmaj7", "Gm9"],
  insight: ["Bbmaj7", "Fmaj9", "Gm9", "Dm9"],
  aspire: ["Fmaj9", "C9", "Dm9", "Bbmaj7"],
  legacy: ["Dm9", "Bbmaj7", "Gm9", "Dm9"]
};
var CHAPTER_MOODS = [
  "overture",
  "evidence",
  "gravity",
  "insight",
  "gravity",
  "evidence",
  "aspire",
  "legacy"
];
function levelFor(mood, vol) {
  const base2 = 0.5 * vol;
  switch (mood) {
    case "overture":
      return base2 * 0.72;
    case "gravity":
      return base2 * 0.62;
    case "insight":
      return base2 * 0.8;
    case "evidence":
      return base2 * 0.85;
    case "aspire":
      return base2 * 0.95;
    case "legacy":
      return base2 * 0.85;
  }
}
var DRUM_KEYS = {
  shaker: 42,
  // Closed Hi-Hat
  kick: 36
  // Bass Drum 1
};
function moodScore(mood, variant) {
  const notes = [];
  const rng = seededRandom(variant * 977 + mood.length * 131 + 17);
  const prog = PROGRESSIONS[mood];
  const eighth = BEAT * 0.5;
  const NOISE_DRAWS_PER_HIT = Math.round(0.12 * SR_BGM);
  const burnShakerNoise = (hits) => {
    for (let h = 0; h < hits; h++) for (let i = 0; i < NOISE_DRAWS_PER_HIT; i++) rng();
  };
  for (let bar = 0; bar < LOOP_BARS; bar++) {
    const barT = bar * BAR;
    const chordName = prog[bar % 4];
    const chord = CHORDS[chordName];
    chord.notes.forEach((n) => {
      notes.push({ voice: "pad", midi: midiOf(n), startSec: barT, durSec: BAR * 1.02, vel: 0.3, pan: 0 });
    });
    notes.push({ voice: "bass", midi: midiOf(chord.root), startSec: barT, durSec: BAR * 0.46, vel: 0.4, pan: 0 });
    notes.push({ voice: "bass", midi: midiOf(chord.root), startSec: barT + BAR * 0.5, durSec: BAR * 0.42, vel: 0.3, pan: 0 });
    if (mood === "evidence" || mood === "aspire") {
      notes.push({ voice: "kick", midi: DRUM_KEYS.kick, startSec: barT, durSec: 0.3, vel: 0.3, pan: 0 });
      for (let e = 0; e < 4; e++) {
        const accent = e % 2 === 0 ? 0.7 : 0.42;
        notes.push({ voice: "shaker", midi: DRUM_KEYS.shaker, startSec: barT + e * BEAT, durSec: 0.12, vel: 0.26 * accent, pan: 0 });
      }
      burnShakerNoise(4);
    }
    const arpNotes = [...chord.notes.slice(1), chord.notes[1]];
    const density = mood === "gravity" ? 0.42 : mood === "overture" ? 0.55 : mood === "legacy" ? 0.5 : mood === "insight" ? 0.68 : 0.85;
    for (let step = 0; step < 8; step++) {
      if (rng() < density) {
        const ni = (step + bar + variant) % arpNotes.length;
        let note = arpNotes[ni];
        if (rng() < 0.12) {
          note = note.replace(/(\d)$/, (d) => String(Number(d) + 1));
        }
        const swing = (rng() - 0.5) * 0.03;
        const vel = 0.4 + rng() * 0.24;
        const pan = (rng() - 0.5) * 1;
        const startSec = Math.max(0, barT + step * eighth + swing);
        notes.push({ voice: "harp", midi: midiOf(note), startSec, durSec: 1.8, vel, pan });
      }
    }
  }
  return notes;
}
function scaledScore(mood, variant, vol) {
  const lv = levelFor(mood, vol);
  return moodScore(mood, variant).map((n) => ({ ...n, vel: n.vel * lv }));
}
var THEME_BARS = 8;
var THEME_DUR = BAR * THEME_BARS;
var THEME_PROGRESSION = ["Dm9", "Bbmaj7", "Fmaj9", "Gm9", "Dm9", "Bbmaj7", "C9", "Dm9"];
var THEME_MELODY = [
  // phrase 1 — the seal-motif quote, calm: F4 … C5
  [65, 0, 0, 2, 0.46, -0.15],
  [72, 0, 2, 2, 0.42, 0.2],
  // phrase 1 answer — the motif's rise: A4 → D5 (the "stamp" lands)
  [69, 1, 0, 1.5, 0.46, 0.1],
  [74, 1, 1.5, 2.5, 0.5, 0],
  // phrase 2 — falling over Bbmaj7: F5? no — D5 C5 A4
  [74, 2, 0, 1, 0.4, 0.1],
  [72, 2, 1, 1, 0.38, -0.1],
  [69, 2, 2, 2, 0.42, 0],
  // over Gm9: G4 A4 Bb4
  [67, 3, 0, 2, 0.4, -0.2],
  [69, 3, 2, 1, 0.38, 0.1],
  [70, 3, 3, 1, 0.38, 0.2],
  // phrase 3 — the question returns over Dm9: F4 … C5 again, a step higher
  [65, 4, 0, 2, 0.44, -0.1],
  [72, 4, 2, 1, 0.4, 0.2],
  [74, 4, 3, 1, 0.42, 0],
  // settles: D5 C5
  [74, 5, 0, 2, 0.44, 0.1],
  [72, 5, 2, 2, 0.38, -0.2],
  // phrase 4 — the walk home over C9: G4 … A4 C5
  [67, 6, 0, 2, 0.42, 0],
  [69, 6, 2, 0.5, 0.36, 0.2],
  [72, 6, 2.5, 0.5, 0.38, 0.25],
  // resolution — D5 held over Dm9 (the tonic, the seal fully landed)
  [74, 7, 0, 4, 0.52, 0]
];
function themeScore(bars = THEME_BARS) {
  const notes = [];
  const nBars = Math.max(1, Math.min(THEME_BARS, bars));
  for (let bar = 0; bar < nBars; bar++) {
    const barT = bar * BAR;
    const chord = CHORDS[THEME_PROGRESSION[bar]];
    chord.notes.forEach((n) => {
      notes.push({ voice: "pad", midi: midiOf(n), startSec: barT, durSec: BAR * 1.02, vel: 0.1, pan: 0 });
    });
    notes.push({ voice: "bass", midi: midiOf(chord.root), startSec: barT, durSec: BAR * 0.92, vel: 0.18, pan: 0 });
    if (bar >= 4) {
      notes.push({ voice: "shaker", midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 1.5, durSec: 0.12, vel: 0.16, pan: 0 });
      notes.push({ voice: "shaker", midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 3.5, durSec: 0.12, vel: 0.11, pan: 0 });
    }
  }
  for (const [midi, bar, beat, durBeats, vel, pan] of THEME_MELODY) {
    const startSec = bar * BAR + beat * BEAT;
    if (startSec >= nBars * BAR - 0.05) continue;
    notes.push({ voice: "harp", midi, startSec, durSec: durBeats * BEAT * 1.1, vel, pan });
  }
  return notes;
}
function themeCoda() {
  return themeScore(THEME_BARS).filter((n) => n.startSec >= 7 * BAR - 0.05).map((n) => ({ ...n, startSec: n.startSec - 7 * BAR }));
}

// src/lib/engine/beds.ts
function decodeWavPcm16(bytes2) {
  const view2 = bytes2;
  const tag = (o2) => String.fromCharCode(view2[o2], view2[o2 + 1], view2[o2 + 2], view2[o2 + 3]);
  if (bytes2.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
  let o = 12;
  let fmt = null;
  let dataStart = -1;
  let dataSize = 0;
  while (o + 8 <= bytes2.length) {
    const id = tag(o);
    const size = view2[o + 4] | view2[o + 5] << 8 | view2[o + 6] << 16 | view2[o + 7] << 24;
    const body = o + 8;
    if (id === "fmt " && body + 16 <= bytes2.length) {
      const channels2 = view2[body + 2] | view2[body + 3] << 8;
      const sampleRate = (view2[body + 4] | view2[body + 5] << 8 | view2[body + 6] << 16 | view2[body + 7] << 24) >>> 0;
      const bits = view2[body + 14] | view2[body + 15] << 8;
      fmt = { channels: channels2, sampleRate, bits };
    } else if (id === "data") {
      dataStart = body;
      dataSize = Math.min(size, bytes2.length - body);
    }
    o = body + size + (size & 1);
  }
  if (!fmt || dataStart < 0 || fmt.bits !== 16) return null;
  const channels = Math.max(1, fmt.channels);
  const frames = Math.floor(dataSize / 2 / channels);
  const L = new Float32Array(frames);
  const R = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    const l = (view2[dataStart + i * channels * 2] | view2[dataStart + i * channels * 2 + 1] << 8) << 16 >> 16;
    L[i] = l / 32768;
    if (channels >= 2) {
      const r = (view2[dataStart + i * channels * 2 + 2] | view2[dataStart + i * channels * 2 + 3] << 8) << 16 >> 16;
      R[i] = r / 32768;
    } else {
      R[i] = L[i];
    }
  }
  if (fmt.sampleRate !== SR_BGM && fmt.sampleRate > 0) {
    const ratio = fmt.sampleRate / SR_BGM;
    const outN = Math.max(1, Math.floor(frames / ratio));
    const oL = new Float32Array(outN);
    const oR = new Float32Array(outN);
    for (let i = 0; i < outN; i++) {
      const p = i * ratio;
      const p0 = Math.min(frames - 1, p | 0);
      const p1 = Math.min(frames - 1, p0 + 1);
      const f = p - p0;
      oL[i] = L[p0] + (L[p1] - L[p0]) * f;
      oR[i] = R[p0] + (R[p1] - R[p0]) * f;
    }
    return { L: oL, R: oR, sampleRate: SR_BGM };
  }
  return { L, R, sampleRate: fmt.sampleRate };
}
var bedLoader = null;
var bedCache = null;
var defaultLoader = async (name) => {
  try {
    const res = await fetch(`beds/${name}.wav`);
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
};
async function loadBedLoops(names) {
  if (!bedCache) bedCache = /* @__PURE__ */ new Map();
  const loader = bedLoader ?? defaultLoader;
  let any = false;
  for (const name of names) {
    if (bedCache.has(name)) {
      if (bedCache.get(name)) any = true;
      continue;
    }
    const bytes2 = await loader(name);
    if (!bytes2) {
      bedCache.set(name, null);
      continue;
    }
    const decoded = decodeWavPcm16(bytes2);
    if (!decoded || decoded.L.length < LOOP_LEN / 2) {
      bedCache.set(name, null);
      continue;
    }
    const L = new Float32Array(LOOP_LEN);
    const R = new Float32Array(LOOP_LEN);
    L.set(decoded.L.subarray(0, Math.min(LOOP_LEN, decoded.L.length)));
    R.set(decoded.R.subarray(0, Math.min(LOOP_LEN, decoded.R.length)));
    bedCache.set(name, { L, R });
    any = true;
  }
  return any ? bedCache : null;
}

// src/lib/engine/audio.ts
var BED_REF_VOL = 0.55;
var BED_BUS_LIFT_DB = 14;
var BED_BUS_LIFT = Math.pow(10, BED_BUS_LIFT_DB / 20);
var SR_OUT = 48e3;
var SINE_N = 8192;
var SINE = new Float32Array(SINE_N);
for (let i = 0; i < SINE_N; i++) SINE[i] = Math.sin(i / SINE_N * Math.PI * 2);
function sine(ph) {
  const x = ph * SINE_N;
  const i = x | 0;
  const f = x - i;
  const a = SINE[i & SINE_N - 1];
  const b = SINE[i + 1 & SINE_N - 1];
  return a + (b - a) * f;
}
function freqFromMidi(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
function renderPad(loop, midi, startSec, durSec, vel) {
  const f = freqFromMidi(midi);
  const n0 = Math.round(startSec * SR_BGM);
  const n1 = Math.min(LOOP_LEN, n0 + Math.round(durSec * SR_BGM));
  const attack = Math.min(0.5, durSec * 0.3);
  const release = Math.min(0.6, durSec * 0.3);
  const incr = f / SR_BGM;
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_BGM;
    let env = 1;
    if (t < attack) env = t / attack;
    else if (t > durSec - release) env = Math.max(0, (durSec - t) / release);
    let p2 = ph * 2;
    if (p2 >= 1) p2 -= 1;
    const s = (sine(ph) + 0.16 * sine(p2)) * env * vel;
    loop.L[i] += s;
    loop.R[i] += s;
    ph += incr;
    if (ph >= 1) ph -= 1;
  }
}
function renderPiano(loop, midi, startSec, vel, pan) {
  const f = freqFromMidi(midi);
  const durSec = 2.1;
  const n0 = Math.round(startSec * SR_BGM);
  const n1 = Math.min(LOOP_LEN, n0 + Math.round(durSec * SR_BGM));
  const incr = f / SR_BGM;
  const gl = vel * (1 - Math.max(0, pan));
  const gr = vel * (1 - Math.max(0, -pan));
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_BGM;
    const env = Math.exp(-t * 2.1);
    let p2 = ph * 2;
    if (p2 >= 1) p2 -= 1;
    const s = (sine(ph) + 0.22 * sine(p2) * Math.exp(-t * 4.2)) * env;
    loop.L[i] += s * gl;
    loop.R[i] += s * gr;
    ph += incr;
    if (ph >= 1) ph -= 1;
  }
}
function renderBass(loop, midi, startSec, durSec, vel) {
  const f = freqFromMidi(midi);
  const n0 = Math.round(startSec * SR_BGM);
  const n1 = Math.min(LOOP_LEN, n0 + Math.round(durSec * SR_BGM));
  const incr = f / SR_BGM;
  const attack = 0.04;
  const release = 0.2;
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_BGM;
    let env = 1;
    if (t < attack) env = t / attack;
    else if (t > durSec - release) env = Math.max(0, (durSec - t) / release);
    const s = sine(ph) * env * vel;
    loop.L[i] += s;
    loop.R[i] += s;
    ph += incr;
    if (ph >= 1) ph -= 1;
  }
}
function renderShaker(loop, startSec, vel, rng) {
  const n0 = Math.round(startSec * SR_BGM);
  const durSamples = Math.round(0.12 * SR_BGM);
  const n1 = Math.min(LOOP_LEN, n0 + durSamples);
  let last2 = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_BGM;
    const env = Math.min(1, t / 4e-3) * Math.exp(-t * 42);
    const x = rng() * 2 - 1;
    const hp = x - 0.9 * last2;
    last2 = x;
    const s = hp * env * vel * 0.6;
    loop.L[i] += s;
    loop.R[i] += s * 0.9;
  }
}
function renderKick(loop, startSec, vel) {
  const n0 = Math.round(startSec * SR_BGM);
  const durSamples = Math.round(0.3 * SR_BGM);
  const n1 = Math.min(LOOP_LEN, n0 + durSamples);
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_BGM;
    const f = 82 * Math.exp(-t * 9) + 44;
    ph += f / SR_BGM;
    if (ph >= 1) ph -= 1;
    const env = Math.exp(-t * 10);
    const s = sine(ph) * env * vel;
    loop.L[i] += s;
    loop.R[i] += s;
  }
}
function renderMoodLoopDsp(mood, variant, vol) {
  const loop = { L: new Float32Array(LOOP_LEN), R: new Float32Array(LOOP_LEN) };
  const notes = scaledScore(mood, variant, vol);
  let hit = 0;
  for (const n of notes) {
    switch (n.voice) {
      case "pad":
        renderPad(loop, n.midi, n.startSec, n.durSec, n.vel);
        break;
      case "bass":
        renderBass(loop, n.midi, n.startSec, n.durSec, n.vel);
        break;
      case "harp":
        renderPiano(loop, n.midi, n.startSec, n.vel, n.pan);
        break;
      case "shaker":
        renderShaker(loop, n.startSec, n.vel, seededRandom(Math.round(n.startSec * 1e3) + variant * 7919 + hit++ * 131));
        break;
      case "kick":
        renderKick(loop, n.startSec, n.vel);
        break;
    }
  }
  return loop;
}
function addKMotif(L, R, startSec, gain) {
  const notes = [
    [65, 0, 0.3, -0.3],
    [72, 0.18, 0.27, 0.3],
    [69, 0.36, 0.2, 0.05],
    [74, 0.54, 0.24, 0.15]
  ];
  for (const [midi, off, vel, pan] of notes) {
    const f = freqFromMidi(midi);
    const n0 = Math.round((startSec + off) * SR_OUT);
    const dur = Math.round(1.8 * SR_OUT);
    const incr = f / SR_OUT;
    const gl = vel * gain * (1 - Math.max(0, pan));
    const gr = vel * gain * (1 - Math.max(0, -pan));
    let ph = 0;
    for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
      const t = (i - n0) / SR_OUT;
      const env = Math.exp(-t * 2);
      let p2 = ph * 2;
      if (p2 >= 1) p2 -= 1;
      const s = (sine(ph) + 0.2 * sine(p2)) * env;
      L[i] += s * gl;
      R[i] += s * gr;
      ph += incr;
      if (ph >= 1) ph -= 1;
    }
  }
  for (const midi of [50, 57]) {
    const f = freqFromMidi(midi);
    const n0 = Math.round(startSec * SR_OUT);
    const dur = Math.round(1.6 * SR_OUT);
    const incr = f / SR_OUT;
    let ph = 0;
    for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
      const t = (i - n0) / SR_OUT;
      const env = Math.min(1, t / 0.4) * Math.max(0, Math.min(1, (1.6 - t) / 0.5)) * 0.06 * gain;
      const s = sine(ph) * env;
      L[i] += s;
      R[i] += s;
      ph += incr;
      if (ph >= 1) ph -= 1;
    }
  }
}
function addRiser(L, R, startSec, durSec, gain) {
  const rng = seededRandom(Math.round(startSec * 1e3) + 7);
  const n0 = Math.round(startSec * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(durSec * SR_OUT));
  let lp = 0;
  let hp = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    const p = t / durSec;
    const env = Math.min(1, p * 3) * Math.pow(Math.max(0, 1 - Math.pow(p, 6)), 1.4) * gain * 0.05;
    const x = rng() * 2 - 1;
    const cutoff = 0.02 + 0.5 * p * p;
    lp += cutoff * (x - lp);
    hp = x - lp;
    const s = (hp * 0.5 + lp * 0.5) * env;
    L[i] += s;
    R[i] += s * 0.96;
  }
}
function addWhoosh(L, R, startSec, gain, vel = 1) {
  const dur = 0.4 + 0.25 * vel;
  const n0 = Math.round(startSec * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(dur * SR_OUT));
  let seed = 12345;
  const rng = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296 * 2 - 1;
  };
  let lp = 0, lp2 = 0;
  const velGain = gain * (0.42 + 0.58 * vel);
  const openAmt = 0.35 + 0.35 * vel;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    const p = t / dur;
    const env = Math.min(1, p * 4) * Math.pow(Math.max(0, 1 - Math.pow(p, 2.2)), 1.6) * velGain * 0.09;
    const x = rng();
    const cutoff = 0.04 + openAmt * p * p;
    lp += cutoff * (x - lp);
    lp2 += cutoff * 0.6 * (lp - lp2);
    const s = (lp - lp2) * env;
    L[i] += s;
    R[i] += s * 0.92;
  }
}
function themeHarp(L, R, n, baseSec, gain) {
  const f = freqFromMidi(n.midi);
  const durSec = Math.max(0.4, Math.min(4, n.durSec * 1.15));
  const n0 = Math.round((baseSec + n.startSec) * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(durSec * SR_OUT));
  const incr = f / SR_OUT;
  const gl = n.vel * gain * (1 - Math.max(0, n.pan));
  const gr = n.vel * gain * (1 - Math.max(0, -n.pan));
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    const env = Math.exp(-t * 1.7);
    let p2 = ph * 2;
    if (p2 >= 1) p2 -= 1;
    const s = (sine(ph) + 0.15 * sine(p2) * Math.exp(-t * 4.2)) * env;
    if (i >= 0) {
      L[i] += s * gl;
      R[i] += s * gr;
    }
    ph += incr;
    if (ph >= 1) ph -= 1;
  }
}
function themePad(L, R, n, baseSec, gain) {
  const f = freqFromMidi(n.midi);
  const n0 = Math.round((baseSec + n.startSec) * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(n.durSec * SR_OUT));
  const attack = Math.min(0.5, n.durSec * 0.3);
  const release = Math.min(0.6, n.durSec * 0.3);
  const incr = f / SR_OUT;
  const g = n.vel * gain;
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    let env = 1;
    if (t < attack) env = t / attack;
    else if (t > n.durSec - release) env = Math.max(0, (n.durSec - t) / release);
    let p2 = ph * 2;
    if (p2 >= 1) p2 -= 1;
    const s = (sine(ph) + 0.16 * sine(p2)) * env * g;
    if (i >= 0) {
      L[i] += s;
      R[i] += s;
    }
    ph += incr;
    if (ph >= 1) ph -= 1;
  }
}
function themeBass(L, R, n, baseSec, gain) {
  const f = freqFromMidi(n.midi);
  const n0 = Math.round((baseSec + n.startSec) * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(n.durSec * SR_OUT));
  const incr = f / SR_OUT;
  const g = n.vel * gain;
  let ph = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    let env = 1;
    if (t < 0.04) env = t / 0.04;
    else if (t > n.durSec - 0.2) env = Math.max(0, (n.durSec - t) / 0.2);
    const s = sine(ph) * env * g;
    if (i >= 0) {
      L[i] += s;
      R[i] += s;
    }
    ph += incr;
    if (ph >= 1) ph -= 1;
  }
}
function themeShaker(L, R, n, baseSec, gain) {
  const rng = seededRandom(Math.round((baseSec + n.startSec) * 1e3) + 31);
  const n0 = Math.round((baseSec + n.startSec) * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(0.12 * SR_OUT));
  let last2 = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    const env = Math.min(1, t / 4e-3) * Math.exp(-t * 42);
    const x = rng() * 2 - 1;
    const hp = x - 0.9 * last2;
    last2 = x;
    const s = hp * env * n.vel * gain * 0.6;
    if (i >= 0) {
      L[i] += s;
      R[i] += s * 0.9;
    }
  }
}
function renderTheme(L, R, notes, baseSec, gain) {
  if (baseSec < 0) return;
  for (const n of notes) {
    switch (n.voice) {
      case "harp":
        themeHarp(L, R, n, baseSec, gain);
        break;
      case "pad":
        themePad(L, R, n, baseSec, gain);
        break;
      case "bass":
        themeBass(L, R, n, baseSec, gain);
        break;
      case "shaker":
        themeShaker(L, R, n, baseSec, gain);
        break;
    }
  }
}
function addDing(L, R, startSec, gain, freq = 1046.5) {
  const n0 = Math.round(startSec * SR_OUT);
  const dur = Math.round(0.7 * SR_OUT);
  for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
    const t = (i - n0) / SR_OUT;
    const env = Math.exp(-t * 6.5) * 0.5 * gain * 0.28;
    const s = Math.sin(2 * Math.PI * freq * t) * env + Math.sin(2 * Math.PI * freq * 2.76 * t) * env * 0.18 + // wooden partial
    // U7 FIX (visual review F22 — THE THIN SYNTH TONE): the marimba ding
    // was a single partial + one wooden overtone — in silence windows it
    // read as a notification chime. A second partial one octave down at
    // -10 dB with a slower release gives the strike a decay BODY (the
    // mallet's wood mass), not just a ping. Benchmark: exposed SFX must
    // carry instrument mass, not pure tone (review Part 2 F22).
    Math.sin(2 * Math.PI * (freq / 2) * t) * env * 0.32 * Math.exp(-t * 3.2);
    L[i] += s * 0.9;
    R[i] += s;
  }
}
function addKStrike(L, R, startSec, gain) {
  const n0 = Math.round(startSec * SR_OUT);
  const dur = Math.round(1.1 * SR_OUT);
  const parts = [220, 442, 660.5];
  const w = [1, 0.42, 0.22];
  for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
    const t = (i - n0) / SR_OUT;
    let s = 0;
    for (let p = 0; p < parts.length; p++) {
      s += Math.sin(2 * Math.PI * parts[p] * t) * Math.exp(-t * (5 + p * 4)) * w[p];
    }
    s += Math.sin(2 * Math.PI * 80 * t) * Math.exp(-t * 18) * 1.4;
    const env = 0.34 * gain;
    L[i] += s * env * 0.95;
    R[i] += s * env;
  }
}
function addCoin(L, R, startSec, gain) {
  const ping = (t0, f, amp) => {
    const n0 = Math.round((startSec + t0) * SR_OUT);
    const dur = Math.round(0.45 * SR_OUT);
    for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
      const t = (i - n0) / SR_OUT;
      const env = Math.exp(-t * 9) * amp * gain * 0.16;
      const s = Math.sin(2 * Math.PI * f * t) * env + Math.sin(2 * Math.PI * f * 1.34 * t) * env * 0.35;
      L[i] += s * 0.85;
      R[i] += s;
    }
  };
  ping(0, 2093, 1);
  ping(0.075, 2210, 0.7);
}
function addCardPop(L, R, startSec, gain) {
  const n0 = Math.round(startSec * SR_OUT);
  const dur = Math.round(0.34 * SR_OUT);
  let seed = 9137;
  const rng = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296 * 2 - 1;
  };
  let lp = 0;
  let bp = 0;
  for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
    const t = (i - n0) / SR_OUT;
    const p = t / 0.34;
    const env = Math.pow(1 - p, 2) * gain * 0.14;
    lp += (0.1 + 0.5 * p) * (rng() - lp);
    bp += (0.62 + 0.25 * p) * (rng() - bp);
    const paper = (bp - lp) * env * 0.2;
    const s = lp * env + paper;
    L[i] += s * 0.9;
    R[i] += s;
  }
  const t0 = Math.round((startSec + 0.26) * SR_OUT);
  const td = Math.round(0.12 * SR_OUT);
  for (let i = t0; i < Math.min(L.length, t0 + td); i++) {
    const t = (i - t0) / SR_OUT;
    const env = Math.exp(-t * 22) * gain * 0.1;
    const s = Math.sin(2 * Math.PI * 740 * t) * env;
    L[i] += s * 0.9;
    R[i] += s;
  }
}
function addWalkPlant(L, R, startSec, gain) {
  const n0 = Math.round(startSec * SR_OUT);
  const dur = Math.round(0.09 * SR_OUT);
  for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
    const t = (i - n0) / SR_OUT;
    const env = Math.sin(Math.min(1, t / 0.09) * Math.PI) * gain * 0.07;
    const f = 95 - 38 * (t / 0.09);
    const s = Math.sin(2 * Math.PI * f * t) * env;
    L[i] += s * 0.9;
    R[i] += s;
  }
}
function addPenTick(L, R, startSec, gain) {
  const n0 = Math.round(startSec * SR_OUT);
  const dur = Math.round(0.1 * SR_OUT);
  let seed = 7717;
  const rng = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296 * 2 - 1;
  };
  let bp = 0;
  for (let i = n0; i < Math.min(L.length, n0 + dur); i++) {
    const t = (i - n0) / SR_OUT;
    const body = Math.sin(2 * Math.PI * 1150 * t) * Math.exp(-t * 90);
    bp += 0.28 * (rng() - bp);
    const noise = bp * Math.exp(-t * 140) * 0.5;
    const env = gain * 0.035;
    const s = (body + noise) * env;
    L[i] += s * 0.9;
    R[i] += s;
  }
}
function addSlam(L, R, startSec, gain) {
  const dur = 0.5;
  const n0 = Math.round(startSec * SR_OUT);
  const n1 = Math.min(L.length, n0 + Math.round(dur * SR_OUT));
  let seed = 4242;
  const rng = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296 * 2 - 1;
  };
  let lp = 0, lp2 = 0;
  for (let i = n0; i < n1; i++) {
    const t = (i - n0) / SR_OUT;
    const p = t / dur;
    const env = Math.pow(1 - p, 1.5) * gain * 0.16;
    const cutoff = 0.5 - 0.34 * p;
    lp += cutoff * (rng() - lp);
    lp2 += cutoff * 0.5 * (lp - lp2);
    const s = (lp - lp2) * env;
    L[i] += s * 0.92;
    R[i] += s;
  }
  const t0 = Math.round((startSec + dur * 0.8) * SR_OUT);
  const td = Math.round(0.14 * SR_OUT);
  for (let i = t0; i < Math.min(L.length, t0 + td); i++) {
    const t = (i - t0) / SR_OUT;
    const env = Math.exp(-t * 14) * gain * 0.13;
    const s = Math.sin(2 * Math.PI * 70 * t) * env;
    L[i] += s * 0.95;
    R[i] += s;
  }
  const t2 = t0;
  const td2 = Math.round(0.34 * SR_OUT);
  for (let i = t2; i < Math.min(L.length, t2 + td2); i++) {
    const t = (i - t2) / SR_OUT;
    const env = Math.exp(-t * 10) * gain * 0.08;
    const s = Math.sin(2 * Math.PI * 55 * t) * env;
    L[i] += s;
    R[i] += s * 0.95;
  }
}
function masterGlue(L, R) {
  const grid = 96;
  let env = 0;
  for (let i = 0; i < L.length; i += grid) {
    let peak = 0;
    const end = Math.min(L.length, i + grid);
    for (let j = i; j < end; j++) {
      peak = Math.max(peak, Math.abs(L[j]), Math.abs(R[j]));
    }
    const over = Math.max(0, peak - 0.25);
    const target = over > 0 ? 0.25 + over / 1.8 : peak;
    const ratio = peak > 0 ? target / peak : 1;
    if (ratio < env) env = ratio + (env - ratio) * 0.55;
    else env = ratio + (env - ratio) * 0.85;
    const g = env * 1.35;
    for (let j = i; j < end; j++) {
      L[j] = Math.tanh(L[j] * g) * 0.92;
      R[j] = Math.tanh(R[j] * g) * 0.92;
    }
  }
}
var yieldChannel = typeof MessageChannel !== "undefined" ? new MessageChannel() : null;
function yieldToUI() {
  return new Promise((resolve) => {
    if (yieldChannel) {
      yieldChannel.port1.onmessage = () => resolve();
      yieldChannel.port2.postMessage(0);
    } else {
      setTimeout(resolve, 0);
    }
  });
}
function reverbLoopCircular(loop, mix2 = 0.2) {
  const N = loop.L.length;
  const combs = [713, 891, 1027, 1137];
  const aps = [120, 41];
  const COMB_FB = 0.82;
  const AP_G = 0.7;
  for (const CH of [loop.L, loop.R]) {
    const combBuf = combs.map((d) => new Float32Array(d));
    const combIdx = new Array(combs.length).fill(0);
    const apBuf = aps.map((d) => new Float32Array(d));
    const apIdx = new Array(aps.length).fill(0);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < N; i++) {
        const dry = CH[i];
        let wet = 0;
        for (let c = 0; c < combs.length; c++) {
          const d = combs[c];
          const buf = combBuf[c];
          const v = buf[combIdx[c]];
          buf[combIdx[c]] = dry + v * COMB_FB;
          combIdx[c] = (combIdx[c] + 1) % d;
          wet += v;
        }
        wet /= combs.length;
        for (let a = 0; a < aps.length; a++) {
          const d = aps[a];
          const buf = apBuf[a];
          const x = wet;
          const delayed = buf[apIdx[a]];
          const inNew = x + AP_G * delayed;
          buf[apIdx[a]] = inNew;
          wet = -AP_G * inNew + delayed;
          apIdx[a] = (apIdx[a] + 1) % d;
        }
        CH[i] = dry * (1 - mix2) + wet * mix2 * 1.7;
      }
    }
  }
}
function makeVoShelf() {
  const amt = 0.22;
  let hp = 0;
  let lp = 0;
  return (x) => {
    lp += 85e-4 * (x - lp);
    const xv = x - lp;
    hp += 0.24 * (xv - hp);
    return xv + amt * (xv - hp);
  };
}
function biquadHighShelf48k() {
  const f0 = 1681.974450955533, G = 3.99984385397, Q = 0.7071752369554196;
  const Vh = Math.pow(10, G / 20);
  const A = Math.sqrt(Vh);
  const w0 = 2 * Math.PI * f0 / 48e3, alpha = Math.sin(w0) / (2 * Q);
  const cw = Math.cos(w0), twoSqrtAAlpha = 2 * A * alpha;
  const b0 = A * (A + 1 + (A - 1) * cw + twoSqrtAAlpha);
  const b1 = -2 * A * (A - 1 + (A + 1) * cw);
  const b2 = A * (A + 1 + (A - 1) * cw - twoSqrtAAlpha);
  const a0 = A + 1 - (A - 1) * cw + twoSqrtAAlpha;
  const a1 = 2 * (A - 1 - (A + 1) * cw);
  const a2 = A + 1 - (A - 1) * cw - twoSqrtAAlpha;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}
function biquadRLBhp48k() {
  const f0 = 38.13547087602444, Q = 0.5003270373238773;
  const w0 = 2 * Math.PI * f0 / 48e3, alpha = Math.sin(w0) / (2 * Q);
  const cw = Math.cos(w0);
  const b0 = (1 + cw) / 2, b1 = -(1 + cw), b2 = (1 + cw) / 2;
  const a0 = 1 + alpha, a1 = -2 * cw, a2 = 1 - alpha;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}
function kWeightedLufs(L, R) {
  const s1 = biquadHighShelf48k(), s2 = biquadRLBhp48k();
  const blockSize = Math.round(0.4 * 48e3);
  const hop = Math.round(blockSize * 0.25);
  const n = Math.min(L.length, R.length);
  const z = new Float32Array(n);
  for (let ch = 0; ch < 2; ch++) {
    const X = ch === 0 ? L : R;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    let u1 = 0, u2 = 0, v1 = 0, v2 = 0;
    for (let i = 0; i < n; i++) {
      const x = X[i];
      const y = s1.b0 * x + s1.b1 * x1 + s1.b2 * x2 - s1.a1 * y1 - s1.a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      const v = s2.b0 * y + s2.b1 * u1 + s2.b2 * u2 - s2.a1 * v1 - s2.a2 * v2;
      u2 = u1;
      u1 = y;
      v2 = v1;
      v1 = v;
      z[i] += v * v;
    }
  }
  const blocks = [];
  for (let s = 0; s + blockSize <= n; s += hop) {
    let e = 0;
    for (let i = s; i < s + blockSize; i += 2) e += z[i];
    e *= 2;
    const l = -0.691 + 10 * Math.log10(e / blockSize + 1e-12);
    blocks.push(l);
  }
  const absGate = blocks.filter((b) => b > -70);
  if (!absGate.length) return -70;
  const mean = (arr) => {
    let s = 0;
    for (const b of arr) s += Math.pow(10, b / 10);
    return -0.691 + 10 * Math.log10(s / arr.length);
  };
  const absL = mean(absGate);
  const relGate = absGate.filter((b) => b > absL - 10);
  return relGate.length ? mean(relGate) : absL;
}
function normalizeLufs(L, R, sampleRate, targetLufs = -14) {
  void sampleRate;
  const CAL = 0.9;
  const lufs = kWeightedLufs(L, R);
  const gainDb = Math.max(-18, Math.min(18, targetLufs + CAL - lufs));
  const gain = Math.pow(10, gainDb / 20);
  for (let i = 0; i < L.length; i++) {
    L[i] *= gain;
    R[i] *= gain;
  }
  return gainDb;
}
async function renderMix(input) {
  const { timeline: tl, voBuffers, bgmVolume, voVolume, onProgress } = input;
  const totalFrames = Math.ceil(tl.durationMs / 1e3 * SR_OUT) + SR_OUT;
  const totalSec = totalFrames / SR_OUT;
  onProgress?.(0.02, "allocating the master mix");
  const ac = getSharedAudioContext();
  const mix2 = ac.createBuffer(2, totalFrames, SR_OUT);
  const L = mix2.getChannelData(0);
  const R = mix2.getChannelData(1);
  onProgress?.(0.05, "composing the score");
  const moods = [...new Set(CHAPTER_MOODS)];
  const VARIANTS_PER_MOOD = 4;
  const bedNames = [];
  for (const mood of moods) {
    for (let v = 0; v < VARIANTS_PER_MOOD; v++) bedNames.push(`sf2-${mood}-${v}`);
  }
  const beds = await loadBedLoops(bedNames);
  const bedScale = bgmVolume / BED_REF_VOL;
  const loops = /* @__PURE__ */ new Map();
  for (const mood of moods) {
    for (let v = 0; v < VARIANTS_PER_MOOD; v++) {
      const bed = beds?.get(`sf2-${mood}-${v}`) ?? null;
      let lp;
      if (bed) {
        if (Math.abs(bedScale - 1) < 1e-4) {
          lp = { L: bed.L, R: bed.R };
        } else {
          const L2 = new Float32Array(bed.L.length);
          const R2 = new Float32Array(bed.R.length);
          for (let i = 0; i < L2.length; i++) {
            L2[i] = bed.L[i] * bedScale;
            R2[i] = bed.R[i] * bedScale;
          }
          lp = { L: L2, R: R2 };
        }
      } else {
        lp = renderMoodLoopDsp(mood, v, bgmVolume);
      }
      reverbLoopCircular(lp, 0.2);
      loops.set(`${mood}:${v}`, lp);
    }
  }
  onProgress?.(0.12, "placing the voiceover");
  const voEvents = [];
  for (const beat of tl.beats) {
    for (const s of beat.sentences) {
      const buf = voBuffers.get(s.lineId);
      if (buf) voEvents.push({ buf, startSec: s.startMs / 1e3 });
    }
  }
  const voShelf = makeVoShelf();
  for (const ev of voEvents) {
    const src = ev.buf.getChannelData(0);
    const srcRate = ev.buf.sampleRate;
    const srcLen = src.length;
    const n0 = Math.round(ev.startSec * SR_OUT);
    const ratio = srcRate / SR_OUT;
    for (let i = 0; n0 + i < totalFrames && i / SR_OUT < srcLen / srcRate; i++) {
      const srcPos = i * ratio | 0;
      const frac = i * ratio - srcPos;
      const a = src[srcPos] ?? 0;
      const b = src[srcPos + 1] ?? a;
      const v = voShelf(a + (b - a) * frac) * voVolume;
      const idx = n0 + i;
      if (idx >= 0) {
        L[idx] += v;
        R[idx] += v;
      }
    }
  }
  onProgress?.(0.3, "shaping the dynamics");
  const grid = 240;
  const ctl = new Float32Array(Math.ceil(totalFrames / grid) + 2);
  const base2 = Math.max(0.02, bgmVolume * 0.5);
  const ducked = base2 * 0.22;
  const gap = Math.min(1, base2 * 0.9);
  const merged = [];
  for (const iv of tl.voIntervals) {
    const s = Math.max(0, iv.start / 1e3 - 0.18);
    const e = Math.min(totalSec - 0.05, iv.end / 1e3 + 0.32);
    const last2 = merged[merged.length - 1];
    if (last2 && s <= last2.e + 0.04) last2.e = Math.max(last2.e, e);
    else merged.push({ s, e });
  }
  {
    let cur = base2;
    let mi = 0;
    const attackStep = grid / (0.09 * SR_OUT);
    const releaseStep = grid / (0.2 * SR_OUT);
    const silAttackStep = grid / (0.14 * SR_OUT);
    const silReleaseStep = grid / (0.26 * SR_OUT);
    const silLevel = Math.max(0.015, base2 * 0.07);
    for (let c = 0; c < ctl.length; c++) {
      const t = c * grid / SR_OUT;
      let target = gap;
      while (mi < merged.length && t >= merged[mi].e) mi++;
      if (mi < merged.length && t >= merged[mi].s - 0.09) target = ducked;
      for (const sw of tl.silenceWindows ?? []) {
        const s = sw.start / 1e3;
        const e = sw.end / 1e3;
        if (t >= s - 0.05 && t <= e + 0.12) {
          target = silLevel;
          break;
        }
      }
      const isSil = target === silLevel;
      const down = isSil ? silAttackStep : attackStep;
      const up = isSil ? silReleaseStep : releaseStep;
      if (target < cur) cur = Math.max(target, cur - down);
      else cur = Math.min(target, cur + up);
      ctl[c] = cur;
    }
  }
  onProgress?.(0.35, "laying the score under the voice");
  const sections = [];
  tl.chapters.forEach((c, i) => {
    const nextStart = i + 1 < tl.chapters.length ? tl.chapters[i + 1].startMs / 1e3 : totalSec;
    sections.push({ start: c.startMs / 1e3, end: nextStart, mood: CHAPTER_MOODS[Math.min(i, CHAPTER_MOODS.length - 1)] });
  });
  const loopLen48 = LOOP_DUR * SR_OUT;
  const CHUNK = 2e6;
  const XF = 0.45;
  const xfFrames = Math.round(XF * SR_OUT);
  for (let si = 0; si < sections.length; si++) {
    const sect = sections[si];
    const s0 = Math.max(0, Math.round(sect.start * SR_OUT));
    const s1 = Math.min(totalFrames, Math.round(sect.end * SR_OUT));
    if (s1 <= s0) continue;
    const hasPrev = si > 0;
    const hasNext = si + 1 < sections.length;
    const drawEnd = Math.min(totalFrames, s1 + (hasNext ? xfFrames : 0));
    const xfInEnd = s0 + (hasPrev ? xfFrames : 0);
    let pos48 = 0;
    let variant = 0;
    let loop = loops.get(`${sect.mood}:${variant}`);
    for (let i = s0; i < drawEnd; i += CHUNK) {
      const end = Math.min(drawEnd, i + CHUNK);
      for (let j = i; j < end; j++) {
        const sPos = pos48 * 0.5;
        const sIdx = sPos | 0;
        const frac = sPos - sIdx;
        const idx2 = sIdx + 1 < LOOP_LEN ? sIdx + 1 : sIdx;
        const cIdx = j / grid | 0;
        const cFrac = j / grid - cIdx;
        const duck = ctl[cIdx] + (ctl[cIdx + 1] - ctl[cIdx]) * cFrac;
        const t = j / SR_OUT;
        let tail = 1;
        const fadeStart = totalSec - 4;
        if (t > fadeStart) tail = Math.max(0, 1 - (t - fadeStart) / 4);
        if (t < 2) tail *= 0.35 + 0.65 * (t / 2);
        let xf = 1;
        if (j < xfInEnd) xf *= Math.sqrt(Math.max(0, (j - s0) / xfFrames));
        else if (j >= s1 && hasNext) xf *= Math.sqrt(Math.max(0, 1 - (j - s1) / xfFrames));
        const g = duck * tail * xf * BED_BUS_LIFT;
        L[j] += (loop.L[sIdx] + (loop.L[idx2] - loop.L[sIdx]) * frac) * g;
        R[j] += (loop.R[sIdx] + (loop.R[idx2] - loop.R[sIdx]) * frac) * g;
        pos48 += 1;
        if (pos48 >= loopLen48) {
          pos48 -= loopLen48;
          const nVariants = [...loops.keys()].filter((k) => k.startsWith(`${sect.mood}:`)).length;
          variant = (variant + 1) % Math.max(2, nVariants);
          loop = loops.get(`${sect.mood}:${variant}`);
        }
      }
      onProgress?.(0.35 + 0.45 * (end / totalFrames), "laying the score under the voice");
      await yieldToUI();
    }
  }
  onProgress?.(0.85, "the chapter chimes");
  for (const cc of tl.chapterCards) {
    const start = cc.startMs / 1e3;
    addRiser(L, R, start, 0.9, bgmVolume * 0.5 + 0.5);
    addKMotif(L, R, start + 0.55, Math.max(0.4, bgmVolume));
  }
  const typeAtCut = (tMs) => {
    for (const b of tl.beats) {
      if (tMs >= b.startMs && tMs < b.endMs) return b.beat.scene.type;
    }
    return "";
  };
  for (const cut of tl.cutTimes) {
    let vel = 0.48;
    const isChapter = tl.chapterCards.some(
      (c) => cut >= c.startMs && cut <= c.endMs + 60
    );
    if (isChapter) vel = 1;
    else {
      let prevType = "";
      for (const b of tl.beats) {
        if (b.endMs <= cut) prevType = b.beat.scene.type;
        else break;
      }
      if (prevType && typeAtCut(cut) !== prevType) vel = 0.72;
    }
    addWhoosh(L, R, cut / 1e3, bgmVolume, vel);
  }
  for (const d of tl.dataDingTimes) {
    addDing(L, R, d / 1e3, bgmVolume);
  }
  for (const b of tl.beats) {
    const sc = b.beat.scene;
    if (b.beat.scene.type === "twinNumbers" && b.beat.scene.sceneKey !== "co-open") {
      addKStrike(L, R, (b.startMs + 400) / 1e3, Math.max(0.4, bgmVolume) * 0.8);
    } else if (b.beat.scene.type === "twinNumbers") {
      addKStrike(L, R, (b.startMs + 5950) / 1e3, Math.max(0.45, bgmVolume));
    }
    if (b.beat.scene.type === "dotGrid") {
      addCoin(L, R, (b.startMs + 1600) / 1e3, Math.max(0.35, bgmVolume * 0.8));
      addCoin(L, R, (b.startMs + 2450) / 1e3, Math.max(0.3, bgmVolume * 0.7));
    }
    if (b.beat.scene.type === "statCards") {
      addCardPop(L, R, (b.startMs + 420) / 1e3, Math.max(0.4, bgmVolume));
      addCardPop(L, R, (b.startMs + 640) / 1e3, Math.max(0.35, bgmVolume * 0.85));
    }
    if (b.beat.scene.type === "splitNumbers") {
      addCardPop(L, R, (b.startMs + 1500) / 1e3, Math.max(0.35, bgmVolume * 0.85));
    }
    if (b.beat.scene.type === "barsCompare") {
      addPenTick(L, R, (b.startMs + 900) / 1e3, Math.max(0.3, bgmVolume * 0.75));
      addPenTick(L, R, (b.startMs + 1900) / 1e3, Math.max(0.28, bgmVolume * 0.7));
    }
    if (b.beat.scene.type === "scorecard") {
      addPenTick(L, R, (b.startMs + 380) / 1e3, Math.max(0.3, bgmVolume * 0.75));
    }
    if (sc.entrance === "walk") {
      const steps = [340, 800, 1250, 1550];
      for (const ms of steps) {
        addWalkPlant(L, R, (b.startMs + ms) / 1e3, Math.max(0.3, bgmVolume * 0.9));
      }
    }
  }
  for (const t of tl.cutTimes) {
    const cutBeat = tl.beats.find((x) => x.startMs === t);
    const st = cutBeat?.beat.scene.type;
    if (st === "bigText" || st === "stampCard") {
      addSlam(L, R, t / 1e3, Math.max(0.4, bgmVolume));
    }
  }
  for (const sw of tl.silenceWindows) {
    addKMotif(L, R, sw.end / 1e3, Math.max(0.45, bgmVolume * 0.9));
  }
  {
    const endBeat = tl.beats[tl.beats.length - 1];
    if (endBeat?.beat.scene.type === "endScreen") {
      addKMotif(L, R, endBeat.startMs / 1e3 + 0.4, Math.max(0.45, bgmVolume));
    }
  }
  onProgress?.(0.87, "the show theme");
  {
    const themeGain = Math.max(0.3, bgmVolume * 0.55);
    renderTheme(L, R, themeScore(4), 2.2, themeGain * 0.92);
    for (const sw of tl.silenceWindows ?? []) {
      let chapter = -1;
      for (const b of tl.beats) {
        if (sw.end >= b.startMs && sw.end < b.endMs) chapter = b.chapter;
      }
      if (chapter === 6) {
        renderTheme(L, R, themeScore(2), sw.end / 1e3 + 1, themeGain);
      }
    }
    const endBeat = tl.beats[tl.beats.length - 1];
    if (endBeat?.beat.scene.type === "endScreen") {
      const es = endBeat.startMs / 1e3 + 0.6;
      renderTheme(L, R, themeScore(4), es, themeGain * 0.85);
      renderTheme(L, R, themeCoda(), es + 4 * (60 / BPM) * 4, themeGain * 0.85);
    }
    void THEME_DUR;
  }
  if (input.master === false) {
    onProgress?.(1, "raw score mix (mastering skipped)");
    return mix2;
  }
  onProgress?.(0.92, "mastering");
  masterGlue(L, R);
  const applied = normalizeLufs(L, R, SR_OUT, -14);
  onProgress?.(
    0.915,
    `loudness: ${applied >= 0 ? "+" : ""}${applied.toFixed(1)} dB to -14 LUFS`
  );
  {
    let peak = 0;
    for (let i = 0; i < totalFrames; i++) {
      const a = Math.abs(L[i]);
      if (a > peak) peak = a;
      const b = Math.abs(R[i]);
      if (b > peak) peak = b;
    }
    if (peak > 0.891) {
      const g = 0.891 / peak;
      for (let i = 0; i < totalFrames; i++) {
        L[i] *= g;
        R[i] *= g;
      }
    }
  }
  onProgress?.(1, "mix complete");
  return mix2;
}
function getSharedAudioContext() {
  const w = globalThis;
  if (!w.__mixAudioCtx) {
    try {
      w.__mixAudioCtx = new (w.AudioContext || w.webkitAudioContext)({ sampleRate: 48e3 });
    } catch {
      w.__mixAudioCtx = new (w.AudioContext || w.webkitAudioContext)();
    }
  }
  return w.__mixAudioCtx;
}

// node_modules/mp4-muxer/build/mp4-muxer.mjs
var __accessCheck = (obj, member, msg) => {
  if (!member.has(obj))
    throw TypeError("Cannot " + msg);
};
var __privateGet = (obj, member, getter) => {
  __accessCheck(obj, member, "read from private field");
  return getter ? getter.call(obj) : member.get(obj);
};
var __privateAdd = (obj, member, value) => {
  if (member.has(obj))
    throw TypeError("Cannot add the same private member more than once");
  member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
};
var __privateSet = (obj, member, value, setter) => {
  __accessCheck(obj, member, "write to private field");
  setter ? setter.call(obj, value) : member.set(obj, value);
  return value;
};
var __privateWrapper = (obj, member, setter, getter) => ({
  set _(value) {
    __privateSet(obj, member, value, setter);
  },
  get _() {
    return __privateGet(obj, member, getter);
  }
});
var __privateMethod = (obj, member, method) => {
  __accessCheck(obj, member, "access private method");
  return method;
};
var bytes = new Uint8Array(8);
var view = new DataView(bytes.buffer);
var u8 = (value) => {
  return [(value % 256 + 256) % 256];
};
var u16 = (value) => {
  view.setUint16(0, value, false);
  return [bytes[0], bytes[1]];
};
var i16 = (value) => {
  view.setInt16(0, value, false);
  return [bytes[0], bytes[1]];
};
var u24 = (value) => {
  view.setUint32(0, value, false);
  return [bytes[1], bytes[2], bytes[3]];
};
var u32 = (value) => {
  view.setUint32(0, value, false);
  return [bytes[0], bytes[1], bytes[2], bytes[3]];
};
var i32 = (value) => {
  view.setInt32(0, value, false);
  return [bytes[0], bytes[1], bytes[2], bytes[3]];
};
var u64 = (value) => {
  view.setUint32(0, Math.floor(value / 2 ** 32), false);
  view.setUint32(4, value, false);
  return [bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7]];
};
var fixed_8_8 = (value) => {
  view.setInt16(0, 2 ** 8 * value, false);
  return [bytes[0], bytes[1]];
};
var fixed_16_16 = (value) => {
  view.setInt32(0, 2 ** 16 * value, false);
  return [bytes[0], bytes[1], bytes[2], bytes[3]];
};
var fixed_2_30 = (value) => {
  view.setInt32(0, 2 ** 30 * value, false);
  return [bytes[0], bytes[1], bytes[2], bytes[3]];
};
var ascii = (text, nullTerminated = false) => {
  let bytes2 = Array(text.length).fill(null).map((_, i) => text.charCodeAt(i));
  if (nullTerminated)
    bytes2.push(0);
  return bytes2;
};
var last = (arr) => {
  return arr && arr[arr.length - 1];
};
var lastPresentedSample = (samples) => {
  let result = void 0;
  for (let sample of samples) {
    if (!result || sample.presentationTimestamp > result.presentationTimestamp) {
      result = sample;
    }
  }
  return result;
};
var intoTimescale = (timeInSeconds, timescale, round = true) => {
  let value = timeInSeconds * timescale;
  return round ? Math.round(value) : value;
};
var rotationMatrix = (rotationInDegrees) => {
  let theta = rotationInDegrees * (Math.PI / 180);
  let cosTheta = Math.cos(theta);
  let sinTheta = Math.sin(theta);
  return [
    cosTheta,
    sinTheta,
    0,
    -sinTheta,
    cosTheta,
    0,
    0,
    0,
    1
  ];
};
var IDENTITY_MATRIX = rotationMatrix(0);
var matrixToBytes = (matrix) => {
  return [
    fixed_16_16(matrix[0]),
    fixed_16_16(matrix[1]),
    fixed_2_30(matrix[2]),
    fixed_16_16(matrix[3]),
    fixed_16_16(matrix[4]),
    fixed_2_30(matrix[5]),
    fixed_16_16(matrix[6]),
    fixed_16_16(matrix[7]),
    fixed_2_30(matrix[8])
  ];
};
var isU32 = (value) => {
  return value >= 0 && value < 2 ** 32;
};
var box = (type, contents, children) => ({
  type,
  contents: contents && new Uint8Array(contents.flat(10)),
  children
});
var fullBox = (type, version, flags, contents, children) => box(
  type,
  [u8(version), u24(flags), contents ?? []],
  children
);
var ftyp = (details) => {
  let minorVersion = 512;
  if (details.fragmented)
    return box("ftyp", [
      ascii("iso5"),
      // Major brand
      u32(minorVersion),
      // Minor version
      // Compatible brands
      ascii("iso5"),
      ascii("iso6"),
      ascii("mp41")
    ]);
  return box("ftyp", [
    ascii("isom"),
    // Major brand
    u32(minorVersion),
    // Minor version
    // Compatible brands
    ascii("isom"),
    details.holdsAvc ? ascii("avc1") : [],
    ascii("mp41")
  ]);
};
var mdat = (reserveLargeSize) => ({ type: "mdat", largeSize: reserveLargeSize });
var moov = (tracks, creationTime, fragmented = false) => box("moov", null, [
  mvhd(creationTime, tracks),
  ...tracks.map((x) => trak(x, creationTime)),
  fragmented ? mvex(tracks) : null
]);
var mvhd = (creationTime, tracks) => {
  let duration = intoTimescale(Math.max(
    0,
    ...tracks.filter((x) => x.samples.length > 0).map((x) => {
      const lastSample = lastPresentedSample(x.samples);
      return lastSample.presentationTimestamp + lastSample.duration;
    })
  ), GLOBAL_TIMESCALE);
  let nextTrackId = Math.max(...tracks.map((x) => x.id)) + 1;
  let needsU64 = !isU32(creationTime) || !isU32(duration);
  let u32OrU64 = needsU64 ? u64 : u32;
  return fullBox("mvhd", +needsU64, 0, [
    u32OrU64(creationTime),
    // Creation time
    u32OrU64(creationTime),
    // Modification time
    u32(GLOBAL_TIMESCALE),
    // Timescale
    u32OrU64(duration),
    // Duration
    fixed_16_16(1),
    // Preferred rate
    fixed_8_8(1),
    // Preferred volume
    Array(10).fill(0),
    // Reserved
    matrixToBytes(IDENTITY_MATRIX),
    // Matrix
    Array(24).fill(0),
    // Pre-defined
    u32(nextTrackId)
    // Next track ID
  ]);
};
var trak = (track, creationTime) => box("trak", null, [
  tkhd(track, creationTime),
  mdia(track, creationTime)
]);
var tkhd = (track, creationTime) => {
  let lastSample = lastPresentedSample(track.samples);
  let durationInGlobalTimescale = intoTimescale(
    lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
    GLOBAL_TIMESCALE
  );
  let needsU64 = !isU32(creationTime) || !isU32(durationInGlobalTimescale);
  let u32OrU64 = needsU64 ? u64 : u32;
  let matrix;
  if (track.info.type === "video") {
    matrix = typeof track.info.rotation === "number" ? rotationMatrix(track.info.rotation) : track.info.rotation;
  } else {
    matrix = IDENTITY_MATRIX;
  }
  return fullBox("tkhd", +needsU64, 3, [
    u32OrU64(creationTime),
    // Creation time
    u32OrU64(creationTime),
    // Modification time
    u32(track.id),
    // Track ID
    u32(0),
    // Reserved
    u32OrU64(durationInGlobalTimescale),
    // Duration
    Array(8).fill(0),
    // Reserved
    u16(0),
    // Layer
    u16(0),
    // Alternate group
    fixed_8_8(track.info.type === "audio" ? 1 : 0),
    // Volume
    u16(0),
    // Reserved
    matrixToBytes(matrix),
    // Matrix
    fixed_16_16(track.info.type === "video" ? track.info.width : 0),
    // Track width
    fixed_16_16(track.info.type === "video" ? track.info.height : 0)
    // Track height
  ]);
};
var mdia = (track, creationTime) => box("mdia", null, [
  mdhd(track, creationTime),
  hdlr(track.info.type === "video" ? "vide" : "soun"),
  minf(track)
]);
var mdhd = (track, creationTime) => {
  let lastSample = lastPresentedSample(track.samples);
  let localDuration = intoTimescale(
    lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
    track.timescale
  );
  let needsU64 = !isU32(creationTime) || !isU32(localDuration);
  let u32OrU64 = needsU64 ? u64 : u32;
  return fullBox("mdhd", +needsU64, 0, [
    u32OrU64(creationTime),
    // Creation time
    u32OrU64(creationTime),
    // Modification time
    u32(track.timescale),
    // Timescale
    u32OrU64(localDuration),
    // Duration
    u16(21956),
    // Language ("und", undetermined)
    u16(0)
    // Quality
  ]);
};
var hdlr = (componentSubtype) => fullBox("hdlr", 0, 0, [
  ascii("mhlr"),
  // Component type
  ascii(componentSubtype),
  // Component subtype
  u32(0),
  // Component manufacturer
  u32(0),
  // Component flags
  u32(0),
  // Component flags mask
  ascii("mp4-muxer-hdlr", true)
  // Component name
]);
var minf = (track) => box("minf", null, [
  track.info.type === "video" ? vmhd() : smhd(),
  dinf(),
  stbl(track)
]);
var vmhd = () => fullBox("vmhd", 0, 1, [
  u16(0),
  // Graphics mode
  u16(0),
  // Opcolor R
  u16(0),
  // Opcolor G
  u16(0)
  // Opcolor B
]);
var smhd = () => fullBox("smhd", 0, 0, [
  u16(0),
  // Balance
  u16(0)
  // Reserved
]);
var dinf = () => box("dinf", null, [
  dref()
]);
var dref = () => fullBox("dref", 0, 0, [
  u32(1)
  // Entry count
], [
  url()
]);
var url = () => fullBox("url ", 0, 1);
var stbl = (track) => {
  const needsCtts = track.compositionTimeOffsetTable.length > 1 || track.compositionTimeOffsetTable.some((x) => x.sampleCompositionTimeOffset !== 0);
  return box("stbl", null, [
    stsd(track),
    stts(track),
    stss(track),
    stsc(track),
    stsz(track),
    stco(track),
    needsCtts ? ctts(track) : null
  ]);
};
var stsd = (track) => fullBox("stsd", 0, 0, [
  u32(1)
  // Entry count
], [
  track.info.type === "video" ? videoSampleDescription(
    VIDEO_CODEC_TO_BOX_NAME[track.info.codec],
    track
  ) : soundSampleDescription(
    AUDIO_CODEC_TO_BOX_NAME[track.info.codec],
    track
  )
]);
var videoSampleDescription = (compressionType, track) => box(compressionType, [
  Array(6).fill(0),
  // Reserved
  u16(1),
  // Data reference index
  u16(0),
  // Pre-defined
  u16(0),
  // Reserved
  Array(12).fill(0),
  // Pre-defined
  u16(track.info.width),
  // Width
  u16(track.info.height),
  // Height
  u32(4718592),
  // Horizontal resolution
  u32(4718592),
  // Vertical resolution
  u32(0),
  // Reserved
  u16(1),
  // Frame count
  Array(32).fill(0),
  // Compressor name
  u16(24),
  // Depth
  i16(65535)
  // Pre-defined
], [
  VIDEO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track),
  track.info.decoderConfig.colorSpace ? colr(track) : null
]);
var COLOR_PRIMARIES_MAP = {
  "bt709": 1,
  // ITU-R BT.709
  "bt470bg": 5,
  // ITU-R BT.470BG
  "smpte170m": 6
  // ITU-R BT.601 525 - SMPTE 170M
};
var TRANSFER_CHARACTERISTICS_MAP = {
  "bt709": 1,
  // ITU-R BT.709
  "smpte170m": 6,
  // SMPTE 170M
  "iec61966-2-1": 13
  // IEC 61966-2-1
};
var MATRIX_COEFFICIENTS_MAP = {
  "rgb": 0,
  // Identity
  "bt709": 1,
  // ITU-R BT.709
  "bt470bg": 5,
  // ITU-R BT.470BG
  "smpte170m": 6
  // SMPTE 170M
};
var colr = (track) => box("colr", [
  ascii("nclx"),
  // Colour type
  u16(COLOR_PRIMARIES_MAP[track.info.decoderConfig.colorSpace.primaries]),
  // Colour primaries
  u16(TRANSFER_CHARACTERISTICS_MAP[track.info.decoderConfig.colorSpace.transfer]),
  // Transfer characteristics
  u16(MATRIX_COEFFICIENTS_MAP[track.info.decoderConfig.colorSpace.matrix]),
  // Matrix coefficients
  u8((track.info.decoderConfig.colorSpace.fullRange ? 1 : 0) << 7)
  // Full range flag
]);
var avcC = (track) => track.info.decoderConfig && box("avcC", [
  // For AVC, description is an AVCDecoderConfigurationRecord, so nothing else to do here
  ...new Uint8Array(track.info.decoderConfig.description)
]);
var hvcC = (track) => track.info.decoderConfig && box("hvcC", [
  // For HEVC, description is a HEVCDecoderConfigurationRecord, so nothing else to do here
  ...new Uint8Array(track.info.decoderConfig.description)
]);
var vpcC = (track) => {
  if (!track.info.decoderConfig) {
    return null;
  }
  let decoderConfig = track.info.decoderConfig;
  if (!decoderConfig.colorSpace) {
    throw new Error(`'colorSpace' is required in the decoder config for VP9.`);
  }
  let parts = decoderConfig.codec.split(".");
  let profile = Number(parts[1]);
  let level = Number(parts[2]);
  let bitDepth = Number(parts[3]);
  let chromaSubsampling = 0;
  let thirdByte = (bitDepth << 4) + (chromaSubsampling << 1) + Number(decoderConfig.colorSpace.fullRange);
  let colourPrimaries = 2;
  let transferCharacteristics = 2;
  let matrixCoefficients = 2;
  return fullBox("vpcC", 1, 0, [
    u8(profile),
    // Profile
    u8(level),
    // Level
    u8(thirdByte),
    // Bit depth, chroma subsampling, full range
    u8(colourPrimaries),
    // Colour primaries
    u8(transferCharacteristics),
    // Transfer characteristics
    u8(matrixCoefficients),
    // Matrix coefficients
    u16(0)
    // Codec initialization data size
  ]);
};
var av1C = () => {
  let marker = 1;
  let version = 1;
  let firstByte = (marker << 7) + version;
  return box("av1C", [
    firstByte,
    0,
    0,
    0
  ]);
};
var soundSampleDescription = (compressionType, track) => box(compressionType, [
  Array(6).fill(0),
  // Reserved
  u16(1),
  // Data reference index
  u16(0),
  // Version
  u16(0),
  // Revision level
  u32(0),
  // Vendor
  u16(track.info.numberOfChannels),
  // Number of channels
  u16(16),
  // Sample size (bits)
  u16(0),
  // Compression ID
  u16(0),
  // Packet size
  fixed_16_16(track.info.sampleRate)
  // Sample rate
], [
  AUDIO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track)
]);
var esds = (track) => {
  let description = new Uint8Array(track.info.decoderConfig.description);
  return fullBox("esds", 0, 0, [
    // https://stackoverflow.com/a/54803118
    u32(58753152),
    // TAG(3) = Object Descriptor ([2])
    u8(32 + description.byteLength),
    // length of this OD (which includes the next 2 tags)
    u16(1),
    // ES_ID = 1
    u8(0),
    // flags etc = 0
    u32(75530368),
    // TAG(4) = ES Descriptor ([2]) embedded in above OD
    u8(18 + description.byteLength),
    // length of this ESD
    u8(64),
    // MPEG-4 Audio
    u8(21),
    // stream type(6bits)=5 audio, flags(2bits)=1
    u24(0),
    // 24bit buffer size
    u32(130071),
    // max bitrate
    u32(130071),
    // avg bitrate
    u32(92307584),
    // TAG(5) = ASC ([2],[3]) embedded in above OD
    u8(description.byteLength),
    // length
    ...description,
    u32(109084800),
    // TAG(6)
    u8(1),
    // length
    u8(2)
    // data
  ]);
};
var dOps = (track) => {
  let preskip = 3840;
  let gain = 0;
  const description = track.info.decoderConfig?.description;
  if (description) {
    if (description.byteLength < 18) {
      throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");
    }
    const view2 = ArrayBuffer.isView(description) ? new DataView(description.buffer, description.byteOffset, description.byteLength) : new DataView(description);
    preskip = view2.getUint16(10, true);
    gain = view2.getInt16(14, true);
  }
  return box("dOps", [
    u8(0),
    // Version
    u8(track.info.numberOfChannels),
    // OutputChannelCount
    u16(preskip),
    u32(track.info.sampleRate),
    // InputSampleRate
    fixed_8_8(gain),
    // OutputGain
    u8(0)
    // ChannelMappingFamily
  ]);
};
var stts = (track) => {
  return fullBox("stts", 0, 0, [
    u32(track.timeToSampleTable.length),
    // Number of entries
    track.timeToSampleTable.map((x) => [
      // Time-to-sample table
      u32(x.sampleCount),
      // Sample count
      u32(x.sampleDelta)
      // Sample duration
    ])
  ]);
};
var stss = (track) => {
  if (track.samples.every((x) => x.type === "key"))
    return null;
  let keySamples = [...track.samples.entries()].filter(([, sample]) => sample.type === "key");
  return fullBox("stss", 0, 0, [
    u32(keySamples.length),
    // Number of entries
    keySamples.map(([index]) => u32(index + 1))
    // Sync sample table
  ]);
};
var stsc = (track) => {
  return fullBox("stsc", 0, 0, [
    u32(track.compactlyCodedChunkTable.length),
    // Number of entries
    track.compactlyCodedChunkTable.map((x) => [
      // Sample-to-chunk table
      u32(x.firstChunk),
      // First chunk
      u32(x.samplesPerChunk),
      // Samples per chunk
      u32(1)
      // Sample description index
    ])
  ]);
};
var stsz = (track) => fullBox("stsz", 0, 0, [
  u32(0),
  // Sample size (0 means non-constant size)
  u32(track.samples.length),
  // Number of entries
  track.samples.map((x) => u32(x.size))
  // Sample size table
]);
var stco = (track) => {
  if (track.finalizedChunks.length > 0 && last(track.finalizedChunks).offset >= 2 ** 32) {
    return fullBox("co64", 0, 0, [
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((x) => u64(x.offset))
      // Chunk offset table
    ]);
  }
  return fullBox("stco", 0, 0, [
    u32(track.finalizedChunks.length),
    // Number of entries
    track.finalizedChunks.map((x) => u32(x.offset))
    // Chunk offset table
  ]);
};
var ctts = (track) => {
  return fullBox("ctts", 0, 0, [
    u32(track.compositionTimeOffsetTable.length),
    // Number of entries
    track.compositionTimeOffsetTable.map((x) => [
      // Time-to-sample table
      u32(x.sampleCount),
      // Sample count
      u32(x.sampleCompositionTimeOffset)
      // Sample offset
    ])
  ]);
};
var mvex = (tracks) => {
  return box("mvex", null, tracks.map(trex));
};
var trex = (track) => {
  return fullBox("trex", 0, 0, [
    u32(track.id),
    // Track ID
    u32(1),
    // Default sample description index
    u32(0),
    // Default sample duration
    u32(0),
    // Default sample size
    u32(0)
    // Default sample flags
  ]);
};
var moof = (sequenceNumber, tracks) => {
  return box("moof", null, [
    mfhd(sequenceNumber),
    ...tracks.map(traf)
  ]);
};
var mfhd = (sequenceNumber) => {
  return fullBox("mfhd", 0, 0, [
    u32(sequenceNumber)
    // Sequence number
  ]);
};
var fragmentSampleFlags = (sample) => {
  let byte1 = 0;
  let byte2 = 0;
  let byte3 = 0;
  let byte4 = 0;
  let sampleIsDifferenceSample = sample.type === "delta";
  byte2 |= +sampleIsDifferenceSample;
  if (sampleIsDifferenceSample) {
    byte1 |= 1;
  } else {
    byte1 |= 2;
  }
  return byte1 << 24 | byte2 << 16 | byte3 << 8 | byte4;
};
var traf = (track) => {
  return box("traf", null, [
    tfhd(track),
    tfdt(track),
    trun(track)
  ]);
};
var tfhd = (track) => {
  let tfFlags = 0;
  tfFlags |= 8;
  tfFlags |= 16;
  tfFlags |= 32;
  tfFlags |= 131072;
  let referenceSample = track.currentChunk.samples[1] ?? track.currentChunk.samples[0];
  let referenceSampleInfo = {
    duration: referenceSample.timescaleUnitsToNextSample,
    size: referenceSample.size,
    flags: fragmentSampleFlags(referenceSample)
  };
  return fullBox("tfhd", 0, tfFlags, [
    u32(track.id),
    // Track ID
    u32(referenceSampleInfo.duration),
    // Default sample duration
    u32(referenceSampleInfo.size),
    // Default sample size
    u32(referenceSampleInfo.flags)
    // Default sample flags
  ]);
};
var tfdt = (track) => {
  return fullBox("tfdt", 1, 0, [
    u64(intoTimescale(track.currentChunk.startTimestamp, track.timescale))
    // Base Media Decode Time
  ]);
};
var trun = (track) => {
  let allSampleDurations = track.currentChunk.samples.map((x) => x.timescaleUnitsToNextSample);
  let allSampleSizes = track.currentChunk.samples.map((x) => x.size);
  let allSampleFlags = track.currentChunk.samples.map(fragmentSampleFlags);
  let allSampleCompositionTimeOffsets = track.currentChunk.samples.map((x) => intoTimescale(x.presentationTimestamp - x.decodeTimestamp, track.timescale));
  let uniqueSampleDurations = new Set(allSampleDurations);
  let uniqueSampleSizes = new Set(allSampleSizes);
  let uniqueSampleFlags = new Set(allSampleFlags);
  let uniqueSampleCompositionTimeOffsets = new Set(allSampleCompositionTimeOffsets);
  let firstSampleFlagsPresent = uniqueSampleFlags.size === 2 && allSampleFlags[0] !== allSampleFlags[1];
  let sampleDurationPresent = uniqueSampleDurations.size > 1;
  let sampleSizePresent = uniqueSampleSizes.size > 1;
  let sampleFlagsPresent = !firstSampleFlagsPresent && uniqueSampleFlags.size > 1;
  let sampleCompositionTimeOffsetsPresent = uniqueSampleCompositionTimeOffsets.size > 1 || [...uniqueSampleCompositionTimeOffsets].some((x) => x !== 0);
  let flags = 0;
  flags |= 1;
  flags |= 4 * +firstSampleFlagsPresent;
  flags |= 256 * +sampleDurationPresent;
  flags |= 512 * +sampleSizePresent;
  flags |= 1024 * +sampleFlagsPresent;
  flags |= 2048 * +sampleCompositionTimeOffsetsPresent;
  return fullBox("trun", 1, flags, [
    u32(track.currentChunk.samples.length),
    // Sample count
    u32(track.currentChunk.offset - track.currentChunk.moofOffset || 0),
    // Data offset
    firstSampleFlagsPresent ? u32(allSampleFlags[0]) : [],
    track.currentChunk.samples.map((_, i) => [
      sampleDurationPresent ? u32(allSampleDurations[i]) : [],
      // Sample duration
      sampleSizePresent ? u32(allSampleSizes[i]) : [],
      // Sample size
      sampleFlagsPresent ? u32(allSampleFlags[i]) : [],
      // Sample flags
      // Sample composition time offsets
      sampleCompositionTimeOffsetsPresent ? i32(allSampleCompositionTimeOffsets[i]) : []
    ])
  ]);
};
var VIDEO_CODEC_TO_BOX_NAME = {
  "avc": "avc1",
  "hevc": "hvc1",
  "vp9": "vp09",
  "av1": "av01"
};
var VIDEO_CODEC_TO_CONFIGURATION_BOX = {
  "avc": avcC,
  "hevc": hvcC,
  "vp9": vpcC,
  "av1": av1C
};
var AUDIO_CODEC_TO_BOX_NAME = {
  "aac": "mp4a",
  "opus": "Opus"
};
var AUDIO_CODEC_TO_CONFIGURATION_BOX = {
  "aac": esds,
  "opus": dOps
};
var Target = class {
};
var _helper;
var _helperView;
var Writer = class {
  constructor() {
    this.pos = 0;
    __privateAdd(this, _helper, new Uint8Array(8));
    __privateAdd(this, _helperView, new DataView(__privateGet(this, _helper).buffer));
    this.offsets = /* @__PURE__ */ new WeakMap();
  }
  /** Sets the current position for future writes to a new one. */
  seek(newPos) {
    this.pos = newPos;
  }
  writeU32(value) {
    __privateGet(this, _helperView).setUint32(0, value, false);
    this.write(__privateGet(this, _helper).subarray(0, 4));
  }
  writeU64(value) {
    __privateGet(this, _helperView).setUint32(0, Math.floor(value / 2 ** 32), false);
    __privateGet(this, _helperView).setUint32(4, value, false);
    this.write(__privateGet(this, _helper).subarray(0, 8));
  }
  writeAscii(text) {
    for (let i = 0; i < text.length; i++) {
      __privateGet(this, _helperView).setUint8(i % 8, text.charCodeAt(i));
      if (i % 8 === 7)
        this.write(__privateGet(this, _helper));
    }
    if (text.length % 8 !== 0) {
      this.write(__privateGet(this, _helper).subarray(0, text.length % 8));
    }
  }
  writeBox(box2) {
    this.offsets.set(box2, this.pos);
    if (box2.contents && !box2.children) {
      this.writeBoxHeader(box2, box2.size ?? box2.contents.byteLength + 8);
      this.write(box2.contents);
    } else {
      let startPos = this.pos;
      this.writeBoxHeader(box2, 0);
      if (box2.contents)
        this.write(box2.contents);
      if (box2.children) {
        for (let child of box2.children)
          if (child)
            this.writeBox(child);
      }
      let endPos = this.pos;
      let size = box2.size ?? endPos - startPos;
      this.seek(startPos);
      this.writeBoxHeader(box2, size);
      this.seek(endPos);
    }
  }
  writeBoxHeader(box2, size) {
    this.writeU32(box2.largeSize ? 1 : size);
    this.writeAscii(box2.type);
    if (box2.largeSize)
      this.writeU64(size);
  }
  measureBoxHeader(box2) {
    return 8 + (box2.largeSize ? 8 : 0);
  }
  patchBox(box2) {
    let endPos = this.pos;
    this.seek(this.offsets.get(box2));
    this.writeBox(box2);
    this.seek(endPos);
  }
  measureBox(box2) {
    if (box2.contents && !box2.children) {
      let headerSize = this.measureBoxHeader(box2);
      return headerSize + box2.contents.byteLength;
    } else {
      let result = this.measureBoxHeader(box2);
      if (box2.contents)
        result += box2.contents.byteLength;
      if (box2.children) {
        for (let child of box2.children)
          if (child)
            result += this.measureBox(child);
      }
      return result;
    }
  }
};
_helper = /* @__PURE__ */ new WeakMap();
_helperView = /* @__PURE__ */ new WeakMap();
var _target;
var _buffer;
var _bytes;
var _maxPos;
var _ensureSize;
var ensureSize_fn;
_target = /* @__PURE__ */ new WeakMap();
_buffer = /* @__PURE__ */ new WeakMap();
_bytes = /* @__PURE__ */ new WeakMap();
_maxPos = /* @__PURE__ */ new WeakMap();
_ensureSize = /* @__PURE__ */ new WeakSet();
ensureSize_fn = function(size) {
  let newLength = __privateGet(this, _buffer).byteLength;
  while (newLength < size)
    newLength *= 2;
  if (newLength === __privateGet(this, _buffer).byteLength)
    return;
  let newBuffer = new ArrayBuffer(newLength);
  let newBytes = new Uint8Array(newBuffer);
  newBytes.set(__privateGet(this, _bytes), 0);
  __privateSet(this, _buffer, newBuffer);
  __privateSet(this, _bytes, newBytes);
};
var DEFAULT_CHUNK_SIZE = 2 ** 24;
var MAX_CHUNKS_AT_ONCE = 2;
var _target2;
var _sections;
var _chunked;
var _chunkSize;
var _chunks;
var _writeDataIntoChunks;
var writeDataIntoChunks_fn;
var _insertSectionIntoChunk;
var insertSectionIntoChunk_fn;
var _createChunk;
var createChunk_fn;
var _flushChunks;
var flushChunks_fn;
var StreamTargetWriter = class extends Writer {
  constructor(target) {
    super();
    __privateAdd(this, _writeDataIntoChunks);
    __privateAdd(this, _insertSectionIntoChunk);
    __privateAdd(this, _createChunk);
    __privateAdd(this, _flushChunks);
    __privateAdd(this, _target2, void 0);
    __privateAdd(this, _sections, []);
    __privateAdd(this, _chunked, void 0);
    __privateAdd(this, _chunkSize, void 0);
    __privateAdd(this, _chunks, []);
    __privateSet(this, _target2, target);
    __privateSet(this, _chunked, target.options?.chunked ?? false);
    __privateSet(this, _chunkSize, target.options?.chunkSize ?? DEFAULT_CHUNK_SIZE);
  }
  write(data2) {
    __privateGet(this, _sections).push({
      data: data2.slice(),
      start: this.pos
    });
    this.pos += data2.byteLength;
  }
  flush() {
    if (__privateGet(this, _sections).length === 0)
      return;
    let chunks = [];
    let sorted = [...__privateGet(this, _sections)].sort((a, b) => a.start - b.start);
    chunks.push({
      start: sorted[0].start,
      size: sorted[0].data.byteLength
    });
    for (let i = 1; i < sorted.length; i++) {
      let lastChunk = chunks[chunks.length - 1];
      let section = sorted[i];
      if (section.start <= lastChunk.start + lastChunk.size) {
        lastChunk.size = Math.max(lastChunk.size, section.start + section.data.byteLength - lastChunk.start);
      } else {
        chunks.push({
          start: section.start,
          size: section.data.byteLength
        });
      }
    }
    for (let chunk of chunks) {
      chunk.data = new Uint8Array(chunk.size);
      for (let section of __privateGet(this, _sections)) {
        if (chunk.start <= section.start && section.start < chunk.start + chunk.size) {
          chunk.data.set(section.data, section.start - chunk.start);
        }
      }
      if (__privateGet(this, _chunked)) {
        __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, chunk.data, chunk.start);
        __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
      } else {
        __privateGet(this, _target2).options.onData?.(chunk.data, chunk.start);
      }
    }
    __privateGet(this, _sections).length = 0;
  }
  finalize() {
    if (__privateGet(this, _chunked)) {
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this, true);
    }
  }
};
_target2 = /* @__PURE__ */ new WeakMap();
_sections = /* @__PURE__ */ new WeakMap();
_chunked = /* @__PURE__ */ new WeakMap();
_chunkSize = /* @__PURE__ */ new WeakMap();
_chunks = /* @__PURE__ */ new WeakMap();
_writeDataIntoChunks = /* @__PURE__ */ new WeakSet();
writeDataIntoChunks_fn = function(data2, position) {
  let chunkIndex = __privateGet(this, _chunks).findIndex((x) => x.start <= position && position < x.start + __privateGet(this, _chunkSize));
  if (chunkIndex === -1)
    chunkIndex = __privateMethod(this, _createChunk, createChunk_fn).call(this, position);
  let chunk = __privateGet(this, _chunks)[chunkIndex];
  let relativePosition = position - chunk.start;
  let toWrite = data2.subarray(0, Math.min(__privateGet(this, _chunkSize) - relativePosition, data2.byteLength));
  chunk.data.set(toWrite, relativePosition);
  let section = {
    start: relativePosition,
    end: relativePosition + toWrite.byteLength
  };
  __privateMethod(this, _insertSectionIntoChunk, insertSectionIntoChunk_fn).call(this, chunk, section);
  if (chunk.written[0].start === 0 && chunk.written[0].end === __privateGet(this, _chunkSize)) {
    chunk.shouldFlush = true;
  }
  if (__privateGet(this, _chunks).length > MAX_CHUNKS_AT_ONCE) {
    for (let i = 0; i < __privateGet(this, _chunks).length - 1; i++) {
      __privateGet(this, _chunks)[i].shouldFlush = true;
    }
    __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
  }
  if (toWrite.byteLength < data2.byteLength) {
    __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, data2.subarray(toWrite.byteLength), position + toWrite.byteLength);
  }
};
_insertSectionIntoChunk = /* @__PURE__ */ new WeakSet();
insertSectionIntoChunk_fn = function(chunk, section) {
  let low = 0;
  let high = chunk.written.length - 1;
  let index = -1;
  while (low <= high) {
    let mid = Math.floor(low + (high - low + 1) / 2);
    if (chunk.written[mid].start <= section.start) {
      low = mid + 1;
      index = mid;
    } else {
      high = mid - 1;
    }
  }
  chunk.written.splice(index + 1, 0, section);
  if (index === -1 || chunk.written[index].end < section.start)
    index++;
  while (index < chunk.written.length - 1 && chunk.written[index].end >= chunk.written[index + 1].start) {
    chunk.written[index].end = Math.max(chunk.written[index].end, chunk.written[index + 1].end);
    chunk.written.splice(index + 1, 1);
  }
};
_createChunk = /* @__PURE__ */ new WeakSet();
createChunk_fn = function(includesPosition) {
  let start = Math.floor(includesPosition / __privateGet(this, _chunkSize)) * __privateGet(this, _chunkSize);
  let chunk = {
    start,
    data: new Uint8Array(__privateGet(this, _chunkSize)),
    written: [],
    shouldFlush: false
  };
  __privateGet(this, _chunks).push(chunk);
  __privateGet(this, _chunks).sort((a, b) => a.start - b.start);
  return __privateGet(this, _chunks).indexOf(chunk);
};
_flushChunks = /* @__PURE__ */ new WeakSet();
flushChunks_fn = function(force = false) {
  for (let i = 0; i < __privateGet(this, _chunks).length; i++) {
    let chunk = __privateGet(this, _chunks)[i];
    if (!chunk.shouldFlush && !force)
      continue;
    for (let section of chunk.written) {
      __privateGet(this, _target2).options.onData?.(
        chunk.data.subarray(section.start, section.end),
        chunk.start + section.start
      );
    }
    __privateGet(this, _chunks).splice(i--, 1);
  }
};
var GLOBAL_TIMESCALE = 1e3;
var SUPPORTED_VIDEO_CODECS = ["avc", "hevc", "vp9", "av1"];
var SUPPORTED_AUDIO_CODECS = ["aac", "opus"];
var FIRST_TIMESTAMP_BEHAVIORS = ["strict", "offset", "cross-track-offset"];
var _options;
var _writer;
var _ftypSize;
var _mdat;
var _videoTrack;
var _audioTrack;
var _creationTime;
var _finalizedChunks;
var _nextFragmentNumber;
var _videoSampleQueue;
var _audioSampleQueue;
var _finalized;
var _validateOptions;
var validateOptions_fn;
var _writeHeader;
var writeHeader_fn;
var _computeMoovSizeUpperBound;
var computeMoovSizeUpperBound_fn;
var _prepareTracks;
var prepareTracks_fn;
var _generateMpeg4AudioSpecificConfig;
var generateMpeg4AudioSpecificConfig_fn;
var _createSampleForTrack;
var createSampleForTrack_fn;
var _addSampleToTrack;
var addSampleToTrack_fn;
var _validateTimestamp;
var validateTimestamp_fn;
var _finalizeCurrentChunk;
var finalizeCurrentChunk_fn;
var _finalizeFragment;
var finalizeFragment_fn;
var _maybeFlushStreamingTargetWriter;
var maybeFlushStreamingTargetWriter_fn;
var _ensureNotFinalized;
var ensureNotFinalized_fn;
_options = /* @__PURE__ */ new WeakMap();
_writer = /* @__PURE__ */ new WeakMap();
_ftypSize = /* @__PURE__ */ new WeakMap();
_mdat = /* @__PURE__ */ new WeakMap();
_videoTrack = /* @__PURE__ */ new WeakMap();
_audioTrack = /* @__PURE__ */ new WeakMap();
_creationTime = /* @__PURE__ */ new WeakMap();
_finalizedChunks = /* @__PURE__ */ new WeakMap();
_nextFragmentNumber = /* @__PURE__ */ new WeakMap();
_videoSampleQueue = /* @__PURE__ */ new WeakMap();
_audioSampleQueue = /* @__PURE__ */ new WeakMap();
_finalized = /* @__PURE__ */ new WeakMap();
_validateOptions = /* @__PURE__ */ new WeakSet();
validateOptions_fn = function(options) {
  if (typeof options !== "object") {
    throw new TypeError("The muxer requires an options object to be passed to its constructor.");
  }
  if (!(options.target instanceof Target)) {
    throw new TypeError("The target must be provided and an instance of Target.");
  }
  if (options.video) {
    if (!SUPPORTED_VIDEO_CODECS.includes(options.video.codec)) {
      throw new TypeError(`Unsupported video codec: ${options.video.codec}`);
    }
    if (!Number.isInteger(options.video.width) || options.video.width <= 0) {
      throw new TypeError(`Invalid video width: ${options.video.width}. Must be a positive integer.`);
    }
    if (!Number.isInteger(options.video.height) || options.video.height <= 0) {
      throw new TypeError(`Invalid video height: ${options.video.height}. Must be a positive integer.`);
    }
    const videoRotation = options.video.rotation;
    if (typeof videoRotation === "number" && ![0, 90, 180, 270].includes(videoRotation)) {
      throw new TypeError(`Invalid video rotation: ${videoRotation}. Has to be 0, 90, 180 or 270.`);
    } else if (Array.isArray(videoRotation) && (videoRotation.length !== 9 || videoRotation.some((value) => typeof value !== "number"))) {
      throw new TypeError(`Invalid video transformation matrix: ${videoRotation.join()}`);
    }
    if (options.video.frameRate !== void 0 && (!Number.isInteger(options.video.frameRate) || options.video.frameRate <= 0)) {
      throw new TypeError(
        `Invalid video frame rate: ${options.video.frameRate}. Must be a positive integer.`
      );
    }
  }
  if (options.audio) {
    if (!SUPPORTED_AUDIO_CODECS.includes(options.audio.codec)) {
      throw new TypeError(`Unsupported audio codec: ${options.audio.codec}`);
    }
    if (!Number.isInteger(options.audio.numberOfChannels) || options.audio.numberOfChannels <= 0) {
      throw new TypeError(
        `Invalid number of audio channels: ${options.audio.numberOfChannels}. Must be a positive integer.`
      );
    }
    if (!Number.isInteger(options.audio.sampleRate) || options.audio.sampleRate <= 0) {
      throw new TypeError(
        `Invalid audio sample rate: ${options.audio.sampleRate}. Must be a positive integer.`
      );
    }
  }
  if (options.firstTimestampBehavior && !FIRST_TIMESTAMP_BEHAVIORS.includes(options.firstTimestampBehavior)) {
    throw new TypeError(`Invalid first timestamp behavior: ${options.firstTimestampBehavior}`);
  }
  if (typeof options.fastStart === "object") {
    if (options.video) {
      if (options.fastStart.expectedVideoChunks === void 0) {
        throw new TypeError(`'fastStart' is an object but is missing property 'expectedVideoChunks'.`);
      } else if (!Number.isInteger(options.fastStart.expectedVideoChunks) || options.fastStart.expectedVideoChunks < 0) {
        throw new TypeError(`'expectedVideoChunks' must be a non-negative integer.`);
      }
    }
    if (options.audio) {
      if (options.fastStart.expectedAudioChunks === void 0) {
        throw new TypeError(`'fastStart' is an object but is missing property 'expectedAudioChunks'.`);
      } else if (!Number.isInteger(options.fastStart.expectedAudioChunks) || options.fastStart.expectedAudioChunks < 0) {
        throw new TypeError(`'expectedAudioChunks' must be a non-negative integer.`);
      }
    }
  } else if (![false, "in-memory", "fragmented"].includes(options.fastStart)) {
    throw new TypeError(`'fastStart' option must be false, 'in-memory', 'fragmented' or an object.`);
  }
  if (options.minFragmentDuration !== void 0 && (!Number.isFinite(options.minFragmentDuration) || options.minFragmentDuration < 0)) {
    throw new TypeError(`'minFragmentDuration' must be a non-negative number.`);
  }
};
_writeHeader = /* @__PURE__ */ new WeakSet();
writeHeader_fn = function() {
  __privateGet(this, _writer).writeBox(ftyp({
    holdsAvc: __privateGet(this, _options).video?.codec === "avc",
    fragmented: __privateGet(this, _options).fastStart === "fragmented"
  }));
  __privateSet(this, _ftypSize, __privateGet(this, _writer).pos);
  if (__privateGet(this, _options).fastStart === "in-memory") {
    __privateSet(this, _mdat, mdat(false));
  } else if (__privateGet(this, _options).fastStart === "fragmented") {
  } else {
    if (typeof __privateGet(this, _options).fastStart === "object") {
      let moovSizeUpperBound = __privateMethod(this, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn).call(this);
      __privateGet(this, _writer).seek(__privateGet(this, _writer).pos + moovSizeUpperBound);
    }
    __privateSet(this, _mdat, mdat(true));
    __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
  }
  __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
};
_computeMoovSizeUpperBound = /* @__PURE__ */ new WeakSet();
computeMoovSizeUpperBound_fn = function() {
  if (typeof __privateGet(this, _options).fastStart !== "object")
    return;
  let upperBound = 0;
  let sampleCounts = [
    __privateGet(this, _options).fastStart.expectedVideoChunks,
    __privateGet(this, _options).fastStart.expectedAudioChunks
  ];
  for (let n of sampleCounts) {
    if (!n)
      continue;
    upperBound += (4 + 4) * Math.ceil(2 / 3 * n);
    upperBound += 4 * n;
    upperBound += (4 + 4 + 4) * Math.ceil(2 / 3 * n);
    upperBound += 4 * n;
    upperBound += 8 * n;
  }
  upperBound += 4096;
  return upperBound;
};
_prepareTracks = /* @__PURE__ */ new WeakSet();
prepareTracks_fn = function() {
  if (__privateGet(this, _options).video) {
    __privateSet(this, _videoTrack, {
      id: 1,
      info: {
        type: "video",
        codec: __privateGet(this, _options).video.codec,
        width: __privateGet(this, _options).video.width,
        height: __privateGet(this, _options).video.height,
        rotation: __privateGet(this, _options).video.rotation ?? 0,
        decoderConfig: null
      },
      // The fallback contains many common frame rates as factors
      timescale: __privateGet(this, _options).video.frameRate ?? 57600,
      samples: [],
      finalizedChunks: [],
      currentChunk: null,
      firstDecodeTimestamp: void 0,
      lastDecodeTimestamp: -1,
      timeToSampleTable: [],
      compositionTimeOffsetTable: [],
      lastTimescaleUnits: null,
      lastSample: null,
      compactlyCodedChunkTable: []
    });
  }
  if (__privateGet(this, _options).audio) {
    __privateSet(this, _audioTrack, {
      id: __privateGet(this, _options).video ? 2 : 1,
      info: {
        type: "audio",
        codec: __privateGet(this, _options).audio.codec,
        numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
        sampleRate: __privateGet(this, _options).audio.sampleRate,
        decoderConfig: null
      },
      timescale: __privateGet(this, _options).audio.sampleRate,
      samples: [],
      finalizedChunks: [],
      currentChunk: null,
      firstDecodeTimestamp: void 0,
      lastDecodeTimestamp: -1,
      timeToSampleTable: [],
      compositionTimeOffsetTable: [],
      lastTimescaleUnits: null,
      lastSample: null,
      compactlyCodedChunkTable: []
    });
    if (__privateGet(this, _options).audio.codec === "aac") {
      let guessedCodecPrivate = __privateMethod(this, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn).call(
        this,
        2,
        // Object type for AAC-LC, since it's the most common
        __privateGet(this, _options).audio.sampleRate,
        __privateGet(this, _options).audio.numberOfChannels
      );
      __privateGet(this, _audioTrack).info.decoderConfig = {
        codec: __privateGet(this, _options).audio.codec,
        description: guessedCodecPrivate,
        numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
        sampleRate: __privateGet(this, _options).audio.sampleRate
      };
    }
  }
};
_generateMpeg4AudioSpecificConfig = /* @__PURE__ */ new WeakSet();
generateMpeg4AudioSpecificConfig_fn = function(objectType, sampleRate, numberOfChannels) {
  let frequencyIndices = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
  let frequencyIndex = frequencyIndices.indexOf(sampleRate);
  let channelConfig = numberOfChannels;
  let configBits = "";
  configBits += objectType.toString(2).padStart(5, "0");
  configBits += frequencyIndex.toString(2).padStart(4, "0");
  if (frequencyIndex === 15)
    configBits += sampleRate.toString(2).padStart(24, "0");
  configBits += channelConfig.toString(2).padStart(4, "0");
  let paddingLength = Math.ceil(configBits.length / 8) * 8;
  configBits = configBits.padEnd(paddingLength, "0");
  let configBytes = new Uint8Array(configBits.length / 8);
  for (let i = 0; i < configBits.length; i += 8) {
    configBytes[i / 8] = parseInt(configBits.slice(i, i + 8), 2);
  }
  return configBytes;
};
_createSampleForTrack = /* @__PURE__ */ new WeakSet();
createSampleForTrack_fn = function(track, data2, type, timestamp, duration, meta, compositionTimeOffset) {
  let presentationTimestampInSeconds = timestamp / 1e6;
  let decodeTimestampInSeconds = (timestamp - (compositionTimeOffset ?? 0)) / 1e6;
  let durationInSeconds = duration / 1e6;
  let adjusted = __privateMethod(this, _validateTimestamp, validateTimestamp_fn).call(this, presentationTimestampInSeconds, decodeTimestampInSeconds, track);
  presentationTimestampInSeconds = adjusted.presentationTimestamp;
  decodeTimestampInSeconds = adjusted.decodeTimestamp;
  if (meta?.decoderConfig) {
    if (track.info.decoderConfig === null) {
      track.info.decoderConfig = meta.decoderConfig;
    } else {
      Object.assign(track.info.decoderConfig, meta.decoderConfig);
    }
  }
  let sample = {
    presentationTimestamp: presentationTimestampInSeconds,
    decodeTimestamp: decodeTimestampInSeconds,
    duration: durationInSeconds,
    data: data2,
    size: data2.byteLength,
    type,
    // Will be refined once the next sample comes in
    timescaleUnitsToNextSample: intoTimescale(durationInSeconds, track.timescale)
  };
  return sample;
};
_addSampleToTrack = /* @__PURE__ */ new WeakSet();
addSampleToTrack_fn = function(track, sample) {
  if (__privateGet(this, _options).fastStart !== "fragmented") {
    track.samples.push(sample);
  }
  const sampleCompositionTimeOffset = intoTimescale(sample.presentationTimestamp - sample.decodeTimestamp, track.timescale);
  if (track.lastTimescaleUnits !== null) {
    let timescaleUnits = intoTimescale(sample.decodeTimestamp, track.timescale, false);
    let delta = Math.round(timescaleUnits - track.lastTimescaleUnits);
    track.lastTimescaleUnits += delta;
    track.lastSample.timescaleUnitsToNextSample = delta;
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      let lastTableEntry = last(track.timeToSampleTable);
      if (lastTableEntry.sampleCount === 1) {
        lastTableEntry.sampleDelta = delta;
        lastTableEntry.sampleCount++;
      } else if (lastTableEntry.sampleDelta === delta) {
        lastTableEntry.sampleCount++;
      } else {
        lastTableEntry.sampleCount--;
        track.timeToSampleTable.push({
          sampleCount: 2,
          sampleDelta: delta
        });
      }
      const lastCompositionTimeOffsetTableEntry = last(track.compositionTimeOffsetTable);
      if (lastCompositionTimeOffsetTableEntry.sampleCompositionTimeOffset === sampleCompositionTimeOffset) {
        lastCompositionTimeOffsetTableEntry.sampleCount++;
      } else {
        track.compositionTimeOffsetTable.push({
          sampleCount: 1,
          sampleCompositionTimeOffset
        });
      }
    }
  } else {
    track.lastTimescaleUnits = 0;
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      track.timeToSampleTable.push({
        sampleCount: 1,
        sampleDelta: intoTimescale(sample.duration, track.timescale)
      });
      track.compositionTimeOffsetTable.push({
        sampleCount: 1,
        sampleCompositionTimeOffset
      });
    }
  }
  track.lastSample = sample;
  let beginNewChunk = false;
  if (!track.currentChunk) {
    beginNewChunk = true;
  } else {
    let currentChunkDuration = sample.presentationTimestamp - track.currentChunk.startTimestamp;
    if (__privateGet(this, _options).fastStart === "fragmented") {
      let mostImportantTrack = __privateGet(this, _videoTrack) ?? __privateGet(this, _audioTrack);
      const chunkDuration = __privateGet(this, _options).minFragmentDuration ?? 1;
      if (track === mostImportantTrack && sample.type === "key" && currentChunkDuration >= chunkDuration) {
        beginNewChunk = true;
        __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this);
      }
    } else {
      beginNewChunk = currentChunkDuration >= 0.5;
    }
  }
  if (beginNewChunk) {
    if (track.currentChunk) {
      __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, track);
    }
    track.currentChunk = {
      startTimestamp: sample.presentationTimestamp,
      samples: []
    };
  }
  track.currentChunk.samples.push(sample);
};
_validateTimestamp = /* @__PURE__ */ new WeakSet();
validateTimestamp_fn = function(presentationTimestamp, decodeTimestamp, track) {
  const strictTimestampBehavior = __privateGet(this, _options).firstTimestampBehavior === "strict";
  const noLastDecodeTimestamp = track.lastDecodeTimestamp === -1;
  const timestampNonZero = decodeTimestamp !== 0;
  if (strictTimestampBehavior && noLastDecodeTimestamp && timestampNonZero) {
    throw new Error(
      `The first chunk for your media track must have a timestamp of 0 (received DTS=${decodeTimestamp}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`
    );
  } else if (__privateGet(this, _options).firstTimestampBehavior === "offset" || __privateGet(this, _options).firstTimestampBehavior === "cross-track-offset") {
    if (track.firstDecodeTimestamp === void 0) {
      track.firstDecodeTimestamp = decodeTimestamp;
    }
    let baseDecodeTimestamp;
    if (__privateGet(this, _options).firstTimestampBehavior === "offset") {
      baseDecodeTimestamp = track.firstDecodeTimestamp;
    } else {
      baseDecodeTimestamp = Math.min(
        __privateGet(this, _videoTrack)?.firstDecodeTimestamp ?? Infinity,
        __privateGet(this, _audioTrack)?.firstDecodeTimestamp ?? Infinity
      );
    }
    decodeTimestamp -= baseDecodeTimestamp;
    presentationTimestamp -= baseDecodeTimestamp;
  }
  if (decodeTimestamp < track.lastDecodeTimestamp) {
    throw new Error(
      `Timestamps must be monotonically increasing (DTS went from ${track.lastDecodeTimestamp * 1e6} to ${decodeTimestamp * 1e6}).`
    );
  }
  track.lastDecodeTimestamp = decodeTimestamp;
  return { presentationTimestamp, decodeTimestamp };
};
_finalizeCurrentChunk = /* @__PURE__ */ new WeakSet();
finalizeCurrentChunk_fn = function(track) {
  if (__privateGet(this, _options).fastStart === "fragmented") {
    throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");
  }
  if (!track.currentChunk)
    return;
  track.finalizedChunks.push(track.currentChunk);
  __privateGet(this, _finalizedChunks).push(track.currentChunk);
  if (track.compactlyCodedChunkTable.length === 0 || last(track.compactlyCodedChunkTable).samplesPerChunk !== track.currentChunk.samples.length) {
    track.compactlyCodedChunkTable.push({
      firstChunk: track.finalizedChunks.length,
      // 1-indexed
      samplesPerChunk: track.currentChunk.samples.length
    });
  }
  if (__privateGet(this, _options).fastStart === "in-memory") {
    track.currentChunk.offset = 0;
    return;
  }
  track.currentChunk.offset = __privateGet(this, _writer).pos;
  for (let sample of track.currentChunk.samples) {
    __privateGet(this, _writer).write(sample.data);
    sample.data = null;
  }
  __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
};
_finalizeFragment = /* @__PURE__ */ new WeakSet();
finalizeFragment_fn = function(flushStreamingWriter = true) {
  if (__privateGet(this, _options).fastStart !== "fragmented") {
    throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");
  }
  let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter((track) => track && track.currentChunk);
  if (tracks.length === 0)
    return;
  let fragmentNumber = __privateWrapper(this, _nextFragmentNumber)._++;
  if (fragmentNumber === 1) {
    let movieBox = moov(tracks, __privateGet(this, _creationTime), true);
    __privateGet(this, _writer).writeBox(movieBox);
  }
  let moofOffset = __privateGet(this, _writer).pos;
  let moofBox = moof(fragmentNumber, tracks);
  __privateGet(this, _writer).writeBox(moofBox);
  {
    let mdatBox = mdat(false);
    let totalTrackSampleSize = 0;
    for (let track of tracks) {
      for (let sample of track.currentChunk.samples) {
        totalTrackSampleSize += sample.size;
      }
    }
    let mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
    if (mdatSize >= 2 ** 32) {
      mdatBox.largeSize = true;
      mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
    }
    mdatBox.size = mdatSize;
    __privateGet(this, _writer).writeBox(mdatBox);
  }
  for (let track of tracks) {
    track.currentChunk.offset = __privateGet(this, _writer).pos;
    track.currentChunk.moofOffset = moofOffset;
    for (let sample of track.currentChunk.samples) {
      __privateGet(this, _writer).write(sample.data);
      sample.data = null;
    }
  }
  let endPos = __privateGet(this, _writer).pos;
  __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(moofBox));
  let newMoofBox = moof(fragmentNumber, tracks);
  __privateGet(this, _writer).writeBox(newMoofBox);
  __privateGet(this, _writer).seek(endPos);
  for (let track of tracks) {
    track.finalizedChunks.push(track.currentChunk);
    __privateGet(this, _finalizedChunks).push(track.currentChunk);
    track.currentChunk = null;
  }
  if (flushStreamingWriter) {
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  }
};
_maybeFlushStreamingTargetWriter = /* @__PURE__ */ new WeakSet();
maybeFlushStreamingTargetWriter_fn = function() {
  if (__privateGet(this, _writer) instanceof StreamTargetWriter) {
    __privateGet(this, _writer).flush();
  }
};
_ensureNotFinalized = /* @__PURE__ */ new WeakSet();
ensureNotFinalized_fn = function() {
  if (__privateGet(this, _finalized)) {
    throw new Error("Cannot add new video or audio chunks after the file has been finalized.");
  }
};

// src/lib/engine/encode.ts
var yieldChannel2 = typeof MessageChannel !== "undefined" ? new MessageChannel() : null;

// src/lib/engine/shorts.ts
var SHORT_TONES = [
  "neutral",
  "up",
  "down",
  "down",
  "up",
  "neutral",
  "gold",
  "up",
  "gold"
];
var hostZoneFrom = Infinity;
var RAIL_SAFE_RIGHT = 940;
function pickShortMoments(tl) {
  const byType = (t) => tl.beats.find((b) => b.beat.scene.type === t);
  const mk = (type, title2, native, durMs, hooks, cropX = 0.22, lead = 300, key) => {
    const b = key ? tl.beats.find((x) => x.beat.scene.sceneKey === key) : byType(type);
    if (!b) return null;
    return { startMs: b.startMs + lead, durMs, title: title2, hooks, cropX, native };
  };
  const list = [
    // THE AURUM SHORTS — six moments from the estate film, loss-first titles.
    // The signature moment: the two numbers collide into "Confident. And
    // unfinished." (the film's own hook, retold with NEW information in
    // each re-statement hook).
    mk(
      "twinNumbers",
      "67% confident. 53% unfinished.",
      "text",
      4e4,
      ["same survey, both numbers", "the majority is sure \u2014 and incomplete"],
      0.18
    ),
    // the myth stamp — NO EVIDENCE slams (the debunk short)
    mk(
      "stampCard",
      'The "70% rule" has no evidence.',
      "text",
      32e3,
      ["one flawed 1987 study", "the myth causes what it predicts"],
      0.22
    ),
    // the readiness gap bars — heirs are not prepared
    mk(
      "barsCompare",
      'Only 20% of heirs are "very prepared".',
      "stats",
      36e3,
      ["the readiness gap is measured", "45% fear their heirs lack experience"],
      0.05,
      300,
      "pe-heirs"
    ),
    // the balance scale — the central post-2025 trade-off
    mk(
      "balanceScale",
      "Gift now, or hold until death?",
      "stats",
      38e3,
      ["step-up vs estate inclusion", "the wrong gift trades one tax for another"],
      0.16
    ),
    // the regime board — state law does not follow federal law
    mk(
      "stateMap",
      "Your state may tax at $1M.",
      "stats",
      34e3,
      ["12 states + DC levy their own", "NY\u2019s 5% cliff taxes the whole estate"],
      0.05
    ),
    // the scorecard — the save moment
    mk(
      "scorecard",
      "The 5-layer test: is your plan finished?",
      "stats",
      42e3,
      ["documents \xB7 people \xB7 governance \xB7 tax \xB7 rhythm", "a review in the last 12 months \u2014 or not"],
      0.05
    )
  ];
  return list.filter((x) => x !== null);
}
function beatAt2(tl, tMs) {
  for (const b of tl.beats) {
    if (tMs >= b.startMs && tMs < b.endMs) return b;
  }
  return tl.beats.length ? tl.beats[tl.beats.length - 1] : void 0;
}
function beatSceneTypeAt(tl, tMs) {
  return beatAt2(tl, tMs)?.beat.scene.type;
}
function scenePropsAt(tl, tMs) {
  return beatAt2(tl, tMs)?.beat.scene || {};
}
var CAPTION_BASE_NATIVE = 1260;
var HOST_GROUND2 = 1640;
var HOST_SCALE_SHORTS = 2.9;
function drawShortHost(ctx, tl, tMs, gesture, alpha, look, seed, react = 0) {
  if (alpha <= 0) return;
  if (tMs < hostZoneFrom) return;
  const speaking = tl.voIntervals.some((v) => tMs >= v.start - 150 && tMs <= v.end + 250);
  let pose = Stickman.poseAt(tMs, { gesture, speaking });
  if (react > 0.02) pose = blendPose(pose, POSES.shock, clamp01(react * 1.1));
  let talk = 0;
  const line = tl.captionLines.find((l) => tMs >= l.start - 120 && tMs <= l.end + 260);
  if (line && speaking) {
    talk = talkAt(tMs - line.start, line.words.map((w) => w.t - line.start));
  }
  talk = Math.max(talk, 0.85 * react);
  drawStickmanV2(ctx, 540, HOST_GROUND2, HOST_SCALE_SHORTS, tMs, { pose, alpha, look, talk, jaw2x: react > 0.3 ? 1.6 : 1 }, seed);
}
function drawShortSource(ctx, source) {
  if (!source) return;
  ctx.save();
  setFont(ctx, 28, 400, FONT_UI);
  ctx.fillStyle = PALETTE.inkFaint;
  ctx.textAlign = "left";
  ctx.fillText(`Source: ${source}`, 90, 1690);
  ctx.restore();
}
function drawNativeVerticalText(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.85, seed: 221, gold: 0.45 });
  lightRays(ctx, W, H, tMs, { alpha: 0.4 });
  const beat = beatAt2(tl, tMs);
  const lines = beat?.beat.scene?.lines || [];
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const SERIF = FONT_DISPLAY;
  const maxTextW = W - 72 * 2;
  let size = 92;
  setFont(ctx, size, 700, SERIF);
  let widest = Math.max(1, ...lines.map((ln) => ctx.measureText(ln).width));
  if (widest > maxTextW) size = Math.max(46, Math.floor(size * maxTextW / widest));
  const bandCy = 700;
  const step = size * 1.22;
  lines.forEach((ln, i) => {
    const ap = clamp01((t - 160 - i * 620) / 700);
    if (ap <= 0) return;
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.textAlign = "center";
    const scale = 0.94 + 0.06 * (ap >= 1 ? 1 : ap);
    ctx.translate(W / 2, bandCy + (i - (lines.length - 1) / 2) * step + step / 2);
    ctx.scale(scale, scale);
    setFont(ctx, size, 700, SERIF);
    ctx.fillStyle = i === 1 ? PALETTE.goldDeep : PALETTE.ink;
    ctx.fillText(ln, 0, 0);
    ctx.restore();
  });
  const up2 = clamp01((t - 1500) / 700);
  if (up2 > 0) {
    ctx.save();
    ctx.globalAlpha = up2;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    const w = 380 * up2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - w / 2, bandCy + (lines.length - 1) / 2 * step + step);
    ctx.lineTo(W / 2 + w / 2, bandCy + (lines.length - 1) / 2 * step + step);
    ctx.stroke();
    ctx.restore();
  }
  if (t > 1800) sparkles(ctx, W / 2, bandCy, tMs, 1800, { count: 10, radius: 240 });
  const hp = clamp01((t - 2200) / 600);
  if (hp > 0) drawShortHost(ctx, tl, tMs, "count2", hp, -0.6, 31);
}
function drawNativeVerticalK(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 1, seed: 21, gold: 0.6 });
  lightRays(ctx, W, H, tMs, { alpha: 0.5 });
  const kx = W * 0.5;
  const ky = 730;
  const beat = tl.beats.find((b) => tMs >= b.startMs && tMs < b.endMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const S_MAX = 278;
  if (730 + 1.31 * S_MAX > 1116 - 20) throw new Error("shorts:K-bounds \u2014 the K3D bottom enters the caption band");
  const S = 210 + (S_MAX - 210) * clamp01((t - 3e3) / 1200);
  const growP = clamp01((t - 400) / 2300);
  const upP = clamp01((t - 400) / 1900);
  const dnP = clamp01((t - 1100) / 1900);
  ctx.save();
  ctx.lineCap = "round";
  if (upP > 0) {
    ctx.strokeStyle = PALETTE.up;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(kx, ky + S * 0.1);
    ctx.lineTo(kx + S * 1.15 * upP, ky - S * 1.05 * upP);
    ctx.stroke();
    const g = ctx.createRadialGradient(
      kx + S * 1.15 * upP,
      ky - S * 1.05 * upP,
      0,
      kx + S * 1.15 * upP,
      ky - S * 1.05 * upP,
      42
    );
    g.addColorStop(0, rgba(PALETTE.up, 0.4));
    g.addColorStop(0.6, rgba(PALETTE.up, 0.14));
    g.addColorStop(1, rgba(PALETTE.up, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(kx + S * 1.15 * upP, ky - S * 1.05 * upP, 42, 0, Math.PI * 2);
    ctx.fill();
  }
  if (dnP > 0) {
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(kx, ky + S * 0.1);
    ctx.lineTo(kx + S * 1.15 * dnP, ky + S * 1.05 * dnP);
    ctx.stroke();
    const g = ctx.createRadialGradient(
      kx + S * 1.15 * dnP,
      ky + S * 1.05 * dnP,
      0,
      kx + S * 1.15 * dnP,
      ky + S * 1.05 * dnP,
      42
    );
    g.addColorStop(0, rgba(PALETTE.down, 0.4));
    g.addColorStop(0.6, rgba(PALETTE.down, 0.14));
    g.addColorStop(1, rgba(PALETTE.down, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(kx + S * 1.15 * dnP, ky + S * 1.05 * dnP, 42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (growP > 0.55) {
    const kA = clamp01((growP - 0.55) / 0.45);
    ctx.save();
    ctx.globalAlpha = kA;
    drawK3D(ctx, kx, ky, S, 1, tMs);
    ctx.restore();
    const dotA = clamp01((t - 2600) / 600);
    if (dotA > 0) {
      ctx.save();
      ctx.globalAlpha = dotA;
      ctx.fillStyle = PALETTE.up;
      ctx.beginPath();
      ctx.arc(kx + S * 0.9, ky - S * 0.82, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.down;
      ctx.beginPath();
      ctx.arc(kx + S * 0.9, ky + S * 0.82, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const lblA = clamp01((t - 3e3) / 700);
  if (lblA > 0) {
    ctx.save();
    ctx.globalAlpha = lblA;
    setFont(ctx, 30, 700);
    ctx.textAlign = "right";
    const mktY = Math.min(ky - S * 1.05 - 60, 350);
    const moodY = ky + S * 1.25;
    ctx.fillStyle = PALETTE.up;
    ctx.fillText("THE MARKET", RAIL_SAFE_RIGHT, mktY);
    ctx.fillStyle = PALETTE.down;
    ctx.fillText("THE MOOD", RAIL_SAFE_RIGHT, moodY);
    const tipUpX = kx + S * 1.15, tipUpY = ky - S * 1.05;
    const tipDnX = kx + S * 1.15, tipDnY = ky + S * 1.05;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = rgba(PALETTE.up, 0.6 * lblA);
    ctx.beginPath();
    ctx.moveTo(RAIL_SAFE_RIGHT - ctx.measureText("THE MARKET").width - 14, mktY - 6);
    ctx.lineTo(tipUpX + 14, tipUpY - 12);
    ctx.stroke();
    ctx.strokeStyle = rgba(PALETTE.down, 0.6 * lblA);
    ctx.beginPath();
    ctx.moveTo(RAIL_SAFE_RIGHT - ctx.measureText("THE MOOD").width - 14, moodY - 26);
    ctx.lineTo(tipDnX + 14, tipDnY + 16);
    ctx.stroke();
    setFont(ctx, 40, 700, FONT_DISPLAY);
    ctx.textAlign = "center";
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText("beyond the document", kx, ky - S * 1.18);
    ctx.restore();
  }
  const relT = Math.max(0, tMs - (beat ? beat.startMs : 0));
  const reactK = clamp01((relT - 500) / 500) * (1 - clamp01((relT - 1900) / 800));
  drawShortHost(ctx, tl, tMs, "present", clamp01(t / 400), 0.85, 5, reactK);
}
function drawNativeVerticalStats(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.9, seed: 61, gold: 0.45 });
  lightRays(ctx, W, H, tMs, { alpha: 0.4 });
  const beat = beatAt2(tl, tMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const s = scenePropsAt(tl, tMs);
  const cards = (s.cards || []).slice(0, 3);
  const x = 84;
  const w = W - 84 * 2;
  const h = 210;
  const openP = clamp01(t / 260) * clamp01((1750 - t) / 550);
  if (openP > 0) {
    ctx.save();
    ctx.globalAlpha = openP;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    setFont(ctx, 300, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.fillText("12.4%", W / 2, 880);
    setFont(ctx, 46, 700, FONT_UI);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText("of it reached you", W / 2, 1010);
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, W / 2 - 220, 1050, 440 * clamp01(t / 400), 8, 4);
    ctx.fill();
    ctx.restore();
  }
  cards.forEach((c, i) => {
    const p = clamp01((t - 600 - i * 800) / 900);
    if (p <= 0) return;
    const y = 380 + i * 232;
    const tone = TONE(c.tone || "up");
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 1.6);
    ctx.translate(0, (1 - easeOutCubic(p)) * 26);
    card(ctx, x, y, w, h, { r: 26 });
    ctx.fillStyle = tone.main;
    roundRect(ctx, x + 34, y + 26, 64 * p, 7, 3.5);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    setFont(ctx, 84, 700, FONT_DISPLAY);
    ctx.fillStyle = tone.main;
    ctx.fillText(String(c.big), x + 40, y + 118);
    if (c.tag) {
      setFont(ctx, 28, 600, FONT_UI);
      const tw = ctx.measureText(c.tag).width;
      const tagX = x + w - 40 - tw - 28;
      if (tagX > x + 260) {
        ctx.fillStyle = tone.soft;
        roundRect(ctx, tagX, y + 28, tw + 28, 36, 18);
        ctx.fill();
        ctx.fillStyle = tone.main;
        ctx.fillText(c.tag, tagX + 14, y + 52);
      }
    }
    setFont(ctx, 28, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    let line = "";
    const words = String(c.label).split(" ");
    let ly = y + 158;
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > w - 80 && line) {
        ctx.fillText(line, x + 40, ly);
        ly += 30;
        line = word;
        if (ly > y + 188) break;
      } else {
        line = test;
      }
    }
    if (line && ly <= y + 190) ctx.fillText(line, x + 40, ly);
    ctx.restore();
    if (t > 1400 + i * 800 && t < 1400 + i * 800 + 900) {
      sparkles(ctx, x + w / 2, y + 60, tMs, t - (1400 + i * 800), { count: 8, radius: 130 });
    }
  });
  drawShortSource(ctx, s.source);
  drawShortHost(ctx, tl, tMs, "present", clamp01((t - 1e3) / 600), 0.5, 19);
}
function drawNativeVerticalParadox(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.9, seed: 55, gold: 0.55 });
  lightRays(ctx, W, H, tMs, { alpha: 0.45 });
  const beat = beatAt2(tl, tMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const cx = W / 2;
  const wp = clamp01(t / 700);
  const sp = clamp01((t - 1400) / 600);
  ctx.save();
  ctx.globalAlpha = wp;
  ctx.textAlign = "center";
  setFont(ctx, 84, 700, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText("PARADOX", cx, 500);
  if (sp > 0) {
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    const sw = 560;
    ctx.beginPath();
    ctx.moveTo(cx - sw / 2, 464);
    ctx.lineTo(cx - sw / 2 + sw * easeOutCubic(sp), 448);
    ctx.stroke();
  }
  ctx.restore();
  const kp = clamp01((t - 2200) / 900);
  if (kp > 0) {
    ctx.save();
    ctx.globalAlpha = kp;
    drawK3D(ctx, cx, 800, 130, 1, tMs);
    ctx.restore();
  }
  const lines = [
    "the state may tax at $1M \u2014 federal law does not follow",
    "because most of it was never really in the market",
    "and those in it have more riding on it than ever"
  ];
  lines.forEach((ln, i) => {
    const lp = clamp01((t - 2800 - i * 700) / 700);
    if (lp <= 0) return;
    ctx.save();
    ctx.globalAlpha = lp;
    ctx.textAlign = "center";
    setFont(ctx, 28, 600, FONT_UI);
    ctx.fillStyle = i === 2 ? PALETTE.goldDeep : PALETTE.inkSoft;
    ctx.fillText(ln, cx, 975 + i * 48);
    ctx.restore();
  });
  drawShortHost(ctx, tl, tMs, "aha", clamp01((t - 600) / 500), 0.5, 23);
}
function drawNativeVerticalGauge(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.9, seed: 161, gold: 0.4 });
  lightRays(ctx, W, H, tMs, { alpha: 0.4 });
  const beat = beatAt2(tl, tMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const s = scenePropsAt(tl, tMs);
  const debates = (s.debates || []).slice(0, 2);
  debates.forEach((d, i) => {
    const ap = clamp01((t - 400 - i * 600) / 700);
    if (ap <= 0) return;
    const x = 84;
    const w = W - 84 * 2;
    const y = 380 + i * 138;
    ctx.save();
    ctx.globalAlpha = ap;
    card(ctx, x, y, w, 124, { r: 24 });
    setFont(ctx, 28, 700, FONT_UI);
    ctx.textAlign = "left";
    ctx.fillStyle = i === 0 ? PALETTE.up : PALETTE.down;
    ctx.fillText(d.who, x + 36, y + 44);
    setFont(ctx, 28, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    let line = "";
    const words = String(d.line).split(" ");
    let ly = y + 84;
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > w - 72 && line) {
        ctx.fillText(line, x + 36, ly);
        ly += 28;
        line = word;
        if (ly > y + 112) break;
      } else {
        line = test;
      }
    }
    if (line && ly <= y + 114) ctx.fillText(line, x + 36, ly);
    ctx.restore();
  });
  gauge(ctx, {
    cx: W * 0.5,
    cy: 870,
    r: 160,
    value: s.gaugeTo || 48,
    p: clamp01((t - 1200) / 2200),
    t,
    label: "Zandi\u2019s model \xB7 most alarmed point"
  });
  const cp = clamp01((t - 3200) / 700);
  if (cp > 0 && s.coinChip) {
    ctx.save();
    ctx.globalAlpha = cp;
    setFont(ctx, 28, 700, FONT_UI);
    const txt = s.coinChip;
    const tw = ctx.measureText(txt).width;
    const x = W * 0.5 - tw / 2 - 28;
    const y = 940;
    ctx.fillStyle = PALETTE.goldWash;
    roundRect(ctx, x, y, tw + 56, 56, 28);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PALETTE.gold;
    roundRect(ctx, x, y, tw + 56, 56, 28);
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldDeep;
    ctx.textAlign = "left";
    ctx.fillText(txt, x + 28, y + 37);
    ctx.restore();
  }
  drawShortSource(ctx, s.source);
}
function drawNativeVerticalPump(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.9, seed: 151, gold: 0.5 });
  lightRays(ctx, W, H, tMs, { alpha: 0.45 });
  const beat = beatAt2(tl, tMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const s = scenePropsAt(tl, tMs);
  const px = W * 0.5;
  const py = 380;
  const ap = clamp01(t / 800);
  ctx.save();
  ctx.globalAlpha = ap;
  card(ctx, px - 120, py, 240, 370, { r: 26 });
  ctx.fillStyle = PALETTE.goldWash;
  roundRect(ctx, px - 95, py + 30, 190, 120, 18);
  ctx.fill();
  setFont(ctx, 44, 700, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.textAlign = "center";
  ctx.fillText("GAS", px, py + 102);
  const roll = t / 300 % 10;
  setFont(ctx, 40, 700, FONT_UI);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`$${(3.2 + Math.abs(Math.sin(roll)) * 0.9).toFixed(2)}`, px, py + 220);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px + 120, py + 60);
  ctx.quadraticCurveTo(px + 200, py + 120, px + 150, py + 210);
  ctx.stroke();
  ctx.restore();
  const cards = (s.cards || []).slice(0, 2);
  cards.forEach((c, i) => {
    const cap = clamp01((t - 1e3 - i * 900) / 800);
    if (cap <= 0) return;
    const x = i === 0 ? 140 : 552;
    const cw2 = 388;
    const y = 780;
    ctx.save();
    ctx.globalAlpha = cap;
    ctx.translate(0, (1 - easeOutCubic(cap)) * 40);
    const tone = TONE(c.tone);
    card(ctx, x, y, cw2, 250, { r: 26 });
    const whoTxt = String(c.who).toUpperCase();
    setFont(ctx, 28, 700, FONT_UI);
    ctx.fillStyle = tone.main;
    ctx.textAlign = "left";
    const maxHW = cw2 - 64;
    let ruleY = y + 72;
    if (ctx.measureText(whoTxt).width <= maxHW) {
      ctx.fillText(whoTxt, x + 32, y + 52);
    } else {
      const wds = whoTxt.split(" ");
      let l1 = "";
      for (const wd of wds) {
        const test = l1 ? l1 + " " + wd : wd;
        if (ctx.measureText(test).width > maxHW && l1) break;
        l1 = test;
      }
      const l2 = whoTxt.slice(l1.length).trim();
      ctx.fillText(l1, x + 32, y + 46);
      ctx.fillText(l2, x + 32, y + 76);
      ruleY = y + 94;
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = rgba(tone.main, 0.4);
    ctx.beginPath();
    ctx.moveTo(x + 32, ruleY);
    ctx.lineTo(x + 180, ruleY);
    ctx.stroke();
    const maxSW = cw2 - 64;
    let sy = y + 140;
    (c.stats || []).slice(0, 2).forEach((st, j) => {
      let size = 38;
      setFont(ctx, size, 700, FONT_UI);
      while (ctx.measureText(st).width > maxSW && size > 26) {
        size -= 2;
        setFont(ctx, size, 700, FONT_UI);
      }
      ctx.fillStyle = j === 0 ? tone.main : PALETTE.ink;
      if (ctx.measureText(st).width <= maxSW) {
        ctx.fillText(st, x + 32, sy);
        sy += 56;
      } else {
        const words = String(st).split(" ");
        const rows2 = [];
        let line = "";
        for (const wd of words) {
          const test = line ? line + " " + wd : wd;
          if (ctx.measureText(test).width > maxSW && line) {
            rows2.push(line);
            line = wd;
          } else {
            line = test;
          }
        }
        if (line) rows2.push(line);
        rows2.slice(0, 2).forEach((r) => {
          ctx.fillText(r, x + 32, sy);
          sy += 36;
        });
      }
    });
    ctx.restore();
  });
  if (t > 3e3) sparkles(ctx, px, py + 180, tMs, 3e3, { count: 8, radius: 150 });
  drawShortHost(ctx, tl, tMs, "present", clamp01((t - 1200) / 600), 0.5, 25);
  drawShortSource(ctx, s.source);
}
function drawNativeVerticalBars(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.9, seed: 71, gold: 0.45 });
  lightRays(ctx, W, H, tMs, { alpha: 0.4 });
  const beat = beatAt2(tl, tMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const s = scenePropsAt(tl, tMs);
  const bars = (s.bars || []).slice(0, 4);
  const x = 84;
  const w = 856;
  const yMax = s.yMax || Math.max(...bars.map((b) => b.value), 1) * 1.15;
  const rowH = 128;
  const y0 = 402;
  bars.forEach((b, i) => {
    const p = clamp01((t - 400 - i * 620) / 900);
    if (p <= 0) return;
    let tag = b.tag;
    if (tag) {
      setFont(ctx, 28, 600, FONT_UI);
      const bw = Math.max(30, b.value / yMax * w * clamp01(p / 0.55));
      if (x + bw + 18 + 108 + ctx.measureText(tag).width + 30 > 940) tag = void 0;
    }
    barRow(ctx, {
      x,
      y: y0 + i * rowH,
      w,
      rowH,
      label: b.label,
      value: b.value,
      maxV: yMax,
      p,
      tone: b.tone,
      tag
    });
    if (t > 1300 + i * 620 && t < 1300 + i * 620 + 800) {
      sparkles(ctx, x + w * 0.5, y0 + i * rowH + 40, tMs, t - (1300 + i * 620), { count: 8, radius: 140 });
    }
  });
  const fc = s.flipCounter;
  if (fc) {
    const ap = clamp01((t - 2600) / 900);
    if (ap > 0) {
      const fy = y0 + bars.length * rowH + 8;
      ctx.save();
      ctx.globalAlpha = ap;
      card(ctx, x, fy, w, 118, { r: 24 });
      setFont(ctx, 58, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.down;
      ctx.textAlign = "left";
      const v = fc.from + (fc.to - fc.from) * easeOutCubic(ap);
      ctx.fillText(`${v.toFixed(0)}%`, x + 36, fy + 76);
      setFont(ctx, 28, 600, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText(fc.label, x + 190, fy + 52);
      ctx.fillStyle = PALETTE.goldDeep;
      ctx.fillText(fc.tag, x + 190, fy + 88);
      ctx.restore();
    }
  }
  const rc = s.rememberChip;
  if (rc) {
    const ap = clamp01((t - 3600) / 800);
    if (ap > 0) {
      setFont(ctx, 28, 600, FONT_UI);
      const tw = ctx.measureText(rc).width;
      const cx = W / 2 - tw / 2 - 28;
      const cy = 980;
      const enterE = springTo(0, 1, Math.min(Math.max(t - 3600, 0), 420), 200, 24);
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.translate(0, (1 - enterE) * 14);
      ctx.fillStyle = PALETTE.goldWash;
      roundRect(ctx, cx, cy, tw + 56, 54, 27);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = PALETTE.gold;
      roundRect(ctx, cx, cy, tw + 56, 54, 27);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldDeep;
      ctx.textAlign = "left";
      ctx.fillText(rc, cx + 28, cy + 36);
      ctx.restore();
    }
  }
  drawShortSource(ctx, s.source);
  drawShortHost(ctx, tl, tMs, "present", clamp01((t - 900) / 600), 0.5, 19);
}
function drawNativeVerticalJourney(ctx, W, H, tl, tMs) {
  bokehField(ctx, W, H, tMs, { intensity: 0.9, seed: 81, gold: 0.4 });
  lightRays(ctx, W, H, tMs, { alpha: 0.4 });
  const beat = beatAt2(tl, tMs);
  const t = beat ? Math.max(0, tMs - beat.startMs) : tMs % 4e3;
  const s = scenePropsAt(tl, tMs);
  const bt = beat ? Math.max(0, tMs - beat.startMs) : tMs;
  const series = (s.series || []).map((sr) => ({
    name: sr.name,
    tone: sr.tone,
    points: sr.points
  }));
  const single = series.length ? series : [{ name: "", tone: "up", points: s.points || [] }];
  if (series.length > 1) {
    single.forEach((sr, i) => {
      const lx = 84 + i * 470;
      const ap = clamp01((t - 250 - i * 180) / 450);
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.fillStyle = TONE(sr.tone).main;
      roundRect(ctx, lx, 420, 46, 12, 6);
      ctx.fill();
      setFont(ctx, 28, 600, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = "left";
      ctx.fillText(sr.name, lx + 58, 432);
      ctx.restore();
    });
  }
  const extraStats = (s.extraStats || []).slice(0, 2);
  const chartH = extraStats.length ? 470 : 540;
  lineChart(ctx, {
    x: 84,
    y: 460 + (series.length > 1 ? 34 : 0),
    w: 856,
    h: chartH,
    series: single,
    annotations: s.annotations || [],
    band: s.band,
    peakBand: s.peakBand,
    p: clamp01(t / 2600),
    t,
    yFormat: s.yFormat || "index",
    xLabels: [
      { at: 0, label: "last Oct" },
      { at: 11, label: "Mar" },
      { at: 20, label: "Jun" },
      { at: 40, label: "today" }
    ],
    revealFrac: s.phase === "recovery" ? Math.max(0.75, clamp01((bt - 800) / 4e3)) : void 0,
    // PHASE 3 item 3.2: the short's draw completes at t=2600 — the endpoint
    // dot pops on its 140ms scale-in instead of hard-swapping.
    doneAt: 2600,
    // PHASE 3 item 3.1: the slide search's camera-safe right bound — the
    // short frame's right margin (1080 − 45), no trucks in the short camera
    slideRightMax: 1035
  });
  extraStats.forEach((st, i) => {
    const ap = clamp01((bt - 1400 - i * 500) / 700);
    if (ap <= 0) return;
    const c = TONE(st.tone || "default");
    const cy = 460 + (series.length > 1 ? 34 : 0) + chartH + 26 + i * 78;
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.fillStyle = c.soft;
    roundRect(ctx, 84, cy, 856, 66, 33);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(c.main, 0.4);
    roundRect(ctx, 84, cy, 856, 66, 33);
    ctx.stroke();
    setFont(ctx, 36, 700, FONT_UI);
    ctx.fillStyle = c.main;
    ctx.textAlign = "left";
    ctx.fillText(st.big, 120, cy + 46);
    setFont(ctx, 28, 600, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const label = st.label.length > 42 ? st.label.slice(0, 41) + "\u2026" : st.label;
    ctx.fillText(label, 250, cy + 43);
    ctx.restore();
  });
  drawShortSource(ctx, s.source);
  drawShortHost(ctx, tl, tMs, "present", clamp01((t - 1e3) / 600), 0.5, 23);
}
var NATIVE_SCENE_TYPES = {
  k: "divergeK",
  text: "bigText",
  stats: "statCards",
  paradox: "paradoxResolve",
  gauge: "recessionGauge",
  pump: "gasPump",
  bars: "barsCompare",
  journey: "chartJourney"
};
var NATIVE_DRAWERS = {
  k: drawNativeVerticalK,
  text: drawNativeVerticalText,
  stats: drawNativeVerticalStats,
  paradox: drawNativeVerticalParadox,
  gauge: drawNativeVerticalGauge,
  pump: drawNativeVerticalPump,
  bars: drawNativeVerticalBars,
  journey: drawNativeVerticalJourney
};
var NATIVE_BY_SCENE_TYPE = Object.fromEntries(
  Object.keys(NATIVE_SCENE_TYPES).map((m) => [NATIVE_SCENE_TYPES[m], m])
);
function drawShortFrame(ctx, offscreen, tl, spec, tMs, opts) {
  const W = 1080, H = 1920;
  paintBg(ctx, W, H, tMs);
  {
    const ch = beatAt2(tl, tMs)?.chapter ?? 0;
    scenePlate(ctx, W, H, SHORT_TONES[Math.min(ch, SHORT_TONES.length - 1)]);
  }
  const activeType = beatSceneTypeAt(tl, tMs);
  const nativeMode = activeType ? NATIVE_BY_SCENE_TYPE[activeType] : void 0;
  const native = nativeMode ? NATIVE_DRAWERS[nativeMode] : null;
  hostZoneFrom = spec.startMs + 2600;
  if (native) {
    native(ctx, W, H, tl, tMs);
  } else {
    const octx = offscreen.getContext("2d");
    drawFrame(octx, tl, tMs, {
      ...opts,
      captions: "off",
      progressBar: false,
      watermark: false
    });
    const fw = W;
    const fh = fw * (1080 / 1920);
    const fy = 410 + (1080 - fh) / 2;
    ctx.save();
    try {
      ctx.filter = "blur(26px)";
    } catch {
    }
    const fhFull = W * (1920 / 1080);
    ctx.drawImage(offscreen, 0, 0, 1920, 1080, (W - W) / 2, (H - fhFull) / 2, W, fhFull);
    ctx.filter = "none";
    ctx.fillStyle = rgba(PALETTE.bgTop, 0.34);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    ctx.drawImage(offscreen, 0, 0, 1920, 1080, 0, fy, fw, fh);
  }
  {
    const rel = tMs - spec.startMs;
    if (rel >= 0 && rel < 2600) {
      const speaking = tl.voIntervals.some((v) => tMs >= v.start - 150 && tMs <= v.end + 250);
      const reactK = spec.native === "k" ? clamp01((rel - 500) / 500) * (1 - clamp01((rel - 1900) / 800)) : 0;
      if (rel < 1400) {
        const ap = clamp01(rel / 220);
        const pose0 = Stickman.poseAt(tMs, {
          gesture: "heroPresent",
          speaking,
          sentenceId: "short-entry",
          prevSentenceId: "short-entry",
          sentenceT: Math.min(rel, 420),
          wordTimes: []
        });
        const pose = reactK > 0.02 ? blendPose(pose0, POSES.shock, clamp01(reactK * 1.1)) : pose0;
        drawStickmanV2(ctx, 540, 1660, 2.6, tMs, { pose, alpha: ap, look: 0.2, faceScale: 1.35, talk: Math.max(0, 0.85 * reactK), jaw2x: reactK > 0.3 ? 1.6 : 1 }, 41);
      } else {
        const wp = clamp01((rel - 1400) / 1200);
        const gy = lerp(1660, HOST_GROUND2, easeOutCubic(wp));
        const sc = lerp(2.6, HOST_SCALE_SHORTS, easeOutCubic(wp));
        const pose0 = Stickman.poseAt(tMs, {
          gesture: "heroPresent",
          speaking,
          sentenceId: "short-entry",
          prevSentenceId: "short-entry",
          sentenceT: Math.min(rel, 420),
          wordTimes: []
        });
        const pose = reactK > 0.02 ? blendPose(pose0, POSES.shock, clamp01(reactK * 1.1)) : pose0;
        drawStickmanV2(ctx, 540, gy, sc, tMs, { pose, alpha: 1, look: 0.4, faceScale: 1.35, talk: Math.max(0, 0.85 * reactK), jaw2x: reactK > 0.3 ? 1.6 : 1 }, 41);
      }
    }
  }
  const inP = easeOutCubic(clamp01((tMs - spec.startMs) / 350));
  ctx.save();
  ctx.translate(W / 2, 250);
  const bandS = 0.86 + 0.14 * inP;
  ctx.scale(bandS, bandS);
  ctx.translate(-W / 2, -250);
  setFont(ctx, 54, 700, FONT_DISPLAY);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = "center";
  const words = spec.title.split(" ");
  const rows = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (ctx.measureText(test).width > 940 && cur) {
      rows.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) rows.push(cur);
  rows.slice(0, 2).forEach((r, i) => ctx.fillText(r, W / 2, 250 + i * 66));
  ctx.fillStyle = PALETTE.up;
  roundRect(ctx, W / 2 - 70 * inP, 250 + Math.min(rows.length, 2) * 66 - 10, 140 * inP, 8, 4);
  ctx.fill();
  ctx.restore();
  if (spec.hooks?.length) {
    const HOOK_AT = [15e3, 3e4];
    const HOOK_DUR = 2400;
    spec.hooks.slice(0, HOOK_AT.length).forEach((hook, i) => {
      const rel = tMs - spec.startMs - HOOK_AT[i];
      if (rel < 0 || rel > HOOK_DUR) return;
      const pin = easeOutCubic(clamp01(rel / 420));
      const out = 1 - clamp01((rel - HOOK_DUR + 320) / 320);
      ctx.save();
      ctx.globalAlpha = Math.min(pin, out);
      setFont(ctx, 44, 700, FONT_DISPLAY);
      const tw = ctx.measureText(hook).width;
      const bw = Math.min(tw + 72, W - 96);
      const bx = -bw + ((W - bw) / 2 + bw) * pin;
      const by = 372;
      ctx.fillStyle = PALETTE.goldWash;
      roundRect(ctx, bx, by, bw, 86, 24);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = PALETTE.gold;
      roundRect(ctx, bx, by, bw, 86, 24);
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "center";
      let hs = 44;
      while (ctx.measureText(hook).width > bw - 64 && hs > 30) {
        hs -= 2;
        setFont(ctx, hs, 700, FONT_DISPLAY);
      }
      ctx.fillText(hook, bx + bw / 2, by + 56);
      ctx.restore();
    });
  }
  drawCaptions(ctx, W, H, tMs, tl.captionLines, {
    mode: opts.captions,
    baseY: native ? CAPTION_BASE_NATIVE : 1560,
    maxRows: 1,
    maxWords: 6
  });
  {
    const rel = tMs - spec.startMs;
    const prog = clamp01(rel / Math.max(1, spec.durMs));
    const bandIn = easeOutCubic(clamp01((rel - 260) / 500));
    ctx.save();
    ctx.globalAlpha = bandIn;
    ctx.strokeStyle = rgba(PALETTE.grid, 0.55);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, 1712);
    ctx.lineTo(W - 72, 1712);
    ctx.stroke();
    setFont(ctx, 28, 600);
    const mark = opts.channelName.toUpperCase();
    const mw = ctx.measureText(mark).width;
    const kx0 = W / 2 - (mw + 46) / 2;
    ctx.fillStyle = PALETTE.goldDeep;
    ctx.textAlign = "left";
    ctx.fillText(mark, kx0 + 46, 1766);
    ctx.save();
    ctx.translate(kx0 + 16, 1752);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -14);
    ctx.moveTo(2, 0);
    ctx.lineTo(15, -14);
    ctx.moveTo(2, 0);
    ctx.lineTo(15, 14);
    ctx.stroke();
    ctx.restore();
    const tw = W - 144;
    const ty = 1806;
    ctx.fillStyle = rgba(PALETTE.track, 0.9);
    roundRect(ctx, 72, ty - 5, tw, 10, 5);
    ctx.fill();
    const fw = tw * prog * bandIn;
    if (fw > 8) {
      ctx.fillStyle = PALETTE.gold;
      roundRect(ctx, 72, ty - 5, fw, 10, 5);
      ctx.fill();
    }
    for (const hk of [15e3, 3e4]) {
      const hp = hk / Math.max(1, spec.durMs);
      if (hp >= 1) continue;
      ctx.fillStyle = PALETTE.inkSoft;
      roundRect(ctx, 72 + tw * hp - 2, ty - 12, 4, 24, 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  POSES,
  SCRIPT,
  areaRegistry,
  beatAt,
  buildTimeline,
  chapterAt,
  collectViolations,
  collisionGuard,
  drainDupValueViolations,
  drainEventLog,
  drainLawViolations,
  drainPoseLawViolations,
  drawFrame,
  drawIdleFrame,
  drawShortFrame,
  drawStickmanV2,
  floorViolationCount,
  gapAfter,
  handGlyph,
  labelDebug,
  lawViolationCount,
  noveltyBeats,
  pacingGateLog,
  pickShortMoments,
  registerText,
  renderMix,
  resetEventLog,
  resetFloorViolations,
  resetLabelDebug,
  resetLawViolations,
  resetOccupancy,
  resetQcViolations,
  retentionEvents,
  splitSentences,
  youtubeChapters
});

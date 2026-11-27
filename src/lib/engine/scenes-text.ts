/**
 * AURUM statement scenes: the hard-cut serif statement, the stamp slam,
 * the editorial quote card, and the five-layer scorecard (the save frame).
 * Typography owns these frames — no furniture, no figure, whisper grain.
 */

import { clamp01, easeOutCubic, easeOutBack, hash01, springTo } from './easing';
import {
  PALETTE, rgba, roundRect, setFont, card, chip, mixHex,
  FONT_DISPLAY, FONT_UI, LABEL_FLOOR,
} from './theme';
import { impactRing, microShake, slideUp, popIn, subjectHalo } from './effects';
import { sourceTag, wrapText } from './charts';
import { Stickman, POSES } from './stickman';
import { drawStickmanV2, talkAt } from './stickman-v2';
import { registerText } from './collision';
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
  } = {}
): void {
  const { ctx, H, t, beatT, speaking, wordTimes, wordTexts } = g;
  const scale = opts.scale ?? 1.4;
  const groundY = opts.groundY ?? H * 0.72;
  const look = opts.look ?? 0.72;
  const pose = Stickman.poseAt(beatT, {
    gesture: opts.gesture ?? 'present',
    speaking,
    seed: 5,
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
    wordTimes,
    words: wordTexts,
    pointBias: look >= 0 ? 'right' : 'left',
  });
  subjectHalo(ctx, x, groundY - 130 * scale * 0.6, 300 * scale * 0.62, 0.62);
  drawStickmanV2(ctx, x, groundY, scale, t, {
    pose,
    look,
    talk: speaking ? talkAt(beatT, wordTimes) : 0,
    scarf: true,
    faceScale: 1.1,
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
}
void POSES;

function bg(g: SceneCtx): void {
  const { ctx, W, H, t, chapterTone } = g;
  const tone = chapterTone ?? 'neutral';
  paintBg(ctx, W, H, t, tone);
  scenePlate(ctx, W, H, tone, 0.88, null, { furniture: false });
}

// ══════════════════════════════════════════════════════════════════════════════
// BIG TEXT — the hard-cut serif statement (the film's loudest frames)
// ══════════════════════════════════════════════════════════════════════════════
export function bigTextScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const lines = (s.lines as string[]) ?? [];
  const n = lines.length;
  const size = n >= 3 ? 84 : n === 2 ? 92 : 100;
  const lh = size * 1.24;
  // B1: the statement shifts into the content column; the Steward owns the
  // left third (the film's loudest frames gain the person saying them).
  const centerX = W * 0.60;
  const startY = H / 2 - ((n - 1) * lh) / 2 + 10;

  lines.forEach((ln, i) => {
    const la = clamp01((t - i * 240) / 380);
    if (la <= 0) return;
    // the slam — a scale drop from 1.06 with an easeOutBack settle
    const sc = 1 + (1 - easeOutBack(clamp01((t - i * 240) / 520))) * 0.05;
    ctx.save();
    ctx.globalAlpha = la;
    ctx.translate(centerX, startY + i * lh);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    setFont(ctx, size, 800, FONT_DISPLAY);
    ctx.fillStyle = i === n - 1 && n > 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.fillText(ln, 0, 0);
    registerText(`bigText:${i}`, centerX - 700, startY + i * lh - size, 1400, size * 1.3);
    ctx.restore();
  });
  declareOnScreenHeadline(lines.join(' '));

  // the impact grammar — one ring + shake on the final line's landing
  const landT = (n - 1) * 240 + 160;
  if (t > landT && t < landT + 700) {
    impactRing(ctx, centerX, startY + (n - 1) * lh, t, landT, 340, 1.3, PALETTE.gold);
    microShake(t, landT);
  }
  // the underline sweep — the statement's gold rule
  const ua = clamp01((t - landT) / 500);
  if (ua > 0) {
    const uw = 560 * easeOutCubic(ua);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(centerX - uw / 2, startY + (n - 1) * lh + 64);
    ctx.lineTo(centerX + uw / 2, startY + (n - 1) * lh + 64);
    ctx.stroke();
  }

  // B1 — the Steward beside the statement, cleared point at the type block.
  stewardText(g, W * 0.165, {
    scale: 1.45,
    groundY: H * 0.72,
    look: 0.72,
    pointAt: {
      x: centerX - 560,
      y: startY + Math.max(0, n - 1) * lh - size * 0.8,
      w: 1120,
      h: size * 1.4,
      hand: 'point',
    },
  });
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

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(sc, sc);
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

  // the slam events
  if (t < 800) {
    microShake(t, 340);
    impactRing(ctx, cx, cy, t, 340, 320, 1.4, main);
  }

  // the sub line
  if (sub) {
    const sa = clamp01((t - 620) / 450);
    if (sa > 0) {
      ctx.save();
      ctx.globalAlpha = sa;
      setFont(ctx, 44, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'center';
      ctx.fillText(sub, W * 0.58, H * 0.585);
      ctx.restore();
    }
  }
  // the data chip
  if (dataChip) {
    const a = clamp01((t - 900) / 420);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const label = `${dataChip.big} — ${dataChip.label}`;
      chip(ctx, label, W * 0.58 - 380, H * 0.66, { size: 32, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.5) });
      ctx.restore();
    }
  }
  declareOnScreenHeadline(stamp);

  // B1 — the Steward beside the stamp plate (cleared point, never crowding
  // the wax-seal slam).
  stewardText(g, W * 0.155, {
    scale: 1.45,
    groundY: H * 0.72,
    look: 0.72,
    pointAt: { x: cx - pw / 2 - 6, y: cy - ph / 2, w: pw + 12, h: ph, hand: 'point' },
  });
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
  const by = H * 0.235, bh = H * 0.52;
  const sup = slideUp(t, 640, 40);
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
  lines.forEach((ln, i) => {
    const la = clamp01((t - 380 - i * 260) / 380);
    if (la <= 0) return;
    ctx.save();
    ctx.globalAlpha = la;
    setFont(ctx, 56, 700, FONT_DISPLAY);
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.goldDisplay : PALETTE.inkDeep;
    ctx.textAlign = 'left';
    ctx.fillText(ln, W * 0.345, by + 200 + i * 76);
    registerText(`quote:${i}`, W * 0.34, by + 160 + i * 76, W * 0.52, 64);
    ctx.restore();
  });
  declareOnScreenHeadline(lines.join(' '));

  // the pull-quote bar — draws top→bottom on the left edge
  const barH = (lines.length * 76 + 40) * clamp01((t - 300) / 700);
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

  if (s.source) sourceTag(ctx, W, String(s.source), H - 60);

  // B1 — the Steward beside the quote panel (cleared point at its edge).
  stewardText(g, W * 0.165, {
    scale: 1.45,
    groundY: H * 0.72,
    look: 0.72,
    pointAt: { x: W * 0.275, y: by, w: 70, h: bh, hand: 'point' },
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// SCORECARD — the five-layer test (the save-worthy frame)
// ══════════════════════════════════════════════════════════════════════════════
const LAYERS = [
  { n: 1, name: 'Documents', desc: 'will, POAs, directives, the right trusts — current, signed, and FUNDED' },
  { n: 2, name: 'People', desc: 'staged exposure to real decisions before the transfer — an apprenticeship' },
  { n: 3, name: 'Governance', desc: 'who decides what after you\u2019re gone — and a dispute path that isn\u2019t \u201clitigate\u201d' },
  { n: 4, name: 'Tax architecture', desc: 'every structure priced: basis vs inclusion, your state\u2019s regime, flexibility provisions' },
  { n: 5, name: 'Rhythm', desc: 'a review in the last 12 months — and the next one already on the calendar' },
];

export function scorecardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  bg(g);
  const focus = typeof s.focus === 'number' ? (s.focus as number) : -1;

  // the header — the ledger title
  ctx.save();
  ctx.globalAlpha = clamp01(t / 360);
  setFont(ctx, LABEL_FLOOR, 700, FONT_UI);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  ctx.fillText('THE FIVE-LAYER TEST', W * 0.285, H * 0.135);
  // the "screenshot this" chip
  if (focus >= 0) {
    chip(ctx, 'SCREENSHOT THIS', W * 0.775, H * 0.112, { size: 30, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.55) });
  }
  ctx.restore();

  // the five rows — the ledger
  // B1: the ledger shifts into the content column; the Steward owns the
  // left third and touches the ACTIVE layer (the save frame gains the
  // person running the test).
  const rowH = focus >= 0 ? 112 : 100;
  const topY = H * 0.165;
  const lw = W * 0.62;
  const lx = W * 0.285;

  LAYERS.forEach((layer, i) => {
    const ra = clamp01((t - 200 - i * 200) / 380);
    if (ra <= 0) return;
    const y = topY + i * (rowH + 12);
    const active = i === focus;
    const passed = focus < 0 ? false : i <= focus;
    const sup = slideUp(t - 200 - i * 200, 520, 28);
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
    ctx.arc(lx + 64, y + rowH / 2, active ? 42 : 34, 0, Math.PI * 2);
    ctx.fillStyle = active ? rgba(PALETTE.gold, 0.22) : rgba(PALETTE.gold, 0.10);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, active ? 0.9 : 0.4);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    setFont(ctx, active ? 44 : 36, 800, FONT_DISPLAY);
    ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkSoft;
    ctx.textAlign = 'center';
    ctx.fillText(String(layer.n), lx + 64, y + rowH / 2 + (active ? 15 : 12));
    // the name + desc
    setFont(ctx, active ? 44 : 38, 700, FONT_DISPLAY);
    ctx.fillStyle = active ? PALETTE.inkDeep : PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText(layer.name, lx + 130, y + (active ? 52 : 56));
    registerText(`layer:${i}`, lx, y, lw, rowH);
    setFont(ctx, 28, 400, FONT_UI);
    ctx.fillStyle = PALETTE.inkSoft;
    const ds = wrapText(ctx, layer.desc, lw - 420, 28, 400);
    ds.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, lx + 130, y + (active ? 90 : 88) + li * 34));
    // the checkmark — layers up to focus
    if (passed) {
      ctx.save();
      ctx.globalAlpha = clamp01((t - 200 - i * 200 - 400) / 380);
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

  // the footer verdict line (after layer 5)
  if (focus === 4) {
    const fa = clamp01((t - 1600) / 500);
    if (fa > 0) {
      ctx.save();
      ctx.globalAlpha = fa;
      setFont(ctx, 42, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.textAlign = 'center';
      ctx.fillText('A plan is finished when all five are true.', W * 0.595, Math.min(topY + 5 * (rowH + 12) + 76, CAPTION_GUARD));
      ctx.restore();
      declareOnScreenHeadline('a plan is finished when all five are true');
    }
  } else if (focus < 0) {
    const fa = clamp01((t - 1300) / 500);
    if (fa > 0) {
      ctx.save();
      ctx.globalAlpha = fa;
      setFont(ctx, 38, 500, FONT_UI);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'center';
      ctx.fillText('run your own plan against it — or better, run it with your attorney', W * 0.595, topY + 5 * (rowH + 12) + 60);
      ctx.restore();
    }
  }

  // B1/B2 — the Steward runs the test with you: fingertip ON the active
  // layer's row (touch verb; out-of-reach rows clamp the arm toward the
  // row — the engine's documented grammar); before the layers build, a
  // cleared point at the ledger.
  if (focus >= 0) {
    stewardText(g, lx - 155, {
      scale: 1.4,
      groundY: H * 0.74,
      look: 0.72,
      pointAt: { x: lx, y: topY + focus * (rowH + 12), w: lw, h: rowH, touch: true, hand: 'point' },
    });
  } else {
    stewardText(g, lx - 155, {
      scale: 1.4,
      groundY: H * 0.74,
      look: 0.72,
      pointAt: { x: lx, y: topY, w: lw, h: 5 * (rowH + 12), hand: 'point' },
    });
  }
}

const CAPTION_GUARD = 980;
void springTo; void popIn; void chip;

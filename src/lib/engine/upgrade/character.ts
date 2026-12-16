/**
 * upgrade/character.ts — THE STEWARD 2.0 spec as data (U-05). One CHARACTER
 * object that the rig renderer and every scene read, so the silhouette can
 * never drift. The Becker silhouette law (nameable in 3s at 320px) as data:
 * round glasses + crimson scarf + gold waistcoat, ivory drawn body, navy
 * flared trouser. Accessories are GATED (anti-accretion law). Cast variants
 * give the two-shot Prof a DIFFERENT value so two people read at feed scale.
 */

export const STEWARD = {
  name: 'The Steward',
  glasses: { r: 0.032, bridge: 0.018, ink: '#20262F' },
  scarf: { main: '#C0524A', deep: '#8C3530', tailLen: 0.16, knotW: 0.05 },
  vest: { main: '#C9A25E', deep: '#96763B', hem: 0.58, span: 0.42 },
  shirt: { main: '#E9E2CF', shade: '#D8CFB6' },
  trouser: { main: '#1B2434', flare: 1.55 },
  shoe: { main: '#4A3627', len: 0.055 },
  hair: { ink: '#20262F', style: 'short' },
  face: {
    eyeR: 0.012, pupil: 0.006, glint: true,
    brows: ['flat', 'raise', 'knit', 'arch'] as const,
    mouth: ['neutral', 'smile', 'open', 'press'] as const,
    blinkMs: 140, blinkEveryMs: 4200,
  },
  motion: {
    spring: { stiffness: 170, damping: 21 },
    walkCadence: 0.9,
    gestureHoldMs: [420, 900] as const,
    idleBreath: { amp: 0.006, periodMs: 2600 },
  },
  gates: {
    watchFob: { on: (rig: number) => rig >= 1.0 },
    monogram: { on: (rig: number) => rig >= 2.2 },
    cuff: { on: () => true },
    satchel: { on: () => false },
  },
  // U-05 / F-06: cast variants — DIFFERENT people, one pencil. The prof's
  // body value drops two steps so the pair reads as two people at 320px.
  variants: {
    steward: { bodyFill: '#EFE8D8', farFill: '#C9C2B0', scarf: '#C0524A', scarfDeep: '#8C3530', vest: true },
    prof:    { bodyFill: '#B8C0CE', farFill: '#8E97A8', scarf: '#3E7C6F', scarfDeep: '#2C5A50', vest: false },
    walker:  { bodyFill: '#9AA3B2', farFill: '#767F8E', scarf: null, vest: false },
  },
} as const;

/**
 * GESTURE LAW (F-04): a named gesture vocabulary + two bans.
 *  BAN-1 (head avoidance): a gesture whose hand target sits inside the head
 *  circle's guard ring is re-solved OUTWARD — the mitten can never plate
 *  the face.
 *  BAN-2 (payoff register): sentences matching the payoff-word list never
 *  receive hand-at-face classes at all — payoffs get presenting gestures.
 */
export const GESTURES = ['present', 'count1', 'count2', 'count3', 'open-palm',
  'place', 'step-aside', 'listen', 'lean-in', 'verdict-point', 'face-touch'] as const;
export type GestureName = typeof GESTURES[number];

export const PAYOFF_WORDS = /\b(twist|paradox|record|know|verify|proof|evidence|never|always)\b/i;

/** Head-avoidance solve: push a hand target out of the head guard ring. */
export function avoidHead(
  hand: { x: number; y: number },
  head: { x: number; y: number; r: number },
  guardScale = 1.35,
): { x: number; y: number } {
  const R = head.r * guardScale;
  const dx = hand.x - head.x, dy = hand.y - head.y;
  const d = Math.hypot(dx, dy);
  if (d >= R) return hand;
  const nd = d || 1;
  return { x: head.x + dx / nd * R, y: head.y + dy / nd * R };
}

/** Does this sentence lock out face-touch gestures? (BAN-2) */
export function payoffLock(vo: string): boolean {
  return PAYOFF_WORDS.test(vo);
}

/**
 * drawStewardFace — eyes, brows, mouth in ONE place (v2 has these spread
 * through 4,300 lines). Sized in rig units so it survives 320px.
 */
export function drawStewardFace(
  ctx: CanvasRenderingContext2D,
  head: { x: number; y: number; r: number },
  expr: { brow?: number; mouth?: number; pupilDx?: number; pupilDy?: number; blink?: number; talk?: number },
): void {
  const ink = STEWARD.glasses.ink;
  const er = head.r * 0.20;
  const ex = head.r * 0.34;
  const ey = -head.r * 0.10;
  ctx.save();
  ctx.translate(head.x, head.y);
  const lid = Math.max(0, Math.min(1, expr.blink ?? 0));
  ctx.strokeStyle = ink;
  ctx.lineWidth = head.r * 0.14;
  const rimR = head.r * 0.44;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * ex, ey, rimR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-ex + rimR * 0.3, ey - rimR * 0.08);
  ctx.quadraticCurveTo(0, ey - rimR * 0.24, ex - rimR * 0.3, ey - rimR * 0.08);
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#F6F1E3';
    ctx.beginPath(); ctx.arc(s * ex, ey, er, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink;
    const px = (expr.pupilDx ?? 0) * er * 0.5, py = (expr.pupilDy ?? 0) * er * 0.5;
    ctx.beginPath(); ctx.arc(s * ex + px, ey + py, er * 0.5 * (1 - lid * 0.7), 0, Math.PI * 2); ctx.fill();
    if (lid > 0) {
      ctx.fillStyle = '#EFE8D8';
      ctx.beginPath(); ctx.ellipse(s * ex, ey, er, er * lid, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  const browY = -head.r * 0.34;
  const browKind = STEWARD.face.brows[(expr.brow ?? 0) % 4];
  ctx.lineWidth = head.r * 0.10;
  ctx.beginPath();
  if (browKind === 'raise') { ctx.moveTo(-ex - er, browY - head.r * 0.06); ctx.quadraticCurveTo(-ex, browY - head.r * 0.12, -ex + er, browY); }
  else if (browKind === 'knit') { ctx.moveTo(-ex - er, browY); ctx.quadraticCurveTo(-ex, browY + head.r * 0.08, -ex + er, browY + head.r * 0.02); }
  else if (browKind === 'arch') { ctx.moveTo(-ex - er, browY); ctx.quadraticCurveTo(-ex, browY - head.r * 0.16, -ex + er, browY); }
  else { ctx.moveTo(-ex - er, browY); ctx.lineTo(-ex + er, browY); }
  ctx.stroke();
  const talk = expr.talk ?? 0;
  const mouthY = head.r * 0.42;
  ctx.lineWidth = head.r * 0.10;
  if (talk > 0.05 || (expr.mouth ?? 0) === 2) {
    ctx.beginPath();
    ctx.ellipse(0, mouthY, head.r * (0.16 + talk * 0.10), head.r * (0.03 + talk * 0.11), 0, 0, Math.PI * 2);
    ctx.fillStyle = ink; ctx.fill();
  } else if ((expr.mouth ?? 0) === 1) {
    ctx.beginPath();
    ctx.quadraticCurveTo(0, mouthY + head.r * 0.10, head.r * 0.22, mouthY - head.r * 0.02);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-head.r * 0.16, mouthY);
    ctx.lineTo(head.r * 0.16, mouthY);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * The score, as DATA — single source of truth for the three bed renderers:
 * the deterministic DSP fallback in audio.ts, the MIDI exporter
 * (midi-export.ts), and the offline soundfont bed render (sf2.ts +
 * scripts/render-bed.mjs).
 *
 * THE AURUM IDENTITY — deliberately NOT the previous film's score:
 *   · Key: D natural minor (the previous film: C major / A-minor relative)
 *   · Tempo: 66 BPM — maestoso, a boardroom pulse, not a commute
 *   · Instruments: warm string pad + ORCHESTRAL HARP arpeggio + soft
 *     fingered bass + a whisper of kit (the previous film: felt piano)
 *   · The brand gesture: the SEAL MOTIF — F4→C5→A4→D5, a rising "stamp"
 *     arpeggio that lands on the tonic — quoted by the show theme and
 *     sounded on every chapter card.
 *
 * Pure data + pure functions. No browser APIs, no audio buffers — runs
 * identically in the studio page, the render harness, and node scripts.
 */

import { seededRandom } from './easing';

export const SR_BGM = 24000;
export const BPM = 66;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const LOOP_BARS = 4;
export const LOOP_DUR = BAR * LOOP_BARS; // ≈ 14.55 s
export const LOOP_LEN = Math.round(LOOP_DUR * SR_BGM);

// ── Note vocabulary ──────────────────────────────────────────────────────────

const NOTE_VALUES: Record<string, number> = {
  C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
  'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
};

/** 'C3' → MIDI 48 (C4 = 60). Unknown names fall back to 60. */
export function midiOf(note: string): number {
  const m = note.match(/^([A-G]#?)(-?\d)$/);
  if (!m) return 60;
  return NOTE_VALUES[m[1]] + (Number(m[2]) + 1) * 12;
}

export const CHORDS: Record<string, { root: string; notes: string[] }> = {
  Dm9:    { root: 'D3', notes: ['D3', 'F3', 'A3', 'E4', 'C5'] },
  Gm9:    { root: 'G3', notes: ['G3', 'Bb3', 'D4', 'F4', 'A4'] },
  Bbmaj7: { root: 'Bb2', notes: ['Bb2', 'D3', 'F3', 'A3', 'D4'] },
  Fmaj9:  { root: 'F3', notes: ['F3', 'A3', 'C4', 'E4', 'G4'] },
  C9:     { root: 'C3', notes: ['C3', 'E3', 'G3', 'Bb3', 'D4'] },
  A7:     { root: 'A2', notes: ['A2', 'C#4', 'E4', 'G4', 'A3'] },
};

export type Mood = 'overture' | 'evidence' | 'gravity' | 'insight' | 'aspire' | 'legacy';

export const PROGRESSIONS: Record<Mood, string[]> = {
  overture: ['Dm9', 'Bbmaj7', 'Fmaj9', 'Gm9'],
  evidence: ['Gm9', 'Dm9', 'Bbmaj7', 'Fmaj9'],
  gravity:  ['Dm9', 'A7', 'Bbmaj7', 'Gm9'],
  insight:  ['Bbmaj7', 'Fmaj9', 'Gm9', 'Dm9'],
  aspire:   ['Fmaj9', 'C9', 'Dm9', 'Bbmaj7'],
  legacy:   ['Dm9', 'Bbmaj7', 'Gm9', 'Dm9'],
};

/** All distinct moods used by the chapter map (bed render covers these). */
export const MOODS: Mood[] = ['overture', 'evidence', 'gravity', 'insight', 'aspire', 'legacy'];

// The 8-chapter emotional map: cold open → evidence → people → governance →
// the technical prices → rhythm → the scorecard → the close.
export const CHAPTER_MOODS: Mood[] = [
  'overture', 'evidence', 'gravity', 'insight', 'gravity', 'evidence', 'aspire', 'legacy',
];

export function levelFor(mood: Mood, vol: number): number {
  const base = 0.5 * vol;
  switch (mood) {
    case 'overture': return base * 0.72;
    case 'gravity': return base * 0.62;
    case 'insight': return base * 0.80;
    case 'evidence': return base * 0.85;
    case 'aspire': return base * 0.95;
    case 'legacy': return base * 0.85;
  }
}

// ── The score ────────────────────────────────────────────────────────────────

export type VoiceName = 'pad' | 'harp' | 'bass' | 'shaker' | 'kick';

/**
 * One played note. `vel`/`pan` carry the DSP score's relative values (the
 * DSP fallback renders them 1:1); `midiVelocityFor()` maps them to musical
 * MIDI velocities for the soundfont/MIDI renderers.
 */
export interface ScoreNote {
  voice: VoiceName;
  midi: number;
  startSec: number;
  durSec: number;
  vel: number;
  pan: number;
}

/**
 * General MIDI mapping for the soundfont render: harp arpeggio → Orchestral
 * Harp (46), warm pad → String Ensemble (48), soft bass → Fingered Electric
 * Bass (33), DSP shaker/kick → the GM drum kit (bank 128). The engine's own
 * seal-motif chimes and whooshes are NOT part of this map — they stay
 * hand-drawn DSP on top of the bed.
 */
export const GM_MAP: Record<VoiceName, { bank: number; program: number; drum: boolean }> = {
  pad:    { bank: 0,   program: 48, drum: false }, // String Ensemble 1
  harp:   { bank: 0,   program: 46, drum: false }, // Orchestral Harp
  bass:   { bank: 0,   program: 33, drum: false }, // Electric Bass (finger)
  shaker: { bank: 128, program: 0,  drum: true  }, // GM kit · closed hi-hat (key 42)
  kick:   { bank: 128, program: 0,  drum: true  }, // GM kit · bass drum 1 (key 36)
};

/** Percussion keys for the drum voices (ignored for melodic voices). */
export const DRUM_KEYS: Record<'shaker' | 'kick', number> = {
  shaker: 42, // Closed Hi-Hat
  kick: 36,   // Bass Drum 1
};

/** DSP score velocity → musical MIDI velocity (1..127), per voice. */
export function midiVelocityFor(n: ScoreNote): number {
  let v: number;
  switch (n.voice) {
    case 'pad':  v = 30 + n.vel * 90;  break; // soft string bed
    case 'harp': v = 40 + n.vel * 260; break; // the harp arpeggio
    case 'bass': v = 45 + n.vel * 180; break;
    case 'shaker': v = 25 + n.vel * 350; break;
    case 'kick': v = 50 + n.vel * 200; break;
  }
  return Math.max(1, Math.min(127, Math.round(v)));
}

/**
 * One 4-bar loop of a mood as note events. Deterministic per (mood, variant).
 * The rng consumption order is stable within this file (the DSP bed and the
 * SF2 bed consume the same note stream).
 */
export function moodScore(mood: Mood, variant: number): ScoreNote[] {
  const notes: ScoreNote[] = [];
  const rng = seededRandom(variant * 977 + mood.length * 131 + 17);
  const prog = PROGRESSIONS[mood];
  const eighth = BEAT * 0.5;

  const NOISE_DRAWS_PER_HIT = Math.round(0.12 * SR_BGM);
  const burnShakerNoise = (hits: number) => {
    for (let h = 0; h < hits; h++) for (let i = 0; i < NOISE_DRAWS_PER_HIT; i++) rng();
  };

  for (let bar = 0; bar < LOOP_BARS; bar++) {
    const barT = bar * BAR;
    const chordName = prog[bar % 4];
    const chord = CHORDS[chordName];

    // pad — full bar, every chord tone
    chord.notes.forEach((n) => {
      notes.push({ voice: 'pad', midi: midiOf(n), startSec: barT, durSec: BAR * 1.02, vel: 0.30, pan: 0 });
    });
    // bass — the root, half notes (the maestoso gait)
    notes.push({ voice: 'bass', midi: midiOf(chord.root), startSec: barT, durSec: BAR * 0.46, vel: 0.40, pan: 0 });
    notes.push({ voice: 'bass', midi: midiOf(chord.root), startSec: barT + BAR * 0.5, durSec: BAR * 0.42, vel: 0.30, pan: 0 });

    // drum bed — only the moving moods carry the kit, and quietly
    if (mood === 'evidence' || mood === 'aspire') {
      notes.push({ voice: 'kick', midi: DRUM_KEYS.kick, startSec: barT, durSec: 0.3, vel: 0.30, pan: 0 });
      for (let e = 0; e < 4; e++) {
        const accent = e % 2 === 0 ? 0.7 : 0.42;
        notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + e * BEAT, durSec: 0.12, vel: 0.26 * accent, pan: 0 });
      }
      burnShakerNoise(4);
    }

    // the harp arpeggio — the melody of the bed
    const arpNotes = [...chord.notes.slice(1), chord.notes[1]];
    const density =
      mood === 'gravity' ? 0.42
      : mood === 'overture' ? 0.55
      : mood === 'legacy' ? 0.5
      : mood === 'insight' ? 0.68
      : 0.85;
    for (let step = 0; step < 8; step++) {
      if (rng() < density) {
        const ni = (step + bar + variant) % arpNotes.length;
        let note = arpNotes[ni];
        if (rng() < 0.12) {
          note = note.replace(/(\d)$/, (d) => String(Number(d) + 1));
        }
        const swing = (rng() - 0.5) * 0.03;
        const vel = 0.40 + rng() * 0.24;
        const pan = (rng() - 0.5) * 1.0;
        const startSec = Math.max(0, barT + step * eighth + swing);
        notes.push({ voice: 'harp', midi: midiOf(note), startSec, durSec: 1.8, vel, pan });
      }
    }
  }

  return notes;
}

/** Absolute DSP velocities for a mood loop at a given mix volume. */
export function scaledScore(mood: Mood, variant: number, vol: number): ScoreNote[] {
  const lv = levelFor(mood, vol);
  return moodScore(mood, variant).map((n) => ({ ...n, vel: n.vel * lv }));
}

// ── THE SHOW THEME — 8 bars, stated at the cold open, the twist, the close ──
// The theme QUOTES the seal motif (F4→C5→A4→D5 — the brand sound on every
// chapter card) as its opening gesture, then answers it with a falling D-minor
// resolution. Same key and chord language as the beds, 66 BPM, fully
// deterministic — pure data, no rng, so every statement is identical.

export const THEME_BARS = 8;
export const THEME_DUR = BAR * THEME_BARS; // ≈ 29.1 s

/** The theme's own progression — a minor-question → tonic-answer arc. */
const THEME_PROGRESSION = ['Dm9', 'Bbmaj7', 'Fmaj9', 'Gm9', 'Dm9', 'Bbmaj7', 'C9', 'Dm9'];

/** [midi, bar, beat, durBeats, vel, pan] — the melody, phrase by phrase. */
const THEME_MELODY: Array<[number, number, number, number, number, number]> = [
  // phrase 1 — the seal-motif quote, calm: F4 … C5
  [65, 0, 0, 2, 0.46, -0.15],
  [72, 0, 2, 2, 0.42, 0.20],
  // phrase 1 answer — the motif's rise: A4 → D5 (the "stamp" lands)
  [69, 1, 0, 1.5, 0.46, 0.10],
  [74, 1, 1.5, 2.5, 0.50, 0.00],
  // phrase 2 — falling over Bbmaj7: F5? no — D5 C5 A4
  [74, 2, 0, 1, 0.40, 0.10],
  [72, 2, 1, 1, 0.38, -0.10],
  [69, 2, 2, 2, 0.42, 0.00],
  // over Gm9: G4 A4 Bb4
  [67, 3, 0, 2, 0.40, -0.20],
  [69, 3, 2, 1, 0.38, 0.10],
  [70, 3, 3, 1, 0.38, 0.20],
  // phrase 3 — the question returns over Dm9: F4 … C5 again, a step higher
  [65, 4, 0, 2, 0.44, -0.10],
  [72, 4, 2, 1, 0.40, 0.20],
  [74, 4, 3, 1, 0.42, 0.00],
  // settles: D5 C5
  [74, 5, 0, 2, 0.44, 0.10],
  [72, 5, 2, 2, 0.38, -0.20],
  // phrase 4 — the walk home over C9: G4 … A4 C5
  [67, 6, 0, 2, 0.42, 0.00],
  [69, 6, 2, 0.5, 0.36, 0.20],
  [72, 6, 2.5, 0.5, 0.38, 0.25],
  // resolution — D5 held over Dm9 (the tonic, the seal fully landed)
  [74, 7, 0, 4, 0.52, 0.00],
];

/**
 * The theme as note events, truncated to `bars` (2 = the signature quote,
 * 4 = the A-phrase statement, 8 = the full arc). Melody in the harp voice,
 * soft pad chords, single-note bass, off-beat shaker in the back half only.
 */
export function themeScore(bars: number = THEME_BARS): ScoreNote[] {
  const notes: ScoreNote[] = [];
  const nBars = Math.max(1, Math.min(THEME_BARS, bars));
  for (let bar = 0; bar < nBars; bar++) {
    const barT = bar * BAR;
    const chord = CHORDS[THEME_PROGRESSION[bar]];
    chord.notes.forEach((n) => {
      notes.push({ voice: 'pad', midi: midiOf(n), startSec: barT, durSec: BAR * 1.02, vel: 0.10, pan: 0 });
    });
    notes.push({ voice: 'bass', midi: midiOf(chord.root), startSec: barT, durSec: BAR * 0.92, vel: 0.18, pan: 0 });
    if (bar >= 4) {
      notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 1.5, durSec: 0.12, vel: 0.16, pan: 0 });
      notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 3.5, durSec: 0.12, vel: 0.11, pan: 0 });
    }
  }
  for (const [midi, bar, beat, durBeats, vel, pan] of THEME_MELODY) {
    const startSec = bar * BAR + beat * BEAT;
    if (startSec >= nBars * BAR - 0.05) continue;
    notes.push({ voice: 'harp', midi, startSec, durSec: durBeats * BEAT * 1.1, vel, pan });
  }
  return notes;
}

/** The coda — bar 8 alone (the held D5 over Dm9). */
export function themeCoda(): ScoreNote[] {
  return themeScore(THEME_BARS).filter((n) => n.startSec >= 7 * BAR - 0.05)
    .map((n) => ({ ...n, startSec: n.startSec - 7 * BAR }));
}

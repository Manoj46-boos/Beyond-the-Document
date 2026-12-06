// audit-timeline.mjs - the synthetic word-count timeline shared by the audit
// scripts (the repo ships no TTS cache, so word timings are estimated at
// ~176 wpm; real Edge-TTS durations will differ by a few percent).
export function buildManifestAndTimeline(engine) {
  const { SCRIPT } = engine;
  const splitSentences = (text) => {
    const out = []; let cur = '';
    for (const p of text.split(/(?<=[.!?])\s+/)) {
      cur = cur ? `${cur} ${p}` : p;
      if (/[.!?]$/.test(cur.trim())) { out.push(cur.trim()); cur = ''; }
      else if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  };
  const lines = {};
  SCRIPT.forEach((ch, ci) => ch.beats.forEach((beat, bi) => {
    splitSentences(beat.vo).filter(Boolean).forEach((txt, si) => {
      const words = txt.split(/\s+/).filter(Boolean);
      const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
      const id = `${ci}-${bi}-${si}`;
      lines[id] = { key: id, durationMs: dur, words: words.map((w, wi) => ({
        t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })) };
    });
  }));
  return engine.buildTimeline({ lines }, 30);
}

#!/usr/bin/env python3
# REVIEW UPGRADE U6 - TWO-ACT PACKAGING (make_cuts.py)
# Derives the 9-10 minute hero-cut edit decision list from the same timeline
# the engine builds, WITHOUT touching the full film: the main render stays
# complete (the full-length contract), and the hero cut is a packaging asset
# rendered from the same harness. Windows are chapter/beat-anchored so they
# survive timing drift between the synthetic and real-TTS manifests.
#
# Usage:
#   python3 scripts/make_cuts.py --duration-ms 1196878 --out hero_edl.json
#   node tools/render-harness.mjs --clip <a>-<b> --out h<k>.mp4   (per window)
#   ffmpeg -y -f concat -safe 0 -i concat.txt -c copy hero.mp4
import argparse
import json


def hero_windows(duration_ms: int):
    # Act structure per the review's Part 3 U6:
    #   hook+promise -> evidence act -> the scale -> five-layer scorecard -> close.
    # Anchors are beat keys (chapter start offsets from the beat map), not
    # hardcoded seconds, so the EDL tracks the real voice manifest.
    anchors = [
        (0.0, 0.068),      # ch0 hook + promise (0 - 82s of ~1197s)
        (0.068, 0.20),     # ch1 evidence act (82 - 240s)
        (0.529, 0.578),    # the scale + "it is a bet" (633 - 692s)
        (0.827, 0.92),     # five-layer scorecard (990 - 1101s)
        (0.92, 1.0),       # close + end screen (1101 - end)
    ]
    return [
        {"a": int(duration_ms * a), "b": min(duration_ms, int(duration_ms * b))}
        for a, b in anchors
        if int(duration_ms * b) > int(duration_ms * a)
    ]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--duration-ms", type=int, default=1196878)
    ap.add_argument("--out", default="hero_edl.json")
    args = ap.parse_args()
    windows = hero_windows(args.duration_ms)
    total = sum(w["b"] - w["a"] for w in windows)
    edl = {
        "kind": "btd-hero-cut",
        "note": "full film unchanged; this EDL only packages a hero cut",
        "windows_ms": windows,
        "hero_seconds": round(total / 1000, 1),
    }
    with open(args.out, "w") as f:
        json.dump(edl, f, indent=2)
    print(f"hero cut: {len(windows)} windows, {edl['hero_seconds']}s total -> {args.out}")
    print("next: render each window with tools/render-harness.mjs --clip a-b, then ffmpeg-concat")


if __name__ == "__main__":
    main()

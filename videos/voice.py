"""Speak a scene's script with Kokoro, an open text-to-speech model.

    ~/.cache/kokoro/env/Scripts/python videos/voice.py what-a-matrix-does
    ~/.cache/kokoro/env/Scripts/python videos/voice.py what-a-matrix-does --line d8 --again

Writes one file per line to the scene's voice/ folder, and timing.js, which says how long
each line takes. A film whose lines have names times itself from that, so run this after
changing any words. Lines that have not changed are left alone.

To use your own voice, record a line and save it as voice/d8.m4a, using the line's name.
It is trimmed and measured the next time this runs, and used instead.

Kokoro is kept outside the repository because of its size. To set it up:

    python -m venv ~/.cache/kokoro/env
    ~/.cache/kokoro/env/Scripts/python -m pip install kokoro-onnx==0.7.0

then put kokoro-v1.0.onnx and voices-v1.0.bin, from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0, in
~/.cache/kokoro. The model is Apache 2.0, so what it says may be published.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
KOKORO = Path(os.environ.get("KOKORO_HOME", Path.home() / ".cache" / "kokoro"))
READ_SCRIPT = """
const fs = require('fs'), path = require('path'), dir = process.argv[1];
const page = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const files = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => path.join(dir, m[1])).filter(fs.existsSync);
const s = new Function(files.map((f) => fs.readFileSync(f, 'utf8')).join('\\n;\\n') + '\\n; return SCENE;')();
const lines = s.lines ? s.lines.map((l) => ({ id: l.id, say: l.say }))
  : s.script.map((l, i) => ({ id: String(i + 1).padStart(2, '0'), say: l[3] }));
console.log(JSON.stringify({ named: !!s.lines, lines }));
"""


def trimmed(samples: np.ndarray, rate: int) -> np.ndarray:
    """Without the quiet at either end, so a line starts when it is meant to."""
    loud = np.flatnonzero(np.abs(samples) > 0.006)
    if not loud.size:
        return samples
    edge = int(0.02 * rate)
    return samples[max(0, loud[0] - edge): loud[-1] + edge]


def write(path: Path, samples: np.ndarray, rate: int) -> None:
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes(pcm.tobytes())


def recording(folder: Path, name: str) -> Path | None:
    return next((folder / f"{name}{ext}" for ext in (".m4a", ".mp3") if (folder / f"{name}{ext}").exists()), None)


def main() -> None:
    parser = argparse.ArgumentParser(description="Speak a scene's script.")
    parser.add_argument("name")
    parser.add_argument("--voice", default="af_heart")
    parser.add_argument("--speed", type=float, default=0.92, help="1 is brisk; teaching wants a little less")
    parser.add_argument("--line", nargs="+", help="only these lines, by name")
    parser.add_argument("--again", action="store_true", help="speak them even if nothing has changed")
    args = parser.parse_args()

    scene = HERE / args.name
    done = subprocess.run(["node", "-e", READ_SCRIPT, str(scene)], capture_output=True, check=True)
    script = json.loads(done.stdout.decode("utf-8"))
    folder, timing = scene / "voice", scene / "timing.js"
    folder.mkdir(parents=True, exist_ok=True)
    known = {}
    if timing.exists():
        known = json.loads(re.search(r"\{.*\}", timing.read_text(encoding="utf-8"), re.S).group())

    def save() -> None:
        if script["named"]:
            kept = {line["id"]: known[line["id"]] for line in script["lines"] if line["id"] in known}
            timing.write_text("/* Written by voice.py: how long each line takes to say. */\n"
                              f"var TIMING = {json.dumps(kept, ensure_ascii=False, indent=1)};\n", encoding="utf-8", newline="\n")

    kokoro = None
    for line in script["lines"]:
        name, say = line["id"], line["say"]
        if args.line and name not in args.line:
            continue
        said = f"{args.voice} {args.speed}: {say}"
        own = recording(folder, name)
        if own:
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(own), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"],
                                 capture_output=True, check=True).stdout
            samples, rate, said = trimmed(np.frombuffer(raw, dtype="<f4"), 48000), 48000, f"recorded: {say}"
        elif not args.again and known.get(name, {}).get("said") == said and (folder / f"{name}.wav").exists():
            continue
        else:
            if kokoro is None:
                from kokoro_onnx import (
                    Kokoro,  # slow to load, so only when there is something to say
                )

                kokoro = Kokoro(str(KOKORO / "kokoro-v1.0.onnx"), str(KOKORO / "voices-v1.0.bin"))
            lang = "en-gb" if args.voice.startswith("b") else "en-us"
            samples, rate = kokoro.create(say, voice=args.voice, speed=args.speed, lang=lang)
            samples = trimmed(np.asarray(samples), rate)
            write(folder / f"{name}.wav", samples, rate)
        known[name] = {"seconds": round(len(samples) / rate, 3), "said": said}
        print(f"{name:4} {len(samples) / rate:5.1f} s  {say}", flush=True)
        save()
    save()


if __name__ == "__main__":
    main()

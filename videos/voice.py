"""Speak a scene's script with Kokoro, an open text-to-speech model.

    ~/.cache/kokoro/env/Scripts/python videos/voice.py two-arrows
    ~/.cache/kokoro/env/Scripts/python videos/voice.py two-arrows --voice am_michael --line 6

Writes videos/<name>/voice/01.wav and so on, one per line, which render.mjs picks up.
To use your own voice instead, record a line and save it under the same number.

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
import subprocess
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
KOKORO = Path(os.environ.get("KOKORO_HOME", Path.home() / ".cache" / "kokoro"))
READ_SCRIPT = (
    "const s = new Function(require('fs').readFileSync(process.argv[1], 'utf8') + '; return SCENE')();"
    "console.log(JSON.stringify(s.script.map(([from, to, , say]) => ({ from, to, say }))))"
)


def main() -> None:
    parser = argparse.ArgumentParser(description="Speak a scene's script.")
    parser.add_argument("name")
    parser.add_argument("--voice", default="af_heart")
    parser.add_argument("--speed", type=float, default=1.0)
    parser.add_argument("--line", type=int, nargs="+", help="only these lines, counting from 1")
    parser.add_argument("--out", type=Path, help="write somewhere other than the scene's voice/ folder")
    args = parser.parse_args()

    scene = HERE / args.name / "scene.js"
    done = subprocess.run(["node", "-e", READ_SCRIPT, str(scene)], capture_output=True, check=True)
    lines = json.loads(done.stdout.decode("utf-8"))

    from kokoro_onnx import Kokoro  # slow to load, so only once the arguments make sense

    kokoro = Kokoro(str(KOKORO / "kokoro-v1.0.onnx"), str(KOKORO / "voices-v1.0.bin"))
    folder = args.out or HERE / args.name / "voice"
    folder.mkdir(parents=True, exist_ok=True)
    for number, line in enumerate(lines, 1):
        if args.line and number not in args.line:
            continue
        lang = "en-gb" if args.voice.startswith("b") else "en-us"
        samples, rate = kokoro.create(line["say"], voice=args.voice, speed=args.speed, lang=lang)
        pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
        with wave.open(str(folder / f"{number:02d}.wav"), "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(rate)
            f.writeframes(pcm.tobytes())
        room = line["to"] - line["from"]
        print(f"{number:02d}  {len(samples) / rate:4.1f} s of {room:.1f} s  {line['say']}", flush=True)


if __name__ == "__main__":
    main()

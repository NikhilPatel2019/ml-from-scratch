"""Cut single strokes from the tabla recordings, for music.py to play.

    python videos/tabla.py

The recordings are by Rohit M. A., Amitrajit Bhattacharjee and Preeti Rao, from "4-way
Tabla Stroke Classification with Models Adapted from ADT", https://zenodo.org/records/24908253,
under CC BY 4.0, so a film that uses them has to say so. Each comes with the name and the
time of every stroke. One player is used throughout, so that it is the same pair of drums.
This needs scipy as well as numpy, since some of the recordings are in a format that
Python's own reader does not know.
"""

import json
import wave

import numpy as np
from music import SHELF, onset
from scipy.io import wavfile

PLAYER = "SK_"
# The names in the labels, and the shortest useful sound for each stroke, in seconds.
STROKES = {"na": (("NA", "TAA"), 0.4), "tin": (("TIN",), 0.5), "te": (("TE", "TI"), 0.14), "ge": (("GE", "GHE"), 0.22),
           "ke": (("KE", "KA", "KAT"), 0.16), "dha": (("DHA",), 0.55), "dhin": (("DHIN",), 0.55), "tun": (("TUN",), 0.3)}
KEEP = 8
# Whole phrases, as they were performed: the recording, where the phrase begins, where its last
# stroke falls, and the pitch the drum rings at. Each is a tihai, played three times to land.
PHRASES = {"tihai": ("T4_Tukuda_05", 2.51, 4.88, 532), "tihai-soft": ("T4_Tukuda_02", 2.44, 4.77, 532)}
# Teentaal, sixteen beats in four rows of four, twice round and one beat more: at an easy pace,
# and at twice that. The melody follows the drummer's own time, so every beat is kept.
RHYTHMS = {"teentaal": ("SK_teentaal", 518), "teentaal-fast": ("SK_teentaal_drut", 518)}


def load(path):
    rate, x = wavfile.read(path)
    if x.dtype.kind != "f":
        x = x / 2.0 ** (8 * x.dtype.itemsize - 1)
    x = x.astype(np.float32)
    return rate, x if x.ndim == 1 else x.mean(axis=1)


def loudness(x):
    return 20 * float(np.log10(np.sqrt((x**2).mean()) + 1e-9))


def ring(x, rate, low=180, high=1000):
    """The strongest pitch, once the strike itself has passed."""
    part = x[int(0.06 * rate) : int(0.4 * rate)]
    size = 1 << 17
    f = np.fft.rfftfreq(size, 1 / rate)
    power = np.abs(np.fft.rfft(part * np.hanning(len(part)), size)) * ((f > low) & (f < high))
    return float(f[power.argmax()])


def main():
    root = SHELF / "tabla"
    sound = {p.stem: p for p in root.rglob("audios/*.wav")}
    found = {name: [] for name in STROKES}
    for label in sorted((root / "bol_annotations").rglob(f"{PLAYER}*.txt")):
        rate, x = load(sound[label.stem])
        rows = [line.split("\t") for line in label.read_text().splitlines()]
        said = sorted((float(r[0]), r[-1].strip()) for r in rows if len(r) > 2)
        said.append((len(x) / rate, ""))
        for (at, word), (after, _) in zip(said, said[1:], strict=False):
            for name, (words, least) in STROKES.items():
                gap = after - at
                if word in words and gap >= least:
                    piece = x[max(0, int((at - 0.03) * rate)) : int((after - 0.035) * rate)]
                    before = x[max(0, int((at - 0.09) * rate)) : max(1, int((at - 0.03) * rate))]
                    if len(piece) < 0.1 * rate:
                        continue
                    start = onset(piece[:, None], rate)
                    piece = piece[start:][: int(1.6 * rate)]
                    # Clean means that the stroke before has died away by the time this begins.
                    clean = loudness(piece[: int(0.15 * rate)]) - loudness(before) if len(before) > 9 else 0
                    found[name].append({"from": label.stem, "x": piece, "rate": rate, "clean": clean, "long": len(piece) / rate,
                                        "loud": loudness(piece[: int(0.15 * rate)]), "hz": ring(piece, rate) if name in ("na", "tin", "dha", "dhin") and len(piece) > 0.42 * rate else 0})
    return found


def store(file, rate, x):
    with wave.open(str(SHELF / file), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def save(found, middle):
    """Keep the cleanest of each stroke that is in tune with the rest."""
    folder = SHELF / "tabla" / "strokes"
    folder.mkdir(exist_ok=True)
    for old in folder.glob("*.wav"):
        old.unlink()
    kept = {}
    for name, strokes in found.items():
        fine = [s for s in strokes if not s["hz"] or name.startswith("dh") or min(abs(12 * np.log2(s["hz"] / middle) - k) for k in (0, 12)) < 0.4]
        fine = sorted(fine, key=lambda s: -s["clean"] - 6 * min(s["long"], 1.2))[:KEEP]
        fine.sort(key=lambda s: s["loud"])
        for i, s in enumerate(fine):
            file = f"tabla/strokes/{name}_{i}.wav"
            store(file, s["rate"], s["x"] / np.abs(s["x"]).max() * 0.9)
            body = s["x"][: s["rate"]] / np.abs(s["x"]).max() * 0.9
            kept.setdefault(name, []).append({"file": file, "at": 0, "long": s["long"], "level": float(np.sqrt((body**2).mean())), "loud": (i + 0.5) / len(fine)})
    phrases = {}
    for name, (take, begins, lands, hz) in PHRASES.items():
        rate, x = load(next((SHELF / "tabla").rglob(f"audios/{take}.wav")))
        x = x[int((begins - 0.02) * rate) :]
        x = x / np.abs(x).max() * 0.9
        file = f"tabla/strokes/{name}.wav"
        store(file, rate, x)
        last = x[int((lands - begins + 0.02) * rate) :][: int(0.2 * rate)]
        phrases[name] = {"file": file, "lands": lands - begins + 0.02, "midi": 69 + 12 * float(np.log2(hz / 440)), "level": float(np.sqrt((last**2).mean()))}
    for name, (take, hz) in RHYTHMS.items():
        rate, x = load(next((SHELF / "tabla").rglob(f"audios/{take}.wav")))
        rows = [line.split("\t") for line in next((SHELF / "tabla").rglob(f"{take}.txt")).read_text().splitlines()]
        beats = sorted(float(r[0]) for r in rows if len(r) > 2)
        x = x[int((beats[0] - 0.02) * rate) :]
        x = x / np.abs(x).max() * 0.9
        file = f"tabla/strokes/{name}.wav"
        store(file, rate, x)
        beats = [b - beats[0] + 0.02 for b in beats]
        body = x[: int(beats[-1] * rate)]
        phrases[name] = {"file": file, "lands": beats[-1], "beats": beats, "midi": 69 + 12 * float(np.log2(hz / 440)), "level": float(np.sqrt((body**2).mean()))}
    (SHELF / "tabla" / "strokes.json").write_text(json.dumps({"midi": 69 + 12 * float(np.log2(middle / 440)), "strokes": kept, "phrases": phrases}, indent=1))
    return kept


if __name__ == "__main__":
    strokes = main()
    ringing = [s["hz"] for n in ("na", "tin") for s in strokes[n] if s["hz"]]
    print("ringing, Hz:", dict(zip(*[a.tolist() for a in np.unique(np.round(ringing), return_counts=True)], strict=True)))
    common = float(np.median([h for h in ringing if abs(12 * np.log2(h / np.median(ringing))) < 0.6]))
    for name, group in save(strokes, common).items():
        print(name, len(strokes[name]), "found, kept", len(group), "| longest", round(max(g["long"] for g in group), 2))
    print("tuned to", round(common, 1), "Hz")

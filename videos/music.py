"""Play the course's theme with recordings of real instruments.

    python videos/music.py            every piece in videos/theme/score.json
    python videos/music.py intro      one of them
    python videos/music.py whole      the whole tune in one go, to listen to

The recordings are in videos/instruments/, one folder for each instrument, and are not kept
in git. The finished pieces are, so nobody needs the recordings to make a film. The score is
a list of notes, in beats. For each note this finds the nearest recording, moves it to the
right pitch, and places it in a hall. It needs numpy, and ffmpeg to pack the finished pieces.

There is one tune, and the films use parts of it. "journey" says which pieces follow each
other in the whole tune. "portions" are a few bars of a piece, for a film. A portion is played
by itself, and never cut out of a finished recording, so its last note always rings out.
"""

import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RATE = 48000
HERE = Path(__file__).parent
SHELF = HERE / "instruments"
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
PLUCKED = {"harp", "strumstick", "kalimba", "sitar", "sitarslide"}
HELD = {"flute", "cello"}
# How long a plucked note takes to be damped, and a held one to stop, in seconds.
RELEASE = {"harp": 0.3, "strumstick": 0.3, "kalimba": 0.4, "sitar": 0.5, "sitarslide": 0.5, "flute": 0.14, "cello": 0.55}


def midi(note):
    """The number of a note: A4 is 69, and each semitone is one."""
    name, sharp, octave = re.fullmatch(r"([A-G])([#b]?)(-?\d)", note).groups()
    return 12 * (int(octave) + 1) + NAMES[name] + {"#": 1, "b": -1, "": 0}[sharp]


def hertz(number):
    return 440 * 2 ** ((number - 69) / 12)


def read(path):
    """A recording as numbers between -1 and 1: one row for each moment, two columns."""
    with wave.open(str(path)) as f:
        rate, wide, tracks = f.getframerate(), f.getsampwidth(), f.getnchannels()
        raw = np.frombuffer(f.readframes(f.getnframes()), np.uint8)
    if wide == 3:
        b = raw.reshape(-1, 3).astype(np.int32)
        x = ((b[:, 0] << 8 | b[:, 1] << 16 | b[:, 2] << 24) >> 8) / 2**23
    else:
        x = raw.view({2: np.int16, 4: np.int32}[wide]) / 2 ** (8 * wide - 1)
    x = x.reshape(-1, tracks).astype(np.float32)
    return rate, x[:, :2] if tracks > 1 else np.repeat(x, 2, axis=1)


def onset(x, rate):
    """Where the sound begins: a little before it first reaches a tenth of its loudest."""
    loud = np.abs(x).max(axis=1)
    return max(0, int(np.argmax(loud > 0.1 * loud.max())) - int(0.004 * rate))


def pitch(x, rate, low=55, high=2400):
    """The pitch of a recording, by finding the shift at which it best matches itself."""
    found = []
    n = 8192
    mono = x.mean(axis=1)
    for start in (0.12, 0.25, 0.4, 0.6):
        a = mono[int(start * rate):][: 2 * n]
        if len(a) < 2 * n:
            break
        spectrum = np.fft.rfft(a, 4 * n) * np.conj(np.fft.rfft(a[:n], 4 * n))
        match = np.fft.irfft(spectrum)[:n]
        power = np.concatenate([[0], np.cumsum(a.astype(np.float64) ** 2)])
        gap = power[n] + (power[n : 2 * n] - power[:n]) - 2 * match
        gap[0] = 0
        level = gap[1:] * np.arange(1, n) / np.maximum(np.cumsum(gap[1:]), 1e-12)
        first, last = int(rate / high), int(rate / low)
        part = level[first:last]
        under = np.nonzero(part < 0.15)[0]
        i = under[0] if len(under) else int(part.argmin())
        while i + 1 < len(part) and part[i + 1] < part[i]:
            i += 1
        k = i + first
        a0, a1, a2 = level[k - 1], level[k], level[k + 1]
        bend = (a0 - a2) / (2 * (a0 - 2 * a1 + a2)) if a0 - 2 * a1 + a2 else 0
        found.append(rate / (k + 1 + bend))
    return float(np.median(found)) if found else 0.0


def settle(entries):
    """Some makers count octaves from a different place, so a file's name can be a whole
    octave out. Most of the measurements agree on how far. Any that does not is measured
    again near the pitch that the others lead us to expect, and left out if it is not there."""
    named = [midi(re.search(r"_([A-G]#?-?\d)_", e["file"])[1]) for e in entries]
    away = round(float(np.median([e["midi"] - n for e, n in zip(entries, named, strict=True) if e["midi"]])))
    for e, n in zip(entries, named, strict=True):
        if e["midi"] and abs(e["midi"] - n - away) < 0.7:
            continue
        rate, x = read(SHELF / e["file"])
        hz = pitch(x[int(e["at"] * rate) :], rate, hertz(n + away - 1.5), hertz(n + away + 1.5))
        near = 69 + 12 * float(np.log2(hz / 440)) if hz else 0
        e["midi"] = near if abs(near - n - away) < 0.7 else None


def index():
    """Measure the recordings of each new instrument once, and keep the answers beside them."""
    kept = SHELF / "index.json"
    shelf = json.loads(kept.read_text()) if kept.exists() else {}
    new = [p for p in sorted(SHELF.iterdir()) if p.is_dir() and p.name != "tabla" and p.name not in shelf]
    if not new:
        return shelf
    for folder in new:
        for path in sorted(folder.glob("*.wav")):
            rate, x = read(path)
            at = onset(x, rate)
            body = x[at : at + rate]
            entry = {"file": f"{folder.name}/{path.name}", "at": at / rate,
                     "long": (len(x) - at) / rate, "level": float(np.sqrt((body**2).mean()))}
            if folder.name in PLUCKED | HELD:
                hz = pitch(x[at:], rate)
                entry["midi"] = 69 + 12 * float(np.log2(hz / 440)) if hz else None
            shelf.setdefault(folder.name, []).append(entry)
        if folder.name in PLUCKED | HELD:
            settle(shelf[folder.name])
    kept.write_text(json.dumps(shelf, indent=1))
    return shelf


def bend(x, rate, ratio):
    """Read a recording at a changing speed. `ratio` holds the speed at each moment."""
    where = np.concatenate([[0], np.cumsum(ratio[:-1])]) * rate / RATE + 1
    where = where[where < len(x) - 3]
    i = where.astype(np.int64)
    t = (where - i)[:, None].astype(np.float32)
    a, b, c, d = x[i - 1], x[i], x[i + 1], x[i + 2]
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))


def soften(x, above, steep=2, air=0):
    """Take away brightness above a pitch, given in hertz. `air` first adds some, in decibels,
    from about 2500 Hz up, for a recording that sounds covered."""
    size = len(x) + 2048
    f = np.fft.rfftfreq(size, 1 / RATE)[:, None]
    shape = 10 ** (air / 20 / (1 + (2500 / np.maximum(f, 1)) ** 2)) / np.sqrt(1 + (f / above) ** (2 * steep))
    return np.fft.irfft(np.fft.rfft(x, size, axis=0) * shape, size, axis=0)[: len(x)]


def edge(length, up, down):
    """A smooth start and a smooth end, in seconds."""
    shape = np.ones(length, np.float32)
    n, m = min(length, int(up * RATE)), min(length, int(down * RATE))
    if n:
        shape[:n] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n)
    if m:
        shape[-m:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(m) / m)
    return shape[:, None]


def dynamic(entry):
    """How hard the recorded note was played, from the name of its file: 0, 1 or 2."""
    name = Path(entry["file"]).stem
    if re.search(r"_(f|ff)\d?$|_vl3|_v3", name):
        return 2
    return 0 if re.search(r"_(p|pp)\d?$|_vl1|_v1", name) else 1


class Band:
    def __init__(self, shelf, tabla):
        self.shelf, self.tabla, self.last, self.kept = shelf, tabla, {}, {}
        self.random = np.random.default_rng(7)

    def recording(self, name):
        if name not in self.kept:
            self.kept[name] = read(SHELF / name)
        return self.kept[name]

    def choose(self, inst, entries, cost):
        """The best recording, but not the one that this instrument played last."""
        ranked = sorted(entries, key=cost)
        best = ranked[0]
        if best["file"] == self.last.get(inst) and len(ranked) > 1 and cost(ranked[1]) < cost(best) + 2.5:
            best = ranked[1]
        self.last[inst] = best["file"]
        return best

    def note(self, inst, event, beat):
        """A pitched note, and how long it is held."""
        target, loud = midi(event["note"]), event["vel"]
        entries = [e for e in self.shelf[inst] if e["midi"]]
        layers = sorted({dynamic(e) for e in entries})
        layer = layers[min(len(layers) - 1, int(loud * len(layers)))]
        e = self.choose(inst, entries, lambda e: abs(e["midi"] - target) + 1.2 * abs(dynamic(e) - layer))
        rate, x = self.recording(e["file"])
        x = x[int(e["at"] * rate) :]
        held = event["dur"] * beat
        smooth = event.get("legato") and inst in HELD
        if smooth:
            x = x[int(0.16 * rate) :]
        length = int((held + RELEASE[inst]) * RATE)
        semitones = np.full(length, target - e["midi"], np.float32)
        if event.get("glide_from"):
            n = max(1, int(event.get("glide_beats", 0.2) * beat * RATE))
            away = midi(event["glide_from"]) - target
            curve = 0.5 + 0.5 * np.cos(np.pi * np.arange(min(n, length)) / n)
            semitones[: len(curve)] += away * curve
        # On a sitar the string is pulled sideways while it rings, so one stroke can carry
        # several notes. Each bend is: when it starts, the note it reaches, how long it takes.
        now = 0
        for start, note, takes in event.get("bends", []):
            a, n = int(start * beat * RATE), max(1, int(takes * beat * RATE))
            step = midi(note) - target - now
            semitones[a : a + n] += step * (0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n))[: max(0, length - a)]
            semitones[a + n :] += step
            now += step
        y = bend(x, rate, 2 ** (semitones / 12))
        up = 0.07 if smooth else 0.012 if inst in HELD else 0
        if inst == "cello":
            up = 0.35
        y = y * edge(len(y), up, min(RELEASE[inst], len(y) / RATE / 2))
        if inst == "flute":
            # A breath: it swells into the note, and eases before the end.
            t = np.minimum(1, np.arange(len(y)) / RATE / max(held, 0.2))[:, None]
            y = y * (0.86 + 0.24 * np.sin(np.pi * t**0.8) - 0.16 * t)
        # What matters is how loud the note is while it is held, which for a short note is
        # not the same as the loudness of the whole recording.
        heard = y[: int(max(0.25, min(held, 1.0)) * RATE)]
        return loud**1.3 * 0.12 / max(float(np.sqrt((heard**2).mean())), 1e-5) * y

    def phrase(self, event):
        """A whole phrase as it was performed, moved to our pitch. `swell` shapes its loudness."""
        p = self.tabla["phrases"][event["phrase"]]
        rate, x = self.recording(p["file"])
        shift = (self.tabla["goal"] - p["midi"] + 6) % 12 - 6
        speed = 2 ** (shift / 12)
        y = bend(x, rate, np.full(int(len(x) / rate * RATE / speed), speed))
        t = np.arange(len(y)) / RATE / (p["lands"] / speed)
        shape = np.interp(t, np.linspace(0, 1, len(event.get("swell", [1]))), event.get("swell", [1])) if len(event.get("swell", [1])) > 1 else 1
        y = event["vel"] * 0.12 / p["level"] * y * np.reshape(shape, (-1, 1))
        if event.get("until"):
            y = y[: int((p["beats"][event["until"]] / speed - 0.02) * RATE)]
        return y * edge(len(y), 0.004, 0.03 if event.get("until") else 0.12)

    def hit(self, inst, event):
        """A drum, a bell or a shaker."""
        said, loud = str(event["note"]), event["vel"]
        if inst == "tabla":
            strokes = self.tabla["strokes"][said]
            e = self.choose(inst, strokes, lambda e: 3 * abs(e["loud"] - loud) + self.random.random() * 0.6)
            shift = self.tabla["shift"]
        else:
            words = {"low": "DrumL_Hit_v3", "muted": "DrumL_HitMuted_v3", "down": "LowFaster_Down", "up": "LowFaster_Up", "strike": "", "1": "_1", "2": "_2", "3": "_3"}[said]
            entries = [e for e in self.shelf[inst] if re.search(words, e["file"].split("/")[1])] or self.shelf[inst]
            e = self.choose(inst, entries, lambda e: self.random.random())
            shift = 0
        rate, x = self.recording(e["file"])
        begin = int(e["at"] * rate)
        x = x[begin : begin + int(e["long"] * rate)]
        length = int(len(x) / rate * RATE / 2 ** (shift / 12))
        y = bend(x, rate, np.full(length, 2 ** (shift / 12)))
        return loud * 0.12 / max(e["level"], 1e-4) * y * edge(len(y), 0, min(0.06, len(y) / RATE / 4))


def hall(x, seconds=1.9, dark=5200):
    """A hall: a few early echoes, then a tail that loses its brightness as it fades."""
    random = np.random.default_rng(11)
    n = int(seconds * RATE * 1.2)
    t = np.arange(n) / RATE
    tail = np.zeros((n, 2))
    for low, high, life in ((120, 700, 1.0), (700, 2200, 0.85), (2200, dark, 0.5)):
        noise = np.fft.rfft(random.standard_normal((n, 2)), axis=0)
        f = np.fft.rfftfreq(n, 1 / RATE)[:, None]
        band = 1 / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4)
        tail += np.fft.irfft(noise * band, n, axis=0) * np.exp(-6.9 * t / (seconds * life))[:, None]
    tail *= np.minimum(1, t / 0.03)[:, None]
    tail /= np.sqrt((tail**2).sum(axis=0))
    for side in (0, 1):
        for when, much in zip((0.013, 0.021, 0.034, 0.047), (0.30, 0.24, 0.17, 0.12), strict=True):
            tail[int((when + 0.003 * side) * RATE), side] += much
    size = len(x) + n
    f = np.fft.rfftfreq(size, 1 / RATE)[:, None]
    # Low notes stay out of the hall, or they pile up into a rumble.
    lean = 1 / (1 + (200 / np.maximum(f, 1)) ** 4)
    wet = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(tail, size, axis=0) * lean, size, axis=0)
    return np.concatenate([np.zeros((int(0.02 * RATE), 2)), wet])


def follow(score, tabla):
    """The same score with its beats counted in seconds, as the drummer played them."""
    p = tabla["phrases"][score["clock"]]
    speed = 2 ** (((tabla["goal"] - p["midi"] + 6) % 12 - 6) / 12)
    beats = np.array(p["beats"]) / speed
    gap = float(np.median(np.diff(beats)))

    def when(b):
        return float(np.interp(b, np.arange(len(beats)), beats) + max(0, b - len(beats) + 1) * gap + min(0, b) * gap)

    events = []
    for e in score["events"]:
        e = {**e, "beat": 0 if e.get("phrase") == score["clock"] else when(e["beat"]), "dur": e["dur"] * gap}
        if "glide_beats" in e:
            e["glide_beats"] *= gap
        if "bends" in e:
            e["bends"] = [[a * gap, note, n * gap] for a, note, n in e["bends"]]
        events.append(e)
    return {**score, "bpm": 60, "events": events, "level_db": [{**f, "beat": when(f["beat"])} for f in score.get("level_db", [])]}


def portion(piece, begin, end):
    """A few bars of a piece. A note that is held past the end is let go, and rings out."""
    events = [{**e, "beat": e["beat"] - begin, "dur": min(e["dur"], end - e["beat"] + 0.8)} for e in piece["events"] if begin <= e["beat"] < end]
    for e in events:
        if e.get("phrase") and e["phrase"] == piece.get("clock"):
            e["until"] = int(np.ceil(end))
    kept = {k: v for k, v in piece.items() if k not in ("events", "level_db", "about")}
    return {**kept, "events": events, "level_db": [{"beat": 0, "db": 0}, {"beat": end - begin + 1, "db": 0}, {"beat": end - begin + 3.5, "db": -40}]}


def play(score, only=None, raw=False):
    shelf = index()
    known = SHELF / "tabla" / "strokes.json"
    tabla = json.loads(known.read_text()) if known.exists() else {"strokes": {}, "midi": 62}
    if score.get("tabla_pitch"):
        away = midi(score["tabla_pitch"]) - tabla["midi"]
        tabla["shift"] = (away + 6) % 12 - 6
        tabla["goal"] = midi(score["tabla_pitch"])
    if score.get("clock"):
        score = follow(score, tabla)
    beat = 60 / score["bpm"]
    band = Band(shelf, tabla)
    end = max(e["beat"] + e.get("dur", 1) for e in score["events"]) * beat + 5
    dry, send = np.zeros((int(end * RATE), 2)), np.zeros((int(end * RATE), 2))
    for event in sorted(score["events"], key=lambda e: e["beat"]):
        inst = event["inst"]
        if only and inst not in only:
            continue
        y = band.phrase(event) if "phrase" in event else band.note(inst, event, beat) if inst in PLUCKED | HELD else band.hit(inst, event)
        track = score["tracks"].get(inst, {})
        turn = (track.get("pan", 0) + 1) * np.pi / 4
        # A softer note is a duller one, on every instrument.
        top = track.get("top_hz", 16000) * (0.45 + 0.9 * event["vel"])
        spoken = any(v["from_beat"] < event["beat"] + event.get("dur", 0) and event["beat"] < v["to_beat"] for v in score.get("voice", []))
        y = soften(y, min(top, 260) if spoken and inst == "cello" else top, air=track.get("air_db", 0))
        y = y * 10 ** (track.get("gain_db", 0) / 20) * np.sqrt(2) * np.array([np.cos(turn), np.sin(turn)])
        at = max(0, int(event["beat"] * beat * RATE))
        y = y[: len(dry) - at]
        dry[at : at + len(y)] += y
        send[at : at + len(y)] += y * track.get("reverb", 0.25)
    # The fader for the whole piece: decibels at given beats, with straight lines between.
    if score.get("level_db"):
        when = np.arange(len(dry)) / RATE / beat
        fader = 10 ** (np.interp(when, [p["beat"] for p in score["level_db"]], [p["db"] for p in score["level_db"]]) / 20)
        dry, send = dry * fader[:, None], send * fader[:, None]
    wet = hall(send)
    out = np.zeros((max(len(dry), len(wet)), 2))
    out[: len(dry)] += dry
    out[: len(wet)] += wet
    quiet = np.nonzero(np.abs(out).max(axis=1) > 1e-4 * np.abs(out).max())[0]
    out = out[: quiet[-1] + 1]
    out *= edge(len(out), 0, 0.8)
    return out if raw else out * 0.84 / np.abs(out).max()


def held(x, above=0.7):
    """Only the loudest moments are held back, so that nothing goes past the top and cracks."""
    over = np.abs(x) > above
    x[over] = np.sign(x[over]) * (above + 0.25 * np.tanh((np.abs(x[over]) - above) / 0.25))
    return x


def write(path, x):
    """FLAC keeps every sample and takes about half the room of a plain recording."""
    path.parent.mkdir(exist_ok=True)
    said = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "2", "-i", "-", str(path)]
    subprocess.run(said, input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)


def pieces(names=()):
    """Play each piece of the course's theme into videos/theme/, for sound.mjs to use.

    They are all turned up by the same amount, so that they keep their balance. The last note
    of the intro is then as loud as the narrator, whose recordings average -19.5 decibels.
    """
    book = json.loads((HERE / "theme" / "score.json").read_text(encoding="utf8"))
    shared = {k: v for k, v in book.items() if k not in ("pieces", "about", "portions", "journey")}
    parts = {k: portion(book["pieces"][p["of"]], p["from"], p["to"]) for k, p in book.get("portions", {}).items()}
    intro = play({**shared, **book["pieces"]["intro"]}, raw=True)
    lands = int((book["pieces"]["intro"]["lands"] * 60 / book["pieces"]["intro"].get("bpm", book["bpm"]) + 0.1) * RATE)
    up = 10 ** (-19.5 / 20) / np.sqrt((intro[lands : lands + RATE] ** 2).mean())
    if "whole" in names:
        played = [(at, up * play({**shared, **{**book["pieces"], **parts}[name]}, raw=True)) for name, at in book["journey"]]
        out = np.zeros((max(int(at * RATE) + len(x) for at, x in played), 2))
        for at, x in played:
            out[int(at * RATE) :][: len(x)] += x
        write(HERE / "theme" / "whole-tune.flac", held(0.8 * out))
        print(f"the whole tune: {len(out) / RATE:.1f} seconds, loudest {np.abs(out).max():.2f}")
    for name, piece in {**book["pieces"], **parts}.items():
        if names and name not in names:
            continue
        x = up * (intro if name == "intro" else play({**shared, **piece}, raw=True))
        write(HERE / "theme" / f"{name}.flac", held(x))
        print(f"{name}: {len(x) / RATE:.1f} seconds, loudest {np.abs(x).max():.2f}")


if __name__ == "__main__":
    pieces(sys.argv[1:])

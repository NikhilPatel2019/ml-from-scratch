/* The sound under a film. Everything here is arithmetic, except the course's theme, which
 * music.py plays on recorded instruments and leaves in theme/.
 *
 * A scene lists its cues: [seconds, kind, ...settings]. They come from the same numbers
 * that move the picture, so a sound cannot drift away from what it belongs to.
 *
 *   [t, "note", hz, pan, gain]               something lands: a soft wooden note
 *   [from, "slide", to, hz, hz, pan, gain]   something moves: a quiet tone that follows it
 *   [t, "thud"]                              something hits the floor
 *   [from, "pad", to, [hz, ...], gain]       the held chord underneath, fading in and out
 *   [t, "theme", piece, gain]                a piece of the theme, such as "intro"
 */

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const RATE = 48000;
const TAU = Math.PI * 2;

/* A piece of the theme, unpacked: two tracks of 16-bit numbers. Each is read once. */
const kept = new Map();
function theme(piece) {
  if (!kept.has(piece)) {
    const file = fileURLToPath(new URL(`./theme/${piece}.flac`, import.meta.url));
    kept.set(piece, execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "s16le", "-ar", String(RATE), "-ac", "2", "-"], { maxBuffer: 1 << 28 }));
  }
  return kept.get(piece);
}

export function soundBed(scene) {
  const n = Math.ceil(scene.duration * RATE);
  const left = new Float32Array(n), right = new Float32Array(n);

  /* wave(t, u): the sample t seconds in, with u running 0..1 over the whole sound. */
  function add(from, seconds, pan, wave) {
    const start = Math.round(from * RATE), count = Math.round(seconds * RATE);
    const l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4);
    for (let i = Math.max(0, -start); i < count && start + i < n; i++) {
      const s = wave(i / RATE, i / count);
      left[start + i] += s * l;
      right[start + i] += s * r;
    }
  }

  const make = {
    note(t, hz, pan = 0, gain = 1) {
      add(t, 1.6, pan, (s, u) => 0.2 * gain * Math.min(1, s / 0.004) * (1 - u) *
        (Math.sin(TAU * hz * s) * Math.exp(-s * 4.5) + 0.28 * Math.sin(TAU * hz * 3.95 * s) * Math.exp(-s * 16)));
    },
    slide(t, to, a, b, pan = 0, gain = 1) {
      let phase = 0;
      add(t, to - t, pan, (s, u) => {
        phase += TAU * (a + (b - a) * u * u * (3 - 2 * u)) / RATE;
        return 0.045 * gain * Math.sin(Math.PI * u) ** 2 * (Math.sin(phase) + 0.3 * Math.sin(2 * phase));
      });
    },
    thud(t) {
      let phase = 0;
      add(t, 0.7, 0, (s, u) => {
        phase += TAU * (48 + 70 * Math.exp(-s * 22)) / RATE;
        return 0.42 * Math.min(1, s / 0.003) * (1 - u) * Math.exp(-s * 7) * Math.sin(phase);
      });
    },
    theme(t, piece, gain = 1) {
      const played = theme(piece), start = Math.round(t * RATE);
      for (let i = Math.max(0, -start); i * 4 + 3 < played.length && start + i < n; i++) {
        left[start + i] += gain * played.readInt16LE(i * 4) / 32768;
        right[start + i] += gain * played.readInt16LE(i * 4 + 2) / 32768;
      }
    },
    pad(t, to, chord, gain = 1) {
      const fade = 1.1;
      chord.forEach((hz, k) => {
        add(t, to - t, (k - (chord.length - 1) / 2) * 0.35, (s) => 0.03 * gain *
          Math.min(1, s / fade, Math.max(0, (to - t - s) / fade)) * (0.8 + 0.2 * Math.sin(TAU * 0.13 * s + k)) *
          (Math.sin(TAU * hz * s) + 0.5 * Math.sin(TAU * hz * 1.003 * s) + 0.18 * Math.sin(TAU * hz * 2 * s)));
      });
    },
  };
  for (const [t, kind, ...rest] of scene.cues) {
    if (!make[kind]) throw new Error(`unknown cue: ${kind}`);
    make[kind](t, ...rest);
  }
  return wav(left, right);
}

export function wav(left, right) {
  const n = left.length, out = Buffer.alloc(44 + n * 4);
  out.write("RIFF", 0); out.writeUInt32LE(36 + n * 4, 4); out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
  out.writeUInt32LE(RATE, 24); out.writeUInt32LE(RATE * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34);
  out.write("data", 36); out.writeUInt32LE(n * 4, 40);
  const clip = (s) => Math.round(Math.max(-1, Math.min(1, s)) * 32767);
  for (let i = 0; i < n; i++) {
    out.writeInt16LE(clip(left[i]), 44 + i * 4);
    out.writeInt16LE(clip(right[i]), 46 + i * 4);
  }
  return out;
}

/* What is said, as a subtitle file to upload beside the video. A long line becomes several
 * subtitles, each on screen for its share of the time. */
export function subtitles(lines, script) {
  const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace(".", ",");
  const cues = lines.flatMap((l, i) => {
    if (script) return [[script[i][0], script[i][1], l.say]];
    /* "read" is for a line whose commas are there for the voice to pause at. */
    const parts = [], words = l.read ?? l.say;
    for (const sentence of words.match(/[^.?:]+[.?:]?\s*/g)) {
      const last = parts.at(-1);
      if (last && (last + sentence).trim().length <= 84) parts[parts.length - 1] += sentence;
      else parts.push(sentence);
    }
    let t = l.at;
    return parts.map((p) => {
      const from = t;
      t += l.seconds * (p.length / words.length);
      return [from, t, p.trim()];
    });
  });
  return cues.map(([from, to, say], i) => `${i + 1}\n${stamp(from)} --> ${stamp(to)}\n${say}\n`).join("\n");
}

/* Turn a scene into two MP4s: wide for laptops and televisions, tall for phones.
 *
 *   node videos/render.mjs two-arrows                  -> videos/out/two-arrows-wide.mp4 and -tall.mp4
 *   node videos/render.mjs two-arrows --wide           only that shape; --tall for the other
 *   node videos/render.mjs two-arrows --sound          new sound on the pictures from last time
 *   node videos/render.mjs two-arrows --stills 2,9,21  a few seconds as pictures, to check first
 *
 * Needs Node 22+, Chrome (set CHROME_PATH if it is somewhere unusual) and ffmpeg.
 * Nothing to install: a scene is a pure function of time, so several tabs can each
 * draw every n-th frame, and ffmpeg puts them in order.
 *
 * The voice is one recording per line of the scene's script, in the scene's voice/
 * folder: 01.wav, 02.wav and so on. m4a and mp3 work too. A line with no recording is silent.
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { soundBed, subtitles } from "./sound.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const [name, ...flags] = process.argv.slice(2);
const folder = join(HERE, name || "");
if (!name || !existsSync(join(folder, "scene.js"))) throw new Error("usage: node videos/render.mjs <folder in videos/> [--wide | --tall] [--sound | --stills 1,2,3]");
const scene = new Function(`${readFileSync(join(folder, "scene.js"), "utf8")}; return SCENE;`)();
const asked = Object.keys(scene.shapes).filter((s) => flags.includes(`--${s}`));
const shapes = asked.length ? asked : Object.keys(scene.shapes);
const TABS = 4;
const BREATH = 0.25;                 // a line is spoken this long after its caption appears

const out = join(HERE, "out");
const temp = mkdtempSync(join(tmpdir(), "short-"));
const picture = (shape) => join(out, `${name}-${shape}.picture.mp4`);
const final = (shape) => join(out, `${name}-${shape}.mp4`);
mkdirSync(out, { recursive: true });

function run(command, args) {
  return new Promise((ok, no) => {
    const child = spawn(command, args);
    let text = "", errors = "";
    child.stdout.on("data", (d) => { text += d; });
    child.stderr.on("data", (d) => { errors += d; });
    child.on("error", no);
    child.on("exit", (code) => (code ? no(new Error(`${command} exited with ${code}\n${errors}`)) : ok(text)));
  });
}
const ffmpeg = (...args) => run("ffmpeg", ["-v", "error", "-y", ...args]);

/* ---------- picture ---------- */
async function withChrome(work) {
  const path = [process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
  if (!path) throw new Error("Chrome not found: set CHROME_PATH");
  /* A folder of its own each time: a used one still names the last Chrome's port. */
  const profile = mkdtempSync(join(temp, "profile-"));
  const chrome = spawn(path, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });
  const closed = new Promise((ok) => chrome.on("exit", ok));
  let port;
  try {
    for (let i = 0; i < 100 && !port; i++) {
      const file = join(profile, "DevToolsActivePort");
      port = existsSync(file) && readFileSync(file, "utf8").split("\n")[0].trim();
      if (!port) await sleep(100);
    }
    if (!port) throw new Error("Chrome did not start");
    return await work((shape) => openTab(port, shape));
  } finally {
    /* Ask Chrome to quit. Killing it on Windows leaves its helpers holding the profile folder. */
    try {
      const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      const socket = await connect(webSocketDebuggerUrl);
      socket.send(JSON.stringify({ id: 1, method: "Browser.close" }));
    } catch {
      chrome.kill();
    }
    await Promise.race([closed, sleep(5000)]);
  }
}

function connect(url) {
  const socket = new WebSocket(url);
  return new Promise((ok, no) => { socket.onopen = () => ok(socket); socket.onerror = no; });
}

async function openTab(port, shape) {
  const url = `${pathToFileURL(join(folder, "index.html")).href}?shape=${shape}#still`;
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: "PUT" })).json();
  const socket = await connect(tab.webSocketDebuggerUrl);
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
  const evaluate = async (expression) => {
    const reply = await new Promise((ok) => {
      waiting.set(++id, ok);
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    const { result, exceptionDetails } = reply.result ?? {};
    if (!result || exceptionDetails) throw new Error(exceptionDetails?.exception?.description ?? JSON.stringify(reply));
    return result.value;
  };
  for (let i = 0; i < 100 && !(await evaluate("typeof frame === 'function'")); i++) await sleep(50);
  if (!(await evaluate("ready"))) console.warn("warning: a font did not load, so the fallback will show");
  return async (t) => Buffer.from(await evaluate(`frame(${t})`), "base64");
}

async function renderStills(times) {
  await withChrome(async (open) => {
    for (const shape of shapes) {
      const frame = await open(shape);
      for (const t of times) {
        const file = join(out, `${name}-${shape}-${t}.jpg`);
        writeFileSync(file, await frame(Number(t)));
        console.log(file);
      }
    }
  });
}

async function renderPicture(shape) {
  const total = Math.round(scene.duration * scene.fps);
  await withChrome(async (open) => {
    const tabs = await Promise.all(Array.from({ length: TABS }, () => open(shape)));
    await Promise.all(tabs.map(async (frame, k) => {
      for (let n = k; n < total; n += TABS) {
        writeFileSync(join(temp, `${shape}-${String(n).padStart(5, "0")}.jpg`), await frame(n / scene.fps));
      }
    }));
  });
  await ffmpeg("-framerate", String(scene.fps), "-i", join(temp, `${shape}-%05d.jpg`),
    "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", picture(shape));
}

/* ---------- sound ---------- */
async function spokenLines() {
  const dir = join(folder, "voice");
  const files = existsSync(dir) ? readdirSync(dir) : [];
  const quiet = "silenceremove=start_periods=1:start_threshold=-45dB";
  const lines = await Promise.all(scene.script.map(async ([from, to, , say], i) => {
    const number = String(i + 1).padStart(2, "0");
    const file = files.find((f) => new RegExp(`^${number}\\.(wav|m4a|mp3)$`, "i").test(f));
    if (!file) return null;
    /* Cut the silence at both ends, so a line starts on time however it was recorded. */
    const clean = join(temp, `voice-${number}.wav`);
    await ffmpeg("-i", join(dir, file), "-af", `highpass=f=70,${quiet},areverse,${quiet},areverse,aresample=48000`, "-ac", "1", clean);
    const seconds = Number(await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", clean]));
    return { number, say, clean, at: from + BREATH, over: from + BREATH + seconds - to, seconds };
  }));
  const found = lines.filter(Boolean);
  for (const l of found) {
    if (l.over > 0) console.warn(`line ${l.number} runs ${l.over.toFixed(1)} s past its caption: "${l.say}"`);
  }
  if (found.length < lines.length) console.warn(`voice: ${found.length} of ${lines.length} lines recorded`);
  return found;
}

async function addSound() {
  const bed = join(temp, "bed.wav");
  writeFileSync(bed, soundBed(scene));
  const voice = await spokenLines();
  const inputs = [bed, ...voice.map((l) => l.clean)].flatMap((f) => ["-i", f]);
  const level = "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]";     // the level YouTube plays at
  const graph = voice.length
    ? voice.map((l, i) => `[${i + 1}]adelay=${Math.round(l.at * 1000)}[v${i}];`).join("") +
      voice.map((_, i) => `[v${i}]`).join("") + `amix=inputs=${voice.length}:normalize=0,apad,pan=stereo|c0=c0|c1=c0,asplit[say][key];` +
      /* The bed steps back while someone is speaking. */
      `[0][key]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450[under];[under][say]amix=inputs=2:duration=first:normalize=0,${level}`
    : `[0]${level}`;
  const track = join(temp, "track.m4a");
  await ffmpeg(...inputs, "-filter_complex", graph, "-map", "[a]", "-c:a", "aac", "-b:a", "192k", "-t", String(scene.duration), track);
  for (const shape of shapes) {
    await ffmpeg("-i", picture(shape), "-i", track, "-c", "copy", "-movflags", "+faststart", final(shape));
    console.log(`${final(shape)}  ${scene.duration} s, ${voice.length} spoken lines`);
  }
  writeFileSync(join(out, `${name}.srt`), subtitles(scene));
  const about = join(folder, "video.json");
  if (existsSync(about)) {
    const video = JSON.parse(readFileSync(about, "utf8"));
    if (video.seconds !== scene.duration) writeFileSync(about, `${JSON.stringify({ ...video, seconds: scene.duration }, null, 2)}\n`);
  }
}

try {
  if (flags.includes("--stills")) await renderStills(flags[flags.indexOf("--stills") + 1].split(","));
  else {
    for (const shape of shapes) {
      if (!flags.includes("--sound") || !existsSync(picture(shape))) await renderPicture(shape);
    }
    await addSound();
  }
} finally {
  for (let i = 0; i < 20 && existsSync(temp); i++) {
    try { rmSync(temp, { recursive: true, force: true }); } catch { await sleep(250); }
  }
  if (existsSync(temp)) console.warn(`could not remove ${temp}`);
}
process.exit(0);

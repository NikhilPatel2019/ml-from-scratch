/* Turn a scene into finished films, with sound, subtitles and a YouTube description.
 *
 *   node videos/render.mjs what-a-matrix-does                  every shape the scene has
 *   node videos/render.mjs what-a-matrix-does --only flat,ml   redraw those chapters, keep the rest
 *   node videos/render.mjs what-a-matrix-does --words          only write the title, description and subtitles again
 *   node videos/render.mjs what-a-matrix-does --resume         carry on after an interruption: draw only what is missing
 *   node videos/render.mjs what-a-matrix-does --sound          new sound on the pictures from last time
 *   node videos/render.mjs what-a-matrix-does --stills 2,9,21  a few seconds as pictures, to check first
 *   node videos/render.mjs two-arrows --tall                   one shape; --wide for the other
 *
 * Everything lands in videos/out/. Needs Node 22+, Chrome (set CHROME_PATH if it is somewhere
 * unusual) and ffmpeg, and nothing to install: a scene is a pure function of time, so several
 * tabs can each draw every n-th frame, and ffmpeg puts them in order.
 *
 * The voice is one recording per line, in the scene's voice/ folder, made by voice.py.
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { freemem, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { RATE, soundBed, subtitles, wav } from "./sound.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const [name, ...flags] = process.argv.slice(2);
const folder = join(HERE, name || "");
if (!name || !existsSync(join(folder, "scene.js"))) {
  throw new Error("usage: node videos/render.mjs <folder in videos/> [--wide | --tall] [--only key,key | --resume | --sound | --words | --stills 1,2,3]");
}
const value = (flag) => (flags.includes(flag) ? flags[flags.indexOf(flag) + 1].split(",") : null);

/* The page loads its scripts in this order, and so does this. */
const page = readFileSync(join(folder, "index.html"), "utf8");
const sources = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => join(folder, m[1])).filter(existsSync);
const scene = new Function(`${sources.map((f) => readFileSync(f, "utf8")).join("\n;\n")}\n; return SCENE;`)();
const BREATH = 0.25;                 // in a film with fixed times, a line is spoken this long after its caption
const lines = scene.lines ??
  scene.script.map(([from, to, , say], i) => ({ id: String(i + 1).padStart(2, "0"), say, at: from + BREATH, limit: to }));

const asked = Object.keys(scene.shapes).filter((s) => flags.includes(`--${s}`));
const shapes = asked.length ? asked : Object.keys(scene.shapes);
/* Each tab wants about half a gigabyte. Asking for more than there is makes everything slower. */
const TABS = Math.max(2, Math.min(4, Math.floor(freemem() / 5e8)));
const out = join(HERE, "out"), parts = join(out, "parts");
const temp = mkdtempSync(join(tmpdir(), "film-"));
const final = (shape) => join(out, `${name}-${shape}.mp4`);
mkdirSync(parts, { recursive: true });

function run(command, args, input) {
  return new Promise((ok, no) => {
    const child = spawn(command, args), chunks = [];
    let errors = "";
    child.stdout.on("data", (d) => chunks.push(d));
    child.stderr.on("data", (d) => { errors += d; });
    child.on("error", no);
    child.on("close", (code) => (code ? no(new Error(`${command} exited with ${code}\n${errors}`)) : ok({ out: Buffer.concat(chunks), log: errors })));
    if (input) child.stdin.end(input);
  });
}
const ffmpeg = (...args) => run("ffmpeg", ["-v", "error", "-y", ...args]);

/* The title on the screen and the one on YouTube are written in two files: they must agree. */
const listed = join(folder, "video.json");
if (scene.title && existsSync(listed) && JSON.parse(readFileSync(listed, "utf8")).title !== scene.title) {
  throw new Error(`"${scene.title}" is on the screen, but video.json has another title`);
}

/* A film that goes through the answers shows the same code as the lesson's page, spaces aside. */
if (scene.code) {
  const { lesson } = JSON.parse(readFileSync(listed, "utf8"));
  const { solutions } = JSON.parse(readFileSync(join(HERE, "..", "site", "src", "lessons", lesson, "solutions.json"), "utf8"));
  const bare = (s) => s.replace(/\s/g, "");
  for (const { name: exercise, code } of solutions) {
    if (bare(scene.code[exercise]?.join("") ?? "") !== bare(code)) throw new Error(`${exercise} is not the code in lesson ${lesson}'s solutions.json`);
  }
}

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
    /* If the computer sleeps, Chrome may never answer again. Stop, and say how to carry on. */
    const reply = await new Promise((ok, no) => {
      const lost = setTimeout(no, 90_000, new Error("Chrome stopped answering. Run again with --resume."));
      waiting.set(++id, (m) => { clearTimeout(lost); ok(m); });
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    const { result, exceptionDetails } = reply.result ?? {};
    if (!result || exceptionDetails) throw new Error(exceptionDetails?.exception?.description ?? JSON.stringify(reply));
    return result.value;
  };
  for (let i = 0; i < 300 && !(await evaluate("typeof frame === 'function'")); i++) await sleep(100);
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

/* A film is drawn a chapter at a time, and each finished chapter is kept. */
function pieces(shape) {
  const at = (t) => Math.round(t * scene.fps);
  return (scene.chapters ?? [{ key: "all", from: 0, to: scene.duration }]).map((c) => {
    const first = at(c.from), count = at(c.to) - first;
    return { key: c.key, first, count, file: join(parts, `${name}-${shape}-${c.key}-${count}.mp4`) };
  });
}
async function renderPictures() {
  const only = value("--only");
  const jobs = shapes.flatMap((shape) => pieces(shape)
    .filter((p) => !existsSync(p.file) || (!flags.includes("--sound") && !flags.includes("--resume") && (!only || only.includes(p.key))))
    .map((p) => ({ ...p, shape })));
  if (!jobs.length) return;
  await withChrome(async (open) => {
    let tabs = [], shown = null, encoding = Promise.resolve();
    for (const job of jobs) {
      if (job.shape !== shown) { tabs = await Promise.all(Array.from({ length: TABS }, () => open(job.shape))); shown = job.shape; }
      const frames = mkdtempSync(join(temp, "frames-"));
      await Promise.all(tabs.map(async (frame, k) => {
        for (let n = k; n < job.count; n += TABS) {
          writeFileSync(join(frames, `${String(n).padStart(5, "0")}.jpg`), await frame((job.first + n) / scene.fps));
        }
      }));
      /* Encode this chapter while the next one is being drawn, and never two at once. */
      await encoding;
      encoding = ffmpeg("-framerate", String(scene.fps), "-i", join(frames, "%05d.jpg"),
        "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", job.file)
        .then(() => { rmSync(frames, { recursive: true, force: true }); console.log(`${job.shape} ${job.key}: ${(job.count / scene.fps).toFixed(1)} s`); });
      encoding.catch(() => {});
    }
    await encoding;
  });
}

/* ---------- sound ---------- */
async function voiceTrack() {
  const dir = join(folder, "voice"), files = existsSync(dir) ? readdirSync(dir) : [];
  const track = new Float32Array(Math.ceil(scene.duration * RATE)), queue = [...lines];
  const quiet = "silenceremove=start_periods=1:start_threshold=-45dB";
  let spoken = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let l; (l = queue.shift());) {
      const file = files.find((f) => new RegExp(`^${l.id}\\.(wav|m4a|mp3)$`, "i").test(f));
      if (!file) continue;
      const { out: raw } = await ffmpeg("-i", join(dir, file), "-af", `highpass=f=70,${quiet},areverse,${quiet},areverse`,
        "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-");
      const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
      const start = Math.round(l.at * RATE);
      for (let i = 0; i < samples.length && start + i < track.length; i++) track[start + i] += samples[i];
      const over = l.at + samples.length / RATE - (l.limit ?? Infinity);
      if (over > 0) console.warn(`line ${l.id} runs ${over.toFixed(1)} s past its caption: "${l.say}"`);
      spoken++;
    }
  }));
  if (spoken < lines.length) console.warn(`voice: ${spoken} of ${lines.length} lines recorded`);
  return track;
}

async function addSound() {
  const bed = join(temp, "bed.wav"), voice = join(temp, "voice.wav"), mixed = join(temp, "mixed.wav"), track = join(temp, "track.m4a");
  writeFileSync(bed, soundBed(scene));
  const said = await voiceTrack();
  writeFileSync(voice, wav(said, said));
  /* The bed steps back while someone is speaking. */
  await ffmpeg("-i", bed, "-i", voice, "-filter_complex",
    "[1]asplit[say][key];[0][key]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450[under];[under][say]amix=inputs=2:duration=first:normalize=0[a]",
    "-map", "[a]", "-c:a", "pcm_f32le", mixed);
  /* One gain for the whole film, to the level YouTube plays at. Anything that adapts as it
     goes would turn the music up in the pauses, which are there for thinking. */
  const { log } = await run("ffmpeg", ["-hide_banner", "-i", mixed, "-af", "ebur128", "-f", "null", "-"]);
  const loudness = Number([...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]);
  await ffmpeg("-i", mixed, "-af", `volume=${(-14 - loudness).toFixed(2)}dB,alimiter=limit=0.84:level=false`, "-c:a", "aac", "-b:a", "192k",
    "-t", String(scene.duration), track);
  for (const shape of shapes) {
    const list = join(temp, `${shape}.txt`);
    writeFileSync(list, pieces(shape).map((p) => `file '${p.file.replaceAll("\\", "/")}'`).join("\n"));
    await ffmpeg("-f", "concat", "-safe", "0", "-i", list, "-i", track, "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", final(shape));
    console.log(`${final(shape)}  ${stamp(scene.duration)}`);
  }
}

/* ---------- words to upload ---------- */
function stamp(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; }
function filmOf(folderName) {
  const file = join(HERE, folderName, "video.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}
function link(video) {
  if (video?.youtube.wide) return `https://youtu.be/${video.youtube.wide}`;
  return video?.youtube.tall ? `https://youtube.com/shorts/${video.youtube.tall}` : null;
}
/* The description names the films this one leans on or leads to, once they are published. */
function describe() {
  writeFileSync(join(out, `${name}.srt`), subtitles(lines, scene.script));
  const about = join(folder, "video.json");
  if (!existsSync(about)) return;
  const video = JSON.parse(readFileSync(about, "utf8"));
  /* A film of the answers has a part for each exercise, and the page plays that part beside it. */
  const parts = (scene.chapters ?? []).filter((c) => c.exercise)
    .map((c) => ({ exercise: c.exercise, from: Math.floor(c.from), to: Math.floor(c.to) }));
  const found = { ...video, seconds: scene.duration, ...(parts.length ? { parts } : {}) };
  if (JSON.stringify(found) !== JSON.stringify(video)) writeFileSync(about, `${JSON.stringify(found, null, 2)}\n`);
  /* A film has the number of its lesson, on YouTube as on the site. A Short adds its own place in
     that lesson, so no two have the same number: the third Short of lesson 1.1 is 1.1.3. */
  const lesson = video.trailer_for ? `${filmOf(video.trailer_for).lesson}.${video.number}` : video.lesson;
  writeFileSync(join(out, `${name}.title.txt`), `${lesson === "home" ? "" : `${lesson} `}${video.upload.title}\n`);
  const related = [["Watch first", video.needs], ["Watch next", video.next]].map(([title, films]) => {
    const rows = (films ?? []).map((f) => ({ why: f.why, film: filmOf(f.film) })).filter((f) => link(f.film));
    return rows.length ? `${title}:\n${rows.map((r) => `- ${r.film.title}: ${link(r.film)}\n  ${r.why}`).join("\n")}` : null;
  });
  const chapters = scene.chapters ? `Chapters:\n${scene.chapters.map((c) => `${stamp(c.from)} ${c.title}`).join("\n")}` : null;
  const text = [video.upload.description, chapters, ...related, video.upload.footer].filter(Boolean).join("\n\n");
  writeFileSync(join(out, `${name}.description.txt`), `${text}\n`);
}

try {
  if (flags.includes("--stills")) await renderStills(value("--stills"));
  else if (flags.includes("--words")) describe();
  else {
    await renderPictures();
    await addSound();
    describe();
  }
} finally {
  for (let i = 0; i < 20 && existsSync(temp); i++) {
    try { rmSync(temp, { recursive: true, force: true }); } catch { await sleep(250); }
  }
  if (existsSync(temp)) console.warn(`could not remove ${temp}`);
}
process.exit(0);

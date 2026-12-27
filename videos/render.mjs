/* Turn a scene into an MP4, or into a few stills to check first.
 *
 *   node videos/render.mjs two-arrows                  -> videos/out/two-arrows.mp4
 *   node videos/render.mjs two-arrows --stills 2,9,21  -> videos/out/two-arrows-2.jpg ...
 *
 * Needs Node 22+, Chrome (set CHROME_PATH if it is somewhere unusual) and ffmpeg.
 * Nothing to install: a scene is a pure function of time, so several tabs can each
 * draw every n-th frame, and ffmpeg puts them in order.
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const [name, flag, list] = process.argv.slice(2);
const page = join(HERE, name || "", "index.html");
if (!name || !existsSync(page)) throw new Error("usage: node videos/render.mjs <folder in videos/> [--stills 1,2,3]");
const TABS = 4;

const chromePath = [process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
if (!chromePath) throw new Error("Chrome not found: set CHROME_PATH");

const temp = mkdtempSync(join(tmpdir(), "short-"));
const chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(temp, "profile")}`,
  "--no-first-run", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });

async function portOf() {
  const file = join(temp, "profile", "DevToolsActivePort");
  for (let i = 0; i < 100; i++) {
    if (existsSync(file)) {
      const port = readFileSync(file, "utf8").split("\n")[0].trim();
      if (port) return port;
    }
    await sleep(100);
  }
  throw new Error("Chrome did not start");
}

async function openTab(port) {
  const url = pathToFileURL(page).href + "#still";
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: "PUT" })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok, no) => { socket.onopen = ok; socket.onerror = no; });
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
  const run = async (expression) => {
    const reply = await new Promise((ok) => {
      waiting.set(++id, ok);
      socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    const { result, exceptionDetails } = reply.result ?? {};
    if (!result || exceptionDetails) throw new Error(exceptionDetails?.exception?.description ?? JSON.stringify(reply));
    return result.value;
  };
  for (let i = 0; i < 100 && !(await run("typeof frame === 'function'")); i++) await sleep(50);
  if (!(await run("ready"))) console.warn("warning: a font did not load, so the fallback will show");
  return run;
}

try {
  const port = await portOf();
  const out = join(HERE, "out");
  mkdirSync(out, { recursive: true });
  const first = await openTab(port);

  if (flag === "--stills") {
    for (const t of list.split(",")) {
      const file = join(out, `${name}-${t}.jpg`);
      writeFileSync(file, Buffer.from(await first(`frame(${Number(t)})`), "base64"));
      console.log(file);
    }
  } else {
    const { fps, total } = await first("({ fps: SCENE.fps, total: Math.round(SCENE.duration * SCENE.fps) })");
    const tabs = [first, ...(await Promise.all(Array.from({ length: TABS - 1 }, () => openTab(port))))];
    await Promise.all(tabs.map(async (run, k) => {
      for (let n = k; n < total; n += tabs.length) {
        writeFileSync(join(temp, `${String(n).padStart(5, "0")}.jpg`), Buffer.from(await run(`frame(${n / fps})`), "base64"));
      }
    }));
    const file = join(out, `${name}.mp4`);
    const code = await new Promise((ok) => spawn("ffmpeg", ["-v", "error", "-y", "-framerate", String(fps), "-i", join(temp, "%05d.jpg"),
      "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", file],
      { stdio: "inherit" }).on("exit", ok));
    if (code) throw new Error(`ffmpeg exited with ${code}`);
    console.log(`${file}  ${total} frames, ${(total / fps).toFixed(1)} s`);
  }
} finally {
  /* Ask Chrome to quit. Killing it on Windows leaves its helpers holding the profile folder. */
  const closed = new Promise((ok) => chrome.on("exit", ok));
  try {
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${await portOf()}/json/version`)).json();
    const socket = new WebSocket(webSocketDebuggerUrl);
    await new Promise((ok, no) => { socket.onopen = ok; socket.onerror = no; });
    socket.send(JSON.stringify({ id: 1, method: "Browser.close" }));
  } catch {
    chrome.kill();
  }
  await Promise.race([closed, sleep(5000)]);
  for (let i = 0; i < 20 && existsSync(temp); i++) {
    try { rmSync(temp, { recursive: true, force: true }); } catch { await sleep(250); }
  }
  if (existsSync(temp)) console.warn(`could not remove ${temp}`);
}
process.exit(process.exitCode ?? 0);

// Films the page's tour to an MP4, frame by frame, with the music and the rig's sound effects.
// Needs Node 18+, ffmpeg, and Playwright once: npm i -D playwright && npx playwright install chromium
// node record.mjs [--seconds 30] [--fps 30] [--size 1920x1080] [--out explainer.mp4]
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const fps = +arg("fps", 30), [w, h] = arg("size", "1920x1080").split("x").map(Number), out = arg("out", "explainer.mp4");
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".glb": "model/gltf-binary", ".wav": "audio/wav" };
const server = createServer(async (req, res) => {
  try { const f = join(dir, decodeURIComponent(new URL(req.url, "http://x").pathname)); res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);

const browser = await chromium.launch({ args: ["--use-angle=metal", "--ignore-gpu-blocklist", "--enable-gpu"] });
const page = await browser.newPage({ viewport: { width: w, height: h } });
page.on("pageerror", (e) => console.error("page:", e.message));
await page.goto(`http://localhost:${server.address().port}/index.html?record`);
await page.waitForFunction(() => window.explainer?.ready, null, { timeout: 120000 });
await page.waitForTimeout(800); // fonts
const seconds = +arg("seconds", await page.evaluate(() => window.explainer.tourSeconds()));
const frames = Math.round(seconds * fps);

const video = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", "_video.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
const started = Date.now();
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.explainer.frame(t), i / fps);
  video.stdin.write(await page.screenshot({ type: "jpeg", quality: 95 }));
  if (i % fps === 0) process.stdout.write(`\r${(i / fps).toFixed(0)} / ${seconds.toFixed(0)} s`);
}
video.stdin.end();
await new Promise((r) => video.on("close", r));
const fired = await page.evaluate(() => window.explainer.fired);
await browser.close();
server.close();

// Sound: the music looped under the whole film, each effect at the moment its event fired.
const kit = existsSync(join(dir, "sound/sound.json")) ? JSON.parse(await readFile(join(dir, "sound/sound.json"), "utf8")) : null;
const inputs = [], mix = [];
if (kit?.music) { inputs.push("-stream_loop", "-1", "-i", join(dir, "sound", kit.music)); mix.push(`[${inputs.filter((x) => x === "-i").length}:a]volume=0.5[m]`); }
const hits = fired.filter((f) => kit?.effects?.[f.name]);
for (const f of hits) inputs.push("-i", join(dir, "sound", kit.effects[f.name]));
const labels = [];
if (kit?.music) labels.push("[m]");
const first = kit?.music ? 2 : 1;
hits.forEach((f, k) => { mix.push(`[${first + k}:a]adelay=${Math.round(f.t * 1000)}:all=1[e${k}]`); labels.push(`[e${k}]`); });
const args = ["-y", "-loglevel", "error", "-i", "_video.mp4", ...inputs];
if (labels.length) {
  mix.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0,atrim=0:${seconds},afade=t=out:st=${Math.max(0, seconds - 1)}:d=1[a]`);
  args.push("-filter_complex", mix.join(";"), "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k");
} else args.push("-map", "0:v");
args.push("-c:v", "copy", "-t", String(seconds), out);
await new Promise((r) => spawn("ffmpeg", args, { stdio: "inherit" }).on("close", r));
await import("node:fs/promises").then((fs) => fs.rm("_video.mp4", { force: true }));
console.log(`\n${out}: ${seconds.toFixed(1)} s, ${frames} frames at ${w}x${h}, ${hits.length} sound effects, in ${((Date.now() - started) / 1000).toFixed(0)} s`);

#!/usr/bin/env node
// Checks the plugin's skills and their tests, with no dependencies: `node scripts/validate-skills.mjs`.
// - SKILL.md front matter: name = folder, lowercase-hyphen, a description of at most 1024 characters.
// - What the skills tell agents to call exists: tool names, help topics, export formats and presets and world actions (lists below,
//   kept in step with zolid-mcp's tool list).
// - evals/evals.json (behaviour: prompt, expected output, expectations) for every skill, and
//   evals/trigger-evals.json (queries that should and should not load it) for every skill the model picks.
// Prints each SKILL.md's SHA-256 for the validation log (plugins/zolid/skills/VALIDATION.md). Exit 1 on a failure.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILLS = join(dirname(fileURLToPath(import.meta.url)), "..", "plugins", "zolid", "skills");
const TOOLS = ["help", "build", "import", "look", "history", "export", "print", "world", "projects", "report"];
const HELP_TOPICS = [
  "modeling", "look", "render", "history", "deform", "curves", "uv", "remesh", "scene", "lang", "grammar", "std", "templates", "parts", "rig", "rig2d", "draw2d", "character",
  "sculpt", "sound", "story", "materials", "pictures", "picture-ai", "import", "export", "video", "print", "projects", "world", "report", "changed",
];
const EXPORT_FORMATS = [
  "stl", "3mf", "glb", "step", "obj", "step-exact", "dxf", "svg", "pdf", "ai", "png", "drawing", "drawing-pdf",
  "urdf", "mjcf", "glb-anim", "anim-svg", "sprites", "spine", "collision", "godot2d", "unity2d", "usda", "pipe", "mp4", "webm",
  "mov", "exr", "sprite-stack", "video-kit", "wav",
];
const EXPORT_PRESETS = ["game", "ar", "robot", "mixamo"];
const WORLD_ACTIONS = ["rock", "kit", "town", "terrain", "tree", "biome", "diorama", "level", "building"];
const MIN_EACH_WAY = 3; // trigger tests: at least this many queries that should, and should not, load the skill

const failures = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);

function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  return Object.fromEntries(m[1].split("\n").map((l) => l.match(/^([a-z-]+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2]]));
}

function readJson(path, where) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    fail(where, `${path.split("/skills/")[1]} is missing or not JSON (${e.message})`);
    return null;
  }
}

function checkMentions(name, text) {
  for (const [, tool] of text.matchAll(/`([a-z]+) \{/g)) if (!TOOLS.includes(tool)) fail(name, `\`${tool} {…}\` is not a zolid tool`);
  for (const [, topic] of text.matchAll(/help \{topic:\s*"([^"]+)"/g)) if (!HELP_TOPICS.includes(topic)) fail(name, `help topic "${topic}" does not exist`);
  for (const [, format] of text.matchAll(/format:\s*"([^"]+)"/g)) if (!EXPORT_FORMATS.includes(format)) fail(name, `export format "${format}" does not exist`);
  for (const [, preset] of text.matchAll(/preset:\s*"([^"]+)"/g)) if (!EXPORT_PRESETS.includes(preset)) fail(name, `export preset "${preset}" does not exist`);
  for (const [, action] of text.matchAll(/world \{action:\s*"([^"]+)"/g)) if (!WORLD_ACTIONS.includes(action)) fail(name, `world action "${action}" does not exist`);
  if (text.includes("—")) fail(name, "uses an em dash");
}

function checkEvals(name, file) {
  const e = readJson(file, name);
  if (!e) return 0;
  if (e.skill_name !== name) fail(name, `evals.json skill_name is "${e.skill_name}"`);
  if (!Array.isArray(e.evals) || !e.evals.length) return fail(name, "evals.json has no evals"), 0;
  const ids = new Set();
  for (const c of e.evals) {
    const at = `${name} eval ${c.id}`;
    if (!Number.isInteger(c.id) || ids.has(c.id)) fail(at, "id must be a unique whole number");
    ids.add(c.id);
    for (const k of ["prompt", "expected_output"]) if (typeof c[k] !== "string" || !c[k].trim()) fail(at, `needs a ${k}`);
    if (!Array.isArray(c.expectations) || !c.expectations.length || c.expectations.some((x) => typeof x !== "string" || !x.trim())) fail(at, "needs expectations (non-empty strings)");
    if (c.files !== undefined && !Array.isArray(c.files)) fail(at, "files must be a list");
    for (const x of c.expectations ?? []) checkMentions(at, x);
  }
  return e.evals.length;
}

function checkTriggers(name, file) {
  const t = readJson(file, name);
  if (!t) return [0, 0];
  if (t.skill_name !== name) fail(name, `trigger-evals.json skill_name is "${t.skill_name}"`);
  const cases = Array.isArray(t.evals) ? t.evals : [];
  const seen = new Set();
  for (const c of cases) {
    if (typeof c.query !== "string" || !c.query.trim() || typeof c.should_trigger !== "boolean") fail(name, `bad trigger case ${JSON.stringify(c)}`);
    if (seen.has(c.query)) fail(name, `trigger query twice: ${c.query}`);
    seen.add(c.query);
  }
  const yes = cases.filter((c) => c.should_trigger === true).length;
  const no = cases.filter((c) => c.should_trigger === false).length;
  if (yes < MIN_EACH_WAY || no < MIN_EACH_WAY) fail(name, `trigger tests need at least ${MIN_EACH_WAY} each way (has ${yes} should, ${no} should not)`);
  return [yes, no];
}

const names = readdirSync(SKILLS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
for (const name of names) {
  const path = join(SKILLS, name, "SKILL.md");
  if (!existsSync(path)) { fail(name, "no SKILL.md"); continue; }
  const bytes = readFileSync(path);
  const text = bytes.toString("utf8");
  const fm = frontMatter(text);
  if (!fm) { fail(name, "no front matter"); continue; }
  if (fm.name !== name) fail(name, `front matter name is "${fm.name}", the folder is "${name}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail(name, "name must be lowercase words joined by hyphens");
  if (!fm.description || fm.description.length > 1024) fail(name, "description must be 1 to 1024 characters");
  checkMentions(name, text);
  const evals = checkEvals(name, join(SKILLS, name, "evals", "evals.json"));
  const commandOnly = fm["disable-model-invocation"] === "true";
  const triggers = join(SKILLS, name, "evals", "trigger-evals.json");
  let [yes, no] = [0, 0];
  if (commandOnly) {
    if (existsSync(triggers)) fail(name, "a command-only skill (disable-model-invocation) has no trigger tests");
  } else [yes, no] = checkTriggers(name, triggers);
  const sha = createHash("sha256").update(bytes).digest("hex");
  console.log(`${name.padEnd(15)} sha256 ${sha}  ${evals} behaviour evals, ${commandOnly ? "command only" : `${yes}/${no} trigger queries`}`);
}

if (failures.length) {
  console.error(`\n${failures.length} problem${failures.length === 1 ? "" : "s"}:\n${failures.map((f) => `- ${f}`).join("\n")}`);
  process.exit(1);
}
console.log(`\nOK: ${names.length} skills`);

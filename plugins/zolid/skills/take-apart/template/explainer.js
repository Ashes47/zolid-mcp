// A machine explainer: model.glb (Zolid's animated GLB: named parts, a run clip and an explode clip),
// machine.json (the words and numbers) and sound/ (Zolid's sound kit). No build step.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Pass } from "three/addons/postprocessing/Pass.js";

const query = new URLSearchParams(location.search);
const RECORD = query.has("record");
const $ = (id) => document.getElementById(id);
const getJSON = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
const lerp = (a, b, t) => a + (b - a) * t;
const pretty = (id) => id.replace(/[_-]+/g, " ").replace(/\*$/, "").trim().replace(/^\w/, (c) => c.toUpperCase());
const fmt = (v) => (Math.abs(v) < 0.005 ? "0.00" : Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));
const pad = (i) => String(i).padStart(2, "0");
const clock = (s) => `${pad(Math.floor(s / 60))}:${(s % 60).toFixed(1).padStart(4, "0")}`;

const cfg = (await getJSON("machine.json")) || {};
const kit = await getJSON("sound/sound.json");
const gltf = await new GLTFLoader().loadAsync(cfg.model || "model.glb");
if (query.has("embed")) document.body.classList.add("embed");
if (RECORD) document.body.classList.add("record");
if (cfg.accent) document.documentElement.style.setProperty("--accent", cfg.accent);
const ACCENT = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());

// ---------- scene: a pale studio, soft boxes for the metal to catch, a soft shadow, ambient occlusion ----------
const stage = $("stage");
const LIGHT = !RECORD && (matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700);
const TIER = LIGHT ? { samples: 2, ao: false, shadow: 2048, pr: 1.5 } : { samples: 8, ao: true, shadow: 4096, pr: 2 };
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: RECORD, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, TIER.pr));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = cfg.exposure ?? 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
{
  const c = Object.assign(document.createElement("canvas"), { width: 4, height: 512 }), g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#f8f6f2"); gr.addColorStop(0.55, "#f1eee9"); gr.addColorStop(1, "#e8e3db");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  scene.background = new THREE.CanvasTexture(c);
  scene.background.colorSpace = THREE.SRGBColorSpace;
}
{
  const env = new THREE.Scene();
  env.background = new THREE.Color("#dbd9d5");
  const box = (w, h, pos, k, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.copy(pos); m.lookAt(0, 0, 0); env.add(m);
  };
  box(12, 12, new THREE.Vector3(0, 14, 2), 2.6);
  box(3, 14, new THREE.Vector3(-12, 4, 6), 3.4, 0xfff6ec);
  box(3, 14, new THREE.Vector3(12, 4, -4), 2.2, 0xf0f4ff);
  box(18, 2, new THREE.Vector3(0, 2, 14), 1.6);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: "#cbc7c0", side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2; env.add(floor);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
  pm.dispose();
}
const camera = new THREE.PerspectiveCamera(cfg.fov ?? 28, 1, 0.001, 200);

const model = gltf.scene;
scene.add(model);
const root = model.children.length === 1 && !model.children[0].isMesh ? model.children[0] : model;
const parts = new Map(); // id -> { obj, mats, meshes }
for (const obj of root.children) {
  const mats = [], meshes = [];
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material = o.material.clone();
    if (o.material.roughness !== undefined && o.material.metalness > 0.5) o.material.roughness = Math.max(o.material.roughness, 0.3);
    mats.push(o.material); meshes.push(o);
  });
  if (mats.length) parts.set(obj.name, { obj, mats, meshes });
}
model.updateMatrixWorld(true);
const restBox = new THREE.Box3().setFromObject(model);
const restCenter = restBox.getCenter(new THREE.Vector3());
const modelR = restBox.getBoundingSphere(new THREE.Sphere()).radius;
for (const p of parts.values()) {
  p.w0 = new THREE.Box3().setFromObject(p.obj).getCenter(new THREE.Vector3());
  p.c0 = p.obj.worldToLocal(p.w0.clone());
}
// "piston", or "bolt_*" for every part whose name starts with bolt_.
const ids = (pattern) => !pattern ? [] : pattern.endsWith("*") ? [...parts.keys()].filter((k) => k.startsWith(pattern.slice(0, -1))) : parts.has(pattern) ? [pattern] : [];
const idsOf = (list) => [...new Set((Array.isArray(list) ? list : [list]).flatMap(ids))];

const key = new THREE.DirectionalLight(0xffffff, 2.3);
key.position.copy(restCenter).add(new THREE.Vector3(-1.2, 3.2, 1.6).normalize().multiplyScalar(modelR * 5));
key.target.position.copy(restCenter);
key.castShadow = true;
key.shadow.mapSize.set(TIER.shadow, TIER.shadow);
key.shadow.radius = 14; key.shadow.blurSamples = 24; key.shadow.bias = -0.0004; key.shadow.normalBias = modelR * 0.01;
Object.assign(key.shadow.camera, { left: -modelR * 4, right: modelR * 4, top: modelR * 4, bottom: -modelR * 4, near: modelR * 0.5, far: modelR * 12 });
scene.add(key, key.target, new THREE.HemisphereLight(0xffffff, 0xd3cec6, 0.75));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(modelR * 60, modelR * 60),
  new THREE.ShadowMaterial({ color: 0x5a554e, opacity: 0.3, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = restBox.min.y - modelR * 0.002;
ground.receiveShadow = true;
scene.add(ground);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: TIER.samples }));
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 4, 4);
gtao.blendIntensity = 0.8;
gtao.updateGtaoMaterial({ radius: modelR * 0.2, distanceExponent: 1.4, thickness: modelR * 2, scale: 1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
gtao.enabled = TIER.ao;
const aoSkip = [ground];
class Toggle extends Pass { constructor(on) { super(); this.needsSwap = false; this.on = on; } render() { for (const o of aoSkip) o.visible = this.on && (o.userData.show ?? true); } }
composer.addPass(new Toggle(false));
composer.addPass(gtao);
composer.addPass(new Toggle(true));
composer.addPass(new OutputPass());

// A turntable ring with degree ticks on the floor.
{
  const r = Math.hypot(restBox.max.x - restBox.min.x, restBox.max.z - restBox.min.z) * 0.6, pts = [];
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), t = i % 30 === 0 ? 0.07 : i % 5 === 0 ? 0.03 : 0;
    pts.push(c * r, 0, s * r, Math.cos(a + Math.PI / 180) * r, 0, Math.sin(a + Math.PI / 180) * r);
    if (t) pts.push(c * r, 0, s * r, c * r * (1 - t), 0, s * r * (1 - t));
  }
  const ring = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)),
    new THREE.LineBasicMaterial({ color: 0x16181b, transparent: true, opacity: 0.16 }));
  ring.position.set(restCenter.x, ground.position.y + modelR * 0.001, restCenter.z);
  scene.add(ring); aoSkip.push(ring);
}

// ---------- motion: the run clip plays, the explode clip is scrubbed ----------
const mixer = new THREE.AnimationMixer(model);
const clipNamed = (n) => gltf.animations.find((c) => c.name === n);
const runClip = clipNamed(cfg.clips?.run ?? "run") || gltf.animations[0];
const expClip = clipNamed(cfg.clips?.explode ?? "explode") || gltf.animations.find((c) => c !== runClip);
const runA = runClip && mixer.clipAction(runClip).play();
const expA = expClip && mixer.clipAction(expClip).play();
const runDur = runClip?.duration || 1;
const events = runClip?.userData?.["engine-rig"]?.events || [];

let tApart = 0; // the explode clip's first moment fully apart
let RADIAL = 0; // set below: the radial spread on top of the explode clip
function pose(runT, e) {
  const w = expA ? Math.min(1, e / 0.05) : 0;
  if (runA) { runA.time = runT; runA.setEffectiveWeight(1 - w); }
  if (expA) { expA.time = e * tApart; expA.setEffectiveWeight(w); }
  for (const p of parts.values()) if (p.applied) { p.obj.position.sub(p.applied); p.applied = null; } // back to the clip's value (the mixer only writes changes)
  mixer.update(0);
  if (!expA) for (const p of parts.values()) p.obj.position.copy(p.w0).sub(restCenter).multiplyScalar(e * 1.5);
  // Radial spread: each part also moves out from the middle (in plan), growing as it travels its own way out,
  // so a part first leaves its seat along Zolid's clear path, then fans out.
  if (RADIAL && e > 0) for (const p of parts.values()) {
    if (!p.travel) continue;
    const f = Math.min(1, p.obj.position.distanceTo(p.p0) / p.travel);
    p.applied = p.out.clone().multiplyScalar(RADIAL * f * f);
    p.obj.position.add(p.applied);
  }
  model.updateMatrixWorld(true);
}
const centre = (p) => p.obj.localToWorld(p.c0.clone());
if (expA) {
  const n = 120, s = [];
  for (let i = 0; i <= n; i++) { tApart = 1; pose(0, (i / n) * expClip.duration); let d = 0; for (const p of parts.values()) d += centre(p).distanceTo(restCenter); s.push(d); }
  const max = Math.max(...s);
  tApart = (s.findIndex((d) => d >= max * 0.985) / n) * expClip.duration || expClip.duration;
}
// Each part's own travel in the explode clip, and its way out from the middle in plan (in its parent's frame).
pose(0, 0);
for (const p of parts.values()) p.p0 = p.obj.position.clone();
if (expA) {
  pose(0, 1);
  const inv = new THREE.Matrix4();
  for (const p of parts.values()) {
    p.travel = p.obj.position.distanceTo(p.p0);
    const out = p.w0.clone().sub(restCenter); out.y = 0;
    const len = out.length() / p.obj.parent.getWorldScale(new THREE.Vector3()).x;
    inv.copy(p.obj.parent.matrixWorld).invert();
    p.out = out.transformDirection(inv).multiplyScalar(len);
  }
  pose(0, 0);
  RADIAL = cfg.radial ?? 0.8;
}
// Framing apart: the core of the spread (the nearest 85% of the parts); the farthest may run under the panels.
pose(0, 1);
let apartBox = restBox.clone();
{
  const all = [...parts.values()].map((p) => ({ box: new THREE.Box3().setFromObject(p.obj), d: centre(p).distanceTo(restCenter) })).sort((a, b) => a.d - b.d);
  const keep = all.length < 10 ? all.length : Math.ceil(all.length * (cfg.apartCore ?? 0.85));
  for (const a of all.slice(0, keep)) apartBox.union(a.box);
}
pose(0, 0);
const boxAt = (e) => new THREE.Box3(restBox.min.clone().lerp(apartBox.min, e), restBox.max.clone().lerp(apartBox.max, e));

// Live numbers: a joint read from the parts (sliders in mm, hinges in degrees, unwrapped), or its rate per second.
const jointNode = (name) => [...parts.values()].find((p) => p.obj.userData.rig_joint?.name === name)?.obj || root.getObjectByName(name);
const live = (cfg.live || []).map((l) => {
  const node = jointNode(l.joint), j = node?.userData.rig_joint;
  if (!j) return null;
  return { ...l, node, parent: root.getObjectByName(node.userData.rig_parent), type: j.type, axis: new THREE.Vector3(...j.axis).normalize() };
}).filter(Boolean);
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
function readJoint(l) {
  _m.copy(l.parent ? l.parent.matrix : _m.identity()).invert().multiply(l.node.matrix).decompose(_p, _q, _s);
  if (l.type === "slider") return _p.dot(l.axis) * 1000;
  return (2 * Math.atan2(_q.x * l.axis.x + _q.y * l.axis.y + _q.z * l.axis.z, _q.w) * 180) / Math.PI;
}
const N = 240;
for (const l of live) {
  let raw = [], prev = null, wrap = 0;
  for (let i = 0; i <= N; i++) {
    pose((i / N) * runDur * 0.99999, 0);
    const v = readJoint(l);
    if (l.type !== "slider" && prev !== null) { if (v - prev > 180) wrap -= 360; if (v - prev < -180) wrap += 360; }
    prev = v; raw.push(v + wrap);
  }
  if (l.rate) raw = raw.map((v, i) => (raw[Math.min(N, i + 1)] - raw[Math.max(0, i - 1)]) / ((Math.min(N, i + 1) - Math.max(0, i - 1)) * (runDur / N)));
  else if (l.type !== "slider") raw = raw.map((v) => v - raw[0]);
  l.curve = raw.map((v) => v * (l.scale ?? 1) + (l.offset ?? 0));
  l.min = l.min ?? Math.min(...l.curve); l.max = l.max ?? Math.max(...l.curve); // "min"/"max" in machine.json: a shared scale
}
pose(0, 0);
const curveAt = (l, t) => { const x = (t / runDur) * N, i = Math.floor(x); return lerp(l.curve[i], l.curve[Math.min(N, i + 1)], x - i); };

// ---------- words: parts, subsystems ----------
const entries = (cfg.parts?.length ? cfg.parts : [...parts.keys()].map((id) => ({ id })))
  .map((p) => ({ ...p, ids: idsOf(p.ids || p.id) })).filter((p) => p.ids.length);
const entryOf = new Map(); for (const en of entries) for (const id of en.ids) if (!entryOf.has(id)) entryOf.set(id, en);
const nameOf = (en) => en.name || pretty(en.id);
let subsystems = (cfg.subsystems || []).map((s) => ({ ...s, ids: idsOf(s.parts) })).filter((s) => s.ids.length);
if (!subsystems.length) { // from the parts' groups
  const g = new Map(); for (const en of entries) { const k = en.group || "Parts"; g.set(k, [...(g.get(k) || []), ...en.ids]); }
  subsystems = [...g].map(([name, list]) => ({ name, ids: list }));
}
for (const s of subsystems) s.entries = entries.filter((en) => en.ids.some((id) => s.ids.includes(id)));
const xrayIds = new Set(idsOf(cfg.xray || []));

document.title = cfg.title ? `${cfg.title}: how it works` : "How it works";
$("title").innerHTML = `${cfg.title || "How it works"} <i>/</i>`;
$("kicker").textContent = cfg.kicker || "";
$("subtitle").textContent = cfg.subtitle || "";
$("code").textContent = cfg.code || (cfg.title || "").split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase() + "-1";
$("footl").textContent = cfg.footer ?? `Modelled, rigged and measured in Zolid · ${parts.size} parts · ${subsystems.length} subsystems`;
const kv = (n) => `<div class="kv"><div class="k">${n.label}</div><div class="v">${n.value}<small>${n.unit || ""}</small></div></div>`;
$("stats").innerHTML = [...(cfg.stats || []).map(kv), `<div class="kv"><div class="k">Parts</div><div class="v">${parts.size}</div></div>`,
  `<div class="kv"><div class="k">Runtime</div><div class="v" id="runtime">00:00.0</div></div>`, `<div class="kv"><div class="k">Status</div><div class="v"><span class="dot"></span><span id="status">Running</span></div></div>`].join("");
$("facts").innerHTML = (cfg.facts || []).map(kv).join("");
$("factn").textContent = pad(live.length + 1);
if (!(cfg.facts || []).length) $("factpn").classList.add("hidden");

// One panel per live number: the value, and its curve over one cycle (or a bar meter).
$("live").innerHTML = live.map((l, i) => `<div class="pn"><header><span class="cap">${l.label}</span><span class="n">${pad(i + 1)}</span></header>
  <div class="row2"><div class="big" id="lv${i}">0</div><div class="cap">${l.note || ""}</div></div>
  ${l.style === "bar" ? `<div class="spark" style="height:16px;display:flex;gap:3px" id="sp${i}">${Array.from({ length: 12 }, () => `<i style="flex:1;background:rgba(22,24,27,.1)"></i>`).join("")}</div>`
    : `<svg class="spark" id="sp${i}" viewBox="0 0 200 40" preserveAspectRatio="none"></svg>`}</div>`).join("");
const phases = cfg.phases?.length ? cfg.phases : [{ name: runClip?.name || "Run", from: 0, to: runDur, text: "" }];
live.forEach((l, i) => {
  l.out = $(`lv${i}`); l.el = $(`sp${i}`);
  if (l.style === "bar") return;
  const y = (v) => 36 - ((v - l.min) / (l.max - l.min || 1)) * 32;
  const pts = l.curve.map((v, k) => `${((k / N) * 200).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ticks = phases.slice(1).map((ph) => `<line x1="${(ph.from / runDur) * 200}" x2="${(ph.from / runDur) * 200}" y1="0" y2="40" stroke="rgba(22,24,27,.14)" stroke-dasharray="2 2" vector-effect="non-scaling-stroke"/>`).join("");
  l.el.innerHTML = `${ticks}<line x1="0" x2="200" y1="${y(Math.max(l.min, Math.min(l.max, 0)))}" y2="${y(Math.max(l.min, Math.min(l.max, 0)))}" stroke="rgba(22,24,27,.12)" vector-effect="non-scaling-stroke"/>
    <polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="1.1" vector-effect="non-scaling-stroke"/><line class="ph" y1="0" y2="40" stroke="var(--accent)" stroke-width="1" vector-effect="non-scaling-stroke"/><circle r="2.6" fill="var(--accent)"/>`;
  l.dot = l.el.querySelector("circle"); l.ph = l.el.querySelector(".ph"); l.y = y;
});

$("subn").textContent = pad(subsystems.length);
$("subs").innerHTML = subsystems.map((s, i) => `<div class="sub" data-i="${i}"><span class="i">${pad(i + 1)}</span><span class="nm">${s.name}</span><span class="pill">Fitted</span><span class="nt">${s.note || `${s.ids.length} part${s.ids.length > 1 ? "s" : ""}`}</span></div>`).join("");
const subEls = [...document.querySelectorAll(".sub")];
subEls.forEach((el) => (el.onclick = () => choose(sel?.sub === subsystems[+el.dataset.i] ? null : { sub: subsystems[+el.dataset.i] })));
const pills = subEls.map((el) => el.querySelector(".pill"));

// The card: the machine's parts, a subsystem's, or one part in full.
function card() {
  const list = (ens) => `<div class="plist">${ens.map((en) => `<div class="pr" data-e="${entries.indexOf(en)}"><span class="i">${pad(entries.indexOf(en) + 1)}</span><span class="nm">${nameOf(en)}${en.ids.length > 1 ? ` ×${en.ids.length}` : ""}</span><span class="h">${en.numbers?.[0] ? `${en.numbers[0].value} ${en.numbers[0].unit || ""}` : ""}</span></div>`).join("")}</div>`;
  let cap = "Parts", n = pad(entries.length), html;
  if (sel?.entry) {
    const en = sel.entry, s = subsystems.find((x) => x.entries.includes(en));
    cap = "Part"; n = pad(entries.indexOf(en) + 1);
    html = `${s ? `<span class="back" data-back>← ${s.name}</span>` : `<span class="back" data-back>← All parts</span>`}<h3>${nameOf(en)}${en.ids.length > 1 ? ` ×${en.ids.length}` : ""}</h3>${en.about ? `<p>${en.about}</p>` : ""}<div class="grid">${(en.numbers || []).map(kv).join("")}</div>`;
  } else if (sel?.sub) {
    cap = sel.sub.name; n = pad(sel.sub.entries.length);
    html = `${sel.sub.about ? `<p>${sel.sub.about}</p>` : ""}${list(sel.sub.entries)}`;
  } else html = `${cfg.intro ? `<p>${cfg.intro}</p>` : ""}${list(entries)}`;
  $("cardcap").textContent = cap; $("cardn").textContent = n; $("card").innerHTML = html;
  $("card").querySelectorAll(".pr").forEach((el) => (el.onclick = () => choose({ entry: entries[+el.dataset.e] })));
  const back = $("card").querySelector("[data-back]");
  if (back) back.onclick = () => { const s = subsystems.find((x) => x.entries.includes(sel.entry)); choose(s ? { sub: s } : null); };
}

// Labels: one per subsystem on its key part (and the chosen part), with a thin leader.
const svg = document.querySelector("#hud svg");
const NS = "http://www.w3.org/2000/svg";
const hudRing = svg.appendChild(document.createElementNS(NS, "g"));
const tagFor = (target, name, note) => {
  const el = document.createElement("div");
  el.className = "tag"; el.innerHTML = `<b>${name}</b>${note ? `<span>${note}</span>` : ""}`;
  $("hud").append(el);
  return { el, target, line: svg.appendChild(document.createElementNS(NS, "path")) };
};
const tags = subsystems.filter((s) => s.label !== false).map((s) => {
  const id = idsOf(s.label || [])[0] || s.ids[0];
  const t = tagFor(id, s.name, s.note); t.sub = s; t.el.onclick = () => choose(sel?.sub === s ? null : { sub: s });
  return t;
});
const partTag = tagFor(null, "", "");
let labelsOn = cfg.labels !== false;

// ---------- selection and x-ray: the chosen parts in full, the rest ghosted ----------
let sel = null, xray = false;
const edgeCache = new Map();
function edges(p) {
  if (!edgeCache.has(p)) edgeCache.set(p, p.meshes.map((m) => {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), new THREE.LineBasicMaterial({ color: 0x16181b, transparent: true, opacity: 0.32 }));
    m.add(l); return l;
  }));
  return edgeCache.get(p);
}
function paint() {
  const on = new Set(sel?.entry ? sel.entry.ids : sel?.sub ? sel.sub.ids : []);
  for (const [id, p] of parts) {
    const ghost = on.size ? !on.has(id) : false, see = !on.has(id) && xray && xrayIds.has(id), op = see ? 0.07 : ghost ? 0.16 : 1;
    for (const m of p.mats) {
      if (m.transparent !== op < 1) m.needsUpdate = true;
      m.transparent = op < 1; m.opacity = op; m.depthWrite = op === 1;
      if (m.emissive) { m.emissive.copy(on.has(id) ? ACCENT : new THREE.Color(0)); m.emissiveIntensity = on.has(id) ? 0.12 : 0; }
    }
    p.obj.traverse((o) => { if (o.isMesh) o.castShadow = op === 1; });
    if (see || edgeCache.has(p)) for (const l of edges(p)) l.visible = see;
  }
  subEls.forEach((el, i) => el.classList.toggle("on", sel?.sub === subsystems[i] || (sel?.entry && subsystems[i].entries.includes(sel.entry))));
  for (const t of tags) t.el.classList.toggle("on", sel?.sub === t.sub);
  const en = sel?.entry;
  if (en) { partTag.target = en.ids[0]; partTag.el.innerHTML = `<b>${nameOf(en)}</b>${en.numbers?.[0] ? `<span>${en.numbers[0].label} ${en.numbers[0].value} ${en.numbers[0].unit || ""}</span>` : ""}`; partTag.el.classList.add("on"); }
  else partTag.target = null;
}
function choose(s, fromTour) {
  sel = s && (s.sub || s.entry) ? s : null;
  if (!fromTour) stopTour();
  paint(); card();
}
const setXray = (v) => { xray = v; $("t-xray").classList.toggle("on", v); paint(); };
if (!xrayIds.size) $("t-xray").classList.add("hidden");
$("t-xray").onclick = () => setXray(!xray);
$("t-labels").onclick = () => { labelsOn = !labelsOn; $("t-labels").classList.toggle("on", labelsOn); };
$("t-labels").classList.toggle("on", labelsOn);
let turntable = true;
$("t-turn").classList.add("on");
$("t-turn").onclick = () => { turntable = !turntable; $("t-turn").classList.toggle("on", turntable); };

// ---------- camera: the free area between the panels, a hero view, a tour ----------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = modelR * 0.3;
controls.maxDistance = modelR * 12;
let free = { l: 0, r: 1, t: 0, b: 1, W: 1, H: 1 };
function measure() {
  const W = stage.clientWidth, H = stage.clientHeight;
  renderer.setSize(W, H, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(W, H);
  const box = (id) => { const st = getComputedStyle($(id)); return st.display !== "none" && st.position === "fixed" ? $(id).getBoundingClientRect() : null; };
  const lf = box("left"), rt = box("right"), lg = box("log"), br = $("brand").getBoundingClientRect();
  free = { l: lf ? lf.right + 8 : 0, r: rt ? rt.left - 8 : W, t: Math.min(br.bottom + 4, H * 0.25), b: lg ? lg.top - 6 : H, W, H };
  camera.aspect = W / H;
  camera.setViewOffset(W, H, -((free.l + free.r) / 2 - W / 2), -((free.t + free.b) / 2 - H / 2), W, H);
  camera.updateProjectionMatrix();
}
const view0 = { az: cfg.view?.[0] ?? 35, el: cfg.view?.[1] ?? 20 };
function shot(box, az, el, room) {
  const target = box.getCenter(new THREE.Vector3()), t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const tv = (t * (free.b - free.t)) / free.H, th = (t * camera.aspect * (free.r - free.l - (labelsOn && free.W >= 760 ? 120 : 0))) / free.W;
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  const fwd = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const right = new THREE.Vector3(0, 1, 0).cross(fwd).normalize(), up = fwd.clone().cross(right);
  let dist = 0;
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(target);
    const z = c.dot(fwd);
    dist = Math.max(dist, z + Math.abs(c.dot(right)) / th, z + Math.abs(c.dot(up)) / tv);
  }
  return { target, dist: dist * room, az, el };
}
function place(k) {
  const a = THREE.MathUtils.degToRad(k.az), e = THREE.MathUtils.degToRad(k.el);
  camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(k.dist).add(k.target);
  controls.target.copy(k.target);
  camera.lookAt(k.target);
}
const ROOM = cfg.room ?? 0.88;

// The tour: stops from machine.json, each a part, a subsystem or the whole machine, a sentence and how far apart.
let tour = null;
const findSub = (n) => subsystems.find((s) => s.name === n);
const findEntry = (id) => entries.find((en) => en.id === id) || entryOf.get(id);
function startTour() {
  const stops = cfg.tour?.length ? cfg.tour : [{ title: cfg.title, say: cfg.intro }, ...subsystems.map((s) => ({ subsystem: s.name, say: s.about || s.note })), { title: "Apart", explode: 1 }];
  let az = view0.az; const keys = [];
  for (const s of stops) {
    az = s.view?.[0] ?? az + (keys.length ? 28 : 0);
    const e = s.explode ?? 0, sub = s.subsystem && findSub(s.subsystem), en = s.part && findEntry(s.part), focus = en ? en.ids : sub ? sub.ids : null;
    pose(runT, e);
    let box;
    if (focus) {
      box = new THREE.Box3(); for (const id of focus) box.union(new THREE.Box3().setFromObject(parts.get(id).obj));
      const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), min = modelR * 1.3;
      box.setFromCenterAndSize(c, size.max(new THREE.Vector3(min, min, min)));
    } else box = boxAt(e);
    keys.push({ ...shot(box, az, s.view?.[1] ?? (focus ? 26 : view0.el), focus ? 1.05 : ROOM), e, s, sel: en ? { entry: en } : sub ? { sub } : null, at: 0, len: s.seconds ?? 5 });
  }
  let at = 0;
  for (const k of keys) { k.at = at; at += k.len; }
  tour = { keys, total: at, t: 0, from: { target: controls.target.clone(), dist: camera.position.distanceTo(controls.target), ...azEl(), e } };
  $("tour").classList.add("on");
  pose(runT, e);
}
function azEl() {
  const d = camera.position.clone().sub(controls.target);
  return { az: THREE.MathUtils.radToDeg(Math.atan2(d.x, d.z)), el: THREE.MathUtils.radToDeg(Math.asin(d.y / d.length())) };
}
function stopTour() { if (!tour) return; tour = null; lastStop = -1; $("tour").classList.remove("on"); }
function tourAt(t) {
  const keys = tour.keys;
  let i = keys.findIndex((k) => t < k.at + k.len);
  if (i < 0) i = keys.length - 1;
  const k = keys[i], prev = i ? keys[i - 1] : tour.from, local = t - k.at, fly = Math.min(1.6, k.len * 0.4), f = ease(local / fly);
  const from = prev === tour.from ? prev.az : prev.az + 10;
  let daz = k.az - from; daz -= 360 * Math.round(daz / 360);
  const drift = (Math.max(0, local - fly) / Math.max(0.01, k.len - fly)) * 10;
  return { i, k, cam: { target: prev.target.clone().lerp(k.target, f), dist: Math.exp(lerp(Math.log(prev.dist), Math.log(k.dist), f)), az: from + daz * f + drift, el: lerp(prev.el, k.el, f) }, e: lerp(prev.e, k.e, f) };
}

// ---------- sound: Zolid's music loop and the rig's events ----------
let audio = null, soundOn = false;
async function loadSound() {
  const ctx = new AudioContext(), gain = ctx.createGain();
  gain.connect(ctx.destination);
  const buf = (f) => fetch(`sound/${f}`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null);
  const fx = {};
  for (const [n, f] of Object.entries(kit.effects || {})) fx[n] = await buf(f);
  const music = kit.music && (await buf(kit.music));
  if (music) { const src = ctx.createBufferSource(); src.buffer = music; src.loop = true; const g = ctx.createGain(); g.gain.value = cfg.musicGain ?? 0.5; src.connect(g).connect(gain); src.start(); }
  return { ctx, gain, fx };
}
function fire(name) {
  if (RECORD) fired.push({ name, t: clockT });
  if (!soundOn || !audio?.fx[name]) return;
  const src = audio.ctx.createBufferSource();
  src.buffer = audio.fx[name]; src.connect(audio.gain); src.start();
}
if (!kit) $("sound").classList.add("hidden");
$("sound").onclick = async () => {
  soundOn = !soundOn;
  if (soundOn && !audio) audio = await loadSound();
  if (audio) { audio.gain.gain.value = soundOn ? 1 : 0; if (playing) audio.ctx.resume(); }
  $("sound").classList.toggle("on", soundOn);
};

// ---------- state, controls, the loop ----------
let playing = !RECORD, runT = 0, e = 0, apartTo = null, clockT = 0, lastE = 0, lastStop = -1, lastPhase = -1;
const fired = [];
const setPlaying = (p) => {
  playing = p;
  $("play").innerHTML = p ? `<svg viewBox="0 0 16 16"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>` : `<svg viewBox="0 0 16 16"><path d="M4.5 2.5v11l9-5.5z"/></svg>`;
  if (audio) p ? audio.ctx.resume() : audio.ctx.suspend();
};
setPlaying(playing);
$("play").onclick = () => setPlaying(!playing);
$("apart").onclick = () => { stopTour(); apartTo = e < 0.5 ? 1 : 0; };
$("tour").onclick = () => { if (tour) { stopTour(); choose(null); } else { startTour(); setPlaying(true); } };
const drag = (el, set) => { el.onpointerdown = (ev) => { el.setPointerCapture(ev.pointerId); const go = (m) => { const r = el.getBoundingClientRect(); set(Math.min(1, Math.max(0, (m.clientX - r.left) / r.width))); }; go(ev); el.onpointermove = (m) => m.buttons && go(m); }; };
drag($("explode"), (v) => { stopTour(); apartTo = null; e = v; });
drag($("timeline"), (v) => { runT = Math.min(0.999, v) * runDur; });
let autoFrame = true;
controls.addEventListener("start", () => { stopTour(); autoFrame = false; });
renderer.domElement.addEventListener("dblclick", () => { autoFrame = true; });
renderer.domElement.addEventListener("pointerdown", () => { apartTo = null; });
addEventListener("keydown", (ev) => {
  if (ev.target.tagName === "INPUT") return;
  if (ev.code === "Space") { ev.preventDefault(); setPlaying(!playing); }
  if (ev.key === "a") $("apart").click();
  if (ev.key === "t") $("tour").click();
  if (ev.key === "x" && xrayIds.size) setXray(!xray);
  if (ev.key === "l") $("t-labels").click();
  if (ev.key === "Escape") { stopTour(); choose(null); }
});

// The timeline's phase ticks and names.
$("timeline").insertAdjacentHTML("beforeend", phases.map((p, i) => `${i ? `<div class="tick" style="left:${(p.from / runDur) * 100}%"></div>` : ""}<div class="lab" style="left:${(((p.from + p.to) / 2) / runDur) * 100}%">${p.name}</div>`).join(""));
const phaseLabs = [...$("timeline").querySelectorAll(".lab")];
$("logcap").textContent = cfg.cycle || (runClip?.name ? `${pretty(runClip.name)} · one cycle` : "Cycle");

const _v = new THREE.Vector3();
const toScreen = (v) => { const q = _v.copy(v).project(camera); return q.z > 1 ? null : [(q.x * 0.5 + 0.5) * free.W, (-q.y * 0.5 + 0.5) * free.H]; };
function layoutHud() {
  const { W } = free, narrow = W < 760;
  // The ring: a fine circle with degree ticks round the machine, growing as it comes apart.
  const sph = boxAt(e).getBoundingSphere(new THREE.Sphere()), c = toScreen(sph.center);
  if (c) {
    const d = camera.position.distanceTo(sph.center), r = Math.min(free.H * 0.62, (sph.radius / (d * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))) * (free.H / 2) * 0.98);
    let ticks = "";
    for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, k = i % 18 === 0 ? 12 : i % 6 === 0 ? 6 : 3; ticks += `M${c[0] + Math.cos(a) * r},${c[1] + Math.sin(a) * r}L${c[0] + Math.cos(a) * (r - k)},${c[1] + Math.sin(a) * (r - k)}`; }
    hudRing.innerHTML = `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="rgba(22,24,27,.13)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r * 1.08}" fill="none" stroke="rgba(22,24,27,.07)" stroke-dasharray="2 6"/>
      <path d="${ticks}" stroke="rgba(22,24,27,.22)"/><path d="M${c[0] - 6},${c[1]}h12M${c[0]},${c[1] - 6}v12" stroke="var(--accent)" stroke-width="1.2" opacity=".55"/>`;
  }
  // Labels: each beside its part, pushed outward, never overlapping on its side.
  const out = [], bb = boxAt(e);
  let x0 = Infinity, x1 = -Infinity;
  for (let i = 0; i < 8; i++) { const q = toScreen(new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)); if (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); } }
  const list = [...tags, partTag].filter((t) => t.target && parts.has(t.target) && (labelsOn || t === partTag));
  for (const t of [...tags, partTag]) if (!list.includes(t)) { t.el.style.opacity = 0; t.line.setAttribute("d", ""); }
  for (const t of list) {
    const pp = toScreen(centre(parts.get(t.target)));
    const vis = pp && (!narrow || (sel && (t === partTag || t.sub === sel.sub))); // phones: only the chosen one
    if (!vis) { t.el.style.opacity = 0; t.line.setAttribute("d", ""); continue; }
    const left = pp[0] < (c ? c[0] : W / 2), w = t.el.offsetWidth, h = t.el.offsetHeight;
    out.push({ t, sx: pp[0], sy: pp[1], left, w, h, y: pp[1] - (pp[1] < (c ? c[1] : 0) ? 26 : -26) });
  }
  for (const side of [true, false]) {
    const col = out.filter((o) => o.left === side).sort((a, b) => a.y - b.y);
    let top = free.t + 4;
    for (const o of col) { o.y = Math.max(o.y, top + o.h / 2); top = o.y + o.h / 2 + 8; }
    const mode = $("mode").getBoundingClientRect(), under = side && mode.height && getComputedStyle($("mode")).display !== "none" ? mode.top : free.b;
    let bottom = Math.min(free.b, under) - 4;
    for (const o of col.reverse()) { o.y = Math.min(o.y, bottom - o.h / 2); bottom = o.y - o.h / 2 - 8; }
  }
  for (const o of out) {
    // Beside the machine's outline (its box on screen), so a label never sits on a part.
    const gap = narrow ? 6 : 18, elbow = o.left ? Math.max(free.l + o.w + 8, Math.min(o.sx - 30, x0 - gap)) : Math.min(free.r - o.w - 8, Math.max(o.sx + 30, x1 + gap));
    const lx = o.left ? elbow - 6 - o.w : elbow + 6;
    o.t.el.style.transform = `translate(${lx}px, ${o.y - o.h / 2}px)`;
    const dim = sel && !(o.t === partTag || o.t.sub === sel.sub);
    o.t.el.classList.toggle("dim", !!dim); o.t.el.style.opacity = "";
    o.t.line.setAttribute("d", `M${o.sx},${o.sy}L${elbow},${o.y}L${o.left ? elbow - 4 : elbow + 4},${o.y}M${o.sx - 2.5},${o.sy - 2.5}h5v5h-5z`);
    o.t.line.setAttribute("stroke", "var(--accent)"); o.t.line.setAttribute("fill", "none"); o.t.line.setAttribute("stroke-width", "1");
    o.t.line.style.opacity = dim ? 0.2 : 0.9;
  }
}

function update(dt) {
  clockT += dt;
  const prevT = runT;
  if (playing) runT = (runT + dt) % runDur;
  if (apartTo !== null) { e += Math.sign(apartTo - e) * Math.min(Math.abs(apartTo - e), dt / 2.2); if (e === apartTo) apartTo = null; }
  let stop = null;
  if (tour) {
    if (playing) tour.t += dt;
    if (tour.t >= tour.total && !RECORD) { stopTour(); choose(null); }
    else {
      const s = tourAt(Math.min(tour.t, tour.total - 1e-3));
      place(s.cam); e = s.e; stop = s;
      if (s.i !== lastStop) { lastStop = s.i; choose(s.k.sel, true); if (s.k.s.xray !== undefined) setXray(!!s.k.s.xray); }
    }
  }
  pose(runT, e);
  if (e < 0.02 && playing) for (const ev of events) { const wrapped = runT < prevT; if ((prevT < ev.time && ev.time <= runT) || (wrapped && (ev.time > prevT || ev.time <= runT))) fire(ev.name); }

  const going = e > lastE + 1e-5 ? 1 : e < lastE - 1e-5 ? -1 : 0; lastE = e;
  const at = phases.findIndex((p) => runT >= p.from && runT < p.to), pi = at < 0 ? phases.length - 1 : at, ph = phases[pi];
  if (pi !== lastPhase) { phaseLabs.forEach((l, i) => l.classList.toggle("on", i === pi)); lastPhase = pi; }
  const pct = (runT / runDur) * 100;
  $("timeline").querySelector(".fill").style.width = `${pct}%`; $("timeline").querySelector(".knob").style.left = `${pct}%`;
  $("explode").querySelector(".fill").style.width = `${e * 100}%`; $("explode").querySelector(".knob").style.left = `${e * 100}%`;
  $("apct").textContent = `${Math.round(e * 100)}% apart`;
  $("apart").textContent = e > 0.5 ? "Assemble" : "Take apart";
  $("clock").textContent = `${clock(runT)} / ${clock(runDur)}`;
  $("runtime").textContent = clock(clockT);

  // The mode word: the tour stop, the chosen part, taking apart, or the phase.
  const status = e > 0.98 ? "Apart" : e > 0.02 ? (going < 0 || apartTo === 0 ? "Reassembly" : "Taking apart") : playing ? "Running" : "Paused";
  $("status").textContent = status;
  pills.forEach((p, i) => { const det = e > 0.5; p.textContent = det ? "Detached" : sel?.sub === subsystems[i] ? "Isolated" : "Fitted"; p.classList.toggle("hot", det || sel?.sub === subsystems[i]); });
  const first = live[0], lineRun = first ? `${first.label} ${fmt(curveAt(first, runT))}${first.unit || ""} · ${Math.round(e * 100)}% apart` : `${Math.round(e * 100)}% apart`;
  let word, cap, say;
  if (stop) {
    const s = stop.k.s; word = s.title || (s.part && nameOf(findEntry(s.part) || { id: s.part })) || s.subsystem || cfg.title; cap = `Tour · ${pad(stop.i + 1)} / ${pad(tour.keys.length)}`; say = s.say || "";
  } else if (sel) {
    word = sel.entry ? nameOf(sel.entry) : sel.sub.name; cap = sel.entry ? "Part" : "Subsystem"; say = sel.entry ? sel.entry.about || "" : sel.sub.about || sel.sub.note || "";
  } else if (e > 0.02) { word = status; cap = "Mode"; say = cfg.apartText || `${parts.size} parts, each out along its own way. Pick a subsystem to see its parts.`; }
  else { word = ph.name; cap = cfg.phaseCap || "Phase"; say = ph.text || ""; }
  if ($("word").textContent !== word) $("word").textContent = word;
  $("modecap").textContent = cap; $("modeline").textContent = lineRun;
  if ($("say").textContent !== say || $("say2").dataset.w !== word) { $("say").textContent = say; $("say2").dataset.w = word; $("say2").innerHTML = `<b style="color:var(--accent);text-transform:uppercase;font-family:var(--mono);font-size:11px;letter-spacing:.08em">${word}</b> ${say}`; }

  for (const l of live) {
    const v = curveAt(l, runT);
    l.out.innerHTML = `${fmt(v)}<small>${l.unit || ""}</small>`;
    if (l.style === "bar") { const k = Math.round(((v - l.min) / (l.max - l.min || 1)) * 12); [...l.el.children].forEach((b, i) => (b.style.background = i < k ? "var(--accent)" : "rgba(22,24,27,.1)")); }
    else { const x = (runT / runDur) * 200; l.dot.setAttribute("cx", x); l.dot.setAttribute("cy", l.y(v)); l.ph.setAttribute("x1", x); l.ph.setAttribute("x2", x); }
  }
  if (!tour && autoFrame && !RECORD) {
    const v = azEl(), k = shot(boxAt(e), v.az + (playing && turntable ? dt * (cfg.turn ?? 5) : 0), v.el, ROOM), d = camera.position.distanceTo(controls.target), f = 1 - Math.exp(-dt * 3);
    place({ ...k, target: controls.target.clone().lerp(k.target, f), dist: lerp(d, k.dist, f), el: lerp(v.el, view0.el, f) });
  }
  if (!tour) controls.update();
  composer.render();
  layoutHud();
}

card();
measure();
place(shot(restBox, view0.az, view0.el, ROOM));
new ResizeObserver(() => { measure(); if (!tour) { const v = azEl(); place(shot(boxAt(e), v.az, v.el, ROOM)); } }).observe(stage);
let last = performance.now();
if (!RECORD) renderer.setAnimationLoop((now) => { update(Math.max(0, Math.min(0.05, (now - last) / 1000))); last = now; });
$("loading").style.opacity = 0;
setTimeout(() => $("loading").remove(), 600);
if (query.has("tour") && !RECORD) { startTour(); tour.t = Math.min(+query.get("tour") || 0, tour.total - 0.01); } // ?tour=12: the tour at 12 s
if (query.has("apart") && !RECORD) e = 1;

// For a video: record.mjs calls frame(t) for every frame and collects the sound events.
window.explainer = {
  ready: true, runSeconds: runDur, parts: parts.size,
  debug: () => ({ free, restBox, apartBox, cam: camera.position, live: live.map((l) => [l.joint, l.min, l.max]) }),
  tourSeconds: () => { if (!tour) startTour(); return tour.total; },
  frame(t) { if (!tour) startTour(); setPlaying(true); const dt = t - clockT; tour.t = t - dt; update(dt); },
  fired,
};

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
const pretty = (id) => id.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const fmt = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));

const cfg = (await getJSON("machine.json")) || {};
const kit = await getJSON("sound/sound.json");
const gltf = await new GLTFLoader().loadAsync(cfg.model || "model.glb");
if (query.has("embed")) document.body.classList.add("embed");
if (RECORD) document.body.classList.add("record");
if (cfg.accent) document.documentElement.style.setProperty("--accent", cfg.accent);
const ACCENT = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());

// ---------- scene ----------
const stage = $("stage");
// Phones and touch screens get the light tier: no AO, fewer samples, a smaller shadow map.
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
{ // a warm paper backdrop: lighter at the top, a touch darker toward the floor
  const c = Object.assign(document.createElement("canvas"), { width: 4, height: 512 }), g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#f7f4ef"); gr.addColorStop(0.55, "#f0ece5"); gr.addColorStop(1, "#e7e2d9");
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  scene.background = new THREE.CanvasTexture(c);
  scene.background.colorSpace = THREE.SRGBColorSpace;
}
{ // a bright studio for metal to catch: a big top soft box, two side strips, a low front strip
  const env = new THREE.Scene();
  env.background = new THREE.Color("#dcd9d4");
  const box = (w, h, pos, k, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.copy(pos); m.lookAt(0, 0, 0); env.add(m);
  };
  box(12, 12, new THREE.Vector3(0, 14, 2), 2.6);
  box(3, 14, new THREE.Vector3(-12, 4, 6), 3.2, 0xfff4e8);
  box(3, 14, new THREE.Vector3(12, 4, -4), 2.2, 0xeef3ff);
  box(18, 2, new THREE.Vector3(0, 2, 14), 1.5);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: "#cdc8c0", side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2; env.add(floor);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
  pm.dispose();
}
const camera = new THREE.PerspectiveCamera(cfg.fov ?? 30, 1, 0.001, 200);

const model = gltf.scene;
scene.add(model);
const root = model.children.length === 1 && !model.children[0].isMesh ? model.children[0] : model;
const parts = new Map(); // id -> { obj, mats, c0 }
for (const obj of root.children) {
  const mats = [];
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.material = o.material.clone();
    mats.push(o.material);
  });
  if (mats.length) parts.set(obj.name, { obj, mats });
}
model.updateMatrixWorld(true);
const restBox = new THREE.Box3().setFromObject(model);
const restCenter = restBox.getCenter(new THREE.Vector3());
const modelR = restBox.getBoundingSphere(new THREE.Sphere()).radius;
for (const p of parts.values()) {
  p.w0 = new THREE.Box3().setFromObject(p.obj).getCenter(new THREE.Vector3());
  p.c0 = p.obj.worldToLocal(p.w0.clone());
}

// The key light from high front left with a wide soft shadow, a sky fill; the floor only catches the shadow.
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.copy(restCenter).add(new THREE.Vector3(-1.2, 3.2, 1.6).normalize().multiplyScalar(modelR * 5));
key.target.position.copy(restCenter);
key.castShadow = true;
key.shadow.mapSize.set(TIER.shadow, TIER.shadow);
key.shadow.radius = 14;
key.shadow.blurSamples = 24;
key.shadow.bias = -0.0004;
key.shadow.normalBias = modelR * 0.01;
Object.assign(key.shadow.camera, { left: -modelR * 3, right: modelR * 3, top: modelR * 3, bottom: -modelR * 3, near: modelR * 0.5, far: modelR * 10 });
scene.add(key, key.target, new THREE.HemisphereLight(0xffffff, 0xd6d0c6, 0.7));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(modelR * 40, modelR * 40),
  new THREE.ShadowMaterial({ color: 0x5f5a52, opacity: 0.28, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = restBox.min.y - modelR * 0.002;
ground.receiveShadow = true;
scene.add(ground);

// Post: MSAA, ground-truth ambient occlusion (the floor and its ring left out of it), tone mapping last.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: TIER.samples }));
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 4, 4);
gtao.blendIntensity = 0.75;
gtao.updateGtaoMaterial({ radius: modelR * 0.25, distanceExponent: 1.4, thickness: modelR * 2, scale: 1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
gtao.enabled = TIER.ao;
const floorOnly = [ground];
class Toggle extends Pass { constructor(on) { super(); this.needsSwap = false; this.on = on; } render() { for (const o of floorOnly) o.visible = this.on; } }
composer.addPass(new Toggle(false));
composer.addPass(gtao);
composer.addPass(new Toggle(true));
composer.addPass(new OutputPass());

// ---------- motion: the run clip plays, the explode clip is scrubbed by the slider ----------
const mixer = new THREE.AnimationMixer(model);
const clipNamed = (n) => gltf.animations.find((c) => c.name === n);
const runClip = clipNamed(cfg.clips?.run ?? "run") || gltf.animations[0];
const expClip = clipNamed(cfg.clips?.explode ?? "explode") || gltf.animations.find((c) => c !== runClip);
const runA = runClip && mixer.clipAction(runClip).play();
const expA = expClip && mixer.clipAction(expClip).play();
const runDur = runClip?.duration || 1;
const events = runClip?.userData?.["engine-rig"]?.events || [];

let tApart = 0; // the explode clip's first moment fully apart
function pose(runT, e) {
  const w = expA ? Math.min(1, e / 0.05) : 0;
  if (runA) { runA.time = runT; runA.setEffectiveWeight(1 - w); }
  if (expA) { expA.time = e * tApart; expA.setEffectiveWeight(w); }
  mixer.update(0);
  if (!expA) for (const p of parts.values()) { // no explode clip: push parts out from the middle
    p.obj.position.copy(p.w0).sub(restCenter).multiplyScalar(e * 1.2);
  }
  model.updateMatrixWorld(true);
}
let apartBox = restBox;
const spread = () => { let s = 0; for (const p of parts.values()) s += p.obj.localToWorld(p.c0.clone()).distanceTo(restCenter); return s; };
if (expA) {
  const n = 120, samples = [];
  for (let i = 0; i <= n; i++) { tApart = 1; pose(0, (i / n) * expClip.duration); samples.push(spread()); }
  const max = Math.max(...samples);
  tApart = (samples.findIndex((s) => s >= max * 0.985) / n) * expClip.duration || expClip.duration;
}
pose(0, 1);
apartBox = new THREE.Box3().setFromObject(model).union(restBox);
pose(0, 0);
const boxAt = (e) => new THREE.Box3(restBox.min.clone().lerp(apartBox.min, e), restBox.max.clone().lerp(apartBox.max, e));

// A fine ring with degree ticks on the ground, like a turntable.
{
  const r = Math.hypot(restBox.max.x - restBox.min.x, restBox.max.z - restBox.min.z) * 0.55, pts = [];
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), t = i % 30 === 0 ? 0.06 : i % 5 === 0 ? 0.03 : 0;
    pts.push(c * r, 0, s * r, Math.cos(a + Math.PI / 180) * r, 0, Math.sin(a + Math.PI / 180) * r);
    if (t) pts.push(c * r, 0, s * r, c * r * (1 - t), 0, s * r * (1 - t));
  }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const ring = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x17181b, transparent: true, opacity: 0.14 }));
  ring.position.set(restCenter.x, ground.position.y + modelR * 0.001, restCenter.z);
  scene.add(ring);
  floorOnly.push(ring);
}

// Live numbers: a joint's value read from the parts themselves (slider in mm, hinge in degrees), sampled over one run.
const jointNode = (name) => [...parts.values()].find((p) => p.obj.userData.rig_joint?.name === name)?.obj;
const live = (cfg.live || []).map((l) => {
  const node = jointNode(l.joint);
  if (!node) return null;
  const j = node.userData.rig_joint, parent = root.getObjectByName(node.userData.rig_parent);
  return { ...l, node, parent, type: j.type, axis: new THREE.Vector3(...j.axis).normalize() };
}).filter(Boolean);
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
function readJoint(l) {
  _m.copy(l.parent ? l.parent.matrix : _m.identity()).invert().multiply(l.node.matrix).decompose(_p, _q, _s);
  if (l.type === "slider") return _p.dot(l.axis) * 1000;
  return (2 * Math.atan2(_q.x * l.axis.x + _q.y * l.axis.y + _q.z * l.axis.z, _q.w) * 180) / Math.PI;
}
const N = 240;
for (const l of live) {
  l.curve = [];
  let prev = null, wrap = 0;
  for (let i = 0; i <= N; i++) {
    pose((i / N) * runDur * 0.99999, 0);
    let v = readJoint(l);
    if (l.type !== "slider" && prev !== null) { if (v - prev > 180) wrap -= 360; if (v - prev < -180) wrap += 360; }
    prev = v;
    l.curve.push((v + wrap) * (l.scale ?? 1) + (l.offset ?? 0));
  }
  if (l.type !== "slider" && l.curve[0] !== 0) { const c0 = l.curve[0]; l.curve = l.curve.map((v) => v - c0); }
  l.min = Math.min(...l.curve); l.max = Math.max(...l.curve);
}
pose(0, 0);
const curveAt = (l, t) => { const x = (t / runDur) * N, i = Math.floor(x); return lerp(l.curve[i], l.curve[Math.min(N, i + 1)], x - i); };

// ---------- the page ----------
const info = new Map((cfg.parts || []).map((p) => [p.id, p]));
const listed = cfg.parts?.length ? cfg.parts.filter((p) => parts.has(p.id)).map((p) => p.id) : [...parts.keys()];
const nameOf = (id) => info.get(id)?.name || pretty(id);
document.title = cfg.title ? `${cfg.title}: how it works` : "How it works";
$("title").textContent = cfg.title || "How it works";
$("kicker").textContent = cfg.kicker || "";
$("intro").textContent = cfg.intro || "";
$("foot").textContent = cfg.footer ?? "Modelled, rigged and measured in Zolid · drag to turn · scroll to zoom";
$("count").textContent = `${parts.size} parts`;
const num = (n, cls = "") => `<div class="${cls}"><div class="k">${n.label}</div><div class="v">${n.value}<small>${n.unit || ""}</small></div></div>`;
$("facts").innerHTML = (cfg.facts || []).map((f) => num(f, "fact")).join("");
$("liverows").innerHTML = live.map((l, i) => `<div class="live-row"><div class="live-top"><span class="live-name">${l.label}</span><span class="live-val" id="lv${i}">0</span></div><svg class="spark" id="sp${i}" viewBox="0 0 200 34" preserveAspectRatio="none"></svg></div>`).join("");
live.forEach((l, i) => {
  const y = (v) => 30 - ((v - l.min) / (l.max - l.min || 1)) * 26;
  const pts = l.curve.map((v, k) => `${((k / N) * 200).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ticks = (cfg.phases || []).slice(1).map((ph) => `<line x1="${(ph.from / runDur) * 200}" x2="${(ph.from / runDur) * 200}" y1="0" y2="34" stroke="rgba(23,24,27,.12)" stroke-dasharray="2 2"/>`).join("");
  $(`sp${i}`).innerHTML = `${ticks}<polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="1.2" vector-effect="non-scaling-stroke"/><circle r="3" fill="var(--accent)"/>`;
  l.dot = $(`sp${i}`).querySelector("circle"); l.y = y; l.out = $(`lv${i}`);
});
if (!live.length && !(cfg.facts || []).length) $("live").classList.add("hidden");

const groups = [];
for (const id of listed) { const g = info.get(id)?.group || ""; if (!groups.includes(g)) groups.push(g); }
$("partlist").innerHTML = groups.map((g) => (g ? `<div class="group">${g}</div>` : "") + listed.filter((id) => (info.get(id)?.group || "") === g).map((id) => {
  const p = info.get(id) || {}, first = p.numbers?.[0];
  return `<div class="part" data-id="${id}"><div class="row"><span class="idx">${String(listed.indexOf(id) + 1).padStart(2, "0")}</span><span class="nm">${nameOf(id)}</span><span class="hint">${first ? first.value + " " + (first.unit || "") : ""}</span></div>
    <div class="more">${p.about ? `<p class="about">${p.about}</p>` : ""}<div class="nums">${(p.numbers || []).map(num).join("")}</div></div></div>`;
}).join("")).join("");

const phases = cfg.phases?.length ? cfg.phases : [{ name: runClip?.name || "Run", from: 0, to: runDur, text: "" }];
$("timeline").insertAdjacentHTML("afterbegin", phases.map((p) => `<div class="seg" style="flex:${p.to - p.from}">${p.name}</div>`).join(""));
const segs = [...document.querySelectorAll(".seg")];

// Labels with leader lines, following their parts.
const labelled = listed.filter((id) => info.get(id)?.label !== false);
const svg = document.querySelector("#labels svg");
const tags = new Map(labelled.map((id) => {
  const el = document.createElement("div");
  el.className = "tag";
  el.innerHTML = `<b>${String(listed.indexOf(id) + 1).padStart(2, "0")}</b>${nameOf(id)}`;
  el.onclick = () => select(selected === id ? null : id);
  $("labels").append(el);
  return [id, { el, line: svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")), dot: svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "circle")) }];
}));

// ---------- selection: the chosen part in full, the rest ghosted ----------
let selected = null, hovered = null;
function paint() {
  for (const [id, p] of parts) {
    const ghost = selected && id !== selected;
    const lit = id === selected || id === hovered;
    for (const m of p.mats) {
      if (m.transparent !== ghost) m.needsUpdate = true;
      m.transparent = ghost; m.opacity = ghost ? 0.22 : 1; m.depthWrite = !ghost;
      if (m.emissive) { m.emissive.copy(lit ? ACCENT : new THREE.Color(0)); m.emissiveIntensity = lit ? (id === selected ? 0.18 : 0.35) : 0; }
    }
    p.obj.traverse((o) => { if (o.isMesh) o.castShadow = !ghost; });
  }
  document.querySelectorAll(".part").forEach((el) => el.classList.toggle("on", el.dataset.id === selected));
  for (const [id, t] of tags) { t.el.classList.toggle("on", id === selected); t.el.classList.toggle("dim", !!selected && id !== selected); }
}
function select(id, fromTour) {
  selected = id;
  if (!fromTour) stopTour();
  paint();
  if (id && !fromTour) document.querySelector(`.part[data-id="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
document.querySelectorAll(".part").forEach((el) => {
  el.onclick = () => select(selected === el.dataset.id ? null : el.dataset.id);
  el.onmouseenter = () => { hovered = el.dataset.id; paint(); };
  el.onmouseleave = () => { hovered = null; paint(); };
});

// ---------- camera: the free area between the panels, a hero view, a tour ----------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = modelR * 0.4;
controls.maxDistance = modelR * 10;
let free = { l: 0, r: 1, t: 0, b: 1, W: 1, H: 1 };
function measure() {
  const W = stage.clientWidth, H = stage.clientHeight;
  renderer.setSize(W, H, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(W, H);
  let l = 0, r = W, t = 0, b = H;
  const box = (id) => { const st = getComputedStyle($(id)); return st.display !== "none" && st.position === "fixed" ? $(id).getBoundingClientRect() : null; };
  const lv = box("live"), pa = box("parts"), dk = box("dock"), hd = $("head").getBoundingClientRect();
  if (lv) l = lv.right + 12;
  if (pa) r = pa.left - 12;
  if (dk) b = dk.top - 8;
  t = Math.min(hd.bottom + 8, H * 0.3);
  free = { l, r, t, b, W, H };
  camera.aspect = W / H;
  camera.setViewOffset(W, H, -((l + r) / 2 - W / 2), -((t + b) / 2 - H / 2), W, H);
  camera.updateProjectionMatrix();
}
const view0 = { az: cfg.view?.[0] ?? 35, el: cfg.view?.[1] ?? 18 };
// The camera distance at which every corner of the box fits the free area, from that direction.
function shot(box, az, el, room) {
  const target = box.getCenter(new THREE.Vector3()), t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const tv = (t * (free.b - free.t)) / free.H, th = (t * camera.aspect * (free.r - free.l - (tags.size && free.W >= 760 ? 300 : 0))) / free.W; // room for the labels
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

// The tour: stops from machine.json, each a part (or the whole machine), a sentence and how far apart.
let tour = null; // { keys, total, t }
function startTour() {
  const stops = cfg.tour?.length ? cfg.tour : [{ say: cfg.intro }, ...listed.slice(0, 6).map((id) => ({ part: id, say: info.get(id)?.about }))];
  let az = view0.az, keys = [];
  for (const s of stops) {
    az = s.view?.[0] ?? az + (keys.length ? 28 : 0);
    const e = s.explode ?? 0;
    pose(runT, e);
    const box = s.part && parts.has(s.part) ? new THREE.Box3().setFromObject(parts.get(s.part).obj) : e > 0 ? new THREE.Box3().setFromObject(model) : restBox.clone();
    if (s.part) { const c = box.getCenter(new THREE.Vector3()); box.expandByScalar(Math.max(0, modelR * 0.6 - box.getBoundingSphere(new THREE.Sphere()).radius)); box.setFromCenterAndSize(c, box.getSize(new THREE.Vector3())); }
    keys.push({ ...shot(box, az, s.view?.[1] ?? (s.part ? 24 : view0.el), s.part ? 1.15 : 1.05), e, s, at: 0, len: s.seconds ?? 5 });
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
function stopTour() { if (!tour) return; tour = null; $("tour").classList.remove("on"); }
function tourAt(t) {
  const keys = tour.keys;
  let i = keys.findIndex((k) => t < k.at + k.len);
  if (i < 0) i = keys.length - 1;
  const k = keys[i], prev = i ? keys[i - 1] : tour.from, local = t - k.at, fly = Math.min(1.6, k.len * 0.4), f = ease(local / fly);
  const from = prev === tour.from ? prev.az : prev.az + 10; // each stop drifts 10 degrees round after its flight
  let daz = k.az - from; daz -= 360 * Math.round(daz / 360);
  const drift = (Math.max(0, local - fly) / Math.max(0.01, k.len - fly)) * 10;
  return {
    i, k,
    cam: { target: prev.target.clone().lerp(k.target, f), dist: Math.exp(lerp(Math.log(prev.dist), Math.log(k.dist), f)), az: from + daz * f + drift, el: lerp(prev.el, k.el, f) },
    e: lerp(prev.e, k.e, f),
  };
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
  src.buffer = audio.fx[name];
  src.connect(audio.gain);
  src.start();
}
if (!kit) $("sound").classList.add("hidden");
$("sound").onclick = async () => {
  soundOn = !soundOn;
  if (soundOn && !audio) audio = await loadSound();
  if (audio) { audio.gain.gain.value = soundOn ? 1 : 0; if (playing) audio.ctx.resume(); }
  $("sound").classList.toggle("on", soundOn);
  $("wave").setAttribute("opacity", soundOn ? 1 : 0.25);
};

// ---------- state, controls, the loop ----------
let playing = !RECORD, runT = 0, e = 0, apartTo = null, clockT = 0;
const fired = [];
const setPlaying = (p) => {
  playing = p;
  $("play").innerHTML = p ? `<svg viewBox="0 0 16 16"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg><span>Pause</span>` : `<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg><span>Play</span>`;
  if (audio) p ? audio.ctx.resume() : audio.ctx.suspend();
};
setPlaying(playing);
$("play").onclick = () => setPlaying(!playing);
$("apart").onclick = () => { stopTour(); apartTo = e < 0.5 ? 1 : 0; };
$("tour").onclick = () => { if (tour) { stopTour(); select(null); } else { startTour(); setPlaying(true); } };
const slider = $("explode");
slider.oninput = () => { stopTour(); apartTo = null; e = +slider.value; };
let autoFrame = true; // the camera frames the machine (assembled or apart) and turns slowly, until the user takes over
controls.addEventListener("start", () => { stopTour(); autoFrame = false; });
renderer.domElement.addEventListener("dblclick", () => { autoFrame = true; });
renderer.domElement.addEventListener("pointerdown", () => { apartTo = null; });
const scrub = (ev) => { const r = $("timeline").getBoundingClientRect(); runT = Math.min(0.999, Math.max(0, (ev.clientX - r.left) / r.width)) * runDur; };
$("timeline").onpointerdown = (ev) => { scrub(ev); $("timeline").onpointermove = (m) => m.buttons && scrub(m); };
addEventListener("keydown", (ev) => {
  if (ev.target.tagName === "INPUT") return;
  if (ev.code === "Space") { ev.preventDefault(); setPlaying(!playing); }
  if (ev.key === "a") $("apart").click();
  if (ev.key === "t") $("tour").click();
  if (ev.key === "Escape") { stopTour(); select(null); }
});

const _v = new THREE.Vector3();
function layoutLabels() {
  const { W, H } = free, narrow = W < 760, out = [];
  const bb = boxAt(e); let x0 = Infinity, x1 = -Infinity;
  for (let i = 0; i < 8; i++) { const q = _v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).project(camera); const x = (q.x * 0.5 + 0.5) * W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const cx = (x0 + x1) / 2;
  let shown = 0;
  for (const [id, t] of tags) {
    const visible = (narrow ? (selected ? id === selected : shown++ < 5) : true) && !(selected && id !== selected && narrow);
    const p = parts.get(id).obj.localToWorld(_v.copy(parts.get(id).c0)).project(camera);
    if (!visible || p.z > 1) { t.el.style.opacity = 0; t.line.setAttribute("d", ""); t.dot.setAttribute("r", 0); continue; }
    const sx = (p.x * 0.5 + 0.5) * W, sy = (-p.y * 0.5 + 0.5) * H;
    const left = sx < cx, gap = narrow ? 10 : 28;
    out.push({ t, sx, sy, left, x: narrow ? sx + (left ? -40 : 40) : left ? x0 - gap : x1 + gap, y: sy, w: t.el.offsetWidth, h: t.el.offsetHeight });
  }
  for (const side of [true, false]) { // labels on one side never overlap, and stay in the free area
    const col = out.filter((o) => o.left === side).sort((a, b) => a.y - b.y);
    let top = free.t;
    for (const o of col) { o.y = Math.max(o.y, top + o.h / 2); top = o.y + o.h / 2 + 4; }
    let bottom = free.b - 4;
    for (const o of col.reverse()) { o.y = Math.min(o.y, bottom - o.h / 2); bottom = o.y - o.h / 2 - 4; }
  }
  for (const o of out) {
    const elbowX = o.left ? Math.max(free.l + o.w + 18, o.x) : Math.min(free.r - o.w - 18, o.x);
    const lx = o.left ? elbowX - 14 - o.w : elbowX + 14;
    const y = o.y;
    o.t.el.style.transform = `translate(${lx}px, ${y - o.h / 2}px)`;
    o.t.el.style.opacity = "";
    o.t.line.setAttribute("d", `M${o.sx},${o.sy} L${elbowX},${y} L${o.left ? elbowX - 14 : elbowX + 14},${y}`);
    o.t.line.setAttribute("stroke", o.t.el.classList.contains("on") ? "var(--accent)" : "rgba(23,24,27,.45)");
    o.t.line.setAttribute("fill", "none");
    o.t.line.setAttribute("stroke-width", "1");
    o.t.line.style.opacity = o.t.el.classList.contains("dim") ? 0.25 : 1;
    o.t.dot.setAttribute("cx", o.sx); o.t.dot.setAttribute("cy", o.sy); o.t.dot.setAttribute("r", 2.6);
    o.t.dot.setAttribute("fill", o.t.el.classList.contains("dim") ? "rgba(23,24,27,.25)" : "var(--accent)");
  }
}

let lastPhase = -1, lastStop = -1;
function update(dt) {
  clockT += dt;
  const prevT = runT;
  if (playing) runT = (runT + dt) % runDur;
  if (apartTo !== null) { e += Math.sign(apartTo - e) * Math.min(Math.abs(apartTo - e), dt / 1.8); if (e === apartTo) apartTo = null; }
  let say = null;
  if (tour) {
    if (playing) tour.t += dt;
    if (tour.t >= tour.total && !RECORD) { stopTour(); select(null); }
    else {
      const s = tourAt(Math.min(tour.t, tour.total - 1e-3));
      place(s.cam); e = s.e;
      if (s.i !== lastStop) { lastStop = s.i; select(s.k.s.part || null, true); }
      say = s.k.s;
    }
  }
  pose(runT, e);
  if (e < 0.02 && playing) for (const ev of events) { const wrapped = runT < prevT; if ((prevT < ev.time && ev.time <= runT) || (wrapped && (ev.time > prevT || ev.time <= runT))) fire(ev.name); }

  slider.value = e; slider.style.setProperty("--p", `${e * 100}%`);
  const at = phases.findIndex((p) => runT >= p.from && runT < p.to), pi = at < 0 ? phases.length - 1 : at;
  if (pi !== lastPhase) { segs.forEach((s, i) => s.classList.toggle("on", i === pi)); lastPhase = pi; }
  $("head-mark").style.left = `calc(${(runT / runDur) * 100}% - 1px)`;
  const ph = phases[pi];
  if (say) { $("phase").textContent = say.part ? nameOf(say.part) : say.title || cfg.title || ""; $("text").textContent = say.say || ""; }
  else if (selected) { $("phase").textContent = nameOf(selected); $("text").textContent = info.get(selected)?.about || ""; }
  else if (e > 0.02) { $("phase").textContent = e > 0.98 ? "Apart" : "Taking apart"; $("text").textContent = cfg.apartText || `${parts.size} parts. Pick one in the list to see its numbers.`; }
  else { $("phase").textContent = ph.name; $("text").textContent = ph.text || ""; }
  for (const l of live) {
    const v = curveAt(l, runT);
    l.out.innerHTML = `${fmt(v)}<small>${l.unit || ""}</small>`;
    l.dot.setAttribute("cx", (runT / runDur) * 200); l.dot.setAttribute("cy", l.y(v));
  }
  if (!tour && autoFrame && !RECORD) {
    const v = azEl(), k = shot(boxAt(e), v.az + (playing ? dt * (cfg.turn ?? 4) : 0), v.el, 1.05), d = camera.position.distanceTo(controls.target), f = 1 - Math.exp(-dt * 3);
    place({ ...k, target: controls.target.clone().lerp(k.target, f), dist: lerp(d, k.dist, f), el: lerp(v.el, view0.el, f) });
  }
  if (!tour) controls.update();
  composer.render();
  layoutLabels();
}

measure();
place(shot(restBox, view0.az, view0.el, 1.05));
new ResizeObserver(() => { measure(); if (!tour) { const v = azEl(); place(shot(restBox, v.az, v.el, 1.05)); } }).observe(stage);
let last = performance.now();
if (!RECORD) renderer.setAnimationLoop((now) => { update(Math.max(0, Math.min(0.05, (now - last) / 1000))); last = now; });
$("loading").style.opacity = 0;
setTimeout(() => $("loading").remove(), 600);
if (query.has("tour") && !RECORD) startTour();

// For a video: record.mjs calls frame(t) for every frame and collects the sound events.
window.explainer = {
  ready: true, runSeconds: runDur, debug: () => ({ free, restBox, cam: camera.position, tgt: controls.target, live: live.map((l) => [l.joint, l.min, l.max, l.curve.slice(0, 3)]) }),
  tourSeconds: () => { if (!tour) startTour(); return tour.total; },
  frame(t) { if (!tour) startTour(); setPlaying(true); const dt = t - clockT; tour.t = t - dt; update(dt); },
  fired,
};

---
name: take-apart
description: Explain how a machine or mechanism works (an engine, a drone, a gearbox, a clock escapement, a derailleur, a pump, a lock) by building it in Zolid as real named parts that run and come apart, then making a three.js explainer page from it with instrument panels, labels, live numbers, subsystems, an explode, a camera tour and sound. Use when someone asks how a machine works, wants to take one apart, or asks for an exploded view, a cutaway, a 3D explainer or an embeddable 3D diagram of a mechanism.
---

# Explain a machine by taking it apart

Zolid makes the content: the machine as real named parts, rigged to run and to come apart, its sound, and its real numbers. You then build the page with three.js from the template next to this file: the machine in the middle, instrument panels round it, the parts flying apart on a button. Every number on it comes from Zolid, never from memory.

The bar is a product film of a machine coming apart, not a diagram: a dense, believable machine of many finished parts, and an explode that fills the frame with them. Read `help`, `help {topic:"modeling"}` and `help {topic:"rig"}` once each, and `help {topic:"sound"}` if it has a rhythm.

## 1. Model it (Zolid)

- **Start from a real one.** Pick one real kind (an air-cooled OHV single, a 5-inch racing quad) and write its parts list first, as a service manual's exploded parts diagram has it: every part, how many, its material and its real size (bore, stroke, teeth, arm length, motor stator 2306, prop 5 inch). Build against that list and those sizes; a machine invented from a sentence comes out generic. Title it generically, never with a brand or product name, and name the project on the first call: `build {project:"Single-cylinder OHV engine", code}`.
- **Dense and finished: 50 to 120 parts.** One named part per real part, sub-parts included: a piston, its pin, two clips and three rings; a motor's bell, magnets ring, stator, shaft, bearing and four screws. Every fastener is its own part (`use("std")`: `screw`, `nut`, `washer`, `bearing`), with the hole it sits in cut (`clearance_hole`), so it comes out clean and flies on its own in the explode. A `def` per repeated part keeps it short (`def arm_screw(x, y) = screw(3, 8) | move(x, y, 4)`, then `arm_screw_1 = arm_screw(...)`). Helpers and cutters start with `_`.
- **No plain blocks.** Every part gets the features that make it read as made: fillets and chamfers, bores and counterbores, ribs, fins, bosses, ring grooves, knurls, wire, text on a label. A box with one hole reads as a toy. Look close (`look {focus:["<part>"]}`) at the biggest parts and add what a real one has.
- **Show the inside.** Cut a quarter out of the casing (`cut(box(...))`) so the working parts show in place, or keep the casing whole and list it under `xray` on the page.
- **Materials from the library, one bold accent.** Search them (`help {query:"carbon fibre"}`) and give every part its real one: `"aluminium"`, `"steel"`, `"brass"`, `"copper"`, `"carbon-fibre"`, a rubber, an ABS. A library name keeps its density, so `look {part}` weighs it right; recolour with `mat("aluminium", color=(...))` where the palette needs it. Palette: warm whites and light greys for casings and covers, graphite and black for structure and rubber, bare metal for shafts and fasteners, and one accent (orange-red by default) used boldly on every part that does the work, about a fifth to a quarter of what you see: on an engine the piston, rod, crank and cam gears, rockers and valve springs; on a drone the motor bells and the props.
- **Real proportions.** Measure what you built against your list (`look {part}`, `clearance(a, b)`), and look at it from the front and the side next to how the real one stands.
- Meshing gears: `gear_pair(z1, z2, m=, h=, at=)` places both at the centre distance, turned to mesh. Moving parts keep 0.3 mm apart. Real fits get `intended("overlap")`.

## 2. Rig it (Zolid)

In a `# --- rig` build: joints with real ranges, `gear_couple(..., ratio=)`, `cam_couple("lift", master=, slave=)` for a valve on its cam, `loop_connect` for linkages, `sway("<first bone>")` for a hanging chain or cable. Two clips, each ending in `lint(swept_collision=true)`:

- `run`: exactly one cycle of the input (two crank turns for a 4-stroke), looping; a machine with no cycle gets one loop through its modes (a drone: hover, climb, pitch forward, yaw, each its own motor speeds; end the loop at the speeds it starts with, or the loop-seam warning is real: the motors jump speed where it wraps). A vehicle moves as a whole too: make a display stand the root and hang the body from it on a slider and a hinge or two, so it climbs and tilts as its motors change. Motion that follows from the input goes in as `keys=` from a comprehension (`keys=[(i * 0.1, <formula>) for i in range(41)]`) or a coupling. Add `event("fire", at=)` where it makes a sound and `joint_values(at=[...])` at the moments you will explain.
- `explode`: `explode(factor=2.5, stagger=0.6)` in a looping clip: assembled at 0 s, fully apart in the middle, back at the end. Each part leaves along a way clear of the others, in an order that frees it (fasteners first, covers before what they cover), one after another, spread wide round the machine. `order=[...]` tells the story (the cover, then its screws, then the head). A drone or any radial machine takes `way="radial"` (`explode(factor=2.5, stagger=0.6, way="radial")`): its motors and props spread round the frame instead of rising in a column. Attach a part's leads, plugs and pads to it (`attach=`) or order them with it: never order a part ahead of what holds it. Any stagger is safe: moves that overlap in time are timed so their parts never meet. Never cut geometry to clear an explode clip. Wide is right: the page frames the core of the spread, fans the parts out from the middle as they leave, and lets the farthest run under its panels.
- Send the whole rig in one build: `pack_clips([run, explode])`, then 0 colliding intervals on both. A rig of 100 parts with both clips and the full collision check builds again and again, at the clips' usual frame rate. Each collision comes with a ready `Fix:` line: keep the joint short of the value it gives (its keys or range, with `history {action:"edit", tag:"rig", code}`), or put its `cut(box(...))` line in the model step; in the explode clip it names the part to take off first (earlier in `order=[...]`) or with the other (`attach=`); apply it as given, rebuild, repeat. Fix geometry, never hide a collision.

## 3. Sound, if it has a rhythm (Zolid)

A `# --- sound` stage with a quiet bed and effects named like the rig's events (`export const effects = { fire: ... }`), then `look {view:"sound"}` and fix what it measures.

## 4. Collect the numbers and export (Zolid)

- `look` (the four views) and `look {t, clip:"explode"}` fully apart: dense, parts where they belong, the cutaway showing the inside. Count the parts in the build result: under 50 is too few.
- `look {part:"<name>"}` for each part you name: its size, bores, walls and mass. Ratios, speeds and angles from the rig result and `joint_values`.
- `export {format:"glb-anim"}`: `exports/<name>-motion.glb` (named parts, joints, both clips, events). `export {format:"wav"}`: `exports/sound/`. Check each with `look {file:"exports/<name>"}`.

## 5. The explainer page (three.js, the default)

Copy this skill's `template/` folder (index.html, explainer.js, record.mjs; if it isn't next to this file, download the three from `https://zolid.dev/.well-known/agent-skills/take-apart/template/`) to a new folder in the user's working directory, then add `model.glb` (the glb-anim export), `sound/` (the whole `exports/sound/` folder; leave out for a silent machine) and `machine.json`, every number from step 4 (strings, as shown):

```json
{
  "title": "Single-cylinder OHV engine", "code": "SC-163", "accent": "#ee5a24",
  "kicker": "4-stroke single · air-cooled · 163 cc", "subtitle": "Overhead valves / cutaway / slowed 120×",
  "intro": "Two sentences: what it is and how it works.",
  "stats": [{ "label": "Bore × stroke", "value": "68 × 45", "unit": "mm" }, { "label": "Speed", "value": "3600", "unit": "rpm" }],
  "facts": [{ "label": "Bore", "value": "68", "unit": "mm" }],
  "live": [{ "label": "Crank angle", "joint": "j_crank", "unit": "°" }, { "label": "Piston", "joint": "j_piston", "unit": "mm" },
           { "label": "Motor 1", "joint": "j_prop_1", "unit": "rpm", "rate": true, "scale": 0.1667, "style": "bar" }],
  "phases": [{ "name": "Intake", "from": 0, "to": 1, "text": "One sentence with a number." }],
  "subsystems": [{ "name": "Valve train", "note": "6 mm lift · 2:1 cam", "about": "One sentence.", "parts": ["camshaft", "lifter_*", "pushrod_*", "rocker_*", "valve_*"], "label": "rocker_in" }],
  "parts": [{ "id": "piston", "name": "Piston", "about": "One sentence.", "numbers": [{ "label": "Diameter", "value": "67.9", "unit": "mm" }, { "label": "Mass", "value": "212", "unit": "g" }] },
            { "id": "head_bolt_*", "name": "Head bolts", "about": "...", "numbers": [] }],
  "xray": ["crankcase", "rocker_cover"],
  "tour": [{ "title": "The whole engine", "say": "...", "seconds": 5 }, { "subsystem": "Valve train", "say": "...", "seconds": 6 },
           { "part": "piston", "say": "...", "seconds": 5, "xray": true }, { "title": "Apart", "say": "...", "explode": 1, "seconds": 7 }]
}
```

- `subsystems`: 4 to 7 groups, each labelled on the machine at its `label` part (a leader line and its `note`); clicking one isolates it and lists its parts. A name ending in `*` matches every part starting with it (`"lifter_*"`), so a family of fasteners is one row.
- `parts`: what the parts list and the part card show, in the order you explain them. `live`: a joint read from the moving parts (sliders in mm, hinges in degrees unwrapped over the cycle; `"rate": true` gives its speed per second, so `"scale": 0.1667` turns °/s into rpm, times your slow-down) drawn over one run, or as a bar meter with `"style": "bar"`. `phases`: seconds of the `run` clip. `xray`: the casings the X-ray toggle turns to glass with their edges drawn. `tour` stops: the whole machine, a `subsystem` or a `part`, how far apart (0 to 1), `xray`, seconds and an optional `"view": [azimuth, elevation]`. `live` also takes `"min"`/`"max"` (a shared scale for several meters) and `"note"`. Optional: `"clips": {"run", "explode"}` if named otherwise, `"view"`, `"exposure"`, `"room"` (framing, default 0.88), `"radial"` (how far parts fan out from the middle on top of the explode clip, default 0.8, 0 for none), `"footer"`, `"cycle"` (the log's title).

The page gives: the top bar (badge, title, stats, runtime, status), one instrument panel per live number, the specification, the subsystems with their status (fitted, isolated, detached), display toggles (labels, X-ray, turntable, tour, sound), the part card, the big mode word (the phase, Taking apart, Apart, Reassembly, the tour stop), the cycle log with phase ticks, and the explode track. Keys: space, A, T, X, L, Esc.

Serve and check it before you say it works (a browser won't load the GLB from file://): `python3 -m http.server 8123 --directory <folder>` in the background, then `npx -y playwright@1 screenshot --viewport-size=1440,900 --wait-for-timeout=5000 "http://localhost:8123/" wide.png`, `.../?apart` for it fully apart, again at `390,844`, and `.../?tour=12` for the tour at 12 s (`npx -y playwright@1 install chromium` once). You can't watch it, so read every picture against this list, fix, and look again until a pass finds nothing:

- Realism: it reads as the real machine at a glance: dense, finished parts, real proportions, real materials. Apart, the frame is full of parts with fasteners among them, not a few blocks.
- The mechanism: parts that should touch touch, nothing passes through anything, the live numbers match the pose.
- Composition: the machine fills about two thirds of the space between the panels, one focal point per frame, labels beside their parts and never over another part.
- Type: nothing clipped; the mode word and the key number read at phone width.
- Colour: the accent bold on the working subsystem; near-white parts don't vanish on the pale ground (give them a warmer grey).
- Timing: each tour stop holds 1 s for a short phrase plus 0.25 s a word beyond three.

## 6. Other outputs, only when asked

- **Embed**: host the folder anywhere static and give `<iframe src="https://<host>/<folder>/?embed" style="width:100%;aspect-ratio:16/9;border:0" allow="autoplay" loading="lazy"></iframe>` (`?embed` keeps the model, the mode word and the log; `?tour` starts the tour).
- **Video of the page**: `node record.mjs --size 1920x1080 --fps 30` in the folder (needs `npm i -D playwright` and ffmpeg) films the tour frame by frame with the music and effects, as `explainer.mp4`; `--seconds` to change the length. Look at frames from it before you hand it over.
- **Video from Zolid**: `export {format:"mp4", clip:"explode", camera:"orbit", scene:{backdrop:"#f3efe8"}}` draws the clip in real time (seconds; `scene:{sky:"golden_hour"}` under a physical sky, `motionBlur:0.5` for fast parts). Path-traced (`render:"good"`) only when the user asks for photoreal, and say first that it takes minutes per second of video.

## 7. Reply

How it works in plain words, a short paragraph per phase, with the numbers. Then the page's path and how to open it (the serve command and URL), the Watch live link for the Zolid project, and what you simplified (parts left out, sizes rounded, motion keyed rather than simulated). The page folder is the deliverable. Sharing the Zolid project needs a free account: only when zolid-mcp is signed in, ask before `projects {action:"public"}` and then give its `projects {action:"share"}` link; signed out, make no share link.

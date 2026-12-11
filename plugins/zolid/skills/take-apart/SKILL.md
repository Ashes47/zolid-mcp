---
name: take-apart
description: Explain how a machine or mechanism works (an engine, a gearbox, a clock escapement, a derailleur, a pump, a lock) by building it in Zolid as real named parts that run and come apart, then making a three.js explainer page from it with labels, live numbers, an explode slider, a camera tour and sound. Use when someone asks how a machine works, wants to take one apart, or asks for an exploded view, a cutaway, a 3D explainer or an embeddable 3D diagram of a mechanism.
---

# Explain a machine by taking it apart

Zolid makes the content: the machine as real named parts, rigged to run and to come apart, its sound, and its real numbers. You then build what the user asked for with three.js, by default a standalone explainer page from the template next to this file. Every number on it comes from Zolid, never from memory.

Read `help` once, then `help {topic:"rig"}`, and `help {topic:"sound"}` if it has a rhythm.

## 1. Model it (Zolid)

- Pick one real kind of the machine (an overhead-valve single, a deadbeat escapement) with typical real numbers: bore, stroke, teeth, lengths. Title it generically, never with a brand or product name ("Single-cylinder OHV engine"), and name the project on the first call: `build {project:"Single-cylinder OHV engine", code}` (exports are named after it).
- `units("mm")`, real sizes, one named part per real part (`piston`, `conrod`, `intake_valve`), 12 to 30 of them; helpers and cutters start with `_`. Detail where the eye goes: fillets, fins, bolts (`use("std")`), bearings, ring grooves. Plain blocks read as a toy.
- Cut a quarter out of the casing (`cut(box(...))`) so the working parts show in place.
- Palette: warm light neutrals for casings, graphite for structure, `"steel"`/`"brass"` for shafts and gears, and one accent only on the parts that do the work. Give every part its real library material, recoloured where the palette needs it (`mat("aluminium", color=(0.91, 0.33, 0.11))` for an accent piston): a library name keeps its density, so `look {part}` weighs it right.
- Meshing gears: `gear_pair(z1, z2, m=, h=, at=)` places both at the centre distance, turned to mesh (two plain `gear()` copies can land tooth on tooth). Moving parts keep 0.2 mm apart. Read every Problems line: real fits get `intended("overlap")`, fix the rest.

## 2. Rig it (Zolid)

In a `# --- rig` build: joints with real ranges, `gear_couple(..., ratio=)`, `loop_connect` for linkages, and two clips, each ending in `lint(swept_collision=true)`:

- `run`: exactly one cycle of the input (two crank turns for a 4-stroke), looping. Motion that follows from the input (a piston from the crank) goes in as `keys=`; a valve follows its cam with `cam_couple("lift", master=, slave=)`. Rig code has Pipe's expressions and reads the model's values (read-only), so write the keys as a comprehension: `keys=[(i * 0.1, <formula>) for i in range(41)]`. Add `event("fire", at=)` where it makes a sound and `joint_values(at=[...])` at the moments you will explain.
- `explode`: assembled at 0 s, fully apart in the middle, back together at the end. `explode(factor=1.8, stagger=0.6)` in a looping clip does this as by hand: each part along a way clear of the others, in an order that frees it (a plug before its head), back in assembly order. Keep each part out about its own size (a part flung far shrinks everything else on the page); key slider joints (parented as assembled, outside-in) only for a path it doesn't take.
- `pack_clips([run, explode])`, then 0 colliding intervals on both clips. Fix geometry, never hide a collision.

## 3. Sound, if it has a rhythm (Zolid)

A `# --- sound` stage with a quiet bed and effects named like the rig's events (`export const effects = { fire: ... }`), then `look {view:"sound"}` and fix what it measures.

## 4. Collect the numbers and export (Zolid)

- `look` (the four views) and `look {t, clip:"explode"}` fully apart: parts where they belong, the cutaway showing the inside.
- `look {part:"<name>"}` for each part you name: its size, bores, walls and mass (`Mass: 212 g (aluminium, 2.7 g/cm³), solid.`; a part of a material of your own weighs as PLA, and says so). Ratios and angles from the rig result and `joint_values`.
- `export {format:"glb-anim"}`: `exports/<name>-motion.glb`, the named parts, joints and both clips with their events (no colliders, no LODs). `export {format:"wav"}`: `exports/sound/` (music.wav, effects/<name>.wav, sound.json).

## 5. The explainer page (three.js, the default)

Copy this skill's `template/` folder (index.html, explainer.js, record.mjs; if it isn't next to this file, download the three from `https://zolid.dev/.well-known/agent-skills/take-apart/template/`) to a new folder in the user's working directory, then add:

- `model.glb`: the glb-anim export. `sound/`: the whole `exports/sound/` folder (leave out for a silent machine).
- `machine.json`, every number from step 4 (strings, as you want them shown):

```json
{
  "title": "Single-cylinder OHV engine", "kicker": "4-stroke · 163 cc", "accent": "#e8541c",
  "intro": "Two sentences: what it is and how it works.",
  "facts": [{ "label": "Bore", "value": "68", "unit": "mm" }],
  "live": [{ "label": "Crank angle", "joint": "j_crank", "unit": "°" }, { "label": "Piston", "joint": "j_piston", "unit": "mm" }],
  "phases": [{ "name": "Intake", "from": 0, "to": 1, "text": "One sentence with a number." }],
  "parts": [{ "id": "piston", "name": "Piston", "group": "Moving", "about": "One sentence.",
              "numbers": [{ "label": "Diameter", "value": "67.9", "unit": "mm" }, { "label": "Mass", "value": "212", "unit": "g" }] }],
  "tour": [{ "title": "The whole engine", "say": "...", "seconds": 5 }, { "part": "piston", "say": "...", "seconds": 5 },
           { "title": "Apart", "say": "...", "explode": 1, "seconds": 6 }]
}
```

`parts` ids are the Zolid part names, in the order you explain them (`"label": false` keeps a part out of the leader-line labels, `group` heads the list); `live` reads a joint from the moving parts (sliders in mm, hinges in degrees, unwrapped over the cycle) and draws it over one run; `phases` are seconds of the `run` clip; `tour` stops are a part or the whole machine, how far apart (0 to 1), seconds and an optional `"view": [azimuth, elevation]`. Optional: `"clips": {"run", "explode"}` if named otherwise, `"view"`, `"exposure"`, `"footer"`.

The page gives: the machine running on a warm studio ground, labels on leader lines that follow the parts, live numbers with their curves, the parts list (click to highlight, the rest ghosted), the explode slider and Take apart, the phase timeline, the Tour, play/pause, and sound on the rig's events. Keys: space, A, T, Esc.

Serve and check it before you say it works (a browser won't load the GLB from file://): `python3 -m http.server 8123 --directory <folder>` in the background, then `npx -y playwright@1 screenshot --viewport-size=1440,900 --wait-for-timeout=5000 http://localhost:8123/ wide.png`, again at `390,844`, and `http://localhost:8123/?tour` with longer waits for frames of the tour (`npx -y playwright@1 install chromium` once). You can't watch it, so read every picture against this list, fix, and look again until a pass finds nothing:

- The mechanism: parts that should touch touch, nothing passes through anything, the live numbers match the pose.
- Composition: the machine fills about two thirds of the space between the panels, one focal point per frame, labels on their parts and never over the part they name.
- Type: nothing clipped; the phase name and the key number read at phone width.
- Colour: one accent, on the part doing the work; near-white parts don't vanish on the pale ground (give them a warmer grey).
- Timing: each tour stop holds 1 s for a short phrase plus 0.25 s a word beyond three.

## 6. Other outputs, only when asked

- **Embed**: host the folder anywhere static and give `<iframe src="https://<host>/<folder>/?embed" style="width:100%;aspect-ratio:16/9;border:0" allow="autoplay" loading="lazy"></iframe>` (`?embed` keeps the model, the timeline and the slider; `?tour` starts the tour).
- **Video**: `node record.mjs --size 1920x1080 --fps 30` in the folder (needs `npm i -D playwright` and ffmpeg) films the tour frame by frame in real time rendering with the music and effects, as `explainer.mp4`; `--seconds` to change the length. Look at frames from it before you hand it over. Path-traced Zolid video (`export {format:"mp4", clip, render:"good"}`) only when the user asks for photoreal, and say first that it takes minutes per second of video.

## 7. Reply

How it works in plain words, a short paragraph per phase, with the numbers. Then the page's path and how to open it (the serve command and URL), the Watch live link for the Zolid project, and what you simplified (parts left out, sizes rounded, motion keyed rather than simulated). The page folder is the deliverable. Sharing the Zolid project needs a free account: only when zolid-mcp is signed in, ask before `projects {action:"public"}` and then give its `projects {action:"share"}` link; signed out, make no share link.

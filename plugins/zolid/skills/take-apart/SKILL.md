---
name: take-apart
description: Explain how a machine or mechanism works (an engine, a gearbox, a clock escapement, a derailleur, a pump, a lock) by building it in Zolid as real named parts that move and come apart, with a captioned story of its real numbers and a share link. Use when someone asks how a machine works, wants to take one apart, or asks for an exploded view, a cutaway or a 3D explainer of a mechanism.
---

# Explain a machine by taking it apart

What the user gets: the machine running and coming apart live in their browser (the Watch live link, the studio's Motion view, a share link with Play), its parts on sliders they can drag apart themselves, a story that walks through it part by part with real numbers, and a plain explanation in your reply. Every number comes from Zolid, not from memory: sizes from the build summary and `look {part}`, ratios and angles from the rig. Clip videos only when the user asks for one (step 8).

Read `help` once, then `help {topic:"rig"}`; `help {topic:"story"}` and `help {topic:"sound"}` when you get there.

## 1. Pick a real one and plan

- One real, specific version of the machine (a Honda CG125 engine, a Shimano rear derailleur, a Graham deadbeat escapement) and its published numbers: bore and stroke, teeth, link lengths, ranges. Name it in the reply and the story's title. A machine made up from a sentence comes out vague.
- 6 to 15 parts named for what they are (`piston`, `conrod`, `intake_valve`), and the **one input** that drives the rest (crank angle, cable pull, pendulum swing).
- The first call names the project: `build {project:"Honda CG125 engine", code}` (exports are named after it; a later rename keeps the old file names).

## 2. Model it to look good

- `units("mm")`, real sizes, one part per real part; helpers and cutters start with `_`.
- **Show the inside.** Cut a quarter out of the casing (`cut(box(...))`), so the working parts are seen in place, in every still and in the browser.
- **A palette, not a rainbow.** Light neutrals for the casing (`mat("casing", color=(0.93, 0.92, 0.89), roughness=0.6)`), dark graphite for structure (`color=(0.12, 0.12, 0.13), roughness=0.5`), real metal for shafts and gears (`"steel"`, `"brass"`, keep big metal faces at roughness 0.35 or more), and **one accent colour** (`color=(0.95, 0.33, 0.1)`) only on the parts that do the work (the piston and valves, the escape wheel). A part's colour should say what it is, never be picked at random.
- **Detail where the eye goes.** Round the edges people see (`fillet`, `bevel`), give shafts their bearings and the casing its bolts (`use("std")`), fins, ribs and bosses where the real one has them: plain blocks read as a toy.
- Gears that mesh: centres `m*(z1+z2)/2` apart and one gear turned half a tooth (`rot(0, 0, 180/z)`), or their teeth land on each other. Moving parts keep 0.2 mm or more apart.
- Read every `Problems` line: real fits (a pin in its bore) get `intended("overlap")`; fix the rest before the rig.

## 3. Rig it (`# --- rig`)

- Joints with the real ranges, `gear_couple(..., ratio=)` signed for the turning direction, `loop_connect` to close a linkage. Motion that is a known function of the input (a piston from the crank angle, a valve from its cam) goes in as `keys=` on the input's key times. Rig code takes literal numbers only (no variables, `def`, comprehensions or model names): compute the list in a model step (`_k = [(i * 0.1, <formula>) for i in range(41)]`, `echo(_k)`) and paste it, each `[t, v]` written `(t, v)`.
- **Make it come apart.** Give each part that comes off a slider joint along the way it comes off (`type="slider"`, `range=(0, how far)`), parented the way it is assembled (plug on head, head on block). At 0 the machine is assembled, and the user can drag every part off in the studio or on the share page.
- Clips, each ending in `lint(swept_collision=true)`:
  - `run`: one full cycle of the input (two crank turns for a 4-stroke), continuous, `event("fire", at=)` where it makes a sound, `joint_values(at=[...])` at the moments the story talks about.
  - `explode`: a looping clip that takes it apart outside-in and puts it back. Keep it compact (each part out by about its own size): a part flung far shrinks the rest in every frame and on the share page. Try `explode(factor=1.4, stagger=0.65, order=[outermost first])` (`axis="z"` for a stack such as head on cylinder on crankcase); in a dense machine where parts sit inside each other it drags them through each other, so key the take-apart sliders instead: each part out over about 0.7 s, the next starting 0.4 s later, a held pause fully apart, then back in reverse order.
- `pack_clips([run, explode])`. Read the rig lines: 0 colliding intervals on every clip. Fix geometry, never hide a collision with the camera.

## 4. Check it and collect the numbers

- `look` (four views), `look {part:"<name>"}` for each part the story names, `look {t, clip:"run"}` at the moments that matter (top and bottom of the stroke, a valve fully open) and `look {t, clip:"explode"}` fully apart. Look at every picture: parts where they belong, nothing floating, the cutaway showing the inside, the accent only on the working parts.
- `look {render:"good", scene:{env:"studio_soft"}}` of the whole machine: fix what it shows now, before the share link (step 6).
- Write the story's numbers down from these results: sizes, teeth and ratio, joint ranges, angles from `joint_values`, seconds per cycle.

## 5. Sound, when it helps

A machine with a rhythm (firing, ticking, clicking) reads better with sound: a `# --- sound` stage whose effects are named like the rig's events (`export const effects = { fire: ..., tick: ... }`) under a quiet bed. `look {view:"sound"}` and fix what it measures. The share page and the studio play it with the clips.

## 6. The share link, before any picture is imported

Signed out, `projects {action:"share"}` gives a /v link carrying the model, rig and sound, but it refuses a project with imported files, and the story's stills are imports: get the link now. Signed in, ask the user before `projects {action:"public"}`; a public project's share page also gives an embed snippet for any web page.

## 7. The story (`# --- story`)

A story is a shot list: each shot a picture or a colour, a caption, a camera move. It lives in the project (the studio's Story tab), and its film is drawn in seconds.

1. Stills, all with the same look so the story holds together: `export {format:"png", render:"good", aspect:"16:9", size:1080, focus:["piston"], scene:{env:"studio_soft", transparent:true}}` (15 to 30 s each; 4 to 8 of them), then lay each on one warm light ground: `ffmpeg -f lavfi -i color=c=0xF3EFE8:s=1920x1080 -i <export>.png -filter_complex overlay -frames:v 1 piston.png` (this also gives each still its own name: every PNG export writes the same file). Then `import {file:"piston.png", as:"background"}`.
   PNG exports show the model at rest. For a pose (each stroke, fully apart), export the clip, which takes seconds (`export {format:"mp4", clip:"run", aspect:"16:9", size:1080}`), and take its frames: `ffmpeg -ss <t> -i <clip>.mp4 -frames:v 1 intake.png`.
2. Every still fills the 16:9 frame (no square picture on the ground), and a close-up keeps its neighbours in view (about a third of the machine), so the viewer knows where they are.
3. Shots: the title (the real machine's name on the accent colour, `background="#f05519"`), the whole machine, one shot per working part (its name and two or three real numbers, at most two lines of about 50 characters: `Piston · 56.5 mm bore · 49.5 mm stroke`), one per phase of the cycle, an end shot. 3 to 4 s each; `push-in` only on a still with room around the part, `still` on title and numbers.
4. `export {format:"mp4"}` films the story (with the song). Check it as the check-work skill says (a contact sheet, first and last frames) and read every caption: no number that disagrees with Zolid's.

## 8. Clip videos, only when asked

When the user asks for a video of the machine running or coming apart: `export {format:"mp4", clip:"explode", aspect:"16:9", camera:[{t:0, view:"hero", zoom:1}, {t:<end>, view:"iso", zoom:1.6}]}`. Clips and camera paths export in real time by default (seconds), the camera easing through each key (zoom 1 frames the whole sweep, so zoom in once the parts are out; `camera:"orbit"` circles it). Watch it as the check-work skill says. `render:"good"` path-traces every frame for a photoreal video: only when the user asks for that, and tell them first that it takes minutes per second of video.

## 9. Reply

How it works in plain words, a short paragraph per phase, with the numbers. Then: the Watch live link (Motion view: play `run` and `explode`, drag the parts off on their sliders), the share link, the story film's path, and what you simplified (parts left out, sizes rounded, motion keyed rather than solved).

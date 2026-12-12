# Skill validation log

Newest first. Each entry says which skill files were checked (SHA-256 of each SKILL.md), what ran, and what did not.

How to check: `node scripts/validate-skills.mjs` (no dependencies). It checks each skill's front matter (name = folder, a description of at most 1024 characters), that every tool, help topic, export format, export preset and world action a skill or eval names exists in zolid-mcp, no em dashes, `evals/evals.json` (behaviour: prompt, expected output, expectations) for every skill, and `evals/trigger-evals.json` (at least 3 queries that should and 3 that should not load the skill) for every skill the model picks itself. Behaviour evals are run by hand in a fresh agent session with zolid-mcp connected: give the prompt, then grade each expectation as met or not, and add an entry here.

## 2026-12-12: plugin 0.12.0 for zolid-mcp 0.21.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `6125c47688adf3eee6a025838244e0d93b85e0719c9355e78f7dd9a2edb5624a` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| take-apart | `a5ee4525216512eff7b8407d84477a592d42723dd1a816bdc95bf0420005e812` | 6 | 7 / 6 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `e55042b23dcaf1730f58dd524df97613d94893a3a110e567a4099a436b5ede74` | 15 | 10 / 5 |

- Changed: zolid-modeling: water that moves (`mat("sea", waves=, wave_length=, direction=, speed=, ripples=)`, `faces="mat:water"` for a terrain's lake, `water_loop` for plain GLB); splashes, sparks and parts appearing or vanishing with rig `scale(part, keys=)` and `visible(part, keys=)`, never sliding a part out of sight.
- Passed: `node scripts/validate-skills.mjs`. Every SKILL.md is byte for byte the site's `content/skills/` (zolid main, 0.21.0).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-12: plugin 0.11.0 for zolid-mcp 0.20.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `6125c47688adf3eee6a025838244e0d93b85e0719c9355e78f7dd9a2edb5624a` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| take-apart | `a5ee4525216512eff7b8407d84477a592d42723dd1a816bdc95bf0420005e812` | 6 | 7 / 6 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `9fab9de8c08c711e294eedc317ef53e3eba4243fffb74a250d07460cb02fd068` | 15 | 10 / 5 |

- Changed: zolid-modeling: a plain list of shapes is a part (no add([...]) advice); while a call is "Still working", help, report and the project list still answer and `projects {action:"cancel"}` stops it; `world {at, rot}` places a rock (and other world parts); `look {t}` without render is one quick real-time frame (`render` path traces it); clearer library-material note (`library=false`).
- Passed: `node scripts/validate-skills.mjs`. Every SKILL.md is byte for byte the site's `content/skills/` (zolid main, 0.20.0).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-12: plugin 0.10.0 for zolid-mcp 0.19.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `6125c47688adf3eee6a025838244e0d93b85e0719c9355e78f7dd9a2edb5624a` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| take-apart | `a5ee4525216512eff7b8407d84477a592d42723dd1a816bdc95bf0420005e812` | 6 | 7 / 6 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `28cd5084315ece331aa3805b212a2e1689c4a314b72819d98e535a5372e1f04b` | 15 | 10 / 5 |

- Changed: zolid-modeling: an AI-made mesh imports at its print size (`import {file, clean:true, fit:120}` or `fit:{height:80}`, applied before the clean-up, no `scale` step after) and keeps its texture as vertex colours; a reference picture's cut-out is fixed with `import {ref, mask:{keep, erase}}`; a print 3MF opens in the slicer (`slicer:"orcaslicer"|"bambustudio"`, PrusaSlicer gets steps); a technical drawing without `part` is the whole model (an assembly drawing); `projects {action:"empty-trash"}` only when the user asks.
- Passed: `node scripts/validate-skills.mjs`. Every SKILL.md is byte for byte the site's `content/skills/` (zolid main, 0.19.0).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-12: plugin 0.9.0 for zolid-mcp 0.18.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `6125c47688adf3eee6a025838244e0d93b85e0719c9355e78f7dd9a2edb5624a` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| take-apart | `a5ee4525216512eff7b8407d84477a592d42723dd1a816bdc95bf0420005e812` | 6 | 7 / 6 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `7a9ad26b826ab116feee827100cf0cf8e95867b290e936c3e2388738249bcae1` | 15 | 10 / 5 |

- Changed: zolid-modeling: a sky's `ground` takes a tone (`field` default, `lawn`, `sand`, `stone`, `earth`, `snow`) or a colour; a sky shot without a `view` faces the sun's side (leave `view` out or pick `left`/`front` for golden hour); `drift` 10 to 30 for a time-lapse sky, the path-traced turntable keeps one sky; `impostors:"octahedral"` for biome worlds; a tail sways short of the body in every clip; a call past 25 s answers "Still working" while the user's live view shows its progress; a technical drawing is of one part. take-apart: end a looping run clip at the motor speeds it starts with (the loop-seam warning is real otherwise); any explode stagger is safe (overlapping moves are timed so parts never meet), so the "lower the stagger" advice is gone.
- Passed: `node scripts/validate-skills.mjs`. Every SKILL.md is byte for byte the site's `content/skills/` (zolid main, 0.18.0).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-11: plugin 0.8.0 for zolid-mcp 0.17.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `6125c47688adf3eee6a025838244e0d93b85e0719c9355e78f7dd9a2edb5624a` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| take-apart | `5c9355f55c95a4df04f649c7f2e5935bd9452de0fdf74ae05eedad052eb7c01c` | 6 | 7 / 6 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `45540b27b83608297bbba557005016014357aa17af18e56149ef8bbbaecf8d24` | 15 | 10 / 5 |

- Changed: zolid-modeling follows the new help (plain `help` once is a short index, then `help {topic:"modeling"}` before the first build; renders, looks and lighting in `help {topic:"render"}`; `help {topic:"changed"}` wins over notes; threads in `modeling` and `print`), names the project on the first build, and adds printable terrain, trees and dioramas and game landscapes (`world {action:"terrain"|"tree"|"diorama"|"biome"}`), the physical sky (`scene.sky` presets or `{time, clouds, weather}`, `ground`, `drift`; `export {preset:"game", scene:{sky}}`), photo-scanned ground materials, a material defined again, reference pictures' background removal (`clean:false`, `import {ref, clean}`), multi-colour print-ready 3MF per slicer, collision `Fix:` lines, `part_*` before `rig_from_parts`, ball joints and `actuate`, `JOINT_SHORT_OF_KEYS`, `joint_ranges()` per clip, `explode(way="radial")`, `retarget(arms=)`, `avoid_collisions` keeping the clip and guarding sway, kit `color=`/`accent=` and region colours, tail `sway()`, Mixamo (FBX/Collada in, `export {preset:"mixamo"}`, With Skin back as a character) and validated exports. check-work: gate 4 checks the cut-out and counts only builds that change outlines, gate 5 the slicer a multi-colour 3MF is made for, gate 6 applies each `Fix:` and names `JOINT_SHORT_OF_KEYS`. take-apart: the fps 24/12 workaround is gone (dense rigs build again and again), the whole rig in one build with each `Fix:` applied, `explode(way="radial")` for drones and radial machines, exports checked with `look {file}`. New evals: zolid-modeling 14 (a snowy diorama with a chapel, golden hour) and 15 (a Mixamo dance and the auto-rigger round trip); zolid-modeling 1 reads the modeling guide and names the project; check-work 2 applies `Fix:` lines; take-apart 6 explodes radially; one more zolid-modeling trigger (a relief from an elevation file). The validator also checks export presets (`mixamo` new) and world actions. README: physical skies, terrain, trees, biome worlds, Mixamo, multi-colour 3MF per slicer, printable terrain, trees and dioramas, the take-apart instrument page; plugin 0.8.0.
- Passed: `node scripts/validate-skills.mjs`. picture-ai and the take-apart template are byte for byte the site's `content/skills/` (zolid branch next); check-work, take-apart and zolid-modeling are ahead of the site's copies until they are mirrored.
- Not run: the behaviour and trigger evals in a live agent session (the take-apart drone after the 0.17 rig memory fixes included).

## 2026-12-11: take-apart 3, machines that read as the real thing (for zolid-mcp 0.17.0)

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| take-apart | `921ca27669bfc5d96146df3c59d3812b8a125db999a541511d72fbc17f3280bc` | 6 | 7 / 6 |

- Changed: start from a real parts list and real sizes; 50 to 120 finished parts with sub-parts and every fastener its own part (`use("std")`, holes cut); no plain blocks; library materials and the accent used boldly on the working parts; `help {topic:"modeling"}` read first; rig clips at fps 24 and 12, the whole rig in one build, each collision's `Fix:` line applied; `explode(factor=2.5, stagger=0.6, order=)` wide; a vehicle hung from a display stand so it climbs and tilts; Zolid real-time video with `scene.sky`. The template is now an instrument page: badge and top bar (stats, runtime, status), one panel per live number (curve or bar meter, `rate` for speeds, shared `min`/`max`), specification, subsystems (4 to 7, labelled on the machine, click to isolate, fitted/isolated/detached pills), display toggles (labels, X-ray with edges for `xray` casings, turntable, tour, sound), the part card, the big mode word, the cycle log with phase ticks and an explode track, a ring round the machine; apart framing on the core 85% of the spread with a radial fan-out (`radial`) on top of Zolid's explode clip; `?apart`, `?tour=<s>`; `*` part families; phones show only the chosen label. Evals: 1 and 3 updated, 6 (the drone) new; trigger queries 7 / 6. The validator knows the 0.17 help topics `modeling`, `render` and `changed`.
- Passed: `node scripts/validate-skills.mjs`. SKILL.md and template/ are byte for byte the site's `content/skills/take-apart/` (zolid branch feat/017-take-apart-3).
- Run live (eval 1 and eval 6) on a draft of this file, each a fresh `claude -p` session with the plugin and a local zolid-mcp built from Zolid `next` (0.17.0 pre-release), signed out: the engine took about 54 minutes and $12.92 (an 83-part air-cooled OHV single, 7 subsystems, 4 live readouts, a 46 s tour, sound); the drone about 69 minutes and $4.95 (a 124-part 5-inch quad, 5 subsystems, 4 motor meters, 4 flight modes, a 7-stop tour). The owner judged both good. Both hit rig-module crashes on rigs of this size (the engine wrote its own explode clip into the GLB after the module stuck; the drone ran its collision check at 12 fps); these are Zolid bugs, not skill steps.
- Not re-run: the edits made after those two runs (radial fan-out, `?tour=<s>`, phone labels, framing 0.88, live min/max, the bolder accent and fps lines, the vehicle stand, the word changes). Evals 2 to 5 were not run.

## 2026-12-11: plugin 0.7.0 for zolid-mcp 0.16.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `fcba569cc1196c3bd76165ecf578d535b832d2d0cdf2bdbc97062495d1b99e16` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| take-apart | `b84aaa88e7d320c2fad58ab46559d5091c5e05384be3034eb373441ec52533b6` | 5 | 6 / 6 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `bd111e07b222fd95dede905082f91fa78029746b5bc4042612c3da7df5e531fa` | 13 | 9 / 5 |

- Changed: zolid-modeling gains the "Changed recently" list in plain help (it wins over older notes), help search op by op, `help {topic:"draw2d"}`, refused options (`as` on copy, `hulls` without a game or robot preset), a route for 2D art in px (`export {code, format:"png"}`, transparent unless `bg=`, `options:{name}` or the artboard's name, `look {file, size}`), sprite sheets with `pivot` and `feet` and `frame_size:[w, h]`, real-time clip and camera videos by default (`scene.backdrop`, `scene.motionBlur`; `render:"good"` path traced, with a time warning), `png` without `render` as the outline, the EXR made on export, `a - b` and `a + b` with pipes on an operand, `sweep(up=, frame=)`, `mat(..., library=false)`, a part's mass in `look {part}`, `look {t}` with `focus`, `aspect` and `style`, a clip moment as a PNG file (`export {format:"png", render, clip, t}`), where parts are at a moment in words, `scene.decals` and `scene.sampleFocus`, `print {action:"arrange"}`, rig code with expressions and the model's values, `[t, v]` keys, `ease="spline"`, looping `from/to` going there and back, `joint_ranges()`, `gear_pair`, `cam_couple`, `explode()` planning the take-apart, `# loop:` effects and `.tail()`, export names after the project (and a rename), `projects {action:"copy", name}`, and sharing needs a free account (`[NEEDS_ACCOUNT]` with the login command). check-work: gate 5 reads a print layout, gate 6 `look {t, clip, part}` and `joint_ranges()`, gate 7 a real-time video's six frames are not the check, gate 9 shows PNG and SVG pictures. take-apart (where 0.16 contradicted it): `gear_pair` for meshing gears, rig keys as comprehensions (rig code reads expressions and the model's values; no pasting literal tuples), a valve by `cam_couple`, `explode(factor, stagger)` plans the disassembly (keyed sliders only for another path), `exports/<name>-motion.glb`. New evals: zolid-modeling 12 (2D tiles in px) and 13 (share signed out). The validator knows the `draw2d` help topic. README: decals and a backdrop colour on renders, looping sound effects, 2D tiles as PNGs, sprite pivots and feet, print layouts, real-time videos, share links need the free account.
- Passed: `node scripts/validate-skills.mjs`. picture-ai and the take-apart template are byte for byte the site's `content/skills/` (zolid branch next); check-work, take-apart and zolid-modeling are ahead of the site's copies until they are mirrored.
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-11: take-apart 2, a three.js explainer page (plugin 0.16)

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| take-apart | `b8273657cd6390a600db133e481f2bae579d056f98666717c21a5a66fbdba4e8` | 5 | 6 / 6 |

- Changed: Zolid makes the content (named parts with a cutaway, a `run` and an `explode` clip, sound, numbers from `look {part}` and `joint_values`, exported as `glb-anim` and `wav`); the agent makes the page from the skill's new `template/` (index.html, explainer.js, record.mjs; three.js 0.187.0 pinned, no build step) and a `machine.json` of the numbers: labels on leader lines that follow the parts, live joint readouts with their curves, a phase timeline, an explode slider, the parts list with highlight, a camera tour, sound on the rig's events, a phone layout and `?embed`. Video only when asked, filmed from the page by `record.mjs`; path-traced Zolid video only for photoreal. No story, no signed-out share links, generic titles (no brand names). Evals: 1 to 3 rewritten for the page, 5 (embed) new; trigger queries 6 / 6.
- Passed: `node scripts/validate-skills.mjs`. take-apart's SKILL.md is byte for byte the site's `content/skills/take-apart/SKILL.md` (zolid branch feat/016-take-apart-2), with the template served next to it.
- Run live: eval 1 (a 4-stroke engine) in a fresh `claude -p` session with the plugin and zolid-mcp 0.15.0 signed out, on a draft of this file: about 29 minutes to a 27-part OHV single and a full page (4 live readouts, 4 phases, a 49 s tour, sound), checked at 1440 and 390 wide; the owner judged the quality fine. Its final reply was cut off, so no cost was recorded. A dragonfly run on the final text was stopped at 48 minutes, still clearing collisions in its rig.
- Not run: evals 2 to 5, and the final text end to end.

## 2026-12-11: take-apart skill (plugin 0.16)

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| take-apart | `8132a7fc2cb8fda0f164003345a41ebde0c65947b57532855bc11092fb796c47` | 4 | 5 / 5 |

- Added: take-apart explains how a machine works by building it as named parts in Zolid (one real version, real numbers, a cutaway, one accent colour), rigging the cycle and take-apart sliders, `run` and `explode` clips checked for collisions, a share link before any picture is imported, and a captioned story whose numbers come from `look {part}`, the rig and `joint_values`. Clip videos only when asked: real time by default, `render:"good"` for photoreal with a time warning first.
- Passed: `node scripts/validate-skills.mjs`. take-apart is byte for byte the site's `content/skills/take-apart/SKILL.md` (zolid branch feat/016-take-apart).
- Run live: eval 1 (a 4-stroke engine) and an escapement prompt close to eval 2, each a fresh `claude -p` session with the plugin and zolid-mcp 0.15.0 signed out, on earlier drafts of this file. Both built named, rigged, collision-free machines with a run clip, a take-apart clip, sound, a share link taken before the imports and a captioned story with Zolid's numbers. What went wrong changed the skill: computed keys must be pasted as literal tuples; dense machines need keyed take-apart sliders rather than `explode()`; projects are named on the first build; path-traced clip videos took 75 minutes, so videos are now opt-in and real time; stills share one look and fill the frame.
- Not run: the final text in a live session (needs zolid-mcp 0.16's real-time video), and evals 3 and 4.

## 2026-12-11: plugin 0.6.0 for zolid-mcp 0.15.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `56e60e7f3cce1baefdd9ddfb82111de6bd148d20c17bb8646bb7bb072dffe847` | 7 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| zolid (the /zolid command) | `a31fc54515cd12cb7441e7e38095b10c045a8ad0a44052a5901ba2c877ce605f` | 1 | command only |
| zolid-modeling | `92fc464ec99d86d850baa7f0481a9f50810c4087b64627781bb83a3386796ef5` | 11 | 9 / 5 |

- Changed: zolid-modeling gains the leaner help (each guide once a session, `full:true`, `help {topic, query}` and `help {query}`, the new `look` and `history` topics; lighting moved to `help {topic:"look"}`), step numbers, a Projects section (delete by exact name or id with `confirm:true` after asking, `restore` within 30 days, signed-out projects are `local`, several zolid-mcp processes on one folder), `intended(...)`, `merge` of touching pieces with their materials, `marker(...)`, `hulls:"mesh"`, a library name with your own colour keeping its texture, `tangents(...)` and `decal_anchor(...)`, `look {t, clip}`, `look {file}`, the render as a PNG file (`export {format:"png", render, aspect, size}`), `scene.details`, `scene.lensDirt` and `scene.lensDispersion`, `world` rock `tris`, `reverse()` and radians vs degrees with `deg()`/`rad()`, rig keys, `joint_values`, `preview(clip, at)`, every clip linted, unknown options as errors, `history` edit and undo of the rig, hinge-chain retargets, `adjust(width)`, and sound files in `exports/sound/` (levelled effects, `# effects: as written`), `.glide()` and the `metallic`, `roll` and `whir` noises. check-work: gate 3 names `intended(...)`, gate 6 every clip and `look {t, clip}`, gate 8 effect levels, new gate 9 reads each export with `look {file}`. /zolid: signed-out projects are `local`. New evals: zolid-modeling 10 (delete and restore) and 11 (PNG render and export check), check-work 7 (export check). The validator knows the `look` and `history` help topics. The plugin's server starts `zolid-mcp --from=plugin`. README: the plugin's `--from=plugin`, renders as PNGs, surface detail, exact mesh colliders, markers, sound effects as WAV files, and what zolid-mcp sends signed out (usage counts unless turned off).
- Passed: `node scripts/validate-skills.mjs`. check-work, picture-ai and zolid-modeling are byte for byte the site's `content/skills/` (zolid branch audit15).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-10: plugin 0.5.0 for zolid-mcp 0.14.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `1c02a3359cc051c11c4f24172f0d7b76bc0642f65986ca982760e1a357bb7d49` | 6 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| zolid (the /zolid command) | `b970027a666b3a496873871629a0c7a344c105a13516cd2ec876df1b597a0dd5` | 1 | command only |
| zolid-modeling | `207f1fbc4f1ef1a427d057cbf93d8e4f6201aa9be740fa962e0466f8a6d69aa3` | 9 | 9 / 5 |

- Changed: zolid-modeling gains parameters (`param()`, plain top-level numbers, `history {action:"show"}` and `edit` by name), texture painting (the `# --- paint` section, decal presets, `import {as:"decal"}`, paint in `.pipe` files, undo), the light meter (`look {render, meter}`, lights in lumens and lux), the `; fix: <line>` ending of failed builds, and the critique previews (`look {style:"section"|"wire"|"scale"}`). check-work's gate 1 names the section and scale previews, gate 5 the measured thinnest wall and where parts collide, gate 8 samples that failed to load. New evals: zolid-modeling 8 (parameters) and 9 (paint), check-work 6 (walls). The embed line says watermark (was Zolid mark). README: three skills (was two), 35 printers (was 34), painting, light meter, parameters and sound in What you can make.
- Passed: `node scripts/validate-skills.mjs`. check-work, picture-ai and zolid-modeling are byte for byte the site's `content/skills/` (zolid branch audit14).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-10: plugin 0.4.0 for zolid-mcp 0.13.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `142351a3e9e934717770bc8af44c61bc6997e94a928af149a9232742005b8456` | 5 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| zolid (the /zolid command) | `b970027a666b3a496873871629a0c7a344c105a13516cd2ec876df1b597a0dd5` | 1 | command only |
| zolid-modeling | `f3c6c4caac34843054dc5ed7645263cc7ee4969694d5e59005fe4b49b06fef04` | 7 | 9 / 5 |

- Changed: zolid-modeling gains Point picks, stories, sound, building checks, Play's lights and background, embeds (`?mark=0` on Pro/Teams), rainbow glass, `text_on` on cones and `separate=true`, the ears and hoof kits (head first), saved parts' pictures and versions, re-made picture shapes, the video kit offline with its contact sheet, flat keys in split, the `Reference outline` line, exact hollow lofts and revolved circles, and community (collect, challenge, vote, remix credit, author pages). check-work gains a sound gate (gate 8) and the person picking by ear. The validator knows help topics sound and story and export format wav. New evals: check-work 5 (sound), zolid-modeling vote.
- Passed: `node scripts/validate-skills.mjs`. check-work, picture-ai and zolid-modeling are byte for byte the site's `content/skills/` (zolid branch audit13/agent).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-10: plugin 0.3.0 for zolid-mcp 0.12.0

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `8c37ed0c660f1d1c96c147b61cfc700f8372189c889e6950988f0263383c7272` | 4 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| zolid (the /zolid command) | `b970027a666b3a496873871629a0c7a344c105a13516cd2ec876df1b597a0dd5` | 1 | command only |
| zolid-modeling | `80c53adfecd39af9978a9e62e72a6620d2f8d1e07bf4b2880c8f97cbb15b0325` | 6 | 9 / 5 |

- Changed: zolid-modeling's route table gains templates, AI-made meshes (`clean:true`), the video kit, the game link, 3D characters and share links with Play; print split, `text_on`, `deform("curve")`, `detail(...)`, `mat(..., shader=)`, creature kits, thickness knobs, saved parts and exact STEP's true curves. check-work: split in the print gate, sculpt and character build matches in the picture gate. The validator knows the 0.12 help topics and export formats.
- Passed: `node scripts/validate-skills.mjs`. check-work, picture-ai and zolid-modeling are byte for byte the files zolid.dev serves at `/.well-known/agent-skills/` (branch audit/skills of the zolid repo).
- Not run: the behaviour and trigger evals in a live agent session.

## 2026-12-10: routing table, number gates, skill tests

| Skill | SHA-256 of SKILL.md | Behaviour evals | Trigger queries (should / should not) |
|---|---|---|---|
| check-work | `22a1fe169f6769d8d36ff6b2d40c890d5f0c619b9e5f1afd3784b6a20dd4c501` | 4 | 5 / 5 |
| picture-ai | `f0c96da3dfa7f5a912990c9759558c69eb788fc9319818f9c2eeb22514bb75eb` | 2 | 4 / 4 |
| zolid (the /zolid command) | `b970027a666b3a496873871629a0c7a344c105a13516cd2ec876df1b597a0dd5` | 1 | command only |
| zolid-modeling | `84ad722e489bd6490ede96f350630757f4bb90fdbf928da98c4097bff25b534b` | 4 | 7 / 5 |

- Changed: zolid-modeling gains a goal → tools → output table; check-work becomes seven number gates (nothing floating: `base z` 0; 0 colliding intervals; the encoded video watched with ffprobe and a contact sheet) and pitfalls written as a rule and what you see when it is broken.
- Passed: `node scripts/validate-skills.mjs`. The check-work and zolid-modeling files are byte for byte the ones zolid.dev serves at `/.well-known/agent-skills/` (same digests in its index), and `npx skills add` against a local build of the site listed and installed both.
- Needs the zolid release with sprite-stack export and the `base z` summary line (both used by these skills) before the plugin ships this version.
- Not run: the behaviour and trigger evals in a live agent session (no native cohort yet), so nothing here claims how agents behave with these skills.

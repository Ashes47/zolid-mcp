---
name: zolid-modeling
description: How to get good 3D models out of Zolid (the zolid MCP tools help, build, import, look, history, export, print, world, projects, report). Use when the user asks for a 3D model, a part to print, a game or web asset, a robot, a render or a video, or anything built with Zolid.
---

# Modeling well with Zolid

Zolid is a local 3D studio driven through ten MCP tools: `help`, `build`, `import`, `look`, `history`, `export`, `print`, `world`, `projects`, `report`. You write **Pipe**, Zolid's 3D language; each `build` call is one step, shown live in the user's browser.

## Start

- Call `help` (no topic) **once** before the first build: the Pipe reference, Zolid's rules and pitfalls, and the list of topics. Read a topic (`help {topic:"rig"}`, `"look"`, `"print"`, `"materials"`, `"export"`, …) only when the task needs it, and once: it stays in your context (asked again, help says so; `full:true` resends it). For one thing, ask `help {topic:"rig", query:"actuate keys"}` or `help {query:"words"}` (every guide, the reference op by op and the materials; `"torus"`, `"round letters"`): only the matching parts come back. Views, cameras, renders, looks and lighting are in `help {topic:"look"}`; steps, undo, edit and parameters in `help {topic:"history"}`; 2D drawings in code in `help {topic:"draw2d"}`.
- Plain `help` ends with a short "Changed recently" list: where it differs from your notes (or this skill), it wins.
- An option the action or export format doesn't read (`as` on `projects {action:"copy"}`, `hulls` without the game or robot preset) is refused, naming the ones it takes, and nothing is done: drop it or pick the action that reads it.
- `build {project:"Phone stand", code}` switches to or creates a project. Show the user the `Watch live` link from the first result.
- Get real dimensions and the purpose. Set `units("mm")` for anything physical.
- When the user says "this" or "here", they may have clicked a part with Point in the live view: the pick arrives at the top of your next tool result ("The user pointed at part …"). Trust its part id over the picture.

## Pick the route: goal → tools → output

Use only the stages the goal needs. Every route starts with `build` steps and ends with the `check-work` skill.

| The user wants | Tools, in order | Output (in `~/Zolid/<project>/exports/`) |
|---|---|---|
| A part to 3D print | `build` (`units("mm")`, `z0=0`) → `print {action:"check"}` → `print {action:"orient", apply:true}` if asked; `print {action:"split", printer}` if bigger than the bed | `export {format:"3mf", print:true, printer, material}`: a print-ready 3MF |
| An enclosure, motor bracket or game prop | `build` with `template("enclosure"\|"bracket"\|"prop", …)` (`help {topic:"templates"}`) → `print {action:"check"}` | as a print, or a game asset |
| A model from pictures | `import {file, ref:"front"}` (one per view) → `build` → `look` (read `Reference match`) | any format below |
| A model from an AI-made mesh | `import {file, clean:true}`: overlapping or open meshes become one solid (detail under 1/192 of the longest side is lost; textures dropped) | any format below |
| A product shot | `build` → `look {render:"good"}` (`scene` for sky, lights in lumens or lux, surface detail and lens effects; `meter` reads the light, below) | `export {format:"png", render:"good", aspect:"16:9", size:1080}`: the render as a PNG file (square, 16:9 or 9:16; `scene:{transparent:true}` for a cut-out, `scene:{backdrop:"#f3efe8"}` for a coloured ground; `png` without `render` is the 2D outline for laser cutting); `export {format:"exr"}` for compositing (renders it again with the EXR) |
| A video or promo | `build` (+ `# --- rig` clip, a camera path, or a turntable) → `export {format:"mp4"}` (`webm`/`mov` keep transparency); `help {topic:"video"}` | MP4; a clip or camera path is drawn in real time (seconds; the result shows six frames; `scene:{backdrop, motionBlur:0.5}`); `render:"good"` path traces every frame for photoreal (minutes: say so first); watch it before you say done |
| 2D art for a game or the web (tiles, a sign, a background) | `export {code, format:"png"}` with 2D Pipe drawn in px: `artboard("tiles", w=512, h=128, units="px")` (`help {topic:"draw2d"}`: names, `def`, comprehensions, `wave`/`along` tile edges, `linear`/`radial` gradients, `text(font=)`) | a PNG at the artboard's pixels (or `svg` sized in px), transparent unless `bg=`; named `options:{name}`, else after the artboard; `look {file, size}` shows it |
| A video or web page made in code | `build` (+ rig) → `export {format:"video-kit"}` (works offline; the result shows a contact sheet of the shots) → edit `kit.js` → `node render.mjs` | zip: GLB, studio look, shots and paths, three.js page, frame renderer |
| A short animated story | 2D character (below) → `import {file, as:"background"}` → `build` with `# --- story` (`help {topic:"story"}`) | `export {format:"mp4"}`: a project with a story exports the story |
| Music or sound effects | `build` with `# --- sound` (`help {topic:"sound"}`) → `look {view:"sound"}` | `export {format:"wav"}` (the song, plus `exports/sound/`: music loop, each effect as a levelled WAV; no model needed); videos and `preset:"game"` carry it |
| A building or game level checked | `world {action:"building", level:{kit:"house"}}` (or a town): rooms, doors and reach, info only; `world {action:"level"}` for a level | the check's words and picture |
| A painted look: eyes, a logo, a gradient | `build` with `# --- paint` (below) | baked into one texture: `glb`, renders, AR, `preset:"game"` |
| A 3D game asset | `build` (or `world` for rocks, kits, towns; `world {action:"rock", tris:2000}` keeps a scenery rock light) → `look {style:"wireframe"}`; `projects {action:"game", name:"<folder>"}` keeps a Godot, Unity or Blender folder updated on every change (reload plugins included) | `export {preset:"game", target:"godot"\|"unity"\|"unreal"}`: GLB with LODs, collision hulls (`hulls:"mesh"`: each part's own surface, exact for ramps, bowls and stairs that never move) and markers |
| A 2D game sprite stack | `build` (chunky shapes read best) → `export {format:"sprite-stack"}` | PNG strip of Z-slices + JSON manifest |
| A moving 3D mechanism | `build` with `# --- rig` (`help {topic:"rig"}`), `lint(swept_collision=true)` | `glb-anim`, or `mp4` to show it |
| A 3D character or creature | `build` with `# --- character` (`help {topic:"character"}`): bones, `kit(…)` parts, `thickness(…)` knobs | `glb-anim`; `preset:"game"` |
| A robot | `build` + `# --- rig` | `export {preset:"robot"}`: URDF + MJCF + meshes |
| A 2D character | `import {file, as:"art"}` (SVG) → rig stage (`help {topic:"rig2d"}`) | `sprites` (each frame's `pivot` and `feet` in its JSON; `options:{frame_size:[96, 160]}` for tall art, `options:{name}` for the file names), `anim-svg` or `spine` |
| Laser or CNC parts | `build` (or `import` a DXF/SVG) → `print {process:"cnc"}` for milled parts | `dxf`/`svg`/`pdf` outlines; `drawing-pdf` with dimensions |
| A CAD hand-off | `build` → `look {part}` (measures holes with their arc: a teardrop or D-hole is a bore of 270° or more; walls) | `step` (mesh), `step-exact` (Pro; keeps true curves, below), `drawing-pdf` |
| AR on a phone | `build` | `export {preset:"ar"}`: USDZ |
| Film or VFX | `build` (+ rig) | `export {format:"usda"}` |
| A link to show it | `projects {action:"share"}` | a page with Play (balls, up to 3 lights all the way round, a dark/light/white background, clips, dragging jointed parts); a public page also gives an embed snippet (`?mark=0` drops the watermark on Pro/Teams). Sharing needs a free account: signed out it answers `[NEEDS_ACCOUNT]` with the login command (`npx -y zolid-mcp@latest login`) for the user; don't retry |

## Build in small steps

- One meaningful step per `build`: "base", "holes", "lid". Names persist between steps, so later steps reuse earlier numbers and parts.
- Put the sizes at the top as named numbers (`w = 40`), or `w = param("Width", 40, min=20, max=200, step=1, unit="mm")` for a label and range: both become sliders in the studio. `history {action:"show"}` lists the parameters; `history {action:"edit", tag:"w", code:"55"}` sets one and replays the later steps (one `undo` takes it back; out of range is refused).
- **Name every part.** Every top-level mesh variable becomes a visible part; give helpers and cutters a leading `_` (`_hole = cyl(...)`). Separate parts (`lid`, `body`) keep multi-colour prints and per-part exports possible.
- `at=` is a primitive's centre; `z0=` puts its base at that height. Stand printed parts on the bed (`z0=0`).
- Step numbers count the steps in the model now (the N of "N steps"); a step you undid has no number, so `tag:"3"` is always the third step you see.
- A failed build changes nothing: read the error and fix the code. An error ending in `; fix: <line>` gives a corrected line that builds (`cube` → `box`): use it. `history {action:"undo"}` removes a step; `history {action:"checkpoint"}` before a risky change, `rollback` to return; `history {action:"edit", tag:"2", code}` rewrites an earlier step and replays the rest.
- Don't model what Zolid has: `use("std")` for screws, nuts, inserts and bearings (`help {topic:"std"}`); `template(…)` (above); saved parts through `projects {action:"parts"}` (each with a picture; `part-insert {name, version}` picks an older one; `help {topic:"parts"}`); rocks, buildings and towns with the `world` tool; creature kits (also in the studio's Library) as `kit(…)` lines in a character (below).
- Lettering: `text3d` / `text_arc` on flat faces; on a curved or tapered part (mug, cup, lampshade, bottle, ball, inside a ring) `mug = mug | text_on("TEXT", at=(x, y, z), size=, depth=, mode="emboss"|"deboss")`; `separate=true` gives the lettering alone as its own part, for its own colour.
- Picture shapes (`import {file, as:"inflate"|"lithophane"|"relief"}`): `import {ref:"<part>", fit, depth}` without a file re-makes one with new numbers.
- Mesh arithmetic: `a - b` cuts and `a + b` adds; a pipe after an operand applies to that operand (`body - box(10, 10, 10) | move(5, 0, 0)` cuts the moved box); brackets pipe the result: `(body - pin) | move(0, 0, 5)`.
- Bending: `deform("curve", path=bezier([...]))` lays a part along a path. `sweep(profile, path, up=(0, 0, 1))` keeps the profile's top up (a channel's walls on a ramp or spiral); `frame="frenet"` keeps it toward the bend's centre (a loop-the-loop).
- Maths: `sin`, `cos` and `tan` take radians, but `rot()` and `rot=` take degrees: convert with `rad()` and `deg()` (`sin(rad(30))` is 0.5). `reverse(list)` turns a list back to front (walk a profile the other way).
- Parts that overlap or touch on purpose (bolts through a deck, a decal's thin plate): `bolt = … | intended("overlap")` (also `"gap"`, `"thin"`, `"wall"`, `"floating"` and other checks; `intended("gap")` on its own line marks the whole model). The summary lists them under Marked intended, so a new real problem stands out.
- Named empty points for a game or app (a seat, a spawn point, a grab socket): `marker("seat", at=(x, y, z), rot=(rx, ry, rz), part=bench)`. No geometry; GLB and the game preset carry each as an empty node with its name, and a marker on a part moves with it.
- Sculpts: surface detail with `detail("skin"|"scales"|"rock")` (`help {topic:"sculpt"}`).

## Materials and colour

- Use the material library by name: `help {query:"oak"}` (or `"brushed metal"`) gives ids for `mat("…")`, with the filament each prints with. `help {topic:"materials"}` covers paint and multi-colour printing.
- `color(r, g, b)` per part for simple colours; each coloured part maps to a filament slot in a print-ready 3MF.
- A library name with your own colour (`mat("grass", color=…)`) keeps the library's texture, tinted (and see-through, glow or metal); the build notes it. For a plain colour, give the material your own name, or add `library=false` (`mat("grass", color=…, library=false)`: no library texture or filament).
- One part of several materials: `merge([hub | mat("steel"), tyre | mat("rubber")])` joins pieces that touch or overlap, each keeping its material, with no gaps.
- For game engines and renderers: `tangents("uv")` after `unwrap` writes tangents for normal maps, `tangents("radial")` for turned or brushed metal; `decal_anchor("label", size=(w, h), at=(x, y, z), normal=top)` marks where a print or sticker goes and travels with the part into the GLB.
- Rainbow glass in renders: `mat("glass", dispersion=1)` (diamond has its own, 0.36).
- Texture painting: a `# --- paint` section in `build`, one line per layer: `paint(decal="eye", at=(x, y, z), normal="front", size=8, color="#3a6fd8")` (presets `eye`, `eye-round`, `eye-closed`, `mouth`, `blush`, `face`), `paint(gradient=("#ff8800", "#2244ff"), from=, to=)`, `paint(stroke=[(x, y, z), …], color=, size=)`; `paint(texture=2048)` for detail. Your own picture: `import {file:"logo.png", as:"decal"}`, then `decal="logo"`. The section is the whole list: building it again replaces the layers, an empty one removes them, `history {action:"undo"}` takes a change back. It travels in the `.pipe` file (`export {format:"pipe"}`); details in `help {topic:"materials"}`.
- A procedural surface that stays with the model: `mat("ceramic", shader="<formula>")`, checked at build, kept in the GLB and drawn by renders; `look {scene:{surfaces}}` overrides it for one render.

## Reference pictures

1. `import {file:"/abs/path/front.png", ref:"front"}` (also `back`, `left`, `right`, `top`, `bottom`): a square-on picture on a plain background, one subject. Not a step; the model is unchanged.
2. Build the overall block at the size you know; pictures carry proportions, not millimetres.
3. `look` scores the model against each picture (`Reference match 91% (lowest 84%)`) and says where material is missing or extra. Compare against the outline hull's score, not 100%; disagreement lines cap it. Fix the biggest differences, look again.
4. Every build adds a `Reference outline` line (each view's score, its change, the best these pictures allow): read it. No gain in 3 builds: `look {}` for the difference sheet, or change approach.
5. Sculpts and characters report the match after every build. On a character, turn `thickness("upper_arm", 1.3)` knobs instead of rewriting bones (differences name the nearby bones); near the end of the loop read the plain IoU line too.

## Look

- `look` renders four views and the summary; `look {view:"front"}`, `{part:"lid"}` (measures walls, holes, flat faces and its mass from its material's density), `{focus:["face","eyes"]}`. `look {render:"draft"}` is a quick photoreal shot; `good`/`best` are saved as the project's render.
- `look {render, camera:{eye, target}}` renders from any point; `look {details:true}` lists every part and problem. After the first look, later looks list only what changed.
- A moving model at a moment: `look {t:0.5}` shows the clip's pose then, from a view or any camera, path traced (draft; `render` picks the quality; `clip` picks the clip; `focus` frames parts where they are then; `aspect:"16:9"`; `style:"section"`, `"wire"` or `"scale"` is a quick preview instead). Keep the moment as a file: `export {format:"png", render:"good", clip:"explode", t:2, aspect:"16:9"}` (its own file, named with the clip and moment). `look {t:0.35, clip:"push", part:"foot_L"}` says in words where parts and markers are then.
- Check what you exported: `look {file:"exports/<name>.glb"}` reads a file without adding it (a GLB's nodes, triangles, materials, empty nodes, hulls, LODs, clips and size; an STL's triangles; a PNG's or SVG's picture over a checkerboard, its size and alpha, `size` to zoom in; a WAV's length and peak; a zip's files).
- Critique previews: `look {style:"section"}` cuts through the middle (walls, cavities), `"wire"` shows clay with feature edges, `"scale"` adds rulers in model units.
- Lighting: `look {render, meter:{at:"lid", facing:"camera"}}` reads lux from each light, their ratio and the exposure; set lights with `lumens` (area, point) or `lux` (sun) in `scene.lights`, meter, adjust (`help {topic:"look"}`). Surface detail per material for one render: `scene:{details:{"steel":"worn"}}` (also `dusty`, `handled`, `bead_blast`, `cast`, `rounded`); lens effects `scene.lensDirt` and `scene.lensDispersion` (0 to 1.5); `scene.backdrop:"#f3efe8"` colours the ground (stills and every video).
- A logo or label on a render: `import {file, as:"decal"}`, then `look {render, scene:{decals:{"label":"logo"}}}` prints it on the model's `decal_anchor("label", …)` as ink or a sticker, sharp in close-ups (renders and rendered videos only, not exports). A close-up of one part renders faster with `scene:{sampleFocus:["gripper"]}` (full samples only where that part shows).

## Printing

- `print {action:"check", printer:"a1 mini", material:"PETG"}` runs nine printability checks and says what to fix, with positions.
- `print {action:"orient"}` recommends a better pose; `apply:true` makes it one undoable step.
- Bigger than the bed: `print {action:"split", printer}` cuts it into pieces that fit, with dowel pins and lettered seams (walls too thin for pins get flat keys), as one undoable step (Pipe's `section(part, z, outline=true)` gives a cut's loops).
- A model that is also a game piece, a render or a rig: `print {action:"arrange"}` keeps orient's layout as the project's print layout, apart from the model (one undoable step). The print check and print-ready 3MF use it, everything else keeps the model's pose; a changed model makes it out of date (the check says so: arrange again).
- Write the slicer file with `export {format:"3mf", print:true, printer, material}`.
- Threads: see help; at least a 3 mm pitch for a 1 mm deep thread on a 0.4 mm nozzle; a socket is the same thread plus the fit, a whole number of pitches away.

## Motion

- A `# --- rig` section in `build` code adds joints and clips (`help {topic:"rig"}`). Add `lint(swept_collision=true)` to a clip; every clip of the rig is checked, and each collision or motion problem names its clip.
- Rig code has Pipe's expressions (names, `def`, comprehensions, maths) and reads the model's values, read-only: `hip = (90, 0, 665)` or `lift = param("Lift", 40)` in a model step is `hip` or `lift` in the rig, so anchors and keys follow the model (a parameter change reruns the rig).
- Several poses in one clip: `actuate("knee", keys=[(0, 0), (0.15, 70), (0.25, 10)])` (seconds, degrees; `[t, v]` lists as `echo` prints them work too; `keys=[(i / 8, 30 * sin(tau * i / 8)) for i in range(9)]`); `ease="spline"` runs through the keys without stopping at each. A looping clip's `actuate(from=0, to=60)` goes there and back; `animate(..., loop=false)` or `cyclic=false` moves it once, ending at `to`. `rig | joint_ranges()` says how far each joint really goes before parts meet. `joint_values(at=[0.4, 0.8])` after a clip says each joint's angle then; `preview(clip="kick", at=[0.25, 0.4])` draws any clip at those moments. `adjust("j", by=10, at=0.5, width=0.25)` eases over `width` seconds each side (wrapping round a looping clip's seam). A misspelled option or ease name is an error that lists what there is.
- Gears and cams: `gear_pair(12, 24, m=2, h=8, at=(x, y, z))` gives two gears at the centre distance, turned to mesh (two plain `gear()` copies land tooth on tooth when the second has an even tooth count); `cam_couple("lift", master="j_cam", slave="j_valve")` moves a follower as its cam turns (`profile=[(deg, lift), …]` for a table). Exploded views: `explode(factor=1.8, stagger=0.6)` takes the assembly apart as by hand, each part along a way clear of the others, in an order that frees it (a plug before its head): use it before keying sliders by hand.
- Change one clip: `history {action:"edit", tag:"rig", code}` replaces only the rig statements the code names; `history {action:"undo"}` takes back the last rig build or rig edit.
- A capture retargeted onto a hip or shoulder of three hinges (a robot leg) shares the swing over them.
- 3D characters (`help {topic:"character"}`): a `# --- character` section makes a sculpted body skinned to a bone list, walking. Creature parts go on bones with `kit("<kit>", bone=, size=, color=)` lines (head, horns, ears, hand, paw, hoof, tail, wings; `head` goes first, it cuts the dome away); a character's sculpt ends on `clay = body`.
- Sound: a `# --- sound` section is the project's song (`help {topic:"sound"}`); its `effects` play on a rig's `event("name", at=<seconds>)` in clip videos, the studio and game exports. `.glide("b5")` slides a note's pitch (a servo's whine, a power-up); `.sound("metallic")` (grinding, clangs), `"roll"` (wheels on concrete) and `"whir"` (motors) make machine noises. Effect files are levelled to the song's loudness by default; a `# effects: as written` line keeps your mix. A `# loop: grind, roll` line writes those effects as seamless loops (game exports set them to loop). The result says how long each effect is heard; `.tail(0.3)` stops one that rings on.
- 2D characters (`help {topic:"rig2d"}`): `import {file, as:"art"}` keeps an SVG with the project; a rig stage loads it with `load_svg("hero.svg")` and its shape ids are the parts. The SVG is text (`~/Zolid/<project>/assets/hero.svg`): edit it yourself for small changes (recolour a part's fill, nudge or redraw a path, rename ids to match the rig); ask the image model again for a new pose, style or character; suggest a vector editor for detailed drawing. Keep the part ids the rig names stable. Write the edited SVG to a file with the same name somewhere else (not over the kept copy) and import it again with `as:"art"`: the same name replaces the kept art and rebuilds the rig (no new step; if the rig fails with it, nothing changes).
- 2D characters drawn with AI, on the user's own Gemini key (`help {topic:"picture-ai"}`; about $0.10 each, billed by Google: say the cost first). `import {project:"pip", imagine:{recipe:"character", name:"pip", prompt:"a fox knight with a red cape"}}` draws the character on Zolid's template (fixed part ids) and builds its standard rig in one call: walk and idle. One character per project; for a cast, make each one in its own project with `images:["<the first one's PNG>"]` so they share a style. Then, in its project, `import {imagine:{recipe:"variant", name:"angry", prompt:"an angry face", parts:"face"}}` adds an expression as the clip `angry` (leave `parts` out for an outfit). Look at the frames the result shows. No key saved: the tool answers with the one command for the user to run in their own terminal; never ask them to paste a key into the chat.

## Export

- `export {format}`: `stl`, `3mf`, `glb`, `obj`, `step` (mesh), `step-exact` (Pro), `dxf`/`svg`/`pdf` outlines, `drawing`/`drawing-pdf`, `urdf`/`mjcf`/`glb-anim` for a rig, `mp4`/`webm`/`mov` video, `wav` sound, `video-kit`, `usda`, `exr`, `sprite-stack`, `pipe`. Or `preset`: `game` (`target` unity/unreal/godot), `ar`, `robot`. Files go to `~/Zolid/<project>/exports/`, named after the project (`<name>-motion.glb`, `<name>-render-piston-16x9.png`), and after a new name from a `projects {action:"rename"}` on; `help {topic:"export"}` has every option.
- Without `part`, every part is in the file.
- Exact STEP keeps true curves: `circle`/`rect`/`slot`/`bezier`/`nurbs` outlines and `text3d`/`text_arc` lettering; `loft` (hollow `thickness=` ones too), `sweep` (on the true spline along a `bezier`/`nurbs` path) and `thread` (a true helix) are exact too; revolved circles and rounded outlines use the built-in writer (true spheres and tori). Sculpts, imports and freeform edits are not exact: the error names the step; offer `step` (mesh).

## Projects

- Projects live in `~/Zolid/`; signed out they are `local` (nothing is published). Several zolid-mcp processes can share the folder safely: a project another agent changed is reloaded before your next call.
- `projects {action:"copy", name:"Lamp v2"}` copies the open project under that name (its exports too).
- Delete: `projects {action:"delete", name}` takes the project's id or exact name only (a near name, or one two projects share, is refused). The first call says what would go (name, steps, last change): ask the user, then repeat with `confirm:true`. A deleted project stays in the trash for 30 days: `projects {action:"restore"}` lists them, `projects {action:"restore", name}` brings one back.

## Community (signed in)

- `projects {action:"collect", name}` adds a public model to a collection; `projects {action:"remix", name:<share link>}` copies someone's public model, and its page credits the original; the user's models and collections are on their author page (`/u/<handle>`).
- `projects {action:"challenge", name}` enters a design challenge: ask the user first. `projects {action:"vote", name}` lists the entries: ask the user which ones to vote for, then add `project:<entry link>`.

## Before you say it's done

Use the `check-work` skill: look from at least two views, read the reference score, run the print check for prints, read the rig lint, then tell the user what you checked.

## Bugs and ideas: the report tool

When a Zolid error says the `report` tool can file it, or the user wants something Zolid can't do: call `report {kind:"bug"|"idea", title, body}` (files nothing; returns the draft), **show the user the draft and ask** whether to file it on github.com/Ashes47/zolid-mcp from their GitHub account. Only after they say yes, repeat it with `confirm:true`. Include project code only if they agree.

Docs: https://zolid.dev/docs/agent-tools · recipes: https://zolid.dev/docs/recipes

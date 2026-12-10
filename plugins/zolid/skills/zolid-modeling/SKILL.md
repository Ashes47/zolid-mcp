---
name: zolid-modeling
description: How to get good 3D models out of Zolid (the zolid MCP tools help, build, import, look, history, export, print, world, projects, report). Use when the user asks for a 3D model, a part to print, a game or web asset, a robot, a render or a video, or anything built with Zolid.
---

# Modeling well with Zolid

Zolid is a local 3D studio driven through ten MCP tools: `help`, `build`, `import`, `look`, `history`, `export`, `print`, `world`, `projects`, `report`. You write **Pipe**, Zolid's 3D language; each `build` call is one step, shown live in the user's browser.

## Start

- Call `help` (no topic) **once** before the first build: the Pipe reference, Zolid's rules and pitfalls, and the list of topics. Read a topic (`help {topic:"rig"}`, `"print"`, `"materials"`, `"sculpt"`, `"export"`, …) only when the task needs it.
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
| A product shot | `build` → `look {render:"good"}` (`scene` for sky, lights in lumens or lux; `meter` reads the light, below) | the PNG render; `export {format:"exr"}` for compositing |
| A video or promo | `build` (+ `# --- rig` clip, or a turntable) → `export {format:"mp4"}` (`webm`/`mov` keep transparency); `help {topic:"video"}` | MP4; watch it before you say done |
| A video or web page made in code | `build` (+ rig) → `export {format:"video-kit"}` (works offline; the result shows a contact sheet of the shots) → edit `kit.js` → `node render.mjs` | zip: GLB, studio look, shots and paths, three.js page, frame renderer |
| A short animated story | 2D character (below) → `import {file, as:"background"}` → `build` with `# --- story` (`help {topic:"story"}`) | `export {format:"mp4"}`: a project with a story exports the story |
| Music or sound effects | `build` with `# --- sound` (`help {topic:"sound"}`) → `look {view:"sound"}` | `export {format:"wav"}`; videos and `preset:"game"` carry it |
| A building or game level checked | `world {action:"building", level:{kit:"house"}}` (or a town): rooms, doors and reach, info only; `world {action:"level"}` for a level | the check's words and picture |
| A painted look: eyes, a logo, a gradient | `build` with `# --- paint` (below) | baked into one texture: `glb`, renders, AR, `preset:"game"` |
| A 3D game asset | `build` (or `world` for rocks, kits, towns) → `look {style:"wireframe"}`; `projects {action:"game", name:"<folder>"}` keeps a Godot, Unity or Blender folder updated on every change (reload plugins included) | `export {preset:"game", target:"godot"\|"unity"\|"unreal"}`: GLB with LODs and collision hulls |
| A 2D game sprite stack | `build` (chunky shapes read best) → `export {format:"sprite-stack"}` | PNG strip of Z-slices + JSON manifest |
| A moving 3D mechanism | `build` with `# --- rig` (`help {topic:"rig"}`), `lint(swept_collision=true)` | `glb-anim`, or `mp4` to show it |
| A 3D character or creature | `build` with `# --- character` (`help {topic:"character"}`): bones, `kit(…)` parts, `thickness(…)` knobs | `glb-anim`; `preset:"game"` |
| A robot | `build` + `# --- rig` | `export {preset:"robot"}`: URDF + MJCF + meshes |
| A 2D character | `import {file, as:"art"}` (SVG) → rig stage (`help {topic:"rig2d"}`) | `sprites`, `anim-svg` or `spine` |
| Laser or CNC parts | `build` (or `import` a DXF/SVG) → `print {process:"cnc"}` for milled parts | `dxf`/`svg`/`pdf` outlines; `drawing-pdf` with dimensions |
| A CAD hand-off | `build` → `look {part}` (measures holes with their arc: a teardrop or D-hole is a bore of 270° or more; walls) | `step` (mesh), `step-exact` (Pro; keeps true curves, below), `drawing-pdf` |
| AR on a phone | `build` | `export {preset:"ar"}`: USDZ |
| Film or VFX | `build` (+ rig) | `export {format:"usda"}` |
| A link to show it | `projects {action:"share"}` | a page with Play (balls, up to 3 lights all the way round, a dark/light/white background, clips, dragging jointed parts); a public page also gives an embed snippet (`?mark=0` drops the watermark on Pro/Teams) |

## Build in small steps

- One meaningful step per `build`: "base", "holes", "lid". Names persist between steps, so later steps reuse earlier numbers and parts.
- Put the sizes at the top as named numbers (`w = 40`), or `w = param("Width", 40, min=20, max=200, step=1, unit="mm")` for a label and range: both become sliders in the studio. `history {action:"show"}` lists the parameters; `history {action:"edit", tag:"w", code:"55"}` sets one and replays the later steps (one `undo` takes it back; out of range is refused).
- **Name every part.** Every top-level mesh variable becomes a visible part; give helpers and cutters a leading `_` (`_hole = cyl(...)`). Separate parts (`lid`, `body`) keep multi-colour prints and per-part exports possible.
- `at=` is a primitive's centre; `z0=` puts its base at that height. Stand printed parts on the bed (`z0=0`).
- A failed build changes nothing: read the error and fix the code. An error ending in `; fix: <line>` gives a corrected line that builds (`cube` → `box`): use it. `history {action:"undo"}` removes a step; `history {action:"checkpoint"}` before a risky change, `rollback` to return; `history {action:"edit", tag:"2", code}` rewrites an earlier step and replays the rest.
- Don't model what Zolid has: `use("std")` for screws, nuts, inserts and bearings (`help {topic:"std"}`); `template(…)` (above); saved parts through `projects {action:"parts"}` (each with a picture; `part-insert {name, version}` picks an older one; `help {topic:"parts"}`); rocks, buildings and towns with the `world` tool; creature kits (also in the studio's Library) as `kit(…)` lines in a character (below).
- Lettering: `text3d` / `text_arc` on flat faces; on a curved or tapered part (mug, cup, lampshade, bottle, ball, inside a ring) `mug = mug | text_on("TEXT", at=(x, y, z), size=, depth=, mode="emboss"|"deboss")`; `separate=true` gives the lettering alone as its own part, for its own colour.
- Picture shapes (`import {file, as:"inflate"|"lithophane"|"relief"}`): `import {ref:"<part>", fit, depth}` without a file re-makes one with new numbers.
- Bending: `deform("curve", path=bezier([...]))` lays a part along a path.
- Sculpts: surface detail with `detail("skin"|"scales"|"rock")` (`help {topic:"sculpt"}`).

## Materials and colour

- Use the material library by name: `help {query:"oak"}` (or `"brushed metal"`) gives ids for `mat("…")`, with the filament each prints with. `help {topic:"materials"}` covers paint and multi-colour printing.
- `color(r, g, b)` per part for simple colours; each coloured part maps to a filament slot in a print-ready 3MF.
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

- `look` renders four views and the summary; `look {view:"front"}`, `{part:"lid"}` (measures walls, holes, flat faces), `{focus:["face","eyes"]}`. `look {render:"draft"}` is a quick photoreal shot; `good`/`best` are saved as the project's render.
- `look {render, camera:{eye, target}}` renders from any point; `look {details:true}` lists every part and problem. After the first look, later looks list only what changed.
- Critique previews: `look {style:"section"}` cuts through the middle (walls, cavities), `"wire"` shows clay with feature edges, `"scale"` adds rulers in model units.
- Lighting: `look {render, meter:{at:"lid", facing:"camera"}}` reads lux from each light, their ratio and the exposure; set lights with `lumens` (area, point) or `lux` (sun) in `scene.lights`, meter, adjust (`help {topic:"export"}`).

## Printing

- `print {action:"check", printer:"a1 mini", material:"PETG"}` runs nine printability checks and says what to fix, with positions.
- `print {action:"orient"}` recommends a better pose; `apply:true` makes it one undoable step.
- Bigger than the bed: `print {action:"split", printer}` cuts it into pieces that fit, with dowel pins and lettered seams (walls too thin for pins get flat keys), as one undoable step (Pipe's `section(part, z, outline=true)` gives a cut's loops).
- Write the slicer file with `export {format:"3mf", print:true, printer, material}`.
- Threads: see help; at least a 3 mm pitch for a 1 mm deep thread on a 0.4 mm nozzle; a socket is the same thread plus the fit, a whole number of pitches away.

## Motion

- A `# --- rig` section in `build` code adds joints and clips (`help {topic:"rig"}`). Add `lint(swept_collision=true)` to a clip; the summary lists collisions and motion problems.
- 3D characters (`help {topic:"character"}`): a `# --- character` section makes a sculpted body skinned to a bone list, walking. Creature parts go on bones with `kit("<kit>", bone=, size=, color=)` lines (head, horns, ears, hand, paw, hoof, tail, wings; `head` goes first, it cuts the dome away); a character's sculpt ends on `clay = body`.
- Sound: a `# --- sound` section is the project's song (`help {topic:"sound"}`); its `effects` play on a rig's `event("name", at=<seconds>)` in clip videos, the studio and game exports.
- 2D characters (`help {topic:"rig2d"}`): `import {file, as:"art"}` keeps an SVG with the project; a rig stage loads it with `load_svg("hero.svg")` and its shape ids are the parts. The SVG is text (`~/Zolid/<project>/assets/hero.svg`): edit it yourself for small changes (recolour a part's fill, nudge or redraw a path, rename ids to match the rig); ask the image model again for a new pose, style or character; suggest a vector editor for detailed drawing. Keep the part ids the rig names stable. Write the edited SVG to a file with the same name somewhere else (not over the kept copy) and import it again with `as:"art"`: the same name replaces the kept art and rebuilds the rig (no new step; if the rig fails with it, nothing changes).
- 2D characters drawn with AI, on the user's own Gemini key (`help {topic:"picture-ai"}`; about $0.10 each, billed by Google: say the cost first). `import {project:"pip", imagine:{recipe:"character", name:"pip", prompt:"a fox knight with a red cape"}}` draws the character on Zolid's template (fixed part ids) and builds its standard rig in one call: walk and idle. One character per project; for a cast, make each one in its own project with `images:["<the first one's PNG>"]` so they share a style. Then, in its project, `import {imagine:{recipe:"variant", name:"angry", prompt:"an angry face", parts:"face"}}` adds an expression as the clip `angry` (leave `parts` out for an outfit). Look at the frames the result shows. No key saved: the tool answers with the one command for the user to run in their own terminal; never ask them to paste a key into the chat.

## Export

- `export {format}`: `stl`, `3mf`, `glb`, `obj`, `step` (mesh), `step-exact` (Pro), `dxf`/`svg`/`pdf` outlines, `drawing`/`drawing-pdf`, `urdf`/`mjcf`/`glb-anim` for a rig, `mp4`/`webm`/`mov` video, `wav` sound, `video-kit`, `usda`, `exr`, `sprite-stack`, `pipe`. Or `preset`: `game` (`target` unity/unreal/godot), `ar`, `robot`. Files go to `~/Zolid/<project>/exports/`; `help {topic:"export"}` has every option.
- Without `part`, every part is in the file.
- Exact STEP keeps true curves: `circle`/`rect`/`slot`/`bezier`/`nurbs` outlines and `text3d`/`text_arc` lettering; `loft` (hollow `thickness=` ones too), `sweep` (on the true spline along a `bezier`/`nurbs` path) and `thread` (a true helix) are exact too; revolved circles and rounded outlines use the built-in writer (true spheres and tori). Sculpts, imports and freeform edits are not exact: the error names the step; offer `step` (mesh).

## Community (signed in)

- `projects {action:"collect", name}` adds a public model to a collection; `projects {action:"remix", name:<share link>}` copies someone's public model, and its page credits the original; the user's models and collections are on their author page (`/u/<handle>`).
- `projects {action:"challenge", name}` enters a design challenge: ask the user first. `projects {action:"vote", name}` lists the entries: ask the user which ones to vote for, then add `project:<entry link>`.

## Before you say it's done

Use the `check-work` skill: look from at least two views, read the reference score, run the print check for prints, read the rig lint, then tell the user what you checked.

## Bugs and ideas: the report tool

When a Zolid error says the `report` tool can file it, or the user wants something Zolid can't do: call `report {kind:"bug"|"idea", title, body}` (files nothing; returns the draft), **show the user the draft and ask** whether to file it on github.com/Ashes47/zolid-mcp from their GitHub account. Only after they say yes, repeat it with `confirm:true`. Include project code only if they agree.

Docs: https://zolid.dev/docs/agent-tools · recipes: https://zolid.dev/docs/recipes

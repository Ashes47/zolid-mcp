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

## Pick the route: goal → tools → output

Use only the stages the goal needs. Every route starts with `build` steps and ends with the `check-work` skill.

| The user wants | Tools, in order | Output (in `~/Zolid/<project>/exports/`) |
|---|---|---|
| A part to 3D print | `build` (`units("mm")`, `z0=0`) → `print {action:"check"}` → `print {action:"orient", apply:true}` if asked | `export {format:"3mf", print:true, printer, material}`: a print-ready 3MF |
| A model from pictures | `import {file, ref:"front"}` (one per view) → `build` → `look` (read `Reference match`) | any format below |
| A product shot | `build` → `look {render:"good"}` (`scene` for sky, lights) | the PNG render; `export {format:"exr"}` for compositing |
| A video or promo | `build` (+ `# --- rig` clip, or a turntable) → `export {format:"mp4"}` (`webm`/`mov` keep transparency) | MP4; watch it before you say done |
| A 3D game asset | `build` (or `world` for rocks, kits, towns) → `look {style:"wireframe"}` | `export {preset:"game", target:"godot"\|"unity"\|"unreal"}`: GLB with LODs and collision hulls |
| A 2D game sprite stack | `build` (chunky shapes read best) → `export {format:"sprite-stack"}` | PNG strip of Z-slices + JSON manifest |
| A moving 3D mechanism or character | `build` with `# --- rig` (`help {topic:"rig"}`), `lint(swept_collision=true)` | `glb-anim`, or `mp4` to show it |
| A robot | `build` + `# --- rig` | `export {preset:"robot"}`: URDF + MJCF + meshes |
| A 2D character | `import {file, as:"art"}` (SVG) → rig stage (`help {topic:"rig2d"}`) | `sprites`, `anim-svg` or `spine` |
| Laser or CNC parts | `build` (or `import` a DXF/SVG) → `print {process:"cnc"}` for milled parts | `dxf`/`svg`/`pdf` outlines; `drawing-pdf` with dimensions |
| A CAD hand-off | `build` → `look {part}` (measures holes, walls) | `step` (mesh), `step-exact` (Pro), `drawing-pdf` |
| AR on a phone | `build` | `export {preset:"ar"}`: USDZ |
| Film or VFX | `build` (+ rig) | `export {format:"usda"}` |

## Build in small steps

- One meaningful step per `build`: "base", "holes", "lid". Names persist between steps, so later steps reuse earlier numbers and parts.
- Put the sizes at the top as named numbers, so resizing is one edit.
- **Name every part.** Every top-level mesh variable becomes a visible part; give helpers and cutters a leading `_` (`_hole = cyl(...)`). Separate parts (`lid`, `body`) keep multi-colour prints and per-part exports possible.
- `at=` is a primitive's centre; `z0=` puts its base at that height. Stand printed parts on the bed (`z0=0`).
- A failed build changes nothing: read the error and fix the code. `history {action:"undo"}` removes a step; `history {action:"checkpoint"}` before a risky change, `rollback` to return; `history {action:"edit", tag:"2", code}` rewrites an earlier step and replays the rest.
- Rocks, buildings and towns: use the `world` tool instead of modelling them.

## Materials and colour

- Use the material library by name: `help {query:"oak"}` (or `"brushed metal"`) gives ids for `mat("…")`, with the filament each prints with. `help {topic:"materials"}` covers paint and multi-colour printing.
- `color(r, g, b)` per part for simple colours; each coloured part maps to a filament slot in a print-ready 3MF.

## Reference pictures

1. `import {file:"/abs/path/front.png", ref:"front"}` (also `back`, `left`, `right`, `top`, `bottom`): a square-on picture on a plain background, one subject. Not a step; the model is unchanged.
2. Build the overall block at the size you know; pictures carry proportions, not millimetres.
3. `look` scores the model against each picture (`Reference match 91% (lowest 84%)`) and says where material is missing or extra. Compare against the outline hull's score, not 100%; disagreement lines cap it. Fix the biggest differences, look again.

## Look

- `look` renders four views and the summary; `look {view:"front"}`, `{part:"lid"}` (measures walls, holes, flat faces), `{focus:["face","eyes"]}`. `look {render:"draft"}` is a quick photoreal shot; `good`/`best` are saved as the project's render.
- `look {render, camera:{eye, target}}` renders from any point; `look {details:true}` lists every part and problem. After the first look, later looks list only what changed.

## Printing

- `print {action:"check", printer:"a1 mini", material:"PETG"}` runs nine printability checks and says what to fix, with positions.
- `print {action:"orient"}` recommends a better pose; `apply:true` makes it one undoable step.
- Write the slicer file with `export {format:"3mf", print:true, printer, material}`.
- Threads: see help; at least a 3 mm pitch for a 1 mm deep thread on a 0.4 mm nozzle; a socket is the same thread plus the fit, a whole number of pitches away.

## Motion

- A `# --- rig` section in `build` code adds joints and clips (`help {topic:"rig"}`). Add `lint(swept_collision=true)` to a clip; the summary lists collisions and motion problems.
- 2D characters (`help {topic:"rig2d"}`): `import {file, as:"art"}` keeps an SVG with the project; a rig stage loads it with `load_svg("hero.svg")` and its shape ids are the parts. The SVG is text (`~/Zolid/<project>/assets/hero.svg`): edit it yourself for small changes (recolour a part's fill, nudge or redraw a path, rename ids to match the rig); ask the image model again for a new pose, style or character; suggest a vector editor for detailed drawing. Keep the part ids the rig names stable. Write the edited SVG to a file with the same name somewhere else (not over the kept copy) and import it again with `as:"art"`: the same name replaces the kept art and rebuilds the rig (no new step; if the rig fails with it, nothing changes).
- 2D characters drawn with AI, on the user's own Gemini key (`help {topic:"picture-ai"}`; about $0.10 each, billed by Google: say the cost first). `import {project:"pip", imagine:{recipe:"character", name:"pip", prompt:"a fox knight with a red cape"}}` draws the character on Zolid's template (fixed part ids) and builds its standard rig in one call: walk and idle. One character per project; for a cast, make each one in its own project with `images:["<the first one's PNG>"]` so they share a style. Then, in its project, `import {imagine:{recipe:"variant", name:"angry", prompt:"an angry face", parts:"face"}}` adds an expression as the clip `angry` (leave `parts` out for an outfit). Look at the frames the result shows. No key saved: the tool answers with the one command for the user to run in their own terminal; never ask them to paste a key into the chat.

## Export

- `export {format}`: `stl`, `3mf`, `glb`, `obj`, `step` (mesh), `step-exact` (Pro), `dxf`/`svg`/`pdf` outlines, `drawing`/`drawing-pdf`, `urdf`/`mjcf`/`glb-anim` for a rig, `mp4` video, `pipe`. Or `preset`: `game` (`target` unity/unreal/godot), `ar`, `robot`. Files go to `~/Zolid/<project>/exports/`.
- Without `part`, every part is in the file.

## Before you say it's done

Use the `check-work` skill: look from at least two views, read the reference score, run the print check for prints, read the rig lint, then tell the user what you checked.

## Bugs and ideas: the report tool

When a Zolid error says the `report` tool can file it, or the user wants something Zolid can't do: call `report {kind:"bug"|"idea", title, body}` (files nothing; returns the draft), **show the user the draft and ask** whether to file it on github.com/Ashes47/zolid-mcp from their GitHub account. Only after they say yes, repeat it with `confirm:true`. Include project code only if they agree.

Docs: https://zolid.dev/docs/agent-tools · recipes: https://zolid.dev/docs/recipes

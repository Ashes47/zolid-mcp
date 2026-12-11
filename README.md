<div align="center">

<a href="https://zolid.dev"><img src="https://zolid.dev/favicon.svg" width="72" alt="Zolid"></a>

# Zolid

### Your AI agent's 3D studio.
**Free · local · no sign-up.**

Describe what you want. Your agent builds it, step by step, on your own machine.<br>
Real 3D for the web, games, printing and robots.

[![npm](https://img.shields.io/npm/v/zolid-mcp?color=8f6dff&label=zolid-mcp)](https://www.npmjs.com/package/zolid-mcp)
[![downloads](https://img.shields.io/npm/dm/zolid-mcp?color=8f6dff)](https://www.npmjs.com/package/zolid-mcp)
[![docs](https://img.shields.io/badge/docs-zolid.dev-8f6dff)](https://zolid.dev/docs)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/ashes47/zolid-mcp)
[![Zolid on Glama](https://glama.ai/mcp/servers/Ashes47/zolid-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Ashes47/zolid-mcp)

<a href="https://mcprush.com/zolid/zolid-mcp"><img width="304" height="160" src="https://mcprush.com/badge/zolid-mcp/card.svg" alt="Zolid MCP server on mcprush" loading="lazy"></a>

[Website](https://zolid.dev) · [Docs](https://zolid.dev/docs) · [Gallery](https://zolid.dev/gallery) · [Studio](https://zolid.dev/app)

<a href="https://zolid.dev">
  <picture>
    <source srcset="https://zolid.dev/media/readme-loop-bb3f5203.webp" type="image/webp">
    <img src="https://zolid.dev/media/readme-loop-9f0c25a2.gif" width="800" alt="An agent is asked for a robot arm with 4 joints; Zolid builds it part by part, then runs its joint tour">
  </picture>
</a>

</div>

## Quick start

**Claude Code**

```sh
claude mcp add -s user zolid -- npx -y zolid-mcp@latest
```

Or **install as a Claude Code plugin**, in a Claude Code session:

```text
/plugin marketplace add Ashes47/zolid-mcp
/plugin install zolid@zolid
```

The plugin adds the same server, plus `/zolid` (your projects and the live view) and four skills: modeling well with Zolid, checking the work (views, reference score, print check, rig collisions, sound) before saying it's done, picture AI on your own Gemini key, and explaining how a machine works by building it as moving parts in Zolid and turning them into a three.js explainer page (instrument panels with live numbers, subsystems, labels that follow the parts, X-ray, an explode, a camera tour, sound; an embed snippet, or a video of the tour when asked). The plugin starts zolid-mcp with `--from=plugin`: the first time it runs on a computer, its anonymous usage counts say once that it came from the plugin (no id).

**Just the skills, for any agent** (Claude Code, Cursor, Codex and others that read agent skills), next to the MCP server above:

```sh
npx skills add zolid.dev
```

The skills are also served raw at `https://zolid.dev/.well-known/agent-skills/<name>/SKILL.md` (index: `/.well-known/agent-skills/index.json`). Each skill has behaviour and trigger tests in its `evals/` folder; `node scripts/validate-skills.mjs` checks them (see `plugins/zolid/skills/VALIDATION.md`).

Then ask: *"Make me a low-poly treasure chest with a lid that opens."* Your agent shows a **Watch live** link; open it and watch it build.

<details>
<summary><b>Cursor, Claude Desktop, Codex and other agents</b></summary>

**Cursor:** `~/.cursor/mcp.json`

```json
{ "mcpServers": { "zolid": { "command": "npx", "args": ["-y", "zolid-mcp@latest"] } } }
```

**Claude Desktop:** the same block in `claude_desktop_config.json`, then restart the app.

**Codex**

```sh
codex mcp add zolid -- npx -y zolid-mcp@latest
```

**Any MCP client** that starts stdio servers: command `npx`, args `-y zolid-mcp@latest`.

You need [Node.js](https://nodejs.org) 20 or newer. More: [Connect your agent](https://zolid.dev/docs/connect-your-agent).

</details>

## Made by agents with Zolid

<table>
  <tr>
    <td align="center"><a href="https://zolid.dev/p/desktop-robot-arm"><img src="https://zolid.dev/api/thumbs/desktop-robot-arm.png" width="200" alt="Desktop robot arm"></a><br><sub>Robot arm · 4 joints</sub></td>
    <td align="center"><a href="https://zolid.dev/p/hinged-desk-lamp"><img src="https://zolid.dev/api/thumbs/hinged-desk-lamp.png" width="200" alt="Hinged desk lamp"></a><br><sub>Desk lamp · it moves</sub></td>
    <td align="center"><a href="https://zolid.dev/p/creature-head"><img src="https://zolid.dev/api/thumbs/creature-head.png" width="200" alt="Creature head"></a><br><sub>Creature · sculpted</sub></td>
    <td align="center"><a href="https://zolid.dev/p/clockwork-orrery"><img src="https://zolid.dev/api/thumbs/clockwork-orrery.png" width="200" alt="Clockwork orrery"></a><br><sub>Orrery · geared</sub></td>
  </tr>
  <tr>
    <td align="center"><a href="https://zolid.dev/p/castle-gate-diorama"><img src="https://zolid.dev/api/thumbs/castle-gate-diorama.png" width="200" alt="Castle gate diorama"></a><br><sub>Game diorama</sub></td>
    <td align="center"><a href="https://zolid.dev/p/fox-bust"><img src="https://zolid.dev/api/thumbs/fox-bust.png" width="200" alt="Fox bust"></a><br><sub>Fox · by an agent</sub></td>
    <td align="center"><a href="https://zolid.dev/p/planetary-gear-demo"><img src="https://zolid.dev/api/thumbs/planetary-gear-demo.png" width="200" alt="Planetary gears"></a><br><sub>Planetary gears</sub></td>
    <td align="center"><a href="https://zolid.dev/p/dragon-egg"><img src="https://zolid.dev/api/thumbs/dragon-egg.png" width="200" alt="Dragon egg"></a><br><sub>Dragon egg</sub></td>
  </tr>
</table>

<p align="center"><sub>Click any model to spin it in 3D. More in the <a href="https://zolid.dev/gallery">gallery</a>.</sub></p>

## What you can make

| For | You get |
|---|---|
| **The web** | GLB with real materials and textures, painted decals, gradients and brush strokes baked into the texture, path-traced renders with your own lighting (a physical sky with clouds at any time of day, HDRI, lights in lumens and lux, a light meter, fog, worn or dusty surfaces, logos printed as decals, a backdrop colour or a transparent background) as square, wide or tall PNGs, MP4 turntables for product pages, AR on iPhone, iPad and Android |
| **Games** | GLB with animated rigs, collision hulls (or exact mesh colliders) and LODs for Unity, Unreal and Godot, named markers for spawn points and seats, sound effects as WAV files (looping ones too), ready-made rocks and buildings, terrain with heightmaps and splat maps, trees with LODs and wind, whole biome worlds with GPU-instanced plants, Mixamo animations in and characters rigged by Mixamo back, 2D tiles and backgrounds as PNGs at their own pixels, and **2D characters** as sprite sheets (with pivot and feet) or Spine |
| **3D printing** | STL and print-ready 3MF (multi-colour the way Bambu Studio, OrcaSlicer or PrusaSlicer reads it), nine printability checks for 35 printers, auto-orient, a print layout kept apart from the model, printable terrain blocks (real places too), trees without supports and dioramas |
| **Robots** | URDF and MJCF with joints that really move |
| **CAD and CNC** | STEP, parametric sizes as sliders, technical drawings with real fits (ISO 286), laser and CNC outlines |
| **Film and VFX tools** | USD for Houdini, Maya, Blender and Omniverse |
| **Video** | Motion clips and camera moves as MP4 in seconds (real time, soft shadows and reflections), path-traced when you want photoreal, under a studio or a physical sky, turntables, music and sound effects, all rendered on your machine |

## How it works

```mermaid
flowchart LR
  A["You: 'make me a robot arm'"] --> B["Your agent<br>(Claude Code, Cursor, Codex…)"]
  B -- "writes Pipe, Zolid's 3D language" --> C["zolid-mcp<br>3D engine on your machine"]
  C -- "every step, live" --> D["Live view<br>in your browser"]
  C --> E["Files: GLB · STL · 3MF · STEP · OBJ · USD<br>URDF · MJCF · SVG · DXF · PDF<br>MP4 · EXR · sprites · Spine"]
```

Your agent writes **Pipe**, a small, readable 3D language it learns from Zolid's `help` guides. zolid-mcp builds each step with a real 3D engine, checks it (watertight, printable, collisions), and shows it live in your browser. Every step is kept, so you can say *"make the walls 2 mm thicker"* and only that changes.

## Local by design

- **Runs on your device.** The 3D engine runs inside zolid-mcp. Your models stay in plain folders in `~/Zolid/`.
- **Nothing uploaded.** Signed out (the default), your models never leave your machine. zolid-mcp sends only anonymous usage counts (tool calls, export formats, error kinds; never code, models, names or paths), and `npx -y zolid-mcp@latest telemetry off` stops them. It only downloads engine modules the first time a feature needs one, each checked against its sha256.
- **No sign-up.** No account, no API key, no limits. An optional free account syncs projects between your machines and gives share links.
- **Works offline** once a feature has been used.

## Try asking

- *"A glossy 3D version of our logo as a GLB for the landing page, plus a 1080p turntable video."*
- *"A low-poly treasure chest with a lid that opens, game-ready for Godot."*
- *"A two-finger gripper with real joints; export it for ROS."*
- *"A phone stand at 65° with a cable slot, checked for my Bambu A1 mini."*
- *"Sculpt a little dragon head and render it on a walnut plinth."*

More: [prompting tips](https://zolid.dev/docs/agent-tools#prompting-tips) and [recipes](https://zolid.dev/docs/recipes).

## No agent? Use the studio

[zolid.dev/app](https://zolid.dev/app) is the same studio in your browser: free, local, no sign-up. Write Pipe yourself, import files, sculpt, rig, print-check and render.

## FAQ

**Is it really free?** Yes. Everything that runs on your device is free, with no limits. [Pro](https://zolid.dev/pricing) adds exact STEP for CAD/CAM, unlimited private projects in your account, private links and more storage.

**Which agents work?** Any MCP client that can start a local server: Claude Code, Cursor, Claude Desktop, Codex and more. Hosted chats that can't run programs on your computer can use the [studio](https://zolid.dev/app) instead.

**Is it open source?** No. zolid-mcp is free to use, including commercially, and the models you make are yours. This repository holds the docs pointer and the issue tracker.

**Where do I report a bug or ask for something?** [Open an issue](../../issues) here, or just ask your agent: zolid-mcp's `report` tool drafts the issue, shows it to you and files it from your own GitHub account once you say yes.

---

<div align="center"><sub><a href="https://zolid.dev">zolid.dev</a> · <a href="https://www.npmjs.com/package/zolid-mcp">npm</a> · <a href="https://zolid.dev/docs">docs</a> · <a href="https://zolid.dev/terms">terms</a> · <a href="https://zolid.dev/privacy">privacy</a></sub></div>

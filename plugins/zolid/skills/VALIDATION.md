# Skill validation log

Newest first. Each entry says which skill files were checked (SHA-256 of each SKILL.md), what ran, and what did not.

How to check: `node scripts/validate-skills.mjs` (no dependencies). It checks each skill's front matter (name = folder, a description of at most 1024 characters), that every tool, help topic and export format a skill or eval names exists in zolid-mcp, no em dashes, `evals/evals.json` (behaviour: prompt, expected output, expectations) for every skill, and `evals/trigger-evals.json` (at least 3 queries that should and 3 that should not load the skill) for every skill the model picks itself. Behaviour evals are run by hand in a fresh agent session with zolid-mcp connected: give the prompt, then grade each expectation as met or not, and add an entry here.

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

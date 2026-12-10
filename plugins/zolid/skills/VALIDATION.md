# Skill validation log

Newest first. Each entry says which skill files were checked (SHA-256 of each SKILL.md), what ran, and what did not.

How to check: `node scripts/validate-skills.mjs` (no dependencies). It checks each skill's front matter (name = folder, a description of at most 1024 characters), that every tool, help topic and export format a skill or eval names exists in zolid-mcp, no em dashes, `evals/evals.json` (behaviour: prompt, expected output, expectations) for every skill, and `evals/trigger-evals.json` (at least 3 queries that should and 3 that should not load the skill) for every skill the model picks itself. Behaviour evals are run by hand in a fresh agent session with zolid-mcp connected: give the prompt, then grade each expectation as met or not, and add an entry here.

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

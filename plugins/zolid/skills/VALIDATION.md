# Skill validation log

Newest first. Each entry says which skill files were checked (SHA-256 of each SKILL.md), what ran, and what did not.

How to check: `node scripts/validate-skills.mjs` (no dependencies). It checks each skill's front matter (name = folder, a description of at most 1024 characters), that every tool, help topic and export format a skill or eval names exists in zolid-mcp, no em dashes, `evals/evals.json` (behaviour: prompt, expected output, expectations) for every skill, and `evals/trigger-evals.json` (at least 3 queries that should and 3 that should not load the skill) for every skill the model picks itself. Behaviour evals are run by hand in a fresh agent session with zolid-mcp connected: give the prompt, then grade each expectation as met or not, and add an entry here.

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

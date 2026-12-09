---
name: check-work
description: Check a Zolid model before saying it is done, or before exporting, printing or filming it. Use whenever you are about to tell the user a Zolid model is finished.
---

# Check your work before you say it's done

Run this checklist on the Zolid model BEFORE you tell the user it is done, and before you `export` it, print it or film it (`export {format:"mp4"}`).

1. **Look.** Call `look` (the default `quad` shows four views) and at least one more view that shows what matters (`front`, `top`, `iso`, or `{part}` for one part). Compare with what the user asked for: every part present, the right shape, size and proportions, nothing floating or sunk. Read the summary's `Problems` line; `look {details:true}` lists them all.
2. **Reference pictures.** If the project has any (added with `import {file, ref:"front"}`), read `look`'s `Reference match` score and the lines that say where material is missing or extra. Compare against the outline hull's score, not 100%; disagreement lines cap it. Fix the big differences and look again.
3. **Printing.** If the model is meant to be 3D printed, run `print {action:"check"}` with the user's printer and material. Fix the failures. If it says `Printable once laid out flat`, run `print {action:"orient", apply:true}`. Any failure or warning you can't fix: say plainly which remain.
4. **Rigs.** If the project has a `# --- rig` section, read the rig lines of the build summary: collisions (`'lid' hits 'post' in 6 of 20 intervals`) and motion problems. Use `lint(swept_collision=true)` on the clip so collisions are checked. Fix them, or say which remain.
5. **Only then say done**, and list what you checked: the views you looked at, the match score, the print verdict, the rig lint. Name anything left unfixed.

Each fix is one more `build` step; `history {action:"undo"}` takes back one that made things worse.

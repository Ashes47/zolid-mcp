---
name: check-work
description: Check a Zolid model before saying it is done, or before exporting, printing or filming it. Use whenever you are about to tell the user a Zolid model is finished.
---

# Check your work before you say it's done

Run these gates on the Zolid model BEFORE you tell the user it is done, and before you `export` it, print it or film it. Each gate is a number you read, not an impression. A gate that fails is fixed with one more `build` step (`history {action:"undo"}` takes back one that made things worse), or named to the user as left unfixed.

## The gates

| Gate | Read it from | Passes when |
|---|---|---|
| 1. It looks right | `look` (four views) and one more view that shows what matters (`front`, `top`, `{part}`; `style:"section"` for walls and cavities, `"scale"` for rulers) | every asked-for part is there, with the asked sizes on the `Size` line (± 1%) |
| 2. Nothing floats | the summary's `Size … · base z …` and its `Problems` line | `base z` is 0 (within 0.01 mm) for anything that stands on a floor or a print bed, and `Problems` lists no floating part |
| 3. No problems hidden | `look {details:true}` | every `Problems` line is fixed, or is on purpose, marked with `intended("overlap")` (or the check's name) and you can say why |
| 4. Matches the pictures | `look`'s `Reference match`, each build's `Reference outline` line, or the match a sculpt or character build ends with (only with reference pictures) | within 5 points of the outline hull's score, no `missing` or `extra` line on a big area; no gain in 3 builds that change the outlines: `look {}` for the difference sheet, or change approach; the cut-out each import shows holds the whole subject and none of its background (else `import {ref, clean:false}`) |
| 5. Prints | `print {action:"check", printer, material}` (only for prints) | 0 failures; warnings fixed or named (thin walls give the thinnest measured, collisions say where); `Printable once laid out flat` → `print {action:"orient", apply:true}`; bigger than the bed → `print {action:"split", printer}`, then check again; with a print layout (`print {action:"arrange"}`) the check reads the layout and says when the model has changed since; a multi-colour 3MF is made for the `printer` the user slices on (Prusa: painted for PrusaSlicer; others: a volume per filament) |
| 6. Moving parts clear each other | the rig lines of the build summary (every clip is checked, each line names its clip), with `lint(swept_collision=true)`; `look {t, clip}` shows a pose at any moment (`part` says where it is then, in words); `rig | joint_ranges()` the range each joint really has | 0 colliding intervals over every clip (`'lid' hits 'post' in 0 of 20 intervals`), and `clearance(a, b) >= 0.2` (mm, print-in-place) at rest; each collision's `Fix:` applied as given (keep the joint short of its value, or the `cut(box(...))` line in the model step), then rebuilt; no `JOINT_SHORT_OF_KEYS` warning left unnamed |
| 7. The video plays right | the encoded file itself, after `export {format:"mp4"}` (the six frames a real-time video's result shows are a first look, not the check) | you watched it (below): the length and frame count you asked, the subject in frame from the first to the last frame, no black or frozen frames |
| 8. The sound measures right | `look {view:"sound"}` (only for a project with a `# --- sound` stage); clip videos and `export {format:"wav"}` say the same | no sample that failed to load, loudness on its target, true peak at most -1.5 dBTP, the ending not cut off, no effect more than 20 ms late, no cut off the beat; effect files levelled (the wav export lists each effect's level) |
| 9. The file holds what you meant | `look {file:"exports/<name>"}` after each export | the parts, triangles, materials, clips, hulls, markers and size in metres you expect (a GLB); the triangles and size (STL, OBJ, 3MF); the picture itself, its size and alpha (PNG, SVG); the length and peak (WAV) |

## Watch the video before you say it is done

A video is only checked once you have looked at the encoded file, not the build that made it. With ffmpeg on the machine:

```sh
ffprobe -v error -show_entries format=duration:stream=nb_frames,width,height -of compact <file>.mp4
ffmpeg -v error -i <file>.mp4 -vf "fps=2,scale=320:-1,tile=4x3" -frames:v 1 <file>-sheet.png
```

Read the contact sheet picture. Check the first and last frames too (`-ss 0` and `-sseof -0.1` with `-frames:v 1`): a loop should end where it began.

## Sound: numbers, then the person's ears

Fix what the sound check measures (gate 8) yourself. Taste is the person's: offer 2 or 3 versions that differ on purpose (a longer build, a slower tempo), say how they differ in numbers, and let them pick by ear. Never claim it "sounds good".

## Pitfalls: the rule, then what you see when it is broken

- **Stand parts on the ground with `z0=0`.** Broken: `base z` is not 0, the part hovers in the `front` view, the print check fails Bed adhesion.
- **`at=` is a centre; `rot()` turns about the origin.** Rotate first, then `move`: `box(…) | rot(z=30) | move(40, 0, 0)`. Broken: a part jumps away from where it should be, or the summary lists it as floating.
- **Name helpers with a leading `_`.** Broken: a cutter shows up as a visible part and in exports.
- **Give moving parts a gap.** 0.2 mm or more on a printed hinge, more on a looser printer. Broken: the rig lint lists hits, the printed joint is fused.
- **Check collisions on every clip.** `lint(swept_collision=true)`. Broken: the rig lines say `Collisions not checked`.
- **Pictures carry proportions, not millimetres.** Build the overall size you know first. Broken: a high match score on a model at the wrong scale.
- **Film the final model.** Export the video after the last fix. Broken: the video shows an older shape than `look`.

## Then say done

Tell the user what you checked, with the numbers: the views you looked at, `base z`, the match score, the print verdict, the collision count, the video's length and frames, the loudness and true peak, what the exported file holds. Name anything left unfixed.

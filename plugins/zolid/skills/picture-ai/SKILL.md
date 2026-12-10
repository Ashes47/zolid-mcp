---
name: picture-ai
description: Use when the user wants Zolid's picture AI (Google's Nano Banana 3 on their own Gemini API key) - concept sketches, a sheet of views drawn from an idea or a photo, exact vector views, an edit or an upscale - or when a Zolid result says no Gemini key is saved.
---

# Picture AI in Zolid (the user's own Gemini key)

Zolid's picture AI is `import {imagine: {...}}`. It runs Google's Nano Banana 3 on the user's own Gemini API key: free in Zolid, Google bills the key's owner. Full guide: `help {topic:"picture-ai"}`.

## The key: never in the chat

`zolid-mcp` reads `~/.config/zolid/gemini.key` (or `GEMINI_API_KEY`) at each call. If a result says no key is saved, or Google refused it:

1. Tell the user picture AI needs their own Gemini API key, and that they can get one at https://aistudio.google.com/apikey.
2. Ask them to run this **in their own terminal** (it asks for the key without showing it, keeps it out of shell history and makes the file readable only by them):

   ```
   mkdir -p ~/.config/zolid && read -rs -p 'Gemini API key: ' k && printf '%s' "$k" > ~/.config/zolid/gemini.key && chmod 600 ~/.config/zolid/gemini.key && unset k
   ```

3. Wait for them to say it's done, then call again (no restart needed).

Never ask the user to paste a key into the chat. If they paste one anyway, don't repeat it, don't write it anywhere yourself, and suggest they make a new key, since the old one is now in the conversation. Never read, print or copy the key file, and never put the key in a command you run.

## Costs: say them first

About $0.035 a picture (1K), $0.10 for exact vector views (a layered SVG), $0.34 for an 8K upscale. Tell the user the cost before you run a call, and ask before anything above a few pictures. Each result says the cost again.

## Recipes

- **An idea → a model**: `import {imagine:{recipe:"concepts", prompt:"<idea>"}}` → show the three concepts, let the user pick → `import {imagine:{recipe:"turnaround", prompt:"concept B", images:["<concepts png>"]}, ref:"front,right,top", convention:"drafting"}` → `import {ref:"hull", fit:<mm>}` → model it properly in mm and refine (`help {topic:"pictures"}`).
- **A photo → exact CAD**: `import {imagine:{recipe:"turnaround", images:["<photo>"]}, ref:"front,right,top", convention:"drafting"}`, then the hull and a parametric rewrite.
- **Several parts**: `recipe:"parts", parts:["base","post"]`: each part in its own project, as the result says.
- **Exact sizes**: `recipe:"vector"`: read the SVG's path numbers (same units in every view) and write the Pipe with them.

Look at every sheet before you model from it (do the views agree, are holes shown?). Only original designs: no real brands or characters.

In the studio the user can do the same: Settings → Gemini API key (kept in that browser only), then **Make views with AI** in Reference pictures.

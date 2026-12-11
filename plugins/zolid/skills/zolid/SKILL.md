---
name: zolid
description: Show Zolid's status, your projects and the Watch live link, and suggest a first thing to build.
disable-model-invocation: true
---

The user ran `/zolid`. Show them where Zolid stands, briefly, using the `zolid` MCP server's tools.

1. Call `projects {action:"list"}`. Show the projects (the open one is marked `*`): name, steps, last change (signed out, projects say `local`: nothing is published). If the call fails because the `zolid` server isn't connected, say so and suggest `/mcp` to check it; Zolid needs Node.js 20 or newer.
2. **Watch live link.** `build` (and `import`) results carry a `Watch live: http://localhost:…` line the first time in a session. If one appeared earlier in this conversation, show it again as a clickable link. If not, say the link comes with the first build, and that it opens the studio on this computer, where each step appears as it lands.
3. Say in one line what Zolid is: a free, local 3D studio; models stay in `~/Zolid/`; no model is uploaded unless they sign in.
4. Suggest one first prompt that fits what you know of the user, or one of these:
   - "Make me a low-poly treasure chest with a lid that opens."
   - "A phone stand at 65° with a cable slot, checked for my Bambu A1 mini."
   - "A two-finger gripper with real joints; export it for ROS."

If the user wants to know more, call `help` (no topic) and summarise; don't build anything until they ask.

Docs: https://zolid.dev/docs/agent-tools

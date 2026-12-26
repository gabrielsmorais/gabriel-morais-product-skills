# Figma to Claude

Taking a Figma frame to working code with Claude, and knowing whether the result is right.

**Start with the short way**: [two prompts to copy](get-figma-design/PROMPTS.md#the-short-way), and no skill to install. One session builds the page, a new session checks it and fixes it, and you decide what is left.

**For more control**, there are three skills:

- [quickstart](quickstart): Claude asks and you answer. Say "Use the figma-quickstart skill", and Claude leads you through seven steps by asking: pick the frame, read, project notes, build, check the render, review, decide. You fill in no prompt. It asks before it spends Figma calls, it never edits the Figma file, and it sends nothing out without your yes. It needs `get-figma-design` installed beside it. Copy the folder as `.claude/skills/figma-quickstart`, so that the folder has the skill's name.
- [get-figma-design](get-figma-design): Claude writes down what a Figma frame says, so that you can correct it before any code. Use it when you and Claude disagree on the design or, in an existing product, when the page has to follow the drawing closely. A mockup is read, not seen: most design bugs come from a plausible misreading of a correct fetch. It has three layers: a short skill (fetch the design and its comments, write the specification), a [pitfalls file](get-figma-design/pitfalls.md) to read before you implement or review, and a [template](get-figma-design/templates/project-notes.md) for your own project's known offenders.
- [golden-screens](golden-screens): an optional extra check. It freezes approved screens as pictures and scores a build against them with a command. It is most useful for screens that must stay pixel-stable. It does not replace the reading or the review.

The skills are meant to be used with Figma's own, which say how the tools work today: [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide).

`get-figma-design` and `golden-screens` each have a `PROMPTS.md` with ready prompts to copy. The quickstart asks instead.

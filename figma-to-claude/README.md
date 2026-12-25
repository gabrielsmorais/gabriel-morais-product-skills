# Figma to Claude

One skill for taking a Figma frame to working code with Claude and knowing whether the result is right, and one optional check.

- [get-figma-design](get-figma-design): how to read a Figma frame before building or reviewing anything from it, above all inside an existing product. A mockup is read, not seen: most design bugs come from a plausible misreading of a correct fetch. It has three layers: a short skill (fetch the design and its comments, write the specification), a [pitfalls file](get-figma-design/pitfalls.md) to read before you implement or review, and a [template](get-figma-design/templates/project-notes.md) for your own project's known offenders.
- [golden-screens](golden-screens): an optional extra check. It freezes approved screens as pictures and scores a build against them with a command. It is most useful for screens that must stay pixel-stable. It does not replace the reading or the review.

They are meant to be used with Figma's own skills, which say how the tools work today: [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide).

Each skill has a `PROMPTS.md` with ready prompts to copy.

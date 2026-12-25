# Figma to Claude

Two skills for taking a Figma frame to working code with Claude, and knowing whether the result is right.

- [get-figma-design](get-figma-design): how to read a Figma frame before building or reviewing anything from it. A mockup is read, not seen: most design bugs come from a plausible misreading of a correct fetch. It covers the order of the calls, never measuring a screenshot, placeholder content, icons, states, the review bar, and notes on drawing in Figma.
- [golden-screens](golden-screens): freeze approved screens once as a reference, build one frame at a time against an entry, and score every build with a command that returns pass or fail.

They are meant to be used with Figma's own skills, which say how the tools work today: [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide).

Each skill has a `PROMPTS.md` with ready prompts to copy.

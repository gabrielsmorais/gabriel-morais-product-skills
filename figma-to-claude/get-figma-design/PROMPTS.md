Install the skill first, then copy a prompt and fill in the `<placeholders>`. A placeholder is anything in angle brackets, and each one is explained above its prompt.

To install it in Claude Code, copy the whole `get-figma-design` folder into `.claude/skills/` in your project, or into `~/.claude/skills/` for every project. Then start a new session.

You need the Figma connector, signed in to an account that can open the file. For a Figma link, right-click the frame in Figma and choose "Copy link to selection". Prompts 2 and 3 also need a browser that Claude can open.

## 1. Read one frame and write the reading down

Use it before anyone builds. `<what it is for>` is one line, such as "the checkout screen on a phone". `<where to put it>` is a file path, or "in your reply".

```text
Read one Figma frame and write down what it says, so that I can correct the reading before anyone builds. Use the get-figma-design skill. Build nothing, and do not edit the Figma file.

Frame: <Figma link to one frame>
What it is for: <what it is for>
Put the reading here: <where to put it>

1. Take every number from the structured data, never from the screenshot. Compare the positions in get_metadata with the returned code, and open instances one by one for their inner sizes.
2. Say what component each part is meant to be, and how you know.
3. Say which sizes are fixed and which follow the content. Mark placeholder text and pictures as placeholder, and name emoji that are live text.
4. Read the open comments on the frame and the resolved ones about it. Mark every disagreement with the drawing [CONFLICT], and point to those first.
5. List the states that are shown and the ones that are not.
6. Use the skill's output format. Write "none found" or "not checked" where that is true.

Leave Figma links and people's names out. End with your open questions, the one that blocks the most work first. Then stop and wait for me.
```

## 2. Build one screen inside an existing product

`<what it is for>` is the same one line. `<where the code goes>` is a folder or a page in your project. `<closest screen>` is a screen you already ship that solves a similar problem, or "none that I know".

```text
Build one screen from a Figma frame inside this product, with the components it already has. Do not edit the Figma file.

Frame: <Figma link to one frame>
What it is for: <what it is for>
Where the code goes: <where the code goes>
Closest screen we already ship: <closest screen>

1. Load Figma's figma-design-to-code skill, then get-figma-design. Read its pitfalls.md and this project's notes file, if there is one.
2. Write the reading down and show it to me before any code. If a question would change the build, stop and wait.
3. Reuse our components and tokens. Before you use one, open it and list the values it sets by itself, on your content's path. Compare each with the design.
4. Pin the design's values where you call the component. If a shared component is wrong for every screen, ask before you change it.
5. Keep what the product has today and the frame does not show, and tell me. Trace every string to where we keep it. Keep text and emoji as live text.
6. Open the result in a real browser. For the values the design cares about most, compare the computed style and measured sizes with the reading.

End with what matches, what does not and why, what you could not check, and any new line for the notes file.
```

## 3. Review a built screen against its frame

Best in a new session, or with an agent that did not build the screen. `<address>` is where the built screen opens. `<known differences>` are the ones you already accepted.

```text
Check a built screen against its Figma frame. You did not build it. Use the get-figma-design skill, its pitfalls.md and this project's notes file, if there is one. Edit nothing, in the project or in Figma.

Frame: <Figma link to one frame>
Built screen: <address>
Already accepted: <known differences, or "none">

1. Fetch the design and its comments again yourself. Do not use the builder's summary or an old reading.
2. Open the screen in a real browser, at the frame's width, rounded up to a whole number. If you have no browser, say so and give no verdict.
3. Give me a table, part by part: part, fact, expected from the design, actual from the browser, result. Cover size, spacing, radius, color, type, copy, icons and states.
4. Read actual values from the page as drawn: computed style and measured boxes. Within about a pixel, compare an export with a render at the same scale. Compare icons by their drawing, not their name.
5. Try a longer text, a shorter text and a narrower window.
6. Mark each row "match", "must fix", "negligible", "ask" or "not checked". Must fix means a designer would notice. Negligible means nobody would: give its size.

Under the table, list the must-fix rows in the order you would fix them, each with its likely cause.
```

## 4. Write the project's notes file

Use it once for each codebase, and again when the theme or the components change. `<path>` is where the file goes, such as `docs/figma-project-notes.md`. `<UI folders>` are the folders that hold your theme, components and pages, or "find them". Read the result before you trust it.

```text
Write the notes file for this codebase: what it does to a value that was read correctly from a design. Follow templates/project-notes.md in the get-figma-design skill. Read the code and the documents beside it. If a document and the code disagree, the code wins. The notes file is the one file you may write.

Notes file: <path>
Where the UI lives: <UI folders>

1. Fill in the template's sections in order. Replace every example with a fact from this codebase, or write "nothing found". Leave out its "How to use this template" paragraph and its "Write:" lines. Put today's date and the current commit at the top, or "no commit".
2. Give every fact the file and line number that prove it. No proof means it is not a fact: put it under "Open questions". Do the same when the proof is outside the project, such as in an installed package or in Figma.
3. For the theme, look for rules that beat a value set on a page, also the ones that hold only on a touch screen, in a dark theme or at one width. For each one, say how to beat it, from a place in the code that already does, or write "no example found".
4. For shared components, count the files that use each one and start with the most used. Ten is enough for a first version. List the values each one fixes, and whether the caller can change them.
5. For copy, find out where the strings come from and what a missing one shows.
6. Do not judge or fix anything. Leave out passwords, keys and people's names.

If the file exists, check its lines against the code first, and show me what you would change or remove before you write. End with your open questions, and what you did not read.
```

## 5. Find the disagreements between two frames

Use it when the same part appears in two places. `<the shared part>` is what to compare, such as "the page header".

```text
Find where two Figma frames that show the same part disagree. Use the get-figma-design skill. Build nothing, and do not edit the Figma file.

Frame A: <Figma link to the first frame>
Frame B: <Figma link to the second frame>
The part to compare: <the shared part>

1. Read the part in both frames from the structured data, and read the comments on both.
2. Give me a table of the differences only: fact, frame A, frame B, and the kind of difference. The kinds are real conflict, different state, different sample content, or different screen size.
3. For each real conflict, give the evidence for either side, such as a comment and its date.
4. Do not choose for me. Ask one short question per conflict that I can answer with A, B or neither.
5. List what both frames leave out, such as a state nobody drew.

After I answer, write one line per decision that I can keep beside the code: what was decided, which frame rules, and the date.
```

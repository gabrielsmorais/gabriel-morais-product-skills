Install the skill first, then copy a prompt and fill in the `<placeholders>`. A placeholder is anything in angle brackets, and each one is explained above its prompt.

To install it in Claude Code, copy the whole `get-figma-design` folder into `.claude/skills/` in your project, or into `~/.claude/skills/` for every project. Then start a new session.

You need the Figma connector, signed in to an account that can open the file. For a Figma link, right-click the frame in Figma and choose "Copy link to selection". Prompts 2 and 3 also need a browser that Claude can open.

## 1. Read one frame

Use it before anyone builds. `<what it is for>` is one line, such as "the checkout screen on a phone". `<where to put it>` is a file path, or "in your reply".

```text
Use the get-figma-design skill to read one frame and write the reading down. Build nothing, and do not edit the Figma file.

Frame: <Figma link to one frame>
What it is for: <what it is for>
Put the reading here: <where to put it>

1. Take every number from the structured data, never from the screenshot. Compare the positions in get_metadata with the returned code, and open instances one by one for their inner sizes.
2. Say what component each part is meant to be, and how you know.
3. Say which sizes are fixed and which follow the content. Mark placeholder text and pictures as placeholder, and name emoji that are live text.
4. Read the open comments on the frame and the resolved ones about it. Put every disagreement with the drawing first.
5. List the states that are shown and the ones that are not.
6. Fill in every heading of the skill's output. Write "none found" or "not checked" where that is true.

Leave Figma links and people's names out. End with your open questions, the one that blocks the most work first. Then stop and wait for me.
```

## 2. Build one screen

`<what it is for>` is the same one line. `<where the code goes>` is a folder or a page in your project. `<closest screen>` is a screen you already ship that solves a similar problem, or "none that I know".

```text
Build one screen in code from a Figma frame. Do not edit the Figma file.

Frame: <Figma link to one frame>
What it is for: <what it is for>
Where the code goes: <where the code goes>
Closest screen we already ship: <closest screen>

1. Load Figma's figma-design-to-code skill first, then get-figma-design beside it. If they disagree about a tool, follow Figma's.
2. Read the frame and write the reading down before any code.
3. Show me the reading. If a question would change the build, stop and wait for my answer.
4. Use the project's component library and tokens. Open each component you reuse and read the values it sets by itself. Keep live text and emoji as text, never as pictures.
5. If the product has something today that the frame does not show, keep it and tell me.
6. Open the result in a real browser and check the sizes, fonts, colors, copy and icons that are drawn, not the ones in the code.

End with what matches, what does not and why, and what you could not check.
```

## 3. Review a built screen against its frame

Best in a new session, or with an agent that did not build the screen. `<address>` is where the built screen opens. `<known differences>` are the ones you already accepted.

```text
You did not build this screen. Use the get-figma-design skill and its review bar to check it against its Figma frame. Edit nothing, in the project or in Figma.

Frame: <Figma link to one frame>
Built screen: <address>
Already accepted: <known differences, or "none">

1. Fetch the design again yourself. Do not use the builder's summary or an old reading.
2. Open the screen in a real browser, at the frame's width, rounded up to a whole number. If you have no browser, say so and give no verdict.
3. Give me a table, part by part: part, fact, expected from the design, actual from the browser, result. Cover size, spacing, radius, color, type, copy, icons and states.
4. Read actual values from the page as drawn: computed style and measured boxes first. For a difference of about a pixel or less, compare an export with a render at the same scale. Compare icons by their drawing, not their name.
5. Try a longer text, a shorter text and a narrower window.
6. Mark each row "match", "must fix", "negligible", "ask" or "not checked". A difference a designer would notice is "must fix". One you can measure and nobody would notice is "negligible": give its size.

Under the table, list the must-fix rows in the order you would fix them, each with its likely cause.
```

## 4. Find the disagreements between two frames

Use it when the same part appears in two places. `<the shared part>` is what to compare, such as "the page header".

```text
Use the get-figma-design skill to compare two Figma frames that show the same part. Build nothing, and do not edit the Figma file.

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

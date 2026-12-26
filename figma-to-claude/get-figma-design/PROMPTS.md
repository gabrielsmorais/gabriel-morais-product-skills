Copy a prompt and fill in the `<placeholders>`. A placeholder is anything in angle brackets, and each one is explained above its prompt.

You need the Figma connector, signed in to an account that can open the file, and a browser that Claude can open. For a Figma link, right-click the frame in Figma and choose "Copy link to selection". If the file holds several versions and you are not sure which frame it is, link the file and add how to recognise the right one, such as "the blue screen in the pink picture".

## The short way

Two prompts, and no skill to install.

**Build the page.** `<link>` is the link to one frame. `<what it is, and where it goes>` is a line or two, such as "the checkout screen on a phone, after the cart".

```text
Build this Figma frame inside my product: <link>. It is <what it is, and where it goes>.

Reuse what the product already has. Where the product has its own value for something, keep the product's and tell me. The content will come from real data later. Open it in a browser and compare it with the frame.

When you finish, tell me how to open it, what you decided for me, where the design and the product disagree, and what you did not check.
```

**Check it, in a new session.** `<address or where it is>` is the address the page opened at, or the page's place in your product. `<link>` is the same link.

```text
Check this page against its Figma frame and against how the rest of the product works, and fix what is not right: <address or where it is>, <link>. You did not build it.

Try long names, missing data, a narrow phone and larger text. Look at it in a browser.

When you finish, tell me what you fixed, what still differs and why, and what I have to decide.
```

## For more control

These five prompts use the skill. They write down what Claude reads before any code, so that you can correct it. To install the skill in Claude Code, copy the whole `get-figma-design` folder into `.claude/skills/` in your project, or into `~/.claude/skills/` for every project. Then start a new session.

If you would rather be asked than fill in prompts, copy the [quickstart](../quickstart) folder beside this skill as `figma-quickstart` and say "Use the figma-quickstart skill": it leads you through the same steps with questions.

## 1. Read one frame and write the reading down

Use it before anyone builds. `<what it is for>` is one line, such as "the checkout screen on a phone". `<where to put it>` is a file path, or "in your reply".

```text
Read one Figma frame and write down what it says, so that I can correct the reading before anyone builds. Use the get-figma-design skill. Build nothing, and do not edit the Figma file.

Frame: <Figma link to one frame>
What it is for: <what it is for>
Put the reading here: <where to put it>

1. Read the skill's fetch protocol first. If the file holds several versions, say which frame you read and how you know.
2. Take every number from the structured data, never from the screenshot. Compare the returned code with get_metadata and with the picture, and list what the code leaves out. Open one instance of each kind, and more where they differ.
3. Name the font and say whether we may ship it. Say what component each part is meant to be, and how you know.
4. Say which sizes are fixed and which follow the content. Mark placeholder text and pictures, and name emoji that are live text.
5. Read the open comments on the frame and the resolved ones about it. Mark every disagreement with the drawing [CONFLICT], and point to those first.
6. List the states that are shown and the ones that are not.
7. Use the skill's output format. Write "none found" or "not checked" where that is true.

Leave out Figma links and people's names. End with your open questions, the one that blocks the most work first. Then stop and wait for me.
```

## 2. Build one screen inside an existing product

`<what it is for>` is the same one line. `<where the code goes>` is a folder or a page in your project. `<closest screen>` is a screen you already ship that solves a similar problem, or "none that I know".

```text
Build one screen from a Figma frame inside this product, with its own components. Do not edit the Figma file.

Frame: <Figma link to one frame>
What it is for: <what it is for>
Where the code goes: <where the code goes>
Closest screen we already ship: <closest screen>

1. Load Figma's figma-design-to-code skill, then get-figma-design. Read its fetch protocol, its pitfalls.md and this project's notes file, if there is one.
2. Write the reading down and show it to me before any code. If a question would change the build, stop and wait. If I cannot answer now, build with the default you wrote down.
3. Reuse our components and tokens. Before you use one, open it and compare its own values with the design.
4. The product's own value wins (a token, a shared component's size, corner or spacing), unless the design changes it on purpose. List each difference. Never reach into a shared part to force the drawing, and ask before you change one for every screen. Pin a value only against a kit's default that the product never chose.
5. Keep what the product has and the frame does not show, and tell me. Trace every string to where we keep it, and compute a number that follows from others. Keep text and emoji as live text.
6. Open the result in a real browser. Compare computed style and measured sizes with the reading, and painted pixels for thin lines and a stand-in font. Try longer text and other widths, all again after each fix.

End with the defaults you used, everything you added that nobody drew, what differs and why, what you did not check, and new lines for the notes file.
```

## 3. Review a built screen against its frame

Best in a new session, or with an agent that did not build the screen. `<address>` is where the built screen opens. `<known differences>` are the ones you already accepted. Before the first review that is "none": the first review is what fills the list.

```text
Check a built screen against its Figma frame. You did not build it. Use the get-figma-design skill, its pitfalls.md and this project's notes file, if there is one. Edit nothing, in the project or in Figma.

Frame: <Figma link to one frame>
Built screen: <address>
Already accepted: <known differences, or "none">

1. Fetch the design and its comments again yourself. Do not use the builder's reading. If the file draws this screen more than once, say which frame you used, how you know, and where the others disagree.
2. Open the screen in a real browser, at the frame's width and height in whole numbers, at device scale 2. No browser: say so and give no verdict.
3. Give me a table: part, fact, expected (design), actual (browser), result. Cover size, spacing, radius, color, type, copy, icons and states.
4. Read actual values from the page as drawn: computed style and measured boxes. Within a pixel, and for thin lines and a stand-in font, compare painted pixels. Compare icons by their drawing, not their name.
5. Try longer text, shorter text and a narrower window. Change the sample data on its way to the browser, not the open page.
6. Mark each row as the skill's review bar says: "match", "must fix", "negligible", "ask" or "not checked". If it follows from another row, name it.

Under the table, list the must-fix rows in order, with likely causes. Propose no number that only fits the sample.
```

## 4. Write the project's notes file

Use it once for each codebase, and again when the theme or the components change. `<path>` is where the file goes, such as `docs/figma-project-notes.md`. `<UI folders>` are the folders that hold your theme, components and pages, or "find them". Read the result before you trust it.

```text
Write the notes file for this codebase: what it does to a value read correctly from a design. Follow templates/project-notes.md in the get-figma-design skill. Read the code and its documents. If they disagree, the code wins. Write only the notes file, and keep test pages outside the project.

Notes file: <path>
Where the UI lives: <UI folders>

1. Fill in the sections in order. Replace every example with a fact from this codebase, or write "nothing found".
2. Give every fact its proof: a file and line, or what you measured in a browser. An installed package counts if you write its version. No proof means "Open questions".
3. For the theme, find the rules that beat a value set on a page, also on touch screens, in a dark theme or at one width. Say which ones the product chose, and how to beat the ones nobody chose. Check in a browser which style wins.
4. For shared components, start with the most used, or in a new app with the ones the design needs. List what each one fixes, and which of its options change that.
5. Find where the strings come from and what a missing one shows.
6. Do not judge or fix anything. Leave out passwords, keys and people's names.

If the file exists, check its lines against the code, and show me your changes before you write. If CLAUDE.md does not name the file, give me the line to add. End with your open questions, and what you did not read.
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

Install the skill first, then copy a prompt and fill in the `<placeholders>`.

The four prompts began in an earlier version of the post on going from Figma to Claude. They were corrected twice on 24 December 2026, after they were used on real Figma frames. The last time was the trial that `SKILL.md` describes: one screen, one build with the skills and one without. It ran the freeze, build and score prompts. Each note below says what real use changed. The wording as it stands now has not been run yet. A number in angle brackets is only an example. For a Figma link, right-click the frame in Figma and choose "Copy link to selection". If Claude does not pick up the skill by itself, put "Use the golden-screens skill." before the prompt.

What the placeholders mean:

- `<set folder>`: a folder in your project for the approved screens, such as `golden`.
- `<screen-id>`: the short name of one screen, such as `orders-empty-phone`. In the freeze prompt, leave it as it is: Claude chooses a name for each frame. In the build prompt, write the name.
- `Held-out frames`: screens you keep back, so the builder never sees them. A good score on one means more than practice. Write "none" if you have none.
- `<command name and file>`: `node .claude/skills/golden-screens/score.mjs`, or the same path under `~/.claude/skills/` if you installed the skill for all projects.
- `route`: the page's path in your project, such as `/orders`. The freeze prompt leaves it empty. Write it in `screen.json` before you use the build prompt.

## Map a file

Changed after real use: the agent may fetch screenshots to look at them, there is a line for your rules, pages are listed before anything large is opened, the table asks about real size and covers the candidates only, and misleading names and private-looking sample data are reported.

```text
Map this Figma file for me. Read only: do not edit it, export assets or write code. You may fetch screenshots to look at them. Save nothing in the project.

File or page: <Figma link>
I am looking for: <the screens I need, one per line>
It must be: <rules, such as phone width, no photographs, no private data>

1. If the Figma server offers create_session, call it first and reuse its id.
2. List the pages first, with get_metadata and no node id. A whole page can be too large to read, so filter its frames by size before you open anything large.
3. Use get_metadata for the structure and get_screenshot for the look. Do not call get_design_context. Keep to about <25> calls.
4. Return a table of the candidates only: frame name, link, width, height, whether it is at real size (if not, the scale it appears to be), and whether its parts are separate layers or one flat picture.
5. List names used more than once, names that mislead, and sample data that looks private.
6. If no frame meets the rules, name the closest.
7. End with what you did not open and what you only inferred.
```

## Freeze a set

Changed after real use: the format is lowercase `png`, the reply's address is temporary and holds no pixel size, a frame with a fractional size is named before the export, the entry stores the picture's real pixel size, and the required texts are plain strings. After the trial: the prompt says where the exact text and the tokens come from, warns about the link and about live emoji, and marks the entry as waiting until you approve it. The post said a frame's own export settings win over the scale you ask for. The tool's description says the opposite, and it has not been tested. The size check in step 4 catches it either way.

```text
Create a golden set of reference screens in <set folder>. Build nothing, and do not edit the Figma file.

Approved frames: <Figma frame links, one per line>
Held-out frames: <Figma frame links, or none>
Export scale: <2>

1. If the Figma server offers create_session, call it first.
2. Read each frame's size with get_metadata. If it is fractional, tell me before you export.
3. Export with download_assets: defaultFormat png (lowercase), defaultScale the export scale. The reply gives a temporary address and no pixel size, so fetch the file at once and measure it.
4. It must measure the frame's size times the scale, rounded to whole pixels. If not, stop and tell me. Never resize.
5. Save it as <set folder>/<screen-id>/reference.png, or under <set folder>/held-out/. Never overwrite a file.
6. Take the exact text and fonts from get_design_context, and the tokens from get_variable_defs. Layer names are not the text.
7. Beside the picture, write screen.json: id, setVersion, exported, frameLink (ask me first if others can read this repository), width, height, pixelWidth and pixelHeight (the file's real size), scale, theme, state, fonts, tokens, required (visible text and button labels, plain strings), allowedDifferences (empty), history ("waiting for approval"), and route and passMark left empty.
8. Open every picture and tell me what you see: placeholders, and emoji that are live text. A screen joins the set only when I approve it.
```

Emoji that are live text are drawn by each machine's own font, so expect them to differ. Leaving those areas out of the score is your decision, not the agent's.

## Build one frame

Changed after real use: the builder is told to fix the differences it finds, and it may run the scoring command between its own changes. An earlier prompt only asked for a list, and builders left what they had listed. After the trial: live text and emoji stay live, long and short content is tried again after every correction, and the prompt says where fixing ends.

```text
Build one screen from Figma in this project.

Frame: <Figma link to one frame>
Golden set entry: <set folder>/<screen-id>/
Where it goes: <page or component file>
Scoring command: <command name and file>

1. If the Figma server offers create_session, call it first. Load the skill figma-design-to-code before get_design_context, and follow it.
2. Call get_design_context with its screenshot. If none comes back, call get_screenshot. If the response is marked sparse, request the visible child nodes in one batch.
3. The screenshot is the visual target, never an image in the code. If it disagrees with the structured data, stop and show me both.
4. Before writing code, list the components and tokens you will reuse, and every value with no token.
5. Build at the route in screen.json. If it is empty, ask me. Save assets in the project, with no temporary Figma address in the code. Live text and emoji stay live text, never pictures.
6. Do not edit reference.png or screen.json, and do not open <set folder>/held-out/.
7. Compare your page with reference.png at the size and scale in screen.json. You may run the scoring command between changes. Fix what you find, and after each correction try longer and shorter text again. Do not nudge single labels to lower the count.
8. List the differences that remain, each with its likely cause. A separate agent gives the verdict, not you.
```

## Score a build

The scoring command is the skill's `score.mjs`. When a check cannot run, it prints COULD NOT RUN and exits with code 2. With no pass mark it prints NO MARK. Neither is a pass.

Changed after real use: the window is the smallest whole one that covers the reference, one surplus pixel from that window is left out and noted, a check that could not run is reported as not run, and with no mark the agent reports the number and asks. When the entry has no pass mark, a moved block alone does not fail the broken copy in step 5. A changed required text does. After the trial: the agent also looks for pictures pasted in place of live text or emoji, because they lower the count.

```text
You did not build this page. Score it against the golden set in <set folder>, and edit nothing.

Build address: <local or preview address>
Screens: <screen ids, or all outside held-out>
Scoring command: <command name and file>

1. If the command does not exist, write it first. It opens each route in one pinned browser, in the smallest whole window that covers reference.png at the stored scale, animation off, date fixed, and waits for fonts and images, never for seconds.
2. It checks the required text, then compares the screenshot with reference.png using pixelmatch at threshold 0.1, masking only the areas in allowedDifferences. It saves the difference picture.
3. PASS at or below passMark percent, FAIL above it, FAIL when required text is missing or sizes differ. Never resize. If the whole window alone adds one pixel column or row, it leaves that out and says so.
4. A check that could not run is never a pass. With no passMark, report the number, give no verdict and ask me.
5. The first time, break a copy of one page, show me what the command prints, and delete the copy.
6. Open each difference picture and give each area's likely cause. Tell me if the page uses pictures in place of live text or emoji.
7. Fix nothing: the builder fixes, you score again. After <3> failed rounds, ask me.
```

---
name: golden-screens
description: Freeze approved Figma screens as a golden set, build one frame at a time against an entry, and score every build with a command that returns pass or fail. Use it when the user asks to "make a golden set", "freeze these screens", "build this Figma frame", "check the build against the design", "score this page against Figma", "is this pixel perfect", or wants a visual check that a build can fail. Use it before you call a build of a Figma screen done. It works with Figma's own figma-design-to-code skill and does not replace it. Not for motion, and not for writing into a Figma file.
---

# golden-screens: approved screens that a build can fail

**How to read this file.** It is written to Claude. "You" is always Claude. "The person" is whoever you work for now. The author, Gabriel Morais, speaks only in the quoted lines that start with "From my portfolio:". Those lines show where a rule came from. They are never rules, and they say nothing about this project.

A golden set of design screens is a small, versioned collection of approved screens. Each screen is stored with what is needed to decide whether a build of it is right: the picture, the facts about it, and the rule for passing. The pictures are saved once and never moved, so every build takes the same exam.

The method has four steps, and three roles that must stay apart.

1. **Freeze** a few approved Figma frames as references, before any build.
2. **Build** one frame against one entry, with Figma's own skill.
3. **Score** the build with `score.mjs`, a command that returns PASS, FAIL or NO MARK.
4. **Review**: an agent that did not build the page reads the result. Then the person looks.

| Role | May | May not |
| --- | --- | --- |
| The person | approve a screen, set a pass mark, approve an allowed difference, replace a reference | nothing |
| The builder (an agent) | read an entry, build the page, run the command on its own work, fix what it finds | edit `reference.png` or `screen.json`, open `held-out/`, give the verdict |
| The reviewer (a different agent) | run the command, open the pictures, name causes | edit the build, the references or the entries |

Four files sit in this folder. `score.mjs` is the scoring command. `screen.example.json` is one entry with invented values. `PROMPTS.md` has four prompts for the person to copy. This file is the method.

> From my portfolio: in July 2026 I had my website copied out of Webflow and checked against 40 frozen browser captures of the live site. They caught a footer logo that pushed every page down by one pixel. I had them deleted in November, and since December I judge look and motion by my own eye. I have no standing set of Figma screens. This skill is a proposal built from that work.

## What is tested, and what is not

Say this to the person before you rely on any part. Do not present an untested part as proven.

One small trial ran on 24 December 2026. It used one screen of the author's own plant app: 360 by 996, light, with text, rings, a seven-day calendar and a placeholder picture. One run built it without the skills. One run used both, this one and `get-figma-design`. Each made a first build and one correction. **The page built without the skills ended closer to the picture.** One screen and one run each is too little for a general claim, in either direction.

A second use, on 25 December 2026: one boarding pass screen of the author's own, built in a small app with a component kit. The frame was frozen and the page scored once: 4.56 percent, 71,921 of 1,578,464 pixels, verdict `NO MARK` because no pass mark was set. The three largest causes were a stand-in font (the design's font has no free web licence), one size taken on purpose from another drawing of the screen, and the frame's rounded corners in the frozen picture. None of the three is a build mistake. Read the picture of the differences, not the number, and freeze a picture without the device's corners.

Some rules below were learned before that, on an earlier frame that is not described here. They say "an earlier frame", and nothing in the trial's results comes from it.

| Part | What stands behind it, on 24 December 2026 |
| --- | --- |
| `score.mjs` | Tested on one hand-made page of 400 by 300 with a reference captured in the same browser (Chromium 159, Playwright 1.62, pixelmatch 7.2, pngjs 7). It also scored the trial's four pages, and a copy broken on purpose, which printed `FAIL`. |
| A frame with a fractional size | Not part of the trial, whose frame has whole numbers. The first version of the command could not run on an earlier frame with a fractional size. It was repaired the same day and then tested on the hand-made page. |
| Freezing from Figma | Followed once as printed in the trial, for one frame. The sizes held on the first try. A fresh export made later was the same file, byte for byte. The run also found gaps in the steps: where the exact text comes from, what to do before the person approves, how to fetch the pictures again, and emoji. They are corrected below. The corrected steps have not been run again. |
| Building against an entry | One run on one screen. Its page was further from the picture than the page built without the skills, before and after the correction. The numbers and their caveats are in "What the trial showed". |
| A measured correction | One round. A separate agent measured the page and gave the builder a list of differences with causes. The count went from 3,118 to 2,699. The same round let a long ring label leave its card, which the count could not show. |
| The review | An agent that built neither page checked them in a real browser against a fresh fetch. The page built with the skills was checked in full, the other only on the rows that matter most. It found faults in both that the score did not show. It knew which page came from which run. |
| The look | No person has judged the pages. The author has not approved the frozen picture or any page yet. |
| The required text check | No page in the trial missed a text, so the check separated nothing there. In the broken copy, the changed label is what made it fail. |
| Working without the skill | Not the same as working without a check. The run without the skills exported the frame by itself and compared pixels against it before its first save. That cannot be called unprompted: its instructions said the work was a trial, named both skills and the scoring command, and listed the comparison tools on the machine. It was not handed the frozen picture or told to measure. |
| A pass mark for Figma against a browser | None exists. The trial set none. The author's 0.5% compared a browser with the same browser. |
| Held-out screens, set versions, six screens as a start, a set of more than one screen | Guesses. The trial used no held-out screen. |

## Words

- **Entry**: one screen's folder, with `reference.png` and `screen.json`.
- **Reference**: the approved picture, exported from Figma. Never from the build.
- **Pass mark** (`passMark`): the largest share of compared pixels that may differ, as a percentage. Only the person sets it.
- **Threshold**: a pixelmatch setting from 0 to 1. It says how different two colors must be before one pixel counts. It is not the pass mark. Leave it at 0.1.
- **Allowed difference**: a rectangle the comparison skips, written down with its cause and its size.
- **Held-out**: entries the builder may not open, so a better score means more than practice.
- **Reference pixels**: pixels of `reference.png`. A CSS pixel times the scale.
- **Pixel size** (`pixelWidth`, `pixelHeight`): the real size of `reference.png`, measured from the file.

## The folder

```text
<set>/
  <screen-id>/
    reference.png
    screen.json
  held-out/
    <screen-id>/
      reference.png
      screen.json
```

The fields of `screen.json`. See `screen.example.json` for the shape.

| Field | What it holds | Read by `score.mjs` |
| --- | --- | --- |
| `id` | the folder's name | yes, to warn when they differ |
| `setVersion`, `exported` | the version of the set, and the day of the export | no |
| `frameLink` | where the frame is in Figma | no |
| `width`, `height` | the frame's size in CSS pixels, as Figma gives it. Whole numbers are best. A fraction is kept, never rounded by hand | yes |
| `pixelWidth`, `pixelHeight` | the real pixel size of `reference.png`, measured from the file. Always write them. The command needs them when the frame's size is fractional | yes |
| `scale` | the export scale of `reference.png` | yes |
| `theme` | `light` or `dark` | yes, as the browser's color scheme |
| `state`, `fonts`, `tokens` | the state shown, the font families, with weights when known, the design tokens used | no |
| `pictures` | optional: each photo or icon in the frame, and the kind of layer to ask for when it must be fetched again | no |
| `date` | optional: the date the page should believe it is | yes, the clock is fixed to it |
| `required` | visible strings, in reading order, each a plain string. A control is named by its visible label alone. An object with a `text` field is read the same way | yes |
| `allowedDifferences` | a list of `{x, y, width, height, cause, size}`, in reference pixels | yes |
| `route` | the page's path in the project. Empty until the person gives it | only with `--base` |
| `passMark` | a percentage. Empty until the person sets it | yes |
| `passMarkFrom` | optional: which approved build the mark was measured on | no |
| `history` | optional: one line per version of the entry, with what changed, why, and who approved it | no |

Write "unknown" where the Figma file does not say. Do not guess a font or a token.

A Figma link holds the file's key. Before you save `frameLink` in a repository other people can read, ask the person. If they say no, write where the link is kept and leave the link out.

## What you need

- **The Figma connector**, on the remote server. `download_assets` exists only there.
- **Figma's `figma-design-to-code` skill.** For Claude Code, Figma's plugin brings the connector and the skills together: `claude plugin install figma@claude-plugins-official`. Without the plugin, the connector serves the skill as `skill://figma/figma-design-to-code/SKILL.md`.
- **Three packages in the project**: `playwright`, `pixelmatch` and `pngjs`, and a Chromium for Playwright. If they are missing, ask the person before you add them:

```bash
npm install --save-dev playwright pixelmatch pngjs
npx playwright install chromium
```

Run `score.mjs` from the project's folder, by its path. It looks for the three packages in the working folder first, so it works from a skills folder outside the project.

Figma calls can be scarce. On 24 December 2026, Figma's own pages disagreed on the allowance for free plans and view seats: one page said up to 20 tool calls a month, another said 6. Freezing one screen takes about six calls: the session, Figma's skill, the size, the export, the exact text and the tokens. The trial's freeze made 11, five of them extra work for that trial. Tell the person the count before you freeze a large set.

## 0. Map the file first

When the person gives a file or a page and not exact frames, send an agent that may only read. The first prompt in `PROMPTS.md` is this brief. Mapping an earlier file taught this:

- **List the pages first.** `get_metadata` with no node id lists them. On a whole page it can be too large to read. Filter its frames by size before you open anything large, or ask the person for a link to a section.
- **Structure and look only.** Use `get_metadata` for the structure and `get_screenshot` for the look. Do not call `get_design_context`, whose output is large, even when a result suggests it.
- **Looking means fetching.** `get_screenshot` returns a short-lived address, so the agent may fetch the picture to look at it. It saves nothing in the project, exports no assets and edits nothing.
- **The person's rules go in the brief**: sizes, no photographs, no private data. Without them the agent cannot choose. When no frame meets them, it says so and names the closest.
- **Ask whether each frame is at real size.** A file can hold enlarged copies made for mockups. A token's value beside its drawn size gives the scale. For example, a radius token of 8 drawn at 24 means three times. An enlarged copy often has a fractional size too.
- **An instance is one line.** The metadata shows a component instance without its children. Open instances only in the frame you recommend, one call each.
- **Report what would mislead**: names used more than once, names that do not match the screen, placeholder text, and sample data that looks private, such as names, addresses and account numbers.
- **The table covers the candidates only.** The report ends with what was not opened and what was only inferred.

## 1. Freeze a screen

Freeze before any build. Build nothing in this step, and do not edit the Figma file.

**Which screens.** Start small: about six screens at two widths, then add every screen an agent gets wrong. Choose for spread: phone and desktop, light and dark, an empty state, an error, the longest real text. These numbers are guesses.

**What to hold back.** If the person names held-out frames, they go in `<set>/held-out/`.

For each frame:

1. If the connector offers `create_session`, call it first and pass its id to every call.
2. Call `get_metadata` with the frame's node id. Read the exact width and height. Whole numbers are best, because a browser window has no half pixels. If either is fractional, tell the person before you export, and ask for a clean copy of the frame at whole numbers. If the person says to go on, keep the size as Figma gives it.
3. Call `download_assets` for the frame with `defaultFormat` set to `png`, in lowercase, and `defaultScale` set to the export scale (4 at most). The tool's own list of formats is lowercase only. The reply was JSON with a temporary address for the picture and its size in bytes. It gave no pixel size, and it listed SVG addresses nobody asked for. Use the picture's address only. That SVG list stops at 20, has no layer names and mixes in hidden icons, so when you need the icons, ask for one instance at a time and open each file. Do not use `get_screenshot` for a reference: it is for seeing a design, and it caps the longer edge of the picture, at 1024 pixels by default.
4. Fetch the file at once, to a temporary place outside the set. The address is temporary. A plain download has worked with no login.
5. Check the file's pixel size. For a whole-number frame it must be exactly the width and height times the scale. A fractional frame is rounded to whole pixels. On an earlier frame both sides were rounded up, so a side of 600.2 would come out as 601. If a side is a pixel or more off, stop and tell the person. Never resize it.

```bash
node -e 'const b=require("fs").readFileSync(process.argv[1]);console.log(b.readUInt32BE(16)+"x"+b.readUInt32BE(20))' "<downloaded file>"
```

6. Save it as `<set>/<screen-id>/reference.png`. Never overwrite a file. This refuses when one is there, and makes the saved picture read-only:

```bash
src="<downloaded file>"; dest="<set>/<screen-id>/reference.png"
if [ -e "$dest" ]; then echo "exists, not overwriting: $dest"
else mkdir -p "$(dirname "$dest")" && mv "$src" "$dest" && chmod a-w "$dest" && echo "saved $dest"; fi
```

7. Write `screen.json` beside it, with the fields above. Write `pixelWidth` and `pixelHeight` from the file you measured. Leave `route` and `passMark` empty, and `allowedDifferences` as an empty list. For `required`, open the picture and copy the text as it is shown, capitals included, each as a plain string. A button goes in by its label alone, with no note such as "(button)". Leave out text the frame crops. Layer names in `get_metadata` are not the text on screen. The exact text and the fonts come from one call to `get_design_context` (load `figma-design-to-code` first, as in section 2, and build nothing), and the tokens from one call to `get_variable_defs`. A token on that list is not proof that it is visible.
8. Open every picture and tell the person what you see. A screen joins the set only when the person approves it. Until then, write "waiting for approval" in `history`, because the picture is already in the set's folder. Then write the approval there.

Things to look for when you open a picture.

- **Everything in the picture is frozen with it**: the copy, the sample data, the date, the fonts. If the build cannot show the same data, say so now.
- **See-through pixels.** An export can hold pixels that are not fully opaque, for example from a frame with no fill. Whether Figma exports them this way is untested here. `score.mjs` notes how many the reference has, and they can count as different from an opaque page. Tell the person. Do not flatten the picture yourself.
- **A fractional frame marks its own edge.** The export ends inside its last pixel column and row, and the rest of those pixels gets a colour from outside the frame. On an earlier frame no page could draw that line. Show the person the edge and propose an allowed difference with its cause. Do not add it yourself.
- **A frame can be larger than the design.** If it is not drawn at real size, say so. An export at scale 2 of a frame drawn at three times its size is six times the phone design.
- **Emoji drawn as live text will not match.** The export holds the drawings of one emoji font, and a machine with another font draws others. Say so before any build is scored, and record the emoji font as "unknown" when the data does not name it. Only the person may approve leaving those areas out (section 6).
- **Placeholder pictures are frozen too.** The score then rewards a page for copying the placeholder. Name it in `state`.
- **A frame can be wrong before any agent reads it.** If numbers in the frame do not add up, or two frames disagree, tell the person. A perfect pixel match would copy the mistake.

A note on export settings. The connector's description of `download_assets`, read on 24 December 2026, says a format or scale you pass overrides the export settings saved on the frame. The post this skill comes from first said the opposite. It has not been tested here. Step 5 settles it either way: check the file.

## 2. Build one frame against an entry

This is the builder's step. One frame, one entry, one build.

1. Load the skill `figma-design-to-code` before you call `get_design_context`, and follow it. It says to name itself in the `skillNames` parameter of that call, as `figma-design-to-code`, or as `resource:figma-design-to-code` when it was read through the connector.
2. Call `get_design_context` with its screenshot. If no screenshot comes back, call `get_screenshot`. If the response is marked sparse, request the visible child nodes in one batch.
3. The screenshot is the visual target. It is never an image in the code, and neither is `reference.png`. If the screenshot disagrees with the structured data, stop and show the person both.
4. Before you write code, list the project's components and tokens you will reuse, and every value that has no token.
5. Build the screen at the `route` in `screen.json`. If the route is empty, stop and ask the person. Save every asset in the project, and leave no temporary Figma address in the code.
6. Do not edit `reference.png` or `screen.json`. Do not open `<set>/held-out/`.
7. Compare the result with `reference.png` at the size and scale in `screen.json`. You may run `score.mjs` between your own changes, to make the capture and to see where the build stands. Fix the differences you find. An earlier wording asked only for a list, and builders listed faults and left them there.
   - Look for one rule behind several differences before you move parts one by one. In the trial, four listed causes were one rule about how centered text is rounded.
   - After every correction, try longer and shorter content again, not only before it. The trial's correction lowered the count and broke a long label.
   - Know where fixing ends. A small offset measured for a whole text style can stay, if you list it as measured in this browser only. Nudging single labels one by one to lower the count is tuning. Stop there and list what is left.
8. Text that is live in the design stays live text, emoji included. A page that pastes pictures of text or emoji scores better and is worse, and the pictures may be someone else's artwork. If this machine draws the emoji with another font, leave them, say so and ask.
9. List the differences that remain, each with its likely cause. You do not give the verdict. A separate agent does.

Figma's skill checks two things at the end: that you stay inside the requested screen, and that every image and icon is the right asset in the right place. It gives no measure for spacing or type. The next step adds one.

## 3. Score the build

```bash
node <path to>/score.mjs --set <set folder> --screen <screen-id> --url <address or file> --out <folder>
```

| Option | Meaning |
| --- | --- |
| `--set` | the golden set folder |
| `--screen` | the screen id. For a held-out screen, `held-out/<screen-id>` |
| `--url` | the built page itself: an `http` address or a path to an HTML file. The route is not added to it |
| `--base` | in place of `--url`: the site's address. The `route` in `screen.json` is added. An empty route stops the command |
| `--out` | the folder for `build.png` and `diff.png`. One folder per screen and run. It may not be inside the set |
| `--threshold` | the pixelmatch color threshold. Default 0.1. Not the pass mark |
| `--ready` | optional: a CSS selector the page adds when it is ready |
| `--timeout` | the longest wait for the page, fonts and images, in milliseconds. Default 30000 |
| `--browser` | a Chromium or Chrome binary. Default: the `CHROME_PATH` environment variable, then Playwright's own browser |

**What the command does.** It opens the page in Chromium with a pixel ratio equal to `scale`. The window is `width` by `height`. When the entry stores `pixelWidth` and `pixelHeight`, the window is the smallest whole number of CSS pixels that covers the picture: 601 pixels at scale 2 is 300.5, so the window is 301 wide. Reduced motion is on, an injected style switches off animations and transitions and hides the text caret, the clock is fixed when the entry has a `date`, and the pointer is parked in the top left corner. It waits for the fonts, for every image that touches the captured area, and for the `--ready` selector if you gave one. It never waits a number of seconds. It takes a screenshot of exactly the window, not the full page. It takes a second one, and stops if the two differ outside the allowed areas, because a moving page cannot be scored. It checks each `required` string against the page's visible text. It skips only the areas in `allowedDifferences`, compares the rest with pixelmatch, and writes `build.png` and `diff.png`. When the sizes differ there is no comparison and no `diff.png`. In `diff.png`, red is a differing pixel, yellow is an edge pixelmatch treats as smoothing and does not count, and blue is an allowed area.

**A frame with a fractional size.** When the screenshot is one device pixel wider or taller than `reference.png`, and the whole-number window is the only cause, the command leaves that last column or row out of the comparison and says so in `notes`. `build.png` stays as it was taken. Nothing is resized and nothing else is lowered. Every other size difference is a `FAIL` with no comparison: a larger one, one the window does not explain, a `pixelWidth` or `pixelHeight` that is not the file's real size, or a picture that is a pixel or more off the frame's size times the scale. At scale 3 or 4 a fractional frame can leave two or three surplus pixels. That fails on purpose, and no real frame has tested it.

**What it prints.** One line of JSON, always.

```json
{"screen":"hello-card","percent":1.09,"comparedShare":100,"sizeMatch":true,"requiredMissing":[],"passMark":0.5,"verdict":"FAIL","imagesNotLoaded":0,"differingPixels":5224,"comparedPixels":480000,"diffBox":{"x":88,"y":221,"width":317,"height":195},"referenceSize":"800x600","buildSize":"800x600","threshold":0.1,"browser":"Chromium 159.0.8154.112","reasons":["5224 of 480000 compared pixels differ, above the pass mark of 0.5%"],"notes":[]}
```

- `percent`: the share of compared pixels that differ, as a percentage with two decimals. `null` when the sizes differ.
- `comparedShare`: the share of the picture that was compared, also a percentage. 100 means nothing was skipped.
- `diffBox`: the smallest rectangle around all differing pixels, in reference pixels.
- `reasons`: why the verdict is FAIL. `notes`: things to tell the person that do not change the verdict.

| Verdict | Exit code | When |
| --- | --- | --- |
| `PASS` | 0 | sizes match, nothing required is missing, every image in the captured area loaded, and the share is at or below `passMark` |
| `FAIL` | 1 | the screenshot's size differs from `reference.png` beyond the one-pixel rule above (it is never resized), the entry's size fields disagree with the picture, a required string is missing, an image in the captured area has a source that did not load, or the share is above `passMark` |
| `NO MARK` | 0 | `passMark` is empty and nothing else failed. The percentage is printed and there is no verdict |
| `COULD NOT RUN` | 2 | the entry is broken (for example a fractional size with no `pixelWidth` and `pixelHeight`), the page did not open or did not hold still, a package or the browser is missing |

Exit code 2 is never a pass. Report it as a check that did not run, with the printed error.

**Its limits.** Know them and say them.

- The verdict uses the exact share, not the rounded one. In a test run, 5 differing pixels in 421000 printed as `0` percent and failed a pass mark of 0. Read `differingPixels`.
- A small percentage is not a close build. On a screen that is mostly flat background, most pixels match whatever the page does.
- With no pass mark, pixels alone never fail. A block moved by a few pixels raises the count, and the line still says `NO MARK`.
- Each required string needs a place of its own in the page's text, and the longest are placed first. Before this rule, a copy with a button renamed still passed the text check, because a longer required text held the same word. A string listed twice must be on the page twice. The placing is simple: when two required strings overlap only in part, such as "a b" and "b c" over a page that says "a b c", one of them can be reported missing though both can be read. Tell the person when you see it. A very short string, such as one digit or one letter, is weak proof, because it can match inside other text on the page.
- The text check reads the page's text as the browser shows it, after `text-transform`, with spaces collapsed, plus the values and placeholders of visible fields. It does not check where the text is, and text under another layer still counts. A control is checked only by its label.
- It captures the window and no more: the first `height` pixels of the page, rounded up to a whole number. A note says when the page is taller or wider.
- An image with a source that did not load is a FAIL. An image element with no source at all is only a note. A font or a CSS background picture that did not load is not reported. It can show only as differing pixels.
- An entry with an empty `required` list has no text check. A note says so. The line can still be a `PASS` on pixels alone, so do not leave the list empty.
- It runs one browser, Chromium. It sees no motion, no hover and no second width unless the set has an entry for it.
- A page that keeps moving stops the command. Fix the page's state, give `--ready`, or ask the person for an allowed difference over the moving part.

### What the test runs showed

One hand-made page, 400 by 300 at scale 2, pass mark 0.5, on 24 December 2026. The reference was a capture of the same page in the same browser, so these runs test the command and say nothing about Figma.

| Run | Printed |
| --- | --- |
| The same page | 0 of 480000 pixels differ, `PASS` |
| A copy with one line reworded and one block moved 4 pixels | 1.09%, `FAIL` |
| A copy with one required label changed | 0.21%, under the mark, `FAIL` for the missing string |
| The entry at scale 1, or at another width | `FAIL` on size, no comparison |
| The entry with `passMark` empty | `NO MARK`, exit code 0 |
| The changed copy with two allowed areas over the changes | `comparedShare` 87.71, 5 pixels differ, `PASS` |
| A page with a line that changes on a timer | exit code 2, the page did not hold still |
| An entry with an allowed area and no cause | exit code 2 |
| A page that shows only the reference picture | 0 pixels differ, `FAIL` for three missing strings |

After the repair, on the same hand-made page:

| Run | Printed |
| --- | --- |
| The 45 earlier runs again | the same lines, except the help text, and the count of moving pixels on the timer page, which changes from run to run |
| An entry with `pixelWidth` and `pixelHeight` and a whole size | the same lines as without them |
| A reference cut to 799 by 599, with a frame of 399.5 by 299.5 at scale 2 | window 400 by 300, last column and row left out with a note, 0 pixels differ, `PASS` |
| A reference at scale 3 with two surplus pixels | `FAIL` on size, with a note |
| An entry that claims a pixel size the file does not have, or a scale that does not fit | `FAIL` on size |
| A fractional size with no pixel fields | exit code 2 |
| Required texts as objects with a `text` field, mixed with strings | read the same as strings |
| A label that is also inside a longer required string, with its own button renamed | `FAIL` for the missing label. The first version printed `NO MARK` |

A block moved by 4 pixels and a reworded line measured 1.09%, and the difference picture showed both in red. A small percentage is not a small fault. The picture-only page shows why `required` matters: pixels alone would have passed it.

### What the trial showed

One screen of 360 by 996, exported at scale 2 as 720 by 1992. All four pages were scored by the same command against the same frozen picture, with nothing left out: 1,434,240 pixels compared. No pass mark was set, so every line said `NO MARK`. These are the command's own numbers.

| Run | First build | After one correction |
| --- | --- | --- |
| Without the skills | 742 pixels (0.05%) | 190 pixels (0.01%) |
| With both skills | 3,118 pixels (0.22%) | 2,699 pixels (0.19%) |

The page built without the skills is closer to the picture, both times. The skills did not win on pixels.

**A hand count, made after the results were seen.** It is not the score. About 2,519 of the 2,699 pixels sit on three emoji. The run with the skills kept them as live text, as in the design, and this machine draws them with another font. The other run pasted in pictures of the emoji. Outside those three boxes the two final pages are level: 180 with the skills, 182 without.

**A copy broken on purpose.** One block was moved by 4 pixels and one label was changed. The command printed `FAIL`: 16,620 pixels (1.16%) and one required text missing. The missing text is what failed it. With no pass mark, the moved block alone would not have.

**What the review table found and the score could not.** The table is the review bar of `get-figma-design`: expected against actual, part by part. The page built with the skills was checked in full. The other got a short check of the rows that matter most, so their totals cannot be compared.

- The page with the better score has its ring numbers placed for two digits. A 100 sits 7.5 pixels off center and a 5 sits 8.4. The page is also locked at 360 wide, so a narrower phone scrolls sideways. It has good points too: a long ring label stays inside the card, the cards grow with their text, and its colors have names, hovers included.
- The page built with the skills keeps its scores centered and fits at 280, 320 and 430 wide. But its correction let a long ring label leave the card, and four of its hover colors are typed without names.
- Both pages lock the height of the header, and in both the tabs have no inner padding. The skills prevented neither.

Read it with these in mind.

- One screen and one run each. Luck is not ruled out.
- A Figma export is compared with a browser render. The two draw letters and shadows differently.
- The run with the skills saw the picture it was scored on. The run without them made its own export of the same frame. Neither was blind.
- The rounds are not like for like. The run without the skills corrected itself several times before its first save. The run with them got a list from a separate scorer.
- The builders were asked only for a page that shows the screen at 360 by 996. Nobody asked them for other widths or longer texts.
- The skills cost more. The builder made 6 Figma calls against 16, but the reading before it took 53 and the freeze 11.
- Several last corrections, in both runs, suit this browser and this font only.

What it supports, in plain terms: the check is the part that matters, and the run without the skills also measured, though its instructions were not blind to the trial. A pixel score rewards copying the sample, placeholders included. What a score cannot see is what reading the design and a review table are for.

## 4. The reviewer

The verdict comes from an agent that did not build the page. An agent asked to judge its own work tends to praise it, and a model's glance at two pictures misses small changes. So a command measures, and a second agent reads the measurement. The fourth prompt in `PROMPTS.md` is the reviewer's brief.

The reviewer:

1. Runs the command for each screen, each into its own `--out` folder.
2. Opens `reference.png`, `build.png` and `diff.png`, and gives the likely cause of each differing area. `diffBox` says where to look first. When several areas share one cause, say so.
3. Searches the build for the reference or the Figma screenshot used as an image. In the test runs, a page that showed only the reference picture had 0 differing pixels. The text check is what failed it. Look also for pictures used in place of text or emoji that are live in the design.
4. Fixes nothing. The builder fixes, and the reviewer runs the command again.
5. Stops after three failed rounds and asks the person. The number three is a guess.

The reviewer's report holds, for each screen: the printed JSON line as it is, the exit code, the areas and their likely causes, and what was not checked. It reports only numbers the command printed.

The person's eye comes last. The command and the reviewer do not replace it.

> From my portfolio: for motion and pictures, one agent builds and a different one reviews. Between 11 and 13 December 2026 the reviewer found a real defect in almost every one of those builds. My phone then showed two faults they had not caught.

## 5. When there is no pass mark yet

A new entry has an empty `passMark`. The command prints `NO MARK`. This is the normal state of a new set, and it is not a pass.

1. Run the command and read the percentage.
2. Report to the person: the percentage, `comparedShare`, the three pictures, and the likely cause of each differing area. Say in plain words that there is no verdict yet.
3. Ask the person for the mark. Never invent one. Never borrow one from another screen, another project or this file. The author's 0.5% came from comparing a browser with itself, and no published measure says how far apart Figma and a browser draw the same screen.
4. The mark comes from a build the person approved by eye. They look at the build, approve it, and you measure it. The mark is that measurement plus a little, and how much is the person's call.
5. The person writes the mark, or the session they are talking to writes exactly the number they gave. A builder or a reviewer never writes it. Put the number in `passMark`, and in `passMarkFrom` the build it was measured on and the day. Change nothing else in the entry.

> From my portfolio: on my site, 30 of 40 screens passed under 0.5%. The other 10 got a limit of their own: the measured difference, plus 5% of that value.

## 6. Allowed differences

Some differences are known and accepted: a status bar the frame draws and a browser does not, a photo that is live data, emoji that another machine draws with another font. Each one is written down in `allowedDifferences`, with its rectangle in reference pixels, its cause and its size. Anything not on the list counts as a fault.

- One entry per area, as small as its cause.
- Only the person approves an entry. Propose it with the picture, the rectangle and the cause, and wait.
- The command refuses an entry with no cause, and prints `comparedShare` so everyone sees how much was not compared.
- An allowed difference never exists to make a build pass. If you cannot say the cause in one sentence, it is a fault.
- Propose an area before any build is scored, when you can. One added after the results were seen says so in `history`, and the report gives the numbers with and without it.

## 7. Break a copy on purpose

A check that has never failed has not been tested. The first time you score a screen, and after any change to the command or the mark:

1. Copy the built page to a temporary place.
2. Put two faults in the copy: move a block by a few pixels, and change one required text. With no pass mark, only the text can fail the copy.
3. Run the command on the copy and show the person the line it prints. It should say `FAIL`.
4. Delete the copy.

If the broken copy passes, the mark is too loose, an allowed area is too wide, or the check has a hole. Tell the person. Do not adjust anything yourself. On an earlier frame this step found a hole in the text check, now closed (section 3).

## 8. Replace a reference only on purpose

A new design brings a new reference. That is a decision of the person, with a reason, never a way to pass.

- Do not overwrite the old picture. Save the new frame as a new entry, for example `<screen-id>-v2`, with a higher `setVersion`, by the steps in section 1. The person deletes the old entry in the same change, with the reason written down.
- The pass mark does not carry over. A new reference starts with an empty mark.
- A set that no longer describes the product is deleted. A stale set is worse than none.

How to name and keep versions is a guess. The author had his own set deleted after a redesign had started.

## Red flags

Stop and tell the person when you see one of these, in your own work or another agent's.

- A picture resized, cropped or padded by hand so that two sizes match. The command's own rule for one surplus pixel, which it prints in `notes`, is the only exception.
- An allowed area added after a score was seen, and not shown to the person.
- `reference.png` edited, exported again or replaced so that a build passes.
- `screen.json` edited to pass: a required string removed, a mark raised, an area widened.
- A whole area masked to pass, or `comparedShare` falling from one run to the next with no new cause.
- `--threshold` raised to pass.
- A pass mark that nobody measured.
- The reference or the Figma screenshot used as an image in the build, or pictures pasted in place of live text or emoji.
- A reference captured from the build itself.
- The builder giving its own verdict, or the reviewer fixing the build.
- The builder opening `held-out/`.
- Exit code 2 reported as a pass, or a percentage in a report that no command printed.
- A wait of a fixed number of seconds before a capture.
- A look called "done" without the person's eye.

## What the check does not see

The command compares one still picture at one size in one browser. It does not see motion, a hover, a width nobody froze, longer content, or a real phone. It does not know whether the design itself is right.

> From my portfolio: my 40 screens ended green, and the comparison covered 90.41% of the pixels. A moving collage had to be masked, and motion was checked only at rest. In December my phone showed two faults that a reviewing agent had missed.

The smallest version of all this is one approved screen, saved today, with one written rule that a build can fail.

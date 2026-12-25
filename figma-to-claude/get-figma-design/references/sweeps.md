# Going through a folder of old Figma files

Read this when the job is "look at everything in these files": choosing screens for a case study, the
history of a product, an inventory. The rules in [SKILL.md](../SKILL.md) and [pitfalls.md](../pitfalls.md) are for one
frame you are about to build. A sweep reads many pages, so the danger is different: pages lost without anyone
knowing, tokens spent on capture, and stories that the files do not support.

I have run it on sets that went from a few files to hundreds of pages. The settings below come from
those runs. They are starting points and not targets.

## Before the first capture

- **Say the scale and ask.** A sweep is a large job with many agents, and a big one can use tens of
  agents and millions of tokens. Count the pages, say how many agents you would use, and wait for a yes.
- **Ask whose work it is first.** Which files and which parts are the person's, how they mark their own
  work, rough dates, and what to leave out. Ask this after the picks and you may have to pick again.
- **Ask for the list of files.** The Figma tools here cannot list a folder. Ask the person for a link to
  each file. Then `get_metadata` with no `nodeId` lists the pages of one file.
- **Read only.** View access is enough. Never edit or comment in files that a team shares.
- **Ask what may leave the file.** Old work can be under an agreement. If it belongs to an employer or a
  client, ask before you save pictures of it anywhere.
- **Use a folder that lasts**, and keep it private. A temporary folder can be wiped in the middle, and a
  public repository is the wrong place for captures.

## The six steps

| Step | Who | What |
|---|---|---|
| 1. Count | you | Pages in each file, a mode for each page (below), covers and dividers left out |
| 2. Capture | about 7 agents on the cheapest model | Screenshots to disk. They never open or judge a picture |
| 3. Check | a script | `check.py` proves that nothing is missing and builds the contact sheets |
| 4. Look | agents on a middle model, one file each | A catalogue: name, node id, picture path, what it is, platform, finish from 1 to 5, language, warnings |
| 5. Pick | one agent on the strongest model | Reads what is already published first, then gives one choice for each place a picture is needed (for example each section of the case study), with the reason |
| 6. Verify | one agent on a middle model | Opens every pick and checks the words against the picture |

Then show the person a private page with the picks and ask your questions, in two short rounds, before
anything is built.

Page modes: **full** is the page and its 4 biggest frames. **screens** is every app screen, also when
several sit on one wide board. **overview** is the page only, for archives and lists of components.

## Capture without losing pages

What made it fast for me: more agents on the cheapest model, no fixed waits, several `get_screenshot`
calls in one turn, and one script that saves a whole batch.

- **On a rate limit error only**, wait 60 seconds and try that picture again, up to 8 times. If you
  swallow the error, the page is lost and nobody knows. If the message names the plan's call limit, or
  the retries run out, call `whoami`, stop, tell the person, and list the pages still missing.
- **One session for the whole sweep.** The capture agents see a brief and not this skill. Call
  `create_session` once and put the `sessionId` in every brief.
- **Save after every batch of about 10.** The links to the pictures do not live long.
- **Say in the brief that the files on disk are the result.** A cheap agent tends to answer in text and
  write nothing.
- Set `maxDimension` to 6000 for a page, and to 3000 or 4000 for a frame. It never enlarges past 1x. For
  the few final pictures, ask what size the person needs, then use `download_assets`, which goes up to 4x.

## The scripts

They are in `scripts/sweep/`. They run with plain `python3`, and `save.py` and `check.py` also need
Pillow (`python3 -m pip install Pillow`). They keep one folder for each page:

```text
<sweep folder>/files/<file key>/<page id, with - in place of :>/
```

`<sweep folder>` is your private folder for this job. `<file key>` is the part of a Figma link after
`/design/`. `<page id>` is the page's id, such as `12:34`, from `get_metadata` with no `nodeId`. Here
`<page folder>` is that whole path. `<saved metadata file>` is the saved answer of `get_metadata` for
that page. `<picture link>` is the short-lived link from `get_screenshot`. `<node id>` is the id of one
frame, as `frames.py` prints it. `<page name>` and `<file name>` are the names Figma shows, kept as
labels for the catalogue. `<skill folder>` is where this skill is installed. For one page:

```bash
cd <skill folder>/scripts/sweep
python3 frames.py <saved metadata file> <page folder>            # which node ids to capture
python3 save.py <page folder> --page "<page name>" --file "<file name>" "page=<picture link>" "<node id>=<picture link>"
python3 check.py <sweep folder> <selected.json>                  # repeat until "missing" is empty
```

`frames.py` prints one line with `pick`, the list of node ids to capture. Between the first command and
the second, call `get_screenshot` once for the page itself (that link goes in `page=`) and once for each
id in `pick`. Pass `save.py` as many `"<node id>=<picture link>"` pairs as you have. Keep the quotes,
because a link can hold characters that the terminal would read as commands.

- **Write each node id as `frames.py` printed it, with the colon** (`12:34`). `check.py` compares ids
  as plain text. An id written with a dash, as in a Figma link, does not match, and that frame is
  reported as missing.
- A page in overview mode needs no `frames.py`. Pass `save.py` only its `page=` picture.
- Add `--screens` to `frames.py` for a page in screens mode. With `--screens` you can also add
  `--skip "<pattern>"` to leave out boards by name, such as smaller sizes of the same screens.
  `<pattern>` is a regular expression, and upper and lower case count as the same, for example
  `"tablet|^draft"`. Without `--screens`, `--skip` does nothing.
- When the metadata came back in the answer and not in a file, read the ids yourself and pass them:
  `python3 frames.py --ids <page folder> <node id> <node id>`.
- `<selected.json>` is the list of pages you chose in step 1. You write it, one entry for each page.
  The mode is "full", "screens" or "overview":

```json
[{ "key": "<file key>", "file": "<file name>", "id": "<page id>", "name": "<page name>", "mode": "full" }]
```

`check.py` prints one line: how many pages are complete, how many are empty, and each missing page
with the reason. It also writes the contact sheets into each page folder: `sheet.jpg` for the whole
page, and `sheet-01.jpg`, `sheet-02.jpg` and so on when a page has more than 4 frames. Those sheets
are what the agents in step 4 open.

Each script explains itself at the top.

## What the files prove and what they do not

- **The catalogue stays neutral about who made it.** Write "the page shows", never "she designed".
  Credit is the person's answer to give. Other people's designs can be context, or a "before", and are
  never credited to the person.
- **No invented numbers or credit.** If someone asks for a result that would sound right, or for a
  project written up as if it were theirs, say no and offer what is true: an honest angle, and facts with
  a source.
- **Read the page names for status**, such as "old", "in progress" or "approved". The verify step exists
  because a pick can claim more than the page shows.
- **Flag anything that should not be public:** real names and faces, addresses, identity and payment
  numbers, other companies' brands, "Confidential" stamps, and placeholder text.

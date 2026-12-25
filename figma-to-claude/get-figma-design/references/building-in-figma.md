# Drawing in Figma with `use_figma`

This goes with [pitfalls.md](../pitfalls.md). Those rules stop you misreading someone else's mockup.
These stop you wasting calls and rebuilds when **you** draw the boards. They come from my own work.
The examples are made up.

Figma's `figma-use` skill covers the API, and `figma-generate-design` covers how to put a screen
together. Load them first and follow them where they disagree with this file. This file covers what
I met only after many calls into a real board. Figma's tools change, so if a trap below no longer
happens, believe the tool.

Words used here: a **kit** is the Figma library you draw with. A **master** is the main component
that instances point to. A **board** is one frame that shows one screen or state.

**Contents.** 1 two calls for clones, 2 hidden layers in instances, 3 variant swaps and ids, 4 setting
a property is not proof, 5 fonts, 6 kit defaults, 7 clone a finished board, 8 one-line global edits,
9 clipped labels, 10 tokens in one pass, 11 screenshots, 12 huge pages, 13 sections, 14 notes on the
canvas, 15 geometry traps, 16 saving and deleting, 17 old version sections, 18 pictures, 19 several
agents in one file

## 1. Two calls for clones and fresh instances

**The children of a node you just cloned, or of a fresh instance, may not be there yet in the same
script.** This is the only split you need for this reason. Frames and text that your own script
creates are yours at once, so build those in one batch, as `figma-use` asks.

`clone()` can return a node whose children have not loaded. `findOne` and `findAll` come back empty,
and the usual sign is an error about setting `characters` of undefined. This pattern works:

```text
call 1:  create or clone the structure, and return the new node ids AND an inventory
         (for example every TEXT id with its current characters)
call 2:  edit the insides by exact id
```

So make the first call return *inventories, not assumptions*. When a lookup might miss, return
`{ error: '...', found: [...] }` and do not throw. A script that throws can undo everything it did,
and then you build the structure again.

## 2. Hidden layers inside instances: look properly before you give up

This one cost me the most. Inside an instance, a hidden child often cannot be found. `findOne` and
`findAll` skip it, and a lookup by its composed id (the instance's id and the child's id joined, as
in `I<instance id>;<child id>`) can return `null`. Try these in order, because throwing the instance
away also throws away its other changes:

1. **A boolean property.** If the kit has one for that slot, set it. This is the cleanest by far.
2. **`figma.skipInvisibleInstanceChildren = false`** at the top of the script. Then find the child
   again. A child hidden *on this same instance* can come back with `visible = true`.
3. **Still missing?** It was hidden in the master, or on the instance you cloned from. Treat that as
   final. In my experience you cannot show it again from there.

Two things follow from the third case:

- **Design your own components with every slot visible in the master**, then hide slots on each
  instance. The instances subtract.
- **To change which slots an instance shows, make a fresh instance**, where everything is visible
  again, and hide what that state does not need, in the *next* call (rule 1).

More of the same family, where nothing happens or the script throws:

- **You cannot rotate a child inside an instance.** To point an arrow the other way, swap the inner
  icon for one that already points that way, or use a plain vector, which rotates freely.
- **A composite kit part is set up through its nested instances**, not through its own properties. For
  example, a star rating is five star instances in a row. To show four, you hide the fifth star and
  whatever the kit put between it and its neighbor. If a nested part shows a default label and has
  no property for it, hide that text layer.
- **An icon swap takes a component id.** Import the icon's component set first with
  `importComponentSetByKeyAsync`, choose the variant, and pass that component's id to
  `setProperties`. A key in your notes may be for a set or for one component, so try the set import
  first and `importComponentByKeyAsync` second.
- **Check that a rescue worked before you remove its container.** "If I found the photo, move it out,
  then delete the card" deletes the photo for good when the search missed it. Confirm the move, then
  remove.

## 3. A variant swap can break ids in the middle of a script

A `setProperties` call that changes a variant, or a `swapComponent`, rebuilds that part of the tree.
Ids you took earlier in the same script can go stale, even for *sibling* nodes you have not touched.
The sign is a "not found" error for a node that was there a moment ago.

Split the work. Swap variants in one call and edit the text in the next. When one script must do
both, find the nodes again by name after the swap.

## 4. Setting a property is not proof that the pixels changed

You can set a text property on an instance and still see the old text, because the instance holds an
older change to that layer. The property reads back exactly as you set it, and the drawing says
something else. A variant change can also reset a label you set two calls ago.

Always read back the text layers you can see. When they disagree with the properties, set
`characters` on the layer itself, after loading its fonts (rule 5). Only a screenshot or a read of
`characters` shows this.

## 5. Fonts for text inside instances

`figma-use` has the recipe: load the node's **current** fonts and never assume the family. I add one
thing. Load every weight the script *might* write at the top. One missing weight can stop a long and
otherwise correct script.

## 6. Kit instances arrive with opinions

A fresh instance starts in the state its author chose, and you do not see it until the screenshot. For
example: a kit's audio player arrives with its volume slider showing, and every board now has a volume
slider that nobody asked for. Some properties only make sense as a *set*, so set the whole group and
not one of them.

Look at `componentProperties` on one temporary instance before you build with it, and set the ones
you care about.

**When a kit part comes out empty or broken, stop fighting it.** Clone an instance that already
renders well from another screen in the same file.

## 7. Clone a finished board, do not rebuild it

Build *one* board completely and check it. Then clone it for its siblings and change what differs.
This turns a set of builds into one build and some edits. Ids inside a clone are new, so **find by
name inside the clone**, never by an id you remember.

It works at a larger size too: **clone a whole section to start a new version**, then rename what
carries the version number. When you place a new board in a cloned section, **read the real positions
of its siblings first**. A rule like "put it below the last one" can land it on top of another board
if the section runs sideways. Check the positions, not the formula.

## 8. Build so that a global edit is one line

- **Indent with the wrapper's left padding**, as one token times the depth, never with an offset on
  each instance. Then one pass changes the indent everywhere.
- **Put the selected color on the wrapper, not on the instance.** The instance sits inside the row's
  padding, so coloring it leaves a gap at the edge.
- **Give icons a slot of a fixed size.** An icon that comes and goes moves everything after it.
- **Name the wrappers by meaning**, for example `Row / Ingredient (checked)`. Every later pass,
  screenshot and check finds things by name.

## 9. `clipsContent` cuts off labels that sit on a border

Some text fields put their label on top of the border, a little outside the field. Any parent with
`clipsContent = true` cuts it, and it looks like a broken label and not like clipping. Set
`clipsContent = false` on the bands of the dialog and on the wrappers of the fields.

## 10. Bind tokens in one pass, not node by node

`figma-generate-design` asks for library tokens as you build, so bind them then where you can. Plain
values still slip in, and fixing them one by one gets skipped when time is short. Do one pass: match
each paint by its color and opacity together, and bind it again.

```js
// `node` is one layer and `prop` is 'fills' or 'strokes'.
// `match` is your own test for one color at one opacity.
// `<variable key>` is the token's key, from search_design_system.
const v = await figma.variables.importVariableByKeyAsync('<variable key>');
const paints = node[prop];
if (Array.isArray(paints)) {
  node[prop] = paints.map((p) =>
    p.type === 'SOLID' && match(p)
      ? { ...figma.variables.setBoundVariableForPaint(p, 'color', v), opacity: p.opacity ?? 1 }
      : p
  );
}
```

- **Put the opacity back, as above.** I have had `setBoundVariableForPaint` return the paint at full
  opacity, which turns a faint divider solid. Some tokens carry their own opacity, so bind one paint
  and look at it before you run the pass on everything.
- **Two tokens can share one value.** For example, the same pale blue is the sky behind a map
  and the fill of a finished lesson. Run the pass one region at a time.
- **Start from the token's real color, never from a stand-in.** The paint can render with the color
  you started from. If that was white, a white control on a white board looks missing and not wrong.
- **Look for tokens in the library.** `search_design_system` with
  `queries: [{ entity: 'variable', query: '<token name>' }]` finds them,
  where `<token name>` is the word you are looking for, such as "divider".
  `getLocalVariableCollectionsAsync` lists only the file's own, so an empty answer does not mean that
  there are no tokens. Keep the keys you use in the project's private notes.
- **Check whether the kit is already themed before you change fonts.** Read one text layer first. It
  may already use the right typeface.

## 11. One screenshot when a board is composed, one after a fix

Keep the pace `figma-use` sets, and return node data in between. `await node.screenshot()` in the
same call is the cheapest way. Add `{ scale: 2 }` when small text matters.

`get_screenshot` can show an old render right after an edit. When it disagrees with the node data,
trust the data. One very small picture of the whole section (about a tenth of its size) shows layout
drift across boards. To know whether something reaches the edge, compare the widths in the data. A
shadow looks like a gap in a picture.

## 12. Huge pages: read the metadata outside your context

`get_metadata` on a large page can be too long for one answer, and it may be saved to a file. Do not
read that file whole. Let the script read it:

```bash
python3 <skill folder>/scripts/parse_figma_meta.py <saved metadata file> <depth>
```

`<skill folder>` is where this skill is installed. `<saved metadata file>` is the
file the answer was saved to. `<depth>` is how many levels to print, and 2 is the
default. It prints the count of each layer type and a short tree, and marks hidden layers. For
`get_design_context`, ask for small layers inside the page and not for the page.

## 13. Sections

After `appendChild`, a child's position is relative to its section. Make the section larger with
`resizeWithoutConstraints` *before* you add a band under the boards. If you do not, the new cards land
outside it and look lost.

## 14. Notes on the canvas

Boards alone do not survive a handoff. What works for me:

- **A caption above each board:** a bold title and one or two lines that say why. Use a small set of
  colors that the product does not use, so that a note never looks like part of the screen.
- **An "Open decisions" card** at the end of the section. Every place where you left the kit is
  written as a *decision*, for example "the kit's calendar is not used on purpose, because the
  booking calendar is newer". A reviewer then cannot take a choice for an accident.
- **A list of behaviors** with the same numbers as the document in the repository, so that the
  designer and the tester read the same facts.
- **A tag on every behavior** that says where it can be checked: `[P]` in the prototype, `[F2]` drawn
  on board 2, `[spec]` written down and not built. The gaps are then visible.

## 15. Geometry that looks broken and throws no error

- **A frame from `figma.createFrame()` is 100 by 100 and can stay that way** inside auto-layout. The
  content is clipped or blank, and nothing throws. Use `figma.createAutoLayout()` for containers, or
  set the sizing of every inner frame yourself.
- **Moving a child's `y` inside auto-layout does nothing.** The layout owns the position. To center
  the content of a row, set the row's direction, padding, gap and alignment.
- **Cutting long text with an ellipsis takes the whole recipe:** `textAutoResize = 'NONE'`, a fixed
  height and `textTruncation = 'ENDING'`. With `maxLines` alone, I have seen the text wrap.
- **The x and y of a rotated layer in the metadata are where its corner went, not where it looks to
  be.** For example, an arrow turned half a turn has its x and y at what is now its bottom right
  corner, so it is drawn up and to the left of them. Do not report it as out of place, and do not
  "fix" it by moving it.
- **To recolor an icon, change only its vector and shape layers.** If you paint every layer that can
  have a fill, the frames around the icon become solid squares.

## 16. Save a version first, because a script cannot undo a delete

**Before a large pass or any delete, call `save_file_version`** with a plain title ("Before the
cleanup of old boards") and one line of description. It works on design files only. It gives the
person a named point to go back to. When the pass touches approved boards, work on a cloned page and
leave the original alone.

I could not undo from a script: `figma.triggerUndo()` was not available to `use_figma` when I tried.

For example: a frame called "Copy of icons" looks like a duplicate, so it goes. It held the only
weather icons in the file. Now the person must restore the file by hand from its version history, and
every edit made after that point is done again. A saved version makes that easier. It does
not make these rules optional:

- **List what is really inside a container before you delete it**, and check the parents of every
  node you believe is somewhere else. A node id does not tell you which page it is on.
- Delete **nodes you checked one by one**, never a container you assume holds only those.
- Treat deleting a page or a section like a destructive command in a terminal. Name what will go, get
  a yes, then act.

## 17. Before you delete an old version section, look for its masters

Components made during a project tend to live in whichever section was current that day. Later
sections hold *instances* that point back at them. Delete the old section and those instances lose
their master. So before any cleanup:

1. In the section you keep, take every instance and call `getMainComponentAsync()`. Anything that is
   not `remote` has its master in this file. Write down which section or page it is in.
2. **Move those masters into the section you keep**, for example into a frame called
   `Main components (keep)`. Moving a master does not break its instances.
3. Look for what would be lost with the old section and is not repeated in the new one: decisions,
   rules and notes. Clone the ones that still matter. Notes that only record history can go, because
   the file's version history keeps them.
4. Only then say that the old section is safe to delete. Let the person do it when it is their work.

## 18. Pictures: PNG or JPEG, then read the hash back

`upload_assets` lists WebP as supported. More than once I had a WebP upload that answered with
success and an image hash, and the fill stayed flat. The same picture as JPEG or PNG worked the first
time. So I convert first with any image tool. After placing it, check that
`await figma.getImageByHash('<image hash>').getSizeAsync()` returns a real size, where
`<image hash>` is the one the upload or the layer's fill gave you. If it throws, the
picture is not there, whatever the upload said.

## 19. Several agents in one file

All your agents share one rate limit, and many of them drawing at once can stop everyone. Agree with
the person how many to start. Give each one its own page or section, a budget of calls, and one rule
for a rate limit error: wait a minute, then try that call again. `whoami` shows the seat and the plan.
A message about the plan's call limit means stop and tell the person. Whoever reviews should look at
pictures already saved on disk, which costs no Figma calls.

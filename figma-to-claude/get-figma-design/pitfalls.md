# Design-reading pitfalls

Read this before you **implement** UI from a Figma frame, and before you **review** a build against one.

Each of the first ten rules is here because the misreading it prevents shipped in real product work and
had to be caught in review. Mockups are read, not seen. Most design bugs come from *plausible
misreadings* of a correct fetch: the pixels looked right and the reading was wrong. Rules 11 to 13 come
from my later design work. The examples are all made up, numbers included.

Does the project have its own notes file? Read it too (`docs/figma-project-notes.md`, or the path its
`CLAUDE.md` names). A codebase can defeat a value that you read correctly.

**Contents.** 1 screenshots, 2 the component they meant, 3 placeholders, 4 icons, 5 states, 6 silence,
7 sibling mockups, 8 copy, 9 the theme, 9a the component you reuse, 10 the review bar, 11 spacing is
structure, 12 a frame drawn at a scale, 13 emoji and stand-in pictures, then the output habit and when to
stop

## 1. Never measure a screenshot

**The trap.** A screenshot bakes in the shadow around a layer and the scale it was rendered at. A number
taken from it looks precise, and it is wrong.

**In a real product.** I once shipped a panel about 30 pixels too wide, because its size came from a picture that included the
shadow. For example: a recipe card
has a soft shadow. Its picture is larger than the card on every side. Build that size and no card lines up
with the grid. Scale does the same: a cinema seat map is 2,400 wide, its picture arrives 1,024 wide, and a
seat measures 17 in the picture. In the data it is 40.

**Catch it.** Take every dimension from the layout values in `get_metadata` and `get_design_context`. Use
the screenshot to *understand*, never to quote a number.

**The one exception** is a question the data cannot settle, usually smaller than a pixel. Then compare an
export of the frame with a render of the page at the same scale, and write that the answer came from
pixels. Borders are the common case. Figma leaves a border out of a layer's size, a CSS border can add to
it, and the data may not say which side of the edge it is drawn on. The export shows it.

## 2. Build the component they meant, not its lookalike

**The trap.** Two components can look the same and behave differently, for the keyboard and for a screen
reader too. You pick one from the pixels.

**In a real product.** Choosing by looks once cost me a full feasibility study on the wrong control: a menu that
had been drawn as a menu, taken for an autocomplete. One look at the component's name would have saved it. For example: a train ticket app shows
three pills in a row, One way, Return and Open return. They look like tabs. The component is called "Single choice", so it
is a set of radio buttons in a form. Tabs would switch a panel that does not exist.

**Catch it.**

- A mockup carries its intent: the layer's name, the component's description and its links to
  documentation, the variant properties (such as `Shape=Round`, `Checked=True`), and a Code Connect
  mapping when there is one. Read them first and use the shape last.
- The read-only tools may not give you the variant property. `get_metadata` and `get_design_context` did
  not return it in real use, and `get_context_for_code_connect` failed on the instances tried. Then match
  the instance by eye with the versions on the main component's page, and write "variant matched by its
  look". If you cannot, write "unknown".
- When the named component cannot do what the screen needs, say so and ask. Do not pick in silence.

## 3. Placeholder content is not a specification

**The trap.** Mockups are full of scaffolding: rows that repeat the same sample label, a generic icon slot
wrapped around the real asset, sample counts, one sample name. It is drawn as carefully as the rest.

**In a real product.** A size that only fitted the sample gets shipped as a fixed number. For example: a
bakery app has a tag that says "Sourdough" and is 96 wide. The tag has 12 of padding on each side and
wraps its text. The specification is the padding. With "Rye" in it, the tag is narrower.

**Catch it.**

- **What a placeholder shows about anatomy is unspecified.** Repeated sample rows tell you nothing about
  pictures, second lines or check marks in the real ones. Report the gap ("the mockup does not say what a
  row holds"). Do not invent and do not assume.
- **Separate fixed values from values that follow the content.** Ask of every number: would this change if
  the content changed? If yes, build the rule and not the number. The rule can also be about another part,
  such as "as wide as the part it opens from".
- **Ask it of the frame itself too.** A frame's height is often only the length of its sample content.
  Compare it with the frames beside it before you report that something does not fit. For example: a
  library's search page with two books is short, and the same page with twenty books is five times as
  tall. The short one is not a limit. Widths work the same way: a search field 560 wide in a frame 640
  wide, with 40 on each side, means "fill, minus the padding". A designer can forget to set a layer to
  fill, so a fixed width in the file is not proof that a fixed width was meant.

## 4. Icons: match the drawing, not the name

**The trap.** The icon mistakes that cost most are the ones with a plausible name. A slot keeps the name of
whatever was there first, or a generic one.

**In a real product.** Four icons once shipped as the filled versions of outlined ones, and survived a round of
review, because the names in the code looked right. For example: in a reading app a layer is called "bell". The drawing is a bell with a line through it,
which means muted.

**Catch it.**

- **The truth is the drawing plus the component's description.** Download the asset, look at it, then find
  the icon in the code that matches.
- **Filled and outlined are two different icons.** An outlined bookmark can mean "not saved" and the filled
  one "saved". When it must be exact, compare the **SVG path data** of the design's icon and the one you
  chose. A reviewer should be able to compare the `d=` strings.
- **A project's own SVG files are often exact copies** of one version of an icon from a public set. Compare
  their paths to find out which one before you replace them.
- If no icon in the project matches, use the asset from the design. Do not take the nearest one.

## 5. States: know which one is the resting one

**The trap.** A part drawn hovered, focused or selected may be the *intended default*, chosen on purpose. Or
it may only be a picture of that state.

**In a real product.** The build either loses a look the designer wanted at rest, or shows an interaction
state all day. For example: a museum guide lists its rooms, and the second one has a thick ring. The variant
says "Focused". The ring is for a person who uses the keyboard. It is not a mark for the second room.

**Catch it.**

- Read the variant property. If the mockup shows anything but the ordinary state as its main picture, ask
  which state is at rest. If no tool gives you the property, pitfall 2 says what to do.
- Write down every state's values while you are there: the tint and its strength for hover and selected, the
  focus mark, the disabled look, with the token names where there are any. A review will ask for them one at
  a time otherwise.
- List the states nobody drew.

## 6. A mockup's silence is not a decision

**The trap.** A mockup that shows a few items does not mean that the real surface has only those.

**In a real product.** Something people use today disappears, because nobody drew it. For example: a weather
page has temperature, wind and pollen. The new mockup shows temperature and wind. Ask about pollen, and
until someone answers, keep it.

**Catch it.** Count what the product has today: variants, pages, items. When the mockup covers fewer, this is
my default: **everything that exists today ships, the items with no mockup are built to match in the
mockup's language, and the gaps are flagged, not dropped.** Never turn a mockup into a list of what is
allowed without asking.

## 7. Sibling mockups disagree, and the one pointed at last leads

**The trap.** The same part can differ from one frame to the next, in a color, a mark or a place. Each frame
looks finished on its own.

**In a real product.** Two people build the same part from two frames, and both can show a source. For
example: in one frame of a train ticket the platform sits above the time, and in another it sits below.
Which one is the ticket?

**Catch it.**

- When two frames disagree about one part, **flag it and ask which one rules**. Do not pick in silence.
- The frame the person pointed at most recently takes over from an older reading. Say that you are following
  it, and why. Design files change in the middle of a project. A name or a place on the page proves nothing
  about age.
- Write the winning frame down in a comment beside the code (its name and the date, and its node id if the
  repository is private), so the next dispute has a record to look at.

## 8. Copy: trace every string to its source

**The trap.** The words in the mockup look like the words to type. The product keeps its words somewhere
else: in the code, in a translation file, in a content system or in a service outside the repository.

**In a real product.** A string that is missing at its source can show its raw key to the people who use the
product, in place of words. If the translations are served from outside, a search in the repository proves
nothing. For example: a gym app's design says "Book your spot". The project has "Reserve a place", and the
Spanish version has nothing. That is two questions. Is this new copy, and who writes the Spanish?

**Catch it.** Match the exact copy to a real string where the product keeps it. Give a fallback with the
mockup's exact copy where the project allows it, and list the missing strings so that someone adds them.

## 9. The theme eats your value, so check the rendered result

**The trap.** Writing the right value in the code is not the same as the person seeing it. A project's theme
can hold a stronger rule than yours for any property, one that forces another value or removes yours. Check
radius, spacing, type, color, shadow and icon size.

**In a real product.** The code looks right in review and the page is wrong. For example: the design has
square photos, and you write a radius of 0. The theme rounds every picture by 10, with a rule that wins. The
photos on the page have round corners.

Browsers and components have defaults of their own too:

- A text input can take its width from a count of characters and not from the text it shows, so a short value
  can still be cut off. The fix is to size the field from a hidden copy of the real text.
- A popup can take the width of the part it opens from.
- A badge or a marker can be placed by an offset of its own, whatever padding you set.

**Catch it.** After building, check the **computed** style or a real browser render for the few values the
mockup cares most about. The project's notes file is where its known offenders are listed, so read it first
and add the new ones you find. Where the theme fought you, leave a comment that names the rule you beat.

## 9a. The component you reuse overrides the design too

**The trap.** Checking the theme is not enough. A shared component carries values of its own, and they beat
both the theme and your intent. It is silent, because you never wrote the wrong value anywhere.

**In a real product.** The token is right, the theme is right, and the page is still wrong. The number sits in
a file you did not touch, so a review of your change shows neither the wrong value nor the right one. For
example: a language course uses the project's progress bar. The design wants it 14 tall with square ends. The
component is always 6 tall and always round, whatever you ask, and says so only inside its own file.

**Catch it.** Before you reuse a component to match a mockup:

- **Open it and read every style it sets by itself**, on the path your content takes: its wrapper, the type
  style it picks, the sizes, weights and colors it fixes, and what it forces on the icon or text you pass in.
  Compare each with the design you just read.
- **Pin the design's values where you use it.** Do not lean on a default that you believe is right. A default
  that another component defeats looks the same in code review as one that works.
- **A difference you find is a decision, not a detail.** If the shared component is wrong for every screen, fix
  it there and say who else changes. If only this screen is different, override it here and say why. "It
  matches the one beside it" does not excuse shipping what the mockup contradicts. Raise it instead.
- **Reuse is still the default.** The point is not to build it by hand. Borrowing a component means taking on
  its opinions, so read them.

## 10. The review bar

When you review a build against a mockup:

- **Fetch the design again yourself.** Never review against the builder's summary, because it carries the
  builder's misreadings. A fresh fetch is what catches padding, shadows and icon variants.
- **Compare part by part**, in a table of expected against actual: size, spacing, radius, color, type, copy,
  icon, states. Read the actual value from the page as drawn, not from the code. That means the browser's
  computed style and measured boxes first. When the two sides differ by about a pixel or less, check the
  painted pixels (the exception in pitfall 1).
- **Check layout claims in a real browser**, or ask the builder to show it. Anything about hugging the content,
  cutting off long text when space is tight, scrolling or staying attached to another part needs a page you
  can open. Try a long text, a short one and a narrow window, and try them again after every correction,
  because a fix can break them. A fixed size in the build is suspect when the design's padding, gaps and parts
  add up to the same number. If you could not check something, write "not checked", never "fine".
- **A difference a designer would notice must be fixed.** An icon that is "close enough" is not. If you think a
  difference is on purpose, ask. A difference you can measure and nobody would notice is "negligible". Write
  its size, so the person can disagree.

For example:

| Part | Fact | Expected (design) | Actual (browser) | Result |
| --- | --- | --- | --- | --- |
| Seat | width | 40 | 40 | match |
| Seat, taken | icon | filled cross | outlined cross | must fix |
| Price line | copy | "Total for 2 seats" | "Total: 2" | must fix |
| Price line | left edge | 24 | 24.3 | negligible |
| Pay button | disabled look | not drawn | grey at half strength | ask |

## 11. "The spacing is bad" is usually about structure, not numbers

**The trap.** A designer says the spacing is bad, and you start nudging values.

**In a real product.** The real defect is often **grouping**. When every gap in a panel is the same, nothing
reads as a group, and no single number is wrong. The other common one is **alignment**. For example: in a
recipe app, a note under an ingredient starts at an inset of its own. The fix is not a rounder number. It is to
start the note where the ingredient names start.

**Catch it.** Make bands (for example a heading, the fields and the buttons), each with its own padding, and
smaller gaps inside a band than between bands. Find the shipped component's real structure, because its code
has the exact padding, radius and shadow. Copy its *bands*, and only then argue about pixels. Look for these in
the same pass: a band with no divider where the reference has one, icons at the end of a row that do not line
up with the header above them, and a "gap" that is really a shadow.

## 12. A frame can be drawn at a scale

**The trap.** A frame can be an enlarged copy made for a presentation, such as a phone screen drawn at three
times its size. The layout data is then correct and still not the product's size.

**In a real product.** Every drawn size is wrong by the same factor, so they all agree with each other and
nothing looks odd.

**Catch it.** Compare a token's value with its drawn size: a radius token of 8 drawn at 24 means three times.
Keep Figma's numbers, write the scale you suspect, and ask. Do not divide in silence.

## 13. Live emoji and stand-in pictures

**The trap.** Emoji typed as text are drawn by each machine's own font, so they will not match across machines.
Sample photos look like final ones.

**In a real product.** Someone replaces live text or emoji with pictures so that a comparison goes green.
Pictures of text score better in a pixel comparison, and they are a worse build.

**Catch it.** Say which pictures are stand-ins. Keep emoji as text and say so. Only the person may approve
leaving them out of a comparison.

## Output habit

When you finish reading a frame, write the reading down before any code. It turns "I looked at the mockup"
into something that can be proved wrong. The builder builds from it, the reviewer checks it against a fresh
fetch, and the person can say "you read that wrong" while it is still cheap.

It holds at least: what each component is meant to be, which values are fixed and which follow the content, the
token names, the states shown and the ones nobody specified, the copy strings, and the open questions (conflicts,
placeholder gaps, missing states). "Shape only" is an honest answer to "what is this part", and it becomes a
question. If the data does not say, write "unknown". The headings are in [SKILL.md](SKILL.md), under "Output
format".

## Stop when you catch yourself

- "It looks about 300 wide." You are measuring a picture.
- "Those are tabs, I can see the pills." You are naming a component by its shape.
- "The mockup does not have it, so I removed it."
- "The two frames differ, so I took the nicer one."
- "I set the right value, so it is right." Check what is drawn.
- Writing code before the reading is written down.

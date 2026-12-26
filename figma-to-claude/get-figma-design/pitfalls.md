# Design-reading pitfalls

Read this before you **implement** UI from a Figma frame, and before you **review** a build against one.

Each of the first ten rules is here because the misreading it prevents shipped in real product work and
had to be caught in review. Mockups are read, not seen. Most design bugs come from *plausible
misreadings* of a correct fetch: the pixels looked right and the reading was wrong. Rules 11 to 13 come
from my later design work. Every "for example" is made up, numbers included. Rules 14 to 16 come from a
boarding pass screen of my own, built with this skill in December 2026, and their words and numbers are real.

Does the project have its own notes file? Read it too (`docs/figma-project-notes.md`, or the path its
`CLAUDE.md` or its README names). A codebase can defeat a value that you read correctly.

**Contents.** 1 screenshots, 2 the component they meant, 3 placeholders, 4 icons, 5 states, 6 silence,
7 sibling mockups, 8 copy, 9 the theme, 9a the component you reuse, 10 the review bar, 11 spacing is
structure, 12 a frame drawn at a scale, 13 emoji and stand-in pictures, 14 a font you may not ship,
15 what the fetched code leaves out, 16 computed and painted, then the output habit and when to stop

## 1. Never measure a screenshot

![From product work. Illustration. What the picture holds. A panel with a soft shadow on every side. An outline takes in the shadow too, and is marked "the picture". It is plainly wider than the panel. What the data holds. The same panel. An outline follows its edge and is marked "the layer". The wider outline of the picture is dashed around it.](pictures/pitfall-01.png)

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

![From product work. Illustration. Its name in the file: menu. A closed field with a small arrow at its end. When you open it, it is a list to choose from. Taken for: autocomplete. The same closed field, drawn the same. When you open it, you type in it and the list gets shorter.](pictures/pitfall-02.png)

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
- The read-only tools only sometimes give you the variant property. In real use `get_metadata` and
  `get_design_context` returned it for some instances and not for others, and `get_context_for_code_connect`
  failed on the instances tried. Fetching the component set itself can give the names. If not, match
  the instance by eye with the versions on the main component's page, and write "variant matched by its
  look". If you cannot, write "unknown".
- When the named component cannot do what the screen needs, say so and ask. Do not pick in silence.

## 3. Placeholder content is not a specification

![From this boarding pass. Real crops of the frame and of the page. The frame, with its sample words. The four flight details of the frame: FLIGHT KL0792, GATE 12C, DEPARTURE 11:00 PM and ARRIVAL 9:00 AM. They are marked 86, 45, 107 and 101 wide, with 19 between them and 16 at each side. The page, with longer words. The same row on the built page with longer words. FLIGHT KL07921, GATE D12C and DEPARTURE 11:00 PM spread over the row, 16 from each side, and ARRIVAL 10:00 AM goes to a second row.](pictures/pitfall-03.png)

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

![From this boarding pass. Real outlines, from the design's files and the kit's. The design's drawing. Two icons. A walking person with one arrow to the right, the arrow ringed. A check with round ends. The kit's icon of the same name. The kit's walking person has two arrows, ringed, one each way. The kit's plain check has sharp ends. Its rounded check is the design's drawing.](pictures/pitfall-04.png)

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
  chose. Equal `d=` strings settle it. Different strings do not, because the two icons can be drawn on boxes
  of different sizes. Scale both to one grid and compare the outlines.
- **A script can compare a whole icon package.** On the boarding pass, 10,737 files took 9 seconds. It showed
  that no icon there matched one of the drawings, although one had its name.
- **A project's own SVG files are often exact copies** of one version of an icon from a public set. Compare
  their paths to find out which one before you replace them.
- If no icon in the project matches, use the asset from the design. Do not take the nearest one.
- **Names of text layers mislead too.** A copied layer can keep the words of the first one. Read the text, not
  the layer's name.

## 5. States: know which one is the resting one

![From this boarding pass. Real crops of the frame and of the page. Drawn in the design. Steps 2 and 3, LUGGAGE and BOARDING, not done: a basket and a walking person, each in a ring, with a dashed line between them. Made up by the build. The same two steps on the page, set to done: each has a check on a white disc in place of its icon, and the line between them is solid.](pictures/pitfall-05.png)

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

![From product work. Illustration. The product today. A list with three plain rows. The new mockup. The same list with two rows. The third place is a dashed, empty row with a question mark.](pictures/pitfall-06.png)

**The trap.** A mockup that shows a few items does not mean that the real surface has only those.

**In a real product.** Something people use today disappears, because nobody drew it. For example: a weather
page has temperature, wind and pollen. The new mockup shows temperature and wind. Ask about pollen, and
until someone answers, keep it.

**Catch it.** Count what the product has today: variants, pages, items. When the mockup covers fewer, this is
my default: **everything that exists today ships, the items with no mockup are built to match in the
mockup's language, and the gaps are flagged, not dropped.** Never turn a mockup into a list of what is
allowed without asking.

## 7. Sibling mockups disagree, and the one pointed at last leads

![From this boarding pass. Real crops, at one scale. The frame. The route in the frame: GRU solid, RTM in outline over its end. Between the U and ROTTERDAM there is 12 of blue. GRU and RTM are both at 112. The pink picture. The same route in the pink picture, brought to the frame's scale. GRU is larger, at 115.79, and only 4 of blue is left before ROTTERDAM. RTM is at 112.](pictures/pitfall-07.png)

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
  repository is private), so the next dispute has a record to look at. When ids must stay out, the name and
  the date are enough.

## 8. Copy: trace every string to its source

![From this boarding pass. The page, and the words listed in the review's table. Where they are. The built page, small, with six numbers: 1 the back arrow, 2 the row of steps, 3 the route, 4 the name, 5 the QR code, 6 the browser's tab. On the page, in no design. Six strings, by their numbers. Five are spoken by a screen reader: "Back", "Progress", "From GUARULHOS, GRU, to ROTTERDAM, RTM", "Passenger: GABRIEL MORAIS" and "Boarding pass code". The sixth is the tab's title, "Boarding pass".](pictures/pitfall-08.png)

**The trap.** The words in the mockup look like the words to type. The product keeps its words somewhere
else: in the code, in a translation file, in a content system or in a service outside the repository.

**In a real product.** A string that is missing at its source can show its raw key to the people who use the
product, in place of words. If the translations are served from outside, a search in the repository proves
nothing. For example: a gym app's design says "Book your spot". The project has "Reserve a place", and the
Spanish version has nothing. That is two questions. Is this new copy, and who writes the Spanish?

**Catch it.** Match the exact copy to a real string where the product keeps it. Give a fallback with the
mockup's exact copy where the project allows it, and list the missing strings so that someone adds them. A number that
follows from others, such as a total or a discount, is computed from them and never typed, or it is wrong after the
first price change.

## 9. The theme eats your value, so check the rendered result

![From this boarding pass. Drawn from the project's notes, not a screenshot. The theme and the kit. Two boxes joined by an arrow. The theme names a font of its own. The kit adds its letter spacing only when the font is its own default. What every text gets. One box. Letter spacing on every text: normal, measured in the browser.](pictures/pitfall-09.png)

**The trap.** Writing the right value in the code is not the same as the person seeing it. A project's theme
can hold a stronger rule than yours for any property, one that forces another value or removes yours. Check
radius, spacing, type, color, shadow and icon size.

**In a real product.** The code looks right in review and the page shows something else. For example: the design has
square photos, and you write a radius of 0. The theme rounds every picture by 10, with a rule that wins. The
photos on the page have round corners.

Browsers and components have defaults of their own too:

- A text input can take its width from a count of characters and not from the text it shows, so a short value
  can still be cut off. The fix is to size the field from a hidden copy of the real text.
- A popup can take the width of the part it opens from.
- A badge or a marker can be placed by an offset of its own, whatever padding you set.

**Catch it.** After building, check the **computed** style or a real browser render for the few values the
mockup cares most about. The project's notes file is where its known offenders are listed, so read it first
and add the new ones you find. If the rule is the product's own choice, it stays, and you list the difference
(pitfall 9a). If nobody chose it, beat it, and leave a comment that names the rule.
Computed style is not enough for a stand-in font (pitfall 14) or a thin line (pitfall 16). Look at the
painted pixels there, every time.

## 9a. The component you reuse overrides the design too

![From this boarding pass. Two real renders, at one scale. The kit's row, as it comes. The kit's first two steps with nothing pinned, on white: blue circles of 24, one with a check and one with the number 2, near black labels under them and a thin grey line. The label is 14, weight 500, 16 under the icon. The line is 1 thick, #bdbdbd. The page, with each value pinned. The same two steps on the built page, on blue: white circles of 40 with the design's icons, white labels over them and a thicker white line. The label is 16, 12 above the circle. The line is 1.457 thick.](pictures/pitfall-09a.png)

**The trap.** Checking the theme is not enough. A shared component carries values of its own, and they beat
both the theme and your intent. It is silent, because you never wrote the wrong value anywhere.

**In a real product.** The token is right, the theme is right, and the page still differs from the design. The
number sits in a file you did not touch, so a review of your change does not show it. For example: a language
course uses the project's progress bar. The design wants it 14 tall with square ends. The component is always 6
tall and always round, whatever you ask, and says so only inside its own file.

**Catch it.** Before you reuse a component to match a mockup:

- **Open it and read every style it sets by itself**, on the path your content takes: its wrapper, the type
  style it picks, the sizes, weights and colors it fixes, and what it forces on the icon or text you pass in.
  Compare each with the design you just read.
- **The product's own value wins**: a token, or a shared component's size, corner, spacing or motion. Keep it and list
  the difference. The one exception is a design that changes it on purpose, and a comment or the person says so. A
  drawing that differs does not say so by itself.
- **Never reach into a shared part to force the drawing**, neither with a style aimed at its insides nor by redrawing it
  for everyone. If it looks wrong for every screen, say who else uses it, and ask.
- **Pin only against a default that the product never chose**, such as a kit's in a new app. There, write the design's
  value where you use the component.
- **Reuse is still the default.** The point is not to build it by hand. Borrowing a component means taking on
  its opinions, so read them.

## 10. The review bar

![From this boarding pass. Real crops of the page. The page, with the sample name. MORAIS, with LAST NAME right after it. A mark shows where the label starts. The page, with a very long name. VASCONCELOS-ALBUQUERQUE, on two lines at the left, and LAST NAME alone at the far right. A line marks the empty space between them. Under them, FIRST NAME and MAXIMILIANO in outline.](pictures/pitfall-10.png)

When you review a build against a mockup:

- **Fetch the design again yourself.** Never review against the builder's summary, because it carries the
  builder's misreadings. A fresh fetch is what catches padding, shadows and icon variants.
- **Compare part by part**, in a table of expected against actual: size, spacing, radius, color, type, copy,
  icon, states. Read the actual value from the page as drawn, not from the code. That means the browser's
  computed style and measured boxes first. When the two sides differ by about a pixel or less, check the
  painted pixels (the exception in pitfall 1). Do it always for a stand-in font and for thin lines
  (pitfalls 14 and 16).
- **Check layout claims in a real browser**, or ask the builder to show it. Anything about hugging the content,
  cutting off long text when space is tight, scrolling or staying attached to another part needs a page you
  can open. Try a long text, a short one, several widths and the text enlarged in the browser, and try all of them
  again after every correction, because a fix for one width can break another. To try another text, change the
  data and not the open page, or you skip the code that fits the text and report a fault that is not there. To
  find what sticks out, compare the box of each text with the edges of the screen. The page's scroll width says
  nothing when the screen clips what hangs out. A fixed size in the build is suspect when the design's padding,
  gaps and parts add up to the same number. If you could not check something, write "not checked", never "fine".
- **A difference a designer would notice must be fixed**, unless it is the product's own value (pitfall 9a). That row is
  "ask", with the value and where it lives. An icon that is "close enough" is not a match. If you think a
  difference is on purpose, ask. A difference you can measure and nobody would notice is "negligible". Write
  its size, so the person can disagree.
- **Write down where you drew the line.** On the boarding pass the reviewer used this for the painted edge of a
  letter, for each edge and not for the whole width: under 4 is negligible, 4 to 7 is ask, 8 or more is must
  fix. It is a starting rule from one screen. Put yours above the table, so the person can change it.
- **Let a row point to its cause.** When a row differs because of something in another row, keep its mark and add
  "follows row 5". One decision then settles them all.
- **What nobody drew is a row too.** The build may hold a state, a focus mark or words for a screen reader that
  somebody made up. Mark it "ask".
- **Do not propose a number solved from the sample.** Spacing that makes one name fit is wrong for the next one
  (pitfall 3). When there is no honest fix, the row goes to the person as a decision, and an open row is a
  normal end to a review.
- **The list of accepted differences starts empty.** The first review fills it, with what the person then accepts.

For example:

| Part | Fact | Expected (design) | Actual (browser) | Result |
| --- | --- | --- | --- | --- |
| Seat | width | 40 | 40 | match |
| Seat, taken | icon | filled cross | outlined cross | must fix |
| Price line | copy | "Total for 2 seats" | "Total: 2" | must fix |
| Price line | left edge | 24 | 24.3 | negligible |
| Pay button | disabled look | not drawn | grey at half strength | ask |

## 11. "The spacing is bad" is usually about structure, not numbers

![From product work. Illustration. One gap everywhere. Five blocks in a column: a heading, two fields and two buttons, with the same gap between all of them. Nothing reads as a group. Three bands. The same five blocks in three bands: the heading, the fields, the buttons. The gaps inside a band are smaller than the gaps between bands.](pictures/pitfall-11.png)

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

![From this boarding pass. Real crops, at their true relative size. The frame. The top of the frame, marked 428 wide. Its copy in the pink picture. The top of the same screen in the pink picture, marked 489.102 wide, which is 428 times 1.14276. A dashed line shows how far the frame reaches.](pictures/pitfall-12.png)

**The trap.** A frame can be an enlarged copy made for a presentation, such as a phone screen drawn at three
times its size. The layout data is then correct and still not the product's size.

**In a real product.** Every drawn size is wrong by the same factor, so they all agree with each other and
nothing looks odd.

**Catch it.** Compare a token's value with its drawn size: a radius token of 8 drawn at 24 means three times.
Two more signs help when the file has no tokens: a copy that still carries the original frame's name, and font
sizes with odd fractions. Keep Figma's numbers, write the scale you suspect, and ask. Do not divide in silence.

## 13. Live emoji and stand-in pictures

![From this boarding pass. The picture file itself. The picture in the file. The QR code as the file holds it: white squares on the screen's blue. What is in it. Three notes: it scans, it holds a link to a page on Dribbble, and a real pass would carry the pass's data.](pictures/pitfall-13.png)

**The trap.** Emoji typed as text are drawn by each machine's own font, so they will not match across machines.
Sample photos look like final ones.

**In a real product.** Someone replaces live text or emoji with pictures so that a comparison goes green.
Pictures of text score better in a pixel comparison, and they are a worse build.

**Catch it.** Say which pictures are stand-ins. Keep emoji as text and say so. Only the person may approve
leaving them out of a comparison.

## 14. A font you may not ship

![New, from this boarding pass. Real crops, at one scale. The design's font. FIRST NAME and GABRIEL in the frame. GABRIEL is marked 243 wide, and FIRST NAME ends at 172. A free stand-in. The same two on the page. GABRIEL is marked 251.4 wide and starts further left, over the dashed line at 172 where the label should end. FIRST NAME ends at 163.59.](pictures/pitfall-14.png)

**The trap.** The design names a typeface, and the project may have no licence to ship it. Every width in the
design is fitted to that font's letters. A stand-in moves things, even when every size you wrote is right.

**In a real product.** From a boarding pass screen of my own, December 2026. Its typeface has no free web
licence, so a free one stood in, resized to give capitals of the same height. At that height some of its
letters are wider. The name "GABRIEL" came out 251.4 wide, and the design has 243. The word is held at its right
end, so it grew to the left and pushed the label beside it 8.4 out of place. The computed type size and line
height of both matched the design. Those are the two rows the review marked "must fix". They are still open,
because the way out is a decision and not a correction.

**Catch it.**

- **Ask before the build.** Write down the family, the styles and whether the project may ship them. If it may
  not, or nobody knows, that goes first in the open questions, with the stand-in you would use. The person
  chooses: a licence, or the stand-in and what moves with it.
- **Fit the stand-in once, in one place**: the height of the capitals, the baseline and the thickness of the
  strokes. Then list what will still differ.
- **Compare painted letters, not only boxes.** The box of "RTM" matched to a tenth, while its last letter ended
  3.5 from the edge of the screen and not 8.5.
- **Do not space one word until it fits.** The number is right for the sample and wrong for the next name.

## 15. The fetched code is not the whole design

![New, from this boarding pass. The code's words, and a crop of the vector export. What the returned code said. RTM: text in #2C43FF, on #2C43FF, no stroke. GABRIEL: text with no fill, no stroke. What the vector export showed. The same two words with white outlines. RTM has a stroke of 1 inside the letters, and GABRIEL has a stroke of 1 outside them.](pictures/pitfall-15.png)

**The trap.** The code that comes back from Figma looks complete. It can leave out a stroke, such as the outline
of a text, and nothing in it says that something is missing.

**In a real product.** From a boarding pass screen of my own, December 2026. Two large words are outlined in
white. The code gave "RTM" as blue text on the same blue, and "GABRIEL" as clear text. Built from that, both
words would be invisible. Only a vector export gave the width of each outline and the side of the edge it is on.
The layout data had a gap as well. It listed the screen of a phone mockup as an empty layer, and the layer held a
live copy of the whole screen. The reviewer first wrote "flat picture", and had to correct it.

**Catch it.**

- **Put the code beside the picture.** For each thing you can see, find the line that draws it. Whatever the code
  does not explain is a missing fact. Text with no color, or in the color of its background, is the clearest sign.
- **Get the fact from a vector export** of that layer, as [the fetch protocol](references/fetch-protocol.md)
  says. The picture tells you that something is missing, never its size.
- **An empty layer is empty only after you asked for its code.**

## 16. A computed value is not a painted pixel

![New, from this boarding pass. A real crop, and pixels counted in three pictures. The line between two steps. Steps 1 and 2 of the frame, with a ring around the solid line between them. Its pixels, two to a unit. A few pixels of that line, enlarged, three times. The design's export covers 3 rows of pixels, the first render covers 4, and the page now covers 3.](pictures/pitfall-16.png)

**The trap.** The browser reports the thickness you wrote and paints another one. It can round a thin box to
whole pixels, so a line thinner than two pixels can come out a whole screen pixel thicker.

**In a real product.** From a boarding pass screen of my own, December 2026. The line between two steps is 1.457
thick in the design. The browser computed 1.45 and painted 2. The design's own export paints about 1.5. At two
screen pixels to each unit, that is one whole screen pixel more. Two corrections that looked right, moving
the line and writing 1.5, both painted 1. What worked was a line of 1, stretched by 1.457.

**Catch it.** For hairlines, look at the pixels at the device's scale: render the page at that scale, export the
frame at the same one, and compare how many pixels each line covers. Do it again after every correction. Write
that the answer came from pixels, and at which scale.

## Output habit

When you finish reading a frame, write the reading down before any code. It turns "I looked at the mockup"
into something that can be proved wrong. The builder builds from it, the reviewer checks it against a fresh
fetch, and the person can say "you read that wrong" while it is still cheap.

It holds at least: what each component is meant to be, which values are fixed and which follow the content, the
font and whether you may ship it, the token names, the states shown and the ones nobody specified, the copy
strings, and the open questions (conflicts, placeholder gaps, missing states). "Shape only" is an honest answer
to "what is this part", and it becomes a question. If the data does not say, write "unknown". The headings are
in [SKILL.md](SKILL.md), under "Output format".

## Stop when you catch yourself

- "It looks about 300 wide." You are measuring a picture.
- "Those are tabs, I can see the pills." You are naming a component by its shape.
- "The mockup does not have it, so I removed it."
- "The two frames differ, so I took the nicer one."
- "I set the right value, so it is right." Check what is drawn.
- "The type size matches, so the font is fine." Compare the painted letters.
- "The code does not have it, so it is not in the design." Look at the picture.
- Writing code before the reading is written down.

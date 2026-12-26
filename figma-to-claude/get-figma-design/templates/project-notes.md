# Project notes: known offenders

What this codebase does to a value that was read correctly from the design. Read it after the skill's
`pitfalls.md`, before you implement or review UI here.

How to use this template (leave this part and the "Write:" lines out of your file):

- Copy it into your project as `docs/figma-project-notes.md`. If you keep it somewhere else, name the path in the
  project's `CLAUDE.md` or its README, or nobody will find it. Do not keep it in the skill's folder.
- Replace every example, because they are invented. Delete a line when the code stops doing it. Prompt 4 in the
  skill's `PROMPTS.md` writes a first version from the code.
- Give each line its proof: a file and a line number, or "measured" with the page and the size of the window. A line
  inside an installed package counts, with the package's version, because its line numbers change with it.
- Say who chose each value. One that the product chose stays, and a screen that is drawn differently lists the
  difference (pitfall 9a). For a default nobody chose, such as a kit's, say how to beat it, from a place in the code
  that already does. If there is none, write "no example found" and a way you measured, marked "measured".
- Which style wins is measured in a browser, not worked out from the code. Test one case on each page, because a
  crowded page can change the order of the styles. Prefer a selector that is stronger than the rule, not equal to it.
- In a new app many sections will say "nothing found", often 5, 6 and 9. That is normal.

Last checked: `<date>`, at `<commit, or "no commit">`, with `<component kit and its version, or "no kit">`

Proof: a file and line means read in the code. "Measured" means seen in a browser.

## 1. Theme overrides that defeat a written value

Write: the property, the rule that wins, where it lives, when it holds (always, only on touch, only in a dark
theme), and whether the product chose it. If nobody did, how to beat it. A helper that joins or drops style names
belongs here too. If you use a component kit, its rules for the whole page go here, and its rules for one component
go in section 2.

- Example: every photo is rounded by 10 in `theme/pictures.css:18`, and that rule beats one set on the page. The product chose it, `theme/README.md:7`, so photos stay round.

## 2. Shared components and the values each one fixes

Write: the component, each value it sets by itself, which of its options change that, and who else uses it.
Start with the most used, or in a new app with the ones the design needs. A kit's components count as shared.

- Example: `ProgressBar` is always 6 tall and has round ends, `ui/ProgressBar.jsx:22`. No option changes it. Used by the lesson page and the course list.

## 3. Tokens

Write: where they live, how they are named, which ones are aliases of another, and any name in Figma that differs from the name in code. If the code does not say, make it an open question.

- Example: tokens are in `theme/tokens.css:1`. `surface-warm` is an alias of `cream-2`, so change the second one. Figma calls it "Surface / Warm".

## 4. Icons

Write: the library, whether the product uses filled or outlined ones and when, and which of the project's own icons are copies of a library icon.

- Example: outlined by default, and filled only means "saved", `ui/icons/index.js:9`. `leaf.svg` is an exact copy of the library's outlined leaf.

## 5. Copy and translations

Write: where the strings live, whether a search of the repository proves that a key exists, and what a missing key shows on the page.

- Example: strings are in `text/en.json`, so a search does prove it. A missing one shows an empty space and no error, `text/read.js:14`.

## 6. Flags and gated pages

Write: which screens sit behind a flag, a plan or a role, and how to turn each one on to look at it.

- Example: the new seat map shows only with the `seat-map` flag, `pages/seats.jsx:12`. Without it you are looking at the old one.

## 7. States

Write: where hover, focus, selected, disabled, loading, empty and error are defined, and the ones a component does not have.

- Example: the focus ring is global, `theme/focus.css:3`, so do not draw one for each part. `Tag` has no disabled look.

## 8. Run it and inspect a rendered screen

Write: the command, the address, the sample data or sign-in it needs, and how to reach each state. Never write a password here.

- Example: `npm run dev`, then open `/recipes/sample`. Add `?empty=1` for the empty page.

## 9. The review bar here

Write: what this team checks on top of the skill's review bar. Look in its documents and its automatic checks.

- Example: check every screen in the dark theme too, and with the text at twice its size.

## 10. Open questions

Write: what the code could not tell you, who might know, and what you did not read.

- Example: two date pickers are in use, and nothing says which one is current. Ask the design team.

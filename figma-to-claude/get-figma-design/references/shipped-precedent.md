# Before you design a new surface, find the shipped precedent

Read this when the job is to draw or build something that has no frame yet, or when several versions of
the same pattern exist.

The most expensive mistake here is not a misread number. It is designing a surface in a language
the team has already replaced. Before drawing anything new:

- **Ask which existing screen is closest**, by name: "which shipped screen solves this same
  problem?" One link can save a rebuild. Search the libraries with `get_libraries` and
  `search_design_system`, and ask for links to files that sit beside this one, before you invent.
- **The standard may live in code, not in Figma.** When someone says "the standard we already
  have", it can be a shipped component and not a Figma page. Search the code for shipped versions
  of the pattern too. The shipped one is the authority for the real padding and radius.
- **Expect several dialects, and list them before choosing.** The same pattern often exists as the
  library's own component, as the design kit's version and as one or two shipped versions. Lay
  them out side by side, name which one wins and why, and write the others down as decisions
  (pitfall 7 in [pitfalls.md](../pitfalls.md)).
- **The newest shipped pattern usually wins over the kit's component.** The kit's component may not
  be used in the product at all. That is a finding to state. It is not a reason to ignore what the
  person asked for.

For example: you are asked for a way to choose seats in a theater app, and you draw a long list
with checkboxes. The same company sells cinema tickets, and that app already has a seat map that
people know. One question would have found it.

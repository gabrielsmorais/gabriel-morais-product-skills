# Gabriel Morais: product skills

I am Gabriel Morais, a product designer who also builds. These are skills I use with Claude Code for product design, design in general and front end work. Each one is a folder of plain files that Claude reads before it does a kind of task.

There is one folder per blog post on [gabrielmorais.work](https://gabrielmorais.work). A folder holds the skills that post is about.

| Folder | Skills | What they are for |
| --- | --- | --- |
| [figma-to-claude](figma-to-claude) | [get-figma-design](figma-to-claude/get-figma-design), [golden-screens](figma-to-claude/golden-screens) | Reading a Figma frame correctly before you build or review it, in three layers: a short skill, a list of pitfalls, and a template for your own project's notes. `golden-screens` (frozen pictures and a score) is an optional extra check, most useful for screens that must stay pixel-stable |

## Install a skill

A skill is a folder with a `SKILL.md` inside. Copy the whole folder, because each skill uses the other files in it.

```bash
git clone https://github.com/gabrielsmorais/gabriel-morais-product-skills.git ~/gabriel-morais-product-skills

# For one project. Run this from the root of that project.
mkdir -p .claude/skills
cp -r ~/gabriel-morais-product-skills/figma-to-claude/get-figma-design .claude/skills/

# Or for all your projects.
mkdir -p ~/.claude/skills
cp -r ~/gabriel-morais-product-skills/figma-to-claude/get-figma-design ~/.claude/skills/
```

Change `get-figma-design` to the skill you want. Without git, download the ZIP from this page and copy the folder by hand. `.claude` starts with a dot, so a file browser may hide it.

To check it worked, start Claude Code in the project and ask which skills it has. Each skill has a `PROMPTS.md` with ready prompts to copy.

## What to expect

These are working notes, written from real projects and then rewritten for strangers. Each `SKILL.md` says which parts have been tested and which have not. Read a skill before you install it, as you would any instructions you give an agent.

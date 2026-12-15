---
name: agents-md
description: Write or update the AGENTS.md and CLAUDE.md of an abinest repository. Use when the user asks to create, update, shorten or check agent instructions, to set a repository up for coding agents, or when a change to commands, layout or conventions makes them stale. Does not write skills, READMEs or documentation pages.
---

# Maintain agent instructions

Write the short file every coding agent reads before working in a repository. Each line costs context in every session, so keep only what an agent would get wrong or take long to find.

## 1. Inspect

Read before writing: the lockfile and `package.json` scripts, `.github/workflows/`, `README.md`, `CONTRIBUTING.md`, lint and format configuration, `.agents/skills/`, `openspec/`, and any existing `AGENTS.md` or `CLAUDE.md`.

When updating, check that every path and command in the current file still exists. Keep blocks a tool manages (`<!-- BEGIN:... -->` to `<!-- END:... -->`) as they are. If a statement cannot be verified from the repository, ask before removing it.

## 2. Write `AGENTS.md`

English, under 100 lines. Use only the sections with real content:

| Section | Content |
| --- | --- |
| Opening | What the repository is, in one or two sentences |
| Stack | Language, package manager, main frameworks |
| Layout | Directories an agent works in, one line each |
| Conventions | Rules a tool does not enforce, one per bullet |
| Skills | Which skill in `.agents/skills/` to load for which paths |
| Checks | Exact commands to run before a pull request, the narrowest first |

- Point to existing files instead of copying them.
- Leave out what a linter, formatter or type check enforces, general advice, and facts visible from file names.
- Move a long procedure into a skill with the `create-skill` skill.
- No secrets, personal data or local paths. Local development credentials belong in the setup documentation.

Add a nested `AGENTS.md` only when a subtree has different commands or rules.

## 3. Connect Claude Code

- `CLAUDE.md` contains one line, `@AGENTS.md`. Move anything else in it into `AGENTS.md`.
- When `.agents/skills/` exists and `.claude/skills` does not, offer `ln -s ../.agents/skills .claude/skills`. If `.claude/skills` is a real directory, ask before moving its content.

## 4. Confirm

Show the full file, or the diff for an update, and say which commands you ran to verify it. Wait for approval before writing. Do not commit unless the user asks.

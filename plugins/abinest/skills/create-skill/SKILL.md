---
name: create-skill
description: Write or revise an agent skill for an abinest repository. Use when the user asks to create, add, update or improve a skill, or to turn a convention, rule or repeated workflow into one. Does not run evals or publish a release.
---

# Create a skill

Write a skill that any coding agent can load from its description alone and follow without this conversation.

## 1. Decide where it lives

| The skill is about | Location |
| --- | --- |
| Work in every abinest repository (issues, pull requests, comments, docs impact, reviews) | `abinest/ai-marketplace`: `plugins/abinest/skills/<name>/` |
| Code or workflows of one repository | that repository: `.agents/skills/<name>/` |

A skill about one repository never goes into the marketplace, and an organization-wide skill is never copied into a repository. If the location is unclear, ask.

## 2. Check for overlap

List the skills in the target location and in `abinest/ai-marketplace`. If an existing skill covers the same requests, revise it instead. If two descriptions would both match the same request, narrow one of them.

When the content is a mechanical rule, check whether a linter, formatter or type check already enforces it. Leave such rules out; mention the tool in one line only if an agent would otherwise fight it.

## 3. Write it

Start from `template/SKILL.md` in `abinest/ai-marketplace`.

**Frontmatter.** Only these keys, so every agent can load the skill: `name`, `description`, and optionally `license`, `compatibility`, `metadata`.

- `name`: lowercase words joined by hyphens, equal to the folder name, at most 64 characters.
- `description`: at most 1024 characters, in three parts: what the skill does, `Use when ...` with the requests and situations that should load it, `Does not ...` with the nearest thing it must not handle. For a repository skill tied to code, name the paths in the `Use when` part, such as "Use when writing or reviewing code under `apps/api/`".

**Body.**

- English, imperative, short paragraphs and tables. Keep it under 500 lines; move long reference material to `references/<topic>.md` and say when to read it.
- Name commands exactly (`gh`, `git`, `pnpm --filter ...`). Put repeated logic in `scripts/` and call it.
- Write for any agent: "ask the user", "run", "read". Do not name the tools of one agent.
- Say where the agent must stop for the user's approval and what to show first.
- State facts the agent cannot find quickly in the code. Do not restate what types, lint rules or file names already show.
- No secrets, personal data or local paths.

## 4. Register it

In `abinest/ai-marketplace`:

- Add a row to the skill table in `README.md`.
- Add at least one case that should load the skill and one that should not to `plugins/abinest/evals/`, once that folder exists.
- Run `pnpm lint:skills` and fix what it reports, and add a changeset with `pnpm changeset`.

In another repository, add the skill to the conventions table in its `AGENTS.md`.

## 5. Confirm

Show the location, the full `SKILL.md` and any other files before writing them. Asking for a skill is not approval of the draft. After a change, show the result again.

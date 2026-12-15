# AGENTS.md

Agent skills, agents and hooks shared by every abinest repository, published as a Claude Code marketplace named `abinest`.
Skills follow the [Agent Skills](https://agentskills.io) standard so that other agents, such as Codex, can load the same files later.

## Scope

- This repository holds only what applies across the organization: issues, pull requests, code comments, docs impact, reviews, agent instruction files, bug reproduction.
- A skill about the code or workflow of one repository lives in that repository under `.agents/skills/`, never here.

## Layout

```
.claude-plugin/marketplace.json   Claude Code marketplace
plugins/abinest/                  the only plugin
  package.json                    version source for changesets
  .claude-plugin/plugin.json      Claude Code manifest; its version is synced from package.json
  CHANGELOG.md                    written by changesets
  skills/<name>/SKILL.md          portable skills
  agents/<name>.md                Claude Code subagents that wrap a skill
template/SKILL.md                 starting point for a new skill
scripts/lint-skills.mjs           skill and agent checks
scripts/check-manifests.mjs       marketplace and manifest consistency
scripts/sync-plugin-versions.mjs  copies package.json versions into the plugin manifests
scripts/release.mjs               tags released plugins as <name>--v<version>
.changeset/                       pending changesets
```

## Writing skills

Use the `create-skill` skill. Its rules, in short:

- Frontmatter has only `name`, `description` and optionally `license`, `compatibility`, `metadata`. Agent-specific keys such as `paths` or `allowed-tools` stay out.
- `name` equals the folder name. `description` says what the skill does, `Use when ...` and `Does not ...`.
- The body names no agent's tools. It says "ask the user" and gives exact `gh`, `git` and `pnpm` commands.
- An agent in `agents/` holds no procedure of its own. It loads one skill and states its tools and output.
- Content and comments are English. Comments follow the abinest comment rules: default to none, explain only why.

## Checks

Run before every pull request:

```bash
pnpm lint:skills
pnpm check:manifests
claude plugin validate --strict .
claude plugin validate --strict ./plugins/abinest
```

## Releases

Every pull request that changes what a plugin does adds a changeset (`pnpm changeset`): `minor` for a new skill or agent, `patch` for a fix or a wording change that alters behavior, `major` for a removed or renamed skill. Wording that changes no behavior needs none.

A release is a pull request that runs `pnpm changeset:version`. After it merges, `pnpm release` on an up-to-date `main` tags each new version with `claude plugin tag` and pushes the tag. Do not edit `version` or `CHANGELOG.md` by hand.

---
name: check-docs-impact
description: Find which pages of the abinest documentation a change makes wrong or incomplete, and what to do about them. Use when preparing a pull request in any abinest repository, when a change touches environment variables, Docker or deployment files, first-admin or upgrade behavior, the plugin manifest, SDKs, CLI or registry, or when the user asks whether docs need an update. Does not write or edit the documentation itself unless the user asks.
---

# Check docs impact

User-facing documentation lives in `abinest/docs` (VitePress, published at <https://abinest.github.io/docs/>). READMEs stay short: what a package is, how to install or run it, and a link to the docs. Reference material never moves back into a README.

A change affects the docs when it alters behavior that a self-hoster or a plugin developer relies on.

The docs are versioned per minor release line, one branch each:

| Docs branch | Documents |
| --- | --- |
| `next` | Behavior that is not released yet: almost every change on the default branch of `abinest/abinest` |
| `main` | The latest release: fixes to what that release already does |
| `release/X.Y` | An older, still-supported line |

## 1. Read the change

Use the diff the user names. Otherwise use the current branch against its base, which is the default branch (`gh repo view --json defaultBranchRef --jq .defaultBranchRef.name`) unless the user names another:

```bash
git fetch origin <base>
git diff origin/<base>...HEAD --stat
git diff origin/<base>...HEAD
```

Include uncommitted changes when the user is still working (`git diff HEAD`).

## 2. Map changed paths to pages

| Change | Pages in `abinest/docs` |
| --- | --- |
| `apps/api/src/config/env.schema.ts`, any new or renamed environment variable | `reference/environment-variables.md`, and the feature page under `self-hosting/features/` that uses it |
| Runtime system settings (settings groups in `@abinest/contracts`) | `self-hosting/system-settings.md`, the related feature page |
| `infra/docker/compose/**` | `self-hosting/docker-compose.md`; copy the changed files to `public/self-hosting/` (see step 4) |
| `infra/docker/swarm/**` | `self-hosting/docker-swarm.md`; copy the changed files to `public/self-hosting/` |
| Docker images, supported Node, PostgreSQL or Redis versions | `self-hosting/requirements.md`, `self-hosting/index.md` |
| First-admin bootstrap | `self-hosting/first-admin.md` |
| Migrations, upgrade steps, breaking changes for running instances | `self-hosting/upgrading.md` |
| Sign-in, password, email verification, calls, plugin admin behavior | the matching page in `self-hosting/features/` |
| `plugin.json` manifest fields or validation | `plugins/manifest.md` |
| `packages/plugin-sdk-server` exports or behavior | `plugins/server/*.md` |
| `packages/plugin-sdk-panel` exports or behavior | `plugins/panel/*.md` |
| `packages/cli` commands or flags | `reference/cli.md`, `plugins/quickstart.md`, `plugins/packaging.md` |
| Published packages added, renamed or removed | `reference/packages.md` |
| `abinest/plugin-template` | `plugins/quickstart.md` |
| `abinest/gh-actions` plugin release workflow | `plugins/releasing.md` |
| `abinest/plugin-registry` index format or rules | `plugins/publishing-to-registry.md` |
| User-visible concepts: hierarchy, roles, rooms, notifications | `guide/concepts.md`, `guide/architecture.md` |

A path outside the table can still matter. Ask whether a self-hoster or plugin developer would notice the change; if yes, find the page that describes that behavior.

## 3. Check each page

Pick the docs branch from the table above, then read each candidate page on that branch: from a local clone of `abinest/docs` checked out or fetched at that branch, otherwise with `gh api 'repos/abinest/docs/contents/<path>?ref=<branch>' --jq .content | base64 -d`. Another branch may already describe the new behavior or still lack it, so do not judge from whatever branch a local clone happens to be on.

Decide for each page whether it is now wrong, missing something, or still correct. Do not list a page just because the table names it.

## 4. Report and act

Report the docs branch, then for each affected page: the path, what is now wrong or missing, and the change it needs, in one or two lines. If nothing is affected, say "No docs impact" with one line of reasoning.

Compose and Swarm files have copies in `abinest/docs` that must match. When one changed, list its copy as an affected file:

| Source in `abinest/abinest` | Copy in `abinest/docs` |
| --- | --- |
| `infra/docker/compose/docker-compose.yml` | `public/self-hosting/docker-compose.yml` |
| `infra/docker/compose/.env.example` | `public/self-hosting/compose.example.env` |
| `infra/docker/compose/livekit.yaml` | `public/self-hosting/compose/livekit.yaml` |
| `infra/docker/swarm/stack.yml` | `public/self-hosting/stack.yml` |
| `infra/docker/swarm/.env.example` | `public/self-hosting/swarm.example.env` |
| `infra/docker/swarm/livekit.yaml` | `public/self-hosting/swarm/livekit.yaml` |

If a README changed, check only that its install and run commands still match the docs.

Stop after the report unless the user asks for more. Then:

- **The user asks for the update and a clone of `abinest/docs` is available:** branch from the docs branch, edit the pages and copy the changed files there, and open the pull request against that docs branch.
- **Otherwise:** list the pages in the pull request description, or open an issue in `abinest/docs` with the `create-issue` skill, naming the docs branch.

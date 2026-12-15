---
name: check-docs-impact
description: Find which pages of the abinest documentation a change makes wrong or incomplete, and what to do about them. Use when preparing a pull request in any abinest repository, when a change touches environment variables, Docker or deployment files, first-admin or upgrade behavior, the plugin manifest, SDKs, CLI or registry, or when the user asks whether docs need an update. Does not write or edit the documentation itself unless the user asks.
---

# Check docs impact

User-facing documentation lives in `abinest/docs`. READMEs stay short: what a package is, how to install or run it, and a link to the docs. Reference material never moves back into a README.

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

## 2. Find candidate pages

Work only in `abinest/docs`, on the docs branch from the table above. The code repository contributes the diff and nothing else; do not search it for documentation.

Get that branch locally. With a clone of `abinest/docs`:

```bash
git -C <clone> fetch origin <branch>
```

Without one, download it into an empty temporary directory:

```bash
dir=$(mktemp -d)
gh api repos/abinest/docs/tarball/<branch> | tar -xz -C "$dir" --strip-components=1
```

Then find candidates in three passes:

1. **Page list.** List the Markdown pages with their titles: `git -C <clone> grep -m1 -e '^# ' origin/<branch> -- '*.md'`, or `grep -rm1 '^# ' --include='*.md' "$dir"`. The docs are small, so path and title are usually enough to rule pages in or out.
2. **Identifiers from the diff.** Collect the names a self-hoster or plugin developer would type or see: environment variables, CLI commands and flags, exported symbols, manifest fields, system setting keys, Compose service names, routes, user-visible strings. Search the docs for each with `git -C <clone> grep -n -F -e '<identifier>' origin/<branch> -- '*.md'`, or `grep -rnF --include='*.md' -e '<identifier>' "$dir"`. A removed or renamed identifier that the docs still use is the strongest signal.
3. **Concepts without a name.** When the change alters behavior that has no searchable name, such as roles, hierarchy, notifications, sign-in or upgrade steps, pick the pages from the list in pass 1.

A page that matches only a generic word is not a candidate.

## 3. Check each page

Read each candidate on the same branch checkout, never on whatever branch a local clone happens to be on. Another branch may already describe the new behavior or still lack it.

Decide for each page whether it is now wrong, missing something, or still correct. Do not list a page just because a search matched it.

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

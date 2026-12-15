# abinest

## 0.2.1

### Patch Changes

- 753d150: `check-docs-impact` no longer maps changed paths to pages through a fixed table. It lists the pages of the docs branch, searches that branch for the identifiers a change touches, and reads the candidates, all inside `abinest/docs`.

## 0.2.0

### Minor Changes

- d8c911b: Add the `agents-md` skill, which writes and updates a repository's `AGENTS.md` and `CLAUDE.md`, and the `reproduce-bug` skill, which reproduces a reported bug with a failing test and reports the cause without fixing it.
- c45016a: Add the `code-comments`, `check-docs-impact` and `review-conventions` skills and the `convention-reviewer` and `docs-impact-checker` agents. `create-pr` now checks which documentation pages a branch affects and lists the ones it leaves out of date. `create-issue` files work on shared skills in `abinest/ai-marketplace`, and `create-skill` covers subagent wrappers and the `.claude/skills` symlink that Claude Code needs to find a repository's skills.

## 0.1.0

### Minor Changes

- f38e52a: Add the `create-issue`, `create-pr` and `create-skill` skills.

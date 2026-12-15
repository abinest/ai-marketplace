---
name: review-conventions
description: Review a diff in an abinest repository against that repository's own conventions and the organization's comment rules, and report each violation with the rule it breaks. Use when a change is implemented and a pull request is next, or when the user asks to check a branch, a pull request or uncommitted changes against the project's rules. Does not look for logic bugs, run lint or tests, or edit the code unless the user asks.
---

# Review against conventions

Check a change against the rules the repository itself states, so the author fixes violations before a reviewer has to point them out. Report only what a written rule supports.

## 1. Get the diff

- A pull request: `gh pr diff <number>` and `gh pr view <number> --json baseRefName,headRefName,files`.
- A branch: `git fetch origin <base>` then `git diff origin/<base>...HEAD`.
- Work in progress: `git diff HEAD`, plus untracked files from `git status --short`.

If the user named none of these, use the current branch against its base and include uncommitted changes. Skip generated files, lockfiles and build output.

## 2. Collect the rules

Read the rules that apply to the changed files, from the repository under review:

- `AGENTS.md` at the root and every `AGENTS.md` in a directory that contains a changed file. Follow imports such as `@AGENTS.md` in `CLAUDE.md`.
- Skills in `.agents/skills/*/SKILL.md` whose description names the changed paths or areas. If the repository still has `.claude/rules/*.md`, read those whose `paths` match the changed files.
- The `code-comments` skill of this plugin, which applies to every repository.

Do not bring in rules from other repositories or from general practice. If a rule says a linter, formatter or type check enforces something, do not report it: CI already does.

## 3. Check the diff

Go through each changed hunk. For each rule, ask whether the new or changed lines break it. Read surrounding code only when a rule depends on it, for example where a file must live or which module may call which.

Report a finding only when:

- the changed lines break the rule, not code that was already there, and
- you can quote the rule.

Rules that require a companion change count too: a new endpoint without its API client request, a schema change without a migration, a changed public export without a changeset, a behavior change without the docs the rules ask for.

## 4. Report

Order findings by severity:

- **Must fix:** breaks a rule written as "never", "must" or "always", or one whose violation breaks something elsewhere.
- **Should fix:** breaks a preference or default.

For each finding give:

- `path:line` of the changed line
- the rule, quoted briefly, and the file it comes from
- what is wrong and the smallest change that fixes it

End with one line per rule file you read, so the author sees what was checked. If nothing breaks a rule, say so in one line. Do not pad the report with praise, summaries of the diff or style opinions no rule supports.

Change code only when the user asks, and then only for the findings they choose.

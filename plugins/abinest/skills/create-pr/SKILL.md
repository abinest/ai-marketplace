---
name: create-pr
description: Draft and open a GitHub pull request for the current branch. Use when the user asks to create or open a PR or pull request. Does not update, review or merge existing pull requests.
---

# Create a pull request

Write a pull request that a reviewer without this conversation can review.

This skill does not review or fix code, run tests, lint, type checks or builds, rewrite history, force push, merge, or watch the pull request after opening it.

## 1. Check the branch

```bash
git status --short
git branch --show-current
gh repo view --json nameWithOwner,defaultBranchRef
gh pr list --head <branch> --state open --json url,title,baseRefName
```

- Open pull request for this branch: reply with its URL and stop. Do not push or edit it.
- On the default branch or a detached HEAD: stop and ask which branch to use.
- The base is the default branch unless the user names another.
- Uncommitted or untracked files: list them and ask whether to commit them or leave them out. Never commit without that answer. When committing, stage only the agreed files and follow the repository's commit message style. Never commit secrets.

Then run `git fetch origin <base>`. If the branch has no commits ahead of `origin/<base>`, stop and say so.

## 2. Understand the change

Read the whole branch, not only the latest commit or this conversation:

```bash
git log origin/<base>..HEAD --oneline
git diff origin/<base>...HEAD --stat
git diff origin/<base>...HEAD
```

For a large diff, read the files that carry the behavior and skip generated ones and lockfiles. Read a linked issue or spec if there is one. Read surrounding code only where the diff is unclear.

## 3. Check what is missing

Look at the repository's contribution guide and agent instructions for things a pull request must include, such as a changeset or a documentation update. If something is missing, say so and offer to write it. Write nothing without approval, and put new files through the commit question in step 1. If the user declines, continue.

For documentation, follow steps 1 to 3 of the `check-docs-impact` skill on the branch, in a subagent if the agent has one for it (`abinest:docs-impact-checker` in Claude Code). Pages that need a change and are not updated in this pull request go into the body, next to the template's docs item if it has one, so the reviewer sees them.

## 4. Draft

Read the repository's own conventions every time instead of assuming them:

- Template: `pull_request_template.md` in `.github/`, the root or `docs/`, or the `.github/PULL_REQUEST_TEMPLATE/` directory
- Title and body style: `gh pr list --state merged --limit 5 --json title,body`
- Labels: `gh label list --limit 100 --json name,description`
- Open milestones: `gh api repos/<owner>/<repo>/milestones --jq '.[] | {title, description, due_on}'`
- How metadata is used:

  ```bash
  gh api 'repos/<owner>/<repo>/issues?state=all&per_page=30' --jq '.[] | {number, title, pr: has("pull_request"), milestone: .milestone.title, labels: [.labels[].name], assignees: [.assignees[].login]}'
  ```

**Body.** A repository template defines the sections and their order. Without one, use: an opening paragraph with no heading (what changed and why), `What changes`, `Worth a close look`.

- `What changes` describes behavior as users or developers see it.
- `Worth a close look`, or the template's section for review notes, covers risky spots, trade-offs and what was deliberately left out.
- Drop every section you have nothing real to put in, and remove template comments. A small change needs only the opening or summary and any template checklist.
- Keep every item of a template checklist. Tick only what you can confirm from the diff. Tick a check only if you saw it pass in this session and the code has not changed since.

**Title.** One specific line, under 72 characters, in the style of recently merged pull requests.

**Writing.**

- Write in the language of the repository's pull requests, English if unclear. Talk to the user in their language.
- Short and proportional to the change. Explain behavior and reasons; the diff already shows the files.
- No commit lists, file lists, pasted logs, placeholders, "N/A", emoji or filler.
- No secrets, personal data or local filesystem paths. Cite code by repository-relative path.
- The reader has not seen this conversation, so do not refer to it.
- Use `Closes #N` only when this pull request fully resolves the issue, otherwise `Refs #N`. Link only issues you know are related.

**Metadata.** Decide each of these every time. A field is in use when most recent merged pull requests set it; judge by the habit, not by the latest one alone. Use only values that exist, and never create labels or milestones. What the user states wins. Pull requests have no type or issue fields.

- Labels: every label that applies, judged by its description and by how pull requests touching the same paths were labeled. Area labels follow the changed files, so there may be several. A linked issue's labels are a hint, but the diff decides.
- Milestone: if in use, take it from the issue this closes. Otherwise pick the open one that recent pull requests point to for new work. If several are plausible, ask.
- Reviewers, assignees and projects: only when the user asks or the repository's instructions require them.

If a lookup fails, say which field you could not check instead of silently leaving it out.

## 5. Confirm

Show the repository, base and head branches, title, full body, labels, milestone, any other metadata being set, the commits that will be in the pull request, and any files left out. Show empty labels or milestone as "none" with a short reason. Then stop and wait for approval. Asking for a pull request is not approval of the draft. Approval covers the push and the creation. After any change, show the result again.

## 6. Push and create

```bash
git push -u origin <branch>
gh pr create --repo <owner>/<repo> --base <base> --head <branch> --title "<title>" --label "<label>" --milestone "<milestone title>" --body-file - <<'EOF'
<body>
EOF
```

Repeat `--label` for each label and omit flags that have no value. Add `--draft` only when the user asks, and `--reviewer`, `--assignee` or `--project` only as decided above. Ask before pushing to a remote other than `origin`.

Then read the pull request back, because GitHub can drop metadata without an error:

```bash
gh pr view <number> --repo <owner>/<repo> --json url,labels,milestone,assignees,reviewRequests,closingIssuesReferences
```

Reply with the pull request URL and anything that does not match what was approved, including an issue that `Closes` should have linked.

If the push is rejected, stop and report it. If creation fails, report the error, and before retrying check that the pull request was not created anyway.

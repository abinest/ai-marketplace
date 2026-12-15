---
name: create-issue
description: Draft and open a GitHub issue. Use when the user asks to create, open or file an issue, or to turn a bug, idea or task from the conversation into one. Does not edit, triage or close existing issues.
---

# Create a GitHub issue

Write an issue that someone without this conversation can act on.

One run creates one issue; if the request holds several unrelated problems, say so and ask which to file.

The target is the repository where the work will be done, not the one the session runs in. The user's choice wins.

| Work | Repository |
| --- | --- |
| API, panel, contracts, plugin SDKs, `abinest` CLI, plugin host, Docker images, app CI | `abinest/abinest` |
| Documentation pages | `abinest/docs` |
| Plugin index and its build | `abinest/plugin-registry` |
| Starter files for new plugins | `abinest/plugin-template` |
| One plugin | that plugin's repository, such as `abinest/poll-plugin` |
| Shared GitHub Actions workflows | `abinest/gh-actions` |
| Agent skills, agents and hooks shared by every repository | `abinest/ai-marketplace` |
| Organization profile and issue templates | `abinest/.github` |

When work spans repositories, open one issue in each. If it belongs to a release, an Epic in `abinest/abinest` is their parent. If the right repository is unclear, ask.

If the problem is a security vulnerability, do not create an issue. Point the user to the repository's security policy or private vulnerability reporting.

## 1. Understand

Use what the conversation already says. Ask only for information without which the issue cannot be acted on.

## 2. Search for duplicates

```bash
gh search issues --owner abinest --state all "<keywords>" --limit 10 --json repository,number,title,state
```

Search by symptom and by the affected component, across all repositories of the organization. If an issue may cover the same thing, show it and ask whether to continue.

## 3. Check the facts

Keep this short: a few searches and file reads, enough to avoid filing something false. Check the code of the target repository; without a local clone, read it with `gh search code --repo <owner>/<repo>` and `gh api repos/<owner>/<repo>/contents/<path>`.

- Bug: find the relevant code and see whether it supports the reported cause.
- Anything else: confirm how it behaves today.

Do not reproduce the problem, run tests, read dependency source or design the fix unless the user asks. If the cause stays unclear, leave it out. If a claim matters but you did not verify it, say so in the issue ("not reproduced yet"). If the code contradicts the user, tell them before drafting.

## 4. Draft

Read the target repository's own conventions every time instead of assuming them:

- Templates: `.github/ISSUE_TEMPLATE/` of the target repository, or of `abinest/.github` when the target has none
- Types: `gh api orgs/<owner>/issue-types --jq '.[] | "\(.name): \(.description)"'` (fails for user-owned repositories, which have no types)
- Labels: `gh label list --repo <owner>/<repo> --limit 100 --json name,description`
- Open milestones: `gh api 'repos/<owner>/<repo>/milestones?state=open&sort=due_on' --jq '.[] | {title, description, due_on}'`
- Open issues per milestone, without bugs: `gh api --paginate 'repos/<owner>/<repo>/issues?state=open&per_page=100' --jq '.[] | select((has("pull_request") | not) and .type.name != "Bug") | .milestone.title' | sort | uniq -c`
- Issue fields: `gh api orgs/<owner>/issue-fields --jq '.[] | {id, name, data_type, options: [.options[]?.name]}'` (organizations only)
- How metadata is used:

  ```bash
  gh api 'repos/<owner>/<repo>/issues?state=all&per_page=30' --jq '.[] | {number, title, pr: has("pull_request"), type: .type.name, milestone: .milestone.title, labels: [.labels[].name], fields: [.issue_field_values[]? | {name: .issue_field_name, value: (.single_select_option.name // .value)}]}'
  ```

- Title and body style: `gh issue list --repo <owner>/<repo> --state all --limit 5 --json title,body`

Most repositories outside `abinest/abinest` have few issues. When the target has too few to show a habit, take the habit for types, issue fields, titles and bodies from `abinest/abinest`.

**Metadata.** Decide each of these every time. A field is in use when most recent issues set it; with too few to tell, look at pull requests too. Use only values that exist, and never create labels or fields. A new milestone is created only as described under Milestones. What the user states wins.

- Type: the one whose description matches.
- Labels: every label that applies, judged by its description and by how similar items were labeled. Area labels follow the affected code, so there may be several. Prefer the type over a label that says the same thing. Add status or triage labels only on evidence.
- Milestone: see below.
- Issue fields such as priority: set those in use. Without a value from the user, propose one from the impact and mark it as your suggestion. Set dates only when the user gives them.
- Relationships: see below.
- Assignees and projects: only when the user asks.

**Milestones.** Only `abinest/abinest` uses milestones. In other repositories set none; release tracking comes from the parent Epic.

When milestones are named by version, each one is a release, and releases go out on the second Sunday of each month. A milestone is full at 40 open issues, not counting bugs. Count them with the command above, since the `open_issues` field of a milestone includes pull requests.

- Critical issue (priority Urgent): the next release, even when the milestone is full or the release is days away.
- Other bug: the earliest open milestone that is not past due and can still finish the fix, full or not.
- Anything else: the earliest open milestone that is not past due, is not full and can still finish the work, judging its size from the fact check. Within a week of the release, add only small work.
- When an earlier milestone is skipped, say why.
- When no open milestone qualifies, propose a new one: the next minor version after the latest milestone, due on the second Sunday of the month after its due date.
- When a milestone is over the limit, or a critical issue does not leave time for the rest of it, say so and suggest which of its lowest-priority issues could move to a later or new milestone. Do not move existing issues.

Otherwise, if milestones are in use, pick the open one that recent items point to for new work, and ask if several are plausible.

**Relationships.** When the new issue has a parent, sub-issue, blocker or related issue, set it as a GitHub relationship instead of mentioning that issue in the body.

- Parent: the new issue is one part of the work the other issue tracks. Sub-issue is the reverse.
- Blocked by: the new issue cannot be finished until the other one is. Blocking is the reverse.
- Relates to: the two share context but neither contains nor blocks the other.

Take them from what the user states or what the conversation, duplicate search or fact check shows. A similar title or a shared area is not enough. If the link is real but its kind is unclear, ask. Use one relationship per pair of issues, the most specific that holds.

Do not repeat a related issue in the body as a "Related", "Blocked by" or "Parent" line or section, even if a template or recent issues do. Keep an inline reference only when a sentence cannot be understood without it. References that have no relationship type, such as pull requests and commits, stay in the body.

If a lookup fails, say which field you could not check instead of silently leaving it out.

**Body.** If a template matches the type, use its field labels as `##` headings, in its order. Templates ask what a reporter can answer, so you may add `Cause`, `Proposed fix` or `Acceptance criteria` after them when you have real content. Without a matching template, use these:

| Kind                  | Sections                                          |
| --------------------- | ------------------------------------------------- |
| Bug                   | Problem, Cause, Proposed fix, Acceptance criteria |
| Feature / Improvement | Problem, Proposal, Acceptance criteria            |
| Task                  | Problem, Scope, Acceptance criteria               |

Add `Out of scope` or a short note section only when it changes what the implementer would do. Drop every section you have nothing real to put in, including optional template fields.

**Title.** One specific line, under 72 characters, naming the behavior or outcome. No prefixes of any kind, such as `Panel:`, `API:` or `[Bug]`, even when recent issues have them; labels and the type already carry that.

**Writing.**

- Write in English in every repository. Talk to the user in their language.
- Short paragraphs and bullets. Most issues fit on one screen.
- In the title and body, write in the third person and name the actor by role, such as "user" or "admin". No "I", "you", "we" or their other forms, or their equivalents in other languages. Quoted UI text and error messages stay verbatim.
- Acceptance criteria are checkboxes describing observable results, not implementation steps.
- Never invent reproduction steps, environment details, causes or decisions. A proposed fix appears only if the user gave one or the code makes it evident.
- No placeholders, "N/A", emoji or filler.
- No secrets, personal data or local filesystem paths. Cite code by repository-relative path.
- The reader has not seen this conversation, so do not refer to it.

## 5. Confirm

Show the repository, title, full body and the metadata: type, labels, milestone (with due date and open non-bug issue count, marked as new if it has to be created), each issue field in use and relationships (kind, repository, issue number and title). Show an empty one as "none" with a short reason. Then stop and wait for approval. Asking for an issue is not approval of the draft. After any change, show the result again.

## 6. Create

If an approved milestone does not exist yet, create it first:

```bash
gh api --method POST repos/<owner>/<repo>/milestones -f title="<version>" -f due_on="<YYYY-MM-DD>T00:00:00Z"
```

Then create the issue:

```bash
gh issue create --repo <owner>/<repo> --title "<title>" --type "<type>" --label "<label>" --milestone "<milestone title>" --body-file - <<'EOF'
<body>
EOF
```

Repeat `--label` for each label and omit flags that have no value. Add `--assignee`, `--project`, `--parent`, `--blocked-by` or `--blocking` only as decided above. `--blocked-by` and `--blocking` take comma-separated numbers or URLs. A bare number means an issue of the same repository, so give the URL for an issue in another one, here and in `--parent` and `--add-sub-issue`.

`gh issue create` has no flag for sub-issues or "relates to". Add existing sub-issues with `gh issue edit <number> --repo <owner>/<repo> --add-sub-issue <numbers>`. Add each "relates to" through GraphQL, which takes node IDs (`gh issue view <number> --repo <owner>/<repo> --json id --jq .id`):

```bash
gh api graphql -f query='mutation($issue: ID!, $related: ID!) { addRelatesTo(input: {issueId: $issue, relatedIssueId: $related}) { clientMutationId } }' -f issue=<id> -f related=<related id>
```

`gh issue create` cannot set issue fields, so add them afterwards. Use `POST`; `PUT` would remove other values. A single-select value is the option name.

```bash
gh api --method POST repos/<owner>/<repo>/issues/<number>/issue-field-values --input - <<'EOF'
{"issue_field_values": [{"field_id": <id>, "value": "<option name>"}]}
EOF
```

Then read the issue back, because GitHub can drop metadata without an error:

```bash
gh api repos/<owner>/<repo>/issues/<number> --jq '{type: .type.name, labels: [.labels[].name], milestone: .milestone.title, assignees: [.assignees[].login], fields: [.issue_field_values[]? | {name: .issue_field_name, value: (.single_select_option.name // .value)}]}'
```

If relationships were set, read them back too:

```bash
gh issue view <number> --repo <owner>/<repo> --json parent,subIssues,blockedBy,blocking
gh api graphql -f query='query($owner: String!, $repo: String!, $number: Int!) { repository(owner: $owner, name: $repo) { issue(number: $number) { relatesTo(first: 20) { nodes { url } } } } }' -f owner=<owner> -f repo=<repo> -F number=<number>
```

If a relationship cannot be set, report it and ask before adding a mention to the body instead.

Reply with the issue URL and anything that does not match what was approved.

If creation fails, report the error. Before retrying, check that the issue was not created anyway. If only a later step fails, report it and do not create the issue again.

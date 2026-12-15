# abinest AI marketplace

Agent skills for contributors to [abinest](https://github.com/abinest/abinest) and its other repositories. They teach a coding agent how the organization files issues, opens pull requests and follows its conventions.

The marketplace targets Claude Code today. Skills follow the [Agent Skills](https://agentskills.io) standard, so support for other agents can be added without rewriting them.

## Install

```bash
claude plugin marketplace add abinest/ai-marketplace
claude plugin install abinest@abinest
```

To offer the plugin to everyone who opens a repository, add this to the repository's `.claude/settings.json`. Each contributor still runs the install command once.

```json
{
  "extraKnownMarketplaces": {
    "abinest": {
      "source": { "source": "github", "repo": "abinest/ai-marketplace" }
    }
  },
  "enabledPlugins": {
    "abinest@abinest": true
  }
}
```

## Skills

| Skill | What it does |
| --- | --- |
| `abinest:create-issue` | Drafts an issue in the right repository with its type, labels, milestone and relationships, and opens it after approval. |
| `abinest:create-pr` | Drafts a pull request for the current branch from the whole diff and the repository's template, and opens it after approval. |
| `abinest:create-skill` | Writes or revises a skill in the right place, here or in one repository's `.agents/skills/`. |
| `abinest:code-comments` | Applies the organization's comment rules: no comment by default, only why and never what. |
| `abinest:check-docs-impact` | Finds the `abinest/docs` pages a change makes wrong or incomplete, and says what each needs. |
| `abinest:review-conventions` | Reviews a diff against the repository's own written rules and reports each violation with the rule it breaks. |
| `abinest:agents-md` | Writes or updates a repository's `AGENTS.md` and `CLAUDE.md`: short, verified against the repository, with the Claude Code links. |
| `abinest:reproduce-bug` | Reproduces a reported bug with a failing test after checking the specs, and reports the cause without fixing it. |

## Agents

Claude Code subagents that run a skill in their own context and return only the result.

| Agent | Runs | Use |
| --- | --- | --- |
| `abinest:convention-reviewer` | `review-conventions`, `code-comments` | After a change, before the pull request |
| `abinest:docs-impact-checker` | `check-docs-impact` | Before the pull request; `create-pr` uses it |

Skills about the code of one repository live in that repository, not here.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache-2.0](LICENSE)

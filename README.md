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

Skills about the code of one repository live in that repository, not here.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache-2.0](LICENSE)

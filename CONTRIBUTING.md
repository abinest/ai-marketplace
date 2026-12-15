# Contributing

Open an issue before a pull request that adds a skill or changes how one behaves.

## Try a change locally

Add your clone as a marketplace and install the plugin from it:

```bash
claude plugin marketplace add /path/to/ai-marketplace
claude plugin install abinest@abinest
```

After editing a skill, run `/reload-plugins` in Claude Code or start a new session. Then try a request that should load the skill and one that should not.

## Add or change a skill

Ask your agent to use the `create-skill` skill, or follow [AGENTS.md](AGENTS.md) by hand. A skill belongs here only if it applies to every abinest repository.

## Before opening a pull request

```bash
pnpm install
pnpm lint:skills
pnpm check:manifests
claude plugin validate --strict .
claude plugin validate --strict ./plugins/abinest
```

CI runs the same checks.

## Changesets

If your change alters what a plugin does, run `pnpm changeset`, pick the plugin and the bump, and describe the change for someone who uses the plugin:

- `minor`: a new skill or agent
- `patch`: a fix, or wording that changes how a skill behaves
- `major`: a skill or agent removed or renamed

Maintainers release by running `pnpm changeset:version` in a pull request, then `pnpm release` on `main` after it merges.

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
node scripts/lint-skills.mjs
node scripts/check-manifests.mjs
claude plugin validate --strict .
claude plugin validate --strict ./plugins/abinest
```

CI runs the same checks.

## Commits and releases

Use [Conventional Commits](https://www.conventionalcommits.org): `feat:` for a new skill or behavior, `fix:` for a correction, `docs:` for wording that does not change behavior. release-please turns them into the version and changelog. Do not edit either by hand.

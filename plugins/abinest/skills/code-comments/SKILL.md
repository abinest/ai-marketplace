---
name: code-comments
description: Decide whether a code comment is justified and how to write it, in any abinest repository and any file type, including tests, config, YAML, Prisma and shell. Use when writing or changing code, when reviewing a diff for comments, or when the user asks to add, clean up or explain comments. Does not cover user-facing documentation or READMEs.
---

# Code comments

The default is no comment.

Write one only when the code cannot show something a reader needs to change it safely:

- a constraint imposed from outside, such as a library quirk, a protocol or platform behavior
- a trade-off, or a rejected alternative that looks like the obvious choice
- an invariant that breaks something elsewhere if violated

## Do not write

- Narration of what the next line, block, function or test does.
- Doc comments that restate a class, method, field or type name.
- Section headers or labels above a group of lines.
- Descriptions of behavior that the types, names, error messages or tests already state.
- References to the change itself: what was added, removed or previously there.
- References to planning artifacts, such as design decision ids, task numbers or spec names.

## When a comment is justified

- Keep it to one line, two at most. Explain why, not what.
- Write it in English, even when the conversation is in another language.
- If a better name or a small extraction would make it unnecessary, do that instead.

## Existing comments

- Update or delete a comment that your edit makes wrong. Do not make it longer.
- Do not add comments to code you did not otherwise change.
- Do not remove unrelated comments unless the user asks.

## Before finishing

Reread the diff and delete every added comment that fails these rules.

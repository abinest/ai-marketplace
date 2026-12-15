---
"abinest": patch
---

`check-docs-impact` no longer maps changed paths to pages through a fixed table. It lists the pages of the docs branch, searches that branch for the identifiers a change touches, and reads the candidates, all inside `abinest/docs`.

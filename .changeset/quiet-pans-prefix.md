---
'cyberfleet': patch
---

Fix the hand-written `npx` fallbacks in the `headless-operator` agent and in the missing-build error of the `cyberfleet` bin. They now pass `--prefix`, so they no longer fail with `<bin>: not found` when run from a pnpm workspace that has the package as a nested dependency.

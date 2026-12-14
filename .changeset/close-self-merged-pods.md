---
"cyberfleet": patch
---

Operator and `headless-operator` now close a pod whose pull request is already merged, such as one that merged its own, once its worktree is clean, so its worktree lease no longer leaks. A dirty worktree holds the pod running and raises a decision-request.

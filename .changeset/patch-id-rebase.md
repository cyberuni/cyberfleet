---
"cyberfleet": patch
---

The merge queue (`merge-backstop-governance` §5) now compares the git patch-id of a rebased pull request before and after the rebase. An equal patch-id is a pure rebase: the earlier review still covers the change and only CI on the merged result runs again. A different one means the pod adapted the change, so the pull request is gated from scratch, reviews included. Merged-result CI always runs again.

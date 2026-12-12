---
"cyberfleet": patch
---

Operator and `headless-operator` now pass the invoking session's registered harness from `cyberlegion unit whoami` as `--harness` on every spawn. A Cursor order launches a Cursor pod, a Codex order a Codex pod, and a Claude order a Claude pod. The harness is never chosen from other ships on the board. Values outside `claude`, `cursor`, and `codex` are reported and the spawn does not run.

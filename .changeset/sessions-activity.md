---
'cyberfleet': minor
---

`cyberfleet sessions` now reads each session's activity from cyberlegion (`working`, `idle`, `blocked`, `done`, or `unknown`) in place of its own herdr read, so the rule that a busy unit is never closed covers every multiplexer, and Claude Code sessions on tmux or with no multiplexer. `sessions plan` records the activity and shows it on each close and ask row. `sessions ask` keeps a working or blocked unit without asking it. `sessions close` refuses a unit that turned busy since the plan. `unknown` is never read as idle.

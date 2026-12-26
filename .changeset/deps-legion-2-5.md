---
'cyberfleet': patch
---

Update `cyberlegion` to 2.5.0, so that spawning a unit in a repository Claude Code does not trust yet starts the agent again. With 2.4.0 the spawn missed the reworded trust prompt, Claude Code exited, and the first message was typed into the shell.

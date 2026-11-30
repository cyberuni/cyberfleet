---
"cyberfleet": minor
---

Spawned pods now run on the model their mission's `model-tier` names: `top`, `mid`, or `low`, with `unspecified` run as `mid`, on Claude Code. A new partial skill, `model-tier-governance`, holds the one table that maps each tier to the `--model` and `--effort` the spawn passes. The Operator persona and `headless-operator` load it at every spawn, move producing work up one step only after two failures of the same brief, never retry a refused model, and report the model that ran (civitas decision 0013).

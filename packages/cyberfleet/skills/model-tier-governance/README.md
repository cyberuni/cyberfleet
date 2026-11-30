# model-tier-governance

Picks the model a spawned pod runs on, from one table keyed by the mission's `model-tier`, and decides
when that model may change after a failure. The Operator persona and the `headless-operator` agent
load it by name at every spawn. It returns the `--model` and `--effort` to pass to
`cyberlegion unit spawn`, or a hold with a decision-request. It does not write the brief; the brief's
shape is in the operator skill.

## When it loads

- The Operator spawns a pod for a mission or an order.
- A pod's report shows a failure of its brief, or a refused model.

## What it does

- **Table** — one row per tier: `top`, `mid`, `low`, and `unspecified`, which runs as `mid`. The
  model names are Claude Code's; another harness runs on its own default. An unknown tier is held,
  never guessed.
- **Escalation** — producing work moves one step up only after two failures of the same brief.
- **Refusal** — a refused model is never retried for that brief; the mission is held and the refusal
  reported.
- **Judging** — judging and measuring work never escalates.
- **Reports** — every report names the model that ran.

## What it does not do

It does not rank or claim missions, write briefs, or merge. Those are the operator skill's, the
`headless-operator` loop's, and `merge-backstop-governance`'s.

## Research

The rules come from civitas decision
[0013](https://cyber-uni.github.io/decisions/0013-model-choice-and-escalation/), which records the
pstack research behind them. The tier words (`top`, `mid`, `low`, under the key `model-tier`) come
from civitas decision [0014](https://cyber-uni.github.io/decisions/0014-model-tiers/).

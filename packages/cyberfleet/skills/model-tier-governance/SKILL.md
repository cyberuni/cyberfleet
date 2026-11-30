---
name: model-tier-governance
description: "Partial Skill: invoke by name only — the Operator's model choice for a spawn."
user-invocable: false
---

# Model Tier Governance

The one place cyberfleet maps a mission's model tier to the model a pod runs on, and the rules for
moving that model after a failure. It follows civitas decision
[0013](https://cyber-uni.github.io/decisions/0013-model-choice-and-escalation/): model choice has one
source, failures are loud, producing work moves up one step only after two failures of the same
brief, a rejected model is never retried, and judging and measuring work never escalates.

**Input:** the mission's `model-tier` (the tier the Council gave the order, or the tier the
mission's own record carries), the brief's failure record on its thread, and the spawn's result.

## 1. Pick the model from the table

The tier words `top`, `mid`, and `low`, under the key `model-tier`, are civitas decision
[0014](https://cyber-uni.github.io/decisions/0014-model-tiers/)'s. Read the tier and pass this row's
`--model` and `--effort` to `cyberlegion unit spawn`. The flag wins
over any agent definition and the harness default, so the table is the one source.

| `model-tier` | `--model` | `--effort` | One step up |
| --- | --- | --- | --- |
| `top` | `opus` | `high` | none |
| `mid` | `sonnet` | `medium` | `top` |
| `low` | `haiku` | `low` | `mid` |
| `unspecified` | `sonnet` | `medium` | `top` |

- `unspecified` is the tier of a mission nobody tiered. It runs as `mid`.
- A tier written as a model name (`haiku`, `sonnet`, `opus`) runs as the row whose `--model` it
  names.
- An **unknown tier** is any other value. Never guess a row for it: do not spawn that mission. Hold it
  and raise a decision-request that names the mission and its tier.
- The model names are Claude Code's model aliases, and the table holds for a Claude Code spawn only.
  A spawn on another harness passes no `--model` or `--effort` from this table: it runs on that
  harness's default, and the report says so. Change a row here and nowhere else; no brief, agent
  file, or skill repeats a row.

## 2. Escalate producing work after two failures

A pod that writes a change is producing work. A failure of its brief is a `blocked` report it cannot
clear, or a result whose done check fails. Record each failure on the brief's thread with the model and
effort that ran, and count from the thread, never from memory.

- After **two failures of the same brief** on one row, spawn the next run one step up, as the table's
  last column says. One failure moves nothing; spawn the same row again.
- A changed brief is a new brief, and its count starts at zero.
- At `top` there is no step up. After two failures there, hold the mission and raise a
  decision-request that names the brief, both failures, and the models that ran.
- A model that failed a brief twice is never requested again for that brief, even when a later run
  would step down.

## 3. Never retry a refused model

When the harness or host refuses the requested model (the spawn fails on it, or the pod reports it ran
another model), that model is never retried for that brief. Do not re-request it, and do not reach it
another way (another flag, an agent file, a setting). Hold the mission, and raise a decision-request
that names the model requested, the model that ran, if any, and the refusal. A refusal is not a
failure of the brief and does not count toward the two.

## 4. Judging and measuring work never escalates

A pod or subagent that judges or measures (a review, an eval run, a gate check) stays on its row after
a fail verdict. When it errors and gives no verdict, it may run again fresh on the same row. A rerun on
a stronger model happens only as a diagnosis the Council asked for, is reported as its own result
("passes only on `opus`"), and never replaces the fail.

## 5. Loud reports

Every brief asks the pod to name the model and effort that ran in its report, and to say when the
requested model was refused. The Operator's own report to the Council names the model that ran for
each pod, and each escalation or refusal.

## Done when

- **C1.** Every spawn passed the `--model` and `--effort` of the table row for its tier, and an unknown
  tier spawned nothing and raised a decision-request.
- **C2.** A run moved up one step only after two recorded failures of the same brief, and never past
  `top`.
- **C3.** No refused model was requested again for the same brief, and the refusal reached the Council.
- **C4.** No judging or measuring run moved to another model after a fail verdict.
- **C5.** Each report names the model that ran.

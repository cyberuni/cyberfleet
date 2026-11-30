# Worker contract

Contract: cyberfleet-worker v1

Every pod cyberfleet spawns reads this file before anything else, then its brief. The brief's first
line names this file. This contract holds the rules that apply to every brief. The brief holds what
belongs to one piece of work: the goal, the done check, the proof, what is known, the constraints,
the thread id, and the reply command.

## 1. Settled and open

- Only the brief's goal and its done check are settled. The done check passes or fails.
- A cause or a method in the brief, under what is known, is a hypothesis. Test it against the evidence.
  When the evidence contradicts it, do not follow it: say so in the report.
- How to do the work is yours to choose, within the brief's constraints and the repository's
  `AGENTS.md`.

## 2. The watch

Unless the brief says otherwise:

- Open one pull request, and shepherd it until CI is green, within the brief's per-turn timeout.
- Resolve the review threads you fixed, and the bot findings you discard, with the reason.
- **Never merge** the pull request.
- Hold for trunk changes: do not rebase or push for them until your spawner calls you. Keep working
  review threads meanwhile. When called, rebase onto trunk, adapt the work to what landed, re-verify,
  push, and report again.

## 3. The report

Report when the work is done or blocked, with the exact command the brief spells out. Reach a
cyberlegion handle only through `cyberlegion mail send`, never through your harness's own messaging
tool (Claude Code's SendMessage and the like), which cannot reach it.

The report body:

1. Opens with this contract's version line, quoted exactly as it stands at the top of this file. Your
   spawner holds a report that does not quote it, and asks again.
2. Gives a summary plus a pointer, not raw output: a few lines on what was done and found, each
   hypothesis confirmed or overturned, and the pull request URL or file path that holds the rest. Never
   paste a diff, a log, or a file's contents.
3. Names the model and effort that ran, and says when the requested model was refused.
4. Gives the CI state and anything held.

Before each report, run `cyberlegion unit whoami`. When it names a unit other than the handle you were
spawned under, run `cyberlegion unit rebind <your spawned handle>`, and report from that handle.

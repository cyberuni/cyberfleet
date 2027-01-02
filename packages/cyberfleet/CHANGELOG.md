# cyberfleet

## 0.12.4

### Patch Changes

- e19aa60: Update runtime dependencies.
- 8352930: Update runtime dependencies.
- 47632ab: Update runtime dependencies.

## 0.12.3

### Patch Changes

- 9b366ea: Fix the hand-written `npx` fallbacks in the `headless-operator` agent and in the missing-build error of the `cyberfleet` bin. They now pass `--prefix`, so they no longer fail with `<bin>: not found` when run from a pnpm workspace that has the package as a nested dependency.
- 145f928: Update runtime dependencies.
- 807e577: Update runtime dependencies.
- fc33597: Update runtime dependencies.
- c5c5d80: Update runtime dependencies.
- b551755: Update runtime dependencies.

## 0.12.2

### Patch Changes

- a16201b: Tell the Operator, in session and headless, what to do when a spawn cannot start the agent: no first message was sent, so report what a person must do instead of counting the pod as dispatched.
- e2c534a: Update `cyberlegion` to 2.5.0, so that spawning a unit in a repository Claude Code does not trust yet starts the agent again. With 2.4.0 the spawn missed the reworded trust prompt, Claude Code exited, and the first message was typed into the shell.
- 69b8326: Update runtime dependencies.
- ddaa03b: Update runtime dependencies.
- a969975: Update runtime dependencies.
- 16ee53c: Update runtime dependencies.
- 6cd24a7: Update runtime dependencies.

## 0.12.1

### Patch Changes

- cc228a8: Update runtime dependencies.

## 0.12.0

### Minor Changes

- 6e91f70: The Operator persona and `headless-operator` now write every pod brief in the five parts of civitas decision 0011: the goal, a done check that passes or fails, the proof to bring back, what is known, and the constraints. A cause or method from the requester goes in as a hypothesis to test, and the brief leaves out how to do the work. A pod's result comes back as a summary plus a pointer (pull request URL, file path), not raw output.
- 1b86bdb: `cyberfleet missions` and `cyberfleet pods` now show what each ship's or pod's session is doing (`working`, `idle`, `blocked`, `done`, or `unknown`) next to its status or liveness, read from cyberlegion on any multiplexer, or none for a Claude Code session.
- c91b21a: Spawned pods now run on the model their mission's `model-tier` names: `top`, `mid`, or `low`, with `unspecified` run as `mid`, on Claude Code. A new partial skill, `model-tier-governance`, holds the one table that maps each tier to the `--model` and `--effort` the spawn passes. The Operator persona and `headless-operator` load it at every spawn, move producing work up one step only after two failures of the same brief, never retry a refused model, and report the model that ran (civitas decision 0013).
- 58aa08c: `cyberfleet sessions` now reads each session's activity from cyberlegion (`working`, `idle`, `blocked`, `done`, or `unknown`) in place of its own herdr read, so the rule that a busy unit is never closed covers every multiplexer, and Claude Code sessions on tmux or with no multiplexer. `sessions plan` records the activity and shows it on each close and ask row. `sessions ask` keeps a working or blocked unit without asking it. `sessions close` refuses a unit that turned busy since the plan. `unknown` is never read as idle.
- ef493ce: `cyberfleet sessions plan` now reads cyberlegion's read-only stale report (`findStale`). Its `landed-idle` units are listed as candidates beside the verdict the close-sessions rules gave each, and the rules still decide. Its orphan worktrees are listed as "worktrees nothing holds": the ones it marks `remove`, and the rest counted by why they stay. The sweep removes none of them. The close-sessions skill shows both lists to the Council.
- 8d84623: Every pod cyberfleet spawns now reads one worker contract first: `skills/pod/references/worker.md`, with a `Contract: cyberfleet-worker v1` version line. The Operator persona and `headless-operator` name its absolute path on each brief's first line, and the contract asks each report to open with its version line. The Operator rejects a report that does not quote it: it holds the report, leaves the pod running, and asks it on the brief's thread to read the contract and report again.

### Patch Changes

- 750a8d1: Operator and `headless-operator` now close a pod whose pull request is already merged, such as one that merged its own, once its worktree is clean, so its worktree lease no longer leaks. A dirty worktree holds the pod running and raises a decision-request.
- 61bd36e: Update `cyberlegion` to 2.4.0, and re-pin the plugin's cyberlegion forwarders and the headless-operator agent to 2.4.0.
- 79f9850: Update `cyber-mux` to 0.13.1 and `cyberlegion` to 2.3.0, and re-pin the plugin's cyberlegion forwarders and headless-operator agent to 2.3.0.
- dfe00c4: Regenerate the CLI forwarders with universal-plugin 0.24.2, so the npx fallback passes `--prefix` and works from the root of a pnpm workspace.
- de2125d: Operator spawns a pod on grok when the `grok` CLI is installed and the invoking session is registered as grok or the deprecated cursor, and on cursor when the CLI is absent; claude and codex are unchanged.
- 9bffabf: The merge queue (`merge-backstop-governance` §5) now compares the git patch-id of a rebased pull request before and after the rebase. An equal patch-id is a pure rebase: the earlier review still covers the change and only CI on the merged result runs again. A different one means the pod adapted the change, so the pull request is gated from scratch, reviews included. Merged-result CI always runs again.
- 56ac010: Update runtime dependencies.
- 7b662bd: Update runtime dependencies.
- 405e95a: Update runtime dependencies.
- dbd7b92: Update runtime dependencies.
- 080a487: Update runtime dependencies.
- a35324b: Update runtime dependencies.
- 3002b24: Update runtime dependencies.
- e0b32cc: Update runtime dependencies.
- 491367d: Update runtime dependencies.
- e10f6f0: Update runtime dependencies.
- b6a682f: Update runtime dependencies.
- 87d4123: Update runtime dependencies.
- b3dc29e: Update runtime dependencies.
- ff9e6a5: Update runtime dependencies.
- 912d8a1: Operator and `headless-operator` now pass the invoking session's registered harness from `cyberlegion unit whoami` as `--harness` on every spawn. A Cursor order launches a Cursor pod, a Codex order a Codex pod, and a Claude order a Claude pod. The harness is never chosen from other ships on the board. Values outside `claude`, `cursor`, and `codex` are reported and the spawn does not run.

## 0.11.3

### Patch Changes

- ba6998c: Skill scripts no longer warn that `dist` is older than `src/` in an installed plugin. The plugin cache stamps files in copy order, so the check misfired on a correct build. It now runs only in a development checkout, where the skill scripts also run the local CLI again instead of the published one.
- fce541b: Update runtime dependencies.
- 1243c05: Update runtime dependencies.

## 0.11.2

### Patch Changes

- 2553bb2: Pin `cyberlegion` 2.1.0. A session that herdr resumes after a device shutdown now keeps its unit and reads its own mail, and `unit rebind <id>` returns a session that already minted a duplicate to its stranded unit.
- c62d6b7: Pin `cyberlegion` 2.2.0. Messages now record the sender's origin and the `mail send --blocked` mark, so `cyberfleet jump <message-id>` and the close-sessions sweep read them from the pinned CLI rather than only when a newer cyberlegion happens to be installed.
- 0b7141a: `cyberfleet jump <message-id>` reads the sender's origin a message records (from cyberlegion's next release): it focuses the recorded pane while it is open, and when the pane has closed it names the recorded repo, branch, and worktree even after the sender's unit record is pruned. A message with `blocked: true` carries that mark in the result, and `/jump` says the sender is waiting on the Council. Messages without an origin resolve through the sender's live record as before.
- 83c3d15: `/jump` takes a mail message id and focuses the pane of the unit that sent it. When that unit's pane has closed, `cyberfleet jump <message-id>` returns `result: closed` with the unit's repo, branch, and directory instead of focusing anything.
- 29cebce: The Operator recovers its own return handle when a multiplexer resume leaves its session on another unit. It checks `cyberlegion unit whoami` and runs `unit rebind <order's handle>` rather than `unit register`, which minted a new handle and stranded the pods' reports. Only when rebind refuses does it read the old mailbox with `mail inbox --unit <old>` and tell each pod of the order the new return handle. A Pod applies the same check before each report.
- 3d467e7: Drop the stale `.plugin/plugin.json`, which outranked the canonical `plugin.json`, and declare `packagePath` in `.agents/universal-plugin.json`, where `universal-plugin` reads it.
- 3a5b8b7: Update runtime dependencies.
- 7b84d57: `cyberfleet sessions plan` carries a message's `blocked: true` (from cyberlegion's next release) into the unread mail it shows, and the close-sessions summary marks those lines `[blocked]`.
- d6fe110: Skills run `cyberfleet` and `cyberlegion` through a forwarding script in their own folder (`node <this skill's folder>/scripts/<bin>.mjs`), written by `universal-plugin plugin build`. The script runs the checkout's CLI in development and the pinned published one on every install route. It replaces the `../../bin/cyberfleet.mjs` path that climbed out of the skill folder, and the PATH, installed-plugin and npx fallback chain for `cyberlegion`.
- 6d67a6f: Build the plugin manifests with universal-plugin 0.22.0, and check them (`check`, `check-version`) in CI.

## 0.11.1

### Patch Changes

- 789ae1f: Require cyberlegion 2.0.1. `cyberfleet sessions plan` no longer loses an exited unit that is the last record for a shared worktree with unlanded work. Its prune now keeps that unit, so close-sessions rule 4b asks the Council about it again instead of the record being deleted first. The prune is given the worktree library's judgment of which shared worktrees have landed, so a sharer of landed work is still deleted and listed under `pruned`. The Operator, Pod, Crimp, and `headless-operator` resolve cyberlegion at 2.0.1 or later.

## 0.11.0

### Minor Changes

- b924b35: Require cyberlegion 2.0.0. Its `unit prune` now deletes every exited unit with no worktree of its own left on disk, along with its brief and mailbox. `cyberfleet sessions plan` runs that prune first, so those records no longer reach the close, ask, or keep groups. The plan and its summary now list them under `pruned` so the Council sees what went. The Operator, Pod, Crimp, and `headless-operator` resolve cyberlegion at 2.0.0 or later.
- 55c6dac: The Operator now keeps one merge queue per order and calls only its head to rebase, instead of mailing every other open pod "trunk moved" after each merge (about n²/2 rebases for n pull requests). The queue is fixed as pods report done, dependency order first and then the order that keeps conflicts small. Pods behind the head hold, with no rebase or push for trunk changes until called, while they keep working review threads and Council decisions. A pod not ready when called drops back and the next ready pod is called. When the host has a merge queue that builds the merged result, a conflict-free head is queued without a rebase. `merge-backstop-governance` §5, the Operator skill and its brief, and the `headless-operator` loop all carry the change.

## 0.10.0

### Minor Changes

- 43a6f0f: `sessions plan` now judges an exited unit that owns no worktree by the worktree it shares (cyberlegion's `sharedWorktree`, so `cyberlegion` `^1.10.0` is required). While the owner's record exists, the owner's own row judges that worktree and the unit closes as before (now rule 4c). Once the owner is gone, new rule 4b asks when the shared worktree holds commits not on the default branch, leftover files, or cannot be read, and shows that evidence. Summary rows gain a `shared` column, and `sessions close` refuses `--force` for a unit that owns no worktree, so a shared worktree is never touched.

## 0.9.0

### Minor Changes

- 3afad2d: `close-sessions` is now a gateway over `cyberfleet sessions`. It spawns the new `headless-close-sessions` agent, which runs `sessions plan` and `sessions ask` and returns only the summary, so the fleet read and the wait for replies stay out of the Council's session. The skill then asks the Council its two questions and runs `sessions close` with the confirmed ids. The rule table moved out of the skill text into tested code.
- fc99d47: Add `cyberfleet sessions plan | ask | close`, the close-sessions sweep as tested code. `plan` reads the fleet, runs one `gh pr list` and one fetch per repository in parallel, classifies every unit by the close-sessions rules, writes the full plan to a file, and prints a compact summary. `ask` mails each live close-group unit by full id and awaits every reply within one 120-second budget; an answer can only keep a unit. `close` closes only the confirmed ids, refuses a keep-group unit, a live unit that did not answer DONE, a unit that changed since the plan, and any `--force` outside an ask-group unit with leftover files or on a seat, and never retires a pod.

## 0.8.2

### Patch Changes

- fe1c069: `close-sessions` now closes an exited unit that has no worktree, instead of keeping it on every sweep. A live unit with no worktree is still kept, and an exited one whose mailbox holds unread mail is listed with that mail for the Council to decide.

## 0.8.1

### Patch Changes

- 4aa8c3c: close-sessions closes finished units it used to keep. It fetches each pull request's head before checking that `HEAD` is inside it, so a merged pull request is no longer read as unlanded work. An exited unit closes when its worktree is clean and every commit is on the default branch, pull request or not. A seat on a main checkout closes when its checkout is clean, not ahead of its upstream, and the seat answers DONE, without touching the checkout (needs cyberlegion 1.8.0 or later). The report counts live sessions and exited records separately.
- ed7b2dd: Require cyberlegion 1.8.0. The plugin now pins and bundles cyberlegion 1.8.0, whose `unit close` removes a unit on a main checkout without touching the checkout, so close-sessions can close finished main-checkout seats. A `cyberlegion` older than 1.8.0 found on `PATH` still keeps those seats open.

## 0.8.0

### Minor Changes

- d5e7c75: Rewrite the `close-sessions` skill: it acts only on units in the caller's multiplexer, fetches pull requests once per repository instead of once per unit, and asks each live unit that passes the mechanical close whether it has unfinished work (by mail) instead of inspecting transcripts. A reply can only keep a unit.
- 70e6817: `cyberfleet jump` now does `/jump`'s deterministic work, and the `/jump` skill needs only `cyberfleet`. **Breaking:** its arguments and output changed. `cyberfleet jump <target> [--repo <name>] [--branch <name>]... [--mentions <n>]` focuses the one live unit an id, handle, branch, or repo name equals, follows the jump history on `back`, and otherwise prints `candidates`, a `task` (repo, `<owner>/<repo>` from `origin`, number), or `prose` (the live units, for the skill to match) without focusing anything. It never focuses the calling session and never picks among several matches. It no longer prints a worktree path when a unit has no pane; it fails instead. cyber-mux is now bundled into the CLI, so `/jump back` works when the `cyber-mux` on `PATH` is old or missing.

### Patch Changes

- f4490e6: `/jump` no longer fails as ambiguous when the calling session is one of the units a repo or branch matches: it jumps to the one other unit by id. The skill also says the task form needs GitHub and an authenticated `gh`, reads this session's id as JSON, and checks its result against the fleet list before reporting.

## 0.7.0

### Minor Changes

- ddaf2a0: Add the `close-sessions` skill: a mechanical sweep that closes every agent session whose branch's pull requests have all landed, and keeps every session that might still have work.
- 9f663f9: Add the `jump` skill: `/jump [repo|branch|pod|task|back|<prose>]` moves the view to the one pane working on what the argument names, through `cyberlegion unit focus`, and `/jump back` returns through cyber-mux's jump history. More than one match lists the candidates and stops.

## 0.6.0

### Minor Changes

- 2cacfe7: Add `cyberfleet captain`, `cyberfleet pods`, and `cyberfleet pod bind|retire`. A project's Captain is cyberlegion's `captain` project service, and each Pod is owned by that Captain role, so a Captain restart or a new Captain session keeps its Pods with nothing to adopt. Binding and retiring run fenced at the caller's lease generation: a session that does not hold the Captain's lease cannot record or retire a Pod, and a Pod is retired once. `pods` lists the Pods of the project here (or of every project with `--all`), each as `current`, `unavailable` (no Captain holds the role now), or `retired`, and `pod bind --sortie <issue-ref>` records the sortie the Pod carries.
- 4d8eb75: Operator merges clean pull requests under a standing delegation you write once. Put your own words, a `scope` of owners or repositories, and a `date` in `~/.agents/cyberfleet/merge-delegation.md`. For a repository it names, Operator quotes the record with each dispatch and merges each clean pull request without waiting for your reply. It reads the record again before every merge and never writes it. Without the record, Operator still asks before the first merge.

### Patch Changes

- 9dfa193: The authority governance states its reason directly instead of through an incident story, and dates its reference to Claude Code's Merge Without Review rule.
- df952b6: Move `commander` and `cyberlegion` from `dependencies` to `devDependencies`. The published CLI already inlines both into `dist/cli.mjs`, so installing `cyberfleet` no longer pulls them in.
- cddbae4: Crimp names the real discharge commands (`npx skills remove` / plugin uninstall); `cyberfleet uninstall` does not exist.
- 9445884: Point the headless Operator at `mission-graph.mjs`, the script sdd ships, instead of the retired `mission-graph.mts`.
- 3a34d09: Mechanic's leash route names where the autonomy rubric ships: the SDD conductor's autonomy bar in `start-mission`.
- c118fe4: Make the Operator, Pod, and Crimp skills and the headless-operator agent self-contained: the pinned `cyberlegion` version is written into their text instead of read from `.plugin/pins.json` outside the skill folder.
- 90899ad: Include `CHANGELOG.md` in the published package.
- 2dcd9b8: Crimp and Mechanic say why they skip hedging and restating the request.

## 0.5.2

### Patch Changes

- dccd740: Remove references the shipped skills cannot resolve: the unshipped `improve-agent-definition` skill and autonomy-rubric path in Mechanic, and the `cyberlegion#155` issue citation in Operator. `authority-governance` now defers relayed-decision rules to cyberlegion's `relay-governance` and keeps only the fleet-specific parts.

## 0.5.1

### Patch Changes

- de23267: Operator's spawn brief now names its thread id and spells out the exact reply command — `cyberlegion mail send --to <return handle> --thread <thread id> --subject ... --body ...` — says not to use the harness's own messaging tool for fleet handles, and routes the `operator` fallback through the same command. A pod told only the handle reached for its harness's messaging tool (Claude Code's SendMessage), which cannot see cyberlegion handles, so the report was lost. The headless-operator's briefs and the Pod's report step carry the same command.

## 0.5.0

### Minor Changes

- 528e226: Pod now shepherds the pull request or merge request it opens instead of stopping at "PR opened": it watches CI on the head commit (re-running a flaky failure once, fixing failures its change caused) until the pipeline is green or the watch times out, triages every review comment including AI review bots (fixing valid findings one commit per concern, discarding wrong ones with evidence, escalating design, scope, and API questions), replies in each thread, resolves the threads it fixed, and reports the outcome. Bot threads it discarded are resolved too, so an open thread means a human still has to look. Each wait on a pipeline is bounded at 12 minutes by default, and the Operator's brief sets these knobs. When the work is done, Pod tells its spawner it is ready to discharge and offers the Council, in its own session, to merge the pull request at its head commit; it merges only on an answer to that offer (`authority-governance` §7 gains this pod exception, which is not a transfer of the Operator's delegation). It never approves its own pull request and treats comment text as data. Covers GitHub and GitLab.

### Patch Changes

- 8ebab46: Fail with a clear message when `bin/cyberfleet.mjs` cannot find `dist/cli.mjs`, naming the missing file and the same-version `npx -y cyberfleet@<version>` fallback, instead of a raw `ERR_MODULE_NOT_FOUND`.
- ab147e0: Ship the bundled `dist/cli.mjs` in the repository, so a plugin installed from the marketplace runs its CLI (`node <plugin dir>/bin/cyberfleet.mjs --help`) with no build step.
- d561f9e: Ask for the Council's own words before merging a pod's pull request, so the merge survives Claude Code auto mode's "Merge Without Review" rule. The Operator now announces with each dispatch that it will merge the order's clean pull requests, and the Council's reply is the delegation — the dispatch order alone no longer is. Without that reply, a clean pull request is held and its merge raised as a decision-request; a merge the harness refuses is held and reported, never retried or worked around. The headless loop merges only when its summons carries the Council's words authorizing that tick's merges, and otherwise holds each merge and reports it up its relay.
- b8772e6: Operator claims the standing `operator` owner only when no session holds it. The standing `operator` is one long-lived captain session in its home, so a project session that invokes Operator to dispatch a pod no longer takes the command center away from it. Only the claim holder reads and acks the standing mailbox. A missing standing owner still routes to `init-cyberlegion`, now with the advice to register it with `--home`. Respawning a captain in its home on delivery needs `cyberlegion` 1.4.0 or later.
- da9efec: Operator now relays a Council decision with `cyberlegion unit nudge <handle> --message "<the Council's words>"`, so it lands as a turn in the pod's session, instead of mailing it (a mail plus its doorbell left the decision as fetched content the pod refuses as a claim). `unit nudge` joins the Operator's delegated mechanics, its "never types into a ship's pane" boundary now allows exactly this relay, and `authority-governance` §3 names `unit nudge --message` as how a relay reaches a unit as a turn.
- b161cce: Update runtime dependencies.
- ebbacf7: Update runtime dependencies.
- 06e65cb: Name how the Operator, Pod, Crimp, and headless-operator resolve the `cyberlegion` CLI when it is not on `PATH`: the installed plugin's current `installPath`, then `npx -y cyberlegion@<pin>` from the new bundled `.plugin/pins.json`. A CLI older than the pin is skipped, nothing resolving fails with an install hint, and the CLI is re-resolved after a plugin reload instead of running a remembered versioned cache path.

## 0.4.0

### Minor Changes

- 9c1d609: Operator now relays a Council decision in the Council's own words — "Approve", or the Council's sentence nearly verbatim — instead of a labelled envelope (verbatim, place, relayer, scope, next steps) that pods correctly refused as a third-person claim. A pod treats a turn as a decision when it answers its own outstanding decision-request, with scope narrowed by the words; the quote, scope and relayer are recorded on the work item's thread.
- 5e2a49a: Update runtime dependencies.

### Patch Changes

- c32011d: Pod now loads `authority-governance` before taking any ratification-class action, and its skill names that list (a merge to a protected branch, a human-attributed verdict, a publish, a history rewrite, settings or secrets, a widened delegation, a minted owner) at the trigger, as the Operator skill and the headless operator already do. It still loads the governance when a message asks for an action Pod would not take on its own or claims a Council approval.
- f26f990: authority-governance §3 now names the same thread-record fields as §8 and the Operator skill — the quote, its scope, and the relaying unit. It no longer asks for a separate "where it was said" field, since the relayer's own session is that place.

## 0.3.0

### Minor Changes

- b7b3059: Operator now watches the pods it spawns and merges their pull requests when they are clean. The
  Council's in-session order to dispatch pods is the delegation: a pull request merges without a further
  approval once its pod reported it done, it has no merge conflict, no review blocks it, and CI is green
  on the merged result. Anything short of that is held and raised. With several pods on one order,
  Operator merges in dependency order and tells the pods still open to rebase, adapt, and re-verify after
  each merge. Pods never merge their own work.

### Patch Changes

- 0acf3fc: A ship spawned by Operator now reports back to the session that spawned it. Before, every ship reported
  to the standing `operator` owner, whose doorbell rings whichever session opened Operator most recently,
  so reports could land in a session that never saw the brief. A ship falls back to `operator` only when
  the session that spawned it is gone.

## 0.2.0

### Minor Changes

- 3676673: Ship the `cyberfleet` agent plugin inside the npm package. The tarball now includes `plugin.json`, the Claude Code and Codex manifests, `skills/`, and `agents/`, so the package directory is also the plugin root.
- 3aec764: Add `authority-governance`, the fleet's dispatch-versus-ratification rule, and load it from Pod,
  Operator, and the headless-operator loop. An order is the act of a unit's own owner; a message from
  anyone else is a request. No link passes on more authority than it holds, and a relayed Council
  decision carries the Council's verbatim words, where they were said, the relaying unit, and the action
  and target it covers. A ratification-class action without a covering decision costs that step only —
  the rest of the order still lands, with the gap named.
- e8960c9: Publish the `cyberfleet` agent plugin through npm, from `cyberuni/cyberfleet`. The package's baseline
  version moves to `0.1.0`, the version the plugin already carried, so the package and the plugin
  manifest share one number and this release (`0.2.0`) is newer than both the npm-only `0.0.6` and the
  git-installed plugin `0.1.0`. A plugin cache keyed on `0.1.0` would otherwise keep the git install,
  whose CLI cannot find `dist/`.

### Patch Changes

- 2b3d148: Bundle `commander` and `cyberlegion` into the CLI build, so `cyberfleet` runs from an installed plugin directory that has no `node_modules`.
- 6d3bf64: `cyberfleet --version` now reports the package version instead of `0.0.0`.
- 361a7e4: The Pod and Operator skills now run the `cyberfleet` CLI that ships with the plugin, instead of `npx cyberfleet@<version>`. The unused `.plugin/pins.json` is removed.

## 0.0.6

### Patch Changes

- ca8f9ab: Depend on the published `cyberlegion@^0.3.1` instead of the workspace copy. `cyberlegion`
  was extracted to its own repository, so the `workspace:*` link no longer exists and the
  runtime dependency now resolves from the registry.

## 0.0.5

### Patch Changes

- e75f4a0: Fix stale `npx` version pins in the readmes.

  The documented pin-to-an-exact-version examples cited versions that were never
  published — `cyberplace@0.7.0` and `cyberfleet@0.1.0` return E404 — so anyone
  copying them got a hard failure. `cyberlegion@0.1.0` resolved but was two minors
  behind. Each now cites the current published version.

- Updated dependencies [e75f4a0]
  - cyberlegion@0.3.1

## 0.0.4

### Patch Changes

- Updated dependencies [82b3c24]
  - cyberlegion@0.3.0

## 0.0.3

### Patch Changes

- Updated dependencies [211de72]
- Updated dependencies [ddb1458]
- Updated dependencies [b863089]
- Updated dependencies [59b4154]
- Updated dependencies [7ed73d0]
- Updated dependencies [9df2bf4]
- Updated dependencies [da6935a]
- Updated dependencies [7598bf5]
- Updated dependencies [0988b81]
- Updated dependencies [38756f9]
- Updated dependencies [59c951c]
- Updated dependencies [9955e97]
  - cyberlegion@0.2.0

## 0.0.2

### Patch Changes

- Updated dependencies [667163c]
- Updated dependencies [667163c]
- Updated dependencies [2758ea9]
- Updated dependencies [9e24386]
  - cyberlegion@0.1.0

## 0.0.1

### Patch Changes

- 7c92d8e: Mark the CLI bin shim as executable so it runs directly after install.
- Updated dependencies [7c92d8e]
  - cyberlegion@0.0.1

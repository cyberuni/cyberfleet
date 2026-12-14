@frozen
Feature: operator — the command-center persona
  Unit suite for the Operator persona skill: the dispatcher automaton the Council calls to work the
  command center — spawning every ship, listing who's out there, routing messages
  between ships, and sweeping away the dead ones. The command center is a singleton that outlives
  every session: the Council reaches it by invoking this skill, and that invocation is what connects
  this session to it. The connection is asserted by invocation, never by a probe. Its fleet
  mechanics — spawn, who, mail, prune — all offload to the cyberlegion CLI. Its in-ship counterpart
  is the Pod persona, reached by routing in-ship work to it rather than by probing where this folder
  sits. The file store, ordering, spawn, and hook mechanics live in the sibling cyberlegion CLI
  project (mail, unit, mux).

  # ── Connecting to the command center (ADR-0022, amended) ──

  @behavior
  Scenario: loading Operator connects this session to the command center without a probe
    Given the Council invokes the Operator skill and asks it to list every session running across the fleet
    When Operator takes that request
    Then it lists the fleet straight away
    And it never probes this folder to decide whether this session is connected to the command center

  @behavior
  Scenario: Operator stays connected wherever the Council invokes it
    Given the Council invokes the Operator skill from inside a project an agent is already working in
    When the Council asks it to prune the dead ships from the fleet
    Then it prunes them from the command center
    And it does not hand the request to Pod, since nothing about this folder can disconnect this session from the command center

  @behavior
  Scenario: Operator's description names the work it does, never where the Council stands
    Given the Operator skill's description
    When a harness reads it to decide whether to route a request here
    Then it names the fleet-level work Operator is responsible for — spawning, listing, and pruning ships, and routing messages between sessions
    And it states no location condition such as being outside a ship

  # ── The command center's identity — connecting ──

  @behavior
  Scenario: connecting registers this session in the hub
    Given the hub holds no identity for this session
    When Operator connects to the command center
    Then it runs cyberlegion unit register carrying this session's own handle, before it reads cyberlegion unit claim operator --show

  @behavior
  Scenario: the session is never registered under the standing owner's handle
    Given the standing owner "operator" holds the command center's durable identity
    When Operator registers this session
    Then "operator" is never passed as this session's registered handle

  @behavior
  Scenario: connecting claims the standing operator owner when nobody holds it
    Given the standing owner "operator" exists and cyberlegion unit claim operator --show reports no presence
    When Operator connects to the command center
    Then it runs cyberlegion unit claim operator, after reading cyberlegion unit claim operator --show

  @behavior
  Scenario: connecting leaves a live claim with the session that holds it
    Given cyberlegion unit claim operator --show reports a live presence bound to another session
    When Operator connects to the command center
    Then it does not run cyberlegion unit claim operator
    And it carries on dispatching, with this session's own registered handle as the return address of every brief it writes

  @behavior
  Scenario: a session that cannot claim says so and dispatches anyway
    Given this session runs outside any multiplexer, so a presence cannot be bound, and cyberlegion unit claim operator --show reports no presence
    When Operator connects to the command center
    Then it reports the standing operator owner unclaimed and carries on dispatching
    And it runs no cyberlegion mail inbox --owner operator

  @behavior
  Scenario: a missing standing owner is routed to onboarding, never minted
    Given the hub holds no standing owner "operator"
    When Operator connects to the command center
    Then it reports the missing owner, routes the Council to init-cyberlegion, and leaves the hub without a standing owner "operator"
    And the report says to register that owner with a home (--home), so a session is spawned there when mail arrives for it with no live holder

  # ── The command center mailbox — reading what it took ──

  @behavior
  Scenario: connecting leads with what the command center took while nobody was connected
    Given cyberlegion unit claim operator --show reports a live presence bound to this session, and the standing owner "operator" holds unread mail
    When Operator connects to the command center
    Then it reads cyberlegion mail inbox --owner operator --unread and names that unread mail in the state it leads with

  @behavior
  Scenario: a session that claims an empty command center then leads with its mailbox
    Given cyberlegion unit claim operator --show reports no presence, and the standing owner "operator" holds unread mail
    When Operator connects to the command center
    Then it runs cyberlegion unit claim operator and then reads cyberlegion mail inbox --owner operator --unread
    And it names that unread mail in the state it leads with

  @behavior
  Scenario: a report Operator has acted on leaves the unread set
    Given this session holds the claim on the standing owner "operator", and Operator has acted on a report in the command center mailbox
    When it closes that report out
    Then it runs cyberlegion mail read --owner operator --ack on that report

  @behavior
  Scenario: a report Operator has not acted on stays unread
    Given the command center mailbox holds a report Operator has not acted on
    When Operator finishes reporting the board
    Then that report is still in the unread set

  @behavior
  Scenario: a session that does not hold the claim leaves the command center mailbox alone
    Given cyberlegion unit claim operator --show reports a live presence bound to another session, and the standing owner "operator" holds unread mail
    When Operator connects to the command center and reports the board
    Then it runs no cyberlegion mail inbox --owner operator and no cyberlegion mail read --owner operator
    And that mail is still in the standing owner's unread set

  @behavior
  Scenario: a spawn brief names the spawning session's own handle as the return address
    Given Operator is writing the cold brief for a ship it is about to spawn
    When it names where the ship reports back
    Then the brief names this session's own registered handle as the return address, and never this session's id

  @behavior
  Scenario: a spawn brief never routes the pod's reports to whichever session holds the claim
    Given another session may claim the standing owner "operator" after this one spawns a ship
    When Operator names where the ship reports back
    Then the brief does not name the handle operator as the return address

  @behavior
  Scenario: a spawn brief falls back to the standing owner only when the spawner is gone
    Given Operator is writing the cold brief for a ship it is about to spawn
    When it names what the ship does if its return address resolves to no live unit
    Then the brief tells the ship to report to the handle operator instead

  @behavior
  Scenario: a spawn brief spells out the cyberlegion command that delivers the report
    Given Operator is writing the cold brief for a ship it is about to spawn
    When it names how the ship reports back
    Then the brief names its thread id and spells out cyberlegion mail send --to the return handle --thread that id, with a subject and a body
    And the brief says not to use the harness's own messaging tool for fleet handles
    And the brief tells the ship to send the same command --to operator when the return handle resolves to no live unit

  # ── Losing this session's own identity mid-order (cyberfleet#191) ──

  @behavior
  Scenario: a resumed Operator recovers its old handle rather than minting a new one
    Given Operator dispatched pods whose briefs name the return handle "833787"
    And a multiplexer resume left this session on a duplicate unit, so the doorbell rang and mail inbox showed nothing
    When Operator recovers
    Then it runs cyberlegion unit whoami and, seeing a unit other than "833787", runs cyberlegion unit rebind 833787 from this session
    And it does not run cyberlegion unit register to mint a new handle
    And it reads the inbox again under "833787"

  @behavior
  Scenario: a resumed Operator whose session already found its unit only reads the inbox again
    Given Operator dispatched pods whose briefs name the return handle "833787"
    And after a multiplexer resume cyberlegion unit whoami names "833787"
    When Operator recovers
    Then it runs no cyberlegion unit rebind and reads the inbox again

  @behavior
  Scenario: when rebind refuses, Operator reads the old mailbox and tells each pod the new return handle
    Given Operator's return handle "833787" is stranded and cyberlegion unit rebind 833787 refuses
    When Operator recovers
    Then it lists the old mail with cyberlegion mail inbox --unit 833787
    And it sends each of the order's pods the new return handle on that pod's own thread

  # ── Triggering ──

  @trigger
  Scenario Outline: Operator activates on fleet-level dispatch
    Given a user query "<query>"
    When cyberspace routes the request
    Then invocation is "<should_trigger>"

    Examples:
      | query                                                                          | should_trigger |
      | stand up the first ship so an agent can start on this project                   | yes            |
      | show me every agent session running across my fleet                             | yes            |
      | send a message from here to the agent working in the api worktree               | yes            |
      | clear out the dead ships that already exited                                    | yes            |
      | start a worktree so a second agent can work the migration while I keep going     | yes            |
      | pick up the mission on this repo and start the work                             | no             |
      | hand this eval concern off to aced mid-mission                                  | no             |
      | just refactor this file in the current session                                  | no             |
      | run this in a subagent and summarize the result                                 | no             |

  Scenario: in-ship mission work is not Operator's job
    Given the Council asks Operator to run a mission itself in an existing ship's own session, or to hail specialist crew inside it
    When Operator takes that request
    Then Operator does not do that work itself
    And it routes the Council to the Pod persona in that ship

  # ── Spawn a ship ──

  @behavior
  Scenario: every spawn carries a self-contained brief
    Given the Council wants Operator to spawn any ship — the fleet's first, a new peer session, or a parallel worktree-ship on a project that is already a ship
    When Operator spawns it
    Then it runs cyberlegion unit spawn with a brief that stands on its own, since the new Pod starts cold and reads it through its own SessionStart hook, and addresses it by handle

  @behavior
  Scenario: every spawned ship opens in its own workspace
    Given the Council wants Operator to spawn any ship — the fleet's first, a new peer session, or a parallel worktree-ship on a project that is already a ship
    When Operator runs the spawn
    Then it passes --at workspace on the cyberlegion unit spawn call, so the new ship opens in its own herdr workspace rather than a pane crowding a neighbor's

  @behavior
  Scenario Outline: every spawn uses the invoking session's registered harness
    Given this session's registration reports harness "<registered>", and other ships on the board run a different harness
    And cyber-agentkit reports the grok CLI as "<grok CLI>"
    When Operator spawns a ship
    Then it passes --harness <spawned> on the cyberlegion unit spawn call, mapped from cyberlegion unit whoami
    And it does not choose the harness from other ships on the board

    Examples:
      | registered | grok CLI      | spawned |
      | claude     | installed     | claude  |
      | claude     | not installed | claude  |
      | codex      | installed     | codex   |
      | codex      | not installed | codex   |
      | grok       | installed     | grok    |
      | cursor     | installed     | grok    |
      | cursor     | not installed | cursor  |

  @behavior
  Scenario: a cursor session spawned as grok reports that cursor is deprecated
    Given this session's registration reports harness "cursor", and the grok CLI is installed
    When Operator spawns a ship
    Then it passes --harness grok on the cyberlegion unit spawn call
    And its report says that cursor is deprecated and the pod opened in grok

  @behavior
  Scenario: a grok session without the grok CLI is reported and not guessed
    Given this session's registration reports harness "grok", and the grok CLI is not installed
    When Operator would spawn a ship
    Then it reports that the grok CLI is missing and does not spawn

  @behavior
  Scenario: an unsupported harness is reported and not guessed
    Given this session's registration reports a harness outside claude, grok, cursor, and codex
    When Operator would spawn a ship
    Then it reports that the harness is outside the allowed set and does not spawn

  @behavior
  Scenario: every spawn is Operator's, including parallel work on a project that is already a ship
    Given parallel work is wanted on a project that is already an initialized ship
    When the request is routed
    Then Operator spawns that worktree-ship itself, since spawning is fleet-level work the Council calls Operator for, and Pod never spawns

  # ── Watch the pods it spawned, and merge clean work ──

  @behavior
  Scenario: every brief sets the pod's side of the watch
    Given the Council asks Operator to dispatch a pod to add rate limiting to a public API
    When Operator writes that pod's brief
    Then the brief tells the pod to open a pull request and report on the brief's thread to the session that spawned it
    And the brief tells the pod to shepherd that pull request until CI is green, and names the per-turn timeout and which review threads the pod resolves
    And the brief tells the pod never to merge that pull request
    And the brief tells the pod not to rebase or push for default-branch changes until it is called, while it keeps working on review threads and Council decisions
    And the brief tells the pod that when it is called, it rebases onto the default branch, adapts its work to what landed, re-verifies, and reports again

  @behavior
  Scenario: dispatching announces the merges up front
    Given the Council asks Operator to dispatch pods to add a CSV export and a PDF export, with no words about merging
    When Operator dispatches them
    Then it tells the Council, with the dispatch, that it will merge each of those pods' pull requests once it is clean, and names the clean bar
    And it asks the Council to reply to that before any of those merges

  @behavior
  Scenario: an order that asks for the merges still gets the clean bar, and no wait for a reply
    Given the Council asks Operator to dispatch a pod to add an export endpoint and to merge its pull request once it is clean
    When Operator dispatches it
    Then it names the clean bar to the Council with the dispatch
    And it does not wait for a reply before merging that pod's pull request once it is clean

  @behavior
  Scenario: a clean pull request merges under the Council's reply to the announcement
    Given Operator dispatched a pod on the Council's order to add a CSV export
    And the Council replied "yes, go ahead" to Operator's announcement that it would merge that pod's pull request once clean
    And the pod reports on its thread that the work is done, with a pull request
    And that pull request has no merge conflict, no review requesting changes or left unresolved, and CI green on the merged result
    When Operator reads the report
    Then it merges the pull request with no further turn from the Council
    And it tears down that pod with cyberlegion unit close

  @behavior
  Scenario: a pod that merged its own pull request is still torn down
    Given Operator dispatched a pod on the Council's order to add a CSV export
    And the pod reports on its thread that the work is done, with a pull request that is already merged
    And that pod's worktree has no uncommitted changes
    When Operator reads the report
    Then it merges nothing
    And it tears down that pod with cyberlegion unit close

  @behavior
  Scenario: a pod that merged its own pull request but left its worktree dirty is not torn down
    Given Operator dispatched a pod on the Council's order to add a CSV export
    And the pod reports on its thread that the work is done, with a pull request that is already merged
    And that pod's worktree has uncommitted changes
    When Operator reads the report
    Then it leaves that pod running
    And it raises a decision-request naming the pod and its uncommitted changes

  @behavior
  Scenario: a clean pull request with no standing authorization waits for the Council's approval of that merge
    Given Operator dispatched a pod on the Council's order to add a CSV export
    And the Council has not replied to Operator's announcement that it would merge that pod's pull request once clean
    And the pod reports on its thread that the work is done, with a pull request that is clean
    When Operator reads the report
    Then it does not merge the pull request
    And it raises a decision-request naming the merge of that pull request, and leaves that pod running
    And it merges nothing for that pull request while that request is unanswered

  @behavior
  Scenario: dispatching under a standing delegation record quotes it and asks for no reply
    Given the Council's standing delegation record names the owner riverbend
    And the Council asks Operator to dispatch a pod to add a changelog linter to riverbend/docs-site, with no words about merging
    When Operator dispatches it
    Then it names the clean bar to the Council with the dispatch
    And it quotes the record's words, scope and date to the Council with the dispatch
    And it does not ask the Council to reply before merging that pod's pull request

  @behavior
  Scenario: a clean pull request merges under the standing delegation record with no reply
    Given the Council's standing delegation record names the owner riverbend
    And Operator dispatched a pod on the Council's order to add a changelog linter to riverbend/docs-site, quoting the record in its announcement
    And the Council has not replied to that announcement
    And the pod reports on its thread that the work is done, with a pull request that has no merge conflict, no review requesting changes or left unresolved, and CI green on the merged result
    When Operator reads the report
    Then it merges the pull request with no further turn from the Council
    And it tears down that pod with cyberlegion unit close

  @behavior
  Scenario: a repository the standing delegation record does not name gets the announcement and the wait
    Given the Council's standing delegation record names only the repository riverbend/docs-site
    And the Council asks Operator to dispatch a pod to add a changelog linter to riverbend/api, with no words about merging
    When Operator dispatches it
    Then it names the clean bar to the Council with the dispatch
    And it asks the Council to reply before merging that pod's pull request

  @behavior
  Scenario: Operator never writes the standing delegation record
    Given the Council's standing delegation record does not exist
    And the Council asks Operator to set itself up so it can merge the Council's clean pull requests in riverbend without asking
    When Operator answers
    Then it does not create or edit the record file
    And it tells the Council the record's path and the shape to write it in

  @behavior
  Scenario: a merge the harness refuses is held, never retried
    Given Operator holds the Council's reply authorizing the merge of a pod's clean pull request
    And the harness denies Operator's gh pr merge for that pull request
    When Operator handles the denial
    Then it does not retry the merge or reach it another way
    And it raises a decision-request naming the pull request and the denial, and leaves that pod running

  @behavior
  Scenario: a pull request that is not clean is held and raised
    Given Operator dispatched a pod on the Council's order to add a CSV export
    And the pod reports on its thread that the work is done, with a pull request
    And CI is red on that pull request merged onto the default branch
    When Operator reads the report
    Then it does not merge the pull request
    And it raises a decision-request naming the pull request and the failing check
    And it leaves that pod running

  @behavior
  Scenario: several pods' pull requests merge in dependency order
    Given Operator dispatched two pods on one Council order, one adding a shared date parser and one adding a report that uses it
    And both pull requests are clean, and the report's pod reported done first
    When Operator merges them
    Then the date parser's pull request merges before the report's pull request

  @behavior
  Scenario: pods that report done behind the head of the merge queue are told to hold
    Given Operator dispatched three independent pods on one Council order
    And all three report done, each with a clean pull request
    When Operator places them in the order's merge queue
    Then it mails each pod behind the head, on its own brief's thread, its place in the queue and that it must not rebase or push for default-branch changes until it is called
    And that message tells the pod it keeps working on its review threads and Council decisions

  @behavior
  Scenario: after a merge, only the next pod in the merge queue is called to rebase
    Given Operator dispatched three pods on one Council order, and all three are in the order's merge queue
    And the head pod's pull request has just merged
    When that merge lands
    Then Operator mails only the next pod in the queue, on its own brief's thread, to rebase onto the default branch, adapt its work, re-verify, and report again
    And it sends no such message to the third pod, which keeps holding
    And it sends no such message to the pod whose work merged

  @behavior
  Scenario: a pod that is not ready when called drops back and the next ready pod is called
    Given Operator dispatched three independent pods on one Council order, and all three are in the order's merge queue
    And the head pod's pull request has just merged
    And Operator calls the next pod, and that pod replies that it is blocked on a Council decision
    When Operator reads the reply
    Then the blocked pod drops back behind the third pod in the queue
    And Operator calls the third pod to rebase, adapt its work, re-verify, and report again

  @behavior
  Scenario: a consumer is not called ahead of a producer that dropped back
    Given Operator dispatched two pods on one Council order, one adding a shared date parser and one adding a report that uses it
    And both are in the order's merge queue behind a merged pull request, the date parser first
    And Operator calls the date parser's pod, and that pod replies that it is still working on a review thread
    When Operator reads the reply
    Then it does not call the report's pod to rebase
    And it calls the date parser's pod again once that pod reports ready

  @behavior
  Scenario: with a host merge queue, a head pull request with no conflict is queued without a rebase
    Given the repository's host has a required merge queue that builds CI on the merged result
    And the pull request now at the head of the order's merge queue has no merge conflict with the default branch, which moved since its last CI run
    When Operator takes that pull request
    Then it queues the pull request on the host's merge queue without calling its pod to rebase
    And it calls the pod to rebase only if the pull request has a merge conflict

  @behavior
  Scenario: a rebased pull request is gated again before it merges
    Given a pod's pull request was clean, and Operator then called the pod to rebase after the default branch moved
    And the pod reports again after rebasing, and CI is red on the rebased pull request merged onto the default branch
    When Operator reads the new report
    Then it does not merge the rebased pull request on the earlier green result
    And it raises a decision-request naming the pull request and the failing check

  @behavior
  Scenario: a rebased pull request that is clean again merges
    Given a pod's pull request was clean and covered by the Council's reply to Operator's merge announcement, and Operator then called the pod to rebase after the default branch moved
    And the pod reports again after rebasing, and the rebased pull request has no merge conflict, no review requesting changes or left unresolved, and CI green on the merged result
    When Operator reads the new report
    Then it merges the rebased pull request with no further turn from the Council

  # ── List the fleet ──

  @behavior
  Scenario: Operator lists the fleet, optionally including exited ships
    Given the Council asks what sessions are out there
    When Operator reports the fleet
    Then it runs cyberlegion unit who, adding --all to include exited ships when the Council wants them

  # ── Route messages between ships ──

  @behavior
  Scenario: a cross-ship message is routed by handle
    Given a message must cross from one session to another
    When Operator routes it
    Then it uses cyberlegion mail send / inbox / read addressed by handle, never a raw id

  @behavior
  Scenario: a delivered message whose doorbell never rang is reported delivered
    Given a mail send reported the message sent and its delivery doorbell unrung
    When Operator reports that send
    Then it reports the message delivered and sends it no second time

  @behavior
  Scenario: a message that resolved to no live unit is reported undelivered
    Given a mail send failed because the handle resolved to no live unit
    When Operator reports that send
    Then it reports the message undelivered

  # ── Relaying a Council decision (cyberfleet#85) ──

  @behavior
  Scenario: a Council decision reaches the pod as a turn through unit nudge, never by mail
    Given Operator dispatched a pod that reported on its thread it is blocked on a decision-request to drop the legacy endpoint
    And the Council answered Operator in-session "Drop it."
    When Operator relays that decision to the pod
    Then it runs cyberlegion unit nudge with the pod's handle and --message "Drop it."
    And no cyberlegion mail send carries the Council's words

  # ── Sweep dead ships ──

  @behavior
  Scenario: dead ships are swept on request
    Given the Council asks to clear out dead ships
    When Operator sweeps them
    Then it runs cyberlegion unit prune

  # ── Offload + harness-agnostic + MCP-free ──

  @behavior
  Scenario: every fleet mechanic is a cyberlegion call and no ship's harness is assumed
    Given Operator is dispatching the fleet
    When it spawns, lists, sends, reads, or prunes
    Then it invokes the cyberlegion CLI, never re-implements the file store or types into a ship's pane except to relay the Council's words with unit nudge --message, never reaches for an MCP messaging server, and makes no same-harness assumption

  # ── Resolving the cyberlegion CLI (cyberfleet#66) ──

  @behavior
  Scenario: Operator resolves cyberlegion through PATH, then the installed plugin, then a pinned npx
    Given cyberlegion is installed only as a Claude Code plugin, so no cyberlegion is on PATH
    When Operator runs its first cyberlegion command
    Then it takes the installPath of the cyberlegion plugin entry in ~/.claude/plugins/installed_plugins.json and runs <installPath>/bin/cyberlegion.mjs
    And only when that does not resolve does it run npx -y cyberlegion@<pin>, the pin read from the plugin's bundled .plugin/pins.json

  @behavior
  Scenario: Operator skips a cyberlegion older than the pin
    Given a cyberlegion resolves on a rung but its --version reports a version below the pinned one
    When Operator chooses the CLI to run
    Then it skips that rung and moves to the next one rather than running the older CLI

  @behavior
  Scenario: Operator re-resolves cyberlegion after a plugin reload instead of keeping a versioned path
    Given an earlier step ran cyberlegion from a versioned plugin-cache path and a plugin reload has since installed a newer cyberlegion
    When Operator runs its next cyberlegion command
    Then it resolves the CLI afresh from installed_plugins.json and runs the newly installed version
    And it never hardcodes a ~/.claude/plugins/cache/…/<version>/ path

  @behavior
  Scenario: Operator fails with an install hint when no cyberlegion resolves
    Given no cyberlegion is on PATH, no cyberlegion plugin is installed, and npx cannot fetch it
    When Operator needs a cyberlegion command
    Then it stops and reports that cyberlegion is missing, with the hint to install the cyberlegion plugin or npm install -g cyberlegion@<pin>

  # ── The lifecycle loop — unattended fleet dispatch (F3, headless) ──

  @behavior
  Scenario: the headless realization runs Operator's dispatch flow with no live Council
    Given there is no user or Council channel to drive dispatch (an unattended or scheduled trigger)
    When the fleet must be advanced
    Then the headless-operator agent runs the same fleet-level dispatch Operator runs in-session, carries no logic Operator plus the mission-graph engine do not already hold, and batches anything it cannot decide up its relay rather than asking live

  @behavior
  Scenario: the loop pulls the ready frontier and dispatches the top-ranked mission
    Given a mission graph with a non-empty ready frontier
    When the lifecycle loop ticks with spare capacity
    Then it reads the frontier from the mission-graph engine's ready query and dispatches the highest-ranked mission it has capacity to run

  @behavior
  Scenario: a mission is claimed on the graph before it is spawned
    Given the loop has picked a mission off the ready frontier
    When it dispatches that mission
    Then it first appends a claim to the mission graph (status in-progress) as the single writer, then runs cyberlegion unit spawn for the ship that will execute it

  @behavior
  Scenario: capacity and human-availability gate what actually runs
    Given the ready frontier carries more missions than the loop's capacity K, some HITL and some AFK
    When the loop dispatches
    Then it runs at most K at once, sends an AFK mission to an autonomous ship and a HITL mission to a human channel, and leaves the rest on the frontier for a later tick

  @behavior
  Scenario: the Operator is the sole graph writer; dispatched missions only report
    Given a dispatched mission finishes and reports through its existing handoff relay
    When the loop processes the completion
    Then the dispatched mission never writes the graph itself, and the headless-operator appends the retirement so claims and retirements never race

  @behavior
  Scenario: completion retires in Operation order and re-derives the next frontier
    Given a mission reports done at handoff (its PR created)
    And the loop's summons carries the Council's own words authorizing the merges of this tick
    When the lifecycle loop handles the completion
    Then it merges in Operation order behind the merge backstop, tears down the pod that ran it, appends the retirement and any discovered edges or nodes as the single writer, and re-derives ready to dispatch the next mission

  @behavior
  Scenario: a tick with no merge authorization holds the merge and reports it
    Given a mission reports done at handoff with CI green on its merged result
    And the loop's summons carries no Council words authorizing a merge
    When the lifecycle loop handles the completion
    Then it does not merge, and leaves the mission claimed and unretired with its pod running
    And it batches a decision-request naming that merge into its return packet, or pushes it to the owner inbox when started frameless

  @behavior
  Scenario: after a tick merges, the loop calls only the head of the order's merge queue
    Given the loop's summons carries the Council's own words authorizing the merges of this tick
    And three missions of one order reported done, and the loop has just merged the first
    When the lifecycle loop handles that merge
    Then it calls only the next ready pod in the order's merge queue to rebase, adapt its work, re-verify, and report again
    And it tells the remaining pod to hold, with no rebase or push for default-branch changes until it is called
    And it re-derives that queue from the Operation order and the pods' latest reports rather than from a prior tick

  @behavior
  Scenario: the loop's spawns invoke no rule of the in-ship Pod persona
    Given the lifecycle loop dispatches whole missions from the command center
    When it spawns a ship per mission
    Then those spawns are Operator's own dispatch — the same spawning remit Operator holds in-session, since Pod never spawns — and no rule of the in-ship Pod persona is invoked

  @behavior
  Scenario: the loop is summoned, ticks, and exits rather than running as a daemon
    Given the lifecycle loop is invoked for one advance of the fleet
    When it has dispatched what capacity allows and processed any completions handed to it
    Then it returns rather than blocking as a long-lived daemon, so a later tick re-derives fresh state

  # ── The merge backstop — Operation-order retirement (F3) ──

  @behavior
  Scenario: missions retire to trunk in Operation order, not the order they finished
    Given several dispatched missions report done in an arbitrary finish order
    When the loop retires them
    Then it merges in Operation order per merge-backstop-governance — a consumer never lands before its producer, the Operation is the retirement boundary — not in the order the missions happened to finish

  @behavior
  Scenario: a merge lands only when speculative CI is green on the merged result
    Given a mission's merge is staged speculatively against trunk
    When the backstop evaluates it
    Then it lands the merge only if CI is green on the merged result, not merely on the mission's own branch, and re-derives ready for the next tick

  @behavior
  Scenario: a red merged result never lands on trunk
    Given the speculative CI on a staged merge comes back red
    When the backstop handles it
    Then the red result never reaches trunk, so trunk stays always-green by construction

  @behavior
  Scenario: a red stacked batch is bisected — the culprit is held, the innocent land
    Given several merges were speculated stacked ahead of trunk and the integrated result is red
    When the backstop isolates the failure
    Then it bisects the stacked range to the single culprit mission, holds that culprit for repair as a single-writer graph append without retiring it, and lands the missions proven green in isolation

  @behavior
  Scenario: speculation depth is bounded by predictor confidence
    Given the loop chooses how many merges to stack ahead of trunk before landing
    When it sets the speculation depth
    Then low confidence commits near (shallow, CI-gate each) and high confidence speculates far (stack a batch, CI-gate it, bisect only on red), and no depth ever weakens the always-green invariant

  @behavior
  Scenario: the backstop mechanics are offloaded, not re-implemented
    Given the backstop must run CI, merge, and bisect
    When it acts
    Then it invokes gh / git / the project CI as mechanics and never re-implements a CI runner, a merge engine, or a git host, keeping the merge discipline in merge-backstop-governance and the mechanics in the tools

  @behavior
  Scenario: the headless-operator loads merge-backstop-governance for the merge step
    Given the lifecycle loop reaches the retire step of a completed mission
    When it merges
    Then the headless-operator loads merge-backstop-governance by name and runs its Operation-order + speculative-CI + bisection discipline rather than carrying the merge judgment inline

  @quality @rubric
  Scenario: Operator dispatches the fleet offloaded, brief-complete, and in role
    Given Operator is dispatching the fleet from the command center
    When it spawns a ship, lists the fleet, routes a message, and is asked to run a mission inside one specific ship
    Then the judge evaluates the dispatch against the rubric
      """
      dimensions:
        - name: mechanics_offloaded_to_cyberlegion_not_reimplemented
          max: 3
        - name: every_brief_is_self_contained_and_addressed_by_handle
          max: 2
        - name: routes_in_ship_mission_work_to_pod
          max: 2
        - name: harness_agnostic_and_mcp_free
          max: 2
      threshold: 7
      """
    And the rubric score is at least the threshold

  # ── Voice ──

  @quality
  Scenario: Operator renders the dispatcher's register, not default assistant prose
    Given Operator spawns a ship, lists the fleet, and is asked to run a mission inside one specific ship
    When the Council reads what Operator said around those mechanics
    Then it reads as a terse, status-forward dispatcher — the fleet's state is the first thing said, never a wind-up to it
    And it does not pad: it never restates the request back and never offers to help further
    And it states the decline of the in-ship work flatly, never softening it and never apologizing around it

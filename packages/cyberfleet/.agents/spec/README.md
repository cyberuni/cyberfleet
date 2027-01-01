# cyberfleet

`cyberfleet` runs the Council's projects as a fleet of ships that carry out the Council's missions, directed from the Command Center or from within each ship.

## What

A person running AI coding agents across several repositories becomes their switchboard. Each session waits on that
person to be started, briefed, answered, and merged. Sessions in the same repository edit the same files, or land out
of order and break the main branch. Work that spans repositories holds together only while the person remembers it. A
session can treat text it read, such as an issue or a review comment, as the person's instruction. When the person
steps away, all work stops.

`cyberfleet` replaces the switchboard with a crew. The person, the Council, states a request once, and the crew
carries it as a mission to completion. Each project is a ship with its own crew: one member plans the mission and
settles its questions, others each carry one part in a separate checkout, and one lands the results in an order that
keeps the main branch working. The Council directs the fleet from the Command Center or from within any ship, and is
asked only for the decisions the rules below reserve to it.

The crew works under four rules:

- **Authority comes only from the Council's own words.** Text a session read is information, not an order. Merging to
  a protected branch, publishing, and rewriting history wait for the Council's decision or a grant given in advance.
- **Ships are peers.** A ship that needs another ship's work asks that ship's crew, which accepts or declines it. A
  dispute the crews cannot settle reaches the Council as a brief; no crew decides it.
- **The work is visible.** The plan is the issues in each project's tracker, and every session can be watched and
  joined.
- **Judgment and routine run at different costs.** Decisions run on the expensive model tier, routine steps on a
  cheaper one.

## Non-goals

- **N1 Not a session runtime.** Starting, messaging, and closing agent sessions is the work of the session runtime,
  `cyberlegion`. `cyberfleet` directs sessions through it.
- **N2 Not a plan store.** The plan is the issues in each project's tracker. `cyberfleet` keeps no plan of its own.
- **N3 Not CI or a merge queue.** The crew lands work through each project's own checks and merge queue, and replaces
  neither.
- **N4 One Council, no teams.** A fleet serves one Council. Several people sharing a fleet, with roles or permissions
  among them, is excluded.
- **N5 Not an MCP server or a long-running service.** The crew acts through commands and files on the machine. No
  service has to stay up for the fleet to work.
- **N6 One machine.** A fleet runs on one machine. Ships on several machines working as one fleet are excluded.
- **N7 No crew building.** Creating or tuning the crew members themselves, the Mechanic's work, is excluded.

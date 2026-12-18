// What each unit's session is doing now, read from cyberlegion (`readActivity` + `activityOf`): a
// Claude Code session file for the unit's conversation first, then its multiplexer's agent status.
// It answers on any multiplexer or none, and says `unknown` rather than guess `idle`.

import { type Activity, type AgentRecord, activityOf, type IdContext, readActivity } from 'cyberlegion'

/** One unit's activity, from a read already taken. */
type ActivityOf = (unit: AgentRecord) => Activity

/** Read every activity source the given units can be answered from, once. */
export type ReadActivity = (units: readonly AgentRecord[]) => ActivityOf

/** The reader over cyberlegion's sources; `env` and `exec` default to the process's own. */
export function activityReader(ctx: Pick<IdContext, 'env' | 'exec'> = {}): ReadActivity {
	return (units) => {
		const read = readActivity(ctx, units)
		return (unit) => activityOf(unit, read)
	}
}

/**
 * Whether a session may still be mid-work, so nothing may close it: `working` (mid-turn) or
 * `blocked` (waiting on a person). `unknown` is not idle either, but it claims nothing, so it does
 * not keep a unit by itself; the unit's own answer and the mechanical evidence still decide.
 */
export function busy(activity: Activity | undefined): boolean {
	return activity === 'working' || activity === 'blocked'
}

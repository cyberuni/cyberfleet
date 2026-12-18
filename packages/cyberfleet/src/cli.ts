#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Command, Option } from 'commander'
import {
	type AgentRecord,
	emit,
	FileStore,
	type Format,
	type IdContext,
	listAgents,
	realExec,
	resolveAgent,
	resolveRoot,
	resolveSelfId,
	selectSessionAdapter,
	toonList,
	toonObject,
	touch,
} from 'cyberlegion'
import { activityReader } from './activity.ts'
import { bindPod, listPods, type PodAct, retirePod, showCaptain } from './captain.ts'
import { jump, jumpBack, jumpToon } from './jump.ts'
import { buildMissions, resolveAgentsRoot } from './missions.ts'
import { ASK_BUDGET_MS, askUnits } from './sessions/ask.ts'
import { closeUnits } from './sessions/close.ts'
import { buildPlan, pruneBeforePlan, readPlan, staleBeforePlan, writePlan } from './sessions/plan.ts'
import { closeToon, summarize, summaryToon } from './sessions/summary.ts'

// cyberfleet — the fleet layer on top of cyberlegion's mechanism. It carries ONLY fleet-specific
// logic: `missions` (the SDD-derived mission view), `jump` (session
// focus, the deterministic half of the /jump skill), `pause` (a status-only marker), and the `gate approve` stub. The mechanism verbs
// (register/who/send/inbox/read/ack/spawn/prune/decommission/install) are NOT re-exposed here — they
// live in the `cyberlegion` CLI, which cyberfleet depends up on. A fleet persona runs those directly
// (`cyberlegion unit register`, `cyberlegion mail send`, `cyberlegion unit spawn`, …).

interface RootOpts {
	root?: string
	space?: string
	format?: string
}

function ctxOf(opts: RootOpts): IdContext {
	const store = new FileStore(resolveRoot({ root: opts.root, space: opts.space }))
	return { store, env: process.env }
}

function formatOf(opts: RootOpts): Format {
	return opts.format === 'json' ? 'json' : 'toon'
}

/**
 * Pause a unit's mission — a cyberfleet-level marker on its `AgentRecord.status` only. Not
 * exported by cyberlegion (fleet-specific concept), so it stays here — a thin write through the
 * shared `Store` seam. This is NOT a bridge to SDD's `pause-mission` checkpoint (which rewrites the
 * plan brief's todos/## NEXT anchor) — that gap is flagged, not silently papered over: a caller who
 * wants the actual mission checkpoint must run `sdd:pause-mission` in-session.
 */
function pauseAgent(ctx: IdContext, id: string): AgentRecord {
	const rec = ctx.store.getAgent(id)
	if (!rec) throw new Error(`no agent "${id}"`)
	rec.status = 'paused'
	ctx.store.putAgent(rec)
	return rec
}

const rootOpts = (cmd: Command) =>
	cmd
		.option('--root <path>', 'cyberlegion hub root (overrides the global hub / $CYBERLEGION_ROOT)')
		.option('--space <path>', 'alias for --root')
		.addOption(new Option('--format <format>', 'output format').choices(['toon', 'json']).default('toon'))

// src/ and dist/ sit at the same depth, and package.json ships, so this resolves from both.
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }

const program = new Command()
program
	.name('cyberfleet')
	.description('Fleet layer over cyberlegion — ships, missions, and the Council view')
	.version(version)

rootOpts(program.command('missions'))
	.description("who needs the Council's hands — ships × mission × gate × leash, derived from SDD state")
	.option('--agents-root <path>', 'override the root under which .agents/ is resolved (default: the primary checkout)')
	.action((opts) => {
		const ctx = ctxOf(opts)
		touch(ctx)
		const agentsRoot = opts.agentsRoot ?? resolveAgentsRoot(realExec)
		const agents = listAgents(ctx.store).filter((a) => a.status !== 'exited')
		const rows = buildMissions(agentsRoot, agents, activityReader(ctx))
		emit(formatOf(opts), {
			toon: toonList(
				'missions',
				rows,
				[
					{ key: 'handle', get: (r) => r.handle },
					{ key: 'branch', get: (r) => r.branch ?? '-' },
					{ key: 'status', get: (r) => r.status },
					{ key: 'activity', get: (r) => r.activity },
					{
						key: 'mission',
						get: (r) => (r.mission ? `${r.mission.status} ${r.mission.completed}/${r.mission.total}` : '-'),
					},
					{ key: 'spec', get: (r) => r.spec?.status ?? '-' },
					{ key: 'gate:spec', get: (r) => (r.gate.spec ? `${r.gate.spec.verdict}(${r.gate.spec.by})` : '-') },
					{ key: 'gate:impl', get: (r) => (r.gate.impl ? `${r.gate.impl.verdict}(${r.gate.impl.by})` : '-') },
					{ key: 'leash', get: (r) => r.leash ?? '-' },
					{ key: 'council', get: (r) => (r.needsCouncil ? 'yes' : '-') },
					{ key: 'hal', get: (r) => (r.hal ? '!' : '') },
				],
				`${rows.length} ships`,
			),
			json: rows,
		})
	})

rootOpts(program.command('jump'))
	.description(
		'focus the one live unit a repo, branch, unit, or task names, or go back — never this session, never a pick among several',
	)
	.argument(
		'[target...]',
		'back, a unit id/handle/branch/repo name, a task ref (#123, color-map#123), a message id (its sender), or words',
	)
	.option('--repo <name>', "pick the live unit in this repo (its primary checkout's folder name)")
	.option(
		'--branch <name>',
		'with --repo: a branch the unit may be on (repeatable)',
		(v, all: string[]) => [...all, v],
		[],
	)
	.option('--mentions <n>', 'with --repo: when no branch has a unit, one whose handle ends in -<n> or brief names #<n>')
	.action((words: string[], opts) => {
		const ctx = ctxOf(opts)
		touch(ctx)
		const env = ctx.env ?? process.env
		const mentions = opts.mentions === undefined ? undefined : Number(opts.mentions)
		if (mentions !== undefined && !(Number.isInteger(mentions) && mentions > 0))
			throw new Error('--mentions must be a positive integer')
		const result = jump(
			{
				store: ctx.store,
				selfId: resolveSelfId(ctx),
				cwd: process.cwd(),
				exec: realExec,
				focus: (pane) => selectSessionAdapter(env, realExec).focus(realExec, { id: pane }),
				// A pane in another multiplexer, or none here to ask, cannot be focused from this session.
				paneAlive: (pane) => {
					try {
						const adapter = selectSessionAdapter(env, realExec)
						return adapter.name === pane.mux && adapter.paneExists(realExec, { id: pane.id })
					} catch {
						return false
					}
				},
				back: () => jumpBack(env),
			},
			{ target: words.length > 0 ? words.join(' ') : undefined, repo: opts.repo, branches: opts.branch, mentions },
		)
		emit(formatOf(opts), { toon: jumpToon(result), json: result })
	})

rootOpts(program.command('pause'))
	.description("pause a ship's mission — a cyberfleet-level status marker only (see note)")
	.argument('<peer>', 'handle, id, or worktree branch/CR ref')
	.action((peer, opts) => {
		const ctx = ctxOf(opts)
		const agent = resolveAgent(ctx.store, peer)
		const rec = pauseAgent(ctx, agent.id)
		emit(formatOf(opts), { toon: toonObject({ paused: rec.handle, status: rec.status }), json: rec })
		process.stderr.write(
			'note: this only flips the cyberfleet ship record to status:paused — it is NOT a bridge to ' +
				"SDD's pause-mission checkpoint (which rewrites the plan brief's todos/## NEXT anchor). " +
				'Run `sdd:pause-mission` in-session for the actual mission checkpoint (flagged gap).\n',
		)
	})

rootOpts(program.command('captain'))
	.description(
		"show a project's Captain — its home checkout, owner, generation, and health (read-only; starts nothing)",
	)
	.argument('[project]', 'project key, a path in any of its checkouts, or its unique name (default: here)')
	.action((project, opts) => {
		const ctx = ctxOf(opts)
		const view = showCaptain(ctx, project ?? process.cwd())
		emit(formatOf(opts), { toon: toonObject({ ...view }), json: view })
	})

rootOpts(program.command('pods'))
	.description(
		"list the pods each project's Captain role owns, and whether a Captain holds the role now (current/unavailable/retired)",
	)
	.argument('[project]', 'project key, a path in any of its checkouts, or its unique name (default: here)')
	.option('--all', 'list the pods of every project')
	.action((project, opts) => {
		if (opts.all && project) throw new Error('pass a project or --all, not both')
		const rows = listPods(ctxOf(opts), opts.all ? undefined : (project ?? process.cwd()))
		emit(formatOf(opts), {
			toon: toonList(
				'pods',
				rows,
				[
					{ key: 'pod', get: (r) => r.handle ?? r.pod },
					{ key: 'branch', get: (r) => r.branch ?? '-' },
					{ key: 'live', get: (r) => (r.live ? 'yes' : 'no') },
					{ key: 'activity', get: (r) => r.activity ?? '-' },
					{ key: 'owner', get: (r) => r.owner },
					{ key: 'sortie', get: (r) => r.sortie ?? '-' },
				],
				`${rows.length} pods`,
			),
			json: rows,
		})
	})

const podCmd = program
	.command('pod')
	.description("the Captain role's record of the pods it owns — every change fenced by the caller's lease generation")
const podAct = (cmd: Command) =>
	rootOpts(cmd)
		.argument('<pod>', 'the pod unit (handle or id)')
		.requiredOption('--generation <n>', 'the Captain lease generation the caller holds (from `cyberfleet captain`)')
		.option('--project <ref>', 'project key, path, or unique name (default: here)')
		.option('--captain <ref>', 'the acting Captain session (default: this session)')

function actOf(ctx: IdContext, pod: string, opts: { generation: string; project?: string; captain?: string }): PodAct {
	const captain = opts.captain ? resolveAgent(ctx.store, opts.captain).id : resolveSelfId(ctx)
	if (!captain) throw new Error('no session identity — run as a registered unit, or pass --captain')
	const generation = Number(opts.generation)
	if (!Number.isInteger(generation) || generation < 0) throw new Error('--generation must be a non-negative integer')
	return { project: opts.project ?? process.cwd(), captain, generation, pod: resolveAgent(ctx.store, pod).id }
}

podAct(podCmd.command('bind'))
	.description("record the project's Captain role as the one owner of a pod in its own project worktree")
	.option('--sortie <issue-ref>', 'the sortie (issue) the pod carries')
	.action((pod, opts) => {
		const ctx = ctxOf(opts)
		const binding = bindPod(ctx, { ...actOf(ctx, pod, opts), ...(opts.sortie ? { sortie: opts.sortie } : {}) })
		emit(formatOf(opts), { toon: toonObject({ ...binding }), json: binding })
	})

podAct(podCmd.command('retire'))
	.description('retire a pod once — only the session holding the Captain lease can; close its unit separately')
	.action((pod, opts) => {
		const ctx = ctxOf(opts)
		const binding = retirePod(ctx, actOf(ctx, pod, opts))
		emit(formatOf(opts), { toon: toonObject({ ...binding }), json: binding })
	})

const sessionsCmd = program
	.command('sessions')
	.description(
		"sweep the caller's multiplexer for finished agent sessions — plan, ask the live ones, close what the Council confirms",
	)

/** The caller's multiplexer: the sweep acts only on units on it. */
function callerMux(env: NodeJS.ProcessEnv): string {
	if (env.HERDR_ENV) return 'herdr'
	if (env.TMUX) return 'tmux'
	throw new Error("not inside herdr or tmux — sessions acts only on units in the caller's multiplexer")
}

function selfOf(ctx: IdContext): AgentRecord {
	const id = resolveSelfId(ctx)
	const rec = id ? ctx.store.getAgent(id) : undefined
	if (!rec) throw new Error('no session identity — run as a registered cyberlegion unit')
	return rec
}

const ids = (v: string, all: string[]) => [...all, ...v.split(/[\s,]+/).filter(Boolean)]

rootOpts(sessionsCmd.command('plan'))
	.description(
		'classify every unit as close, ask, or keep by the close-sessions rules; write the full plan to a file and print the summary',
	)
	.option('--out <path>', 'where to write the plan (default: a new file under the OS temp dir)')
	.action(async (opts) => {
		const ctx = ctxOf(opts)
		const mux = callerMux(ctx.env ?? process.env)
		// The plan names what prune deleted so the Council sees what went, though it reaches no group.
		const pruned = await pruneBeforePlan(ctx)
		// Read-only: candidates for the rules below, and the worktrees no record names.
		const stale = await staleBeforePlan(ctx)
		const self = selfOf(ctx)
		const plan = await buildPlan({
			store: ctx.store,
			caller: { id: self.id, handle: self.handle },
			callerMux: mux,
			pruned,
			stale,
			activity: activityReader(ctx),
		})
		const path =
			opts.out ?? join(tmpdir(), 'cyberfleet-sessions', `plan-${plan.createdAt.replace(/[:.]/g, '-')}-${self.id}.json`)
		writePlan(path, plan)
		const s = summarize(plan, path)
		emit(formatOf(opts), { toon: summaryToon(s), json: s })
	})

rootOpts(sessionsCmd.command('ask'))
	.description(
		'mail every live close-group unit one question, await all replies within one budget, and record them in the plan — an answer can only keep a unit',
	)
	.argument('<plan>', 'the plan file `sessions plan` wrote')
	.option('--budget <ms>', 'total wait for every reply together', String(ASK_BUDGET_MS))
	.action(async (path, opts) => {
		const ctx = ctxOf(opts)
		const plan = readPlan(path)
		const self = selfOf(ctx)
		if (self.id !== plan.caller.id)
			throw new Error(
				`this plan was made by ${plan.caller.id}; replies would go to its inbox — run ask from that session`,
			)
		const budgetMs = Number(opts.budget)
		if (!(Number.isInteger(budgetMs) && budgetMs > 0)) throw new Error('--budget must be a positive integer (ms)')
		await askUnits({ store: ctx.store, plan, budgetMs })
		writePlan(path, plan)
		const s = summarize(plan, path)
		emit(formatOf(opts), { toon: summaryToon(s), json: s })
	})

rootOpts(sessionsCmd.command('close'))
	.description(
		'close the units the Council confirmed, refusing any the plan keeps, any that changed since, and any --force the rules do not allow; never retires a pod',
	)
	.argument('<plan>', 'the plan file `sessions plan` wrote (and `sessions ask` updated)')
	.requiredOption('--ids <id...>', 'the confirmed unit ids, full ids only (space- or comma-separated)', ids, [])
	.option('--force <id...>', 'confirmed ask-group units whose leftover files to discard', ids, [])
	.action(async (path, opts) => {
		const ctx = ctxOf(opts)
		const plan = readPlan(path)
		const out = await closeUnits({ ctx, plan, ids: opts.ids, force: opts.force, selfId: resolveSelfId(ctx) })
		emit(formatOf(opts), { toon: closeToon(out), json: out })
	})

const gateCmd = program.command('gate').description('SDD gate operations')
rootOpts(gateCmd.command('approve'))
	.description('Council ratification of a gate — STUBBED, not safely relayable through this CLI (see note)')
	.argument('<cr>', 'CR ref')
	.argument('<gateName>', 'spec | impl')
	.action((cr, gateName, _opts) => {
		if (gateName !== 'spec' && gateName !== 'impl') throw new Error('<gateName> must be spec | impl')
		const by =
			process.env.SDD_HANDLE ??
			realExec('git', ['config', 'user.name']) ??
			realExec('git', ['log', '-1', '--format=%an'])
		const wouldWrite = { kind: 'gate', cr, gate: gateName, verdict: 'approve', by: by ?? '<unknown>' }
		process.stderr.write(
			'cyberfleet gate approve is NOT implemented — a human ratification into the SDD ledger cannot ' +
				'be safely relayed through this CLI without running in-session with the SDD schema in force ' +
				'(the relayed-ratification seam). It would have written:\n  ' +
				`${JSON.stringify(wouldWrite)}\n` +
				'Ratify this gate via the SDD spec-gate skill, in-session, instead. Flagging for the Council.\n',
		)
		process.exitCode = 1
	})

program.parseAsync(process.argv).catch((err: unknown) => {
	process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`)
	process.exit(1)
})

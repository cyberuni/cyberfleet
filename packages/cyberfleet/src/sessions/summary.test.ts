import { describe, expect, it } from 'vitest'
import type { Plan, UnitPlan } from './plan.ts'
import { summarize, summaryToon } from './summary.ts'

const u = (id: string, over: Partial<UnitPlan>): UnitPlan => ({
	id,
	handle: `h-${id}`,
	live: true,
	seat: false,
	rule: '15',
	result: 'close',
	reason: 'work landed',
	prs: [],
	snapshot: { status: 'active' },
	...over,
})

const plan: Plan = {
	version: 1,
	createdAt: '',
	caller: { id: 'me', handle: 'council', mux: 'herdr' },
	pruned: [{ id: 'p1', handle: 'h-p1' }],
	stale: {
		candidates: [
			{ id: 'y', handle: 'h-y', action: 'close', reason: 'pull request merged' },
			{ id: 'k', handle: 'h-k', action: 'close', reason: 'all pull requests closed' },
			{ id: 'w', handle: 'h-w', action: 'keep', reason: 'session is working' },
		],
		unheld: [
			{ worktree: '/r.worktrees/old', branch: 'feat/old', action: 'remove', reason: 'branch merged' },
			{ worktree: '/r.worktrees/a', action: 'keep', reason: 'uncommitted changes' },
			{ worktree: '/r.worktrees/b', action: 'keep', reason: 'uncommitted changes' },
			{ worktree: '/r.worktrees/c', action: 'keep', reason: 'commits on no remote' },
		],
	},
	units: [
		u('me', { rule: '1', result: 'keep', reason: 'this session' }),
		u('t', { rule: '3', result: 'keep', reason: 'out of scope', live: false }),
		u('x', { live: false, prs: [4] }),
		u('y', {}),
		u('s', { rule: '8d', seat: true, reason: 'seat finished', activity: 'idle' }),
		u('a', {
			rule: '13',
			result: 'ask',
			live: false,
			reason: 'commits not on the default branch',
			evidence: { commits: { lines: ['+ c1 a'], more: 12 } },
		}),
		u('m', {
			rule: '4c',
			result: 'ask',
			live: false,
			reason: 'no worktree, unread mail',
			evidence: {
				mail: {
					items: [
						{ id: 'm1', from: 'pod-1', subject: 'Q1', sentAt: 't1', blocked: true },
						{ id: 'm2', from: 'pod-2', sentAt: 't2' },
					],
					more: 0,
				},
			},
		}),
		u('k', { rule: '10', result: 'keep', reason: 'pull request open' }),
		u('g', {
			rule: '4c',
			live: false,
			reason: 'no worktree, session ended',
			shared: { root: '/wt/owner', branch: 'feat/x', owner: 'o1' },
		}),
	],
}

describe('sessions summary', () => {
	const s = summarize(plan, '/tmp/plan.json')

	it('counts live sessions and exited records in scope, apart, leaving out rules 1–3', () => {
		expect(s.scope).toEqual({ live: 3, exited: 4 })
	})

	it('lists close and ask rows live first, with the ask evidence and how many more', () => {
		expect(s.close.map((r) => r.id)).toEqual(['y', 's', 'x', 'g'])
		expect(s.ask[0]?.evidence).toEqual([
			{ id: 'a', kind: 'commit', line: '+ c1 a' },
			{ id: 'a', kind: 'more', line: '12 more commits' },
		])
	})

	it('marks unread mail whose sender is blocked on the reader (cyberfleet#205)', () => {
		expect(s.ask.find((r) => r.id === 'm')?.evidence).toEqual([
			{ id: 'm', kind: 'mail', line: '[blocked] pod-1 · Q1 · t1' },
			{ id: 'm', kind: 'mail', line: 'pod-2 · (no subject) · t2' },
		])
	})

	it('counts the keep group by reason', () => {
		expect(s.keep).toContainEqual({ reason: 'pull request open', live: 1, exited: 0 })
		expect(s.keep).toContainEqual({ reason: 'out of scope', live: 0, exited: 1 })
	})

	it('lists the exited records unit prune deleted before the plan, and none for an older plan file', () => {
		expect(s.pruned).toEqual([{ id: 'p1', handle: 'h-p1' }])
		const { pruned: _, ...older } = plan
		expect(summarize(older, '/tmp/plan.json').pruned).toEqual([])
	})

	it('names `sessions ask` as the next step until live close-group units are asked', () => {
		expect(s.next).toBe('cyberfleet sessions ask /tmp/plan.json')
		expect(summarize({ ...plan, askedAt: 'now' }, '/tmp/plan.json').next).toBeUndefined()
	})

	it("gives each live row its session's activity, and none for an exited record", () => {
		expect(s.close.find((r) => r.id === 's')?.activity).toBe('idle')
		expect(s.close.find((r) => r.id === 'x')?.activity).toBeUndefined()
	})

	it('prints the groups as toon, marking activity, seats, shared worktrees, and pull requests', () => {
		const text = summaryToon(s)
		expect(text).toContain('scope: 3 live sessions, 4 exited records')
		expect(text).toContain('  s,h-s,live,idle,seat,-,-,8d,seat finished,-')
		expect(text).toContain('  y,h-y,live,-,,-,-,15,work landed,-')
		expect(text).toContain('  x,h-x,exited,-,,-,-,15,work landed,#4')
		expect(text).toContain('  g,h-g,exited,-,,-,/wt/owner,4c,"no worktree, session ended",-')
		expect(text).toContain('close: 4 (2 live, 2 exited)')
		expect(text).toContain('pruned: 1 exited records deleted by unit prune')
		expect(text).toContain('  p1,h-p1')
	})

	it("lists cyberlegion's landed-idle candidates with the verdict cyberfleet's own rules gave each", () => {
		expect(s.candidates).toEqual([
			{
				id: 'y',
				handle: 'h-y',
				stale: 'close: pull request merged',
				result: 'close',
				rule: '15',
				reason: 'work landed',
			},
			{
				id: 'k',
				handle: 'h-k',
				stale: 'close: all pull requests closed',
				result: 'keep',
				rule: '10',
				reason: 'pull request open',
			},
			{ id: 'w', handle: 'h-w', stale: 'keep: session is working', result: '-', rule: '-', reason: 'not in the plan' },
		])
	})

	it('lists the worktrees nothing holds that could go, and counts the rest by why they stay', () => {
		expect(s.unheld).toEqual([
			{ worktree: '/r.worktrees/old', branch: 'feat/old', action: 'remove', reason: 'branch merged' },
		])
		expect(s.unheldKept).toEqual([
			{ reason: 'uncommitted changes', count: 2 },
			{ reason: 'commits on no remote', count: 1 },
		])
		const text = summaryToon(s)
		expect(text).toContain('worktrees nothing holds: 1 to remove, 3 kept')
		expect(text).toContain('  uncommitted changes,2')
		expect(text).toContain('  /r.worktrees/old,feat/old,remove,branch merged')
		expect(text).toContain('landed-idle candidates: 3')
	})

	it("says when cyberlegion's stale report could not be read, and lists nothing from it", () => {
		const { stale: _, ...rest } = plan
		const failed = summarize({ ...rest, staleError: 'gh: not found' }, '/tmp/plan.json')
		expect(failed).toMatchObject({ candidates: [], unheld: [], unheldKept: [], staleError: 'gh: not found' })
		expect(summaryToon(failed)).toContain('stale report: unavailable (gh: not found)')
		expect(summarize(rest, '/tmp/plan.json')).toMatchObject({ candidates: [], unheld: [] })
	})
})

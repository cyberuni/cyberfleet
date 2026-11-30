import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// pstack's delegates skip a kickoff's "Read worker.md before anything else." when nothing checks
// that they did. cyberfleet gives every pod one worker contract, names it on each brief's first line,
// and has the report quote the contract's version line, so the spawner can reject a report from a pod
// that never read it (civitas decision 0011's brief shape).

const PLUGIN_ROOT = new URL('../', import.meta.url)
const CONTRACT = 'skills/pod/references/worker.md'
const raw = (path: string) => readFileSync(fileURLToPath(new URL(path, PLUGIN_ROOT)), 'utf8')
// Markdown wraps long lines, so match against the text with whitespace collapsed.
const read = (path: string) => raw(path).replace(/\s+/g, ' ')

describe('the worker contract', () => {
	it('is one file beside the pod skill', () => {
		expect(existsSync(fileURLToPath(new URL(CONTRACT, PLUGIN_ROOT)))).toBe(true)
	})

	it('carries one version line', () => {
		const lines = raw(CONTRACT)
			.split('\n')
			.filter((line) => line.startsWith('Contract:'))
		expect(lines).toEqual([expect.stringMatching(/^Contract: cyberfleet-worker v\d+$/)])
	})

	it('asks the report to quote the version line exactly', () => {
		const text = read(CONTRACT)
		expect(text).toMatch(/version line, quoted exactly/)
		expect(text).toMatch(/holds a report that does not quote it/)
	})

	it('keeps the standing rules: hypotheses, never merge, summary plus pointer, model that ran', () => {
		const text = read(CONTRACT)
		expect(text).toMatch(/hypothesis/)
		expect(text).toMatch(/Never merge/)
		expect(text).toMatch(/summary plus a pointer, not raw output/)
		expect(text).toMatch(/model and effort that ran/)
		expect(text).toMatch(/never through your harness's own messaging tool/)
	})
})

describe('the pod skill', () => {
	it('links the contract and says to read it first and quote its version line', () => {
		const text = read('skills/pod/SKILL.md')
		expect(text).toMatch(/\(references\/worker\.md\)/)
		expect(text).toMatch(/before anything else/)
		expect(text).toMatch(/version line, quoted exactly/)
	})
})

describe.each([
	['operator skill', 'skills/operator/SKILL.md'],
	['headless-operator', 'agents/headless-operator.md'],
])('%s', (_name, path) => {
	const text = read(path)

	it("names the contract on the brief's first line", () => {
		expect(text).toMatch(/first line/)
		expect(text).toMatch(/`Read <absolute path of worker\.md> before anything else\.`/)
		expect(text).toMatch(
			/`worker\.md` in the `references` folder of this plugin's `pod` skill|`worker\.md` is the file in the `references` folder of this plugin's `pod` skill/,
		)
	})

	it('puts the version line first in the reply body', () => {
		expect(text).toMatch(/--body "<worker contract version line>; /)
	})

	it('rejects a report that does not quote the version line: holds it and asks again', () => {
		expect(text).toMatch(/does not quote (the worker contract's|that) (version )?line/)
		expect(text).toMatch(/rejected: report does not quote the worker contract/)
		expect(text).toMatch(/report again/)
		expect(text).toMatch(/no merge/)
	})
})

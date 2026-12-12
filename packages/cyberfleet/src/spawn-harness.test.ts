import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// A Cursor session that invoked Operator for cyber-agentkit#628 got a Claude pod because other
// coding ships on the board were Claude (cyberfleet#231). The spawn harness is this session's
// registered harness from `unit whoami`, never a board-based guess.

const PLUGIN_ROOT = new URL('../', import.meta.url)
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, PLUGIN_ROOT)), 'utf8').replace(/\s+/g, ' ')
const operator = read('skills/operator/SKILL.md')
const headless = read('agents/headless-operator.md')

describe.each([
	['operator skill', operator],
	['headless-operator', headless],
])('%s: spawn harness', (_name, text) => {
	it("takes --harness from this session's unit whoami registration", () => {
		expect(text).toMatch(/unit whoami/)
		expect(text).toMatch(/harness:/)
		expect(text).toMatch(/--harness/)
	})

	it('never chooses the harness from other ships on the board', () => {
		expect(text).toMatch(/never[^.]*other ships on the board|never a (guess|board-based)/i)
	})

	it('allows only claude, cursor, and codex, and does not guess otherwise', () => {
		expect(text).toMatch(/claude/)
		expect(text).toMatch(/cursor/)
		expect(text).toMatch(/codex/)
		expect(text).toMatch(/do not spawn|does not spawn|say so and do not/)
	})
})

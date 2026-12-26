import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// cyberlegion 2.5.0 `unit spawn` exits non-zero, having sent no first message, when a pane cannot take
// it: a trust prompt or unrecognized dialog left showing, or a harness that exited (cyberfleet#256).

const PLUGIN_ROOT = new URL('../', import.meta.url)
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, PLUGIN_ROOT)), 'utf8').replace(/\s+/g, ' ')

describe.each([
	['operator skill', 'skills/operator/SKILL.md'],
	['headless-operator', 'agents/headless-operator.md'],
])('%s: a spawn that could not start the agent', (_name, path) => {
	const text = read(path)

	it('treats a non-zero exit as a pod that did not start, with no first message sent', () => {
		expect(text).toMatch(/spawn that exits non-zero/i)
		expect(text).toMatch(/no first message/i)
	})

	it('says what a person must do, from the printed command', () => {
		expect(text).toMatch(/what a person must do/i)
		expect(text).toMatch(/`then:` command/)
		expect(text).toMatch(/unit nudge/)
	})

	it('closes, never nudges, a pod whose harness exited', () => {
		expect(text).toMatch(/`trust: exited`[^.]*unit close/)
	})
})

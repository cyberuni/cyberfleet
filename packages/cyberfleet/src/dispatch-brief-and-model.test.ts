import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// A mission's model tier was never used by a spawn: every pod ran on the harness
// default. civitas decision 0013 gives model choice one source (one role table), escalates
// producing work one step only after two failures of the same brief, never retries a rejected
// model, and has the report name the model that ran. Decision 0011 gives every brief five parts
// and every result a summary plus a pointer. These checks pin both rules in the places that write
// a pod brief, and pin the table to one file.

const PLUGIN_ROOT = new URL('../', import.meta.url)
// Markdown wraps long lines, so match against the text with whitespace collapsed.
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, PLUGIN_ROOT)), 'utf8').replace(/\s+/g, ' ')
const governance = read('skills/model-tier-governance/SKILL.md')
const operator = read('skills/operator/SKILL.md')
const headless = read('agents/headless-operator.md')

const TABLE_ROW = /^\| `[a-z]+`/m

describe('model-tier-governance: the one tier table', () => {
	const raw = readFileSync(fileURLToPath(new URL('skills/model-tier-governance/SKILL.md', PLUGIN_ROOT)), 'utf8')

	it('maps each tier to the --model and --effort the spawn passes, and the step above it', () => {
		expect(raw).toMatch(/\| `model-tier` \| `--model` \| `--effort` \| One step up \|/)
		for (const tier of ['top', 'mid', 'low', 'unspecified']) {
			expect(raw).toMatch(new RegExp(`^\\| \`${tier}\``, 'm'))
		}
	})

	it('cites decision 0014 where the tier words are defined', () => {
		expect(governance).toMatch(/0014-model-tiers/)
	})

	it('runs unspecified as mid', () => {
		expect(raw).toMatch(/^\| `unspecified` \| `sonnet` \| `medium` \| `top` \|/m)
		expect(governance).toMatch(/`unspecified` .*runs as `mid`/)
	})

	it('claims its model names only for Claude Code', () => {
		expect(governance).toMatch(/Claude Code/)
		expect(governance).not.toMatch(/every supported harness/)
	})

	it('holds an unknown tier rather than guessing a model', () => {
		expect(governance).toMatch(/unknown tier/i)
		expect(governance).toMatch(/never guess/i)
	})

	it('escalates producing work one step only after two failures of the same brief', () => {
		expect(governance).toMatch(/two failures of the same brief/)
		expect(governance).toMatch(/one step up/i)
	})

	it('never retries a rejected model', () => {
		expect(governance).toMatch(/never (requested|retried) again|never retr(y|ies)/i)
		expect(governance).toMatch(/refused/)
	})

	it('never escalates judging or measuring work', () => {
		expect(governance).toMatch(/judging (and|or) measuring work never escalates/i)
	})

	it('has the report name the model that ran', () => {
		expect(governance).toMatch(/names the model (and effort )?that ran/i)
	})

	it('cites decision 0013', () => {
		expect(governance).toMatch(/0013-model-choice-and-escalation/)
	})

	it('is the only file that carries the table', () => {
		const operatorRaw = readFileSync(fileURLToPath(new URL('skills/operator/SKILL.md', PLUGIN_ROOT)), 'utf8')
		const headlessRaw = readFileSync(fileURLToPath(new URL('agents/headless-operator.md', PLUGIN_ROOT)), 'utf8')
		expect(operatorRaw).not.toMatch(/\| `model-tier` \|/)
		expect(headlessRaw).not.toMatch(/\| `model-tier` \|/)
		expect(TABLE_ROW.test(raw)).toBe(true)
	})
})

describe.each([
	['operator skill', operator],
	['headless-operator', headless],
])('%s', (_name, text) => {
	it('loads model-tier-governance for the spawn and passes --model and --effort from it', () => {
		expect(text).toMatch(/model-tier-governance/)
		expect(text).toMatch(/--model <model> --effort <effort>/)
	})

	it('states the escalation and never-retry rules', () => {
		expect(text).toMatch(/two failures of the same brief/)
		expect(text).toMatch(/rejected model is never retried/i)
	})

	it('has the report name the model that ran', () => {
		expect(text).toMatch(/model that ran/)
	})

	it('writes the brief in the five parts of 0011, with no how', () => {
		expect(text).toMatch(/goal/i)
		expect(text).toMatch(/done check that passes or fails/i)
		expect(text).toMatch(/proof to bring back/i)
		expect(text).toMatch(/what is known/i)
		expect(text).toMatch(/constraints/i)
		expect(text).toMatch(/hypothes[ie]s/i)
		expect(text).toMatch(/0011-goals-and-done-checks-are-settled/)
	})

	it('takes the result back as a summary plus a pointer, not raw output', () => {
		expect(text).toMatch(/summary plus a pointer/i)
		expect(text).toMatch(/not raw output/i)
	})
})

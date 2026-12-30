import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		// Keeps the developer's git config and editor out of the tests that run git.
		setupFiles: ['@repobuddy/vitest/setup/git'],
	},
})

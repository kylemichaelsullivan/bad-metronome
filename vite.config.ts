import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

export default defineConfig({
	plugins: [react()],
	fmt: {
		ignorePatterns: ['dist/**'],
		jsxSingleQuote: true,
		semi: true,
		singleQuote: true,
		sortTailwindcss: true,
		tabWidth: 2,
		useTabs: true,
	},
	lint: {
		ignorePatterns: ['dist/**'],
		jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
		options: {
			typeAware: true,
			typeCheck: true,
		},
		plugins: ['react', 'typescript', 'oxc'],
		rules: {
			'react/exhaustive-deps': 'warn',
			'react/only-export-components': [
				'warn',
				{ allowConstantExport: true, allowExportNames: ['useMetronome', 'useColors', 'useTheme'] },
			],
			'react/rules-of-hooks': 'error',
			'vite-plus/prefer-vite-plus-imports': 'error',
		},
	},
});

import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react-swc';
import { defineConfig, transformWithEsbuild } from 'vite';
import type { Plugin } from 'vite';

function inlineScript({ placeholder, path }: { placeholder: string; path: string }): Plugin {
	return {
		name: `inline-script:${path}`,
		async transformIndexHtml(html) {
			const { code } = await transformWithEsbuild(readFileSync(path, 'utf-8'), path, {
				loader: 'ts',
				minify: true,
				target: 'es2017',
			});

			return html.replace(placeholder, `<script>${code}</script>`);
		},
	};
}

export default defineConfig(({ mode }) => ({
	plugins: [
		inlineScript({
			placeholder: '<!-- theme-init -->',
			path: 'src/shared/lib/theme/theme-init.ts',
		}),
		inlineScript({
			placeholder: '<!-- language-init -->',
			path: 'src/shared/lib/translation/language-init.ts',
		}),
		react(),
		tailwindcss(),
	],
	resolve: {
		alias: {
			'@': '/src',
		},
	},
	esbuild: {
		drop: mode === 'production' ? ['console', 'debugger'] : [],
	},
}));

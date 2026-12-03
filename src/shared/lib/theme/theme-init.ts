import type { Theme } from './theme-context';

(() => {
	function isTheme(value: unknown): value is Theme {
		return value === 'light' || value === 'dark';
	}

	let theme: Theme = 'dark';

	try {
		const stored = localStorage.getItem('theme');

		if (stored) {
			try {
				const parsed = JSON.parse(stored);

				if (isTheme(parsed)) {
					theme = parsed;
				}
			} catch {}
		}
	} catch {}

	const root = document.documentElement;

	root.classList.add(theme);
	root.style.colorScheme = theme;
})();

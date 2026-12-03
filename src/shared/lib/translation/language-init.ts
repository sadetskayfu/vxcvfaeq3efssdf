import type { Language } from './translation-context';

(() => {
	const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'ru'];

	function isLanguage(value: unknown): value is Language {
		return SUPPORTED_LANGUAGES.some(supported => supported === value);
	}

	let language: Language | undefined = undefined;

	try {
		const stored = localStorage.getItem('language');

		if (stored) {
			try {
				const parsed = JSON.parse(stored);

				if (isLanguage(parsed)) {
					language = parsed;
				}
			} catch {}
		}
	} catch {}

	if (!language) {
		const systemLanguage = navigator.language.split('-')[0].toLocaleLowerCase();

		language = isLanguage(systemLanguage) ? systemLanguage : 'en';
	}

	document.documentElement.lang = language;
})();

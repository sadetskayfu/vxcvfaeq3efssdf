import * as React from 'react';
import { myLocalStorage } from '../local-storage';
import { LanguageSchema, TranslationContext, translations } from './translation-context';
import type { Language } from './translation-context';

const storedLanguage = myLocalStorage.getItem({
	key: myLocalStorage.keys.Language,
	zodSchema: LanguageSchema,
});
const systemLanguage = navigator.language.split('-')[0].toLocaleLowerCase();

export function TranslationProvider({ children }: { children: React.ReactNode }) {
	const [language, setLanguage] = React.useState<Language>(
		storedLanguage || (systemLanguage === 'ru' || systemLanguage === 'en' ? systemLanguage : 'en')
	);

	const handleSetLanguage = React.useCallback(
		(newLanguage: Language | ((language: Language) => Language)) => {
			const resolvedLanguage =
				typeof newLanguage === 'function' ? newLanguage(language) : newLanguage;

			setLanguage(resolvedLanguage);

			myLocalStorage.setItem({
				key: myLocalStorage.keys.Language,
				item: resolvedLanguage,
				delay: 0,
			});

			document.documentElement.lang = resolvedLanguage;
		},
		[language]
	);

	const t = React.useCallback(
		(key: string) => {
			const dict = translations[language];

			if (!dict) {
				return key;
			}

			return dict[key] ?? key;
		},
		[language]
	);

	const contextValue: TranslationContext = React.useMemo(
		() => ({ language, setLanguage: handleSetLanguage, t }),
		[language, handleSetLanguage, t]
	);

	return <TranslationContext.Provider value={contextValue}>{children}</TranslationContext.Provider>;
}

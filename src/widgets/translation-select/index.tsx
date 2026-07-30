import * as React from 'react';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Select } from '@/shared/ui/select';
import type { Language } from '@/shared/lib/translation';

const LANGUAGE_LABELS: Record<Language, string> = {
	ru: 'Russian',
	en: 'English',
};

const LANGUAGES: Language[] = ['ru', 'en'];

export const TranslationSelect = React.memo(function TranslationSelect() {
	const { language, setLanguage } = useTranslation();

	return (
		<Select.Root value={language} onValueChange={value => setLanguage(value ?? 'en')}>
			<Select.Trigger aria-label={LANGUAGE_LABELS[language]} render={<Button iconButton />}>
				{language.toUpperCase()}
			</Select.Trigger>
			<Select.Popup className="p-2" side="bottom" align="end">
				{LANGUAGES.map(language => (
					<Select.RadioItem key={language} value={language}>
						{LANGUAGE_LABELS[language]}
					</Select.RadioItem>
				))}
			</Select.Popup>
		</Select.Root>
	);
});

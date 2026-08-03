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

export const TranslationSelect = React.memo(function TranslationSelect({
	anchor,
}: {
	anchor?: React.RefObject<HTMLElement | null>;
}) {
	const { t, language, setLanguage } = useTranslation();

	return (
		<Select.Root value={language} onValueChange={value => setLanguage(value ?? 'en')}>
			<Select.Trigger aria-label={LANGUAGE_LABELS[language]} render={<Button iconButton />}>
				{language.toUpperCase()}
			</Select.Trigger>
			<Select.Popup className="p-2" side="bottom" align="end" anchor={anchor}>
				{LANGUAGES.map(language => (
					<Select.RadioItem key={language} value={language} className="justify-between gap-x-8">
						{t(LANGUAGE_LABELS[language])}
					</Select.RadioItem>
				))}
			</Select.Popup>
		</Select.Root>
	);
});

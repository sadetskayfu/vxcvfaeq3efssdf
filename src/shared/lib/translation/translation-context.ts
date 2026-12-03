import * as React from 'react';
import z from 'zod';
import en from './locales/en.json';
import ru from './locales/ru.json';

const LanguageValues = ['ru', 'en'] as const;

export const LanguageSchema = z.literal(LanguageValues);

export type Language = z.infer<typeof LanguageSchema>;

export type TranslationContext = {
	language: Language;
	setLanguage: React.Dispatch<React.SetStateAction<Language>>;
	t: (key: string) => string;
};

export const translations: Record<Language, Record<string, string>> = { ru, en };

export const TranslationContext = React.createContext<TranslationContext | undefined>(undefined);

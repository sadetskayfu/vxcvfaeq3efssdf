import * as React from 'react';
import z from 'zod';

export const THEME = {
	Dark: 'dark',
	Light: 'light',
} as const;

export const ThemeSchema = z.enum(THEME);

export type Theme = z.infer<typeof ThemeSchema>;

export type ThemeContext = {
	theme: Theme;
	setTheme: React.Dispatch<React.SetStateAction<Theme>>;
};

export const ThemeContext = React.createContext<ThemeContext | undefined>(undefined);

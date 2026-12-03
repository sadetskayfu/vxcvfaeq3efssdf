import * as React from 'react';
import { myLocalStorage } from '../local-storage';
import { THEME, ThemeContext, ThemeSchema } from './theme-context';
import type { Theme } from './theme-context';

const storedTheme = myLocalStorage.getItem({
	key: myLocalStorage.keys.Theme,
	zodSchema: ThemeSchema,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [theme, setTheme] = React.useState<Theme>(storedTheme || 'dark');

	const handleSetTheme = React.useCallback(
		(newTheme: Theme | ((theme: Theme) => Theme)) => {
			const resolvedTheme = typeof newTheme === 'function' ? newTheme(theme) : newTheme;

			setTheme(resolvedTheme);
			myLocalStorage.setItem({ key: myLocalStorage.keys.Theme, item: resolvedTheme, delay: 0 });

			const root = document.documentElement;

			root.classList.remove(THEME.Light, THEME.Dark);
			root.classList.add(resolvedTheme);
			root.style.colorScheme = resolvedTheme;
		},
		[theme]
	);

	const contextValue: ThemeContext = React.useMemo(
		() => ({ theme, setTheme: handleSetTheme }),
		[theme, handleSetTheme]
	);

	return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

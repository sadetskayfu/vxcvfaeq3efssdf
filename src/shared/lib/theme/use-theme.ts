import { useContext } from '@/shared/hooks/use-context';
import { ThemeContext } from './theme-context';

export function useTheme() {
	return useContext(
		ThemeContext,
		'ThemeContext is missing, useTheme must be used within ThemeProvider'
	);
}

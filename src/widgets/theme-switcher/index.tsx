import { Switch } from '@base-ui/react';
import { useTheme } from '@/shared/lib/theme';
import { Icon } from '@/shared/ui/icons';

export function ThemeSwitcher() {
	const { theme, setTheme } = useTheme();

	return (
		<Switch.Root
			aria-label="Переключить тему"
			checked={theme === 'dark'}
			onCheckedChange={checked => setTheme(checked ? 'dark' : 'light')}
			className="group flex w-14 h-8 shrink-0 rounded-full bg-neutral-300 dark:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-700 dark:focus-visible:outline-accent-500"
		>
			<Switch.Thumb
				className={`
					relative rounded-full 
					flex items-center justify-center 
					bg-accent-700 dark:bg-accent-500 text-white dark:text-neutral-950 
					h-full aspect-square transition-[translate,background-color,transform] 
					data-checked:translate-x-6 data-checked:rotate-90`
				}
			>
				<Icon.Sun className="absolute transition-opacity opacity-100 group-data-checked:opacity-0" />
				<Icon.Moon className="absolute transition-opacity opacity-0 group-data-checked:opacity-100 -rotate-90" />
			</Switch.Thumb>
		</Switch.Root>
	);
}

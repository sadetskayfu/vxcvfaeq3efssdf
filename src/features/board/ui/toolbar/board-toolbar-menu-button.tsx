import { Button } from '@/shared/ui/button';

export function BoardToolbarMenuButton({
	children,
	pressed,
	hotkey,
	...otherProps
}: Button.Props & { hotkey?: string; pressed: boolean }) {
	return (
		<Button
			aria-keyshortcuts={hotkey}
			aria-pressed={pressed ? 'true' : 'false'}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
			className="flex gap-x-3 justify-start"
			{...otherProps}
		>
			{children}
		</Button>
	);
}

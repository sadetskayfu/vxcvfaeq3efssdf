import { Button } from '@/shared/ui/button';

export function BoardToolbarMenuButton({
	children,
	pressed,
	hotkey,
	...otherProps
}: Button.Props & { hotkey?: string; pressed: boolean }) {
	return (
		<Button
			className="flex justify-between gap-x-4"
			aria-keyshortcuts={hotkey}
			aria-pressed={pressed ? 'true' : 'false'}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
			{...otherProps}
		>
			<div className="flex items-center gap-x-3">{children}</div>
			{hotkey && <span>{hotkey}</span>}
		</Button>
	);
}

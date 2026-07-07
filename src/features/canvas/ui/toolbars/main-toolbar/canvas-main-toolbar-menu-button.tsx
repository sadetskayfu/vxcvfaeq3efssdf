import { Button } from '@/shared/ui/button';

export function CanvasMainToolbarMenuButton({
	children,
	pressed,
	hotkey,
	...otherProps
}: Button.Props & { hotkey: string; pressed: boolean }) {
	return (
		<Button
			className="w-full justify-between px-3"
			aria-keyshortcuts={hotkey}
			aria-pressed={pressed ? 'true' : 'false'}
			variant={pressed ? 'ghost' : 'clear'}
			color={pressed ? 'accent' : 'secondary'}
			{...otherProps}
		>
			<div className="flex items-center gap-x-3">{children}</div>
			<span>{hotkey}</span>
		</Button>
	);
}

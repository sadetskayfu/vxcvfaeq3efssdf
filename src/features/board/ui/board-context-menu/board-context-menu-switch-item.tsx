import { cn } from 'tailwind-variants';
import { ContextMenu } from '@/shared/ui/context-menu';

export function BoardContextMenuSwitchItem({
	label,
	shortcuts,
	className,
	...otherProps
}: { label: string; shortcuts?: string } & ContextMenu.SwitchItem.Props) {
	return (
		<ContextMenu.SwitchItem
			className={cn('w-full justify-between gap-x-10', className)}
			{...otherProps}
		>
			{label}
		</ContextMenu.SwitchItem>
	);
}

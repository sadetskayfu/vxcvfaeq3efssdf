import { cn } from 'tailwind-variants';
import { ContextMenu } from '@/shared/ui/context-menu';

export function BoardContextMenuItem({
	label,
	shortcuts,
	className,
	...otherProps
}: { label: string; shortcuts?: string } & ContextMenu.Item.Props) {
	return (
		<ContextMenu.Item className={cn('w-full justify-between gap-x-10', className)} {...otherProps}>
			{label}
			{shortcuts && <span className="text-sm text-neutral-400">{shortcuts}</span>}
		</ContextMenu.Item>
	);
}

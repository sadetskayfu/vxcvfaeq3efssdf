import { ContextMenu } from '@/shared/ui/context-menu';

export function BoardContextMenuItem({
	label,
	shortcuts,
	...otherProps
}: { label: string; shortcuts?: string } & ContextMenu.Item.Props) {
	return (
		<ContextMenu.Item size="3" className="w-full justify-between gap-x-10" {...otherProps}>
			{label}
			{shortcuts && <span className="text-sm text-neutral-400">{shortcuts}</span>}
		</ContextMenu.Item>
	);
}

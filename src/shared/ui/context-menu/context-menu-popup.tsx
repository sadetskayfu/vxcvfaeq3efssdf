import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import { cn } from 'tailwind-variants';

export function ContextMenuPopup(props: ContextMenuPopup.Props) {
	const { children, className, portalTarget, ...otherProps } = props;

	return (
		<BaseContextMenu.Portal container={portalTarget}>
			<BaseContextMenu.Positioner>
				<BaseContextMenu.Popup
					className={cn(
						// prettier-ignore
						`rounded-lg bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-300 dark:shadow-neutral-950
                        transition-[scale,opacity] duration-100 ease-out 
                        data-ending-style:scale-[0.98] data-ending-style:opacity-0 
                        data-starting-style:scale-[0.98] data-starting-style:opacity-0
                        outline-hidden
                        origin-(--transform-origin)`,
						className
					)}
					{...otherProps}
				>
					{children}
				</BaseContextMenu.Popup>
			</BaseContextMenu.Positioner>
		</BaseContextMenu.Portal>
	);
}

export namespace ContextMenuPopup {
	export type Props = BaseContextMenu.Popup.Props & {
			portalTarget?: BaseContextMenu.Portal.Props['container'];
	};
}

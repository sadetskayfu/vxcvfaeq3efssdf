import { Popover as BasePopover } from '@base-ui/react/popover';
import { cn } from 'tailwind-variants';
import { Backdrop } from '@/shared/ui/backdrop';
import {
	POPUP_ARROW_PADDING,
	POPUP_COLLISION_PADDING_BLOCK,
	POPUP_COLLISION_PADDING_INLINE,
	POPUP_SIDE_OFFSET,
	POPUP_SIDE_OFFSET_WITH_ARROW,
} from '@/shared/ui/constants';
import { PopupArrow } from '@/shared/ui/popup-arrow';

export function PopoverPopup(props: PopoverPopup.Props) {
	const {
		children,
		className,
		backdrop,
		arrow,
		side,
		align,
		sideOffset,
		sticky,
		anchor,
		anchorWidth,
		minAnchorWidth,
		portalTarget,
		animation = 'from-right',
		...otherProps
	} = props;

	return (
		<BasePopover.Portal container={portalTarget}>
			{backdrop && <BasePopover.Backdrop render={<Backdrop />} />}
			<BasePopover.Positioner
				collisionPadding={{
					left: POPUP_COLLISION_PADDING_INLINE,
					right: POPUP_COLLISION_PADDING_INLINE,
					top: POPUP_COLLISION_PADDING_BLOCK,
					bottom: POPUP_COLLISION_PADDING_BLOCK,
				}}
				arrowPadding={POPUP_ARROW_PADDING}
				sideOffset={sideOffset ?? (arrow ? POPUP_SIDE_OFFSET_WITH_ARROW : POPUP_SIDE_OFFSET)}
				side={side}
				align={align}
				anchor={anchor}
				sticky={sticky}
			>
				<BasePopover.Popup
					className={cn(
						`origin-(--transform-origin) rounded-lg bg-white shadow-xl shadow-neutral-300 transition-[transform,scale,opacity,translate] ease-out outline-none data-instant:transition-none dark:bg-neutral-800 dark:shadow-neutral-950`,
						{
							'w-(--anchor-width)': anchorWidth,
							'min-w-(--anchor-width)': minAnchorWidth,
							'data-ending-style:scale-90 data-ending-style:opacity-0 data-starting-style:scale-90 data-starting-style:opacity-0':
								animation === 'scale',
							'data-ending-style:translate-x-10 data-ending-style:opacity-0 data-starting-style:translate-x-10 data-starting-style:opacity-0':
								animation === 'from-right',
							'data-ending-style:-translate-x-10 data-ending-style:opacity-0 data-starting-style:-translate-x-10 data-starting-style:opacity-0':
								animation === 'from-left',
						},
						className
					)}
					{...otherProps}
				>
					{arrow && <BasePopover.Arrow render={<PopupArrow />} />}
					{children}
				</BasePopover.Popup>
			</BasePopover.Positioner>
		</BasePopover.Portal>
	);
}

export namespace PopoverPopup {
	export type Props = BasePopover.Popup.Props &
		Pick<BasePopover.Positioner.Props, 'side' | 'align' | 'anchor' | 'sideOffset' | 'sticky'> & {
			backdrop?: boolean;
			arrow?: boolean;
			anchorWidth?: boolean;
			minAnchorWidth?: boolean;
			portalTarget?: BasePopover.Portal.Props['container'];
			animation?: 'scale' | 'from-right' | 'from-left';
		};
}

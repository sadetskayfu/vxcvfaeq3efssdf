import { Select as BaseSelect } from '@base-ui/react/select';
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

export function SelectPopup(props: SelectPopup.Props) {
	const {
		children,
		className,
		backdrop,
		arrow,
		sideOffset,
		side,
		align,
		anchor,
		anchorWidth,
		minAnchorWidth,
		portalTarget,
		animation = 'from-left',
		...otherProps
	} = props;

	return (
		<BaseSelect.Portal container={portalTarget}>
			{backdrop && <BaseSelect.Backdrop render={<Backdrop />} />}
			<BaseSelect.Positioner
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
				alignItemWithTrigger={false}
			>
				<BaseSelect.Popup
					className={cn(
						`origin-(--transform-origin) p-2 rounded-lg bg-white shadow-xl shadow-neutral-700 dark:bg-neutral-800 dark:shadow-neutral-950 outline-hidden transition-[transform,scale,opacity,translate] data-instant:transition-none`,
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
					{arrow && <BaseSelect.Arrow render={<PopupArrow />} />}
					{children}
				</BaseSelect.Popup>
			</BaseSelect.Positioner>
		</BaseSelect.Portal>
	);
}

export namespace SelectPopup {
	export type Props = BaseSelect.Popup.Props &
		Pick<BaseSelect.Positioner.Props, 'side' | 'align' | 'anchor' | 'sideOffset'> & {
			backdrop?: boolean;
			arrow?: boolean;
			anchorWidth?: boolean;
			minAnchorWidth?: boolean;
			portalTarget?: BaseSelect.Portal.Props['container'];
			animation?: 'scale' | 'from-right' | 'from-left';
		};
}

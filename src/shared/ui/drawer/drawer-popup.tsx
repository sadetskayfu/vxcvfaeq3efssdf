import { Drawer as BaseDrawer } from '@base-ui/react';
import { cn } from 'tailwind-variants';

export function DrawerPopup(props: DrawerPopup.Props) {
	const {
		children,
		className,
		backdrop,
		side = 'left',
		viewportPadding = 0,
		...otherProps
	} = props;

	return (
		<BaseDrawer.Portal>
			{backdrop && <BaseDrawer.Backdrop />}
			<BaseDrawer.Viewport
				style={
					{
						'--viewport-padding': `calc(${viewportPadding} * var(--spacing))`,
					} as React.CSSProperties
				}
				className={cn(`pointer-events-none fixed inset-0 flex p-(--viewport-padding)`, {
					'justify-start items-center': side === 'left',
					'items-start': side === 'top',
					'justify-end items-center': side === 'right',
					'items-end': side === 'bottom',
				})}
			>
				<BaseDrawer.Popup
					className={cn(
						`pointer-events-auto outline-none touch-auto rounded-lg 
                        bg-white shadow-xl shadow-neutral-300 dark:bg-neutral-800 dark:shadow-neutral-950
                        transition-[transform,box-shadow]
                        duration-450 ease-[cubic-bezier(0.32,0.72,0,1)]	
                        data-swiping:select-none
                        data-ending-style:shadow-black/0
						data-starting-style:shadow-black/0
						data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)]
                        `,
						{
							'transform-[translateX(var(--drawer-swipe-movement-x))]':
								side === 'left' || side === 'right',
							'transform-[translateY(var(--drawer-swipe-movement-y))]':
								side === 'top' || side === 'bottom',
							'data-ending-style:transform-[translateX(calc(100%+1.5rem+var(--viewport-padding)))] data-starting-style:transform-[translateX(calc(100%+1.5rem+var(--viewport-padding)))]':
								side === 'right',
							'data-ending-style:transform-[translateX(calc((100%+var(--viewport-padding))*-1))] data-starting-style:transform-[translateX(calc((100%+var(--viewport-padding))*-1))]':
								side === 'left',
							'data-ending-style:transform-[translateY(calc((100%+var(--viewport-padding))*-1))] data-starting-style:transform-[translateY(calc((100%+var(--viewport-padding))*-1))]':
								side === 'top',
							'data-ending-style:transform-[translateY(calc(100%+var(--viewport-padding)))] data-starting-style:transform-[translateY(calc(100%+var(--viewport-padding)))]':
								side === 'bottom',
						},
						className
					)}
					{...otherProps}
				>
					{children}
				</BaseDrawer.Popup>
			</BaseDrawer.Viewport>
		</BaseDrawer.Portal>
	);
}

export namespace DrawerPopup {
	export type Props = BaseDrawer.Popup.Props & {
		backdrop?: boolean;
		viewportPadding?: number;
		side?: 'left' | 'top' | 'right' | 'bottom';
	};
}

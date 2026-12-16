import * as React from 'react';
import { mergeProps, useRender } from '@base-ui/react';
import { motion } from 'framer-motion';
import { cn } from 'tailwind-variants';
import type { Target, Transition } from 'framer-motion';

const CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'] as const;

type Corner = (typeof CORNERS)[number];

const cornerStyles: Record<Corner, string> = {
	'top-left': 'left-0 top-0 border-t border-l',
	'top-right': 'right-0 top-0 border-t border-r',
	'bottom-right': 'right-0 bottom-0 border-b border-r',
	'bottom-left': 'left-0 bottom-0 border-b border-l',
};

const animatedCornerStyles: Record<Corner, Target> = {
	'top-left': { left: '-3px', top: '-3px', opacity: 1 },
	'top-right': { right: '-3px', top: '-3px', opacity: 1 },
	'bottom-right': { right: '-3px', bottom: '-3px', opacity: 1 },
	'bottom-left': { left: '-3px', bottom: '-3px', opacity: 1 },
};

export function AnimatedBorder({
	children,
	render,
	ref,
	color = 'secondary',
	infinityRepeat,
	applyDisabledStyles = true,
	applyFocusedStyles = true,
	disabledWhenPopupOpen,
	className,
	...otherProps
}: AnimatedBorder.Props) {
	const [isHovered, setIsHovered] = React.useState<boolean>(false);

	const transition: Transition = {
		duration: infinityRepeat ? (isHovered ? 0.4 : 0.2) : isHovered ? 0.2 : 0.1,
		ease: 'easeInOut',
		repeat: infinityRepeat && isHovered ? Infinity : 0,
		repeatType: 'mirror' as const,
	};

	return useRender({
		defaultTagName: 'button',
		render,
		ref: ref,
		props: mergeProps<'button'>(
			{
				className: cn(
					'relative',
					applyDisabledStyles && 'data-disabled:cursor-not-allowed data-disabled:opacity-35',
					applyFocusedStyles && 'focus-visible:outline-2',
					applyFocusedStyles && color === 'secondary' && 'focus-visible:outline-white',
					applyFocusedStyles && color === 'accent' && 'focus-visible:outline-green-400',
					applyFocusedStyles && color === 'red' && 'focus-visible:outline-red-400',
					className
				),
				onMouseEnter: event => {
					if (
						!event.currentTarget.hasAttribute('data-disabled') &&
						!event.currentTarget.hasAttribute('disabled') &&
						!event.currentTarget.matches(':focus-visible') &&
						!(disabledWhenPopupOpen && event.currentTarget.hasAttribute('data-popup-open'))
					) {
						setIsHovered(true);
					}
				},
				onMouseLeave: () => setIsHovered(false),
				children: (
					<React.Fragment>
						{CORNERS.map(corner => (
							<motion.span
								key={corner}
								className={cn(
									`absolute h-2 w-2 opacity-0`,
									cornerStyles[corner],
									color === 'secondary' && 'border-neutral-300',
									color === 'accent' && 'border-green-400',
									color === 'red' && 'border-red-400'
								)}
								animate={isHovered ? animatedCornerStyles[corner] : { opacity: 0 }}
								transition={transition}
							/>
						))}
						{children}
					</React.Fragment>
				),
			},
			otherProps
		),
	});
}

export namespace AnimatedBorder {
	export type Props = useRender.ComponentProps<'button'> & {
		color?: 'accent' | 'secondary' | 'red';
		infinityRepeat?: boolean;
		applyFocusedStyles?: boolean;
		applyDisabledStyles?: boolean;
		disabledWhenPopupOpen?: boolean;
	};
}

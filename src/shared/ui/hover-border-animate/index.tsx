import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from 'tailwind-variants';
import type { Transition } from 'framer-motion';

export function HoverAnimateBorder({
	color = 'indigo',
	active,
}: {
	color: 'indigo' | 'white';
	active: boolean;
}) {
	const transition: Transition = {
		duration: active ? 0.4 : 0.2,
		ease: 'easeInOut',
		repeat: active ? Infinity : 0,
		repeatType: 'mirror' as const,
	};

	const colorVariants: Record<string, boolean> = {
		'border-white': color === 'white',
		'border-indigo-400': color === 'indigo',
	};

	return (
		<React.Fragment>
			<motion.span
				className={cn('absolute w-2 h-2 left-0 top-0 border-t border-l', colorVariants)}
				animate={active ? { left: '3px', top: '3px', opacity: 1 } : { opacity: 0 }}
				transition={transition}
			/>
			<motion.span
				className={cn('absolute w-2 h-2 right-0 top-0 border-t border-r', colorVariants)}
				animate={active ? { right: '3px', top: '3px', opacity: 1 } : { opacity: 0 }}
				transition={transition}
			/>
			<motion.span
				className={cn(
					'absolute w-2 h-2 right-0 bottom-0 border-b border-r',
					colorVariants
				)}
				animate={active ? { right: '3px', bottom: '3px', opacity: 1 } : { opacity: 0 }}
				transition={transition}
			/>
			<motion.span
				className={cn(
					'absolute w-2 h-2 left-0 bottom-0 border-b border-l',
					colorVariants
				)}
				animate={active ? { left: '3px', bottom: '3px', opacity: 1 } : { opacity: 0 }}
				transition={transition}
			/>
		</React.Fragment>
	);
}

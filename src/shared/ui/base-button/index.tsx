import * as React from 'react';
import { Button } from '@base-ui/react';
import { cn, tv } from 'tailwind-variants';

export const BaseButton = React.forwardRef(function BaseButton(
	props: BaseButton.Props,
	forwardedRef: React.ForwardedRef<HTMLButtonElement>
) {
	const {
		className,
		children,
		variant = 'clear',
		color = 'secondary',
		size = '2',
		iconButton,
		...otherProps
	} = props;

	return (
		<Button
			className={cn(
				`flex items-center justify-center py-0 rounded-md transition-[color,opacity] select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current data-disabled:cursor-not-allowed data-disabled:opacity-35`,
				buttonVariants({ iconButton, size, color, variant }),
				className
			)}
			ref={forwardedRef}
			{...otherProps}
		>
			{children}
		</Button>
	);
});

export namespace BaseButton {
	type Variant = 'clear';
	type Color = 'secondary';
	type Size = '1' | '2';

	export type Props = Button.Props & {
		variant?: Variant;
		color?: Color;
		size?: Size;
		iconButton?: boolean;
	};
}

const buttonVariants = tv({
	variants: {
		size: {
			'1': 'h-6 px-2 text-base',
			'2': 'h-10 px-2 text-base',
		},
		iconButton: {
			true: 'aspect-square p-0',
		},
		variant: {
			clear: 'border-none bg-transparent',
		},
		color: {
			secondary: 'text-neutral-800 dark:text-neutral-100',
		},
	},
	compoundVariants: [
		{
			variant: 'clear',
			color: 'secondary',
			class: `not-data-disabled:hover:bg-neutral-400/20 not-data-disabled:active:bg-neutral-400/10`,
		},
	],
});

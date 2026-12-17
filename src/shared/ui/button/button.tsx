import * as React from 'react';
import { Button as BaseButton } from '@base-ui/react';
import { cn, tv } from 'tailwind-variants';
import { Border } from '../border';
import { ButtonContext, useButtonContext } from './provider/button-context';

export const Button = React.forwardRef(function Button(
	props: Button.Props,
	forwardedRef: React.ForwardedRef<HTMLButtonElement>
) {
	const {
		className,
		children,
		variant,
		color,
		size,
		iconButton,
		disabled,
		borderProps,
		...otherProps
	} = props;

	const context = useButtonContext();

	const finalVariants: Omit<ButtonContext, 'className'> = {
		variant: variant ?? context?.variant ?? 'clear',
		color: color ?? context?.color ?? 'secondary',
		size: size ?? context?.size ?? '4',
		disabled: disabled ?? context?.disabled ?? false,
		iconButton: iconButton ?? context?.iconButton ?? false,
	};

	return (
		<BaseButton
			className={cn(
				`group relative flex items-center justify-center rounded-md py-0 transition-colors select-none focus-visible:outline-none data-disabled:cursor-not-allowed data-disabled:opacity-35`,
				buttonVariants({ ...finalVariants }),
				context?.className,
				className
			)}
			ref={forwardedRef}
			disabled={finalVariants.disabled}
			{...otherProps}
		>
			<Border
				{...borderProps}
				className={cn(
					{
						'text-accent-700 dark:text-accent-500': finalVariants.variant === 'filled',
					},
					borderProps?.className
				)}
			/>
			{children}
		</BaseButton>
	);
});

export namespace Button {
	type Variant = 'filled' | 'ghost' | 'clear' | 'outlined';
	type Color = 'accent' | 'secondary' | 'red';
	type Size = '1' | '2' | '3' | '4';

	export type Props = BaseButton.Props & {
		variant?: Variant;
		color?: Color;
		size?: Size;
		iconButton?: boolean;
		borderProps?: Border.Props;
	};
}

const buttonVariants = tv({
	variants: {
		size: {
			'1': 'h-6 px-2 text-base',
			'2': 'h-8 px-3 text-base',
			'3': 'h-10 px-4 text-base',
			'4': 'h-12 px-5 text-lg',
		},
		iconButton: {
			true: 'aspect-square p-0',
		},
		variant: {
			filled: 'border-none text-white dark:text-neutral-950',
			outlined: 'border bg-transparent',
			clear: 'border-none bg-transparent',
			ghost: 'border-none',
		},
		color: {
			accent: '',
			secondary: '',
			red: '',
		},
	},
	compoundVariants: [
		{
			variant: 'filled',
			color: 'accent',
			class: `bg-accent-700 dark:bg-accent-500 not-data-disabled:active:bg-accent-600`,
		},
		{
			variant: 'ghost',
			color: 'accent',
			class: `text-accent-700 dark:text-accent-500 bg-accent-700/10 dark:bg-accent-500/10 not-data-disabled:active:bg-accent-700/20 dark:not-data-disabled:active:bg-accent-500/20`,
		},
		{
			variant: 'outlined',
			color: 'accent',
			class: `text-accent-500 not-data-disabled:active:bg-accent-500/10 border-accent-500`,
		},

		{
			variant: 'ghost',
			color: 'red',
			class: `border-none bg-red-200/10 text-red-400 not-data-disabled:active:bg-red-200/15`,
		},
		{
			variant: 'clear',
			color: 'red',
			class: `text-red-400 not-data-disabled:active:bg-red-200/15`,
		},
		{
			variant: 'clear',
			color: 'secondary',
			class: `text-neutral-800 not-data-disabled:active:bg-neutral-400/20 dark:text-neutral-100`,
		},
		{
			variant: 'ghost',
			color: 'secondary',
			class: `bg-neutral-300/10 text-neutral-300 not-data-disabled:active:bg-neutral-300/15`,
		},
		{
			variant: 'outlined',
			color: 'secondary',
			class: `border-neutral-700 bg-transparent text-neutral-300 not-data-disabled:active:bg-neutral-300/10`,
		},
	],
});

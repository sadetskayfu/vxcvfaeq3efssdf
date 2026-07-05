import * as React from 'react';
import { Button as BaseButton } from '@base-ui/react';
import { cn, tv } from 'tailwind-variants';
import { ButtonContext, useButtonContext } from './provider/button-context';

export const Button = React.forwardRef(function Button(
	props: Button.Props,
	forwardedRef: React.ForwardedRef<HTMLButtonElement>
) {
	const { className, children, variant, color, size, radius, iconButton, disabled, ...otherProps } =
		props;

	const context = useButtonContext();

	const finalVariants: Omit<ButtonContext, 'className'> = {
		variant: variant ?? context?.variant ?? 'filled',
		color: color ?? context?.color ?? 'accent',
		size: size ?? context?.size ?? '3',
		radius: radius ?? context?.radius ?? undefined,
		disabled: disabled ?? context?.disabled ?? false,
		iconButton: iconButton ?? context?.iconButton ?? false,
	};

	return (
		<BaseButton
			ref={forwardedRef}
			className={cn(buttonVariants({ ...finalVariants }), context?.className, className)}
			disabled={finalVariants.disabled}
			{...otherProps}
		>
			{children}
		</BaseButton>
	);
});

export namespace Button {
	type Variant = 'filled' | 'ghost' | 'clear';
	type Color = 'accent' | 'secondary';
	type Size = '1' | '2' | '3' | '4';
	type Radius = '1' | '2' | '3' | 'circular' | 'none';

	export type Props = BaseButton.Props & {
		variant?: Variant;
		color?: Color;
		size?: Size;
		radius?: Radius;
		iconButton?: boolean;
	};
}

const buttonVariants = tv({
	base: `flex items-center justify-center 
        py-0 
        border-none 
        font-medium 
        select-none 
        data-disabled:opacity-35 data-disabled:cursor-not-allowed`,
	variants: {
		size: {
			'1': '',
			'2': 'h-8 px-3',
			'3': 'h-10 px-4',
			'4': 'h-14 px-5',
		},
		radius: {
			'1': '',
			'2': '',
			'3': '',
			circular: 'rounded-full',
			none: 'rounded-none',
		},
		color: {
			accent: '',
			secondary: '',
		},
		variant: {
			filled: '',
			ghost: '',
			clear: '',
		},
		iconButton: {
			true: 'aspect-square p-0',
		},
	},
	compoundVariants: [
		{
			variant: 'filled',
			color: 'accent',
			class: `
                text-neutral-950 bg-white 
                hover:not-data-disabled:bg-neutral-200 
                active:not-data-disabled:bg-neutral-300`,
		},
		{
			variant: 'ghost',
			color: 'accent',
			class: `
                text-white bg-white/15 
				hover:not-data-disabled:outline-1 hover:not-data-disabled:outline-white hover:not-data-disabled:-outline-offset-1`,
		},
		{
			variant: 'ghost',
			color: 'secondary',
			class: `
                text-neutral-950 bg-gray-900/5 
                hover:not-data-disabled:bg-gray-900/10
                active:not-data-disabled:bg-gray-900/5`,
		},
		{
			variant: 'clear',
			color: 'secondary',
			class: `
            text-neutral-300 bg-transparent 
            hover:not-data-disabled:outline-1 hover:not-data-disabled:outline-white hover:not-data-disabled:-outline-offset-1`,
		},
	],
});

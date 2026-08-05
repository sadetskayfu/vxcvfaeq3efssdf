import * as React from 'react';
import { Button as BaseButton } from '@base-ui/react';
import { cn, tv } from 'tailwind-variants';
import { AnimatedBorder } from '../animated-border';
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
		radius,
		iconButton,
		disabled,
		infinityRepeat,
		...otherProps
	} = props;

	const context = useButtonContext();

	const finalVariants: Omit<ButtonContext, 'className'> = {
		variant: variant ?? context?.variant ?? 'clear',
		color: color ?? context?.color ?? 'secondary',
		size: size ?? context?.size ?? '3',
		radius: radius ?? context?.radius ?? 'none',
		disabled: disabled ?? context?.disabled ?? false,
		iconButton: iconButton ?? context?.iconButton ?? false,
	};

	return (
		<AnimatedBorder
			render={<BaseButton ref={forwardedRef} {...otherProps} />}
			className={cn(
				`py-0 flex items-center justify-center select-none transition-colors`,
				buttonVariants({ ...finalVariants }),
				context?.className,
				className
			)}
			color={finalVariants.color}
			infinityRepeat={infinityRepeat}
			disabled={finalVariants.disabled}
		>
			{children}
		</AnimatedBorder>
	);
});

export namespace Button {
	type Variant = 'filled' | 'ghost' | 'clear' | 'outlined';
	type Color = 'accent' | 'secondary' | 'red';
	type Size = '1' | '2' | '3' | '4';
	type Radius = 'none';

	export type Props = BaseButton.Props &
		Pick<AnimatedBorder.Props, 'infinityRepeat'> & {
			variant?: Variant;
			color?: Color;
			size?: Size;
			radius?: Radius;
			iconButton?: boolean;
		};
}

const buttonVariants = tv({
	variants: {
		size: {
			'1': 'h-6 px-2', 
			'2': 'h-8 px-3',
			'3': 'h-10 px-4',
			'4': 'h-14 px-5',
		},
		radius: {
			none: 'rounded-none',
		},
		iconButton: {
			true: 'aspect-square p-0',
		},
	},
	compoundVariants: [
		{
			variant: 'filled',
			color: 'accent',
			class: `text-neutral-950 bg-green-400 not-data-disabled:active:bg-green-300 border-none outline-offset-2`,
		},
		{
			variant: 'ghost',
			color: 'accent',
			class: `text-green-400 bg-green-200/10 not-data-disabled:active:bg-green-200/15 border-none`,
		},
		{
			variant: 'ghost',
			color: 'red',
			class: `text-red-400 bg-red-200/10 not-data-disabled:active:bg-red-200/15 border-none`,
		},
		{
			variant: 'clear',
			color: 'secondary',
			class: `text-neutral-300 bg-transparent not-data-disabled:active:bg-neutral-300/10 border-none`,
		},
		{
			variant: 'ghost',
			color: 'secondary',
			class: `text-neutral-300 bg-neutral-300/10 not-data-disabled:active:bg-neutral-300/15 border-none`,
		},
		{
			variant: 'outlined',
			color: 'secondary',
			class: `text-neutral-300 bg-transparent not-data-disabled:active:bg-neutral-300/10 border border-neutral-700`,
		},
		{
			variant: 'outlined',
			color: 'accent',
			class: `text-green-400 bg-transparent not-data-disabled:active:bg-green-200/10 border border-green-400`,
		},
	],
});

import * as React from 'react';
import { Button as BaseButton, mergeProps } from '@base-ui/react';
import { cn, tv } from 'tailwind-variants';
import { HoverAnimateBorder } from '../hover-border-animate';
import { ButtonContext, useButtonContext } from './provider/button-context';

export const Button = React.forwardRef(function Button(
	props: Button.Props,
	forwardedRef: React.ForwardedRef<HTMLButtonElement>
) {
	const { className, children, variant, color, size, radius, iconButton, disabled, ...otherProps } =
		props;

	const [isHovered, setIsHovered] = React.useState<boolean>(false);
	const [isFocused, setIsFocused] = React.useState<boolean>(false);

	const context = useButtonContext();

	const finalVariants: Omit<ButtonContext, 'className'> = {
		variant: variant ?? context?.variant ?? 'clear',
		color: color ?? context?.color ?? 'secondary',
		size: size ?? context?.size ?? '3',
		radius: radius ?? context?.radius ?? 'none',
		disabled: disabled ?? context?.disabled ?? false,
		iconButton: iconButton ?? context?.iconButton ?? false,
	};

	const mergedProps = mergeProps(
		{
			onMouseEnter: () => setIsHovered(true),
			onMouseLeave: () => setIsHovered(false),
			onFocus: () => setIsFocused(true),
			onBlur: () => setIsFocused(false),
		},
		otherProps
	);

	return (
		<BaseButton
			ref={forwardedRef}
			className={cn(
				`relative py-0 
				flex items-center justify-center 
				border-none outline-none select-none
				font-medium 
				transition-colors 
				data-disabled:opacity-35 data-disabled:cursor-not-allowed`,
				buttonVariants({ ...finalVariants }),
				context?.className,
				className
			)}
			disabled={finalVariants.disabled}
			{...mergedProps}
		>
			<HoverAnimateBorder
				color={
					finalVariants.color === 'accent' && finalVariants.variant === 'filled'
						? 'white'
						: 'indigo'
				}
				active={(isHovered || isFocused) && !finalVariants.disabled}
			/>
			{children}
		</BaseButton>
	);
});

export namespace Button {
	type Variant = 'filled' | 'ghost' | 'clear';
	type Color = 'accent' | 'secondary';
	type Size = '2' | '3' | '4';
	type Radius = 'none';

	export type Props = BaseButton.Props & {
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
			class: `
                text-white bg-indigo-400 
                hover:not-data-disabled:bg-indigo-500`,
		},
		{
			variant: 'ghost',
			color: 'accent',
			class: `
                text-indigo-400 bg-indigo-200/10`,
		},
		{
			variant: 'clear',
			color: 'secondary',
			class: `
            text-neutral-300 bg-transparent`,
		},
	],
});

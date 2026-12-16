import * as React from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { cn, tv } from 'tailwind-variants';

export const Input = React.forwardRef(function Input(
	{ className, size = '3', ...otherProps }: Input.Props,
	forwardedRef: React.ForwardedRef<HTMLInputElement>
) {
	return (
		<BaseInput
			className={cn(
				`border border-neutral-400 transition-[border] rounded-md
				text-ellipsis text-neutral-950 dark:text-white 
				not-focus:hover:border-neutral-950 dark:not-focus:hover:border-white 
				focus:outline-2 focus:-outline-offset-1 focus:outline-accent-700 dark:focus:outline-accent-500 
				data-disabled:cursor-not-allowed data-disabled:opacity-35`,
				inputVariants({ size }),
				className
			)}
			{...otherProps}
			ref={forwardedRef}
		>
		</BaseInput>
	);
});

export namespace Input {
	type Size = '2' | '3';

	export type Props = Omit<BaseInput.Props, 'size'> & {
		size?: Size;
	};
}

const inputVariants = tv({
	variants: {
		size: {
			'2': 'h-8 px-2',
			'3': 'h-10 px-3',
		},
	},
});

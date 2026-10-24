import * as React from 'react';
import { mergeProps, useRender } from '@base-ui/react';
import { cn } from 'tailwind-variants';

export const RadioVisual = React.forwardRef(function RadioVisual(
	props: RadioVisual.Props,
	forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
	const { render, className, ...otherProps } = props;

	const element = useRender({
		defaultTagName: 'div',
		render,
		ref: forwardedRef,
		props: mergeProps<'div'>(
			{
				className: cn(
					`flex items-center justify-center
                    w-8 h-8 shrink-0
                    select-none
                    border border-neutral-700 
                    data-disabled:cursor-not-allowed data-disabled:opacity-35
                    focus-visible:outline-2 focus-visible:outline-white
                    data-checked:text-green-400 data-checked:border-green-400 data-checked:border-4`,
					className
				),
			},
			otherProps
		),
	});

	return element;
});

export namespace RadioVisual {
	export type Props = useRender.ComponentProps<'div'> & {
        
    };
}

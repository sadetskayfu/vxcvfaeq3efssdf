import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { cn } from 'tailwind-variants';

export function CollapsiblePanel(props: CollapsiblePanel.Props) {
	const { children, className, ...otherProps } = props;

	return (
		<BaseCollapsible.Panel
			className={cn(
				`h-(--collapsible-panel-height) overflow-hidden
                transition-[height,opacity] duration-150
                data-ending-style:h-0 data-starting-style:h-0 data-ending-style:opacity-0 data-starting-style:opacity-0
                [&[hidden]:not([hidden='until-found'])]:hidden`,
				className
			)}
			{...otherProps}
		>
			{children}
		</BaseCollapsible.Panel>
	);
}

export namespace CollapsiblePanel {
	export type Props = BaseCollapsible.Panel.Props;
}

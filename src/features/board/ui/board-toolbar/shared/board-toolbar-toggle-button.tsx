import * as React from 'react';
import { Button } from '@/shared/ui/button';
import { Key } from '@/shared/ui/key';
import { Tooltip } from '@/shared/ui/tooltip';

export function BoardToolbarToggleButton({
	children,
	label,
	pressed,
	displayKeyshortcuts,
	ariaKeyshortcuts,
	...otherProps
}: Button.Props & {
	label: string;
	pressed: boolean;
	displayKeyshortcuts?: string;
	ariaKeyshortcuts?: string;
}) {
	return (
		<Tooltip
			className="flex items-center gap-x-1 pr-1"
			content={
				<React.Fragment>
					{label} <Key content={displayKeyshortcuts} />
				</React.Fragment>
			}
			side="right"
		>
			<Button
				color={pressed ? 'accent' : 'secondary'}
				variant={pressed ? 'ghost' : 'clear'}
				iconButton
				aria-label={label}
				aria-keyshortcuts={ariaKeyshortcuts}
				aria-pressed={pressed ? 'true' : 'false'}
				{...otherProps}
			>
				{children}
			</Button>
		</Tooltip>
	);
}

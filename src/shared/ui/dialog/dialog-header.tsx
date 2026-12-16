import * as React from 'react';
import { Dialog } from '@base-ui/react';
import { cn } from 'tailwind-variants';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Separator } from '../separator';

export function DialogHeader({ children, className }: DialogHeader.Props) {
	return (
		<React.Fragment>
			<div className={cn('flex items-center justify-between pl-4 pt-2', className)}>
				<Dialog.Title className="font-bold text-neutral-950 dark:text-white" render={children} />
				<Dialog.Close aria-label="Close" render={<Button size="3" iconButton className="-my-2" />}>
					<Icon.X />
				</Dialog.Close>
			</div>
			<Separator role='none' className='my-4' />
		</React.Fragment>
	);
}

export namespace DialogHeader {
	export type Props = {
		children: React.ReactElement;
		className?: string;
	};
}

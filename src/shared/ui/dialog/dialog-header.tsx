import { Dialog } from '@base-ui/react';
import { cn } from 'tailwind-variants';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';

export function DialogHeader({ children, className }: DialogHeader.Props) {
	return (
		<div
			className={cn(
				'flex items-center justify-between gap-x-2 border-b border-neutral-700 py-2 pr-2 pl-4',
				className
			)}
		>
			<Dialog.Title className='text-white' render={children} />
			<Dialog.Close
				aria-label="Close"
				render={<Button size="2" iconButton />}
			>
				<Icon.X />
			</Dialog.Close>
		</div>
	);
}

export namespace DialogHeader {
	export type Props = {
		children: React.ReactElement;
		className?: string;
	};
}

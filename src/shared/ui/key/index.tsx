import { cn } from 'tailwind-variants';

export function Key({ className, content }: Key.Props) {
	if (!content) {
		return null;
	}

	return (
		<span
			className={cn(
				'flex h-6 min-w-6 items-center justify-center rounded-xs bg-white px-2 text-neutral-950 select-none dark:bg-neutral-700 dark:text-white',
				className
			)}
		>
			{content}
		</span>
	);
}

export namespace Key {
	export interface Props {
		className?: string;
		content?: string;
	}
}

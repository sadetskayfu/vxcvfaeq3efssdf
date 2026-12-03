import { cn } from 'tailwind-variants';

export function Key({ className, content }: Key.Props) {
	if (!content) {
		return null
	}

	return (
		<span
			className={cn(
				'h-6 min-w-6 rounded-xs flex items-center justify-center bg-white dark:bg-neutral-700 px-1 text-neutral-950 dark:text-white select-none',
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

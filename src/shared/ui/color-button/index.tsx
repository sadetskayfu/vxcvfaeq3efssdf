import { cn } from 'tailwind-variants';
import { AnimatedBorder } from '../animated-border';

export function ColorButton({
    className,
    color,
	active,
    ...otherProps
}: Omit<AnimatedBorder.Props, 'color'> & { color: string | null, active: boolean }) {
    return (
        <AnimatedBorder
            className={cn(
                'group relative flex h-10 w-10 items-center justify-center border border-neutral-700',
                className
            )}
			data-checked={active ? 'true' : undefined}
            {...otherProps}
        >
            <span className="absolute w-full h-full" style={{ backgroundColor: color ?? undefined }} />
            {color === null && (
                <div className="absolute h-px w-full -rotate-45 group-data-checked:hidden bg-neutral-300" />
            )}
            <svg
                aria-hidden
                className="absolute h-6 w-6 opacity-0 group-data-checked:opacity-100"
                viewBox="0 0 24 24"
            >
                <polyline
                    points="4 12 9 17 20 6"
                    fill="none"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <polyline
                    points="4 12 9 17 20 6"
                    fill="none"
                    stroke="black"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </AnimatedBorder>
    );
}

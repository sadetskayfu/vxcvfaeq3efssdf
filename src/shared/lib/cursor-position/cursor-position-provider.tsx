import * as React from 'react';
import { CursorPositionContext } from './cursor-position-context';
import type { Position } from './cursor-position-context';

export function CursorPositionProvider({ children }: { children: React.ReactNode }) {
	const [isVisibleCursor, setIsVisibleCursor] = React.useState<boolean>(true);
	const [cursorPosition, setCursorPosition] = React.useState<Position>({
		x: 0,
		y: 0,
	});

	const rafRef = React.useRef<number | null>(null);

	React.useEffect(() => {
		function handleMouseMove(event: MouseEvent) {
			if (rafRef.current) {
				cancelAnimationFrame(rafRef.current);
			}

			rafRef.current = requestAnimationFrame(() => {
				const x = event.clientX;
				const y = event.clientY;

				setCursorPosition(prev => {
					if (prev.x === x && prev.y === y) {
						return prev;
					}

					return { x, y };
				});
			});
		}

		function handleMouseEnter() {
			setIsVisibleCursor(true);
		}
		function handleMouseLeave() {
			setIsVisibleCursor(false);
		}

		window.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseenter', handleMouseEnter);
		document.addEventListener('mouseleave', handleMouseLeave);

		return () => {
			window.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseenter', handleMouseEnter);
			document.removeEventListener('mouseleave', handleMouseLeave);

			if (rafRef.current) {
				cancelAnimationFrame(rafRef.current);
			}
		};
	}, []);

	const contextValue: CursorPositionContext = React.useMemo(
		() => ({ isVisibleCursor, cursorPosition }),
		[isVisibleCursor, cursorPosition]
	);

	return (
		<CursorPositionContext.Provider value={contextValue}>{children}</CursorPositionContext.Provider>
	);
}

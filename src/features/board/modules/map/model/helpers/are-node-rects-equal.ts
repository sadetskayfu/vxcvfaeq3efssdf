import type { Rect } from '@/features/board/types';

export function areNodeRectsEqual(
	prev: Record<string, Rect>,
	next: Record<string, Rect>
): boolean {
	const prevIds = Object.keys(prev);
	const nextIds = Object.keys(next);

	if (prevIds.length !== nextIds.length) {
		return false;
	}

	return nextIds.every(id => {
		const prevRect = prev[id];
		const nextRect = next[id];

		if (!prevRect) {
			return false;
		}

		return (
			prevRect.x === nextRect.x &&
			prevRect.y === nextRect.y &&
			prevRect.width === nextRect.width &&
			prevRect.height === nextRect.height
		);
	});
}

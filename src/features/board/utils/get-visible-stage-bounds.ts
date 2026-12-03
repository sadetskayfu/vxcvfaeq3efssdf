import type { Position, Rect } from '../types';

export function getVisibleStageBounds({
	stagePosition,
	zoom,
	windowHeight,
	windowWidth,
}: {
	stagePosition: Position;
	zoom: number;
	windowWidth: number;
	windowHeight: number;
}): Rect {
	const left = -stagePosition.x / zoom;
	const top = -stagePosition.y / zoom;
	const right = left + windowWidth / zoom;
	const bottom = top + windowHeight / zoom;

	return {
		x: left,
		y: top,
		width: right - left,
		height: bottom - top,
	};
}

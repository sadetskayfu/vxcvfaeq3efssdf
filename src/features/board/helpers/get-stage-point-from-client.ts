import type { Position } from '../types';

export function getStagePointFromClient({
	clientPoint,
	stagePosition,
	zoom,
}: {
	clientPoint: Position;
	stagePosition: Position;
	zoom: number;
}): Position {
	if (!Number.isFinite(zoom) || zoom <= 0) {
		return clientPoint;
	}

	return {
		x: (clientPoint.x - stagePosition.x) / zoom,
		y: (clientPoint.y - stagePosition.y) / zoom,
	};
}

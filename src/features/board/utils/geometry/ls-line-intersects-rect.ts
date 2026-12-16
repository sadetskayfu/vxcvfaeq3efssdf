import type { Rect } from '../../types';

function segmentIntersectsRect(
	startX: number,
	startY: number,
	endX: number,
	endY: number,
	rect: Rect
): boolean {
	const deltaX = endX - startX;
	const deltaY = endY - startY;

	// пары (p, q) для четырёх границ: слева, справа, сверху, снизу
	const boundaryChecks: [number, number][] = [
		[-deltaX, startX - rect.x],
		[deltaX, rect.x + rect.width - startX],
		[-deltaY, startY - rect.y],
		[deltaY, rect.y + rect.height - startY],
	];

	let entryParameter = 0;
	let exitParameter = 1;

	for (const [directionComponent, distanceToBoundary] of boundaryChecks) {
		if (directionComponent === 0) {
			// отрезок параллелен границе: если он снаружи неё — пересечения нет
			if (distanceToBoundary < 0) {
				return false;
			}

			continue;
		}

		const parameter = distanceToBoundary / directionComponent;

		if (directionComponent < 0) {
			entryParameter = Math.max(entryParameter, parameter);
		} else {
			exitParameter = Math.min(exitParameter, parameter);
		}

		if (entryParameter > exitParameter) {
			return false;
		}
	}

	return true;
}

export function isLineIntersectsRect(points: number[], rect: Rect): boolean {
	if (points.length < 4) return false;

	for (let i = 0; i < points.length - 2; i += 2) {
		if (segmentIntersectsRect(points[i], points[i + 1], points[i + 2], points[i + 3], rect)) {
			return true;
		}
	}
	return false;
}

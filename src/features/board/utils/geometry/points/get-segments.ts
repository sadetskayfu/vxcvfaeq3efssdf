import type { CubicSegment, Point } from './types';

function quadraticToCubic(start: Point, control: Point, end: Point): CubicSegment {
    return {
        start,
        firstControl: {
            x: start.x + (2 / 3) * (control.x - start.x),
            y: start.y + (2 / 3) * (control.y - start.y),
        },
        secondControl: {
            x: end.x + (2 / 3) * (control.x - end.x),
            y: end.y + (2 / 3) * (control.y - end.y),
        },
        end,
    };
}

function straightToCubic(start: Point, end: Point): CubicSegment {
	return {
		start,
		firstControl: { x: start.x + (end.x - start.x) / 3, y: start.y + (end.y - start.y) / 3 },
		secondControl: {
			x: start.x + ((end.x - start.x) * 2) / 3,
			y: start.y + ((end.y - start.y) * 2) / 3,
		},
		end,
	};
}

function getControlPoints(
	previous: Point,
	current: Point,
	next: Point,
	tension: number
): { before: Point; after: Point } {
	const distanceToPrevious = Math.hypot(current.x - previous.x, current.y - previous.y);
	const distanceToNext = Math.hypot(next.x - current.x, next.y - current.y);
	const distanceSum = distanceToPrevious + distanceToNext;

	// Три совпавшие точки: ручки схлопываются в точку (иначе 0 / 0 = NaN).
	if (distanceSum === 0) {
		return { before: { ...current }, after: { ...current } };
	}

	const beforeFactor = (tension * distanceToPrevious) / distanceSum;
	const afterFactor = (tension * distanceToNext) / distanceSum;
	const spanX = next.x - previous.x;
	const spanY = next.y - previous.y;

	return {
		before: { x: current.x - beforeFactor * spanX, y: current.y - beforeFactor * spanY },
		after: { x: current.x + afterFactor * spanX, y: current.y + afterFactor * spanY },
	};
}

export function getSegments(points: Point[], tension: number): CubicSegment[] {
    if (points.length < 2) {
        return [];
    }

    if (tension === 0 || points.length <= 2) {
        return points.slice(1).map((end, index) => straightToCubic(points[index], end));
    }

    const controlPoints = points.map((point, index) =>
        index === 0 || index === points.length - 1
            ? null
            : getControlPoints(points[index - 1], point, points[index + 1], tension)
    );

    return points.slice(1).map((end, index) => {
        const start = points[index];
        const startControls = controlPoints[index];
        const endControls = controlPoints[index + 1];

        if (index === 0) {
            return quadraticToCubic(start, endControls!.before, end);
        }

        if (index === points.length - 2) {
            return quadraticToCubic(start, startControls!.after, end);
        }

        return { start, firstControl: startControls!.after, secondControl: endControls!.before, end };
    });
}


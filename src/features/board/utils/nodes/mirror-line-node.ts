import { roundPoint } from '../geometry';
import type { Direction, Point } from '../../types';

export function mirrorLineNode<LineNodeType extends { points: Point[] }>(
	lineNode: LineNodeType,
	direction: Direction,
	axis: number,
	roundToPixel: boolean
): LineNodeType {
	const mirroredPoints = lineNode.points.map(point =>
		direction === 'horizontal'
			? roundPoint({ ...point, x: 2 * axis - point.x }, roundToPixel)
			: roundPoint({ ...point, y: 2 * axis - point.y }, roundToPixel)
	);

	return {
		...lineNode,
		points: mirroredPoints,
	};
}

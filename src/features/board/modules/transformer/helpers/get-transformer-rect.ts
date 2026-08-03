import type { Rect } from '@/features/board/types';
import type Konva from 'konva';

export function getTransformerRect(node: Konva.Node): Rect {
	const width = node.width();
	const height = node.height();
	const transform = node.getTransform();

	const corners = [
		{ x: 0, y: 0 },
		{ x: width, y: 0 },
		{ x: 0, y: height },
		{ x: width, y: height },
	];

	const transformed = corners.map(p => transform.point(p));

	const xs = transformed.map(p => p.x);
	const ys = transformed.map(p => p.y);

	const minX = Math.min(...xs);
	const maxX = Math.max(...xs);
	const minY = Math.min(...ys);
	const maxY = Math.max(...ys);

	return {
		x: minX,
		y: minY,
		width: maxX - minX,
		height: maxY - minY,
	};
}

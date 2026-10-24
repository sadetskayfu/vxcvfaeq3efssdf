import type { Rect } from '@/features/board/types';
import type Konva from 'konva';

export function getGroupRect(
	nodes: Konva.Node[] | Konva.Node,
	getAbsoluteRect: (rect: Rect) => Rect
) {
	if (Array.isArray(nodes)) {
		let minX = -Infinity;
		let minY = -Infinity;
		let maxX = Infinity;
		let maxY = Infinity;

		nodes.forEach((node, index) => {
			const clientRect = node.getClientRect({ skipShadow: true });
			const rect = getAbsoluteRect(clientRect);

			minX = index === 0 ? rect.x : Math.min(minX, rect.x);
			minY = index === 0 ? rect.y : Math.min(minY, rect.y);
			maxX = index === 0 ? rect.x + rect.width : Math.max(maxX, rect.x + rect.width);
			maxY = index === 0 ? rect.y + rect.height : Math.max(maxY, rect.y + rect.height);
		});

		return {
			x: minX,
			y: minY,
			width: maxX - minX,
			height: maxY - minY,
		};
	}

	return getAbsoluteRect(nodes.getClientRect({ skipShadow: true }));
}

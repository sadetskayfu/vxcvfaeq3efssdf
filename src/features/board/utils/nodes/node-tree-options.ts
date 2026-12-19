import { getRect, isLineIntersectsRect, isRectsIntersect } from '../geometry';
import { flattenCurve, getPointsBounds } from '../geometry/points';
import { getDrawnLineBox, getDrawnLineParentPoints } from './drawn-line-transform';
import { getLineTension } from './get-line-tension';
import { isContainerNode, isLineNode, isNodeSupportsRotation } from './is-node';
import type { MyNode } from '../../model/nodes';
import type { Box, TreeOptions } from '../../modules/tree';
import type { Rect } from '../../types';

function transformRectToBox(rect: Rect): Box {
	return { minX: rect.x, minY: rect.y, maxX: rect.x + rect.width, maxY: rect.y + rect.height };
}

function transformBoxToRect(box: Box): Rect {
	return {
		x: box.minX,
		y: box.minY,
		width: box.maxX - box.minX,
		height: box.maxY - box.minY,
	};
}

export const nodeTreeOptions: TreeOptions<MyNode> = {
	getKind: node => (isContainerNode(node) ? 'section' : 'leaf'),
	getLocalBox: node => {
		if (node.type === 'drawnLine') {
			return transformRectToBox(getRect(getDrawnLineBox(node)));
		}

		if (isLineNode(node)) {
			return transformRectToBox(getPointsBounds(node.points, getLineTension(node)));
		}

		return transformRectToBox(
			getRect({
				x: node.x,
				y: node.y,
				width: node.width,
				height: node.height,
				rotation: isNodeSupportsRotation(node) ? node.rotation : 0,
			})
		);
	},
	intersectsLocalBox: (node, localBox, nodeLocalBox) => {
		if (node.type === 'drawnLine') {
			const points = getDrawnLineParentPoints(node);

			// точка (штрих без движения) — по габариту
			return points.length < 2
				? isRectsIntersect(transformBoxToRect(localBox), transformBoxToRect(nodeLocalBox))
				: isLineIntersectsRect(
						points.flatMap(point => [point.x, point.y]),
						transformBoxToRect(localBox)
					);
		}

		if (isLineNode(node)) {
			const tension = getLineTension(node);
			const points = tension === 0 ? node.points : flattenCurve(node.points, tension, 24);

			return isLineIntersectsRect(
				points.flatMap(point => [point.x, point.y]),
				transformBoxToRect(localBox)
			);
		}

		return isRectsIntersect(transformBoxToRect(localBox), transformBoxToRect(nodeLocalBox));
	},
};

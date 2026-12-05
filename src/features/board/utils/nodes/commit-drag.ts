import { isEqual } from 'lodash';
import { roundTo } from '@/shared/utils';
import { ROUNDING_DECIMALS } from '../../constants';
import { dropNodes, Tree } from '../../modules/hierarchy';
import { isKonvaLine } from '../konva-nodes';
import { isLineNode } from './index';
import { nodeTreeOptions } from './node-tree-options';
import { translateNode } from './translate-node';
import type { LineNodePoint, MyNode } from '../../model/nodes';
import type { Point } from '../../types';
import type Konva from 'konva';

export function commitDrag({
	nodes,
	nodeRefs,
	overlayRefsMap,
	pointerWorld,
}: {
	nodes: MyNode[];
	nodeRefs: Konva.Node[];
	overlayRefsMap: Map<string, Konva.Node>;
	pointerWorld: Point;
}): MyNode[] | null {
	const nodeRefsMap = new Map(nodeRefs.map(n => [n.id(), n]));

	let hasChanged = false;

	const movedNodes = nodes.map(node => {
		const nodeRef = nodeRefsMap.get(node.id);

		if (!nodeRef) {
			return node;
		}

		const overlayRef = overlayRefsMap.get(node.id);
		const x = nodeRef.x();
		const y = nodeRef.y();

		if (isLineNode(node)) {
			const newPoints: LineNodePoint[] = node.points.map(p => ({
				...p,
				x: roundTo(p.x + x, ROUNDING_DECIMALS),
				y: roundTo(p.y + y, ROUNDING_DECIMALS),
			}));

			const newAttrs = { x: 0, y: 0, points: newPoints.flatMap(p => [p.x, p.y]) };

			if (isKonvaLine(nodeRef)) {
				nodeRef.setAttrs(newAttrs);
			}
			if (isKonvaLine(overlayRef)) {
				overlayRef.setAttrs(newAttrs);
			}
			if (isEqual(node.points, newPoints)) {
				return node;
			}

			hasChanged = true;

			return { ...node, points: newPoints };
		}

		const newX = roundTo(x, ROUNDING_DECIMALS);
		const newY = roundTo(y, ROUNDING_DECIMALS);

		nodeRef.setAttrs({ x: newX, y: newY });
		overlayRef?.setAttrs({ x: newX, y: newY });

		if (node.x === newX && node.y === newY) {
			return node;
		}

		hasChanged = true;

		return { ...node, x: newX, y: newY };
	});

	const nodeIds = [...nodeRefsMap.keys()];
	const updatedNodes = dropNodes(
		new Tree<MyNode>(movedNodes, nodeTreeOptions),
		nodeIds,
		pointerWorld,
		translateNode
	) as MyNode[];

	if (updatedNodes !== movedNodes) {
		hasChanged = true;
	}

	return hasChanged ? updatedNodes : null;
}

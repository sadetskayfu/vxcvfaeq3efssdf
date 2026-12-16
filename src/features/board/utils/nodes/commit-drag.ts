import { isEqual } from 'lodash';
import { roundTo } from '@/shared/utils';
import { ROUNDING_DECIMALS } from '../../constants';
import { dropNodes, Tree } from '../../modules/tree';
import { roundPoint } from '../geometry/points';
import { isKonvaLine } from './is-konva-node';
import { isLineNode } from './is-node';
import { nodeTreeOptions } from './node-tree-options';
import { translateNode } from './translate-node';
import type { MyNode } from '../../model/nodes';
import type { Point } from '../../types';
import type Konva from 'konva';
import { getKonvaLine } from './get-konva-line';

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
			const newPoints = node.points.map(p => roundPoint({ x: p.x + x, y: p.y + y }));
			const flatPoints = newPoints.flatMap(p => [p.x, p.y])
	
			const lineRef = getKonvaLine(nodeRef)

			lineRef?.points(flatPoints)
			nodeRef.setAttrs({ x: 0, y: 0 })
			
			if (isKonvaLine(overlayRef)) {
				overlayRef.points(flatPoints);
				overlayRef.absolutePosition(nodeRef.absolutePosition());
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
		overlayRef?.absolutePosition(nodeRef.absolutePosition());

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

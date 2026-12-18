import { applyPatches, findCreationParent, takeOverlappedSiblings, Tree } from '../../modules/tree';
import { nodeTreeOptions } from './node-tree-options';
import { translateNode } from './translate-node';
import type { MyNode } from '../../model/nodes';

/**
 * Добавляет только что созданный узел (его координаты заданы в МИРЕ) в массив узлов, кладя его в иерархию:
 * 1) родителем становится самый глубокий контейнер, в котором лежит не меньше 80% площади узла, иначе — страница;
 *    координаты пересчитываются в систему координат родителя;
 * 2) если создан контейнер (frame или section), он забирает соседей с тем же родителем,
 *    у которых внутри него не меньше 80% площади. Узел, уже лежащий в другом контейнере, не отбирается:
 *    у него другой родитель.
 */
export function placeNewNode(existingNodes: MyNode[], newNodeInWorldCoordinates: MyNode, snapToPixel: boolean): MyNode[] {
	const treeBeforeInsert = new Tree<MyNode>(existingNodes, nodeTreeOptions);
	const worldBox = nodeTreeOptions.getLocalBox(newNodeInWorldCoordinates);

	const parentId = worldBox ? findCreationParent(treeBeforeInsert, worldBox) : null;
	const parentOrigin = treeBeforeInsert.contentOrigin(parentId);

	const placedNode: MyNode = {
		...translateNode(newNodeInWorldCoordinates, -parentOrigin.x, -parentOrigin.y, snapToPixel),
		parentId,
	};

	const nodesWithPlacedNode = [...existingNodes, placedNode];

	if (nodeTreeOptions.getKind(placedNode) !== 'section') {
		return nodesWithPlacedNode;
	}

	const treeAfterInsert = new Tree<MyNode>(nodesWithPlacedNode, nodeTreeOptions);
	const takeOverPatches = takeOverlappedSiblings(treeAfterInsert, placedNode.id);

	return takeOverPatches.length > 0
		? applyPatches(nodesWithPlacedNode, takeOverPatches, translateNode, snapToPixel)
		: nodesWithPlacedNode;
}

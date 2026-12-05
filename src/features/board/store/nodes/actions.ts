import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { v4 } from 'uuid';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { boardStore } from '../board';
import { historyStore } from '../history';
import { isPasteStylesEnabled } from './selectors';
import {
	copiedNodesAtom,
	copiedNodesCenterAtom,
	copiedNodeStylesAtom,
	defaultNodeStylesAtom,
	nodeIdWhileEditingAtom,
	nodesAtom,
	nodesByIdAtom,
	nodeTreeAtom,
	selectedNodeIdsAtom,
} from './state';
import type {
	CopiedNodeStyles,
	CopiedNodeStylesKey,
	DefaultNodeStyles,
	MyNode,
} from '../../model/nodes';
import type { Position, Rect } from '../../types';
import type { Node } from 'konva/lib/Node';
import { getNodeRect, translateNode } from '../../utils/nodes';
import { getRectCenter, getRectsBounds } from '../../utils/geometry';

export const selectNodes = atom(
	null,
	(get, set, nodeIds: Set<string>, mod: 'replace' | 'add' | 'toggle') => {
		const currentSelectedIds = get(selectedNodeIdsAtom);

		if (mod === 'replace') {
			if (nodeIds.size === 1 && currentSelectedIds.size === 1) {
				const [firstId] = nodeIds;

				if (currentSelectedIds.has(firstId)) {
					return;
				}
			}

			set(nodeIdWhileEditingAtom, null);
			set(selectedNodeIdsAtom, new Set(nodeIds));

			return;
		}

		const newSelectedIds = new Set(currentSelectedIds);

		if (mod === 'add') {
			nodeIds.forEach(nodeId => {
				newSelectedIds.add(nodeId);
			});
		}

		if (mod === 'toggle') {
			nodeIds.forEach(nodeId => {
				if (newSelectedIds.has(nodeId)) {
					newSelectedIds.delete(nodeId);
				} else {
					newSelectedIds.add(nodeId);
				}
			});
		}

		set(nodeIdWhileEditingAtom, null);
		set(selectedNodeIdsAtom, newSelectedIds);
	}
);

export const clearSelectedNodes = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	if (selectedNodeIds.size > 0) {
		set(nodeIdWhileEditingAtom, null);
		set(selectedNodeIdsAtom, new Set());
	}
});

export const updateNodes = atom(
	null,
	(
		get,
		set,
		{
			nodes,
			historyPush = true,
			updateLocalStorage = true,
			compareBeforeHistoryPush,
			historyDelay,
			storageDelay,
		}: {
			nodes: MyNode[] | ((nodes: MyNode[]) => MyNode[]);
			historyPush?: boolean;
			compareBeforeHistoryPush?: boolean;
			updateLocalStorage?: boolean;
			historyDelay?: number;
			storageDelay?: number;
		}
	) => {
		const activeBoardId = get(myBoardsStore.activeBoardIdAtom);
		const currentNodes = get(nodesAtom);
		const resolvedNodes = typeof nodes === 'function' ? nodes(currentNodes) : nodes;

		if (historyPush) {
			set(historyStore.historyPush, {
				nodes: resolvedNodes,
				delay: historyDelay,
				compareBeforePush: compareBeforeHistoryPush,
			});
		}

		if (updateLocalStorage && activeBoardId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.Nodes, activeBoardId]),
				item: resolvedNodes,
				delay: storageDelay,
			});
		}

		set(nodesAtom, resolvedNodes);
	}
);

export const deleteNodes = atom(null, (get, set, nodeIds: Set<string>) => {
	const nodes = get(nodesAtom);

	if (nodeIds.size === 0) {
		return;
	}

	const tree = get(nodeTreeAtom);

	const withDescendants = new Set([...nodeIds]);

	nodeIds.forEach((id) => {
		const descendants = tree.descendants(id)

		descendants.forEach((id) => {
			withDescendants.add(id)
		})
		})

	const newNodes = nodes.filter(node => !withDescendants.has(node.id));

	set(updateNodes, { nodes: newNodes, historyDelay: 0 });
	set(clearSelectedNodes);
});

export const deleteSelectedNodes = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	set(deleteNodes, selectedNodeIds);
});

export const copyNodes = atom(
	null,
	(get, set, { nodeIds, nodeRefs }: { nodeIds: Set<string>; nodeRefs: Map<string, Node> }) => {
		if (nodeIds.size === 0) {
			return;
		}

		const tree = get(nodeTreeAtom);

		const withDescendants = new Set([...nodeIds]);

		nodeIds.forEach((id) => {
			const descendants = tree.descendants(id)

			descendants.forEach((id) => {
				withDescendants.add(id)
			})
		})

		const copiedNodes = tree.nodes.filter(node => withDescendants.has(node.id));
		const nodeRects: Rect[] = []

		copiedNodes.forEach((node) => {
			const nodeRef = nodeRefs.get(node.id)

			if (nodeRef) {
				const nodeRect = getNodeRect(nodeRef, 'stage')

				if (nodeRect) {
					nodeRects.push(nodeRect)
				}
			}
		})

		const rectsBounds = getRectsBounds(nodeRects)
		const rectCenter = rectsBounds ? getRectCenter(rectsBounds) : { x: 0, y: 0 }

		set(copiedNodesAtom, copiedNodes);
		set(copiedNodesCenterAtom, rectCenter);
		set(boardStore.isInternalCopyLatestAtom, true);
	}
);

export const copySelectedNodes = atom(null, (get, set, nodeRefs: Map<string, Node>) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);

	set(copyNodes, { nodeIds: selectedNodeIds, nodeRefs });
});

export const pasteNodes = atom(null, (get, set, positionToPaste: Position) => {
	const nodes = get(nodesAtom);
	const copiedNodes = get(copiedNodesAtom);
	const copiedNodesCenter = get(copiedNodesCenterAtom);

	if (copiedNodes.length === 0) {
		return;
	}

	const offset: Position = {
		x: 0,
		y: 0,
	};

	if (copiedNodesCenter) {
		offset.x = positionToPaste.x - copiedNodesCenter.x;
		offset.y = positionToPaste.y - copiedNodesCenter.y;
	}

	const selectedNodeIds = new Set<string>();

	const nodesToPaste = copiedNodes.map(node => {
		const id = v4()
		selectedNodeIds.add(id);

		return { ...translateNode(node, offset.x, offset.y), id };
	});

	set(updateNodes, { nodes: [...nodes, ...nodesToPaste], historyDelay: 0 });
	set(selectNodes, selectedNodeIds, 'replace');
});

export const copyStyles = atom(null, (get, set) => {
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const nodesById = get(nodesByIdAtom);

	if (selectedNodeIds.size === 0) {
		return
	}

	const copiedStyles: Partial<CopiedNodeStyles> = {};

	function setStyle<K extends CopiedNodeStylesKey>(
		target: Partial<CopiedNodeStyles>,
		type: K,
		styles: CopiedNodeStyles[K]
	) {
		target[type] = styles;
	}

	selectedNodeIds.forEach(id => {
		const node = nodesById.get(id);

		if (node) {
			setStyle(copiedStyles, node.type, node.styles)
		}
	});

	set(copiedNodeStylesAtom, prev => ({
		...prev,
		...copiedStyles,
	}));
});

export const pasteStyles = atom(null, (get, set) => {
	const isEnabled = get(isPasteStylesEnabled)

	if (isEnabled) {
		return
	}

	const nodes = get(nodesAtom);
	const selectedNodeIds = get(selectedNodeIdsAtom);
	const copiedNodeStyles = get(copiedNodeStylesAtom);
	const defaultNodeStyles = get(defaultNodeStylesAtom);

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id)) {
			return node;
		}

		const copiedStyles = copiedNodeStyles[node.type];

		if (isEqual(node.styles, copiedStyles)) {
			return node;
		}

		hasChanged = true;

		return { ...node, styles: { ...copiedStyles } } as MyNode;
	});

	if (hasChanged) {
		set(updateNodes, {
			nodes: updatedNodes,
			historyDelay: 0,
		});
	}

	if (
		copiedNodeStyles.figure ||
		copiedNodeStyles.frame ||
		copiedNodeStyles.section ||
		copiedNodeStyles.text ||
		copiedNodeStyles.line
	) {
		const newDefaultNodeStyles: DefaultNodeStyles = {
			figure: copiedNodeStyles.figure ?? defaultNodeStyles.figure,
			frame: copiedNodeStyles.frame ?? defaultNodeStyles.frame,
			section: copiedNodeStyles.section ?? defaultNodeStyles.section,
			line: copiedNodeStyles.line ?? defaultNodeStyles.line,
			text: copiedNodeStyles.text ?? defaultNodeStyles.text,
		};

		set(defaultNodeStylesAtom, newDefaultNodeStyles);

		const activeBoardId = get(myBoardsStore.activeBoardIdAtom);

		if (activeBoardId) {
			myLocalStorage.setItem({
				item: newDefaultNodeStyles,
				key: myLocalStorage.getKey([myLocalStorage.keys.DefaultNodeStyles, activeBoardId]),
			});
		}
	}
});

// export const setFigureType = atom(null, (get, set, figureType: FigureType) => {
// 	const nodes = get(nodesAtom);
// 	const selectedFigureIds = get(getSelectedNodeIdsByType('figure'));

// 	if (selectedFigureIds.size === 0) {
// 		return;
// 	}

// 	let hasChanged: boolean = false;

// 	const updatedNodes = nodes.map(node => {
// 		if (selectedFigureIds.has(node.id) && isFigureNode(node) && node.subType !== figureType) {
// 			hasChanged = true;

// 			return { ...node, subType: figureType };
// 		}

// 		return node;
// 	});

// 	if (hasChanged) {
// 		set(updateNodes, { nodes: updatedNodes, historyDelay: 0 });
// 	}
// });

// type SetNodeStylesParams = {
// 	[K in NodeType]: { nodeType: K; styles: Partial<NodeStylesMap[K]> };
// }[NodeType];

// export const setNodeStyles = atom(null, (get, set, { nodeType, styles }: SetNodeStylesParams) => {
// 	const nodes = get(nodesAtom);
// 	const selectedNodeIds = get(getSelectedNodeIdsByType(nodeType));
// 	const defaultNodeStyles = get(defaultNodeStylesAtom);

// 	if (selectedNodeIds.size === 0) {
// 		return;
// 	}

// 	let hasChanged: boolean = false;

// 	const updatedNodes = nodes.map(node => {
// 		if (!selectedNodeIds.has(node.id) || node.type !== nodeType) {
// 			return node;
// 		}

// 		const newStyles = { ...node.styles, ...styles };

// 		if (isEqual(node.styles, newStyles)) {
// 			return node;
// 		}

// 		hasChanged = true;

// 		return { ...node, styles: newStyles } as MyNode;
// 	});

// 	if (hasChanged) {
// 		set(updateNodes, {
// 			nodes: updatedNodes,
// 			compareBeforeHistoryPush: true,
// 		});

// 		if (nodeType !== 'image' && nodeType !== 'drawnLine') {
// 			const newDefaultNodeStyles: DefaultNodeStyles = {
// 				...defaultNodeStyles,
// 				[nodeType]: { ...defaultNodeStyles[nodeType], ...styles },
// 			};

// 			set(defaultNodeStylesAtom, newDefaultNodeStyles);

// 			const activeBoardId = get(myBoardsStore.activeBoardIdAtom);

// 			if (activeBoardId) {
// 				myLocalStorage.setItem({
// 					item: newDefaultNodeStyles,
// 					key: myLocalStorage.getKey([myLocalStorage.keys.DefaultNodeStyles, activeBoardId]),
// 				});
// 			}
// 		}
// 	}
// });

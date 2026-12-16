import * as React from 'react';
import { useAtomValue, useSetAtom, useStore } from 'jotai';
import { useBoardContext } from '../../board-context';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { transformerStore } from '../../store/transformer';
import { getEnabledAnchors } from './get-enabled-anchors';
import { getTransformerRect } from './get-transformer-rect';
import type Konva from 'konva';

export function useTransformer() {
	const store = useStore()
	const selectedNodes = useAtomValue(nodesStore.getSelectedNodes);
	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const isStageDragging = useAtomValue(stageStore.isStageDraggingAtom);
	const isStageDragAnimating = useAtomValue(stageStore.isStageDragAnimatingAtom);
	const editableLineId = useAtomValue(nodesStore.editableLineIdAtom)
	const setIsTransformer = useSetAtom(transformerStore.isTransformerAtom);
	const setTransformerRect = useSetAtom(transformerStore.setTransformerRect);

	const { nodeRefs, transformerRef } = useBoardContext();

	const enabledAnchors = React.useMemo(() => getEnabledAnchors(selectedNodes), [selectedNodes]);

	React.useEffect(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		if (selectedNodes.length === 0 || isStageDragging || isStageDragAnimating || editableLineId) {
			transformer.nodes([]);
			setIsTransformer(false);
			setTransformerRect(null);
		} else {
			const nodes: Konva.Node[] = [];

			nodeRefs.current.forEach((node, nodeId) => {
				if (selectedNodeIds.has(nodeId)) {
					const isLockded = store.get(nodesStore.isNodeLocked(nodeId))
					const isHidden = store.get(nodesStore.isNodeHidden(nodeId))
					
					if (!isLockded && !isHidden) {
						nodes.push(node);
					}
				}
			});

			transformer.nodes(nodes);
			setTransformerRect(getTransformerRect(transformer));
			setIsTransformer(true);
		}
	}, [selectedNodes, selectedNodeIds, isStageDragging, isStageDragAnimating, editableLineId]);

	return { enabledAnchors };
}

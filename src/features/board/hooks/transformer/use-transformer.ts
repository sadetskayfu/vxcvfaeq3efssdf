import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '../../board-context';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { transformerStore } from '../../store/transformer';
import { calculateNodeRect } from '../../utils/nodes';
import { getEnabledAnchors } from './get-enabled-anchors';
import type Konva from 'konva';

export function useTransformer() {
	const selectedNodes = useAtomValue(nodesStore.getSelectedNodes);
	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const setIsTransformer = useSetAtom(transformerStore.isTransformerAtom);
	const setTransformerRect = useSetAtom(transformerStore.setTransformerRect);
	const isStageDragging = useAtomValue(stageStore.isStageDraggingAtom);
	const isStageDragAnimating = useAtomValue(stageStore.isStageDragAnimatingAtom);

	const { nodeRefs, transformerRef } = useBoardContext();

	const enabledAnchors = React.useMemo(() => getEnabledAnchors(selectedNodes), [selectedNodes]);

	React.useEffect(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		if (selectedNodes.length === 0 || isStageDragging || isStageDragAnimating) {
			transformer.nodes([]);
			setIsTransformer(false);
			setTransformerRect(null);
		} else {
			const nodes: Konva.Node[] = [];

			nodeRefs.current.forEach((node, nodeId) => {
				if (selectedNodeIds.has(nodeId)) {
					nodes.push(node);
				}
			});

			transformer.nodes(nodes);
			setTransformerRect(calculateNodeRect(transformer));
			setIsTransformer(true);
		}
	}, [selectedNodes, selectedNodeIds, isStageDragging, isStageDragAnimating]);

	return { enabledAnchors };
}

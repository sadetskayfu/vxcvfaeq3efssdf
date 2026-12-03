import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '../../board-context';
import { nodesStore } from '../../store/nodes';
import { panStore } from '../../store/pan';
import { transformerStore } from '../../store/transformer';
import { calculateNodeRect } from '../../utils/nodes';
import type Konva from 'konva';
import { getEnabledAnchors } from './get-enabled-anchors';

export function useTransformer() {
	const selectedNodes = useAtomValue(nodesStore.getSelectedNodes)
	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const hasNodeWhileEditing = useAtomValue(nodesStore.hasNodeWhileEditing);
	const setIsTransformer = useSetAtom(transformerStore.isTransformerAtom);
	const setTransformerRect = useSetAtom(transformerStore.setTransformerRect);
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);
	const isStageDragAnimating = useAtomValue(panStore.isStageDragAnimatingAtom);

	const isVisible =
		!hasNodeWhileEditing &&
		!isStageDragging &&
		!isStageDragAnimating &&
		selectedNodeIds.size > 0;

	const { nodeRefs, transformerRef } = useBoardContext();

	const enabledAnchors = React.useMemo(() => getEnabledAnchors(selectedNodes), [selectedNodes])

	React.useEffect(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		if (selectedNodeIds.size === 0) {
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
			setTransformerRect(calculateNodeRect(transformer))
			setIsTransformer(true);
		}
	}, [selectedNodeIds]);

	return { isVisible, enabledAnchors };
}

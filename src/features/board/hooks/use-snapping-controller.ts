import { useStore } from 'jotai';
import { useBoardContext } from '../board-context';
import { boxNode, createScene, polylineNode, useSnapping } from '../modules/snapping';
import { boardStore } from '../store/board';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';
import { isRectsIntersect } from '../utils/geometry';
import { getNodeRect, isFigureNode, isFrameNode, isLineNode } from '../utils/nodes';

function getSnapThreshold(zoom: number) {
	if (zoom > 4) {
		return 1;
	}

	if (zoom <= 4 && zoom > 2) {
		return 5;
	}

	if (zoom <= 2 && zoom > 0.5) {
		return 10;
	}

	if (zoom <= 0.5 && zoom > 0.25) {
		return 20;
	}

	if (zoom <= 0.25 && zoom > 0.125) {
		return 40;
	}

	if (zoom <= 0.125 && zoom > 0.0625) {
		return 80;
	}

	if (zoom <= 0.0625 && zoom > 0.03125) {
		return 160;
	}

	if (zoom <= 0.03125 && zoom > 0.015625) {
		return 320;
	}

	return 640;
}

export function useSnappingController() {
	const store = useStore();
	const { stageRef, nodeRefs, transformerRef } = useBoardContext();

	return useSnapping({
		getScene: () =>
			createScene(
				store.get(nodesStore.nodesAtom).map(node => {
					const nodeRef = nodeRefs.current.get(node.id);
					const nodeRect = nodeRef ? getNodeRect(nodeRef, 'viewport') : null;
					const stageRect = store.get(stageStore.stageRectAtom);

					const nodeInViewport = nodeRect ? isRectsIntersect(stageRect, nodeRect) : false;

					if (isLineNode(node)) {
						return polylineNode({
							id: node.id,
							parentId: node.parentId,
							points: node.points,
							visible: node.visible && nodeInViewport,
						});
					}

					if (isFigureNode(node)) {
						return boxNode({
							id: node.id,
							parentId: node.parentId,
							x: node.x,
							y: node.y,
							width: node.width,
							height: node.height,
							rotation: node.rotation,
							visible: node.visible && nodeInViewport,
						});
					}

					if (isFrameNode(node)) {
						return boxNode({
							id: node.id,
							parentId: node.parentId,
							x: node.x,
							y: node.y,
							width: node.width,
							height: node.height,
							type: 'frame',
							visible: node.visible && nodeInViewport,
						});
					}

					return boxNode({
						id: node.id,
						x: 0,
						y: 0,
						width: 0,
						height: 0,
						rotation: 0,
						visible: node.visible && nodeInViewport,
					});
				})
			),
		getZoom: () => store.get(stageStore.zoomAtom),
		getLayer: () => stageRef.current?.getLayers()[1] ?? null,
		getNode: id => nodeRefs.current.get(id),
		getTransformer: () => transformerRef.current,
		duplicateOnAlt: false,
		settings: {
			snapPixel: store.get(boardStore.boardSettingsAtom).snapToPixel,
			snapToGrid: store.get(boardStore.boardSettingsAtom).snapToGrid,
			snapObjects: store.get(boardStore.boardSettingsAtom).snapToObject,
			gridStep: getSnapThreshold,
		},
	});
}

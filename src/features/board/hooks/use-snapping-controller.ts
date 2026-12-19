import { useStore } from 'jotai';
import { useBoardContext } from '../board-context';
import { boxNode, createScene, polylineNode, useSnapping } from '../modules/snapping';
import { boardStore } from '../store/board';
import { nodesStore } from '../store/nodes';
import { stageStore } from '../store/stage';
import { isRectsIntersect } from '../utils/geometry';
import {
	getDrawnLineBox,
	getNodeRect,
	isContainerNode,
	isLineNode,
	isNodeSupportsRotation,
} from '../utils/nodes';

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
							visible: !node.hidden && nodeInViewport,
						});
					}

					if (node.type === 'drawnLine') {
						// штрих трансформируется как фигура: снаппинг по его повёрнутому габариту
						return boxNode({
							id: node.id,
							parentId: node.parentId,
							type: 'layer',
							...getDrawnLineBox(node),
							visible: !node.hidden && nodeInViewport,
						});
					}

					return boxNode({
						id: node.id,
						parentId: node.parentId,
						type: isContainerNode(node) ? 'section' : 'layer',
						x: node.x,
						y: node.y,
						width: node.width,
						height: node.height,
						rotation: isNodeSupportsRotation(node) ? node.rotation : 0,
						visible: !node.hidden && nodeInViewport,
					});
				})
			),
		getZoom: () => store.get(stageStore.zoomAtom),
		getLayer: () => stageRef.current?.getLayers()[1] ?? null,
		getNode: id => nodeRefs.current.get(id),
		getTransformer: () => transformerRef.current,
		duplicateOnAlt: false,
		settings: () => ({
			snapPixel: store.get(boardStore.boardSettingsAtom).snapToPixel,
			snapToGrid: store.get(boardStore.boardSettingsAtom).snapToGrid,
			snapObjects: store.get(boardStore.boardSettingsAtom).snapToObject,
			strictAxisLock: true
		}),
	});
}

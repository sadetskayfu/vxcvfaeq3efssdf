import { useStore } from 'jotai';
import { useBoardContext } from '../board-context';
import { boxNode, createScene, polylineNode, useSnapping } from '../modules/snapping';
import { nodesStore } from '../store/nodes';
import { zoomStore } from '../store/zoom';
import { isFigureNode, isLineNode } from '../utils/nodes';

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
					if (isLineNode(node)) {
						return polylineNode({ id: node.id, points: node.points });
					}

					if (isFigureNode(node)) {
						return boxNode({
							id: node.id,
							x: node.x,
							y: node.y,
							width: node.width,
							height: node.height,
							rotation: node.rotation,

						});
					}

					return boxNode({ id: node.id, x: 0, y: 0, width: 0, height: 0, rotation: 0 });
				})
			),
		getZoom: () => store.get(zoomStore.zoomAtom),
		getLayer: () => stageRef.current?.getLayers()[1] ?? null, // слой с NodeList
		getNode: id => nodeRefs.current.get(id),
		getTransformer: () => transformerRef.current,
		duplicateOnAlt: false,
		settings: {
			snapPixel: true,
			snapToGrid: true,
			snapObjects: true,
			gridStep: getSnapThreshold,
		},
	});
}

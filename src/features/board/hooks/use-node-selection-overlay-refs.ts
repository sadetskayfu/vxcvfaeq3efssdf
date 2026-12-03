import * as React from 'react';
import type Konva from 'konva';

export function useNodeSelectionOverlayRefs() {
	const nodeSelectionOverlayRefs = React.useRef<Map<string, Konva.Node>>(new Map());

	const setNodeSelectionOverlayRef = React.useCallback(
		(nodeId: string, node: Konva.Node | null) => {
			if (node) {
				nodeSelectionOverlayRefs.current.set(nodeId, node);
			} else {
				nodeSelectionOverlayRefs.current.delete(nodeId);
			}
		},
		[]
	);

	React.useEffect(() => {
		const map = nodeSelectionOverlayRefs.current;

		return () => map.clear();
	}, []);

	return { nodeSelectionOverlayRefs, setNodeSelectionOverlayRef };
}

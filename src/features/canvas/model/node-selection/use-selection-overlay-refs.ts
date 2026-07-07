import * as React from 'react';
import type Konva from 'konva';

export function useSelectionOverlayRefs() {
	const selectionOverlayRefs = React.useRef<Map<string, Konva.Node>>(new Map());

	const setSelectionOverlayRef = React.useCallback((nodeId: string, node: Konva.Node | null) => {
		if (node) {
			selectionOverlayRefs.current.set(nodeId, node);
		} else {
			selectionOverlayRefs.current.delete(nodeId);
		}
	}, []);

	React.useEffect(() => {
		const map = selectionOverlayRefs.current;

		return () => map.clear();
	}, []);

	return { selectionOverlayRefs, setSelectionOverlayRef };
}

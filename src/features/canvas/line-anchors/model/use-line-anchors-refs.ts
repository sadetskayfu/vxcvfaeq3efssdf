import * as React from 'react';
import type Konva from 'konva';

export function useLineAnchorsRefs() {
	const lineAnchorsRefs = React.useRef<Map<string, Konva.Node[]>>(new Map());

	const setLineAnchorsRef = React.useCallback((nodeId: string, node: Konva.Node | null) => {
		const map = lineAnchorsRefs.current

		if (node) {
			const existing = map.get(nodeId)
			if (existing) {
				existing.push(node)
			} else {
				map.set(nodeId, [node])
			}

		} else {
			map.delete(nodeId);
		}
	}, []);

	React.useEffect(() => {
		const map = lineAnchorsRefs.current;

		return () => map.clear();
	}, []);

	return { lineAnchorsRefs, setLineAnchorsRef };
}

import * as React from 'react';
import type Konva from 'konva';

export function useNodeRefs() {
	const nodeRefs = React.useRef<Map<string, Konva.Node>>(new Map());

	const setNodeRef = React.useCallback((nodeId: string, node: Konva.Node | null) => {
		if (node) {
			nodeRefs.current.set(nodeId, node);
		} else {
			nodeRefs.current.delete(nodeId);
		}
	}, []);

	// React.useEffect(() => {
	// 	const map = nodeRefs.current;

	// 	return () => map.clear();
	// }, []);

	return { nodeRefs, setNodeRef };
}

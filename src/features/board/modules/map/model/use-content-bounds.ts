import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { nodesStore } from '../../nodes';
import { measureNodeRects } from './helpers';
import { mapStore } from './store';
import type Konva from 'konva';

/**
 * Measures the mounted nodes and publishes their bounds, so the pan limits and
 * the map stay in sync with the outermost shapes.
 */
export function useContentBounds({
	nodeRefs,
}: {
	nodeRefs: React.RefObject<Map<string, Konva.Node>>;
}) {
	const nodes = useAtomValue(nodesStore.nodesAtom);
	const setNodeRects = useSetAtom(mapStore.setNodeRects);

	React.useEffect(() => {
		const measure = () => setNodeRects(measureNodeRects(nodes, nodeRefs.current));

		measure();

		// Text nodes get their height from an async layout pass, so measure once
		// more after the browser has painted the updated nodes.
		const animationFrame = requestAnimationFrame(measure);

		return () => cancelAnimationFrame(animationFrame);
	}, [nodes, nodeRefs, setNodeRects]);
}

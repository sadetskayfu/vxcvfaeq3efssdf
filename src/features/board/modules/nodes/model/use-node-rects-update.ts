import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { nodesStore } from './store';
import type { Node } from './types';
import type { Rect } from '@/features/board/types';
import type Konva from 'konva';

/**
 * Client rect of a mounted node, expressed in board (world) coordinates.
 * `relativeTo: layer` drops the stage zoom/position, so the result does not
 * depend on the current viewport.
 */
function getKonvaNodeRect(node: Konva.Node): Rect | null {
	const layer = node.getLayer();

	if (!layer) {
		return null;
	}

	const rect = node.getClientRect({ relativeTo: layer, skipShadow: true });
	const width = Math.max(rect.width, 0);
	const height = Math.max(rect.height, 0);

	if (!Number.isFinite(rect.x) || !Number.isFinite(rect.y) || (width === 0 && height === 0)) {
		return null;
	}

	return { x: rect.x, y: rect.y, width, height };
}

/**
 * Measures every mounted node and returns its bounding box. Nodes that are not
 * rendered yet are skipped and picked up by the next measurement.
 */
function measureNodeRects(
	nodes: Node[],
	nodeRefs: Map<string, Konva.Node>
): Record<string, Rect> {
	const rects: Record<string, Rect> = {};

	nodes.forEach(node => {
		const nodeRef = nodeRefs.get(node.id);
		const rect = nodeRef ? getKonvaNodeRect(nodeRef) : null;

		if (rect) {
			rects[node.id] = rect;
		}
	});

	return rects;
}

export function useNodeRectsUpdate({ nodeRefs }: { nodeRefs: React.RefObject<Map<string, Konva.Node>> }) {
	const nodes = useAtomValue(nodesStore.nodesAtom);
	const setNodeRects = useSetAtom(nodesStore.setNodeRects);

	React.useEffect(() => {
		const measure = () => setNodeRects(measureNodeRects(nodes, nodeRefs.current));

		measure();

		// Text nodes get their height from an async layout pass, so measure once
		// more after the browser has painted the updated nodes.
		const animationFrame = requestAnimationFrame(measure);

		return () => cancelAnimationFrame(animationFrame);
	}, [nodes, nodeRefs, setNodeRects]);
}

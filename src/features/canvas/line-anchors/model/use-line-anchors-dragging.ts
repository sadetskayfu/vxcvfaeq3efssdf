import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../../canvas-context';
import { nodeManagerStore } from '../../model/node-manager';
import { nodeSelectionStore } from '../../model/node-selection';
import type { LineAnchorName } from './types';

export function useLineAnchorsDragging() {
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const updateNodes = useSetAtom(nodeManagerStore.updateNodes);

	const [isDragging, setIsDragging] = React.useState<boolean>(false);
	const lineRef = React.useRef<Konva.Line | null>(null);
	const lineIdRef = React.useRef<string | null>(null);
	const anchorRef = React.useRef<Konva.Node | null>(null);
	const anchorNameRef = React.useRef<LineAnchorName | null>(null);
	const selectionOverlayRef = React.useRef<Konva.Line | null>(null);
	const newPointsRef = React.useRef<number[]>([]);

	const { stageRef, nodeRefs, lineAnchorsRefs, selectionOverlayRefs } = useCanvasContext();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (selectedNodes.length !== 1) {
			return;
		}

		const node = selectedNodes[0];

		if (node.type !== 'Arrow' && node.type !== 'Line') {
			return;
		}

		const lineId = node.id;
		const line = nodeRefs.current.get(lineId);
		const anchorRefs = lineAnchorsRefs.current.get(lineId);
		const anchorName = event.target.name() as LineAnchorName;
		const selectionOverlay = selectionOverlayRefs.current.get(lineId);

		if (lineRef && anchorRefs && anchorName && selectionOverlay) {
			const targetAnchor = anchorRefs[anchorName === 'start' ? 0 : 1];

			if (targetAnchor) {
				anchorRef.current = targetAnchor;
				anchorNameRef.current = anchorName;
				lineRef.current = line as Konva.Line;
				lineIdRef.current = lineId;
				selectionOverlayRef.current = selectionOverlay as Konva.Line;
				setIsDragging(true);
			}
		}
	});

	const handlePointerMove = useStableCallback(() => {
		const stage = stageRef.current;
		const line = lineRef.current;
		const lineId = lineIdRef.current;
		const anchor = anchorRef.current;
		const anchorName = anchorNameRef.current;
		const selectionOverlay = selectionOverlayRef.current;

		if (!isDragging || !anchor || !anchorName || !line || !lineId || !stage || !selectionOverlay) {
			return;
		}

		const position = stage.getRelativePointerPosition();

		if (!position) {
			return;
		}

		const points = [...line.points()];

		if (anchorName === 'start') {
			points[0] = position.x;
			points[1] = position.y;
		}
		if (anchorName === 'end') {
			points[2] = position.x;
			points[3] = position.y;
		}

		line.points(points);
		selectionOverlay.points(points);
		anchor.x(position.x);
		anchor.y(position.y);

		newPointsRef.current = points;
	});

	const handlePointerUp = useStableCallback(() => {
		const points = newPointsRef.current;
		const lineId = lineIdRef.current;

		if (!isDragging || !points || !lineId) {
			return;
		}

		updateNodes(prev =>
			prev.map(node => {
				if (node.id === lineId && (node.type === 'Arrow' || node.type === 'Line')) {
					return { ...node, points: points };
				}

				return node;
			})
		);

		anchorRef.current = null;
		anchorNameRef.current = null;
		lineRef.current = null;
		lineIdRef.current = null;
		selectionOverlayRef.current = null;
		newPointsRef.current = [];

		setIsDragging(false);
	});

	React.useEffect(() => {
		if (isDragging) {
			document.addEventListener('pointerup', handlePointerUp);
			document.addEventListener('pointermove', handlePointerMove);

			return () => {
				document.removeEventListener('pointerup', handlePointerUp);
				document.removeEventListener('pointermove', handlePointerMove);
			};
		}
	}, [isDragging, handlePointerUp, handlePointerMove]);

	return {
		handleLineAnchorsPointerDown: handlePointerDown,
	};
}

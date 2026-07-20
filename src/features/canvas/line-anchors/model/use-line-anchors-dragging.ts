import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../../canvas-context';
import { useGuidelines } from '../../guidlines';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { useSnappable } from '../../snappable';
import type { LineAnchorName } from './types';
import { areEqualWithTolerance } from '@/shared/helpers';

export function useLineAnchorsDragging() {
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const setIsNodeTransformating = useSetAtom(nodesStore.isNodesTransformatingAtom)

	const [isDragging, setIsDragging] = React.useState<boolean>(false);
	const lineRef = React.useRef<Konva.Line | null>(null);
	const lineIdRef = React.useRef<string | null>(null);
	const anchorRefs = React.useRef<Konva.Node[] | null>(null);
	const anchorNameRef = React.useRef<LineAnchorName | null>(null);
	const selectionOverlayRef = React.useRef<Konva.Line | null>(null);
	const newPointsRef = React.useRef<number[]>([]);

	const { stageRef, nodeRefs, lineAnchorsRefs, selectionOverlayRefs, invertPointToStage } =
		useCanvasContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (selectedNodes.length !== 1) {
			return;
		}

		const node = selectedNodes[0];

		if (node.type !== 'Arrow' && node.type !== 'Line') {
			return;
		}

		const lineId = node.id;
		const line = nodeRefs.current.get(lineId) as Konva.Line;
		const anchors = lineAnchorsRefs.current.get(lineId);
		const anchorName = event.target.name() as LineAnchorName;
		const selectionOverlay = selectionOverlayRefs.current.get(lineId);

		if (lineRef && anchors && anchorName && selectionOverlay) {
				anchorRefs.current = anchors;
				anchorNameRef.current = anchorName;
				lineRef.current = line as Konva.Line;
				lineIdRef.current = lineId;
				selectionOverlayRef.current = selectionOverlay as Konva.Line;
				newPointsRef.current = line.points();
				setIsDragging(true);
				setIsNodeTransformating(true)
				setTransformativeNodeIds(new Set([node.id]));
		}
	});

	const handlePointerMove = useStableCallback(() => {
		const stage = stageRef.current;
		const line = lineRef.current;
		const lineId = lineIdRef.current;
		const anchors = anchorRefs.current;
		const anchorName = anchorNameRef.current;
		const selectionOverlay = selectionOverlayRef.current;

		if (!isDragging || !anchors || !anchorName || !line || !lineId || !stage || !selectionOverlay) {
			return;
		}

		const absolutePosition = stage.getPointerPosition();

		if (!absolutePosition) {
			return;
		}

		const snappedViewportPos = applyPointSnap(absolutePosition);
		const position = invertPointToStage(snappedViewportPos);

		const points = line.points();
		const newPoints = [...points]

		const startAnchor = anchors[0]
		const centerAnchor = anchors[1]
		const endAnchor = anchors[2]

		if (anchorName === 'start') {
			newPoints[0] = position.x;
			newPoints[1] = position.y;
			startAnchor.x(position.x)
			startAnchor.y(position.y)
		}
		if (anchorName === 'center') {
			newPoints[2] = position.x;
			newPoints[3] = position.y;
			centerAnchor.x(position.x)
			centerAnchor.y(position.y)
		}
		if (anchorName === 'end') {
			newPoints[4] = position.x;
			newPoints[5] = position.y;
			endAnchor.x(position.x)
			endAnchor.y(position.y)
		}

		if (anchorName !== 'center') {
			const centerX = (points[0] + points[4]) / 2
			const centerY = (points[1] + points[5]) / 2

			if (areEqualWithTolerance(centerX, points[2], 5) && areEqualWithTolerance(centerY, points[3], 5)) {
				const newCenterX = (newPoints[0] + newPoints[4]) / 2
				const newCenterY = (newPoints[1] + newPoints[5]) / 2
				newPoints[2] = newCenterX
				newPoints[3] = newCenterY
				centerAnchor.x(newCenterX)
				centerAnchor.y(newCenterY)
			}
		} 

		line.points(newPoints);
		selectionOverlay.points(newPoints);

		newPointsRef.current = newPoints;

		updateGuidelines({ clientPoint: snappedViewportPos });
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

		anchorRefs.current = null;
		anchorNameRef.current = null;
		lineRef.current = null;
		lineIdRef.current = null;
		selectionOverlayRef.current = null;
		newPointsRef.current = [];

		clearGuidelines();
		setIsNodeTransformating(false)
		setTransformativeNodeIds(new Set());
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

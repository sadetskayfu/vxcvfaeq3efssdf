import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../../board';
import { useCanvasContext } from '../../canvas-context';
import { useGuidelines } from '../../guidlines';
import { checkMinLineLength } from '../../helpers/check-min-line-length';
import { checkMinShapeSize } from '../../helpers/check-min-shape-size';
import { hasMinDragDistance } from '../../helpers/has-min-drage-distance';
import { isLineCreation } from '../../helpers/is-line-creation';
import { isShapeCreation } from '../../helpers/is-shape-creation';
import { useSnappable } from '../../snappable';
import { nodesStore } from './store';

export function useNodeCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [isCreatingFromSelection, setIsCreatingFromSelection] = useAtom(
		nodesStore.isCreatingFromSelectionAtom
	);
	const [selectionRect, setSelectionRect] = useAtom(nodesStore.selectionRectAtom);
	const createLine = useSetAtom(nodesStore.createLine);
	const createArrow = useSetAtom(nodesStore.createArrow);
	const createRectangle = useSetAtom(nodesStore.createRectangle);
	const createEllispe = useSetAtom(nodesStore.createEllipse);

	const isCreatingRef = React.useRef<boolean>(false);

	const { invertPointToViewport, invertPointToStage } = useCanvasContext();
	const { applyPointSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			event.target !== event.target.getStage() ||
			event.evt.button !== 0 ||
			(!isShapeCreation(mode) && !isLineCreation(mode))
		) {
			return;
		}

		const position = event.target.getStage().getRelativePointerPosition();

		if (position) {
			const viewportPoint = invertPointToViewport({ x: position.x, y: position.y });
			const snappedViewportPoint = applyPointSnap(viewportPoint);
			const snappedPoint = invertPointToStage(snappedViewportPoint);

			isCreatingRef.current = true;
			setSelectionRect({
				x1: snappedPoint.x,
				x2: snappedPoint.x,
				y1: snappedPoint.y,
				y2: snappedPoint.y,
			});
		}
	});

	const handlePointerMove = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (!isCreatingRef.current || !selectionRect) {
			return;
		}

		const position = event.target.getStage()?.getRelativePointerPosition();

		if (!position) {
			return;
		}

		if (!isCreatingFromSelection) {
			if (
				hasMinDragDistance(
					{ x: selectionRect.x1, y: selectionRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setIsCreatingFromSelection(true);
			}

			return;
		}

		const viewportPoint = invertPointToViewport(position);
		const snappedViewportPoint = applyPointSnap(viewportPoint);
		const snappedPoint = invertPointToStage(snappedViewportPoint);

		updateGuidelines({ clientPoint: snappedViewportPoint });

		setSelectionRect({ ...selectionRect, x2: snappedPoint.x, y2: snappedPoint.y });
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreatingRef.current || !selectionRect) {
			return;
		}

		const x = Math.min(selectionRect.x1, selectionRect.x2);
		const y = Math.min(selectionRect.y1, selectionRect.y2);

		if (isShapeCreation(mode)) {
			const borderWidth = 0; // take in the store "Default styles"
			const { width, height } = checkMinShapeSize(
				Math.abs(selectionRect.x2 - selectionRect.x1),
				Math.abs(selectionRect.y2 - selectionRect.y1),
				borderWidth
			);

			if (mode === 'rectangle-creation') {
				createRectangle({ x, y, width, height });
			}
			if (mode === 'ellipse-creation') {
				createEllispe({
					x: x + width / 2,
					y: y + height / 2,
					radiusX: width / 2,
					radiusY: height / 2,
				});
			}
		}

		if (isLineCreation(mode)) {
			const points = checkMinLineLength([
				selectionRect.x1,
				selectionRect.y1,
				selectionRect.x2,
				selectionRect.y2,
			]);
			const centerX = (points[0] + points[2]) / 2;
			const centerY = (points[1] + points[3]) / 2;

			const finalPoints = [points[0], points[1], centerX, centerY, points[2], points[3]];

			if (mode === 'line-creation') {
				createLine({ points: finalPoints });
			}
			if (mode === 'arrow-creation') {
				createArrow({ points: finalPoints });
			}
		}

		isCreatingRef.current = false;
		clearGuidelines();
		setIsCreatingFromSelection(false);
		setSelectionRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (mode === 'selection' || mode === 'idle') {
			isCreatingRef.current = false;
			clearGuidelines();
			setIsCreatingFromSelection(false);
			setSelectionRect(null);
		}
	}, [mode]);

	React.useEffect(() => {
		document.addEventListener('pointerup', handlePointerUp);

		return () => {
			document.removeEventListener('pointerup', handlePointerUp);
		};
	}, [handlePointerUp]);

	return {
		handleNodeCreationPointerDown: handlePointerDown,
		handleNodeCreationPointerMove: handlePointerMove,
	};
}

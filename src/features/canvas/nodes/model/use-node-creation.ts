import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { isMetaKey } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../../board';
import { useCanvasContext } from '../../canvas-context';
import { useGuidelines } from '../../guidlines';
import { checkShapeMinSize } from '../../helpers/check-shape-min-size';
import { getMidPoint } from '../../helpers/get-mid-points';
import { hasMinDragDistance } from '../../helpers/has-min-drage-distance';
import { isLineCreation } from '../../helpers/is-line-creation';
import { isShapeCreation } from '../../helpers/is-shape-creation';
import { useSnappable } from '../../snappable';
import { nodesStore } from './store';
import type { LinePoint } from './types';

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
		if (event.evt.button !== 0 || (!isShapeCreation(mode) && !isLineCreation(mode))) {
			return;
		}

		const position = event.target.getStage()?.getRelativePointerPosition();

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

		let position = event.target.getStage()?.getRelativePointerPosition();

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

		if (event.evt.shiftKey || isMetaKey(event.evt)) {
			const dx = snappedPoint.x - selectionRect.x1;
			const dy = snappedPoint.y - selectionRect.y1;

			let adjustedStagePoint = snappedViewportPoint;

			if (isShapeCreation(mode)) {
				const maxDim = Math.max(Math.abs(dx), Math.abs(dy));

				adjustedStagePoint = {
					x: selectionRect.x1 + Math.sign(dx) * maxDim,
					y: selectionRect.y1 + Math.sign(dy) * maxDim,
				};
			} else if (isLineCreation(mode)) {
				const angle = Math.atan2(dy, dx);
				const snapAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
				const length = Math.sqrt(dx * dx + dy * dy);

				adjustedStagePoint = {
					x: selectionRect.x1 + length * Math.cos(snapAngle),
					y: selectionRect.y1 + length * Math.sin(snapAngle),
				};
			}

			const adjustedViewport = invertPointToViewport(adjustedStagePoint);

			updateGuidelines({ clientPoint: adjustedViewport });

			setSelectionRect({
				...selectionRect,
				x2: adjustedStagePoint.x,
				y2: adjustedStagePoint.y,
			});
		} else {
			updateGuidelines({ clientPoint: snappedViewportPoint });
			setSelectionRect({ ...selectionRect, x2: snappedPoint.x, y2: snappedPoint.y });
		}
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreatingRef.current || !selectionRect) {
			return;
		}

		const x = Math.min(selectionRect.x1, selectionRect.x2);
		const y = Math.min(selectionRect.y1, selectionRect.y2);

		if (isShapeCreation(mode)) {
			const borderWidth = 0;
			const { width, height } = checkShapeMinSize(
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
			const startPoint: LinePoint = { x: selectionRect.x1, y: selectionRect.y1, touched: true };
			const endPoint: LinePoint = { x: selectionRect.x2, y: selectionRect.y2, touched: true };
			const centerPoint = getMidPoint(startPoint, endPoint);
			const points: LinePoint[] = [
				startPoint,
				{ x: centerPoint.x, y: centerPoint.y, touched: false },
				endPoint,
			];

			if (mode === 'line-creation') {
				createLine(points);
			}
			if (mode === 'arrow-creation') {
				createArrow(points);
			}
		}

		isCreatingRef.current = false;
		clearGuidelines();
		setIsCreatingFromSelection(false);
		setSelectionRect(null);
		setMode('selection');
	});

	React.useEffect(() => {
		if (mode === 'selection' || mode === 'idle' || mode === 'pen') {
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

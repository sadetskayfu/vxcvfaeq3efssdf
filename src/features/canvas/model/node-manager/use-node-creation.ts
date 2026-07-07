import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeManagerStore } from '.';
import { hasMinDragDistance } from '../../helpers/has-min-drage-distance';
import { isLineCreation } from '../../helpers/is-line-creation';
import { isShapeCreation } from '../../helpers/is-shape-creation';
import { boardStore } from '../board';
import { MIN_SHAPE_SIZE } from './constants';

export function useNodeCreation() {
	const [mode, setMode] = useAtom(boardStore.modeAtom);
	const [isCreatingFromSelection, setIsCreatingFromSelection] = useAtom(
		nodeManagerStore.isCreatingFromSelectionAtom
	);
	const [selectionRect, setSelectionRect] = useAtom(nodeManagerStore.selectionRectAtom);
	const createLine = useSetAtom(nodeManagerStore.createLine);
	const createArrow = useSetAtom(nodeManagerStore.createArrow);
	const createRectangle = useSetAtom(nodeManagerStore.createRectangle);
	const createEllispe = useSetAtom(nodeManagerStore.createEllipse);

	const isCreatingRef = React.useRef<boolean>(false);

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
			isCreatingRef.current = true;
			setSelectionRect({
				x1: position.x,
				x2: position.x,
				y1: position.y,
				y2: position.y,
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

		setSelectionRect({ ...selectionRect, x2: position.x, y2: position.y });
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreatingRef.current || !selectionRect) {
			return;
		}

		const x = Math.min(selectionRect.x1, selectionRect.x2);
		const y = Math.min(selectionRect.y1, selectionRect.y2);

		if (isShapeCreation(mode)) {
			let width = Math.abs(selectionRect.x2 - selectionRect.x1);
			let height = Math.abs(selectionRect.y2 - selectionRect.y1);
			width = Math.max(width, MIN_SHAPE_SIZE);
			height = Math.max(height, MIN_SHAPE_SIZE);
			
			if (mode === 'rectangle-creation') {
				createRectangle({ x, y, width, height });
			}
			if (mode === 'ellipse-creation') {
				createEllispe({ x: x + width / 2, y: y + height / 2, radiusX: width / 2, radiusY: height / 2 });
			}
		}

		if (isLineCreation(mode)) {
			const points = [
				selectionRect.x1,
				selectionRect.y1,
				selectionRect.x2,
				selectionRect.y2,
			];

			if (mode === 'line-creation') {
				createLine({ points });
			}
			if (mode === 'arrow-creation') {
				createArrow({ points });
			}
		}

		isCreatingRef.current = false;
		setIsCreatingFromSelection(false);
		setSelectionRect(null);
		setMode('selection');
	});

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

import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { isMetaKey } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodeCreationStore } from '../../node-creation';
import { getSnapThreshold } from '../../snappable';
import { simplifyPath } from './helpers/simplify-path';
import { drawingStore } from './store';
import type { Point } from '@/features/board/types';
import type Konva from 'konva';
import { zoomStore } from '../../zoom';

export function useDrawing() {
	const [drawingPoints, setDrawingPoints] = useAtom(drawingStore.drawingPointsAtom);
	const mode = useAtomValue(boardStore.modeAtom);
	const subMode = useAtomValue(boardStore.drawingSubModeAtom)
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const createDrawnLine = useSetAtom(nodeCreationStore.createDrawnLine);

	const [isDrawing, setIsDrawing] = useAtom(drawingStore.isDrawingAtom);
	const lastPointRef = React.useRef<Point | null>(null);

	const isPen = mode === 'drawing' && subMode === 'pen'

	const { stageRef } = useBoardContext();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0 || !isPen) {
			return;
		}

		const position = event.target.getStage()?.getRelativePointerPosition();

		if (position) {
			setDrawingPoints([position.x, position.y]);
			setIsDrawing(true);
		}
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		if (!isDrawing) {
			return;
		}

		const position = stageRef.current?.getRelativePointerPosition();

		if (!position) {
			return;
		}

		setDrawingPoints(prev => {
			if (event.shiftKey || isMetaKey(event)) {
				const newPoints = [...prev];

				if (newPoints.length === 2) {
					newPoints.push(newPoints[0], newPoints[1]);
				}

				const snapThreshold = getSnapThreshold(zoom) * 4;
				const startX = newPoints[newPoints.length - 4];
				const startY = newPoints[newPoints.length - 3];
				const diffX = Math.abs(position.x - startX);
				const diffY = Math.abs(position.y - startY);
				const snappedX = diffX < snapThreshold ? startX : position.x;
				const snappedY = diffY < snapThreshold ? startY : position.y;

				newPoints[newPoints.length - 2] = snappedX;
				newPoints[newPoints.length - 1] = snappedY;

				lastPointRef.current = { x: snappedX, y: snappedY };

				return newPoints;
			}

			return [...prev, position.x, position.y];
		});
	});

	const handlePointerUp = useStableCallback(() => {
		if (isDrawing) {
			if (drawingPoints.length > 0) {
				const newPoints = [...drawingPoints];

				if (newPoints.length === 2) {
					newPoints.push(newPoints[0], newPoints[1]);
				}

				const simplified = simplifyPath(newPoints, 1 / zoom);

				createDrawnLine([simplified]);
			}

			setDrawingPoints([]);
			setIsDrawing(false);
			lastPointRef.current = null;
		}
	});

	const handleKeyUp = useStableCallback((event: KeyboardEvent) => {
		if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Meta') {
			const lastPoint = lastPointRef.current;

			if (lastPoint) {
				setDrawingPoints(prev => [...prev, lastPoint.x, lastPoint.y, lastPoint.x, lastPoint.y]);
				lastPointRef.current = null;
			}
		}
	});

	React.useEffect(() => {
		if (isDrawing && !isPen) {
			setIsDrawing(false);
			setDrawingPoints([]);
			lastPointRef.current = null;
		}
	}, [isPen, isDrawing]);

	React.useEffect(() => {
		if (isDrawing) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);
			document.addEventListener('keyup', handleKeyUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
				document.removeEventListener('keyup', handleKeyUp);
			};
		}
	}, [isDrawing, handlePointerMove, handlePointerUp]);

	return { handleDrawingPointerDown: handlePointerDown };
}

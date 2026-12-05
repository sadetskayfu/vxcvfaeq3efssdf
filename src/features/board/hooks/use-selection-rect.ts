import * as React from 'react';
import { useAtomValue, useSetAtom, useStore } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../board-context';
import { marqueeSelect } from '../modules/hierarchy';
import { boardStore } from '../store/board';
import { nodesStore } from '../store/nodes';
import { selectionStore } from '../store/selection';
import { hasMinDragDistance } from '../utils/geometry/has-min-drag-distance';
import type { NodeType } from '../model/nodes';
import type { Position } from '../types';

export function useSelectionRect() {
	const store = useStore();
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const setSelectionRect = useSetAtom(selectionStore.selectionRectAtom);
	const setCandidateNodeIds = useSetAtom(selectionStore.candidateNodeIdsAtom);
	const setIsSelecting = useSetAtom(selectionStore.isSelectingAtom);
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);

	const { stageRef, invertPointToStage } = useBoardContext();

	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const startWorldPositionRef = React.useRef<Position | null>(null);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			!stageRef.current ||
			store.get(boardStore.boardModeAtom) !== 'selection' ||
			event.evt.button !== 0
		) {
			return;
		}

		if (event.target !== stageRef.current && (event.target.name() as NodeType) !== 'frame') {
			return;
		}

		const position = stageRef.current.getPointerPosition();

		if (position) {
			startWorldPositionRef.current = stageRef.current.getRelativePointerPosition();

			setSelectionRect({
				x1: position.x,
				x2: position.x,
				y1: position.y,
				y2: position.y,
			});
			setHasPointerDown(true);
		}
	});

	const handlePointerMove = useStableCallback((event: MouseEvent) => {
		const selectionRect = store.get(selectionStore.selectionRectAtom);

		if (!hasPointerDown || !selectionRect) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();
		const startWorldPosition = startWorldPositionRef.current;

		if (!position || !startWorldPosition) {
			return;
		}

		if (!store.get(selectionStore.isSelectingAtom)) {
			if (
				hasMinDragDistance(
					{ x: selectionRect.x1, y: selectionRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setSelectionRect({
					...selectionRect,
					x2: position.x,
					y2: position.y,
				});
				setIsSelecting(true);

				if (!event.ctrlKey && !event.shiftKey) {
					clearSelectedNodes();
				}
			}

			return;
		}

		const newSelectionRect = { ...selectionRect, x2: position.x, y2: position.y };

		setSelectionRect(newSelectionRect);

		const startPoint = invertPointToStage({
			x: Math.min(newSelectionRect.x1, newSelectionRect.x2),
			y: Math.min(newSelectionRect.y1, newSelectionRect.y2),
		});
		const endPoint = invertPointToStage({
			x: Math.max(newSelectionRect.x1, newSelectionRect.x2),
			y: Math.max(newSelectionRect.y1, newSelectionRect.y2),
		});

		const candidateIds = marqueeSelect(
			store.get(nodesStore.nodeTreeAtom),
			{ x0: startPoint.x, y0: startPoint.y, x1: endPoint.x, y1: endPoint.y },
			startWorldPosition
		);

		setCandidateNodeIds(
			new Set(
				event.ctrlKey || event.shiftKey
					? [...store.get(nodesStore.selectedNodeIdsAtom), ...candidateIds]
					: candidateIds
			)
		);
	});

	const handlePointerUp = useStableCallback((event: PointerEvent) => {
		if (!hasPointerDown) {
			return;
		}

		const candidateNodeIds = store.get(selectionStore.candidateNodeIdsAtom);

		if (store.get(selectionStore.isSelectingAtom) && candidateNodeIds.size > 0) {
			selectNodes(candidateNodeIds, event.ctrlKey || event.shiftKey ? 'add' : 'replace');
			setCandidateNodeIds(new Set());
		}

		startWorldPositionRef.current = null;
		setSelectionRect(null);
		setIsSelecting(false);
		setHasPointerDown(false);
	});

	React.useEffect(() => {
		if (hasPointerDown && boardMode !== 'selection') {
			startWorldPositionRef.current = null;
			setSelectionRect(null);
			setHasPointerDown(false);
			setIsSelecting(false);
		}
	}, [boardMode, hasPointerDown]);

	React.useEffect(() => {
		if (hasPointerDown) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
			};
		}
	}, [hasPointerDown, handlePointerMove, handlePointerUp]);

	return {
		handleSelectionRectPointerDown: handlePointerDown,
	};
}

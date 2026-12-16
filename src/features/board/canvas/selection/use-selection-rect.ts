import * as React from 'react';
import { useAtomValue, useSetAtom, useStore } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { isLeftClick } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { isMultiSelectionModifer } from '../../board-shortcuts';
import { marqueeSelect } from '../../modules/tree';
import { boardStore } from '../../store/board';
import { nodesStore } from '../../store/nodes';
import { selectionStore } from '../../store/selection';
import { hasMinDragDistance } from '../../utils/geometry';
import { findRootAncestor, isContainerNode } from '../../utils/nodes';
import type { Position } from '../../types';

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
	const oldSelectedNodeIdsRef = React.useRef<Set<string> | null>(null);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			!isLeftClick(event.evt) ||
			!stageRef.current ||
			store.get(boardStore.boardModeAtom) !== 'selection'
		) {
			return;
		}

		const node = findRootAncestor(event.target);

		if (
			event.target !== stageRef.current &&
			!(
				isContainerNode(node) &&
				store.get(nodesStore.isContainsKids(node.id())) &&
				!store.get(nodesStore.isNodeSelected(node.id()))
			)
		) {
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

				if (isMultiSelectionModifer(event)) {
					const selectedNodeIds = store.get(nodesStore.selectedNodeIdsAtom);

					if (selectedNodeIds.size > 0) {
						oldSelectedNodeIdsRef.current = new Set(selectedNodeIds);
					}
				}

				clearSelectedNodes();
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
			{ minX: startPoint.x, minY: startPoint.y, maxX: endPoint.x, maxY: endPoint.y },
			startWorldPosition
		);

		const selectedNodeIds = oldSelectedNodeIdsRef.current;

		const withSelected = new Set(
			selectedNodeIds !== null ? [...selectedNodeIds, ...candidateIds] : candidateIds
		);

		const tree = store.get(nodesStore.nodeTreeAtom);

		const toRemove: string[] = [];

		withSelected.forEach(id => {
			if (tree.ancestors(id).some(a => withSelected.has(a))) {
				toRemove.push(id);
			}
		});

		toRemove.forEach(id => withSelected.delete(id));

		setCandidateNodeIds(withSelected);
	});

	const handlePointerUp = useStableCallback(() => {
		if (!hasPointerDown) {
			return;
		}

		const candidateNodeIds = store.get(selectionStore.candidateNodeIdsAtom);

		if (candidateNodeIds.size > 0) {
			selectNodes(candidateNodeIds, 'replace');
			setCandidateNodeIds(new Set());
		}

		startWorldPositionRef.current = null;
		oldSelectedNodeIdsRef.current = null;
		setSelectionRect(null);
		setIsSelecting(false);
		setHasPointerDown(false);
	});

	React.useEffect(() => {
		if (hasPointerDown && boardMode !== 'selection') {
			startWorldPositionRef.current = null;
			oldSelectedNodeIdsRef.current = null;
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

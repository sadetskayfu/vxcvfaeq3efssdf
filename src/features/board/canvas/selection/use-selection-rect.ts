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
import type { Position, Rect2 } from '../../types';

export function useSelectionRect() {
	const store = useStore();
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const setSelectionRect = useSetAtom(selectionStore.selectionRectAtom);
	const setCandidateNodeIds = useSetAtom(selectionStore.candidateNodeIdsAtom);
	const setIsSelecting = useSetAtom(selectionStore.isSelectingAtom);
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);
	const clearCandidateNodes = useSetAtom(selectionStore.clearCandidateNodes)

	const { stageRef, invertPointToStage } = useBoardContext();

	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const startViewportPositionRef = React.useRef<Position | null>(null);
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

		const isStage = event.target === stageRef.current
		const isContainer = isContainerNode(node) && store.get(nodesStore.isContainsKids(node.id())) && !store.get(nodesStore.isNodeSelected(node.id()))

		if (!isStage && !isContainer) {
			return
		}

		const viewportPosition = stageRef.current.getPointerPosition();

		if (viewportPosition) {
			startViewportPositionRef.current = viewportPosition;

			setHasPointerDown(true);
		}
	});

	const handlePointerMove = useStableCallback((event: MouseEvent) => {
		if (!hasPointerDown) {
			return;
		}

		const startViewportPosition = startViewportPositionRef.current;
		const viewportPosition = stageRef.current?.getPointerPosition();

		if (!viewportPosition || !startViewportPosition) {
			return;
		}

		let isDrag = true;

		if (!store.get(selectionStore.isSelectingAtom)) {
			isDrag = false;

			if (hasMinDragDistance(startViewportPosition, viewportPosition)) {
				setIsSelecting(true);
				isDrag = true;

				if (isMultiSelectionModifer(event)) {
					const selectedNodeIds = store.get(nodesStore.selectedNodeIdsAtom);

					if (selectedNodeIds.size > 0) {
						oldSelectedNodeIdsRef.current = new Set(selectedNodeIds);
						clearSelectedNodes();
					}
				}
			}
		}

		if (!isDrag) {
			return;
		}

		if (
			!isMultiSelectionModifer(event) &&
			oldSelectedNodeIdsRef.current?.size
		) {
			oldSelectedNodeIdsRef.current = null
		}

		const selectionRect: Rect2 = {
			x1: startViewportPosition.x,
			y1: startViewportPosition.y,
			x2: viewportPosition.x,
			y2: viewportPosition.y,
		};

		const startPoint = invertPointToStage({
			x: Math.min(selectionRect.x1, selectionRect.x2),
			y: Math.min(selectionRect.y1, selectionRect.y2),
		});
		const endPoint = invertPointToStage({
			x: Math.max(selectionRect.x1, selectionRect.x2),
			y: Math.max(selectionRect.y1, selectionRect.y2),
		});

		const candidateIds = marqueeSelect(
			store.get(nodesStore.nodeTreeAtom),
			{ minX: startPoint.x, minY: startPoint.y, maxX: endPoint.x, maxY: endPoint.y },
			startPoint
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
		setSelectionRect(selectionRect);
	});

	const finishSelection = useStableCallback((shouldCommit: boolean) => {
		if (hasPointerDown) {
			startViewportPositionRef.current = null;
			oldSelectedNodeIdsRef.current = null;
			setSelectionRect(null);
			setHasPointerDown(false);
			setIsSelecting(false);

			if (shouldCommit) {
				const candidateNodeIds = store.get(selectionStore.candidateNodeIdsAtom);

				if (candidateNodeIds.size > 0) {
					selectNodes(candidateNodeIds, 'replace');
				}
			}

			clearCandidateNodes()
		}
	})

	const handlePointerUp = useStableCallback(() => {
		finishSelection(true)
	});

	React.useEffect(() => {
		if (boardMode !== 'selection') {
			finishSelection(false)
		}
	}, [boardMode]);

	React.useEffect(() => {
		const onCancel = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				event.stopImmediatePropagation();

				finishSelection(false)
			}
		}

		if (hasPointerDown) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);
			document.addEventListener('keydown', onCancel, { capture: true })

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
				document.removeEventListener('keydown', onCancel, { capture: true })
			};
		}
	}, [hasPointerDown, handlePointerMove, handlePointerUp, finishSelection]);

	return {
		handleSelectionRectPointerDown: handlePointerDown,
	};
}

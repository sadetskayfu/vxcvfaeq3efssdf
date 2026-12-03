import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useWindowSize } from '@/shared/lib/window-size';
import { useBoardContext } from '../board-context';
import { boardStore } from '../store/board';
import { nodeSelectionStore } from '../store/node-selection';
import { nodesStore } from '../store/nodes';
import { isLineIntersectsRect, isRectContainsRect, isRectsIntersect } from '../utils/geometry';
import { hasMinDragDistance } from '../utils/has-min-drag-distance';
import { isKonvaLine } from '../utils/konva-nodes';
import { getNodeRect } from '../utils/nodes';
import type { NodeType } from '../model/nodes';
import type { Rect } from '../types';

export function useSelectionRect() {
	const nodes = useAtomValue(nodesStore.nodesAtom);
	const boardMode = useAtomValue(boardStore.boardModeAtom);

	const [isSelecting, setIsSelecting] = useAtom(nodeSelectionStore.isSelectingAtom);
	const [selectionRect, setSelectionRect] = useAtom(nodeSelectionStore.selectionRectAtom);
	const [candidateNodeIds, setCandidateNodeIds] = useAtom(nodeSelectionStore.candidateNodeIdsAtom);

	const selectedNodeIds = useAtomValue(nodesStore.selectedNodeIdsAtom);
	const selectNodes = useSetAtom(nodesStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodesStore.clearSelectedNodes);

	const { nodeRefs, stageRef, invertRectToStage } = useBoardContext();
	const { windowWidth, windowHeight } = useWindowSize();

	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const nodeIdsInViewportRef = React.useRef<Set<string> | null>(null);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (!stageRef.current || boardMode !== 'selection' || event.evt.button !== 0) {
			return;
		}

		if (event.target !== stageRef.current && (event.target.name() as NodeType) !== 'frame') {
			return;
		}

		const position = stageRef.current.getPointerPosition();

		if (position) {
			const nodeIdsInViewport: Set<string> = new Set();
			const viewportRect: Rect = { x: 0, y: 0, width: windowWidth, height: windowHeight };

			nodes.forEach(node => {
				const nodeRef = nodeRefs.current.get(node.id);

				if (!nodeRef) {
					return;
				}

				const rect = getNodeRect(nodeRef, 'viewport');

				if (!rect) {
					return;
				}

				if (isRectsIntersect(viewportRect, rect)) {
					nodeIdsInViewport.add(node.id);
				}
			});

			nodeIdsInViewportRef.current = nodeIdsInViewport;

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
		if (!handlePointerDown || !selectionRect) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		if (!isSelecting) {
			if (
				hasMinDragDistance(
					{ x: selectionRect.x1, y: selectionRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setSelectionRect({ ...selectionRect, x2: position.x, y2: position.y });
				setIsSelecting(true);

				if (!event.ctrlKey && !event.shiftKey) {
					clearSelectedNodes();
				}
			}

			return;
		}

		const newSelectionRect = { ...selectionRect, x2: position.x, y2: position.y };
		const nodeIdsInViewport = nodeIdsInViewportRef.current;

		setSelectionRect(newSelectionRect);

		if (nodeIdsInViewport && nodeIdsInViewport.size > 0) {
			const selectionBox: Rect = {
				x: Math.min(newSelectionRect.x1, newSelectionRect.x2),
				y: Math.min(newSelectionRect.y1, newSelectionRect.y2),
				width: Math.abs(newSelectionRect.x2 - newSelectionRect.x1),
				height: Math.abs(newSelectionRect.y2 - newSelectionRect.y1),
			};

			const newCandidateNodeIds: Set<string> = new Set(
				event.ctrlKey || event.shiftKey ? selectedNodeIds : []
			);

			nodeIdsInViewport.forEach(nodeId => {
				const nodeRef = nodeRefs.current.get(nodeId);

				if (!nodeRef) {
					return;
				}

				const nodeType = nodeRef.name() as NodeType;

				let hasIntersects = false;

				if (nodeType === 'line') {
					if (isKonvaLine(nodeRef)) {
						const stageSelectionBox = invertRectToStage(selectionBox);

						if (
							isLineIntersectsRect(nodeRef.points(), {
								x1: stageSelectionBox.x,
								x2: stageSelectionBox.x + stageSelectionBox.width,
								y1: stageSelectionBox.y,
								y2: stageSelectionBox.y + stageSelectionBox.height,
							})
						) {
							hasIntersects = true;
						}
					}
				} else if (nodeType === 'frame') {
					const nodeRect = getNodeRect(nodeRef, 'viewport');

					if (nodeRect && isRectContainsRect(selectionBox, nodeRect)) {
						hasIntersects = true;
					}
				} else {
					const nodeRect = getNodeRect(nodeRef, 'viewport');

					if (nodeRect && isRectsIntersect(selectionBox, nodeRect)) {
						hasIntersects = true;
					}
				}

				if (hasIntersects) {
					newCandidateNodeIds.add(nodeId);
				}
			});

			setCandidateNodeIds(newCandidateNodeIds);
		}
	});

	const handlePointerUp = useStableCallback((event: PointerEvent) => {
		if (!handlePointerDown) {
			return;
		}

		if (isSelecting && candidateNodeIds.size > 0) {
			selectNodes(candidateNodeIds, event.ctrlKey || event.shiftKey ? 'add' : 'replace');
			setCandidateNodeIds(new Set());
		}

		nodeIdsInViewportRef.current = null;
		setSelectionRect(null);
		setHasPointerDown(false);
		setIsSelecting(false);
	});

	React.useEffect(() => {
		if (hasPointerDown && boardMode !== 'selection') {
			nodeIdsInViewportRef.current = null;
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

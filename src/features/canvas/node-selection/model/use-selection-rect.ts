import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { boardStore } from '../../board';
import { useCanvasContext } from '../../canvas-context';
import { hasMinDragDistance } from '../../helpers/has-min-drage-distance';
import { isLineNode } from '../../helpers/is-line-node';
import { lineIntersectsRect } from '../../helpers/line-intersects-rect';
import { nodesStore } from '../../nodes';
import { nodeSelectionStore } from './store';
import type { Rect, SelectionRect } from '../../types';

export function useSelectionRect() {
	const isSelectionRef = React.useRef<boolean>(false);
	const [isRealSelection, setIsRealSelection] = useAtom(nodeSelectionStore.isSelectionAtom);
	const [mode] = useAtom(boardStore.modeAtom);
	const [selectionRect, setSelectionRect] = useAtom(nodeSelectionStore.selectionRectAtom);
	const [nodes] = useAtom(nodesStore.nodesAtom);
	const [candidateNodeIds, setCandidateNodeIds] = useAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);

	const { nodeRefs, invertPointToStage } = useCanvasContext();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			event.target !== event.target.getStage() ||
			mode !== 'selection' ||
			event.evt.button !== 0
		) {
			return;
		}

		const position = event.target.getStage().getPointerPosition();

		if (position) {
			isSelectionRef.current = true;
			setSelectionRect({
				x1: position.x,
				x2: position.x,
				y1: position.y,
				y2: position.y,
			});
		}
	});

	const handlePointerMove = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (!isSelectionRef.current || !selectionRect) {
			return;
		}

		const position = event.target.getStage()?.getPointerPosition();

		if (!position) {
			return;
		}

		if (!isRealSelection) {
			if (
				hasMinDragDistance(
					{ x: selectionRect.x1, y: selectionRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setSelectionRect({ ...selectionRect, x2: position.x, y2: position.y });
				setIsRealSelection(true);
			}

			return;
		}

		const newSelectionRect = { ...selectionRect, x2: position.x, y2: position.y };

		const newCandidateNodeIds: Set<string> = new Set(
			event.evt.ctrlKey || event.evt.shiftKey ? selectedNodeIds : []
		);

		nodes.forEach(node => {
			const nodeRef = nodeRefs.current.get(node.id);

			if (!nodeRef) {
				return;
			}

			if (isLineNode(node)) {
				const { x: x1, y: y1 } = invertPointToStage({
					x: newSelectionRect.x1,
					y: newSelectionRect.y1,
				});
				const { x: x2, y: y2 } = invertPointToStage({
					x: newSelectionRect.x2,
					y: newSelectionRect.y2,
				});

				const box: SelectionRect = {
					x1: Math.min(x1, x2),
					x2: Math.max(x1, x2),
					y1: Math.min(y1, y2),
					y2: Math.max(y1, y2),
				};

				if (lineIntersectsRect(node.points.flatMap(point => [point.x, point.y]), box)) {
					newCandidateNodeIds.add(node.id);
				}
			} else if (node.type === 'DrawnLine') {
				const transform = nodeRef.getAbsoluteTransform().copy().invert();
				const { x: x1, y: y1 } = transform.point({
					x: newSelectionRect.x1,
					y: newSelectionRect.y1,
				});
				const { x: x2, y: y2 } = transform.point({
					x: newSelectionRect.x2,
					y: newSelectionRect.y2,
				});

				const box: SelectionRect = {
					x1: Math.min(x1, x2),
					x2: Math.max(x1, x2),
					y1: Math.min(y1, y2),
					y2: Math.max(y1, y2),
				};

				for (const points of node.points) {
					if (lineIntersectsRect(points, box)) {
						newCandidateNodeIds.add(node.id);
						break;
					}
				}
			} else {
				const box: Rect = {
					x: Math.min(newSelectionRect.x1, newSelectionRect.x2),
					y: Math.min(newSelectionRect.y1, newSelectionRect.y2),
					width: Math.abs(newSelectionRect.x2 - newSelectionRect.x1),
					height: Math.abs(newSelectionRect.y2 - newSelectionRect.y1),
				};

				if (Konva.Util.haveIntersection(box, nodeRef.getClientRect())) {
					newCandidateNodeIds.add(node.id);
				}
			}
		});

		setCandidateNodeIds(newCandidateNodeIds);
		setSelectionRect(newSelectionRect);
	});

	const handlePointerUp = useStableCallback((event: PointerEvent) => {
		if (!isSelectionRef.current) {
			return;
		}

		if (isRealSelection && candidateNodeIds.size > 0) {
			selectNodes(
				Array.from(candidateNodeIds),
				event.ctrlKey || event.shiftKey ? 'add' : 'replace'
			);
			setCandidateNodeIds(new Set());
		}

		isSelectionRef.current = false;
		setSelectionRect(null);
		setIsRealSelection(false);
	});

	React.useEffect(() => {
		document.addEventListener('pointerup', handlePointerUp);

		return () => {
			document.removeEventListener('pointerup', handlePointerUp);
		};
	}, [handlePointerUp]);

	return {
		handleSelectionRectPointerDown: handlePointerDown,
		handleSelectionRectPointerMove: handlePointerMove,
	};
}

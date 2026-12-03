import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { isEqual } from 'lodash';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { roundTo } from '@/shared/utils';
import { useBoardContext } from '../../board-context';
import { ROUNDING_DECIMALS } from '../../constants';
import { nodesStore } from '../../store/nodes';
import { isKonvaLine } from '../../utils/konva-nodes';
import { isLineNode } from '../../utils/nodes';
import type { LineNodePoint } from '../../model/nodes';
import type Konva from 'konva';
import type { ArrowConfig } from 'konva/lib/shapes/Arrow';
import type { NodeConfig } from 'konva/lib/Node';
import { useBoardHandlersContext } from '../../board-handlers-context';

export function useTransformerDrag() {
	const nodes = useAtomValue(nodesStore.nodesAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodesDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const [nodeIdsWhileDragging, setNodeIdsWhileDragging] = useAtom(nodesStore.nodeIdsWhileDraggingAtom);
	const isDraggingRef = React.useRef(false);

	const { transformerRef, nodeSelectionOverlayRefs } = useBoardContext();
	const { snappingController } = useBoardHandlersContext()

	const stopKonvaDrag = () => {
		if (isDraggingRef.current) {
			console.log('useTransformerDrag: stopKonvaDrag')

			const transformer = transformerRef.current;

			if (transformer) {
				transformer.nodes().forEach(node => {
					if (node.isDragging()) {
						node.stopDrag();
					}
				});

				if (transformer.isDragging()) {
					transformer.stopDrag();
				}
			}
		}
	};

	const onDragCancel = useStableCallback(() => {
		setTimeout(() => {
			stopKonvaDrag();
		}, 0)
	});

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('useTransformerDrag: handleDragStart[start]');

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const nodeIds = new Set<string>();

		transformer.nodes().forEach(node => {
			const id = node.id();

			nodeIds.add(id);
		});

		snappingController.drag.start([...nodeIds], event.evt)

		const syncOverlays = () => {
			transformer.nodes().forEach(node => {
				const overlayRef = nodeSelectionOverlayRefs.current.get(node.id());

				overlayRef?.absolutePosition(node.absolutePosition());
			});
		};

		setNodeIdsWhileDragging(nodeIds);
		setIsNodesDragging(true);
		queueMicrotask(() => {
			syncOverlays()
		});

		isDraggingRef.current = true;
		window.addEventListener('pointerup', onDragCancel);
		window.addEventListener('pointercancel', onDragCancel);

		console.log('useTransformerDrag: handleDragStart[finish]');
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('useTransformerDrag: handleDragMove[start]');

		if (!isDraggingRef.current) {
			return;
		}

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		snappingController.drag.move([...nodeIdsWhileDragging], event.evt)

		transformer.nodes().forEach(node => {
			const overlayRef = nodeSelectionOverlayRefs.current.get(node.id());
			const position = node.absolutePosition();

			overlayRef?.absolutePosition(position);
		});

		console.log('useTransformerDrag: handleDragMove[finish]');
	});

	const handleDragEnd = useStableCallback(() => {
		console.log('useTransformerDrag: handleDragEnd[start]');
		
		if (!isDraggingRef.current) {
			return;
		}

		snappingController.drag.end()
		setNodeIdsWhileDragging(new Set());
		setIsNodesDragging(false);
		isDraggingRef.current = false;
		window.removeEventListener('pointerup', onDragCancel);
		window.removeEventListener('pointercancel', onDragCancel);

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const nodeRefs: Record<string, Konva.Node> = {};

		transformer.nodes().forEach(node => {
			nodeRefs[node.id()] = node;
		});

		let hasChanged: boolean = false;

		const updatedNodes = nodes.map(node => {
			const nodeRef = nodeRefs[node.id];

			if (!nodeRef) {
				return node;
			}

			const overlayRef = nodeSelectionOverlayRefs.current.get(node.id);
			const x = nodeRef.x();
			const y = nodeRef.y();

			if (isLineNode(node)) {
				const oldPoints = node.points;
				const newPoints: LineNodePoint[] = oldPoints.map(point => ({
					...point,
					x: roundTo(point.x + x, ROUNDING_DECIMALS),
					y: roundTo(point.y + y, ROUNDING_DECIMALS),
				}));

				const newAttrs: ArrowConfig = {
					x: 0,
					y: 0,
					points: newPoints.flatMap(point => [point.x, point.y])
				}

				if (isKonvaLine(nodeRef)) {
					nodeRef.setAttrs(newAttrs);
				}

				if (isKonvaLine(overlayRef)) {
					overlayRef.setAttrs(newAttrs);
				}

				if (isEqual(oldPoints, newPoints)) {
					return node;
				}

				hasChanged = true;

				return { ...node, points: newPoints };
			} else {
				const newX = roundTo(x, ROUNDING_DECIMALS);
				const newY = roundTo(y, ROUNDING_DECIMALS);

				const newAttrs: NodeConfig = {
					x: newX,
					y: newY
				}

				nodeRef.setAttrs(newAttrs);
				overlayRef?.setAttrs(newAttrs);

				if (node.x === newX && node.y === newY) {
					return node;
				}

				hasChanged = true;

				return { ...node, x: newX, y: newY };
			}
		});

		if (hasChanged) {
			updateNodes({ nodes: updatedNodes, historyDelay: 0 });
		}

		console.log('useTransformerDrag: handleDragEnd[finish]');
	});

	return { handleDragStart, handleDragMove, handleDragEnd };
}

import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { isEqual } from 'lodash';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { useBoardHandlersContext } from '../../board-handlers-context';
import { dropNodes, Tree } from '../../modules/tree';
import { nodesStore } from '../../store/nodes';
import { transformerStore } from '../../store/transformer';
import {
	getKonvaLine,
	isKonvaLine,
	isLineNode,
	nodeTreeOptions,
	translateNode,
} from '../../utils/nodes';
import type { MyNode } from '../../model/nodes';
import type Konva from 'konva';
import { boardStore } from '../../store/board';
import { round, roundPoint } from '../../utils/geometry';

export function useTransformerDrag() {
	const store = useStore();
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodesDragging = useSetAtom(transformerStore.isNodesDraggingAtom);
	const setNodeIdsWhileDragging = useSetAtom(transformerStore.nodeIdsWhileDraggingAtom);
	const isDraggingRef = React.useRef(false);

	const { transformerRef, stageRef, nodeSelectionOverlayRefs } = useBoardContext();
	const { snappingController } = useBoardHandlersContext();

	const pointerWorld = () => stageRef.current?.getRelativePointerPosition() ?? { x: 0, y: 0 };

	const stopKonvaDrag = () => {
		if (isDraggingRef.current) {
			console.log('useTransformerDrag: stopKonvaDrag');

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
		}, 0);
	});

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		console.log('useTransformerDrag: handleDragStart[start]');

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		snappingController.init();

		const nodeIds = new Set<string>();

		transformer.nodes().forEach(node => {
			const id = node.id();

			nodeIds.add(id);
		});

		snappingController.drag.start([...nodeIds], event.evt);

		const syncOverlays = () => {
			transformer.nodes().forEach(node => {
				const overlayRef = nodeSelectionOverlayRefs.current.get(node.id());

				overlayRef?.absolutePosition(node.absolutePosition());
			});
		};

		setNodeIdsWhileDragging(nodeIds);
		setIsNodesDragging(true);
		queueMicrotask(() => {
			syncOverlays();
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

		const nodeIdsWhileDragging = store.get(transformerStore.nodeIdsWhileDraggingAtom);

		snappingController.drag.move([...nodeIdsWhileDragging], event.evt);
		store.set(transformerStore.updateDropTarget, [...nodeIdsWhileDragging], pointerWorld());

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

		snappingController.drag.end();
		setNodeIdsWhileDragging(new Set());
		setIsNodesDragging(false);
		isDraggingRef.current = false;
		window.removeEventListener('pointerup', onDragCancel);
		window.removeEventListener('pointercancel', onDragCancel);

		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const { snapToPixel } = store.get(boardStore.boardSettingsAtom)
		const nodeRefs: Map<string, Konva.Node> = new Map();

		transformer.nodes().forEach(node => {
			nodeRefs.set(node.id(), node);
		});

		let hasChanged = false;

		const updatedNodes = store.get(nodesStore.nodesAtom).map(node => {
			const nodeRef = nodeRefs.get(node.id);

			if (!nodeRef) {
				return node;
			}

			const overlayRef = nodeSelectionOverlayRefs.current.get(node.id);
			const x = nodeRef.x();
			const y = nodeRef.y();

			if (isLineNode(node)) {
				const newPoints = node.points.map(p => roundPoint({ x: p.x + x, y: p.y + y }, snapToPixel));
				const flatPoints = newPoints.flatMap(p => [p.x, p.y]);

				const lineRef = getKonvaLine(nodeRef);

				lineRef?.points(flatPoints);
				nodeRef.setAttrs({ x: 0, y: 0 });

				if (isKonvaLine(overlayRef)) {
					overlayRef.points(flatPoints);
					overlayRef.absolutePosition(nodeRef.absolutePosition());
				}

				if (isEqual(node.points, newPoints)) {
					return node;
				}

				hasChanged = true;

				return { ...node, points: newPoints };
			}

			const newX = round(x, snapToPixel);
			const newY = round(y, snapToPixel);

			nodeRef.setAttrs({ x: newX, y: newY });
			overlayRef?.absolutePosition(nodeRef.absolutePosition());

			if (node.x === newX && node.y === newY) {
				return node;
			}

			hasChanged = true;

			return { ...node, x: newX, y: newY };
		});

		const nodesAfterDrop = dropNodes(
			new Tree<MyNode>(updatedNodes, nodeTreeOptions),
			[...nodeRefs.keys()],
			pointerWorld(),
			translateNode,
			snapToPixel,
		) as MyNode[];

		if (updatedNodes !== nodesAfterDrop || hasChanged) {
			updateNodes({ nodes: nodesAfterDrop, historyDelay: 0 });
		}

		store.set(transformerStore.dropTargetIdAtom, null);

		console.log('useTransformerDrag: handleDragEnd[finish]');
	});

	return { handleDragStart, handleDragMove, handleDragEnd };
}

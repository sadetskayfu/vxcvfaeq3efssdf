import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Arrow, Ellipse, Line, Rect } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../canvas-context';
import { isLineNode } from '../helpers/is-line-node';
import { nodeDraggingStore } from '../model/node-dragging';
import { nodeManagerStore } from '../model/node-manager';
import { nodeSelectionStore } from '../model/node-selection';
import type Konva from 'konva';

export const NodeList = React.memo(function NodeList() {
	const [nodes] = useAtom(nodeManagerStore.nodesAtom);
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const { setNodeRef, selectionOverlayRefs } = useCanvasContext();
	const setIsNodeDragging = useSetAtom(nodeDraggingStore.isNodesDraggingAtom);
	const selecteNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodeManagerStore.updateNodes);
	const setCandidateNodeIds = useSetAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(nodeSelectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const isDraggingRef = React.useRef<boolean>(false)

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const node = event.target
		const id = node.id()

		const isSoloLineNodeSelected = selectedNodeIds.size === 1 && selectedNodeIds.has(id) && isLineNode(node)

		if (selectedNodeIds.has(id) && !isSoloLineNodeSelected) {
			return;
		}

		if (!isSoloLineNodeSelected) {
			clearSelectedNodes();
			setCandidateNodeIds(new Set([id]));
		}

		setIsNodeDragging(true);
		isDraggingRef.current = true
		console.log('Node drag start')
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		if (!isDraggingRef.current) {
			return
		}

		const node = event.target;

		const overlay = selectionOverlayRefs.current.get(node.id());

		if (overlay) {
			overlay.x(node.x());
			overlay.y(node.y());
		}

		console.log('Node drag move')
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		if (!isDraggingRef.current) {
			return;
		}

		const node = event.target;
		const id = node.id();
		const overlay = selectionOverlayRefs.current.get(id);
		const x = node.x();
		const y = node.y();

		let updated = {};

		if (isLineNode(node)) {
			const points = node.points();
			const newPoints: number[] = [];

			for (let i = 0; i < points.length; i += 2) {
				newPoints.push(points[i] + x, points[i + 1] + y);
			}

			node.x(0);
			node.y(0);
			overlay?.x(0);
			overlay?.y(0);

			updated = { points: newPoints };
		} else {
			overlay?.x(0);
			overlay?.y(0);

			updated = { x, y };
		}

		updateNodes(prevNodes =>
			prevNodes.map(prevNode => {
				if (prevNode.id === id) {
					return { ...prevNode, ...updated };
				}
				return prevNode;
			})
		);

		clearCandidateNodes();
		setIsNodeDragging(false);
		isDraggingRef.current = false
		console.log('Node drag end')
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 0) {
			const nodeId = event.target.id();

			if (nodeId) {
				selecteNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
			}
		}
	});

	return (
		<React.Fragment>
			{nodes.map(node => {
				const commonProps = {
					id: node.id,
					name: node.type,
					draggable: true,
					onPointerClick: handleClick,
					onDragStart: handleDragStart,
					onDragMove: handleDragMove,
					onDragEnd: handleDragEnd,
				};

				switch (node.type) {
					case 'Rectangle':
						return (
							<Rect
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								{...commonProps}
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
								rotation={node.rotation}
								skewX={node.skewX}
								skewY={node.skewY}
								stroke="gray"
								strokeWidth={1}
								cornerRadius={node.cornerRadius}
							/>
						);
					case 'Ellipse':
						return (
							<Ellipse
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								{...commonProps}
								x={node.x}
								y={node.y}
								radiusX={node.radiusX}
								radiusY={node.radiusY}
								rotation={node.rotation}
								skewX={node.skewX}
								skewY={node.skewY}
								stroke="gray"
								strokeWidth={1}
							/>
						);
					case 'Line':
						return (
							<Line
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								{...commonProps}
								x={0}
								y={0}
								points={node.points}
								stroke="gray"
								strokeWidth={2}
								hitStrokeWidth={6}
							/>
						);
					case 'Arrow':
						return (
							<Arrow
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								{...commonProps}
								x={0}
								y={0}
								points={node.points}
								stroke="gray"
								fill="gray"
								strokeWidth={2}
								hitStrokeWidth={6}
							/>
						);
				}
			})}
		</React.Fragment>
	);
});

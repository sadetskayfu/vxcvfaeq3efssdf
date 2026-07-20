import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Arrow, Line } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../../canvas-context';
import { useGuidelines } from '../../guidlines';
import { isLineNode } from '../../helpers/is-line-node';
import { nodeSelectionStore } from '../../node-selection';
import { useSnappable } from '../../snappable';
import { nodesStore } from '../model';
import { Shape } from './shapes';
import type Konva from 'konva';

export const NodeList = React.memo(function NodeList() {
	const [nodes] = useAtom(nodesStore.nodesAtom);
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const [isTransformer] = useAtom(nodesStore.isTransformerAtom)
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const selecteNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const setCandidateNodeIds = useSetAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(nodeSelectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const { setNodeRef, selectionOverlayRefs } = useCanvasContext();
	const { applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const isDraggingRef = React.useRef<boolean>(false);

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const node = event.target;
		const id = node.id();

		if (selectedNodeIds.has(id) && isTransformer) {
			return
		}

		clearSelectedNodes()
		setCandidateNodeIds(new Set([id]))
		setTransformativeNodeIds(new Set([id]));
		setIsNodeDragging(true);
		isDraggingRef.current = true;

		console.log('Node: handleDragStart');
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		if (!isDraggingRef.current) {
			return;
		}

		const node = event.currentTarget;
		const id = node.id();
		const overlay = selectionOverlayRefs.current.get(id);

		const snappedPosition = applyRectSnap(node.absolutePosition(), node.getClientRect());

		node.absolutePosition(snappedPosition);

		if (overlay) {
			overlay.absolutePosition(snappedPosition);
		}

		updateGuidelines({ nodes: node });

		console.log('Node: handleDragMove');
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		if (!isDraggingRef.current) {
			return;
		}

		const node = event.currentTarget;
		const id = node.id();
		const pos = node.position();
		const overlay = selectionOverlayRefs.current.get(id);

		let updated = {};

		if (isLineNode(node)) {
			const points = node.points();
			const newPoints: number[] = [];

			for (let i = 0; i < points.length; i += 2) {
				newPoints.push(points[i] + pos.x, points[i + 1] + pos.y);
			}

			node.x(0);
			node.y(0);
			node.points(newPoints)
	
			if (isLineNode(overlay)) {
				overlay.x(0)
				overlay.y(0)
				overlay.points(newPoints)
			}

			updated = { points: newPoints };
		} else {
			overlay?.position(pos);

			updated = { x: pos.x, y: pos.y };
		}

		updateNodes(prev =>
			prev.map(node => {
				if (node.id === id) {
					return { ...node, ...updated };
				}
				return node;
			})
		);

		clearGuidelines();
		clearCandidateNodes();
		setTransformativeNodeIds(new Set());
		setIsNodeDragging(false);
		isDraggingRef.current = false;

		console.log('Node: handleDragEnd');
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 0) {
			const nodeId = event.currentTarget.id();

			console.log(event.target, event.currentTarget);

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
							<Shape.Rect
								key={node.id}
								id={node.id}
								onPointerClick={handleClick}
								onDragStart={handleDragStart}
								onDragMove={handleDragMove}
								onDragEnd={handleDragEnd}
							/>
						);
					case 'Ellipse':
						return (
							<Shape.Ellipse
								key={node.id}
								id={node.id}
								onPointerClick={handleClick}
								onDragStart={handleDragStart}
								onDragMove={handleDragMove}
								onDragEnd={handleDragEnd}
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
								lineCap="round"
								lineJoin="round"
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

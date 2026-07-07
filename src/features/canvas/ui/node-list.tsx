import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Arrow, Ellipse, Line, Rect } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../canvas-context';
import { isLineNode } from '../helpers/is-line-node';
import { nodeDraggingStore } from '../model/node-dragging';
import { nodeManagerStore, NodeType } from '../model/node-manager';
import { nodeSelectionStore } from '../model/node-selection';
import type Konva from 'konva';

export const NodeList = React.memo(function NodeList() {
	const [nodes] = useAtom(nodeManagerStore.nodesAtom);
	const [hasSelectedNodes] = useAtom(nodeSelectionStore.hasSelectedNodes);
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const { setNodeRef, selectionOverlayRefs } = useCanvasContext();
	const setIsNodeDragging = useSetAtom(nodeDraggingStore.isNodesDraggingAtom);
	const selecteNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodeManagerStore.updateNodes);
	const setCandidateNodeIds = useSetAtom(nodeSelectionStore.candidateNodeIdsAtom);
	const clearCandidateNodes = useSetAtom(nodeSelectionStore.clearCandidateNodes);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const handleDragStart = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const nodeId = event.target.id();

		if (!selectedNodeIds.has(nodeId)) {
			clearSelectedNodes();
			setCandidateNodeIds(new Set([nodeId]));
		}

		setIsNodeDragging(true);
	});

	const handleTransformStart = useStableCallback(() => {
		setIsNodeDragging(true);
	});

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const node = event.target
		const nodeId = node.id();
		const x = node.x()
		const y = node.y()
		const overlay = selectionOverlayRefs.current.get(nodeId);

		if (overlay) {
			overlay.x(x);
			overlay.y(y);
		}
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const node = event.target;
		const nodeId = node.id();
		const nodeType = node.name() as NodeType;
		const overlay = selectionOverlayRefs.current.get(nodeId);
		const x = node.x();
		const y = node.y();

		updateNodes(prev =>
			prev.map(prevNode => {
				if (prevNode.id !== nodeId) {
					return prevNode;
				}

				if (prevNode.type === 'arrow' || prevNode.type === 'line') {
					const newPoints = [];

					for (let i = 0; i < prevNode.points.length; i += 2) {
						newPoints.push(prevNode.points[i] + x, prevNode.points[i + 1] + y);
					}

					return {
						...prevNode,
						points: newPoints,
					};
				}

				return {
					...prevNode,
					x,
					y,
				};
			})
		);

		if (!hasSelectedNodes) {
			clearCandidateNodes();
		}

		if (isLineNode(nodeType)) {
			node.x(0);
			node.y(0);
			overlay?.x(0);
			overlay?.y(0);
		} else {
			overlay?.x(x);
			overlay?.y(y);
		}

		setIsNodeDragging(false);
	});

	const handleTransformMove = useStableCallback((event: Konva.KonvaEventObject<Event>) => {
		const node = event.target;
		const nodeId = node.id();
		const overlay = selectionOverlayRefs.current.get(nodeId);

		if (overlay) {
			overlay.x(node.x());
			overlay.y(node.y());
			overlay.scaleX(node.scaleX());
			overlay.scaleY(node.scaleY());
			overlay.skewX(node.skewX());
			overlay.skewY(node.skewY());
			overlay.rotation(node.rotation());
		}
	});

	const handleTransformEnd = useStableCallback((event: Konva.KonvaEventObject<Event>) => {
		const node = event.target;
		const nodeId = node.id();
		const nodeType = node.name() as NodeType;
		const overlay = selectionOverlayRefs.current.get(nodeId);
		const transform = node.getAbsoluteTransform();
		const layer = node.getLayer();
		const invertedLayerTransform = layer?.getAbsoluteTransform().copy().invert();
		const x = node.x();
		const y = node.y();
		const scaleX = node.scaleX();
		const scaleY = node.scaleY();
		const rotation = node.rotation();
		const skewX = node.skewX();
		const skewY = node.skewY();
		const width = node.width() * scaleX;
		const height = node.height() * scaleY;

		updateNodes(prev =>
			prev.map(prevNode => {
				if (prevNode.id !== nodeId) {
					return prevNode;
				}

				if (prevNode.type === 'arrow' || prevNode.type === 'line') {
					const points = [];
					console.log(x, y);

					for (let i = 0; i < prevNode.points.length; i += 2) {
						const globalPoint = transform.point({
							x: prevNode.points[i],
							y: prevNode.points[i + 1],
						});

						if (invertedLayerTransform) {
							const localPoint = invertedLayerTransform.point(globalPoint);
							points.push(localPoint.x, localPoint.y);
						} else {
							points.push(globalPoint.x, globalPoint.y);
						}
					}

					return { ...prevNode, points };
				}

				if (prevNode.type === 'ellipse') {
					return {
						...prevNode,
						x,
						y,
						rotation,
						skewX,
						skewY,
						radiusX: width / 2,
						radiusY: height / 2,
					};
				}

				return { ...prevNode, x, y, rotation, skewX, skewY, width, height };
			})
		);

		if (isLineNode(nodeType)) {
			node.x(0);
			node.y(0);
			node.scaleX(1);
			node.scaleY(1);
			node.skewX(0);
			node.skewY(0);
			node.rotation(0);

			if (overlay) {
				overlay.x(0);
				overlay.y(0);
				overlay.scaleX(1);
				overlay.scaleY(1);
				overlay.skewX(0);
				overlay.skewY(0);
				overlay.rotation(0);
			}
		} else {
			node.scaleX(1);
			node.scaleY(1);
			if (overlay) {
				overlay.scaleX(1);
				overlay.scaleY(1);
				overlay.x(x);
				overlay.y(y);
				overlay.width(width);
				overlay.height(height);
				overlay.rotation(rotation);
				overlay.skewX(skewX);
				overlay.skewY(skewY);
			}
		}

		setIsNodeDragging(false);
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<MouseEvent>) => {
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
					draggable: true,
					onClick: handleClick,
					onDragStart: handleDragStart,
					onDragMove: handleDragMove,
					onTransform: handleTransformMove,
					onDragEnd: handleDragEnd,
					onTransformStart: handleTransformStart,
					onTransformEnd: handleTransformEnd,
				};

				switch (node.type) {
					case 'rectangle':
						return (
							<Rect
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								name={node.type}
								{...commonProps}
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
								rotation={node.rotation}
								skewX={node.skewX}
								skewY={node.skewY}
								stroke='gray'
								strokeWidth={1}
								cornerRadius={node.cornerRadius}
							/>
						);
					case 'ellipse':
						return (
							<Ellipse
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								name={node.type}
								{...commonProps}
								x={node.x}
								y={node.y}
								radiusX={node.radiusX}
								radiusY={node.radiusY}
								rotation={node.rotation}
								skewX={node.skewX}
								skewY={node.skewY}
								stroke='gray'
								strokeWidth={1}
							/>
						);
					case 'line':
						return (
							<Line
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								name={node.type}
								{...commonProps}
								x={0}
								y={0}
								points={node.points}
								stroke="gray"
								strokeWidth={2}
								hitStrokeWidth={6}
							/>
						);
					case 'arrow':
						return (
							<Arrow
								key={node.id}
								ref={ref => setNodeRef(node.id, ref)}
								name={node.type}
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

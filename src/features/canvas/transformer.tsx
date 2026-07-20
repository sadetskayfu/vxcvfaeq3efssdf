import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { backgroundStore } from './background';
import { useCanvasContext } from './canvas-context';
import { useGuidelines } from './guidlines';
import { checkMinLineLength } from './helpers/check-min-line-length';
import { checkMinShapeSize } from './helpers/check-min-shape-size';
import { getRect } from './helpers/get-rect';
import { isEllipseNode } from './helpers/is-ellipse-node';
import { isGroupNode } from './helpers/is-group-node';
import { isLineNode } from './helpers/is-line-node';
import { isShapeNode } from './helpers/is-shape-node';
import { nodeSelectionStore } from './node-selection/model';
import { nodesStore } from './nodes';
import { useSnappable } from './snappable';
import type Konva from 'konva';

export const Transformer = React.memo(() => {
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const setIsNodeTransformating = useSetAtom(nodesStore.isNodesTransformatingAtom);
	const setIsTransformer = useSetAtom(nodesStore.isTransformerAtom);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const setTransformativeNodesSize = useSetAtom(nodesStore.transformativeNodesSizeAtom);
	const setTransformerRect = useSetAtom(nodesStore.transformerRectAtom);

	const { stageRef, transformerRef, nodeRefs, selectionOverlayRefs, getAbsoluteRect } =
		useCanvasContext();
	const { applyPointSnap, applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0) {
			event.evt.preventDefault();

			return;
		}
	});

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<MouseEvent>) => {
		if (event.evt.button !== 0 || !stageRef.current) {
			return;
		}

		const stage = stageRef.current;
		const position = stage.getPointerPosition();

		if (!position) {
			return;
		}

		const allIntersections = stage.getAllIntersections(position);

		let nodeId: string | null = null;

		allIntersections.forEach(shape => {
			const parent = shape.getParent();

			nodeRefs.current.forEach(node => {
				if (isGroupNode(parent) ? node === parent : node === shape) {
					nodeId = node.id();
					return;
				}
			});
		});

		if (!nodeId) {
			return;
		}

		if (
			selectedNodeIds.size === 1 &&
			selectedNodeIds.has(nodeId) &&
			!event.evt.ctrlKey &&
			!event.evt.shiftKey
		) {
			return;
		}

		selectNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
	});

	const handleDragStart = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const nodeIds = new Set<string>();
		const position = transformer.position();
		const size = transformer.size();
		const snappedPosition = applyRectSnap(position, {
			x: position.x,
			y: position.y,
			width: size.width,
			height: size.height,
		});

		const diffX = position.x - snappedPosition.x;
		const diffY = position.y - snappedPosition.y;

		transformer.nodes().forEach(node => {
			const id = node.id();
			const overlay = selectionOverlayRefs.current.get(id);
			const position = node.absolutePosition();
			const newPosition = { x: position.x - diffX, y: position.y - diffY };

			node.absolutePosition(newPosition);

			if (overlay) {
				overlay.absolutePosition(newPosition);
			}

			nodeIds.add(id);
		});

		setTransformativeNodeIds(nodeIds);
		setIsNodeDragging(true);

		console.log('Transformer: handleDragStart');
	});

	const handleDragMove = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const position = transformer.position();
		const size = transformer.size();
		const snappedPosition = applyRectSnap(position, {
			x: position.x,
			y: position.y,
			width: size.width,
			height: size.height,
		});

		const diffX = position.x - snappedPosition.x;
		const diffY = position.y - snappedPosition.y;

		transformer.nodes().forEach(node => {
			const overlay = selectionOverlayRefs.current.get(node.id());
			const position = node.absolutePosition();
			const newPosition = { x: position.x - diffX, y: position.y - diffY };

			node.absolutePosition(newPosition);

			if (overlay) {
				overlay.absolutePosition(newPosition);
			}
		});

		updateGuidelines({ nodes: transformer.nodes() });

		console.log('Transformer: handleDragMove');
	});

	const handleDragEnd = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const updatedPositions = transformer.nodes().map(node => {
			const id = node.id();
			const overlay = selectionOverlayRefs.current.get(id);
			const x = node.x();
			const y = node.y();

			if (isLineNode(node)) {
				const points = node.points();
				const newPoints: number[] = [];

				for (let i = 0; i < points.length; i += 2) {
					newPoints.push(points[i] + x, points[i + 1] + y);
				}

				node.x(0);
				node.y(0);
				node.points(newPoints);

				if (isLineNode(overlay)) {
					overlay.x(0);
					overlay.y(0);
					overlay.points(newPoints);
				}

				return { id, points: newPoints };
			}

			return { id, x, y };
		});

		updateNodes(prev =>
			prev.map(node => {
				const update = updatedPositions.find(u => u.id === node.id);

				return update ? { ...node, ...update } : node;
			})
		);

		clearGuidelines();
		setTransformativeNodeIds(new Set());
		setIsNodeDragging(false);

		console.log('Transformer: handleDragEnd');
	});

	const handleTransformStart = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const isRotate = transformer.getActiveAnchor() === 'rotater';

		const nodeIds = new Set<string>();

		transformer.nodes().forEach(node => {
			const id = node.id();

			if (!isRotate) {
				if (isLineNode(node)) {
					node.strokeEnabled(false);
				}

				if (isGroupNode(node)) {
					const border = node.findOne(`#${id}__border`);

					if (isShapeNode(border)) {
						border.strokeEnabled(false);
					}
				}
			}

			nodeIds.add(id);
		});

		const size = transformer.size();

		setTransformativeNodeIds(nodeIds);
		setIsNodeTransformating(true);
		setTransformerRect(getAbsoluteRect(getRect(transformer)));
		setTransformativeNodesSize({
			width: Math.round(size.width / zoom),
			height: Math.round(size.height / zoom),
		});

		if (isRotate) {
			clearGuidelines()
		}

		console.log('Transformer: handleTransformStart');
	});

	const handleTransformMove = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const isRotate = transformer.getActiveAnchor() === 'rotater';

		transformer.nodes().forEach(node => {
			const id = node.id();
			const overlay = selectionOverlayRefs.current.get(id);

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

		const size = transformer.size();

		setTransformerRect(getAbsoluteRect(getRect(transformer)));
		setTransformativeNodesSize({
			width: Math.round(size.width / zoom),
			height: Math.round(size.height / zoom),
		});
	
		if (!isRotate) {
			updateGuidelines({ nodes: transformer.nodes() });
		}

		console.log('Transformer: handleTransformMove');
	});

	const handleTransformEnd = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const updated = transformer.nodes().map(node => {
			const id = node.id();
			const overlay = selectionOverlayRefs.current.get(id);

			if (isLineNode(node)) {
				const transform = node.getTransform();
				const points = node.points();
				const newPoints: number[] = [];

				for (let i = 0; i < points.length; i += 2) {
					const point = transform.point({
						x: points[i],
						y: points[i + 1],
					});

					newPoints.push(point.x, point.y);
				}

				const correctedPoints = checkMinLineLength(newPoints);

				node.x(0);
				node.y(0);
				node.scaleX(1);
				node.scaleY(1);
				node.skewX(0);
				node.skewY(0);
				node.rotation(0);
				node.points(correctedPoints);
				node.strokeEnabled(true);

				if (isLineNode(overlay)) {
					overlay.x(0);
					overlay.y(0);
					overlay.scaleX(1);
					overlay.scaleY(1);
					overlay.skewX(0);
					overlay.skewY(0);
					overlay.rotation(0);
					overlay.points(correctedPoints);
				}

				return { id, points: correctedPoints };
			}

			if (isGroupNode(node)) {
				const shape = node.findOne(`#${id}__shape`);
				const border = node.findOne(`#${id}__border`);
				const x = node.x();
				const y = node.y();
				const scaleX = node.scaleX();
				const scaleY = node.scaleY();
				const rotation = node.rotation();
				const skewX = node.skewX();
				const skewY = node.skewY();

				if (isShapeNode(border)) {
					border.strokeEnabled(true);
				}

				if (overlay) {
					overlay.scaleX(1);
					overlay.scaleY(1);
				}

				node.scaleX(1);
				node.scaleY(1);

				if (isShapeNode(shape)) {
					const borderWidth = isShapeNode(border) ? border.strokeWidth() : 0;

					const { width, height } = checkMinShapeSize(
						shape.width() * scaleX,
						shape.height() * scaleY,
						borderWidth
					);

					if (isEllipseNode(shape)) {
						const radiusX = width / 2;
						const radiusY = height / 2;

						shape.radiusX(radiusX);
						shape.radiusY(radiusY);

						return { id, x, y, rotation, skewX, skewY, radiusX, radiusY };
					}

					shape.width(width);
					shape.height(height);

					return { id, x, y, rotation, skewX, skewY, width, height };
				}
			}
		});

		updateNodes(prev =>
			prev.map(node => {
				const update = updated.find(u => u && u.id === node.id);

				return update ? { ...node, ...update } : node;
			})
		);

		clearGuidelines();
		setTransformativeNodeIds(new Set());
		setIsNodeTransformating(false);
		setTransformerRect(null);
		setTransformativeNodesSize(null);

		console.log('Transformer: handleTransformEnd');
	});

	React.useEffect(() => {
		if (!transformerRef.current) {
			return;
		}

		if (
			selectedNodes.length === 0 ||
			(selectedNodes.length === 1 &&
				(selectedNodes[0].type === 'Arrow' || selectedNodes[0].type === 'Line'))
		) {
			transformerRef.current.nodes([]);
			setIsTransformer(false);
		} else {
			const nodes: Konva.Node[] = [];

			nodeRefs.current.forEach((node, nodeId) => {
				if (selectedNodeIds.has(nodeId)) {
					nodes.push(node);
				}
			});

			transformerRef.current.nodes(nodes);
			setIsTransformer(true);
		}
	}, [selectedNodes]);

	return (
		<KonvaTransformer
			ref={transformerRef}
			borderStroke="white"
			borderStrokeWidth={2}
			anchorFill="#262626"
			anchorStroke="white"
			anchorCornerRadius={0}
			rotateLineVisible={false}
			rotateAnchorOffset={40}
			padding={10}
			anchorSize={12}
			anchorStrokeWidth={2}
			draggable={true}
			shouldOverdrawWholeArea={true}
			keepRatio={false}
			rotationSnaps={[0, 90, 180, 270]}
			rotationSnapTolerance={5}
			onDragStart={handleDragStart}
			onDragMove={handleDragMove}
			onDragEnd={handleDragEnd}
			onTransformStart={handleTransformStart}
			onTransform={handleTransformMove}
			onTransformEnd={handleTransformEnd}
			onPointerDown={handlePointerDown}
			onPointerClick={event => {
				handleClick(event);
			}}
			flipEnabled={false}
			anchorDragBoundFunc={(_, pos) => {
				if (transformerRef.current?.getActiveAnchor() === 'rotater') {
					return pos;
				}

				return applyPointSnap(pos);
			}}
			anchorStyleFunc={anchor => {
				const transform = transformerRef.current;

				if (!transform) {
					return;
				}

				const boxWidth = transform.width();
				const boxHeight = transform.height();

				if (
					anchor.hasName('middle-right') ||
					anchor.hasName('middle-left') ||
					anchor.hasName('top-center') ||
					anchor.hasName('bottom-center')
				) {
					anchor.fill('transparent');
					anchor.stroke('transparent');
				}

				if (anchor.hasName('middle-right')) {
					anchor.height(boxHeight);
					anchor.position({ y: 5, x: boxWidth });
				}
				if (anchor.hasName('middle-left')) {
					anchor.height(boxHeight);
					anchor.position({ y: 5, x: 0 });
				}
				if (anchor.hasName('top-center')) {
					anchor.width(boxWidth);
					anchor.position({ y: 0, x: 5 });
				}
				if (anchor.hasName('bottom-center')) {
					anchor.width(boxWidth);
					anchor.position({ y: boxHeight, x: 5 });
				}

				if (anchor.hasName('rotater')) {
					anchor.cornerRadius(15);
					anchor.size({ height: 15, width: 15 });
				}
			}}
		/>
	);
});

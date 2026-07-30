import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import Konva from 'konva';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { backgroundStore } from './background';
import { useCanvasContext } from './canvas-context';
import { useGuidelines } from './guidlines';
import { centerTransformAnchorsDisabled } from './helpers/center-transform-achors-disabled';
import { checkShapeMinSize } from './helpers/check-shape-min-size';
import { getRect } from './helpers/get-rect';
import { isKonvaGroupNode } from './helpers/is-group-node';
import { isKonvaLineNode, isLineNode } from './helpers/is-line-node';
import { isKonvaShapeNode, isShapeNode } from './helpers/is-shape-node';
import { nodeSelectionStore } from './node-selection/model';
import { nodesStore, type LinePoint } from './nodes';
import { useSnappable } from './snappable';
import { transformPoints } from './helpers/transform-points';

const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

export const Transformer = React.memo(() => {
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [isBackgroundDragging] = useAtom(backgroundStore.isBackgroundDraggingAtom);
	const [isBackgroundDraggingAnimation] = useAtom(backgroundStore.isBackgroundDraggingAmimationAtom)
	const [isTransformer, setIsTransformer] = useAtom(nodesStore.isTransformerAtom);
	const [isSoloLineSelected] = useAtom(nodeSelectionStore.isSoloLineSelected);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const setIsNodeTransformating = useSetAtom(nodesStore.isNodesTransformatingAtom);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);
	const setTransformativeNodesSize = useSetAtom(nodesStore.transformativeNodesSizeAtom);
	const setTransformerRect = useSetAtom(nodesStore.transformerRectAtom);

	const { stageRef, transformerRef, nodeRefs, selectionOverlayRefs } = useCanvasContext();
	const { applyPointSnap, applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const centerAnchorsDisabled = React.useMemo(
		() => centerTransformAnchorsDisabled(selectedNodes),
		[selectedNodes]
	);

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
				if (isKonvaGroupNode(parent) ? node === parent : node === shape) {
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

		const updatedNodesRecord: Record<string, Konva.Node> = {};

		transformer.nodes().forEach(node => {
			updatedNodesRecord[node.id()] = node;
		});

		updateNodes({
			nodes: prev =>
				prev.map(node => {
					const updatedNode = updatedNodesRecord[node.id];

					if (!updatedNode) {
						return node;
					}

					const x = updatedNode.x();
					const y = updatedNode.y();

					if (isKonvaLineNode(updatedNode) && isLineNode(node)) {
						const overlay = selectionOverlayRefs.current.get(node.id);
						const points = transformPoints(updatedNode.points())
						const oldPoints = node.points
						const newPoints: LinePoint[] = [];

						for (let i = 0; i < points.length; i++) {
							const oldPoint = oldPoints[i]
							const point = points[i]
					
							newPoints.push({...oldPoint, x: point.x + x, y: point.y + y});
						}

						const flatPoints = newPoints.flatMap((point) => [point.x, point.y])

						updatedNode.x(0);
						updatedNode.y(0);
						updatedNode.points(flatPoints);

						if (isKonvaLineNode(overlay)) {
							overlay.x(0);
							overlay.y(0);
							overlay.points(flatPoints);
						}

						return { ...node, points: newPoints };
					}

					return { ...node, x, y };
				}),
		});

		clearGuidelines();
		setTransformativeNodeIds(new Set());
		setTransformerRect(getRect(transformer));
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
				if (isKonvaLineNode(node)) {
					node.strokeEnabled(false);
				}

				if (isKonvaGroupNode(node)) {
					const border = node.findOne(`#${id}__border`);

					if (isKonvaShapeNode(border)) {
						border.strokeEnabled(false);
					}
				}
			}

			nodeIds.add(id);
		});

		const size = transformer.size();

		setTransformativeNodeIds(nodeIds);
		setIsNodeTransformating(true);
		setTransformerRect(getRect(transformer));
		setTransformativeNodesSize({
			width: Math.round(size.width / zoom),
			height: Math.round(size.height / zoom),
		});

		if (isRotate) {
			clearGuidelines();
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

		setTransformerRect(getRect(transformer));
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

		const updatedNodesRecord: Record<string, Konva.Node> = {};

		transformer.nodes().forEach(node => {
			updatedNodesRecord[node.id()] = node;
		});

		updateNodes({
			nodes: prev =>
				prev.map(node => {
					const updatedNode = updatedNodesRecord[node.id];

					if (!updatedNode) {
						return node;
					}

					const overlay = selectionOverlayRefs.current.get(node.id);

					if (isKonvaGroupNode(updatedNode)) {
						const x = updatedNode.x();
						const y = updatedNode.y();
						const scaleX = updatedNode.scaleX();
						const scaleY = updatedNode.scaleY();
						const rotation = updatedNode.rotation();

						if (node.type === 'DrawnLine') {
							return { ...node, x, y, scaleX, scaleY, rotation };
						}

						const shape = updatedNode.findOne(`#${node.id}__shape`);
						const border = updatedNode.findOne(`#${node.id}__border`);

						if (isShapeNode(node) && isKonvaShapeNode(shape)) {
							const width = Math.abs(shape.width() * scaleX);
							const height = Math.abs(shape.height() * scaleY);

							const size = checkShapeMinSize(width, height, node.strokeWidth);

							updatedNode.scaleX(1);
							updatedNode.scaleY(1);

							if (overlay) {
								overlay.scaleX(1);
								overlay.scaleY(1);
							}

							if (isKonvaShapeNode(border)) {
								border.strokeEnabled(true);
							}

							if (node.type === 'Ellipse') {
								return {
									...node,
									radiusX: size.width / 2,
									radiusY: size.height / 2,
									x,
									y,
									rotation,
								};
							}

							// Other shape nodes
							return {
								...node,
								width: size.width,
								height: size.height,
								x,
								y,
								rotation,
							};
						}
					}

					if (isKonvaLineNode(updatedNode) && isLineNode(node)) {
						const transform = updatedNode.getTransform();
						const points = transformPoints(updatedNode.points());
						const oldPoints = node.points
						const newPoints: LinePoint[] = [];

						for (let i = 0; i < points.length; i++) {
							const oldPoint = oldPoints[i]
							const point = transform.point(points[i]);

							newPoints.push({...oldPoint, ...point});
						}

						const flatPoints = newPoints.flatMap((point) => [point.x, point.y])

						if (isKonvaLineNode(overlay)) {
							overlay.x(0);
							overlay.y(0);
							overlay.scaleX(1);
							overlay.scaleY(1);
							overlay.skewX(0);
							overlay.skewY(0);
							overlay.rotation(0);
							overlay.points(flatPoints);
						}

						updatedNode.x(0);
						updatedNode.y(0);
						updatedNode.scaleX(1);
						updatedNode.scaleY(1);
						updatedNode.skewX(0);
						updatedNode.skewY(0);
						updatedNode.rotation(0);
						updatedNode.points(flatPoints);
						updatedNode.strokeEnabled(true);

						return { ...node, points: newPoints };
					}

					return node;
				}),
		});

		clearGuidelines();
		setTransformativeNodeIds(new Set());
		setIsNodeTransformating(false);
		setTransformativeNodesSize(null);

		console.log('Transformer: handleTransformEnd');
	});

	React.useEffect(() => {
		if (isTransformer && !isBackgroundDragging && !isBackgroundDraggingAnimation) {
			setTimeout(() => {
				if (transformerRef.current) {
					console.log('Transformer rect is updated after zoom and background dragging');
					setTransformerRect(getRect(transformerRef.current));
				}
			}, 0);
		}
	}, [zoom, isBackgroundDragging, isBackgroundDraggingAnimation, isTransformer]);

	React.useEffect(() => {
		if (!transformerRef.current) {
			return;
		}

		console.log('Transformer is updated after selected nodes changed');

		if (selectedNodes.length === 0) {
			transformerRef.current.nodes([]);
			setIsTransformer(false);
			setTransformerRect(null);
		} else {
			const nodes: Konva.Node[] = [];

			nodeRefs.current.forEach((node, nodeId) => {
				if (selectedNodeIds.has(nodeId)) {
					nodes.push(node);
				}
			});

			transformerRef.current.nodes(nodes);

			setTransformerRect(getRect(transformerRef.current));
			setIsTransformer(true);
		}
	}, [selectedNodes]);

	return (
		<KonvaTransformer
			ref={transformerRef}
			visible={!isSoloLineSelected}
			borderStroke="white"
			borderStrokeWidth={2}
			anchorFill="#262626"
			anchorStroke="white"
			anchorCornerRadius={0}
			rotateLineVisible={false}
			rotateAnchorOffset={25}
			anchorSize={12}
			anchorStrokeWidth={2}
			draggable={true}
			shouldOverdrawWholeArea={true}
			enabledAnchors={centerAnchorsDisabled ? CORNER_ANCHORS : undefined}
			flipEnabled={false}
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
					anchor.position({ y: 12, x: boxWidth });
				}
				if (anchor.hasName('middle-left')) {
					anchor.height(boxHeight);
					anchor.position({ y: 12, x: 0 });
				}
				if (anchor.hasName('top-center')) {
					anchor.width(boxWidth);
					anchor.position({ y: 0, x: 12 });
				}
				if (anchor.hasName('bottom-center')) {
					anchor.width(boxWidth);
					anchor.position({ y: boxHeight, x: 12 });
				}

				if (anchor.hasName('rotater')) {
					anchor.cornerRadius(15);
					anchor.size({ height: 15, width: 15 });
				}
			}}
		/>
	);
});

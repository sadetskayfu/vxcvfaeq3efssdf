import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { backgroundStore } from '../../background';
import { useGuidelines } from '../../guidlines';
import { nodeSelectionStore } from '../../node-selection';
import {
	checkMinShapeSize,
	isKonvaGroup,
	isKonvaLine,
	isKonvaShape,
	isLine,
	isShape,
	nodesStore,
	transformPoints,
} from '../../nodes';
import { useSnappable } from '../../snappable';
import {
	isCenterAnchorsDisabled as getIsCenterAnchorsDisabled,
	getTransformerRect,
} from '../helpers';
import { transformerStore } from './store';
import type { LinePoint } from '../../nodes';
import type Konva from 'konva';

export function useTransformer() {
	const [isTransformer, setIsTransformer] = useAtom(transformerStore.isTransformerAtom);
	const setTransformerRect = useSetAtom(transformerStore.transformerRectAtom);
	const setTransformerNodesSize = useSetAtom(transformerStore.transformerNodesSizeAtom);
	const setTransformerRotation = useSetAtom(transformerStore.transformerRotationAtom);

	const selectedNodeIds = useAtomValue(nodeSelectionStore.selectedNodeIdsAtom);
	const selectedNodes = useAtomValue(nodeSelectionStore.getSelectedNodes);
	const isSoloLineSelected = useAtomValue(nodeSelectionStore.isSoloLineSelected);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);

	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const setIsNodeTransformating = useSetAtom(nodesStore.isNodesTransformatingAtom);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);

	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const isBackgroundDragging = useAtomValue(backgroundStore.isBackgroundDraggingAtom);
	const isBackgroundDragAnimating = useAtomValue(backgroundStore.isBackgroundDragAnimatingAtom);
	const hasBackgroundDragged = useAtomValue(backgroundStore.hasBackgroundDraggedAtom);

	const setOpenedContextMenu = useSetAtom(boardStore.openedContextMenuAtom);

	const { stageRef, transformerRef, nodeRefs, selectionOverlayRefs } = useBoardContext();
	const { applyPointSnap, applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const isCenterAnchorsDisabled = React.useMemo(
		() => getIsCenterAnchorsDisabled(selectedNodes),
		[selectedNodes]
	);

	const isVisible = !isSoloLineSelected;

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0) {
			event.evt.preventDefault();

			return;
		}
	});

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 2 && !hasBackgroundDragged) {
			setOpenedContextMenu('nodes');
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
				if (isKonvaGroup(parent) ? node === parent : node === shape) {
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

					if (isKonvaLine(updatedNode) && isLine(node)) {
						const overlay = selectionOverlayRefs.current.get(node.id);
						const points = transformPoints(updatedNode.points());
						const oldPoints = node.points;
						const newPoints: LinePoint[] = [];

						for (let i = 0; i < points.length; i++) {
							const oldPoint = oldPoints[i];
							const point = points[i];

							newPoints.push({ ...oldPoint, x: point.x + x, y: point.y + y });
						}

						const flatPoints = newPoints.flatMap(point => [point.x, point.y]);

						updatedNode.x(0);
						updatedNode.y(0);
						updatedNode.points(flatPoints);

						if (isKonvaLine(overlay)) {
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
		setTransformerRect(getTransformerRect(transformer));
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
				if (isKonvaLine(node)) {
					node.strokeEnabled(false);
				}

				if (isKonvaGroup(node)) {
					const border = node.findOne(`#${id}__border`);

					if (isKonvaShape(border)) {
						border.strokeEnabled(false);
					}
				}
			}

			nodeIds.add(id);
		});

		const size = transformer.size();

		setTransformativeNodeIds(nodeIds);
		setIsNodeTransformating(true);
		setTransformerRect(getTransformerRect(transformer));

		if (isRotate) {
			setTransformerRotation(Math.round(transformer.rotation()));
		} else {
			setTransformerNodesSize({
				width: Math.round(size.width / zoom),
				height: Math.round(size.height / zoom),
			});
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

		setTransformerRect(getTransformerRect(transformer));

		if (isRotate) {
			setTransformerRotation(Math.round(transformer.rotation()));
		} else {
			setTransformerNodesSize({
				width: Math.round(size.width / zoom),
				height: Math.round(size.height / zoom),
			});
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

					if (isKonvaGroup(updatedNode)) {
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

						if (isShape(node) && isKonvaShape(shape)) {
							const width = Math.abs(shape.width() * scaleX);
							const height = Math.abs(shape.height() * scaleY);

							const size = checkMinShapeSize(width, height, node.strokeWidth);

							updatedNode.scaleX(1);
							updatedNode.scaleY(1);

							if (overlay) {
								overlay.scaleX(1);
								overlay.scaleY(1);
							}

							if (isKonvaShape(border)) {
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

					if (isKonvaLine(updatedNode) && isLine(node)) {
						const transform = updatedNode.getTransform();
						const points = transformPoints(updatedNode.points());
						const oldPoints = node.points;
						const newPoints: LinePoint[] = [];

						for (let i = 0; i < points.length; i++) {
							const oldPoint = oldPoints[i];
							const point = transform.point(points[i]);

							newPoints.push({ ...oldPoint, ...point });
						}

						const flatPoints = newPoints.flatMap(point => [point.x, point.y]);

						if (isKonvaLine(overlay)) {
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
		setTransformerNodesSize(null);
		setTransformerRotation(null);

		console.log('Transformer: handleTransformEnd');
	});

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

			setTransformerRect(getTransformerRect(transformerRef.current));
			setIsTransformer(true);
		}
	}, [selectedNodes]);

	React.useEffect(() => {
		if (isTransformer && !isBackgroundDragging && !isBackgroundDragAnimating) {
			setTimeout(() => {
				if (transformerRef.current) {
					console.log('Transformer rect is updated after zoom and background dragging');
					setTransformerRect(getTransformerRect(transformerRef.current));
				}
			}, 0);
		}
	}, [zoom, isBackgroundDragging, isBackgroundDragAnimating, isTransformer]);

	return {
		isVisible,
		isCenterAnchorsDisabled,
		handleClick,
		handlePointerDown,
		handlePointerUp,
		handleDragStart,
		handleDragMove,
		handleDragEnd,
		handleTransformStart,
		handleTransformMove,
		handleTransformEnd,
		applyPointSnap,
	};
}

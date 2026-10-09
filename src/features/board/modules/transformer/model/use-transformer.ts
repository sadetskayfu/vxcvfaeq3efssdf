import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { isEqual } from 'lodash';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { roundToStep } from '@/shared/helpers';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useGuidelines } from '../../guidlines';
import { nodeCustomizationStore } from '../../node-customization';
import { nodeSelectionStore } from '../../node-selection';
import {
	adjustShapeSize,
	isKonvaEllipse,
	isKonvaGroup,
	isKonvaLine,
	isKonvaShape,
	isLineNode,
	isShapeNode,
	nodesStore,
	transformPoints,
} from '../../nodes';
import { useSnappable } from '../../snappable';
import { getEnabledAnchors, getTransformerRect } from '../helpers';
import { transformerStore } from './store';
import type { LinePoint, NodeType } from '../../nodes';
import type Konva from 'konva';
import { zoomStore } from '../../zoom';
import { panStore } from '../../pan';

export function useTransformer() {
	const [isTransformer, setIsTransformer] = useAtom(transformerStore.isTransformerAtom);
	const setTransformerRect = useSetAtom(transformerStore.setTransformerRect);
	const setTransformerNodesSize = useSetAtom(transformerStore.setTransformerNodeSize);
	const setTransformerRotation = useSetAtom(transformerStore.transformerRotationAtom);

	const nodes = useAtomValue(nodesStore.nodesAtom);
	const selectedNodeIds = useAtomValue(nodeSelectionStore.selectedNodeIdsAtom);
	const selectedNodes = useAtomValue(nodeSelectionStore.getSelectedNodes);
	const isSoloLineSelected = useAtomValue(nodeSelectionStore.isSoloLineSelected);
	const hasSelectedFrame = useAtomValue(nodeSelectionStore.hasSelectedFrame)
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const clearSelectedNodes = useSetAtom(nodeSelectionStore.clearSelectedNodes);

	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setIsNodeDragging = useSetAtom(nodesStore.isNodesDraggingAtom);
	const setIsNodeTransformating = useSetAtom(nodesStore.isNodesTransformatingAtom);
	const setTransformativeNodeIds = useSetAtom(nodesStore.transformativeNodeIdsAtom);

	const zoom = useAtomValue(zoomStore.zoomAtom);
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);
	const isStageDragAnimating = useAtomValue(panStore.isStageDragAnimatingAtom);
	const hasStageDragged = useAtomValue(panStore.hasStageDraggedAtom);

	const hasEditableNode = useAtomValue(nodeCustomizationStore.hasEditableNode);
	const setEditableNodeId = useSetAtom(nodeCustomizationStore.editableNodeIdAtom);
	const setOpenedContextMenu = useSetAtom(boardStore.openedContextMenuAtom);

	const { stageRef, transformerRef, nodeRefs, selectionOverlayRefs } = useBoardContext();
	const { applyPointSnap, applyRectSnap } = useSnappable();
	const { updateGuidelines, clearGuidelines } = useGuidelines();

	const enabledAnchors = React.useMemo(() => getEnabledAnchors(selectedNodes), [selectedNodes]);

	const initialNodeSizeRefs = React.useRef<Map<string, { width: number; height: number }>>(
		new Map()
	);

	const isVisible = !isSoloLineSelected && !hasEditableNode;
	const isRotateEnabled = !hasSelectedFrame

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button !== 0) {
			event.evt.preventDefault();

			return;
		}
	});

	const handlePointerUp = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (event.evt.button === 2 && !hasStageDragged) {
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

		let nodeId: string | undefined;
		let nodeType: NodeType | undefined;

		allIntersections.forEach(shape => {
			const parent = shape.getParent();

			nodeRefs.current.forEach(node => {
				if (isKonvaGroup(parent) ? node === parent : node === shape) {
					nodeId = node.id();
					nodeType = node.name() as NodeType;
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
			if (nodeType === 'Text' || nodeType === 'Rectangle' || nodeType === 'Ellipse') {
				setEditableNodeId(nodeId);
			}
			if (nodeType === 'Frame') {
				clearSelectedNodes();
			}
		} else {
			selectNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
		}
	});

	const handleDragStart = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const nodeIds = new Set<string>();
		const position = transformer.position();
		const size = transformer.size();
		const { snappedViewportPoint } = applyRectSnap(position, {
			x: position.x,
			y: position.y,
			width: size.width,
			height: size.height,
		});

		const diffX = position.x - snappedViewportPoint.x;
		const diffY = position.y - snappedViewportPoint.y;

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
		const { snappedViewportPoint } = applyRectSnap(position, {
			x: position.x,
			y: position.y,
			width: size.width,
			height: size.height,
		});

		const diffX = position.x - snappedViewportPoint.x;
		const diffY = position.y - snappedViewportPoint.y;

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

		let hasChanged: boolean = false;

		const updatedNodes = nodes.map(node => {
			const updatedNode = updatedNodesRecord[node.id];

			if (!updatedNode) {
				return node;
			}

			const x = updatedNode.x();
			const y = updatedNode.y();

			if (isLineNode(node)) {
				if (!isKonvaLine(updatedNode)) {
					return node;
				}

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

				if (isEqual(node.points, newPoints)) {
					return node;
				}

				hasChanged = true;

				return { ...node, points: newPoints };
			} else {
				if (node.x === x && node.y === y) {
					return node;
				}

				hasChanged = true;

				return { ...node, x, y };
			}
		});

		if (hasChanged) {
			updateNodes({ nodes: updatedNodes });
		}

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

			if (isKonvaGroup(node)) {
				const type = node.name() as NodeType;

				if (
					type === 'Rectangle' ||
					type === 'Ellipse' ||
					type === 'Frame' ||
					type === 'Image'
				) {
					const shape = node.findOne(`#${id}__shape`);

					if (shape) {
						initialNodeSizeRefs.current.set(id, {
							width: shape.width(),
							height: shape.height(),
						});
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
			const type = node.name() as NodeType;
			const overlay = selectionOverlayRefs.current.get(id);

			node.setAttrs({
				skewX: 0,
				skewY: 0,
			});

			if (overlay) {
				overlay.setAttrs({
					x: node.x(),
					y: node.y(),
					scaleX: node.scaleX(),
					scaleY: type === 'Text' ? 1 : node.scaleY(),
					rotation: node.rotation(),
				});
			}

			if (isKonvaGroup(node)) {
				const initialSize = initialNodeSizeRefs.current.get(id);
				const scale = node.scale();
				const shape = node.findOne(`#${id}__shape`);

				if (initialSize) {
					switch (type) {
						case 'Frame':
						case 'Image':
						case 'Rectangle':
							if (isKonvaShape(shape)) {
								shape.setAttrs({
									width: initialSize.width * scale.x,
									height: initialSize.height * scale.y,
									scaleX: 1 / scale.x,
									scaleY: 1 / scale.y,
								});
							}

							break;
						case 'Ellipse':
							if (isKonvaEllipse(shape)) {
								shape.setAttrs({
									radiusX: (initialSize.width / 2) * scale.x,
									radiusY: (initialSize.height / 2) * scale.y,
									scaleX: 1 / scale.x,
									scaleY: 1 / scale.y,
								});
							}

							break;
					}
				}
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

		let hasChanged: boolean = false;

		const updatedNodes = nodes.map(node => {
			const updatedNode = updatedNodesRecord[node.id];

			if (!updatedNode) {
				return node;
			}

			const overlay = selectionOverlayRefs.current.get(node.id);

			if (isKonvaGroup(updatedNode)) {
				const x = roundToStep(updatedNode.x(), 0.01);
				const y = roundToStep(updatedNode.y(), 0.01);
				const rotation = roundToStep(updatedNode.rotation(), 0.01);
				const scaleX = updatedNode.scaleX();
				const scaleY = updatedNode.scaleY();

				const shape = updatedNode.findOne(`#${node.id}__shape`);

				switch (node.type) {
					case 'DrawnLine':
						if (
							node.x === x &&
							node.y === y &&
							node.scaleX === scaleX &&
							node.scaleY === scaleY &&
							node.rotation === rotation
						) {
							return node;
						}

						hasChanged = true;

						return { ...node, x, y, scaleX, scaleY, rotation };
					case 'Text':
						updatedNode.setAttrs({
							scaleX: 1,
							scaleY: 1,
						});
						if (overlay) {
							overlay.setAttrs({
								scaleX: 1,
								scaleY: 1,
							});
						}

						const width = roundToStep(Math.max(node.width * scaleX, 8), 0.01);
						const fontSize = roundToStep(Math.max(node.fontSize * scaleY, 8), 0.01);

						if (
							node.width === width &&
							node.x === x &&
							node.y === y &&
							node.rotation === rotation &&
							node.fontSize === fontSize
						) {
							return node;
						}

						hasChanged = true;

						return { ...node, width, x, y, rotation, fontSize };
					case 'Frame':
					case 'Image':
					case 'Rectangle':
					case 'Ellipse':
						updatedNode.setAttrs({
							scaleX: 1,
							scaleY: 1,
						});

						if (overlay) {
							overlay.setAttrs({
								scaleX: 1,
								scaleY: 1,
							});
						}

						if (shape) {
							const width = roundToStep(shape.width(), 0.01);
							const height = roundToStep(shape.height(), 0.01);
							// Frames keep room for their border, images have none.
							const strokeWidth = isShapeNode(node)
								? node.strokeWidth
								: node.type === 'Image'
									? 0
									: 2;
							const adjustedSize = adjustShapeSize({ width, height, strokeWidth });

							shape.setAttrs({
								scaleX: 1,
								scaleY: 1,
								width: adjustedSize.width,
								height: adjustedSize.height,
							});

							if (node.type === 'Frame') {
								if (
									node.width === adjustedSize.width &&
									node.height === adjustedSize.height &&
									node.x === x &&
									node.y === y
								) {
									return node;
								}

								hasChanged = true;

								return {
									...node,
									width: adjustedSize.width,
									height: adjustedSize.height,
									x,
									y,
								};
							}

							if (node.type === 'Ellipse') {
								const radiusX = adjustedSize.width / 2;
								const radiusY = adjustedSize.height / 2;

								if (
									node.radiusX === radiusX &&
									node.radiusY === radiusY &&
									node.x === x &&
									node.y === y &&
									node.rotation === rotation
								) {
									return node;
								}

								hasChanged = true;

								return {
									...node,
									radiusX: adjustedSize.width / 2,
									radiusY: adjustedSize.height / 2,
									x,
									y,
									rotation,
								};
							}

							if (
								node.width === adjustedSize.width &&
								node.height === adjustedSize.height &&
								node.x === x &&
								node.y === y &&
								node.rotation === rotation
							) {
								return node;
							}

							hasChanged = true;

							return {
								...node,
								width: adjustedSize.width,
								height: adjustedSize.height,
								x,
								y,
								rotation,
							};
						}

						break;
				}
			}

			if (isKonvaLine(updatedNode) && isLineNode(node)) {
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
					overlay.setAttrs({
						x: 0,
						y: 0,
						scaleX: 1,
						scaleY: 1,
						skewX: 0,
						skewY: 0,
						rotation: 0,
						points: flatPoints,
					});
				}

				updatedNode.setAttrs({
					x: 0,
					y: 0,
					scaleX: 1,
					scaleY: 1,
					skewX: 0,
					skewY: 0,
					rotation: 0,
					points: flatPoints,
				});

				if (isEqual(node.points, newPoints)) {
					return node;
				}

				hasChanged = true;

				return { ...node, points: newPoints };
			}

			return node;
		});

		if (hasChanged) {
			updateNodes({ nodes: updatedNodes });
		}

		clearGuidelines();
		setTransformativeNodeIds(new Set());
		setIsNodeTransformating(false);
		setTransformerNodesSize(null);
		setTransformerRotation(null);
		initialNodeSizeRefs.current.clear();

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

			setTimeout(() => {
				const transformer = transformerRef.current;

				if (transformer) {
					transformer.forceUpdate();
				}
			}, 0);

			setTransformerRect(getTransformerRect(transformerRef.current));
			setIsTransformer(true);
		}
	}, [selectedNodes]);

	React.useEffect(() => {
		if (isTransformer && !isStageDragging && !isStageDragAnimating) {
			setTimeout(() => {
				if (transformerRef.current) {
					console.log('Transformer rect is updated after zoom and stage dragging');
					setTransformerRect(getTransformerRect(transformerRef.current));
				}
			}, 0);
		}
	}, [zoom, isStageDragging, isStageDragAnimating, isTransformer]);

	return {
		isVisible,
		isRotateEnabled,
		enabledAnchors,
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

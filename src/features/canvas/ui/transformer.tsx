import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../canvas-context';
import { isEllipseNode } from '../helpers/is-ellipse-node';
import { isLineNode } from '../helpers/is-line-node';
import { nodeDraggingStore } from '../model/node-dragging';
import { nodeManagerStore } from '../model/node-manager';
import { nodeSelectionStore } from '../model/node-selection';
import type Konva from 'konva';

export const Transformer = React.memo(() => {
	const transformerRef = React.useRef<Konva.Transformer>(null);
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodeManagerStore.updateNodes);
	const setIsNodeDragging = useSetAtom(nodeDraggingStore.isNodesDraggingAtom);

	const { nodeRefs, selectionOverlayRefs } = useCanvasContext();

	function getUpdatedNode(node: Konva.Node) {
		const id = node.id();
		const overlay = selectionOverlayRefs.current.get(id);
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

		if (isLineNode(node)) {
			const points = node.points();
			const newPoints: number[] = [];

			for (let i = 0; i < points.length; i += 2) {
				const globalPoint = transform.point({
					x: points[i],
					y: points[i + 1],
				});

				if (invertedLayerTransform) {
					const localPoint = invertedLayerTransform.point(globalPoint);
					newPoints.push(localPoint.x, localPoint.y);
				} else {
					newPoints.push(globalPoint.x, globalPoint.y);
				}
			}

			node.x(0);
			node.y(0);
			node.scaleX(1);
			node.scaleY(1);
			node.skewX(0);
			node.skewY(0);
			node.rotation(0);
			node.points(newPoints);

			if (overlay && isLineNode(overlay)) {
				overlay.x(0);
				overlay.y(0);
				overlay.scaleX(1);
				overlay.scaleY(1);
				overlay.skewX(0);
				overlay.skewY(0);
				overlay.rotation(0);
				overlay.points(newPoints);
			}

			return { id, points: newPoints };
		}

		if (isEllipseNode(node)) {
			node.radiusX(width / 2);
			node.radiusY(height / 2);
			node.scaleX(1);
			node.scaleY(1);

			if (overlay && isEllipseNode(overlay)) {
				overlay.x(x);
				overlay.y(y);
				overlay.radiusX(width / 2);
				overlay.radiusY(height / 2);
				overlay.scaleX(1);
				overlay.scaleY(1);
				overlay.skewX(skewX);
				overlay.skewY(skewY);
				overlay.rotation(rotation);
			}

			return { id, x, y, rotation, skewX, skewY, radiusX: width / 2, radiusY: height / 2 };
		} else {
			node.width(width);
			node.height(height);
			node.scaleX(1);
			node.scaleY(1);

			if (overlay) {
				overlay.width(width);
				overlay.height(height);
				overlay.x(x);
				overlay.y(y);
				overlay.scaleX(1);
				overlay.scaleY(1);
				overlay.skewX(skewX);
				overlay.skewY(skewY);
				overlay.rotation(rotation);
			}
			return { id, x, y, rotation, skewX, skewY, width, height };
		}
	}

	const handleClick = useStableCallback((event: Konva.KonvaEventObject<MouseEvent>) => {
		if (event.evt.button !== 0) {
			return;
		}

		const stage = event.target.getStage();

		if (!stage) {
			return;
		}

		const pos = stage.getPointerPosition();

		if (!pos) {
			return;
		}

		const allIntersections = stage.getAllIntersections(pos);

		let nodeId: string | null = null;

		allIntersections.forEach(shape => {
			nodeRefs.current.forEach(node => {
				if (node === shape) {
					nodeId = node.id();
					return;
				}
			});
		});

		if (!nodeId) {
			return
		}

		if (selectedNodeIds.size === 1 && selectedNodeIds.has(nodeId) && !event.evt.ctrlKey && !event.evt.shiftKey) {
			return;
		}

		console.log('Transform select nodes');

		selectNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
	});

	const handleDragStart = useStableCallback(() => {
		setIsNodeDragging(true);
		console.log('Transform drag start');
	});

	const handleDragMove = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		transformer.nodes().forEach(node => {
			const overlay = selectionOverlayRefs.current.get(node.id());

			if (overlay) {
				overlay.x(node.x());
				overlay.y(node.y());
			}
		});

		console.log('Transform drag move');
	});

	const handleDragEnd = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const updated = transformer.nodes().map(node => {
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
				overlay?.x(0);
				overlay?.y(0);

				return { id, points: newPoints };
			}

			overlay?.x(x);
			overlay?.y(y);

			return { id, x, y };
		});

		updateNodes(prevNodes =>
			prevNodes.map(prevNode => {
				const update = updated.find(u => u.id === prevNode.id);

				return update ? { ...prevNode, ...update } : prevNode;
			})
		);

		setIsNodeDragging(false);
		console.log('Transform drag end');
	});

	const handleTransformStart = useStableCallback(() => {
		setIsNodeDragging(true);
		console.log('Transform transform start');
	});

	const handleTransformMove = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		transformer.nodes().forEach(node => getUpdatedNode(node));

		console.log('Transform transform move');
	});

	const handleTransformEnd = useStableCallback(() => {
		const transformer = transformerRef.current;

		if (!transformer) {
			return;
		}

		const updated = transformer.nodes().map(node => getUpdatedNode(node));

		updateNodes(prevNodes =>
			prevNodes.map(prevNode => {
				const update = updated.find(u => u.id === prevNode.id);

				return update ? { ...prevNode, ...update } : prevNode;
			})
		);

		setIsNodeDragging(false);
		console.log('Transform transform end');
	});

	React.useEffect(() => {
		if (!transformerRef.current) {
			return;
		}

		if (selectedNodes.length === 0) {
			transformerRef.current.nodes([]);
		}

		if (
			selectedNodes.length === 1 &&
			(selectedNodes[0].type === 'Arrow' || selectedNodes[0].type === 'Line')
		) {
			transformerRef.current.nodes([]);
		} else {
			const nodes: Konva.Node[] = [];

			nodeRefs.current.forEach((node, nodeId) => {
				if (selectedNodeIds.has(nodeId)) {
					nodes.push(node);
				}
			});

			transformerRef.current.nodes(nodes);
		}
	}, [selectedNodes]);

	return (
		<KonvaTransformer
			ref={transformerRef}
			borderStroke="rgba(129, 140, 248, 1)"
			borderStrokeWidth={2}
			anchorFill="#262626"
			anchorStroke="rgba(129, 140, 248, 1)"
			anchorCornerRadius={0}
			rotateLineVisible={false}
			rotateAnchorOffset={40}
			padding={10}
			anchorSize={12}
			anchorStrokeWidth={2}
			draggable={true}
			keepRatio={false}
			shouldOverdrawWholeArea={true}
			rotationSnaps={[0, 90, 180, 270]}
			rotationSnapTolerance={5}
			onDragStart={handleDragStart}
			onDragMove={handleDragMove}
			onDragEnd={handleDragEnd}
			onTransformStart={handleTransformStart}
			onTransform={handleTransformMove}
			onTransformEnd={handleTransformEnd}
			onPointerClick={event => {
				handleClick(event);
			}}
			// boundBoxFunc={(oldNode, newNode) => {
			// 	if (newNode.width < MIN_NODE_SIZE * zoom || newNode.height < MIN_NODE_SIZE * zoom) {
			// 		return oldNode;
			// 	}
			// 	return newNode;
			// }}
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

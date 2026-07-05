import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Rect } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../canvas-context';
import { nodeDraggingStore } from '../model/node-dragging';
import { nodeManagerStore } from '../model/node-manager';
import { nodeSelectionStore } from '../model/node-selection';
import type Konva from 'konva';

export const NodeList = React.memo(function NodeList() {
	const [nodes] = useAtom(nodeManagerStore.nodesAtom);
	const { setNodeRef, selectionOverlayRefs } = useCanvasContext();
	const setIsNodeDragging = useSetAtom(nodeDraggingStore.isNodesDraggingAtom);
	const selecteNodes = useSetAtom(nodeSelectionStore.selectNodes);
	const updateNodes = useSetAtom(nodeManagerStore.updateNodes);

	const handleDragMove = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const nodeId = event.target.id();
		const overlay = selectionOverlayRefs.current.get(nodeId);

		if (overlay) {
			overlay.x(event.target.x());
			overlay.y(event.target.y());
		}
	});

	const handleDragEnd = useStableCallback((event: Konva.KonvaEventObject<DragEvent>) => {
		const nodeId = event.target.id();
		const overlay = selectionOverlayRefs.current.get(nodeId);

		if (overlay) {
			overlay.x(event.target.x());
			overlay.y(event.target.y());
		}

		updateNodes(prev => {
			const newNodes = [...prev];
			const index = newNodes.findIndex(node => node.id === nodeId);

			if (index !== -1) {
				newNodes[index] = {
					...newNodes[index],
					x: event.target.x(),
					y: event.target.y(),
				};
			}

			return newNodes;
		});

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
		const overlay = selectionOverlayRefs.current.get(nodeId);

		if (overlay) {
			const scaleX = overlay.scaleX();
			const scaleY = overlay.scaleY();

			overlay.scaleX(1);
			overlay.scaleY(1);

			overlay.x(event.target.x());
			overlay.y(event.target.y());
			overlay.width(overlay.width() * scaleX);
			overlay.height(overlay.height() * scaleY);
			overlay.rotation(node.rotation());
			overlay.skewX(node.skewX())
			overlay.skewY(node.skewY())
		}

		updateNodes(prev => {
			const newNodes = [...prev];
			const index = newNodes.findIndex(node => node.id === nodeId);

			const scaleX = node.scaleX();
			const scaleY = node.scaleY();

			node.scaleX(1);
			node.scaleY(1);

			if (index !== -1) {
				newNodes[index] = {
					...newNodes[index],
					x: event.target.x(),
					y: event.target.y(),
					width: node.width() * scaleX,
					height: node.height() * scaleY,
					rotation: node.rotation(),
					skewX: node.skewX(),
					skewY: node.skewY()
				};
			}

			return newNodes;
		});

		setIsNodeDragging(false);
	});

	return (
		<React.Fragment>
			{nodes.map(node => {
				return (
					<Rect
						key={node.id}
						ref={ref => setNodeRef(node.id, ref)}
						id={node.id}
						x={node.x}
						y={node.y}
						width={node.width}
						height={node.height}
						rotation={node.rotation}
						skewX={node.skewX}
						skewY={node.skewY}
						fill='red'
						cornerRadius={10}
						draggable={true}
						onClick={(event) => {
							if (event.evt.button === 0) {
								selecteNodes([node.id], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace')
							}
						}}
						onDragStart={() => {
							setIsNodeDragging(true);
						}}
						onTransformStart={() => {
							setIsNodeDragging(true);
						}}
						onDragMove={handleDragMove}
						onTransform={handleTransformMove}
						onDragEnd={handleDragEnd}
						onTransformEnd={handleTransformEnd}
					/>
				);
			})}
		</React.Fragment>
	);
});

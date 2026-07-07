import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Transformer as KonvaTransformer } from 'react-konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useCanvasContext } from '../canvas-context';
import { nodeSelectionStore } from '../model/node-selection';
import type Konva from 'konva';
import { isLineNode } from '../helpers/is-line-node';

export const Transformer = React.memo(() => {
	const transformerRef = React.useRef<Konva.Transformer>(null);
	const [selectedNodeIds] = useAtom(nodeSelectionStore.selectedNodeIdsAtom);
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const selectNodes = useSetAtom(nodeSelectionStore.selectNodes);

	const { nodeRefs } = useCanvasContext();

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

		if (selectedNodeIds.size === 1 && !event.evt.ctrlKey && !event.evt.shiftKey) {
			return;
		}

		console.log('Transform: select nodes');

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

		if (nodeId) {
			selectNodes([nodeId], event.evt.ctrlKey || event.evt.shiftKey ? 'toggle' : 'replace');
		}
	});

	React.useEffect(() => {
		if (
			transformerRef.current &&
			selectedNodes.length > 0 &&
			!(
				selectedNodes.length === 1 &&
				(isLineNode(selectedNodes[0].type))
			)
		) {
			const nodes: Konva.Node[] = [];

			nodeRefs.current.forEach((node, nodeId) => {
				if (selectedNodeIds.has(nodeId)) {
					nodes.push(node);
				}
			});

			transformerRef.current.nodes(nodes);
		} else {
			transformerRef.current?.nodes([]);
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

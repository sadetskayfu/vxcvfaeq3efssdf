import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Arrow, Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { isKonvaGroup, nodesStore } from '../../nodes';
import { getLinesRect } from '../../nodes/helpers/get-lines-rect';
import { nodeSelectionStore } from '../model';
import type { ShapeConfig } from 'konva/lib/Shape';

export const SelectionOverlay = React.memo(function SelectionOverlay() {
	const selectedNodes = useAtomValue(nodeSelectionStore.getSelectedNodes);
	const candidateNodes = useAtomValue(nodeSelectionStore.getCandidateNodes);
	const hasEditableNode = useAtomValue(nodesStore.hasEditableNode);

	const { setSelectionOverlayRef, nodeRefs } = useBoardContext();

	const nodes = candidateNodes.length > 0 ? candidateNodes : selectedNodes;

	return (
		<React.Fragment>
			{nodes.map(node => {
				const props: ShapeConfig = {
					strokeWidth: 2,
					stroke: 'white',
					strokeScaleEnabled: false,
					listening: false,
				};

				switch (node.type) {
					case 'text':
						if (hasEditableNode) {
							return null;
						}

						const nodeRef = nodeRefs.current.get(node.id);

						if (!isKonvaGroup(nodeRef)) {
							return null;
						}

						const textRef = nodeRef.findOne(`#${node.id}__text`);

						if (!textRef) {
							return null;
						}

						return (
							<Rect
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								x={node.x}
								y={node.y}
								width={node.width}
								height={textRef.height()}
								rotation={node.rotation}
								{...props}
							/>
						);
					case 'frame':
						return (
							<Rect
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
								{...props}
							/>
						);
					case 'figure':
					case 'image':
						return (
							<Rect
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
								rotation={node.rotation}
								{...props}
							/>
						);
					case 'line':
						return (
							<Arrow
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								points={node.points.flatMap(point => [point.x, point.y])}
								pointerAtBeginning={node.startHead === 'arrow'}
								pointerAtEnding={node.endHead === 'arrow'}
								{...props}
							/>
						);
					case 'drawnLine':
						const drawnLineRect = getLinesRect(node.points, node.strokeWidth);

						return (
							<Group
								key={node.id}
								ref={ref => setSelectionOverlayRef(node.id, ref)}
								x={node.x}
								y={node.y}
								rotation={node.rotation}
								scaleX={node.scaleX}
								scaleY={node.scaleY}
								listening={false}
							>
								<Rect
									x={drawnLineRect.x}
									y={drawnLineRect.y}
									width={drawnLineRect.width}
									height={drawnLineRect.height}
									{...props}
								/>
							</Group>
						);
				}
			})}
		</React.Fragment>
	);
});

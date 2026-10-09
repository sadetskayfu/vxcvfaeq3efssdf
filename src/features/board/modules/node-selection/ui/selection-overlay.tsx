import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Arrow, Ellipse, Group, Line, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { nodeCustomizationStore } from '../../node-customization';
import { isKonvaGroup } from '../../nodes';
import { getLinesRect } from '../../nodes/helpers/get-lines-rect';
import { nodeSelectionStore } from '../model';
import type { ShapeConfig } from 'konva/lib/Shape';

export const SelectionOverlay = React.memo(function SelectionOverlay() {
	const selectedNodes = useAtomValue(nodeSelectionStore.getSelectedNodes);
	const candidateNodes = useAtomValue(nodeSelectionStore.getCandidateNodes);
	const hasEditableNode = useAtomValue(nodeCustomizationStore.hasEditableNode);

	const { nodeRefs, setSelectionOverlayRef } = useBoardContext();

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
					case 'Text':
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
					case 'Frame':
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
					case 'Rectangle':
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
					case 'Image':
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
					case 'Ellipse':
						return (
							<Group
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								x={node.x}
								y={node.y}
								rotation={node.rotation}
							>
								<Ellipse
									x={node.radiusX}
									y={node.radiusY}
									radiusX={node.radiusX}
									radiusY={node.radiusY}
									{...props}
								/>
							</Group>
						);

					case 'Line':
						return (
							<Line
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								points={node.points.flatMap(point => [point.x, point.y])}
								{...props}
							/>
						);
					case 'Arrow':
						return (
							<Arrow
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								points={node.points.flatMap(point => [point.x, point.y])}
								{...props}
							/>
						);
					case 'DrawnLine':
						const rect = getLinesRect(node.points, node.strokeWidth);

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
								<Rect x={rect.x} y={rect.y} width={rect.width} height={rect.height} {...props} />
							</Group>
						);
				}
			})}
		</React.Fragment>
	);
});

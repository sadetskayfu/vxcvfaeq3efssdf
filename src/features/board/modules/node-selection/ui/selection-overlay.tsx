import * as React from 'react';
import { useAtom } from 'jotai';
import { Arrow, Ellipse, Group, Line, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { getLinesRect } from '../../nodes/helpers/get-lines-rect';
import { nodeSelectionStore } from '../model';

export const SelectionOverlay = React.memo(function SelectionOverlay() {
	const [selectedNodes] = useAtom(nodeSelectionStore.getSelectedNodes);
	const [candidateNodes] = useAtom(nodeSelectionStore.getCandidateNodes);

	const { setSelectionOverlayRef } = useBoardContext();

	const nodes = candidateNodes.length > 0 ? candidateNodes : selectedNodes;

	return (
		<React.Fragment>
			{nodes.map(node => {
				const commonProps = {
					strokeWidth: 2,
					stroke: 'white',
					strokeScaleEnabled: false,
					listening: false,
				};

				switch (node.type) {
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
								{...commonProps}
							/>
						);
					case 'Ellipse':
						return (
							<Ellipse
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								x={node.x}
								y={node.y}
								radiusX={node.radiusX}
								radiusY={node.radiusY}
								rotation={node.rotation}
								{...commonProps}
							/>
						);

					case 'Line':
						return (
							<Line
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								points={node.points.flatMap(point => [point.x, point.y])}
								{...commonProps}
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
								{...commonProps}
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
								<Rect
									x={rect.x}
									y={rect.y}
									width={rect.width}
									height={rect.height}
									{...commonProps}
								/>
							</Group>
						);
				}
			})}
		</React.Fragment>
	);
});

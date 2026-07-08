import * as React from 'react';
import { useAtom } from 'jotai';
import { Arrow, Ellipse, Line, Rect } from 'react-konva';
import { useCanvasContext } from '../canvas-context';
import { nodeSelectionStore } from '../model/node-selection';

export const SelectionOverlay = React.memo(function SelectionOverlay() {
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const [candidateNodes] = useAtom(nodeSelectionStore.candidateNodes);

	const { setSelectionOverlayRef } = useCanvasContext();

	const nodes = candidateNodes.length > 0 ? candidateNodes : selectedNodes;

	return (
		<React.Fragment>
			{nodes.map(node => {
				const commonProps = {
					id: node.id,
					name: node.type,
					strokeWidth: 2,
					stroke: 'rgba(129, 140, 248, 1)',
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
								{...commonProps}
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
								rotation={node.rotation}
								skewX={node.skewX}
								skewY={node.skewY}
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
								skewX={node.skewX}
								skewY={node.skewY}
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
								{...commonProps}
								points={node.points}
							/>
						);
					case 'Arrow':
						return (
							<Arrow
								key={node.id}
								ref={ref => {
									setSelectionOverlayRef(node.id, ref);
								}}
								{...commonProps}
								points={node.points}
							/>
						);
				}
			})}
		</React.Fragment>
	);
});

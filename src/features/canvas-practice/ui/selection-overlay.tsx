import * as React from 'react';
import { useAtom } from 'jotai';
import { Rect } from 'react-konva';
import { useCanvasContext } from '../canvas-context';
import { nodeSelectionStore } from '../model/node-selection';

export const SelectionOverlay = React.memo(function SelectionOverlay() {
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const [candidateNodes] = useAtom(nodeSelectionStore.candidateNodes);

	const { setSelectionOverlayRef } = useCanvasContext();

	const nodes = candidateNodes.length > 0 ? candidateNodes : selectedNodes;

	return (
		<React.Fragment>
			{nodes.map(node => (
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
					skewX={node.skewX}
					skewY={node.skewY}
					strokeWidth={1}
					stroke="white"
					strokeScaleEnabled={false}
					listening={false}
				/>
			))}
		</React.Fragment>
	);
});

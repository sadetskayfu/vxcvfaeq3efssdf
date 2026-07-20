import * as React from 'react';
import { useAtom } from 'jotai';
import { Circle } from 'react-konva';
import { backgroundStore } from '../../background';
import { useCanvasContext } from '../../canvas-context';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { LINE_ANCHOR_NAMES } from '../model/types';
import { useLineAnchorsDragging } from '../model/use-line-anchors-dragging';

export const LineAnchors = React.memo(function LineAnchors() {
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const [isNodeDragging] = useAtom(nodesStore.isNodesDraggingAtom);

	const { setLineAnchorsRef } = useCanvasContext();
	const { handleLineAnchorsPointerDown } = useLineAnchorsDragging();

	if (isNodeDragging || selectedNodes.length !== 1) {
		return null;
	}

	const node = selectedNodes[0];

	if (node.type !== 'Line' && node.type !== 'Arrow') {
		return null;
	}

	return (
		<React.Fragment>
			<Circle
				ref={ref => setLineAnchorsRef(node.id, ref)}
				name={LINE_ANCHOR_NAMES.Start}
				radius={6 / zoom}
				x={node.points[0]}
				y={node.points[1]}
				fill="#262626"
				stroke="white"
				strokeScaleEnabled={false}
				strokeWidth={2}
				onPointerDown={handleLineAnchorsPointerDown}
			/>
			<Circle
				ref={ref => setLineAnchorsRef(node.id, ref)}
				name={LINE_ANCHOR_NAMES.Center}
				radius={6 / zoom}
				x={node.points[2]}
				y={node.points[3]}
				fill="#262626"
				stroke="white"
				strokeScaleEnabled={false}
				strokeWidth={2}
				onPointerDown={handleLineAnchorsPointerDown}
			/>
			<Circle
				ref={ref => setLineAnchorsRef(node.id, ref)}
				name={LINE_ANCHOR_NAMES.End}
				radius={6 / zoom}
				x={node.points[4]}
				y={node.points[5]}
				fill="#262626"
				stroke="white"
				strokeScaleEnabled={false}
				strokeWidth={2}
				onPointerDown={handleLineAnchorsPointerDown}
			/>
		</React.Fragment>
	);
});

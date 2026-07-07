import * as React from 'react';
import { useAtom } from 'jotai';
import { Circle } from 'react-konva';
import { useCanvasContext } from '../../canvas-context';
import { isLineNode } from '../../helpers/is-line-node';
import { backgroundStore } from '../../model/background';
import { nodeDraggingStore } from '../../model/node-dragging';
import { nodeSelectionStore } from '../../model/node-selection';
import { LINE_ANCHOR_NAMES } from '../model/types';
import { useLineAnchorsDragging } from '../model/use-line-anchors-dragging';
import type { LineNode } from '../../model/node-manager';

export const LineAnchors = React.memo(function LineAnchors() {
	const [zoom] = useAtom(backgroundStore.zoomAtom);
	const [selectedNodes] = useAtom(nodeSelectionStore.selectedNodes);
	const [isNodeDragging] = useAtom(nodeDraggingStore.isNodesDraggingAtom);

	const { setLineAnchorsRef } = useCanvasContext();
	const { handleLineAnchorsPointerDown } = useLineAnchorsDragging();

	if (!isNodeDragging && selectedNodes.length === 1 && isLineNode(selectedNodes[0].type)) {
		const lineNode = selectedNodes[0] as LineNode;

		return (
			<React.Fragment>
				<Circle
					ref={ref => setLineAnchorsRef(lineNode.id, ref)}
					name={LINE_ANCHOR_NAMES.Start}
					radius={6 / zoom}
					x={lineNode.points[0]}
					y={lineNode.points[1]}
					fill="#262626"
					stroke="rgba(129, 140, 248, 1)"
					strokeScaleEnabled={false}
					strokeWidth={2}
					onPointerDown={handleLineAnchorsPointerDown}
				/>
				<Circle
					ref={ref => setLineAnchorsRef(lineNode.id, ref)}
					name={LINE_ANCHOR_NAMES.End}
					radius={6 / zoom}
					x={lineNode.points[2]}
					y={lineNode.points[3]}
					fill="#262626"
					stroke="rgba(129, 140, 248, 1)"
					strokeScaleEnabled={false}
					strokeWidth={2}
					onPointerDown={handleLineAnchorsPointerDown}
				/>
			</React.Fragment>
		);
	}

	return null;
});

import * as React from 'react';
import { Line } from 'react-konva';
import type { Node, NodeConfig } from 'konva/lib/Node';
import type { Point } from '../../types';

export const SelectionLineOverlay = React.memo(function SelectionLineOverlay({
	id,
	setRef,
	points,
	strokeColor,
    strokeWidth,
}: {
	id: string;
	points: Point[];
	strokeColor: string;
    strokeWidth: number
	setRef: (nodeId: string, node: Node<NodeConfig> | null) => void;
}) {
	return (
		<Line
			ref={ref => setRef(id, ref)}
			points={points.flatMap(point => [point.x, point.y])}
			strokeWidth={strokeWidth}
			stroke={strokeColor}
			strokeScaleEnabled={false}
			listening={false}
		/>
	);
});

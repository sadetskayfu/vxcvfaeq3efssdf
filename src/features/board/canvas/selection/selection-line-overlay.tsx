import * as React from 'react';
import { Line } from 'react-konva';
import type { Point } from '../../types';
import type { Node, NodeConfig } from 'konva/lib/Node';

export const SelectionLineOverlay = React.memo(function SelectionLineOverlay({
	id,
	x,
	y,
	points,
	strokeColor,
	strokeWidth,
	tension,
	closed,
	setRef,
}: {
	id: string;
	points: Point[];
	x: number;
	y: number;
	strokeColor: string;
	strokeWidth: number;
	tension: number,
	closed: boolean
	setRef: (nodeId: string, node: Node<NodeConfig> | null) => void;
}) {
	return (
		<Line
			ref={ref => setRef(id, ref)}
			points={points.flatMap(point => [point.x, point.y])}
			x={x}
			y={y}
			strokeWidth={strokeWidth}
			stroke={strokeColor}
			strokeScaleEnabled={false}
			listening={false}
			tension={tension}
			closed={closed}
		/>
	);
});

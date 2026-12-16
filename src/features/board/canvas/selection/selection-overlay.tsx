import * as React from 'react';
import { Rect } from 'react-konva';
import type { Node, NodeConfig } from 'konva/lib/Node';

export const SelectionOverlay = React.memo(function SelectionOverlay({
	id,
	setRef,
	x,
	y,
	width,
	height,
	rotation,
	strokeColor,
	strokeWidth,
}: {
	id: string;
	x: number;
	y: number;
	width: number;
	height: number;
	rotation: number;
	strokeColor: string;
	strokeWidth: number;
	setRef: (nodeId: string, node: Node<NodeConfig> | null) => void;
}) {
	return (
		<Rect
			ref={ref => setRef(id, ref)}
			x={x}
			y={y}
			width={width}
			height={height}
			rotation={rotation}
			strokeWidth={strokeWidth}
			stroke={strokeColor}
			strokeScaleEnabled={false}
			listening={false}
		/>
	);
});

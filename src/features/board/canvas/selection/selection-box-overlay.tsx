import * as React from 'react';
import { Rect } from 'react-konva';
import type Konva from 'konva';

export const SelectionBoxOverlay = React.memo(function SelectionBoxOverlay({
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
	setRef: (nodeId: string, node: Konva.Node | null) => void;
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

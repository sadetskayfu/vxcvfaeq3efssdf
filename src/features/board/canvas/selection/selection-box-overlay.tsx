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
	scaleX = 1,
	scaleY = 1,
	offsetX = 0,
	offsetY = 0,
	strokeColor,
	strokeWidth,
}: {
	id: string;
	x: number;
	y: number;
	width: number;
	height: number;
	rotation: number;
	/** Масштаб и смещение — у узлов, которые хранят трансформ, а не размеры (штрих от руки). */
	scaleX?: number;
	scaleY?: number;
	offsetX?: number;
	offsetY?: number;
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
			scaleX={scaleX}
			scaleY={scaleY}
			offsetX={offsetX}
			offsetY={offsetY}
			strokeWidth={strokeWidth}
			stroke={strokeColor}
			strokeScaleEnabled={false}
			listening={false}
		/>
	);
});

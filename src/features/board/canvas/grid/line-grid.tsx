import * as React from 'react';
import { Group, Shape } from 'react-konva';
import { getGridOpacities } from './get-grid-opacities';
import { GRID_STEPS } from './grid-steps';
import type { Rect } from '@/features/board/types';

const LineGridLayer = ({
	step,
	opacity,
	lineWidth,
	lineColor,
	bounds,
}: {
	step: number;
	opacity: number;
	lineWidth: number;
	lineColor: string;
	bounds: Rect;
}) => {
	const { x, y, width, height } = bounds;

	if (opacity <= 0) {
		return null;
	}

	const verticalLines: number[] = [];
	const horizontalLines: number[] = [];

	const startX = Math.floor(x / step) * step;
	const startY = Math.floor(y / step) * step;
	const endX = Math.ceil((x + width) / step) * step;
	const endY = Math.ceil((y + height) / step) * step;

	// Vertical lines
	for (let x = startX; x <= endX; x += step) {
		verticalLines.push(x, y, x, y + height);
	}

	// Horizontal lines
	for (let y = startY; y <= endY; y += step) {
		horizontalLines.push(x, y, x + width, y);
	}

	if (verticalLines.length === 0 && horizontalLines.length === 0) {
		return null;
	}

	return (
		<Group opacity={opacity}>
			<Shape
				sceneFunc={context => {
					context.beginPath();
					context.strokeStyle = lineColor;
					context.lineWidth = lineWidth;

					// Vertical lines
					for (let i = 0; i < verticalLines.length; i += 4) {
						context.moveTo(verticalLines[i], verticalLines[i + 1]);
						context.lineTo(verticalLines[i + 2], verticalLines[i + 3]);
					}

					// Horizontal lines
					for (let i = 0; i < horizontalLines.length; i += 4) {
						context.moveTo(horizontalLines[i], horizontalLines[i + 1]);
						context.lineTo(horizontalLines[i + 2], horizontalLines[i + 3]);
					}

					context.stroke();
					context.closePath();
				}}
				perfectDrawEnabled={false}
			/>
		</Group>
	);
};

export function LineGrid({ bounds, zoom, color }: { bounds: Rect; zoom: number; color: string }) {
	const lineWidth = 1 / zoom;
	const opacities = getGridOpacities(zoom);

	return (
		<React.Fragment>
			{GRID_STEPS.map((step, index) => (
				<LineGridLayer
					key={step}
					step={step}
					opacity={opacities[index]}
					lineWidth={lineWidth}
					lineColor={color}
					bounds={bounds}
				/>
			))}
		</React.Fragment>
	);
}

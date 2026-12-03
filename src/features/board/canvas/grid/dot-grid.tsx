import * as React from 'react';
import { Group, Shape } from 'react-konva';
import { getGridOpacities } from './get-grid-opacities';
import { GRID_STEPS } from './grid-steps';
import type { Rect } from '@/features/board/types';
import { COLORS } from '@/shared/tokens/colors';

const DOT_BASE_SIZE = 2;

const DotGridLayer = ({
	step,
	opacity,
	radius,
	bounds,
}: {
	step: number;
	opacity: number;
	radius: number;
	bounds: Rect;
}) => {
	const { x, y, width, height } = bounds;

	if (opacity <= 0 || radius <= 0) {
		return null;
	}

	const dots: number[] = [];

	const startX = Math.floor(x / step) * step;
	const startY = Math.floor(y / step) * step;
	const endX = Math.ceil((x + width) / step) * step;
	const endY = Math.ceil((y + height) / step) * step;

	for (let cx = startX; cx <= endX; cx += step) {
		for (let cy = startY; cy <= endY; cy += step) {
			dots.push(cx, cy);
		}
	}

	if (dots.length === 0) {
		return null;
	}

	return (
		<Group opacity={opacity}>
			<Shape
				sceneFunc={context => {
					context.beginPath();
					context.fillStyle = COLORS['neutral-300'];

					for (let i = 0; i < dots.length; i += 2) {
						const cx = dots[i];
						const cy = dots[i + 1];

						context.moveTo(cx + radius, cy);
						context.arc(cx, cy, radius, 0, Math.PI * 2, false);
					}

					context.fill();
					context.closePath();
				}}
				perfectDrawEnabled={false}
			/>
		</Group>
	);
};

export function DotGrid({ bounds, zoom }: { bounds: Rect; zoom: number }) {
	const radius = DOT_BASE_SIZE / 2 / zoom;
	const opacities = getGridOpacities(zoom);

	return (
		<React.Fragment>
			{GRID_STEPS.map((step, index) => (
				<DotGridLayer
					key={step}
					step={step}
					opacity={opacities[index]}
					radius={radius}
					bounds={bounds}
				/>
			))}
		</React.Fragment>
	);
}

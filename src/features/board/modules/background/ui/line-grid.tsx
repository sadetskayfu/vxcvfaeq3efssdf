import React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Shape } from 'react-konva';
import { boardStore } from '@/features/board/model';
import { useWindowSize } from '@/shared/lib/window-size';
import { getVisibleRect } from '../helpers';
import { backgroundStore } from '../model';
import type { Rect } from '@/features/board/types';
import { useBoardContext } from '@/features/board/board-context';

function getOpacities(zoom: number) {
	const k = 1.2;

	const centers = [2 / (k * 64), 2 / (k * 16), 2 / (k * 4), 2 / k, (2 / k) * 4];

	const opacities = [0, 0, 0, 0, 0, 0];

	if (zoom <= centers[0] / 2) {
		opacities[0] = 1;
	} else if (zoom >= centers[centers.length - 1] * 2) {
		opacities[5] = 1;
	} else {
		for (let i = 0; i < centers.length; i++) {
			const low = centers[i] / 2;
			const high = centers[i] * 2;

			if (zoom >= low && zoom <= high) {
				const t = (zoom - low) / (high - low);

				opacities[i] = 1 - t;
				opacities[i + 1] = t;
				break;
			}
		}
	}

	return {
		layer0: opacities[0], // 5120
		layer1: opacities[1], // 1280
		layer2: opacities[2], // 320
		layer3: opacities[3], // 80
		layer4: opacities[4], // 20
		layer5: opacities[5], // 5
	};
}

const LineGridLayer = ({
	step,
	opacity,
	visibleRect,
	zoom,
}: {
	step: number;
	opacity: number;
	visibleRect: Rect;
	zoom: number;
}) => {
	const { x, y, width, height } = visibleRect;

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
					context.strokeStyle = '#0a0a0a';
					context.lineWidth = 1 / zoom;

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

export const LineGrid = React.memo(function LineGrid() {
	const { showGrid } = useAtomValue(boardStore.boardSettingsAtom);
	const stageZoom = useAtomValue(backgroundStore.zoomAtom);
	const stagePosition = useAtomValue(backgroundStore.backgroundPositionAtom);

	const { windowWidth, windowHeight } = useWindowSize();

	const visibleRect = getVisibleRect({ stagePosition, stageZoom, windowWidth, windowHeight });

	if (!showGrid) {
		return null;
	} 

	const steps = [5120, 1280, 320, 80, 20, 5];
	const opacities = getOpacities(stageZoom);
	const opacityKeys: (keyof typeof opacities)[] = [
		'layer0',
		'layer1',
		'layer2',
		'layer3',
		'layer4',
		'layer5',
	];

	return (
		<React.Fragment>
			{steps.map((step, index) => (
				<LineGridLayer
					key={step}
					step={step}
					opacity={opacities[opacityKeys[index]]}
					visibleRect={visibleRect}
					zoom={stageZoom}
				/>
			))}
		</React.Fragment>
	);
});

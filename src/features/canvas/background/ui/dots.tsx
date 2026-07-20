import * as React from 'react';
import { useAtom } from 'jotai';
import { boardStore } from '../../board';
import { backgroundStore } from '../model';

function getOpacities(zoom: number) {
	let op1, op2, op3;
	if (zoom >= 1) {
		// Диапазон [1, 4]
		op1 = (zoom - 1) / 3;
		op2 = 1 - op1;
		op3 = 0;
	} else {
		// Диапазон [0.2, 1]
		op3 = (1 - zoom) / 0.8;
		op2 = 1 - op3;
		op1 = 0;
	}
	// Ограничиваем значения в пределах [0,1] (на случай выхода за границы)
	return {
		block1: Math.min(1, Math.max(0, op1)),
		block2: Math.min(1, Math.max(0, op2)),
		block3: Math.min(1, Math.max(0, op3)),
	};
}

export function Dots() {
	const [showGrid] = useAtom(boardStore.showGrid);
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);

	if (!showGrid) return null;

	const opacities = getOpacities(zoom);

	return (
		<React.Fragment>
			<div
				className="absolute inset-0"
				style={
					{
						opacity: opacities.block1,
						backgroundImage: `radial-gradient(var(--color-neutral-700) var(--dot-size),transparent var(--dot-size)
        )`,
						backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
						backgroundPosition: `${backgroundPosition.x}px ${backgroundPosition.y}px`,
						'--dot-size': `${1 * zoom}px`,
					} as React.CSSProperties
				}
			/>
			<div
				className="absolute inset-0"
				style={
					{
						opacity: opacities.block2,
						backgroundImage: `radial-gradient(var(--color-neutral-700) var(--dot-size),transparent var(--dot-size)
        )`,
						backgroundSize: `${40 * zoom}px ${40 * zoom}px`,
						backgroundPosition: `${backgroundPosition.x}px ${backgroundPosition.y}px`,
						'--dot-size': `${2 * zoom}px`,
					} as React.CSSProperties
				}
			/>
			<div
				className="absolute inset-0"
				style={
					{
						opacity: opacities.block3,
						backgroundImage: `radial-gradient(var(--color-neutral-700) var(--dot-size),transparent var(--dot-size)
        )`,
						backgroundSize: `${80 * zoom}px ${80 * zoom}px`,
						backgroundPosition: `${backgroundPosition.x}px ${backgroundPosition.y}px`,
						'--dot-size': `${4 * zoom}px`,
					} as React.CSSProperties
				}
			/>
		</React.Fragment>
	);
}

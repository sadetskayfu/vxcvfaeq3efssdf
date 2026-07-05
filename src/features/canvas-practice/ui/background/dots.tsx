import * as React from 'react';
import { useAtom } from 'jotai';
import { backgroundStore } from '../../model/background';
import { boardStore } from '../../model/board';

export function Dots() {
	const [showGrid] = useAtom(boardStore.showGrid);
	const [backgroundPosition] = useAtom(backgroundStore.backgroundPositionAtom);
	const [zoom] = useAtom(backgroundStore.zoomAtom);

	if (!showGrid) return null;

	return (
		<div
			className="absolute inset-0"
			style={
				{
					backgroundImage: `radial-gradient(
          var(--color-neutral-700) var(--dot-size),
          transparent var(--dot-size)
        )`,
					backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
					backgroundPosition: `${backgroundPosition.x}px ${backgroundPosition.y}px`,
					'--dot-size': `${2 * zoom}px`,
				} as React.CSSProperties
			}
		/>
	);
}

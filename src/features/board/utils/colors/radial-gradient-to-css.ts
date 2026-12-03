import { clamp } from '@/shared/utils';
import { rgbaToCss } from './rgba-to-css';
import type { RadialColor } from '../../model/color';

export function radialGradientToCss({ position, stops }: RadialColor): string {
	if (stops.length === 0) {
		return 'radial-gradient(circle at center, transparent, transparent)';
	}

	const center = `${clamp(position.x, 0, 100)}% ${clamp(position.y, 0, 100)}%`;
	const sorted = [...stops].sort((a, b) => a.position - b.position);

	const stopStrings = sorted.map(({ rgba, position: stopPosition }) => {
		const pos = clamp(stopPosition, 0, 100);

		return `${rgbaToCss(rgba)} ${pos}%`;
	});

	return `radial-gradient('circle' at ${center}, ${stopStrings.join(', ')})`;
}

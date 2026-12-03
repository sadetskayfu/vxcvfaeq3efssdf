import { clamp } from '@/shared/utils';
import { rgbaToCss } from './rgba-to-css';
import type { LinearColor } from '../../model/color';

export function linearGradientToCss({ angle, stops }: LinearColor): string {
	if (stops.length === 0) {
		return 'linear-gradient(0deg, transparent, transparent)';
	}

	const sorted = [...stops].sort((a, b) => a.position - b.position);

	const stopStrings = sorted.map(({ rgba, position }) => {
		const pos = clamp(position, 0, 100);

		return `${rgbaToCss(rgba)} ${pos}%`;
	});

	return `linear-gradient(${angle}deg, ${stopStrings.join(', ')})`;
}

import { linearGradientToCss } from './linear-gradient-to-css';
import { radialGradientToCss } from './radial-gradient-to-css';
import { rgbaToCss } from './rgba-to-css';
import type { Color } from '../../model/color';

export function colorToCss(color: Color) {
	switch (color.type) {
		case 'solid':
			return rgbaToCss(color.rgba);
		case 'linear':
			return linearGradientToCss(color);
		case 'radial':
			return radialGradientToCss(color);
		default:
			return '';
	}
}

import { clamp } from '@/shared/utils';
import type { Rgba } from '../../model/color';

export function rgbaToCss({ r, g, b, a }: Rgba): string {
	const R = Math.round(clamp(r, 0, 255));
	const G = Math.round(clamp(g, 0, 255));
	const B = Math.round(clamp(b, 0, 255));
	const A = clamp(a, 0, 1);

	return `rgba(${R}, ${G}, ${B}, ${A})`;
}

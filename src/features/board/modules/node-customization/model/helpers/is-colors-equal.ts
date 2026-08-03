import type { ColorValue, OpacityValue } from '../types';

type Color = {
	color: ColorValue | null;
	opacity: OpacityValue;
};

export function isColorsEqual(color1: Color, color2: Color) {
	return color1.color === color2.color && color1.opacity === color2.opacity;
}

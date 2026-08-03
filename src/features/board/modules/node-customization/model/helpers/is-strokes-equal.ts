import type { ColorValue, OpacityValue, StrokeStyleValue, StrokeWidthValue } from '../types';

type Stroke = {
	strokeColor: ColorValue | null;
	strokeOpacity: OpacityValue;
	strokeStyle: StrokeStyleValue;
	strokeWidth: StrokeWidthValue;
};

export function isStrokesEqual(stroke1: Stroke, stroke2: Stroke) {
	return (
		stroke1.strokeColor === stroke2.strokeColor &&
		stroke1.strokeOpacity === stroke2.strokeOpacity &&
		stroke1.strokeStyle === stroke2.strokeStyle &&
		stroke1.strokeWidth === stroke2.strokeWidth
	);
}

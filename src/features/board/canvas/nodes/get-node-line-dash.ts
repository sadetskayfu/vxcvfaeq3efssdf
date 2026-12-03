import type { NodeStrokeStyle } from '../../model/nodes';

export function getNodeLineDash(
	strokeStyle: NodeStrokeStyle,
	strokeWidth: number,
	rounded?: boolean
) {
	switch (strokeStyle) {
		case 'solid':
			return undefined;
		case 'dashed':
			return [strokeWidth * 5, strokeWidth * 5];
		case 'dotted':
			return rounded ? [0, strokeWidth * 2] : [strokeWidth, strokeWidth];
		default:
			return undefined;
	}
}

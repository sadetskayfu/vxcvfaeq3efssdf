import { MIN_BOX_NODE_SIZE } from '../../constants';
import { round } from '../../utils/geometry';

export function applyFlipToBox(
	box: {
		x: number;
		y: number;
		width: number;
		height: number;
		rotation: number;
		scaleX: number;
		scaleY: number;
	},
	oldFlipped: {
		flippedX: boolean;
		flippedY: boolean;
	},
	snapToPixel: boolean,
) {
	const rotationInRadians = (box.rotation * Math.PI) / 180;

	const cosine = Math.cos(rotationInRadians);
	const sine = Math.sin(rotationInRadians);
	const shiftAlongX = Math.min(0, box.scaleX * box.width);
	const shiftAlongY = Math.min(0, box.scaleY * box.height);

	const flippedX = oldFlipped.flippedX !== box.scaleX < 0;
	const flippedY = oldFlipped.flippedY !== box.scaleY < 0;
	const x = round(box.x + shiftAlongX * cosine - shiftAlongY * sine, snapToPixel)
	const y = round(box.y + shiftAlongX * sine + shiftAlongY * cosine, snapToPixel)
	const width = round(Math.max(Math.abs(box.width * box.scaleX), MIN_BOX_NODE_SIZE), snapToPixel)
	const height = round(Math.max(Math.abs(box.height * box.scaleY), MIN_BOX_NODE_SIZE), snapToPixel)

	return {
		x,
		y,
		width,
		height,
		flippedX,
		flippedY,
		rotation: round(box.rotation, snapToPixel),
	};
}

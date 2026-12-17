import { roundTo } from '@/shared/utils';
import { MIN_BOX_NODE_SIZE, ROUNDING_DECIMALS } from '../../constants';

export function NormalizeTransformedBox(box: {
	x: number;
	y: number;
	width: number;
	height: number;
	rotation: number;
	scaleX: number;
	scaleY: number;
	oldflippedX: boolean;
	oldflippedY: boolean;
}) {
	const rotationInRadians = (box.rotation * Math.PI) / 180;

	const cosine = Math.cos(rotationInRadians);
	const sine = Math.sin(rotationInRadians);
	const shiftAlongX = Math.min(0, box.scaleX * box.width);
	const shiftAlongY = Math.min(0, box.scaleY * box.height);

	const flippedX = box.oldflippedX !== box.scaleX < 0;
	const flippedY = box.oldflippedY !== box.scaleY < 0;
	const rotation = roundTo(box.rotation, 1);
	const x = roundTo(box.x + shiftAlongX * cosine - shiftAlongY * sine, ROUNDING_DECIMALS);
	const y = roundTo(box.y + shiftAlongX * sine + shiftAlongY * cosine, ROUNDING_DECIMALS);
	const width = roundTo(
		Math.max(Math.abs(box.width * box.scaleX), MIN_BOX_NODE_SIZE),
		ROUNDING_DECIMALS
	);
	const height = roundTo(
		Math.max(Math.abs(box.height * box.scaleY), MIN_BOX_NODE_SIZE),
		ROUNDING_DECIMALS
	);

	return {
		x,
		y,
		width,
		height,
		flippedX,
		flippedY,
		rotation,
	};
}

import { normalizeAngle, round, roundPoint } from '../geometry';
import type { Direction } from '../../types';

export function getBoxCenter(box: {
	x: number;
	y: number;
	width: number;
	height: number;
	rotation?: number;
}) {
	const rotationInRadians = box.rotation ? (box.rotation * Math.PI) / 180 : 0;
	const halfWidth = box.width / 2;
	const halfHeight = box.height / 2;

	return {
		x: box.x + halfWidth * Math.cos(rotationInRadians) - halfHeight * Math.sin(rotationInRadians),
		y: box.y + halfWidth * Math.sin(rotationInRadians) + halfHeight * Math.cos(rotationInRadians),
	};
}

function getTopLeftByCenter(
	center: { x: number; y: number },
	size: { width: number; height: number },
	rotation: number
) {
	const rotationInRadians = (rotation * Math.PI) / 180;
	const halfWidth = size.width / 2;
	const halfHeight = size.height / 2;

	return {
		x:
			center.x -
			(halfWidth * Math.cos(rotationInRadians) - halfHeight * Math.sin(rotationInRadians)),
		y:
			center.y -
			(halfWidth * Math.sin(rotationInRadians) + halfHeight * Math.cos(rotationInRadians)),
	};
}

export function mirrorBoxNode<
	NodeType extends {
		x: number;
		y: number;
		width: number;
		height: number;
		rotation?: number;
		flippedX?: boolean;
		flippedY?: boolean;
	},
>(node: NodeType, direction: Direction, axis: number, roundToPixel: boolean): NodeType {
	const center = getBoxCenter(node);
	const mirroredCenter =
		direction === 'horizontal'
			? { x: 2 * axis - center.x, y: center.y }
			: { x: center.x, y: 2 * axis - center.y };

	const mirroredRotation = node.rotation ? normalizeAngle(-node.rotation) : 0;
	const topLeft = roundPoint(
		getTopLeftByCenter(mirroredCenter, node, mirroredRotation),
		roundToPixel
	);

	return {
		...node,
		...topLeft,
		...(node.rotation !== undefined && {
			rotation: round(mirroredRotation, roundToPixel),
		}),
		...(node.flippedX !== undefined &&
			node.flippedY !== undefined && {
				flippedX: direction === 'horizontal' ? !node.flippedX : node.flippedX,
				flippedY: direction === 'vertical' ? !node.flippedY : node.flippedY,
			}),
	};
}

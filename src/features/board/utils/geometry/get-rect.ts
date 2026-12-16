import type { Rect } from '../../types';

export function getRect({
	x,
	y,
	width,
	height,
	rotation,
	scaleX,
	scaleY,
}: {
	x: number;
	y: number;
	width: number;
	height: number;
	rotation?: number;
	scaleX?: number;
	scaleY?: number;
}): Rect {
	const scaledWidth = width * (scaleX ?? 1);
	const scaledHeight = height * (scaleY ?? 1);
	const rotationInRadians = ((rotation ?? 0) * Math.PI) / 180;
	const cosine = Math.cos(rotationInRadians);
	const sine = Math.sin(rotationInRadians);

	const corners = [
		{ offsetX: 0, offsetY: 0 },
		{ offsetX: scaledWidth, offsetY: 0 },
		{ offsetX: scaledWidth, offsetY: scaledHeight },
		{ offsetX: 0, offsetY: scaledHeight },
	].map(({ offsetX, offsetY }) => ({
		x: x + offsetX * cosine - offsetY * sine,
		y: y + offsetX * sine + offsetY * cosine,
	}));

	const cornerXs = corners.map(corner => corner.x);
	const cornerYs = corners.map(corner => corner.y);

	const minX = Math.min(...cornerXs);
	const minY = Math.min(...cornerYs);
	const maxX = Math.max(...cornerXs);
	const maxY = Math.max(...cornerYs);

	return {
		x: minX,
		y: minY,
		width: maxX - minX,
		height: maxY - minY,
	};
}

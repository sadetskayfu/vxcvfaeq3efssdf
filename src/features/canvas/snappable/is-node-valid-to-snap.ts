import type Konva from 'konva';

export function isRotationValidToSnap(rotation: number) {
	return rotation === 0 || rotation === 90 || rotation === 180 || rotation === -90;
}

export function isNodeValidToSnap(node: Konva.Node | null | undefined) {
	if (!node) {
		return false;
	}

	const rotation = Math.round(node.rotation());

	if (!isRotationValidToSnap(rotation)) {
		return false;
	}

	return true;
}

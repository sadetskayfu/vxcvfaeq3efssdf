export function isRotationValid(rotation: number) {
	const roundedRot = Math.round(rotation);
	
	return (
		roundedRot === 0 ||
		roundedRot === 90 ||
		roundedRot === 180 ||
		roundedRot === -90 ||
		roundedRot === -180
	);
}

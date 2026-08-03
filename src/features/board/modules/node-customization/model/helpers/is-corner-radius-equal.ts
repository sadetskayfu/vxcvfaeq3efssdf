import type { CornerRadiusValue } from '../types';

export function isCornerRadiusEqual(
	cornerRadius1: CornerRadiusValue,
	cornerRadius2: CornerRadiusValue
) {
	return (
		cornerRadius1[0] === cornerRadius2[0] &&
		cornerRadius1[1] === cornerRadius2[1] &&
		cornerRadius1[2] === cornerRadius2[2] &&
		cornerRadius1[3] === cornerRadius2[3]
	);
}

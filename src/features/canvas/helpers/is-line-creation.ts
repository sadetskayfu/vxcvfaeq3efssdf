import type { Mode } from "../board";

export function isLineCreation(mode: Mode): mode is 'line-creation' | 'arrow-creation' {
	if (mode === 'line-creation' || mode === 'arrow-creation') {
		return true;
	}

	return false;
}

import type { Mode } from '../model/board/types';

export function isLineCreation(mode: Mode): mode is 'line-creation' | 'arrow-creation' {
	if (mode === 'line-creation' || mode === 'arrow-creation') {
		return true;
	}

	return false;
}

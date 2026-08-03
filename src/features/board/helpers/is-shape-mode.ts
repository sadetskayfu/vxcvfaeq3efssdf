import type { Mode } from '../model';

export function isShapeMode(mode: Mode): mode is 'rectangle' | 'ellipse' {
	return mode === 'rectangle' || mode === 'ellipse';
}

import type { Mode } from '../model';

export function isDrawingMode(mode: Mode): mode is 'pen' | 'eraser' | 'precision-eraser' {
	return mode === 'pen' || mode === 'eraser' || mode === 'precision-eraser';
}

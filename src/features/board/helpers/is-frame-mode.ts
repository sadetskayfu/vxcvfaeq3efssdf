import type { Mode } from '../model';

export function isFrameMode(
	mode: Mode
): mode is 'A4 Portrait' | 'A4 Landscape' | '16:9' | '4:3' | '1:1' {
	return (
		mode === 'A4 Portrait' ||
		mode === 'A4 Landscape' ||
		mode === '16:9' ||
		mode === '4:3' ||
		mode === '1:1'
	);
}

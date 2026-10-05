import type { Mode } from '../model';

export function isFrameCreationMode(mode: Mode) {
	return (
		mode === 'A4 Portrait' ||
		mode === 'A4 Landscape' ||
		mode === '16:9' ||
		mode === '4:3' ||
		mode === '1:1'
	);
}

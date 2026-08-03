import { useAtomValue } from 'jotai';
import { Circle } from 'react-konva';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { backgroundStore } from '../../background';
import { drawingStore } from '../model';

export function EraserCursor() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const size = useAtomValue(drawingStore.eraserSizeAtom);

	const { cursorPosition } = useCursorPosition();

	const eraserSize = Math.max(1, size * zoom);
	const halfEraserSize = eraserSize / 2;

	return (
		<Circle
			x={cursorPosition.x}
			y={cursorPosition.y}
			radius={halfEraserSize}
			stroke="#737373"
			listening={false}
			perfectDrawEnabled={false}
			strokeScaleEnabled={false}
		/>
	);
}

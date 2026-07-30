import { useAtomValue } from 'jotai';
import { Circle } from 'react-konva';
import { useCursorPosition } from '@/shared/lib/cursor-position';
import { backgroundStore } from '../../background';
import { drawingStore } from '../model';

export function PenCursor() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const preset = useAtomValue(drawingStore.getActivePreset);

	const { cursorPosition } = useCursorPosition();

	const penSize = Math.max(1, preset.strokeWidth * zoom);
	const halfPenSize = penSize / 2;

	return (
		<Circle
			x={cursorPosition.x}
			y={cursorPosition.y}
			radius={halfPenSize}
			stroke="#737373"
			listening={false}
			perfectDrawEnabled={false}
			strokeScaleEnabled={false}
		/>
	);

	// return (
	// 	<span
	// 		className="block absolute left-0 top-0 pointer-events-none border border-neutral-500 rounded-full"
	// 		style={{
	// 			width: `${penSize}px`,
	// 			height: `${penSize}px`,
	// 			translate: `${cursorPosition.x - halfPenSize}px ${cursorPosition.y - halfPenSize}px`,
	// 		}}
	// 	/>
	// );
}

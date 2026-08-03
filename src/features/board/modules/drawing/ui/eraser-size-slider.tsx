import { useAtom } from 'jotai';
import { Slider } from '@/features/board/ui';
import { drawingStore } from '../model';

export function EraserSizeSlider() {
	const [size, setSize] = useAtom(drawingStore.eraserSizeAtom);

	return (
		<Slider label="Eraser size" value={size} onValueChange={setSize} min={1} max={10} step={1} />
	);
}

import { useAtomValue } from 'jotai';
import { Line } from 'react-konva';
import { drawingStore } from '../model';
import { backgroundStore } from '../../background';

export function EraserTrail() {
	const zoom = useAtomValue(backgroundStore.zoomAtom)
	const isErasing = useAtomValue(drawingStore.isErasingAtom);
	const isPrecisionErasing = useAtomValue(drawingStore.isPrecisionErasingAtom)
	const eraserSize = useAtomValue(drawingStore.eraserSizeAtom)
	const trailPoints = useAtomValue(drawingStore.eraserTrailPointsAtom);

	if ((!isErasing && !isPrecisionErasing) || trailPoints.length === 0) {
		return;
	}

	const strokeWidth = isErasing ? 10 : isPrecisionErasing ? Math.max(1, eraserSize * zoom) : 0

	return (
		<Line
			points={trailPoints.flatMap(point => [point.x, point.y])}
			stroke="#404040"
			strokeWidth={strokeWidth}
			tension={0.5}
            listening={false}
            perfectDrawEnabled={false}
            strokeScaleEnabled={false}
            lineCap='round'
            lineJoin='round'
		/>
	);
}

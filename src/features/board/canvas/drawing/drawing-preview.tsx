import { useAtomValue } from 'jotai';
import { Shape } from 'react-konva';
import { getFreehandOutline, traceOutline } from '../../modules/freehand';
import { colorPresetsStore } from '../../store/color-presets';
import { drawingPresetsStore } from '../../store/drawing-presets';
import type { PenPreview } from './use-pen';

/**
 * Штрих, который рисуется прямо сейчас: стилем активного пресета, без записи в стор (ручка сама
 * перерисовывает слой на каждое движение).
 *
 * Открытый пресет выглядит как готовый узел: тело `fillColor` с обводкой `strokeColor`.
 * У замкнутого во время рисования только тело цвета `strokeColor`: замыкание и заливка внутренности
 * появляются у готового узла после отпускания.
 */
export function DrawingPreview({ preview }: { preview: PenPreview }) {
	const preset = useAtomValue(drawingPresetsStore.getActiveDrawingPreset);
	const strokeColor = useAtomValue(colorPresetsStore.getColorCssStringByIndex(preset.strokeColor));
	const fillColor = useAtomValue(colorPresetsStore.getColorCssStringByIndex(preset.fillColor));

	return (
		<Shape
			ref={preview.shapeRef}
			listening={false}
			opacity={preset.opacity}
			fill={preset.closed ? strokeColor : fillColor}
			fillEnabled={preset.closed || preset.fillColor !== null}
			stroke={strokeColor}
			strokeWidth={preset.strokeWidth}
			strokeEnabled={!preset.closed && preset.strokeWidth > 0}
			lineJoin="round"
			sceneFunc={(context, shape) => {
				const stroke = preview.getStroke();

				if (!stroke || stroke.points.length === 0) {
					return;
				}

				context.beginPath();
				traceOutline(context, getFreehandOutline(stroke));
				context.fillStrokeShape(shape);
			}}
		/>
	);
}

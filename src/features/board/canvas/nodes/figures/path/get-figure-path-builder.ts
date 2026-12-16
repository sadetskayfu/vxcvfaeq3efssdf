import { FIGURE_TYPE_VALUES, getFigureSvgString } from '@/features/board/model/nodes';
import { buildEllipsePath } from './build-ellipse-path';
import { buildRectPath } from './build-rect-path';
import { buildSpeechBubblePath } from './build-speech-bubble-path';
import { createFigurePathBuilder } from './create-figure-path-builder';
import type { FigurePathBuilder } from './create-figure-path-builder';
import type { FigureType } from '@/features/board/model/nodes';

let builders: Record<FigureType, FigurePathBuilder> | undefined;

function initBuilders() {
	const result = {} as Record<FigureType, FigurePathBuilder>;

	FIGURE_TYPE_VALUES.forEach(figureType => {
		switch (figureType) {
			case 'rect':
				result[figureType] = buildRectPath;
				break;
			case 'ellipse':
				result[figureType] = buildEllipsePath;
				break;
			case 'speechBubble':
				result[figureType] = buildSpeechBubblePath;
				break;
			default:
				result[figureType] = createFigurePathBuilder(getFigureSvgString(figureType));
		}
	});

	return result;
}

export function getFigurePathBuilder(figureType: FigureType): FigurePathBuilder {
	if (!builders) {
		builders = initBuilders();
	}

	return builders[figureType];
}

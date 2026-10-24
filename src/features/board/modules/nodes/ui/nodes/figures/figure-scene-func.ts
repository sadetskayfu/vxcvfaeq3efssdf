import { EMPTY_OBJECT } from '@/shared/constants';
import { getLineDash } from '../../../helpers';
import type { FigurePathBuilder } from './path/create-figure-path-builder';
import type { StrokeStyleValue } from '@/features/board/modules/node-customization';
import type { Context } from 'konva/lib/Context';
import type { Shape } from 'konva/lib/Shape';

export type FigureSceneFuncParams = {
	fillColor?: string;
	strokeColor?: string;
	strokeEnabled?: boolean;
	strokeWidth?: number;
	strokeStyle?: StrokeStyleValue;
	cornerRadius?: [number, number, number, number];
};

export function figureSceneFunc(
	context: Context,
	shape: Shape,
	pathBuilder: FigurePathBuilder,
	params: FigureSceneFuncParams | undefined = EMPTY_OBJECT
) {
	const {
		fillColor = 'transparent',
		strokeColor = 'transparent',
		strokeEnabled = false,
		strokeWidth = 1,
		strokeStyle = 'solid',
	} = params;

	const path = pathBuilder(shape, params);

	context.fillStyle = fillColor;
	context.fill(path);

	if (!strokeEnabled) {
		return;
	}

	context.save();

	try {
		context.clip(path);

		context.lineWidth = strokeWidth * 2;
		context.strokeStyle = strokeColor;
		context.lineJoin = 'miter';
		context.lineCap = 'butt';

		const lineDash = getLineDash(strokeStyle, strokeWidth);

		context.setLineDash(lineDash ?? []);

		context.stroke(path);
	} finally {
		context.restore();
	}
}

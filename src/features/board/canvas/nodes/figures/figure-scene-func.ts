import { EMPTY_OBJECT } from '@/shared/utils';
import { getNodeLineDash } from '../get-node-line-dash';
import type { FigurePathBuilder } from './path/create-figure-path-builder';
import type { NodeStrokeStyle } from '@/features/board/model/nodes';
import type { NodeCornerRadius } from '@/features/board/model/nodes/shared/node-corner-radius';
import type { Context } from 'konva/lib/Context';
import type { Shape } from 'konva/lib/Shape';

export type FigureSceneFuncParams = {
	fillColor?: string;
	strokeColor?: string;
	strokeEnabled?: boolean;
	strokeWidth?: number;
	strokeStyle?: NodeStrokeStyle;
	cornerRadius?: NodeCornerRadius;
};

function isSvgExportContext(context: Context) {
	const nativeContext = (context as unknown as { _context?: { getSerializedSvg?: unknown } })
		._context;

	return typeof nativeContext?.getSerializedSvg === 'function';
}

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

	const isSvg = isSvgExportContext(context);
	const path = isSvg ? null : pathBuilder(shape, params);

	context.fillStyle = fillColor;
	// context.shadowColor = fillColor
	// context.shadowBlur = 100
	// context.shadowOffsetX = 20
	// context.shadowOffsetY = 20

	if (path) {
		context.fill(path);
	} else {
		pathBuilder.drawPath(context, shape, params);
		context.fill();
	}

	if (!strokeEnabled) {
		return;
	}

	context.save();

	try {
		if (path) {
			context.clip(path);
		} else {
			pathBuilder.drawPath(context, shape, params);
			context.clip();
		}

		context.lineWidth = strokeWidth * 2;
		context.strokeStyle = strokeColor;
		context.lineJoin = 'miter';
		context.lineCap = 'butt';

		const lineDash = getNodeLineDash(strokeStyle, strokeWidth);

		context.setLineDash(lineDash ?? []);

		if (path) {
			context.stroke(path);
		} else {
			pathBuilder.drawPath(context, shape, params);
			context.stroke();
		}
	} finally {
		context.restore();
	}
}

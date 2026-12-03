import { drawRotateHit, drawRotateIcon } from './draw-rotate-icon';
import type { Rect } from 'konva/lib/shapes/Rect';

export function setAnchorStyles(
	anchor: Rect,
	{
		transformerWidth,
		transformerHeight,
		anchorSize,
		rotaterSize,
		strokeColor,
		fillColor,
	}: {
		transformerWidth: number;
		transformerHeight: number;
		anchorSize: number;
		rotaterSize: number;
		strokeColor: string;
		fillColor: string;
	}
) {
	if (
		anchor.hasName('middle-right') ||
		anchor.hasName('middle-left') ||
		anchor.hasName('top-center') ||
		anchor.hasName('bottom-center')
	) {
		anchor.fill('transparent');
		anchor.stroke('transparent');
	}

	if (anchor.hasName('middle-right')) {
		anchor.height(transformerHeight);
		anchor.position({ y: anchorSize, x: transformerWidth });
	}
	if (anchor.hasName('middle-left')) {
		anchor.height(transformerHeight);
		anchor.position({ y: anchorSize, x: 0 });
	}
	if (anchor.hasName('top-center')) {
		anchor.width(transformerWidth);
		anchor.position({ y: 0, x: anchorSize });
	}
	if (anchor.hasName('bottom-center')) {
		anchor.width(transformerWidth);
		anchor.position({ y: transformerHeight, x: anchorSize });
	}

	if (anchor.hasName('rotater')) {
		anchor.size({ width: rotaterSize, height: rotaterSize });
		anchor.offset({ x: rotaterSize / 2, y: rotaterSize / 2 });
		anchor.sceneFunc((ctx, shape) =>
			drawRotateIcon(ctx, shape, { size: rotaterSize, fillColor, strokeColor })
		);
		anchor.hitFunc(drawRotateHit);
	}
}

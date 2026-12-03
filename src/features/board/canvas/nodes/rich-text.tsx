import * as React from 'react';
import { Rect, Shape } from 'react-konva';
import { drawLayout, layout } from 'render-tag';
import type { ShapeConfig } from 'konva/lib/Shape';
import type { LayoutResult } from 'render-tag';

export function RichText({
	id,
	html,
	width,
	fontFamily,
	maxHeight,
	editing,
	onTextHeightChange,
	getOffsetY,
	...otherProps
}: ShapeConfig & {
	id: string;
	html: string;
	width: number;
	fontFamily: string;
	maxHeight?: number;
	editing: boolean;
	getOffsetY?: (textHeight: number) => number;
	onTextHeightChange?: (height: number) => void;
}) {
	const [layoutResult, setLayoutResult] = React.useState<LayoutResult | null>(null);
	const [textHeight, setTextHeight] = React.useState<number>(0);

	React.useEffect(() => {
		if (!html) {
			setLayoutResult(null);
			return;
		}

		const result = layout({ html, width });
		const adjustedheight =
			typeof maxHeight === 'number' ? Math.min(maxHeight, result.height) : result.height;

		onTextHeightChange?.(adjustedheight);

		setTextHeight(adjustedheight);
		setLayoutResult(result);
	}, [html, width, fontFamily, maxHeight, onTextHeightChange]);

	if (!layoutResult) {
		return <Rect width={width} />;
	}

	return (
		<Shape
			id={`${id}__text`}
			width={width}
			height={textHeight}
			sceneFunc={ctx => {
				if (!layoutResult || editing) {
					return;
				}

				if (typeof maxHeight === 'number') {
					ctx.save();
					ctx.beginPath();
					ctx.rect(0, 0, width, textHeight);
					ctx.clip();

					drawLayout({ layout: layoutResult, width, ctx: ctx._context });

					ctx.restore();
				} else {
					drawLayout({ layout: layoutResult, width, ctx: ctx._context });
				}
			}}
			hitFunc={(ctx, shape) => {
				ctx.beginPath();
				ctx.rect(0, 0, width, textHeight);
				ctx.closePath();
				ctx.fillStrokeShape(shape);
			}}
			offsetY={getOffsetY?.(textHeight)}
			{...otherProps}
		/>
	);
}

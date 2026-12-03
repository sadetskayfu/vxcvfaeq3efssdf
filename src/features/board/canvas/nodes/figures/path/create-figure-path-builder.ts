import { drawSvgPath } from './draw-svg-path';
import type { Context } from 'konva/lib/Context';
import type { Shape } from 'konva/lib/Shape';

type SvgViewBox = {
	x: number;
	y: number;
	width: number;
	height: number;
};

type CachedPath = {
	width: number;
	height: number;
	path: Path2D;
};

export type FigurePathBuilderParams = {
	cornerRadius?: [number, number, number, number]
}

export type FigurePathBuilder = ((shape: Shape, params?: FigurePathBuilderParams) => Path2D) & {
	/**
	 * Draws the same geometry with canvas commands. Used by the SVG export,
	 * because `svgcanvas` cannot consume a `Path2D` argument.
	 */
	drawPath: (context: Context, shape: Shape, params?: FigurePathBuilderParams) => void;
};

function decodeSvg(svg: string): string {
	const base64Prefix = 'data:image/svg+xml;base64,';
	const urlPrefix = 'data:image/svg+xml,';

	if (svg.startsWith(base64Prefix)) {
		return atob(svg.slice(base64Prefix.length));
	}

	if (svg.startsWith(urlPrefix)) {
		return decodeURIComponent(svg.slice(urlPrefix.length));
	}

	return svg;
}

function getAttribute(svg: string, name: string): string | undefined {
	const match = svg.match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'));

	return match?.[2];
}

function parseViewBox(svg: string): SvgViewBox {
	const viewBoxAttribute = getAttribute(svg, 'viewBox');

	if (viewBoxAttribute) {
		const values = viewBoxAttribute
			.trim()
			.split(/[\s,]+/)
			.map(Number);

		const [x, y, width, height] = values;

		if (values.length >= 4 && values.every(Number.isFinite) && width > 0 && height > 0) {
			return { x, y, width, height };
		}

		throw new Error(`Invalid SVG viewBox: ${viewBoxAttribute}`);
	}

	const width = Number.parseFloat(getAttribute(svg, 'width') ?? '');
	const height = Number.parseFloat(getAttribute(svg, 'height') ?? '');

	return {
		x: 0,
		y: 0,
		width: Number.isFinite(width) && width > 0 ? width : 300,
		height: Number.isFinite(height) && height > 0 ? height : 300,
	};
}

export function createFigurePathBuilder(svg: string): FigurePathBuilder {
	const source = decodeSvg(svg);

	const pathMatch = source.match(/<path\b[^>]*\bd\s*=\s*(["'])([\s\S]*?)\1/i);

	if (!pathMatch) {
		throw new Error('No SVG path d found');
	}

	const pathData = pathMatch[2];
	const viewBox = parseViewBox(source);

	let originalPath: Path2D | undefined;

	const cache = new WeakMap<Shape, CachedPath>();

	const builder = ((shape: Shape): Path2D => {
		const width = shape.width();
		const height = shape.height();

		const cached = cache.get(shape);

		if (cached && cached.width === width && cached.height === height) {
			return cached.path;
		}

		originalPath ??= new Path2D(pathData);

		const scaleX = width / viewBox.width;
		const scaleY = height / viewBox.height;

		const scaledPath = new Path2D();

		scaledPath.addPath(originalPath, {
			a: scaleX,
			b: 0,
			c: 0,
			d: scaleY,
			e: -viewBox.x * scaleX,
			f: -viewBox.y * scaleY,
		});

		cache.set(shape, {
			width,
			height,
			path: scaledPath,
		});

		return scaledPath;
	}) as FigurePathBuilder;

	builder.drawPath = (context, shape) => {
		const width = shape.width();
		const height = shape.height();
		const scaleX = width / viewBox.width;
		const scaleY = height / viewBox.height;

		context.beginPath();
		drawSvgPath(
			context,
			pathData,
			scaleX,
			scaleY,
			-viewBox.x * scaleX,
			-viewBox.y * scaleY
		);
	};

	return builder;
}

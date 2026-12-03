/**
 * Minimal canvas-like sink used by the figure path builders. Both `Path2D` and
 * Konva's 2D context implement these methods, so the same geometry code can be
 * reused for the board and for the SVG export.
 */
export type PathSink = {
	rect(x: number, y: number, width: number, height: number): void;
	moveTo(x: number, y: number): void;
	lineTo(x: number, y: number): void;
	bezierCurveTo(
		cp1x: number,
		cp1y: number,
		cp2x: number,
		cp2y: number,
		x: number,
		y: number
	): void;
	arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void;
	ellipse(
		x: number,
		y: number,
		radiusX: number,
		radiusY: number,
		rotation: number,
		startAngle: number,
		endAngle: number,
		counterclockwise?: boolean
	): void;
	closePath(): void;
};

export type OutlinePathSink = Pick<
	PathSink,
	'moveTo' | 'lineTo' | 'bezierCurveTo' | 'closePath'
>;

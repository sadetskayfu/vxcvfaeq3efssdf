type PathContext = {
	moveTo(x: number, y: number): void;
	quadraticCurveTo(cx: number, cy: number, x: number, y: number): void;
	closePath(): void;
};

/**
 * Нарисовать кольца контура (см. `flattenOutline`) квадратичными кривыми через середины, как
 * getSvgPathFromStroke у perfect-freehand. Все кольца — в одном пути: дыры вырезаются заливкой.
 */
export function traceOutline(context: PathContext, rings: readonly (readonly number[][])[]) {
	rings.forEach(ring => {
		if (ring.length === 0) {
			return;
		}

		const [firstX, firstY] = ring[0];

		context.moveTo(firstX, firstY);

		for (let index = 0; index < ring.length; index++) {
			const [x, y] = ring[index];
			const [nextX, nextY] = ring[(index + 1) % ring.length];

			context.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
		}

		context.closePath();
	});
}

/** Тот же контур строкой SVG-пути (для превью в интерфейсе). */
export function getOutlineSvgPath(rings: readonly (readonly number[][])[], precision = 2): string {
	const parts: string[] = [];
	const format = (value: number) => value.toFixed(precision);

	traceOutline(
		{
			moveTo: (x, y) => parts.push(`M${format(x)} ${format(y)}`),
			quadraticCurveTo: (cx, cy, x, y) =>
				parts.push(`Q${format(cx)} ${format(cy)} ${format(x)} ${format(y)}`),
			closePath: () => parts.push('Z'),
		},
		rings
	);

	return parts.join('');
}

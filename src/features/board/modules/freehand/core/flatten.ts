import polygonClipping from 'polygon-clipping';

/**
 * Сплющить контур perfect-freehand: его многоугольник пересекает сам себя там, где штрих проходит
 * по одному месту несколько раз. Объединение (как `getFlatSvgPathFromStroke` в README
 * perfect-freehand) оставляет один или несколько простых контуров — внешние и дыры, — поэтому
 * обводка идёт только по краю всей фигуры, а не по каждому витку.
 *
 * Результат — кольца точек: внешние против часовой, дыры по часовой (правило nonzero закрашивает
 * правильно). Если объединение не удалось (вырожденный контур), возвращается исходный.
 */
export function flattenOutline(outline: readonly number[][]): number[][][] {
	if (outline.length < 3) {
		return outline.length > 0 ? [outline.map(point => [...point])] : [];
	}

	try {
		const ring = outline.map(([x, y]) => [x, y] as [number, number]);

		return polygonClipping.union([ring]).flat();
	} catch {
		return [outline.map(point => [...point])];
	}
}

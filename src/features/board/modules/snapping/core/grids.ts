import { apply, rect } from './geometry';
import { worldTransform } from './scene';
import type { Affine, Rect } from './geometry';
import type { LayoutGrid, Scene } from './scene';

const MAX_SNAP_LINES = 200_000;

const positive = (v: number | undefined, fallback: number, min = Number.MIN_VALUE) =>
	v !== undefined && Number.isFinite(v) && v >= min ? v : fallback;
const nonNegative = (v: number) => (Number.isFinite(v) ? Math.max(v, 0) : 0);
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Прямоугольники сетки в координатах фрейма. */
export function gridLines(grid: LayoutGrid, width: number, height: number): Rect[] {
	const out: Rect[] = [];

	if (grid.kind === 'grid') {
		const step = positive(grid.size ?? 10, 10, 1);
		for (let x = 0, i = 0; x <= width && i < 4000; x += step, i++) out.push(rect(x, 0, x, height));
		for (let y = 0, i = 0; y <= height && i < 4000; y += step, i++) out.push(rect(0, y, width, y));
		return out;
	}

	const columns = grid.kind === 'columns';
	const total = columns ? width : height;
	const align = grid.align ?? 'stretch';
	const gutter = nonNegative(grid.gutter ?? 20);
	const offset = nonNegative(grid.offset ?? 0);
	const fixed = positive(grid.size, 60);
	const requested = grid.count ?? 5;

	let count: number;
	if (requested === 0 && align !== 'stretch') {
		const room = align === 'center' ? total : total - offset;
		const fit = Math.floor((room + gutter) / (fixed + gutter));
		count = Number.isNaN(fit) ? 0 : clamp(fit, 1, 500);
	} else {
		count = clamp(requested, 1, 500);
	}

	let start: number;
	let size: number;
	if (align === 'stretch') {
		size = Math.max((total - 2 * offset - gutter * (count - 1)) / count, 0);
		start = offset;
	} else {
		size = fixed;
		const span = size * count + gutter * (count - 1);
		start =
			align === 'min' ? offset : align === 'center' ? (total - span) / 2 : total - offset - span;
	}

	for (let i = 0; i < count; i++) {
		const a = start + i * (size + gutter);
		out.push(columns ? rect(a, 0, a + size, height) : rect(0, a, width, a + size));
	}
	return out;
}

/** На повёрнутом фрейме сетки не показываются и не притягивают. */
export function gridsShown(scene: Scene, frame: string): boolean {
	const [a, b] = worldTransform(scene, frame);
	return Math.abs((Math.atan2(b, a) * 180) / Math.PI) < 1e-6;
}

/** Линии привязки сеток фрейма, отображённые из его координат матрицей `m`. */
export function gridSnapLines(
	scene: Scene,
	frame: string,
	m: Affine
): { xs: number[]; ys: number[] } {
	const xs: number[] = [];
	const ys: number[] = [];
	const node = scene.node(frame);
	if (!node || !gridsShown(scene, frame)) return { xs, ys };

	for (const grid of node.layoutGrids ?? []) {
		if (grid.visible === false) continue;
		const lines = gridLines(grid, node.width, node.height);
		if (xs.length + ys.length + 2 * lines.length > MAX_SNAP_LINES) break;

		for (const r of lines) {
			const a = apply(m, { x: r.x0, y: r.y0 });
			const b = apply(m, { x: r.x1, y: r.y1 });
			if (grid.kind === 'columns') xs.push(a.x, b.x);
			else if (grid.kind === 'rows') ys.push(a.y, b.y);
			else if (Math.abs(r.x0 - r.x1) < 1e-9) xs.push(a.x);
			else ys.push(a.y);
		}
	}
	return { xs, ys };
}

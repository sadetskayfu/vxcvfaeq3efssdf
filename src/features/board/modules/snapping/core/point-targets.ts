import { apply, IDENTITY, round } from './geometry';
import { worldTransform } from './scene';
import { Targets } from './targets';
import type { Point } from './geometry';
import type { Guide } from './guide';
import type { Scene } from './scene';
import { getSnapThreshold } from './get-snap-threshold';

const MAX_POINTS = 20_000;
const MAX_NODES = 200_000;
const MAX_MOVING = 256;

export type PointTargetsOptions = {
	/** Редактируемый вектор. */
	editedId?: string;
	/** Индексы перетаскиваемых вершин: они и их отрезки не являются целями. */
	moving?: readonly number[];
	/** Дополнительные точки страницы (например, уже поставленные пером). */
	extra?: readonly Point[];
	/** Перетаскиваемые вершины других узлов. */
	others?: ReadonlyMap<string, readonly number[]>;
};

/** Цели для вершин: точки и середины отрезков всех видимых векторов плюс обычные линии вокруг. */
export function targetsForPoints(scene: Scene, options: PointTargetsOptions = {}): Targets {
	const { editedId, moving = [], extra = [], others } = options;
	const t = Targets.gatherIn(scene, editedId === undefined ? [] : [editedId], IDENTITY);
	let budget = MAX_POINTS;
	for (const p of extra.slice(0, budget)) t.addPoint(p);
	budget = Math.max(budget - extra.length, 0);

	const add = (id: string, skip: ReadonlySet<number>) => {
		const shape = scene.node(id)?.vector;
		if (!shape) return;
		const m = worldTransform(scene, id);
		const points = shape.points.filter((_, i) => !skip.has(i));
		const mids: Point[] = [];
		for (const s of shape.segments ?? []) {
			const a = shape.points[s.a];
			const b = shape.points[s.b];
			if (!a || !b || skip.has(s.a) || skip.has(s.b)) continue;
			const c1 = s.c1 ?? a;
			const c2 = s.c2 ?? b;
			// прямой отрезок: середина; кривая: B(0.5)
			mids.push(
				s.c1 || s.c2
					? { x: (a.x + 3 * c1.x + 3 * c2.x + b.x) / 8, y: (a.y + 3 * c1.y + 3 * c2.y + b.y) / 8 }
					: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
			);
		}
		for (const local of [...points, ...mids]) {
			const p = apply(m, local);
			if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
			if (budget === 0) return;
			t.addPoint(p);
			budget--;
		}
	};

	if (editedId !== undefined) add(editedId, new Set(moving));

	const stack = [...scene.children(null)];
	for (let visited = 0; stack.length > 0 && visited < MAX_NODES; visited++) {
		const id = stack.pop()!;
		const node = scene.node(id);
		if (!node || node.visible === false) continue;
		if (node.vector && id !== editedId) add(id, new Set(others?.get(id)));
		for (const child of scene.children(id)) stack.push(child);
	}
	return t;
}

export type PointSnapOptions = {
	zoom: number;
	objects: boolean;
	pixel: boolean;
	/** Шаг сетки; по умолчанию 1 (пиксели). Учитывается, если pixel = true. */
	step?: number;
	/** Точка под указателем: по свободным осям она встаёт на узлы сетки. */
	grab?: Point | null;
	/** true — только по горизонтали, false — только по вертикали. */
	lock?: boolean | null;
};

/** Общая поправка для перетаскиваемых точек. */
export function snapVertices(
	t: Targets,
	points: readonly Point[],
	options: PointSnapOptions
): { delta: Point; guides: Guide[] } {
	const { zoom, objects, pixel, grab, lock = null, step = 1 } = options;
	const pts = points.slice(0, MAX_MOVING);
	const found = objects
		? t.snapPoints(pts, getSnapThreshold(zoom))
		: { dx: null, dy: null };
	const delta = { x: found.dx ?? 0, y: found.dy ?? 0 };

	if (pixel && grab && Number.isFinite(grab.x) && Number.isFinite(grab.y)) {
		if (found.dx === null) delta.x = round(grab.x / step) * step - grab.x;
		if (found.dy === null) delta.y = round(grab.y / step) * step - grab.y;
	}
	if (lock === true) delta.y = 0;
	if (lock === false) delta.x = 0;

	const guides = objects
		? t.snapPoints(
				pts.map(p => ({ x: p.x + delta.x, y: p.y + delta.y })),
				0
			).guides
		: [];
	return { delta, guides };
}

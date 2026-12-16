import { UNMEASURED_SNAP_PX } from './constants';
import {
	apply,
	applyLinear,
	centerX,
	centerY,
	IDENTITY,
	invert,
	isAxisAligned,
	isIdentity,
	lineIn,
	multiply,
	offsetRect,
	rect,
	round,
	unionRect,
} from './geometry';
import { gridSnapLines } from './grids';
import { distanceLabel, guide, sameGuide } from './guide';
import { ancestors, boundsIn, parentOf, topLevelFrame, worldTransform } from './scene';
import type { Affine, Point, Rect } from './geometry';
import type { Guide } from './guide';
import type { Scene } from './scene';

/** Положение линии на одной оси и её протяжённость по другой. */
export type Span = readonly [position: number, from: number, to: number];
type Gap = readonly [from: number, to: number, across: number];
type Spacing = { shift: number; gaps: [Gap, Gap] };
/** По каким осям пространства привязки нашлась цель. */
export type SnappedAxes = { x: boolean; y: boolean };
type Correction = { dx: number; dy: number; guides: Guide[]; snapped: SnappedAxes };
const NOTHING: SnappedAxes = { x: false, y: false };

const boxSpans = (r: Rect): { xs: Span[]; ys: Span[] } => ({
	xs: [
		[r.x0, r.y0, r.y1],
		[centerX(r), r.y0, r.y1],
		[r.x1, r.y0, r.y1],
	],
	ys: [
		[r.y0, r.x0, r.x1],
		[centerY(r), r.x0, r.x1],
		[r.y1, r.x0, r.x1],
	],
});

/** Первое значение с наименьшим модулем в пределах порога. */
function nearest(values: Iterable<number>, threshold: number): number | null {
	let best: number | null = null;
	for (const d of values) {
		if (Math.abs(d) <= threshold && (best === null || Math.abs(d) < Math.abs(best))) best = d;
	}
	return best;
}

/** Цели привязки. Собираются один раз в начале жеста. */
export class Targets {
	/** Вертикальные линии. */
	xs: Span[] = [];
	/** Горизонтальные линии. */
	ys: Span[] = [];
	/** Рамки соседей — для равных интервалов. */
	boxes: Rect[] = [];
	/** Точки, на которые можно «сесть». */
	points: Point[] = [];
	/** Пространство привязки -> страница. */
	space: Affine = IDENTITY;
	/** Рамка перемещаемых узлов в пространстве привязки. */
	moving: Rect | null = null;

	/** Соседи, родительский фрейм, направляющие и сетки. Внутри повёрнутого фрейма — в его осях. */
	static gather(scene: Scene, moving: readonly string[]): Targets {
		const parent = parentOf(scene, moving[0]);
		const transform = worldTransform(scene, parent);
		const space = parent !== null && !isAxisAligned(transform) ? transform : IDENTITY;
		return Targets.gatherIn(scene, moving, space);
	}

	static gatherIn(scene: Scene, moving: readonly string[], space: Affine): Targets {
		const to = invert(space);
		const t = new Targets();
		t.space = space;
		const movingBoxes = moving
			.map(id => boundsIn(scene, id, to))
			.filter((b): b is Rect => b !== null);
		t.moving = movingBoxes.length ? movingBoxes.reduce(unionRect) : null;

		const parent = parentOf(scene, moving[0]);
		const parentBox = parent === null ? null : boundsIn(scene, parent, to);
		if (parent !== null && parentBox) {
			t.addFrameLines(scene, parent, parentBox, to);
		}

		const movingSet = new Set(moving);
		// коннектор, прикреплённый к перемещаемому узлу, перестраивается вместе с ним
		const carried = (id: string) =>
			movingSet.has(id) || ancestors(scene, id).some(a => movingSet.has(a));

		for (const id of scene.children(parent)) {
			const node = scene.node(id);
			if (!node || node.visible === false) continue;
			if (movingSet.has(id) || node.attachedTo?.some(carried)) continue;
			const box = boundsIn(scene, id, to);
			if (box) t.addBox(box);
		}

		t.addGuides(scene.pageGuides, to, null);

		if (parent !== null) {
			const frame = topLevelFrame(scene, parent);
			const box = frame === null ? null : boundsIn(scene, frame, to);
			if (frame !== null && box) {
				t.addGuides(
					scene.node(frame)?.guides ?? [],
					multiply(to, worldTransform(scene, frame)),
					box
				);
			}
		}
		return t;
	}

	/** Цели для направляющей на странице (owner = null) или на фрейме. */
	static gatherForGuide(scene: Scene, owner: string | null): Targets {
		const space = owner === null ? IDENTITY : worldTransform(scene, owner);
		const to = invert(space);
		const t = new Targets();
		t.space = space;
		const addNode = (id: string) => {
			const box = boundsIn(scene, id, to);
			if (box) t.addBox(box);
		};

		if (owner === null) {
			for (const id of scene.children(null)) {
				if (scene.node(id) && scene.node(id)?.visible !== false) addNode(id);
			}
			return t;
		}

		const box = boundsIn(scene, owner, to);
		if (box) {
			t.addBox(box);
			t.addGrid(scene, owner, box, to);
		}

		// все потомки; скрытый узел скрывает всю ветку
		const stack = [...scene.children(owner)].reverse().map(id => ({ id, visible: true }));
		for (let seen = 0; stack.length > 0 && seen < 5_000_000; seen++) {
			const item = stack.pop()!;
			const node = scene.node(item.id);
			if (!node) continue;
			const visible = item.visible && node.visible !== false;
			if (visible) addNode(item.id);
			for (let i = scene.children(item.id).length - 1; i >= 0; i--) {
				stack.push({ id: scene.children(item.id)[i], visible });
			}
		}
		return t;
	}

	private addFrameLines(scene: Scene, frame: string, b: Rect, to: Affine) {
		const spans = boxSpans(b);
		this.xs.push(...spans.xs);
		this.ys.push(...spans.ys);
		this.addGrid(scene, frame, b, to);
	}

	private addGrid(scene: Scene, frame: string, b: Rect, to: Affine) {
		const lines = gridSnapLines(scene, frame, multiply(to, worldTransform(scene, frame)));
		for (const x of lines.xs) this.xs.push([x, b.y0, b.y1]);
		for (const y of lines.ys) this.ys.push([y, b.x0, b.x1]);
	}

	/** Направляющие, отображённые матрицей `m`; span = null — через весь холст. */
	private addGuides(
		guides: readonly { vertical: boolean; offset: number }[],
		m: Affine,
		span: Rect | null
	) {
		for (const g of guides) {
			const line = lineIn(m, g.vertical, g.offset);
			if (!line) continue;
			if (line.vertical) this.xs.push([line.offset, span?.y0 ?? -1e7, span?.y1 ?? 1e7]);
			else this.ys.push([line.offset, span?.x0 ?? -1e7, span?.x1 ?? 1e7]);
		}
	}

	/** Края, центры и равные интервалы относительно рамки. */
	addBox(r: Rect) {
		const spans = boxSpans(r);
		this.xs.push(...spans.xs);
		this.ys.push(...spans.ys);
		this.boxes.push(r);
	}

	removeBox(r: Rect) {
		const take = (list: Span[], s: Span) => {
			for (let i = list.length - 1; i >= 0; i--) {
				if (list[i][0] === s[0] && list[i][1] === s[1] && list[i][2] === s[2]) {
					list.splice(i, 1);
					return;
				}
			}
		};
		const spans = boxSpans(r);
		for (const s of spans.xs) take(this.xs, s);
		for (const s of spans.ys) take(this.ys, s);
		for (let i = this.boxes.length - 1; i >= 0; i--) {
			const b = this.boxes[i];
			if (b.x0 === r.x0 && b.y0 === r.y0 && b.x1 === r.x1 && b.y1 === r.y1) {
				this.boxes.splice(i, 1);
				break;
			}
		}
	}

	addPoint(p: Point) {
		this.xs.push([p.x, p.y, p.y]);
		this.ys.push([p.y, p.x, p.x]);
		this.points.push(p);
	}

	/** `r` — в пространстве привязки; поправка и линии — в координатах страницы. */
	snapRect(r: Rect, threshold: number): Correction {
		const spans = boxSpans(r);
		const s = this.snapSpans(spans.xs, spans.ys, threshold);
		const d = applyLinear(this.space, { x: s.dx ?? 0, y: s.dy ?? 0 });
		return {
			dx: d.x,
			dy: d.y,
			guides: this.toPage(s.guides),
			snapped: { x: s.dx !== null, y: s.dy !== null },
		};
	}

	/** Поправка к смещению `d` (координаты страницы): линии или равные интервалы, что ближе. */
	snapMove(
		d: Point,
		threshold: number
	): { correction: Point; guides: Guide[]; snapped: SnappedAxes } {
		if (!this.moving) return { correction: { x: 0, y: 0 }, guides: [], snapped: NOTHING };

		const r = offsetRect(this.moving, applyLinear(invert(this.space), d));
		const spans = boxSpans(r);
		let { dx, dy } = this.snapSpans(spans.xs, spans.ys, threshold);

		const ex = this.equalSpacing(r, threshold, true);
		if (ex !== null && (dx === null || Math.abs(ex) < Math.abs(dx))) dx = ex;
		const ey = this.equalSpacing(r, threshold, false);
		if (ey !== null && (dy === null || Math.abs(ey) < Math.abs(dy))) dy = ey;

		const c = { x: dx ?? 0, y: dy ?? 0 };
		const at = offsetRect(r, c);
		const guides = [
			...this.guidesFor(at),
			...this.spacingGuides(at, true),
			...this.spacingGuides(at, false),
		];
		return {
			correction: applyLinear(this.space, c),
			guides: this.toPage(guides),
			snapped: { x: dx !== null, y: dy !== null },
		};
	}

	/**
	 * Варианты равных интервалов в ряду (horizontal) или колонке: по центру между соседями,
	 * после предыдущего с тем же зазором или перед следующим.
	 */
	private spacings(source: Rect, horizontal: boolean): Spacing[] {
		const t = (b: Rect) => (horizontal ? b : rect(b.y0, b.x0, b.y1, b.x1));
		const r = t(source);
		const before: Rect[] = [];
		const after: Rect[] = [];
		for (const box of this.boxes) {
			const b = t(box);
			if (b.y0 < r.y1 && b.y1 > r.y0) (centerX(b) < centerX(r) ? before : after).push(b);
		}
		before.sort((a, b) => b.x1 - a.x1);
		after.sort((a, b) => a.x0 - b.x0);

		const mid = (a: Rect, b: Rect) => (Math.max(a.y0, b.y0) + Math.min(a.y1, b.y1)) / 2;
		const w = r.x1 - r.x0;
		const out: { x0: number; gaps: [Gap, Gap] }[] = [];
		const [l, l2] = before;
		const [n, n2] = after;

		if (l && n && n.x0 - l.x1 > w) {
			const x0 = (l.x1 + n.x0 - w) / 2;
			out.push({
				x0,
				gaps: [
					[l.x1, x0, mid(l, r)],
					[x0 + w, n.x0, mid(r, n)],
				],
			});
		}
		if (l && l2 && l.x0 > l2.x1) {
			const x0 = l.x1 + (l.x0 - l2.x1);
			out.push({
				x0,
				gaps: [
					[l2.x1, l.x0, mid(l2, l)],
					[l.x1, x0, mid(l, r)],
				],
			});
		}
		if (n && n2 && n2.x0 > n.x1) {
			const x0 = n.x0 - (n2.x0 - n.x1) - w;
			out.push({
				x0,
				gaps: [
					[x0 + w, n.x0, mid(r, n)],
					[n.x1, n2.x0, mid(n, n2)],
				],
			});
		}
		return out
			.map(s => ({ shift: s.x0 - r.x0, gaps: s.gaps }))
			.filter(s => Number.isFinite(s.shift));
	}

	private equalSpacing(r: Rect, threshold: number, horizontal: boolean): number | null {
		return nearest(
			this.spacings(r, horizontal).map(s => s.shift),
			threshold
		);
	}

	private spacingGuides(r: Rect, horizontal: boolean): Guide[] {
		const out: Guide[] = [];
		for (const spacing of this.spacings(r, horizontal)) {
			if (Math.abs(spacing.shift) >= 1e-6) continue;
			for (const [from, to, across] of spacing.gaps) {
				const p = horizontal ? { x: from, y: across } : { x: across, y: from };
				const q = horizontal ? { x: to, y: across } : { x: across, y: to };
				const line = guide(p, q, distanceLabel(to - from));
				if (!out.some(g => sameGuide(g, line))) out.push(line);
			}
		}
		return out;
	}

	/**
	 * Смещение, при котором левый верхний угол стоит на узлах сетки с шагом `step` в пространстве
	 * привязки. Оси из `keep` не меняются.
	 */
	roundMove(d: Point, step = 1, keep: SnappedAxes = NOTHING): Point {
		const b = this.moving;
		if (!b) return d;
		const local = applyLinear(invert(this.space), d);
		return applyLinear(this.space, {
			x: keep.x ? local.x : round((b.x0 + local.x) / step) * step - b.x0,
			y: keep.y ? local.y : round((b.y0 + local.y) / step) * step - b.y0,
		});
	}

	/** Точка страницы на узлах сетки пространства привязки. Оси из `keep` не меняются. */
	roundPoint(p: Point, step: number, keep: SnappedAxes = NOTHING): Point {
		const q = apply(invert(this.space), p);
		return apply(this.space, {
			x: keep.x ? q.x : round(q.x / step) * step,
			y: keep.y ? q.y : round(q.y / step) * step,
		});
	}

	/**
	 * Привязка точки, которая может двигаться только по лучу origin -> point (ресайз с сохранением
	 * пропорций). Берётся ближайшая линия по любой из осей; если её нет, на узел сетки `grid`
	 * ставится координата по преобладающей оси луча.
	 */
	snapAlongRay(
		origin: Point,
		point: Point,
		threshold: number,
		grid = 0
	): { point: Point; guides: Guide[] } {
		const to = invert(this.space);
		const o = apply(to, origin);
		const q = apply(to, point);
		const u = { x: q.x - o.x, y: q.y - o.y };
		let best: { cost: number; k: number } | null = null;

		for (const axis of ['x', 'y'] as const) {
			if (Math.abs(u[axis]) < 1e-9) continue;
			for (const [line] of axis === 'x' ? this.xs : this.ys) {
				const cost = Math.abs(line - q[axis]);
				const k = (line - o[axis]) / u[axis];
				if (cost <= threshold && k > 0 && (best === null || cost < best.cost)) best = { cost, k };
			}
		}
		let k = best?.k ?? 1;
		if (best === null && grid > 0) {
			const axis = Math.abs(u.x) >= Math.abs(u.y) ? 'x' : 'y';
			const onGrid = (round(q[axis] / grid) * grid - o[axis]) / u[axis];
			if (Number.isFinite(onGrid) && onGrid > 0) k = onGrid;
		}
		const result = apply(this.space, { x: o.x + u.x * k, y: o.y + u.y * k });
		return { point: result, guides: threshold > 0 ? this.snapPoint(result, 0).guides : [] };
	}

	/** Привязка одной точки страницы (ручки ресайза, рисование). */
	snapPoint(p: Point, threshold: number): Correction {
		const q = apply(invert(this.space), p);
		const s = this.snapSpans([[q.x, q.y, q.y]], [[q.y, q.x, q.x]], threshold);
		const d = applyLinear(this.space, { x: s.dx ?? 0, y: s.dy ?? 0 });
		return {
			dx: d.x,
			dy: d.y,
			guides: this.toPage(s.guides),
			snapped: { x: s.dx !== null, y: s.dy !== null },
		};
	}

	private toPage(guides: Guide[]): Guide[] {
		if (isIdentity(this.space)) return guides;
		return guides.map(g => {
			const a = apply(this.space, { x: g.x0, y: g.y0 });
			const b = apply(this.space, { x: g.x1, y: g.y1 });
			return { ...g, x0: a.x, y0: a.y, x1: b.x, y1: b.y };
		});
	}

	/** Несколько точек сразу (вершины). null — по оси ничего не нашлось. */
	snapPoints(
		points: readonly Point[],
		threshold: number
	): { dx: number | null; dy: number | null; guides: Guide[] } {
		const result = this.snapSpans(
			points.map((p): Span => [p.x, p.y, p.y]),
			points.map((p): Span => [p.y, p.x, p.x]),
			threshold
		);
		for (const source of points) {
			const p = { x: source.x + (result.dx ?? 0), y: source.y + (result.dy ?? 0) };
			const marker = guide(p, p);
			const hit = this.points.some(t => Math.hypot(t.x - p.x, t.y - p.y) < 1e-6);
			if (hit && !result.guides.some(g => sameGuide(g, marker))) result.guides.push(marker);
		}
		return result;
	}

	snapSpans(xs: readonly Span[], ys: readonly Span[], threshold: number) {
		const best = (candidates: readonly Span[], values: readonly Span[]) => {
			let found: number | null = null;
			for (const [line] of candidates) {
				for (const [v] of values) {
					const d = line - v;
					if (Math.abs(d) <= threshold && (found === null || Math.abs(d) < Math.abs(found)))
						found = d;
				}
			}
			return found;
		};
		const dx = best(this.xs, xs);
		const dy = best(this.ys, ys);
		const ox = dx ?? 0;
		const oy = dy ?? 0;
		const guides = this.guidesSpans(
			xs.map(([x, a, b]): Span => [x + ox, a + oy, b + oy]),
			ys.map(([y, a, b]): Span => [y + oy, a + ox, b + ox])
		);
		return { dx, dy, guides };
	}

	/** Поправка по одной оси (в пространстве привязки). */
	snapAxis(vertical: boolean, offset: number, threshold: number): number | null {
		if (!Number.isFinite(offset) || !Number.isFinite(threshold) || threshold < 0) return null;
		return nearest(
			(vertical ? this.xs : this.ys).map(s => s[0] - offset),
			threshold
		);
	}

	guidesFor(r: Rect): Guide[] {
		const spans = boxSpans(r);
		return this.guidesSpans(spans.xs, spans.ys);
	}

	/** Линии для совпавших позиций: от самой дальней цели до самой дальней. */
	private guidesSpans(xs: readonly Span[], ys: readonly Span[]): Guide[] {
		const span = (candidates: readonly Span[], [v, a, b]: Span) => {
			let from = a;
			let to = b;
			let hit = false;
			for (const c of candidates) {
				if (Math.abs(c[0] - v) < 1e-6) {
					hit = true;
					from = Math.min(from, c[1]);
					to = Math.max(to, c[2]);
				}
			}
			return hit ? ([Math.max(from, -1e6), Math.min(to, 1e6)] as const) : null;
		};
		const out: Guide[] = [];
		for (const x of xs) {
			const s = span(this.xs, x);
			if (s) out.push(guide({ x: x[0], y: s[0] }, { x: x[0], y: s[1] }));
		}
		for (const y of ys) {
			const s = span(this.ys, y);
			if (s) out.push(guide({ x: s[0], y: y[0] }, { x: s[1], y: y[0] }));
		}
		return out;
	}
}

/** Привязка направляющей по её оси. Возвращает новый offset в координатах владельца или null. */
export function snapGuide(
	scene: Scene,
	owner: string | null,
	vertical: boolean,
	offset: number,
	zoom: number
): number | null {
	const [a, b, c, d] = worldTransform(scene, owner);
	const axis = vertical ? Math.hypot(a, b) : Math.hypot(c, d);
	const threshold = UNMEASURED_SNAP_PX / (Math.max(zoom, 1e-6) * Math.max(axis, 1e-6));
	const correction = Targets.gatherForGuide(scene, owner).snapAxis(vertical, offset, threshold);
	if (correction === null) return null;
	const value = offset + correction;
	return Number.isFinite(value) ? value : null;
}

import { centerX, centerY } from './geometry';
import { distanceLabel, guide } from './guide';
import { boundsIn } from './scene';
import type { Point, Rect } from './geometry';
import type { Guide } from './guide';
import type { Scene } from './scene';

const EPS = 1e-6;
const MAX_BOXES = 512;

function measured(out: Guide[], a: Point, b: Point) {
	const d = Math.hypot(b.x - a.x, b.y - a.y);
	if (d > EPS && Number.isFinite(d)) out.push(guide(a, b, distanceLabel(d)));
}

const contains = (outer: Rect, inner: Rect) =>
	outer.x0 <= inner.x0 + EPS &&
	outer.y0 <= inner.y0 + EPS &&
	outer.x1 >= inner.x1 - EPS &&
	outer.y1 >= inner.y1 - EPS;

function overlapMid(a0: number, a1: number, b0: number, b1: number): number | null {
	const lo = Math.max(a0, b0);
	const hi = Math.min(a1, b1);
	return lo <= hi ? (lo + hi) / 2 : null;
}

function siblingBoxes(scene: Scene, parent: string | null, exclude: readonly string[]): Rect[] {
	return scene
		.children(parent)
		.filter(
			id =>
				!exclude.includes(id) && scene.node(id) !== undefined && scene.node(id)?.visible !== false
		)
		.slice(0, MAX_BOXES)
		.map(id => boundsIn(scene, id))
		.filter((b): b is Rect => b !== null);
}

/** Alt при перетаскивании: расстояния до ближайшего соседа с каждой стороны или до края фрейма. */
export function neighbours(
	scene: Scene,
	parent: string | null,
	exclude: readonly string[],
	a: Rect
): Guide[] {
	const out: Guide[] = [];
	if (![a.x0, a.y0, a.x1, a.y1].every(Number.isFinite)) return out;

	const boxes = siblingBoxes(scene, parent, exclude);
	const frame = parent === null ? null : boundsIn(scene, parent);

	for (let side = 0; side < 4; side++) {
		let hit: { edge: number; mid: number; distance: number } | null = null;
		for (const b of boxes) {
			const mid =
				side < 2 ? overlapMid(a.y0, a.y1, b.y0, b.y1) : overlapMid(a.x0, a.x1, b.x0, b.x1);
			if (mid === null) continue;
			const edge = [b.x1, b.x0, b.y1, b.y0][side];
			const distance = [a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1][side];
			if (distance >= -EPS && (hit === null || distance < hit.distance))
				hit = { edge, mid, distance };
		}
		if (!hit) {
			if (!frame || !contains(frame, a)) continue;
			hit = {
				edge: [frame.x0, frame.x1, frame.y0, frame.y1][side],
				mid: side < 2 ? centerY(a) : centerX(a),
				distance: 0,
			};
		}
		const { edge, mid } = hit;
		if (side === 0) measured(out, { x: edge, y: mid }, { x: a.x0, y: mid });
		else if (side === 1) measured(out, { x: a.x1, y: mid }, { x: edge, y: mid });
		else if (side === 2) measured(out, { x: mid, y: edge }, { x: mid, y: a.y0 });
		else measured(out, { x: mid, y: a.y1 }, { x: mid, y: edge });
	}
	return out;
}

/** Alt при перетаскивании направляющей по фрейму: расстояния до ближайших краёв по обе стороны. */
export function fromGuide(scene: Scene, frame: string, vertical: boolean, at: number): Guide[] {
	const out: Guide[] = [];
	const f = boundsIn(scene, frame);
	if (!f || !Number.isFinite(at)) return out;

	const span = (b: Rect) =>
		vertical ? ([b.x0, b.x1, centerY(b)] as const) : ([b.y0, b.y1, centerX(b)] as const);
	const [lo, hi, mid] = span(f);
	if (!(at > lo && at < hi)) return out;

	let before = [lo, mid];
	let after = [hi, mid];
	for (const box of siblingBoxes(scene, frame, [])) {
		const [b0, b1, m] = span(box);
		for (const e of [b0, b1]) {
			if (e <= at && e > before[0]) before = [e, m];
			if (e >= at && e < after[0]) after = [e, m];
		}
	}
	const point = (along: number, across: number): Point =>
		vertical ? { x: along, y: across } : { x: across, y: along };
	measured(out, point(before[0], before[1]), point(at, before[1]));
	measured(out, point(at, after[1]), point(after[0], after[1]));
	return out;
}

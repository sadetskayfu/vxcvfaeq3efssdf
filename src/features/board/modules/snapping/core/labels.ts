import { rect } from './geometry';
import type { Point, Rect } from './geometry';

const GAP = 4;

export type LabelLine = { a: Point; b: Point; width: number; height: number };

const intersects = (p: Rect, r: Rect) =>
	p.x0 <= r.x1 && r.x0 <= p.x1 && p.y0 <= r.y1 && r.y0 <= p.y1;

/** Размещение подписей без наложений. Все величины — в экранных пикселях. */
export function placeLabels(lines: readonly LabelLine[], avoid: readonly Rect[] = []): Rect[] {
	const placed: Rect[] = [...avoid];

	for (const { a, b, width, height } of lines) {
		const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
		const horizontal = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
		const dir = horizontal ? { x: 1, y: 0 } : { x: 0, y: 1 };
		const out = horizontal ? { x: 0, y: 1 } : { x: 1, y: 0 };
		const along = horizontal ? width : height;
		const across = horizontal ? height : width;
		const room = (Math.hypot(b.x - a.x, b.y - a.y) - along) / 2 - GAP;
		const move = (v: Point, k: number) => ({ x: mid.x + v.x * k, y: mid.y + v.y * k });

		const centres: Point[] = [];
		if (room >= 0) {
			centres.push(mid);
			for (let n = 1; n * (along + GAP) <= room && centres.length < 32; n++) {
				centres.push(move(dir, n * (along + GAP)), move(dir, -n * (along + GAP)));
			}
		}
		for (let n = 0; n < 32; n++) {
			const offset = across / 2 + GAP + n * (across + GAP);
			centres.push(move(out, offset), move(out, -offset));
		}

		const box = (c: Point) =>
			rect(c.x - width / 2, c.y - height / 2, c.x + width / 2, c.y + height / 2);
		const free = (r: Rect) =>
			!placed.some(p =>
				intersects(rect(p.x0 - GAP / 2, p.y0 - GAP / 2, p.x1 + GAP / 2, p.y1 + GAP / 2), r)
			);

		let result = centres.map(box).find(free);
		if (!result) {
			const bottom = placed.reduce((m, p) => Math.max(m, p.y1), mid.y);
			result = rect(mid.x - width / 2, bottom + GAP, mid.x + width / 2, bottom + GAP + height);
		}
		placed.push(result);
	}
	return placed.slice(avoid.length);
}

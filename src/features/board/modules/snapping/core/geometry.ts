export type Point = { x: number; y: number };
export type Rect = { x0: number; y0: number; x1: number; y1: number };
/** [a, b, c, d, e, f] — тот же порядок, что и `Konva.Transform.m`. */
export type Affine = readonly [number, number, number, number, number, number];

export const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];

export const rect = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 });
export const centerX = (r: Rect) => (r.x0 + r.x1) / 2;
export const centerY = (r: Rect) => (r.y0 + r.y1) / 2;
export const offsetRect = (r: Rect, d: Point): Rect =>
	rect(r.x0 + d.x, r.y0 + d.y, r.x1 + d.x, r.y1 + d.y);
export const unionRect = (a: Rect, b: Rect): Rect =>
	rect(Math.min(a.x0, b.x0), Math.min(a.y0, b.y0), Math.max(a.x1, b.x1), Math.max(a.y1, b.y1));
export const isFiniteRect = (r: Rect) => [r.x0, r.y0, r.x1, r.y1].every(Number.isFinite);

export const apply = (m: Affine, p: Point): Point => ({
	x: m[0] * p.x + m[2] * p.y + m[4],
	y: m[1] * p.x + m[3] * p.y + m[5],
});

/** Вектор без учёта переноса. */
export const applyLinear = (m: Affine, v: Point): Point => ({
	x: m[0] * v.x + m[2] * v.y,
	y: m[1] * v.x + m[3] * v.y,
});

/** Сначала применяется `n`, затем `m`. */
export const multiply = (m: Affine, n: Affine): Affine => [
	m[0] * n[0] + m[2] * n[1],
	m[1] * n[0] + m[3] * n[1],
	m[0] * n[2] + m[2] * n[3],
	m[1] * n[2] + m[3] * n[3],
	m[0] * n[4] + m[2] * n[5] + m[4],
	m[1] * n[4] + m[3] * n[5] + m[5],
];

export function invert(m: Affine): Affine {
	const [a, b, c, d, e, f] = m;
	const inv = 1 / (a * d - b * c);
	return [inv * d, -inv * b, -inv * c, inv * a, inv * (c * f - d * e), inv * (b * e - a * f)];
}

export const isIdentity = (m: Affine) => m.every((v, i) => v === IDENTITY[i]);

export function transformRectBBox(m: Affine, r: Rect): Rect {
	const points = [
		apply(m, { x: r.x0, y: r.y0 }),
		apply(m, { x: r.x1, y: r.y0 }),
		apply(m, { x: r.x1, y: r.y1 }),
		apply(m, { x: r.x0, y: r.y1 }),
	];
	const xs = points.map(p => p.x);
	const ys = points.map(p => p.y);
	return rect(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
}

const AXIS_EPS = 1e-7;

/** Нет поворота (кроме кратного 180°) и скоса. */
export const isAxisAligned = (m: Affine) => Math.abs(m[1]) < AXIS_EPS && Math.abs(m[2]) < AXIS_EPS;

/** Линия x = offset (vertical) или y = offset после `m`, если она осталась параллельна оси. */
export function lineIn(
	m: Affine,
	vertical: boolean,
	offset: number
): { vertical: boolean; offset: number } | null {
	const [a, b, c, d, e, f] = m;
	let line: { vertical: boolean; offset: number };

	if (vertical) {
		if (Math.abs(c) < AXIS_EPS) line = { vertical: true, offset: a * offset + e };
		else if (Math.abs(d) < AXIS_EPS) line = { vertical: false, offset: b * offset + f };
		else return null;
	} else if (Math.abs(b) < AXIS_EPS) {
		line = { vertical: false, offset: d * offset + f };
	} else if (Math.abs(a) < AXIS_EPS) {
		line = { vertical: true, offset: c * offset + e };
	} else {
		return null;
	}

	return Number.isFinite(line.offset) ? line : null;
}

/** Округление как в Rust: половина — от нуля (Math.round округляет -2.5 в -2). */
export const round = (v: number) => Math.sign(v) * Math.round(Math.abs(v));

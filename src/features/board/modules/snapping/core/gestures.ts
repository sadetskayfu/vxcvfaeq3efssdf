import { SNAP_PX, UNMEASURED_SNAP_PX } from './constants';
import { apply, invert, isAxisAligned, round } from './geometry';
import { worldTransform } from './scene';
import { snapGuide } from './targets';
import type { Affine, Point } from './geometry';
import type { Guide } from './guide';
import type { Scene } from './scene';
import type { Targets } from './targets';

export type Modifiers = {
	shift: boolean;
	alt: boolean;
	/** ⌘ на macOS, Ctrl на остальных. */
	cmd: boolean;
	ctrl: boolean;
};

export type SnapSettings = {
	snapObjects: boolean;
	snapPixel: boolean;
	/** Привязка к сетке; пока включена, заменяет пиксельную. */
	snapToGrid: boolean;
	/** Шаг сетки в координатах страницы. */
	gridStep(zoom: number): number;
	/** Shift при перемещении: зафиксированная ось не сдвигается совсем. false — как в figcraft. */
	strictAxisLock: boolean;
};

/** Шаг base·2ⁿ, при котором клетка на экране не меньше minScreenPx. */
export function adaptiveGridStep(zoom: number, base = 8, minScreenPx = 8): number {
	return base * 2 ** Math.ceil(Math.log2(minScreenPx / (base * Math.max(zoom, 1e-6))));
}

export const DEFAULT_SETTINGS: SnapSettings = {
	snapObjects: true,
	snapPixel: true,
	snapToGrid: false,
	gridStep: zoom => adaptiveGridStep(zoom),
	strictAxisLock: true,
};

/** Действующий шаг сетки или 0, если сетка выключена. */
export function activeGridStep(settings: SnapSettings, zoom: number): number {
	const step = settings.snapToGrid ? settings.gridStep(zoom) : 0;
	return Number.isFinite(step) && step > 0 ? step : 0;
}

const threshold = (zoom: number) => SNAP_PX / Math.max(zoom, 1e-6);
const roundPoint = (p: Point): Point => ({ x: round(p.x), y: round(p.y) });
const objectsOn = (s: SnapSettings, m: Modifiers) => s.snapObjects && !m.cmd && !m.ctrl;

export type MoveInput = {
	targets: Targets;
	/** Смещение указателя от точки нажатия (координаты страницы). */
	delta: Point;
	zoom: number;
	modifiers: Modifiers;
	settings: SnapSettings;
	/** Все перемещаемые узлы — фреймы или секции. */
	onlyBoards: boolean;
};

export function snapMoveGesture(input: MoveInput): { delta: Point; guides: Guide[] } {
	const { targets, zoom, modifiers, settings, onlyBoards } = input;
	let d = { ...input.delta };
	const locked = modifiers.shift ? (Math.abs(d.x) > Math.abs(d.y) ? 'y' : 'x') : null;
	if (locked) d[locked] = 0;

	const objects = objectsOn(settings, modifiers);
	const grid = activeGridStep(settings, zoom);
	// пиксельная сетка применяется до объектов, чтобы они победили по своим осям
	if (!grid && (onlyBoards || settings.snapPixel)) d = targets.roundMove(d);

	let guides: Guide[] = [];
	let snapped = { x: false, y: false };
	if (objects) {
		const s = targets.snapMove(d, threshold(zoom));
		d = { x: d.x + s.correction.x, y: d.y + s.correction.y };
		guides = s.guides;
		snapped = s.snapped;
	}
	// крупная сетка — после объектов и только по свободным осям, иначе цели вне сетки недостижимы
	if (grid) d = targets.roundMove(d, grid, snapped);
	if (onlyBoards) d = targets.roundMove(d);

	const relock = locked !== null && settings.strictAxisLock;
	if (relock) d[locked] = 0;
	// позиция изменилась после привязки — линии пересчитываются для итоговой
	if (objects && (grid || relock)) guides = targets.snapMove(d, 0).guides;

	return { delta: d, guides };
}

/** Alt: копия привязывается и к оригиналу. Вызывать только при смене состояния. */
export function setDuplicate(targets: Targets, duplicate: boolean) {
	if (!targets.moving) return;
	if (duplicate) targets.addBox(targets.moving);
	else targets.removeBox(targets.moving);
}

/** Фрейм/секция с осями родителя ставится на целые пиксели. */
export function settleOnPixels(m: Affine): Affine {
	return isAxisAligned(m) ? [m[0], m[1], m[2], m[3], round(m[4]), round(m[5])] : m;
}

export type ResizeInput = {
	/** null — привязка к объектам не нужна. */
	targets: Targets | null;
	point: Point;
	zoom: number;
	modifiers: Modifiers;
	settings: SnapSettings;
	onlyBoards: boolean;
	/** Рамка выделения не повёрнута. */
	upright: boolean;
	scaleTool?: boolean;
	/** Применять сетку и к неповёрнутым, и к наклонным (концы линий). */
	gridAlways?: boolean;
};

/** Объекты, затем сетка по свободным осям; линии — для итоговой точки. */
function snapToObjectsAndGrid(targets: Targets | null, point: Point, zoom: number, grid: number) {
	if (!targets) {
		return {
			point: { x: round(point.x / grid) * grid, y: round(point.y / grid) * grid },
			guides: [] as Guide[],
		};
	}
	const s = targets.snapPoint(point, threshold(zoom));
	const p = targets.roundPoint({ x: point.x + s.dx, y: point.y + s.dy }, grid, s.snapped);
	return { point: p, guides: targets.snapPoint(p, 0).guides };
}

/** Привязка перетаскиваемой ручки ресайза (или конца линии). */
export function snapResizePoint(input: ResizeInput): { point: Point; guides: Guide[] } {
	const {
		targets,
		zoom,
		modifiers,
		settings,
		onlyBoards,
		upright,
		scaleTool = false,
		gridAlways = false,
	} = input;
	const boards = !scaleTool && upright && onlyBoards;
	const objects = objectsOn(settings, modifiers) ? targets : null;
	const grid = !scaleTool && (upright || gridAlways) ? activeGridStep(settings, zoom) : 0;
	let p = input.point;
	let guides: Guide[] = [];

	if (grid) {
		({ point: p, guides } = snapToObjectsAndGrid(objects, p, zoom, grid));
	} else {
		if (boards || (!scaleTool && settings.snapPixel && upright)) p = roundPoint(p);
		if (objects) {
			const s = objects.snapPoint(p, threshold(zoom));
			p = { x: p.x + s.dx, y: p.y + s.dy };
			guides = s.guides;
		}
	}
	if (boards) p = roundPoint(p);

	return { point: p, guides };
}

/**
 * Для ресайза нескольких фреймов: края рамки узла (в координатах родителя) ставятся на целые пиксели,
 * размер не меньше пикселя. Повёрнутые и масштабированные узлы не меняются.
 */
export function onWholePixels(
	local: Affine,
	width: number,
	height: number
): { transform: Affine; width: number; height: number } {
	const [a, b, c, d, e, f] = local;
	if (
		!isAxisAligned(local) ||
		Math.abs(Math.abs(a) - 1) > 1e-9 ||
		Math.abs(Math.abs(d) - 1) > 1e-9
	) {
		return { transform: local, width, height };
	}
	const edges = (at: number, flip: boolean, length: number) =>
		flip ? [at - length, at] : [at, at + length];
	let [x0, x1] = edges(e, a < 0, width);
	let [y0, y1] = edges(f, d < 0, height);
	x0 = round(x0);
	y0 = round(y0);
	const w = Math.max(round(x1) - x0, 1);
	const h = Math.max(round(y1) - y0, 1);
	return { transform: [a, b, c, d, a < 0 ? x0 + w : x0, d < 0 ? y0 + h : y0], width: w, height: h };
}

/** Shift для линий: шаг 45°. */
export function constrainTo45(from: Point, to: Point): Point {
	const vx = to.x - from.x;
	const vy = to.y - from.y;
	const step = Math.PI / 4;
	const angle = round(Math.atan2(vy, vx) / step) * step;
	const length = Math.hypot(vx, vy);
	return { x: from.x + Math.cos(angle) * length, y: from.y + Math.sin(angle) * length };
}

export type DrawInput = {
	/** Targets.gather(scene, []) в начале рисования. */
	targets: Targets;
	point: Point;
	zoom: number;
	modifiers: Modifiers;
	settings: SnapSettings;
	/** Рисуется фрейм или секция. */
	board: boolean;
};

export function snapDrawPoint(input: DrawInput): { point: Point; guides: Guide[] } {
	const { targets, zoom, modifiers, settings, board } = input;
	const objects = objectsOn(settings, modifiers) ? targets : null;
	const grid = activeGridStep(settings, zoom);
	let p = input.point;
	let guides: Guide[] = [];

	if (grid) {
		({ point: p, guides } = snapToObjectsAndGrid(objects, p, zoom, grid));
	} else {
		if (board || settings.snapPixel) p = roundPoint(p);
		if (objects) {
			const s = objects.snapPoint(p, threshold(zoom));
			p = { x: p.x + s.dx, y: p.y + s.dy };
			guides = s.guides;
		}
	}
	if (board) p = roundPoint(p);

	return { point: p, guides };
}

/** Начальная точка рисуемой фигуры. */
export function drawStart(p: Point, settings: SnapSettings, board: boolean, zoom: number): Point {
	const grid = activeGridStep(settings, zoom);
	if (grid) p = { x: round(p.x / grid) * grid, y: round(p.y / grid) * grid };
	return board || (!grid && settings.snapPixel) ? roundPoint(p) : p;
}

/** Shift при вращении: итоговый угол кратен 15°. Для Konva.Transformer. */
export const ROTATION_SNAPS: number[] = Array.from({ length: 24 }, (_, i) => i * 15);
export const ROTATION_SNAP_TOLERANCE = 7.5;

/**
 * Центр вращения притягивается к углам, серединам сторон и центру рамки выделения.
 * null — вернуть центр по умолчанию.
 */
export function snapRotationOrigin(
	corners: readonly [Point, Point, Point, Point],
	p: Point,
	zoom: number
): Point | null {
	const [a, b, c, d] = corners;
	const mid = (u: Point, v: Point) => ({ x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 });
	const candidates = [a, b, c, d, mid(a, b), mid(b, c), mid(c, d), mid(d, a), mid(a, c)];
	let best: { index: number; distance: number } | null = null;

	candidates.forEach((q, index) => {
		const distance = Math.hypot(q.x - p.x, q.y - p.y);
		if (
			distance * Math.max(zoom, 1e-6) <= UNMEASURED_SNAP_PX &&
			(!best || distance < best.distance)
		) {
			best = { index, distance };
		}
	});
	const found = best as { index: number } | null;
	if (!found) return p;
	return found.index === 8 ? null : candidates[found.index];
}

export type RulerGuideInput = {
	scene: Scene;
	owner: string | null;
	vertical: boolean;
	point: Point;
	zoom: number;
	modifiers: Modifiers;
	settings: SnapSettings;
	/** false при простом клике по существующей направляющей. */
	moved?: boolean;
};

/** Offset направляющей при перетаскивании с линейки: объект -> целый пиксель -> сотые. */
export function rulerGuideOffset(input: RulerGuideInput): number | null {
	const { scene, owner, vertical, point, zoom, modifiers, settings, moved = true } = input;
	const local = owner === null ? point : apply(invert(worldTransform(scene, owner)), point);
	const value = vertical ? local.x : local.y;
	if (!Number.isFinite(value)) return null;

	const snapped =
		moved && objectsOn(settings, modifiers) ? snapGuide(scene, owner, vertical, value, zoom) : null;
	if (snapped !== null) return snapped;
	const grid = activeGridStep(settings, zoom);
	if (grid) return round(value / grid) * grid;
	return settings.snapPixel ? round(value) : round(value * 100) / 100;
}

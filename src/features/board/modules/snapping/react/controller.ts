import { applyLinear, invert, isAxisAligned, offsetRect, unionRect } from '../core/geometry';
import {
	activeGridStep,
	constrainTo45,
	DEFAULT_SETTINGS,
	setDuplicate,
	settleOnPixels,
	snapDrawPoint,
	snapMoveGesture,
	snapResizePoint,
} from '../core/gestures';
import { neighbours } from '../core/measure';
import { snapVertices, targetsForPoints } from '../core/point-targets';
import { alwaysOnPixels, boundsIn, parentOf, worldTransform } from '../core/scene';
import { Targets } from '../core/targets';
import { createGuideStore } from './guide-store';
import type { Affine, Point } from '../core/geometry';
import type { Modifiers, SnapSettings } from '../core/gestures';
import type { Scene } from '../core/scene';
import { getSnapThreshold } from '../core/get-snap-threshold';

/* Минимальные структурные типы Konva — контроллер не зависит от библиотеки. */
export type KonvaNodeLike = {
	id(): string;
	position(): Point;
	position(p: Point): unknown;
};
type TransformLike = { copy(): { invert(): { point(p: Point): Point } }; point(p: Point): Point };
export type LayerLike = {
	getRelativePointerPosition(): Point | null;
	getAbsoluteTransform(): TransformLike;
};
export type TransformerLike = {
	nodes(): { id(): string }[];
	rotation(): number;
	getActiveAnchor(): string | null;
	width(): number;
	height(): number;
	keepRatio(): boolean;
	centeredScaling(): boolean;
	shiftBehavior(): string;
	findOne(selector: string): { x(): number; y(): number } | undefined;
	getAbsoluteTransform(): TransformLike;
	forceUpdate(): unknown;
};
const OPPOSITE_CORNER: Record<string, string> = {
	'top-left': 'bottom-right',
	'top-right': 'bottom-left',
	'bottom-left': 'top-right',
	'bottom-right': 'top-left',
};

type DomModifiers = { shiftKey?: boolean; altKey?: boolean; metaKey?: boolean; ctrlKey?: boolean };

export type SnappingOptions = {
	/** Снимок документа. Вызывается в начале жеста. */
	getScene(): Scene;
	getZoom(): number;
	/** Слой с узлами: его координаты считаются координатами страницы. */
	getLayer(): LayerLike | null;
	getNode(id: string): KonvaNodeLike | undefined;
	getTransformer?(): TransformerLike | null;
	/** Объект или функция; функция читается во время жеста (удобно для атомов). */
	settings?: Partial<SnapSettings> | (() => Partial<SnapSettings>);
	/** Alt = перетаскивание копии (копию создаёт приложение в onMoveEnd). По умолчанию true. */
	duplicateOnAlt?: boolean;
	onMoveEnd?(result: { ids: readonly string[]; delta: Point; duplicate: boolean }): void;
};

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export function readModifiers(evt: object | undefined): Modifiers {
	const e = (evt ?? {}) as DomModifiers;
	return {
		shift: !!e.shiftKey,
		alt: !!e.altKey,
		cmd: isMac() ? !!e.metaKey : !!e.ctrlKey,
		ctrl: !!e.ctrlKey,
	};
}

type MoveSession = {
	scene: Scene;
	ids: string[];
	targets: Targets;
	onlyBoards: boolean;
	duplicate: boolean;
	delta: Point;
};

export function createSnappingController(options: () => SnappingOptions) {
	const guideStore = createGuideStore();
	const settings = (): SnapSettings => {
		const value = options().settings;
		return { ...DEFAULT_SETTINGS, ...(typeof value === 'function' ? value() : value) };
	};
	const pointer = () => options().getLayer()?.getRelativePointerPosition() ?? null;

	let press: Point | null = null;
	let startPositions = new Map<string, Point>();
	let move: MoveSession | null = null;
	let resize: {
		targets: Targets;
		onlyBoards: boolean;
		upright: boolean;
		/** Пропорции рамки в начале жеста — как их запоминает Konva. */
		cos: number;
		sin: number;
	} | null = null;
	let vertex: { targets: Targets; from: Point[]; grab: Point; press: Point } | null = null;
	let lineEnd: { targets: Targets; fixed: Point; upright: boolean } | null = null;
	let free: { targets: Targets; board: boolean; screen: boolean; start: Point } | null = null;

	const clear = () => guideStore.set([]);

	function init() {
		press = pointer();
		startPositions = new Map();
		move = null;
		const scene = options().getScene();

		console.log('Snapping init')

		const walk = (parent: string | null) => {
			for (const id of scene.children(parent)) {
				const node = options().getNode(id);
				if (node) startPositions.set(id, { ...node.position() });
				walk(id);
			}
		};
		walk(null);
	}

	function ensureMove(movingIds: readonly string[]) {
		if (move || !press) return move;
		const scene = options().getScene();
		const ids = movingIds.filter(id => startPositions.has(id));
		if (!ids.length) return null;
		move = {
			scene,
			ids,
			targets: Targets.gather(scene, ids),
			onlyBoards: ids.every(id => alwaysOnPixels(scene.node(id))),
			duplicate: false,
			delta: { x: 0, y: 0 },
		};
		return move;
	}

	/**
	 * Вызывать из onDragStart. Transformer двигает остальные узлы уже после dragStart и без dragMove,
	 * поэтому привязка применяется микрозадачей: после всех обработчиков Konva, но до отрисовки.
	 */
	function startMove(movingIds: readonly string[], evt?: object) {
		const session = ensureMove(movingIds);
		if (!session) return;
		queueMicrotask(() => {
			if (move === session) applyMove(session, evt);
		});
	}

	/**
	 * Вызывать из onDragMove. `movingIds` — всё, что сейчас тащат; берётся из первого вызова жеста.
	 * `evt` — нативное событие (для Shift, Alt, Ctrl/⌘).
	 */
	function moveNodes(movingIds: readonly string[], evt?: object) {
		const session = ensureMove(movingIds);
		if (session) applyMove(session, evt);
	}

	function applyMove(move: MoveSession, evt?: object) {
		const p = pointer();
		if (!press || !p) return;
		const { scene } = move;

		const modifiers = readModifiers(evt);
		const duplicate = (options().duplicateOnAlt ?? true) && modifiers.alt;
		if (duplicate !== move.duplicate) {
			move.duplicate = duplicate;
			setDuplicate(move.targets, duplicate);
		}

		const result = snapMoveGesture({
			targets: move.targets,
			delta: { x: p.x - press.x, y: p.y - press.y },
			zoom: options().getZoom(),
			modifiers,
			settings: settings(),
			onlyBoards: move.onlyBoards,
		});
		move.delta = result.delta;

		// позиции выставляются всем сразу, поэтому повторные вызовы для других узлов безвредны
		for (const id of move.ids) {
			const node = options().getNode(id);
			const start = startPositions.get(id);
			if (!node || !start) continue;
			const parent = worldTransform(scene, parentOf(scene, id));
			const d = applyLinear(invert(parent), result.delta);
			let next = { x: start.x + d.x, y: start.y + d.y };
			const source = scene.node(id);
			if (source && alwaysOnPixels(source)) {
				const [a, b, c, d_] = source.transform;
				const settled = settleOnPixels([a, b, c, d_, next.x, next.y]);
				next = { x: settled[4], y: settled[5] };
			}
			node.position(next);
		}

		if (modifiers.alt) {
			// вместо smart guides — расстояния до соседей
			const boxes = move.ids.flatMap(id => boundsIn(scene, id) ?? []);
			const box = boxes.length ? offsetRect(boxes.reduce(unionRect), result.delta) : null;
			guideStore.set(
				box
					? neighbours(scene, parentOf(scene, move.ids[0]), move.duplicate ? [] : move.ids, box)
					: []
			);
		} else {
			guideStore.set(result.guides);
		}
		// рамка встаёт по привязанным узлам
		options().getTransformer?.()?.forceUpdate();
	}

	function endMove() {
		clear();
		const finished = move;
		move = null;
		if (finished) {
			options().onMoveEnd?.({
				ids: finished.ids,
				delta: finished.delta,
				duplicate: finished.duplicate,
			});
		}
	}

	/* ---------- Transformer ---------- */

	function onTransformStart() {
		const transformer = options().getTransformer?.();
		if (!transformer || resize) return;
		const scene = options().getScene();
		const ids = transformer.nodes().map(n => n.id());
		const single: Affine | null = ids.length === 1 ? worldTransform(scene, ids[0]) : null;
		const diagonal = Math.hypot(transformer.width(), transformer.height()) || 1;
		resize = {
			cos: Math.abs(transformer.width() / diagonal),
			sin: Math.abs(transformer.height() / diagonal),
			targets: Targets.gather(scene, ids),
			onlyBoards: ids.every(id => alwaysOnPixels(scene.node(id))),
			upright: single
				? isAxisAligned(single)
				: Math.abs(Math.sin((transformer.rotation() * Math.PI) / 180)) < 1e-7,
		};
	}

	function onTransformEnd() {
		resize = null;
		clear();
	}

	function anchorDragBoundFunc(_old: Point, next: Point, evt?: object): Point {
		const transformer = options().getTransformer?.();
		const layer = options().getLayer();
		const anchor = transformer?.getActiveAnchor();
		if (!resize || !layer || !transformer || !anchor || anchor === 'rotater') return next;

		const toScreen = layer.getAbsoluteTransform();
		const toPage = toScreen.copy().invert();
		const modifiers = readModifiers(evt);
		const opposite = OPPOSITE_CORNER[anchor];
		const behavior = transformer.shiftBehavior();
		const keepRatio = transformer.keepRatio();
		// то же условие, что в Konva.Transformer
		const proportional =
			behavior === 'inverted'
				? keepRatio && !modifiers.shift
				: behavior === 'none'
					? keepRatio
					: keepRatio || modifiers.shift;

		if (!opposite || !proportional) {
			const result = snapResizePoint({
				...resize,
				point: toPage.point(next),
				zoom: options().getZoom(),
				modifiers,
				settings: settings(),
			});
			guideStore.set(result.guides);
			return toScreen.point(result.point);
		}

		/*
		 * С пропорциями Konva после этой функции переносит якорь на диагональ: берёт расстояние до
		 * неподвижной точки и откладывает его вдоль диагонали. Поэтому сначала повторяем этот
		 * перенос, а привязываем уже точку на диагонали — её Konva оставит на месте.
		 */
		const local = transformer.getAbsoluteTransform();
		const centered = transformer.centeredScaling() || modifiers.alt;
		const other = transformer.findOne('.' + opposite);
		if (!centered && !other) return next;
		const pivot = centered
			? { x: transformer.width() / 2, y: transformer.height() / 2 }
			: { x: other!.x(), y: other!.y() };
		const raw = local.copy().invert().point(next);
		const distance = Math.hypot(raw.x - pivot.x, raw.y - pivot.y);
		const onDiagonal = {
			x: pivot.x + distance * resize.cos * (raw.x < pivot.x ? -1 : 1),
			y: pivot.y + distance * resize.sin * (raw.y < pivot.y ? -1 : 1),
		};

		const s = settings();
		const zoom = options().getZoom();
		const objects = s.snapObjects && !modifiers.cmd && !modifiers.ctrl;
		const pixels = resize.onlyBoards || (s.snapPixel && resize.upright);
		const grid = (resize.upright ? activeGridStep(s, zoom) : 0) || (pixels ? 1 : 0);
		const result = resize.targets.snapAlongRay(
			toPage.point(local.point(pivot)),
			toPage.point(local.point(onDiagonal)),
			objects ? getSnapThreshold(zoom) : 0,
			grid
		);
		guideStore.set(result.guides);
		return toScreen.point(result.point);
	}

	/* ---------- Вершины ломаной ---------- */

	/** `from` — точки страницы с индексами `indices`; `grabIndex` — позиция схваченной точки в `indices`. */
	function startVertices(nodeId: string, indices: number[], from: Point[], grabIndex = 0) {
		const p = press ?? pointer();
		if (!p || !from[grabIndex]) return;
		vertex = {
			targets: targetsForPoints(options().getScene(), { editedId: nodeId, moving: indices }),
			from,
			grab: from[grabIndex],
			press: p,
		};
	}

	/** Новые координаты точек или null, если указатель почти не сдвинулся. */
	function moveVertices(evt: object): Point[] | null {
		const p = pointer();
		if (!vertex || !p) return null;
		const zoom = options().getZoom();
		const modifiers = readModifiers(evt);
		const d = { x: p.x - vertex.press.x, y: p.y - vertex.press.y };
		if (Math.hypot(d.x, d.y) * zoom < 1) return null;

		const lock = modifiers.shift ? Math.abs(d.x) > Math.abs(d.y) : null;
		if (lock === true) d.y = 0;
		if (lock === false) d.x = 0;
		const shift = (q: Point) => ({ x: q.x + d.x, y: q.y + d.y });
		const s = settings();
		const grid = activeGridStep(s, zoom);
		const result = snapVertices(vertex.targets, vertex.from.map(shift), {
			zoom,
			grab: shift(vertex.grab),
			objects: s.snapObjects && !modifiers.cmd,
			pixel: s.snapPixel || grid > 0,
			step: grid || 1,
			lock,
		});
		guideStore.set(result.guides);
		return vertex.from.map(q => ({ x: q.x + d.x + result.delta.x, y: q.y + d.y + result.delta.y }));
	}

	/* ---------- Конец прямой линии (2 точки) ---------- */

	function startLineEnd(nodeId: string, fixed: Point, dragged: Point) {
		lineEnd = {
			targets: Targets.gather(options().getScene(), [nodeId]),
			fixed,
			upright: Math.abs(dragged.y - fixed.y) < 1e-7,
		};
	}

	function moveLineEnd(evt: object): Point | null {
		const p = pointer();
		if (!lineEnd || !p) return null;
		const modifiers = readModifiers(evt);
		const result = snapResizePoint({
			targets: lineEnd.targets,
			point: p,
			upright: lineEnd.upright,
			gridAlways: true,
			onlyBoards: false,
			zoom: options().getZoom(),
			modifiers,
			settings: settings(),
		});
		guideStore.set(result.guides);
		return modifiers.shift ? constrainTo45(lineEnd.fixed, result.point) : result.point;
	}

	/* ---------- Произвольная точка: создание фигур, область выделения и т.п. ---------- */

	function snapFree(point: Point, evt?: object, constrain?: (p: Point) => Point): Point {
		const layer = options().getLayer();
		if (!free || !layer) return point;
		const { targets, board, screen, start } = free;
		const transform = layer.getAbsoluteTransform();
		const toOutput = (p: Point) => (screen ? transform.point(p) : p);
		const toPage = (p: Point) => (screen ? transform.copy().invert().point(p) : p);
		const zoom = options().getZoom();
		const modifiers = readModifiers(evt);
		const config = settings();

		if (constrain) {
			// ограничение задаёт луч из начальной точки; привязка скользит вдоль него
			const objects = config.snapObjects && !modifiers.cmd && !modifiers.ctrl;
			const result = targets.snapAlongRay(
				toPage(start),
				toPage(constrain(point)),
				objects ? getSnapThreshold(zoom) : 0,
				activeGridStep(config, zoom) || (board || config.snapPixel ? 1 : 0)
			);
			guideStore.set(result.guides);
			return toOutput(result.point);
		}

		const result = snapDrawPoint({
			targets,
			board,
			point: toPage(point),
			zoom,
			modifiers,
			settings: config,
		});
		guideStore.set(result.guides);
		return toOutput(result.point);
	}

	/** Начало жеста. Возвращает привязанную точку в тех же координатах, что получила. */
	function startPoint(
		point: Point,
		config: {
			space?: 'page' | 'screen';
			excludeIds?: readonly string[];
			board?: boolean;
			evt?: object;
		} = {}
	): Point {
		const { space = 'page', excludeIds = [], board = false, evt } = config;
		free = {
			targets: Targets.gather(options().getScene(), excludeIds),
			board,
			screen: space === 'screen',
			start: point,
		};
		free.start = snapFree(point, evt);
		return free.start;
	}

	/**
	 * `constrain` (квадрат, шаг 45°) получает сырую точку и возвращает точку на луче из начальной;
	 * начальная — значение, которое вернул `start`.
	 */
	function movePoint(
		point: Point,
		config: { evt?: object; constrain?: (p: Point) => Point } = {}
	): Point {
		return snapFree(point, config.evt, config.constrain);
	}

	/** Завершение редактирования точек или рисования. */
	function end() {
		vertex = null;
		lineEnd = null;
		free = null;
		clear();
	}

	return {
		guideStore,
		init,
		clear,
		drag: { start: startMove, move: moveNodes, end: endMove },
		transformerProps: { anchorDragBoundFunc, onTransformStart, onTransformEnd },
		vertices: { start: startVertices, move: moveVertices, end },
		lineEnd: { start: startLineEnd, move: moveLineEnd, end },
		point: { start: startPoint, move: movePoint, end },
	};
}

export type SnappingController = ReturnType<typeof createSnappingController>;

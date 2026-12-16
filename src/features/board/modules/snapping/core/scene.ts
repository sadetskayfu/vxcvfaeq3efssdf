import { IDENTITY, isFiniteRect, multiply, rect, transformRectBBox } from './geometry';
import type { Affine, Point, Rect } from './geometry';

export type RulerGuide = { vertical: boolean; offset: number };

export type LayoutGrid = {
	kind: 'grid' | 'columns' | 'rows';
	size?: number;
	/** 0 — авто (только для не-stretch). */
	count?: number;
	gutter?: number;
	offset?: number;
	align?: 'stretch' | 'min' | 'center' | 'max';
	visible?: boolean;
};

export type VectorShape = {
	/** Точки в локальных координатах узла. */
	points: Point[];
	/** Отрезки: индексы концов и, для кривых Безье, абсолютные контрольные точки. */
	segments?: { a: number; b: number; c1?: Point; c2?: Point }[];
};

export type SnapNode = {
	id: string;
	/** null или отсутствует — узел лежит прямо на странице. */
	parentId?: string | null;
	type?: 'layer' | 'frame' | 'section';
	visible?: boolean;
	width: number;
	height: number;
	/** Локальные координаты узла -> координаты родителя. */
	transform: Affine;
	/** Направляющие фрейма в его координатах. */
	guides?: RulerGuide[];
	layoutGrids?: LayoutGrid[];
	/** Для коннектора и его подписи: id узлов, к которым прикреплены концы. */
	attachedTo?: string[];
	/** Точки, к которым можно привязываться при редактировании вершин. */
	vector?: VectorShape;
};

export type Scene = {
	node(id: string): SnapNode | undefined;
	children(parentId: string | null): readonly string[];
	pageGuides: readonly RulerGuide[];
};

/** Порядок узлов в массиве задаёт порядок детей. */
export function createScene(
	nodes: readonly SnapNode[],
	pageGuides: readonly RulerGuide[] = []
): Scene {
	const byId = new Map<string, SnapNode>();
	const children = new Map<string | null, string[]>();

	for (const node of nodes) {
		byId.set(node.id, node);
		const parent = node.parentId ?? null;
		const list = children.get(parent);
		if (list) list.push(node.id);
		else children.set(parent, [node.id]);
	}

	return { node: id => byId.get(id), children: id => children.get(id) ?? [], pageGuides };
}

export const parentOf = (scene: Scene, id: string | undefined): string | null =>
	(id === undefined ? null : scene.node(id)?.parentId) ?? null;

/** Предки от ближайшего к дальнему. */
export function ancestors(scene: Scene, id: string): string[] {
	const out: string[] = [];
	const seen = new Set([id]);
	let parent = parentOf(scene, id);
	while (parent !== null && !seen.has(parent)) {
		seen.add(parent);
		out.push(parent);
		parent = parentOf(scene, parent);
	}
	return out;
}

export function worldTransform(scene: Scene, id: string | null): Affine {
	if (id === null) return IDENTITY;
	return [id, ...ancestors(scene, id)].reduce<Affine>(
		(acc, current) => multiply(scene.node(current)?.transform ?? IDENTITY, acc),
		IDENTITY
	);
}

/** Габариты узла в пространстве `to` (страница -> пространство). */
export function boundsIn(scene: Scene, id: string, to: Affine = IDENTITY): Rect | null {
	const node = scene.node(id);
	if (!node) return null;
	const box = transformRectBBox(
		multiply(to, worldTransform(scene, id)),
		rect(0, 0, node.width, node.height)
	);
	return isFiniteRect(box) ? box : null;
}

/** Верхний фрейм над узлом (секции пропускаются). */
export function topLevelFrame(scene: Scene, id: string): string | null {
	const chain = [id, ...ancestors(scene, id)].reverse();
	const top = chain.find(c => scene.node(c)?.type !== 'section');
	return top !== undefined && scene.node(top)?.type === 'frame' ? top : null;
}

/** Фреймы и секции всегда встают на целые пиксели. */
export const alwaysOnPixels = (node: SnapNode | undefined) =>
	node?.type === 'frame' || node?.type === 'section';

/** Прямоугольная фигура. x, y — левый верхний угол (точка вращения, как у Konva.Rect), rotation в градусах. */
export function boxNode(
	props: Omit<SnapNode, 'transform'> & { x: number; y: number; rotation?: number }
): SnapNode {
	const { x, y, rotation = 0, ...node } = props;
	const angle = (rotation * Math.PI) / 180;
	// кратные 90° без «хвостов» вроде 6e-17
	const clean = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
	const cos = clean(Math.cos(angle));
	const sin = clean(Math.sin(angle));
	return { ...node, transform: [cos, sin, -sin, cos, x, y] };
}

/** Ломаная по точкам в координатах родителя. */
export function polylineNode(props: {
	id: string;
	points: Point[];
	parentId?: string | null;
	visible?: boolean;
}): SnapNode {
	const { points, ...node } = props;
	const xs = points.map(p => p.x);
	const ys = points.map(p => p.y);
	const x = points.length ? Math.min(...xs) : 0;
	const y = points.length ? Math.min(...ys) : 0;

	return {
		...node,
		width: points.length ? Math.max(...xs) - x : 0,
		height: points.length ? Math.max(...ys) - y : 0,
		transform: [1, 0, 0, 1, x, y],
		vector: {
			points: points.map(p => ({ x: p.x - x, y: p.y - y })),
			segments: points.slice(1).map((_, i) => ({ a: i, b: i + 1 })),
		},
	};
}

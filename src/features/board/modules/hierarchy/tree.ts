/**
 * Дерево узлов по `parentId` (порт логики figcraft: crates/doc, lib.rs/geometry.rs).
 *
 * Модуль не зависит ни от React, ни от Konva, ни от формы ваших узлов: ему нужны только id, parentId,
 * вид узла и прямоугольник в координатах РОДИТЕЛЯ (для повёрнутой фигуры — габарит с учётом поворота).
 *
 * Допущение: frame и section не поворачиваются (в вашей схеме у них нет rotation), поэтому
 * мировая позиция узла = сумма смещений предков. Это сильно упрощает всё остальное.
 * Порядок в массиве узлов = порядок отрисовки (последний — сверху).
 */

export type Box = { x0: number; y0: number; x1: number; y1: number };
export type Point = { x: number; y: number };
export type NodeKind = 'frame' | 'section' | 'leaf';

export type NodeLike = { id: string; parentId: string | null; locked?: boolean; visible?: boolean };

export type TreeOptions<N extends NodeLike> = {
	kind(node: N): NodeKind;
	/** Габарит узла в координатах родителя. */
	localBox(node: N): Box | null;
};

const MAX_DEPTH = 256;

export function boxContainsPoint(b: Box, p: Point): boolean {
	return p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
}
export function boxesTouch(a: Box, b: Box): boolean {
	return a.x0 <= b.x1 && a.x1 >= b.x0 && a.y0 <= b.y1 && a.y1 >= b.y0;
}
export function boxEncloses(outer: Box, inner: Box): boolean {
	return (
		inner.x0 >= outer.x0 && inner.y0 >= outer.y0 && inner.x1 <= outer.x1 && inner.y1 <= outer.y1
	);
}
export function unionBox(boxes: readonly Box[]): Box | null {
	if (!boxes.length) return null;
	return boxes.reduce((a, b) => ({
		x0: Math.min(a.x0, b.x0),
		y0: Math.min(a.y0, b.y0),
		x1: Math.max(a.x1, b.x1),
		y1: Math.max(a.y1, b.y1),
	}));
}

export class Tree<N extends NodeLike = NodeLike> {
	private readonly byId = new Map<string, N>();
	private readonly kids = new Map<string | null, string[]>();
	readonly nodes: readonly N[];
	private readonly options: TreeOptions<N>;

	constructor(nodes: readonly N[], options: TreeOptions<N>) {
		this.nodes = nodes;
		this.options = options;
		for (const n of nodes) this.byId.set(n.id, n);
		for (const n of nodes) {
			// родитель, которого нет в списке, считается корнем: битая ссылка не должна прятать узел
			const parent = n.parentId !== null && this.byId.has(n.parentId) ? n.parentId : null;
			const list = this.kids.get(parent);
			if (list) list.push(n.id);
			else this.kids.set(parent, [n.id]);
		}
	}

	node(id: string): N | undefined {
		return this.byId.get(id);
	}
	has(id: string): boolean {
		return this.byId.has(id);
	}
	kind(id: string): NodeKind {
		const n = this.byId.get(id);
		return n ? this.options.kind(n) : 'leaf';
	}
	isContainer(id: string): boolean {
		return this.kind(id) !== 'leaf';
	}
	/** Дети в порядке отрисовки (последний — сверху). null — корень (страница). */
	children(parentId: string | null): readonly string[] {
		return this.kids.get(parentId) ?? [];
	}
	parent(id: string): string | null {
		const n = this.byId.get(id);
		if (!n || n.parentId === null || !this.byId.has(n.parentId)) return null;
		return n.parentId;
	}
	/** Предки от ближайшего к корню. */
	ancestors(id: string): string[] {
		const out: string[] = [];
		let p = this.parent(id);
		while (p !== null && out.length < MAX_DEPTH) {
			out.push(p);
			p = this.parent(p);
		}
		return out;
	}
	/** Цепочка от верхнего предка до самого узла включительно. */
	chain(id: string): string[] {
		return [...this.ancestors(id).reverse(), id];
	}
	isAncestor(ancestor: string, id: string): boolean {
		return this.ancestors(id).includes(ancestor);
	}
	/** Все потомки (без самого узла), в порядке обхода сверху вниз. */
	descendants(id: string): string[] {
		const out: string[] = [];
		const walk = (p: string, depth: number) => {
			if (depth > MAX_DEPTH) return;
			for (const c of this.children(p)) {
				out.push(c);
				walk(c, depth + 1);
			}
		};
		walk(id, 0);
		return out;
	}
	/** Узел или любой его предок заблокирован. */
	isLocked(id: string): boolean {
		return [id, ...this.ancestors(id)].some(i => this.byId.get(i)?.locked === true);
	}
	/** Узел или любой его предок скрыт. */
	isHidden(id: string): boolean {
		return [id, ...this.ancestors(id)].some(i => this.byId.get(i)?.visible === false);
	}
	/** Только «верхние» из ids: те, чьих предков в ids нет. */
	roots(ids: readonly string[]): string[] {
		const set = new Set(ids);
		return ids.filter(id => !this.ancestors(id).some(a => set.has(a)));
	}

	localBox(id: string): Box | null {
		const n = this.byId.get(id);
		return n ? this.options.localBox(n) : null;
	}

	/** Смещение системы координат ДЕТЕЙ узла `parentId` относительно мира (null — страница: 0, 0). */
	contentOrigin(parentId: string | null): Point {
		let x = 0;
		let y = 0;
		if (parentId === null) return { x, y };
		for (const id of [parentId, ...this.ancestors(parentId)]) {
			const b = this.localBox(id);
			if (!b) continue;
			x += b.x0;
			y += b.y0;
		}
		return { x, y };
	}
	/** Смещение системы координат, В КОТОРОЙ лежит узел (то есть контента его родителя). */
	originOf(id: string): Point {
		return this.contentOrigin(this.parent(id));
	}
	worldBox(id: string): Box | null {
		const b = this.localBox(id);
		if (!b) return null;
		const o = this.originOf(id);
		return { x0: b.x0 + o.x, y0: b.y0 + o.y, x1: b.x1 + o.x, y1: b.y1 + o.y };
	}
	toWorld(parentId: string | null, p: Point): Point {
		const o = this.contentOrigin(parentId);
		return { x: p.x + o.x, y: p.y + o.y };
	}
	toLocal(parentId: string | null, p: Point): Point {
		const o = this.contentOrigin(parentId);
		return { x: p.x - o.x, y: p.y - o.y };
	}

	/**
	 * Самый глубокий контейнер под мировой точкой. Фрейм обрезает содержимое, поэтому внутрь
	 * входят только пока точка в рамке родителя. `accepts` отсеивает неподходящие контейнеры
	 * (но обход продолжается: вложенный подходящий всё равно найдётся).
	 */
	containerAt(
		point: Point,
		opts: { exclude?: ReadonlySet<string>; accepts?: (id: string) => boolean } = {}
	): string | null {
		const { exclude, accepts } = opts;
		const find = (parent: string | null, depth: number): string | null => {
			if (depth > MAX_DEPTH) return null;
			for (const id of [...this.children(parent)].reverse()) {
				if (!this.isContainer(id) || exclude?.has(id)) continue;
				const n = this.byId.get(id)!;
				if (n.visible === false || n.locked === true) continue;
				const b = this.worldBox(id);
				if (!b || !boxContainsPoint(b, point)) continue;
				const deeper = find(id, depth + 1);
				if (deeper !== null) return deeper;
				if (!accepts || accepts(id)) return id;
			}
			return null;
		};
		return find(null, 0);
	}
}

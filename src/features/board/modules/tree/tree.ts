export type Box = { minX: number; minY: number; maxX: number; maxY: number };
export type Point = { x: number; y: number };
export type NodeKind = 'section' | 'leaf';

export type TreeNode = {
	id: string;
	parentId: string | null;
	locked?: boolean;
	hidden?: boolean;
};

export type TreeOptions<NodeType extends TreeNode> = {
	getKind(node: NodeType): NodeKind;
	getLocalBox(node: NodeType): Box | null;
	intersectsLocalBox?(node: NodeType, localBox: Box, nodeLocalBox: Box): boolean;
};

const MAXIMUM_DEPTH = 256;

export function boxContainsPoint(box: Box, point: Point): boolean {
	return point.x >= box.minX && point.x <= box.maxX && point.y >= box.minY && point.y <= box.maxY;
}

export function boxesTouch(firstBox: Box, secondBox: Box): boolean {
	return (
		firstBox.minX <= secondBox.maxX &&
		firstBox.maxX >= secondBox.minX &&
		firstBox.minY <= secondBox.maxY &&
		firstBox.maxY >= secondBox.minY
	);
}

export function boxEncloses(outerBox: Box, innerBox: Box): boolean {
	return (
		innerBox.minX >= outerBox.minX &&
		innerBox.minY >= outerBox.minY &&
		innerBox.maxX <= outerBox.maxX &&
		innerBox.maxY <= outerBox.maxY
	);
}

export function getBoxArea(box: Box): number {
	return Math.max(0, box.maxX - box.minX) * Math.max(0, box.maxY - box.minY);
}

/**
 * Какая доля площади `innerBox` лежит внутри `outerBox` (от 0 до 1).
 * У плоского узла (горизонтальная линия, нулевая площадь) доля равна 1, если он целиком внутри, иначе 0.
 */
export function getOverlapRatio(innerBox: Box, outerBox: Box): number {
	const innerArea = getBoxArea(innerBox);

	if (innerArea === 0) {
		return boxEncloses(outerBox, innerBox) ? 1 : 0;
	}

	const overlapBox: Box = {
		minX: Math.max(innerBox.minX, outerBox.minX),
		minY: Math.max(innerBox.minY, outerBox.minY),
		maxX: Math.min(innerBox.maxX, outerBox.maxX),
		maxY: Math.min(innerBox.maxY, outerBox.maxY),
	};

	return getBoxArea(overlapBox) / innerArea;
}

export function unionBox(boxes: readonly Box[]): Box | null {
	if (boxes.length === 0) {
		return null;
	}

	return boxes.reduce((accumulatedBox, box) => ({
		minX: Math.min(accumulatedBox.minX, box.minX),
		minY: Math.min(accumulatedBox.minY, box.minY),
		maxX: Math.max(accumulatedBox.maxX, box.maxX),
		maxY: Math.max(accumulatedBox.maxY, box.maxY),
	}));
}

export class Tree<NodeType extends TreeNode = TreeNode> {
	private readonly nodesById = new Map<string, NodeType>();
	private readonly childIdsByParentId = new Map<string | null, string[]>();
	readonly nodes: readonly NodeType[];
	private readonly options: TreeOptions<NodeType>;

	constructor(nodes: readonly NodeType[], options: TreeOptions<NodeType>) {
		this.nodes = nodes;
		this.options = options;

		for (const node of nodes) {
			this.nodesById.set(node.id, node);
		}

		for (const node of nodes) {
			// Родитель, которого нет в списке, считается страницей: битая ссылка не должна прятать узел.
			const parentId =
				node.parentId !== null && this.nodesById.has(node.parentId) ? node.parentId : null;
			const childIds = this.childIdsByParentId.get(parentId);

			if (childIds) {
				childIds.push(node.id);
			} else {
				this.childIdsByParentId.set(parentId, [node.id]);
			}
		}
	}

	node(id: string): NodeType | undefined {
		return this.nodesById.get(id);
	}

	has(id: string): boolean {
		return this.nodesById.has(id);
	}

	kind(id: string): NodeKind {
		const node = this.nodesById.get(id);

		return node ? this.options.getKind(node) : 'leaf';
	}

	isContainer(id: string): boolean {
		return this.kind(id) === 'section';
	}

	/** Дети в порядке отрисовки (последний — сверху). `null` — страница. */
	children(parentId: string | null): readonly string[] {
		return this.childIdsByParentId.get(parentId) ?? [];
	}

	parent(id: string): string | null {
		const node = this.nodesById.get(id);

		if (!node || node.parentId === null || !this.nodesById.has(node.parentId)) {
			return null;
		}

		return node.parentId;
	}

	/** Предки: от ближайшего к узлу до самого верхнего. */
	ancestors(id: string): string[] {
		const ancestorIds: string[] = [];
		let currentParentId = this.parent(id);

		while (currentParentId !== null && ancestorIds.length < MAXIMUM_DEPTH) {
			ancestorIds.push(currentParentId);
			currentParentId = this.parent(currentParentId);
		}

		return ancestorIds;
	}

	/** Цепочка от самого верхнего предка до узла включительно. */
	chain(id: string): string[] {
		return [...this.ancestors(id).reverse(), id];
	}

	isAncestor(possibleAncestorId: string, id: string): boolean {
		return this.ancestors(id).includes(possibleAncestorId);
	}

	/** Все потомки (без самого узла) в порядке обхода сверху вниз. */
	descendants(id: string): string[] {
		const descendantIds: string[] = [];

		const collect = (parentId: string, depth: number) => {
			if (depth > MAXIMUM_DEPTH) {
				return;
			}

			for (const childId of this.children(parentId)) {
				descendantIds.push(childId);
				collect(childId, depth + 1);
			}
		};

		collect(id, 0);

		return descendantIds;
	}

	/** Узел или любой его предок заблокирован. */
	isLocked(id: string): boolean {
		return [id, ...this.ancestors(id)].some(
			currentId => this.nodesById.get(currentId)?.locked === true
		);
	}

	/** Узел или любой его предок скрыт. */
	isHidden(id: string): boolean {
		return [id, ...this.ancestors(id)].some(
			currentId => this.nodesById.get(currentId)?.hidden === true
		);
	}

	/** Лежит ли узел внутри любого из `ancestorIds` или сам входит в них. */
	isAncestorOfAny(nodeId: string, ancestorIds: ReadonlySet<string>): boolean {
		return (
			ancestorIds.has(nodeId) ||
			this.ancestors(nodeId).some(ancestorId => ancestorIds.has(ancestorId))
		);
	}

	/** Только «верхние» из `ids`: те, у кого среди `ids` нет предков. */
	roots(ids: readonly string[]): string[] {
		const idSet = new Set(ids);

		return ids.filter(id => !this.ancestors(id).some(ancestorId => idSet.has(ancestorId)));
	}

	localBox(id: string): Box | null {
		const node = this.nodesById.get(id);

		return node ? this.options.getLocalBox(node) : null;
	}

	/** Смещение системы координат ДЕТЕЙ узла `parentId` относительно мира (`null` — страница: 0, 0). */
	contentOrigin(parentId: string | null): Point {
		const origin = { x: 0, y: 0 };

		if (parentId === null) {
			return origin;
		}

		for (const currentId of [parentId, ...this.ancestors(parentId)]) {
			const localBox = this.localBox(currentId);

			if (localBox) {
				origin.x += localBox.minX;
				origin.y += localBox.minY;
			}
		}

		return origin;
	}

	/** Смещение системы координат, В КОТОРОЙ лежит узел (то есть содержимого его родителя). */
	originOf(id: string): Point {
		return this.contentOrigin(this.parent(id));
	}

	worldBox(id: string): Box | null {
		const localBox = this.localBox(id);

		if (!localBox) {
			return null;
		}

		const origin = this.originOf(id);

		return {
			minX: localBox.minX + origin.x,
			minY: localBox.minY + origin.y,
			maxX: localBox.maxX + origin.x,
			maxY: localBox.maxY + origin.y,
		};
	}

	/**
	 * Пересекает ли сам узел (для линии — сама линия, а не её габарит) мировой прямоугольник.
	 */
	intersectsWorldBox(id: string, worldBox: Box): boolean {
		const node = this.nodesById.get(id);
		const nodeLocalBox = this.localBox(id);
		const nodeWorldBox = this.worldBox(id);

		if (!node || !nodeWorldBox || !nodeLocalBox) {
			return false;
		}

		if (!this.options.intersectsLocalBox) {
			return boxesTouch(nodeWorldBox, worldBox);
		}

		const origin = this.originOf(id);
		const localBox: Box = {
			minX: worldBox.minX - origin.x,
			minY: worldBox.minY - origin.y,
			maxX: worldBox.maxX - origin.x,
			maxY: worldBox.maxY - origin.y,
		};

		return this.options.intersectsLocalBox(node, localBox, nodeLocalBox);
	}

	toWorld(parentId: string | null, localPoint: Point): Point {
		const origin = this.contentOrigin(parentId);

		return { x: localPoint.x + origin.x, y: localPoint.y + origin.y };
	}

	toLocal(parentId: string | null, worldPoint: Point): Point {
		const origin = this.contentOrigin(parentId);

		return { x: worldPoint.x - origin.x, y: worldPoint.y - origin.y };
	}

	/**
	 * Самый глубокий контейнер под мировой точкой. Контейнер обрезает содержимое, поэтому внутрь
	 * входят только пока точка в рамке родителя. `accepts` отсеивает неподходящие контейнеры
	 * (но обход продолжается: вложенный подходящий всё равно найдётся).
	 */
	containerAt(
		point: Point,
		options: { exclude?: ReadonlySet<string>; accepts?: (containerId: string) => boolean } = {}
	): string | null {
		const { exclude, accepts } = options;

		const findInside = (parentId: string | null, depth: number): string | null => {
			if (depth > MAXIMUM_DEPTH) {
				return null;
			}

			for (const childId of [...this.children(parentId)].reverse()) {
				if (!this.isContainer(childId) || exclude?.has(childId)) {
					continue;
				}

				const node = this.nodesById.get(childId)!;

				if (node.hidden === true || node.locked === true) {
					continue;
				}

				const worldBox = this.worldBox(childId);

				if (!worldBox || !boxContainsPoint(worldBox, point)) {
					continue;
				}

				const deeperContainerId = findInside(childId, depth + 1);

				if (deeperContainerId !== null) {
					return deeperContainerId;
				}

				if (!accepts || accepts(childId)) {
					return childId;
				}
			}

			return null;
		};

		return findInside(null, 0);
	}

	/**
	 * Самый глубокий контейнер, в который попадает не меньше `minimumOverlapRatio` площади `worldBox`
	 * (правило «80%» при создании и выбросе узлов). Скрытые и заблокированные контейнеры пропускаются.
	 */
	containerByOverlap(
		worldBox: Box,
		options: { exclude?: ReadonlySet<string>; minimumOverlapRatio?: number } = {}
	): string | null {
		const { exclude, minimumOverlapRatio = 0.8 } = options;

		const findInside = (parentId: string | null, depth: number): string | null => {
			if (depth > MAXIMUM_DEPTH) {
				return null;
			}

			for (const childId of [...this.children(parentId)].reverse()) {
				if (!this.isContainer(childId) || exclude?.has(childId)) {
					continue;
				}

				const node = this.nodesById.get(childId)!;

				if (node.hidden === true || node.locked === true) {
					continue;
				}

				const containerWorldBox = this.worldBox(childId);

				if (
					!containerWorldBox ||
					getOverlapRatio(worldBox, containerWorldBox) < minimumOverlapRatio
				) {
					continue;
				}

				return findInside(childId, depth + 1) ?? childId;
			}

			return null;
		};

		return findInside(null, 0);
	}
}

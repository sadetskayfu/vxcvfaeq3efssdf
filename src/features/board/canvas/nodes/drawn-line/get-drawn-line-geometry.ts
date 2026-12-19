// Геометрия штриха переехала в `utils/nodes/drawn-line-geometry.ts`: она нужна и габаритам узла
// (дерево, трансформер, снаппинг). Этот файл можно удалить, когда не останется импортов.
export {
	getDrawnLineGeometry,
	getDrawnLineStroke,
	type DrawnLineGeometry,
} from '@/features/board/utils/nodes';

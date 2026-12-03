import Konva from 'konva';

export function isKonvaShape(node: Konva.Node | null | undefined): node is Konva.Shape {
	return Boolean(node && node instanceof Konva.Shape);
}

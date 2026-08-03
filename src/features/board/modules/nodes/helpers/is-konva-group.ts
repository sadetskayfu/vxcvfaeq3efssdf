import Konva from 'konva';

export function isKonvaGroup(node: Konva.Node | null | undefined): node is Konva.Group {
	return Boolean(node && node instanceof Konva.Group);
}

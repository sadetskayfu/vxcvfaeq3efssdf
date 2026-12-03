import Konva from 'konva';

export function isKonvaLine(node: Konva.Node | null | undefined): node is Konva.Line | Konva.Arrow {
	return Boolean(node && (node instanceof Konva.Arrow || node instanceof Konva.Line));
}

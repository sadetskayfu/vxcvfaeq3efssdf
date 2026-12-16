import Konva from 'konva';

export function isKonvaGroup(node: Konva.Node | null | undefined): node is Konva.Group {
	return Boolean(node && node instanceof Konva.Group);
}

export function isKonvaLine(node: Konva.Node | null | undefined): node is Konva.Line | Konva.Arrow {
	return Boolean(node && (node instanceof Konva.Arrow || node instanceof Konva.Line));
}

export function isKonvaShape(node: Konva.Node | null | undefined): node is Konva.Shape {
	return Boolean(node && node instanceof Konva.Shape);
}

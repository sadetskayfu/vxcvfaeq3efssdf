import Konva from 'konva';

export function isKonvaEllipse(node: Konva.Node | null | undefined): node is Konva.Ellipse {
	return Boolean(node && node instanceof Konva.Ellipse);
}

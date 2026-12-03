import { isFiniteRect } from '../geometry';
import type { Rect } from '../../types';
import type Konva from 'konva';

export function getNodeRect(
	node: Konva.Node | Konva.Transformer,
	relativeTo: 'viewport' | 'stage'
): Rect | null {
	let rect: Rect | null = null;

	if (relativeTo === 'stage') {
		const layer = node.getLayer();

		if (!layer) {
			return null;
		}

		rect = node.getClientRect({
			skipShadow: true,
			relativeTo: layer,
		});
	} else {
		rect = node.getClientRect({ skipShadow: true });
	}

	if (rect && isFiniteRect(rect)) {
		return rect;
	}

	return null;
}

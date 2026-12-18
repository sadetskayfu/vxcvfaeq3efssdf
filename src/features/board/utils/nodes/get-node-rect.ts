import { DEFAULT_RECT, isFiniteRect } from '../geometry';
import type { Rect } from '../../types';
import type Konva from 'konva';

export function getNodeRect(
	node: Konva.Node | Konva.Transformer | null,
	relativeTo: 'viewport' | 'stage'
): Rect {
	let rect: Rect = DEFAULT_RECT;

	if (node === null) {
		return rect;
	}

	if (relativeTo === 'stage') {
		const layer = node.getLayer();

		if (!layer) {
			return rect;
		}

		rect = node.getClientRect({
			skipShadow: true,
			relativeTo: layer,
		});
	} else {
		rect = node.getClientRect({ skipShadow: true });
	}

	if (isFiniteRect(rect)) {
		return rect;
	}

	return rect;
}

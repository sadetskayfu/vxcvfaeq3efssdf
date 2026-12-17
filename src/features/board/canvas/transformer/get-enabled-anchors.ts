import { EMPTY_ARRAY } from '@/shared/utils';
import { getRect, getRectsBounds, isAxisAlignedAngle, normalizeAngle } from '../../utils/geometry';
import { getPointsBounds } from '../../utils/geometry/points';
import {
	getLineTension,
	isContainerNode,
	isLineNode,
	isNodeSupportsRotation,
} from '../../utils/nodes';
import { CORNER_ANCHOR_NAMES, X_ANCHOR_NAMES, Y_ANCHOR_NAMES } from './anchor-names';
import type { MyNode } from '../../model/nodes';
import type { Rect } from '../../types';

export function getEnabledAnchors(nodes: MyNode[]): { anchors: string[]; rotater: boolean } {
	let xAnchorsDisabled = false;
	let yAnchorsDisabled = false;
	let cornerAnchorsDisabled = false;
	let rotateAnchorDisabled = false;

	const rects: Rect[] = [];

	if (nodes.length === 1 && nodes[0].type === 'line') {
		return { anchors: EMPTY_ARRAY, rotater: false };
	}

	if (nodes.length > 0) {
		for (let i = 0; i < nodes.length; i++) {
			if (xAnchorsDisabled && yAnchorsDisabled && rotateAnchorDisabled) {
				break;
			}

			const node = nodes[i];
			const rect = isLineNode(node)
				? getPointsBounds(node.points, getLineTension(node))
				: getRect({ ...node, rotation: isNodeSupportsRotation(node) ? node.rotation : 0 });

			rects.push(rect);

			if (!rotateAnchorDisabled && isContainerNode(node)) {
				rotateAnchorDisabled = true;
			}

			if (!yAnchorsDisabled && node.type === 'text') {
				yAnchorsDisabled = true;
			}

			if (!yAnchorsDisabled || !xAnchorsDisabled) {
				if (
					nodes.length > 1 &&
					isNodeSupportsRotation(node) &&
					!isAxisAlignedAngle(normalizeAngle(node.rotation))
				) {
					yAnchorsDisabled = true;
					xAnchorsDisabled = true;
				}
			}
		}
	}

	const bounds = getRectsBounds(rects);

	if (!bounds || bounds.width < 0.01 || bounds.height < 0.01) {
		return { anchors: EMPTY_ARRAY, rotater: false };
	}

	return {
		anchors: [
			...(cornerAnchorsDisabled ? [] : CORNER_ANCHOR_NAMES),
			...(xAnchorsDisabled ? [] : X_ANCHOR_NAMES),
			...(yAnchorsDisabled ? [] : Y_ANCHOR_NAMES),
		],
		rotater: !rotateAnchorDisabled,
	};
}

import { EMPTY_ARRAY } from '@/shared/utils';
import { MIN_BOX_NODE_SIZE } from '../../constants';
import { getRect, getRectsBounds, isAxisAlignedAngle, normalizeAngle } from '../../utils/geometry';
import { getPointsBounds } from '../../utils/geometry/points';
import {
	getDrawnLineBox,
	getLineTension,
	isContainerNode,
	isLineNode,
	isNodeSupportsRotation,
} from '../../utils/nodes';
import { CORNER_ANCHOR_NAMES, X_ANCHOR_NAMES, Y_ANCHOR_NAMES } from './anchor-names';
import type { MyNode } from '../../model/nodes';
import type { Rect } from '../../types';

type TransformerOptions = {
	anchors: string[];
	flipEnabled: boolean;
	rotateEnabled: boolean;
	borderEnabled: boolean;
	padding: number;
};

const INITIAL_TRANSFORMER_OPTIONS: TransformerOptions = {
	anchors: EMPTY_ARRAY,
	flipEnabled: false,
	rotateEnabled: false,
	borderEnabled: false,
	padding: 0,
};

export function getTransformerOptions(nodes: MyNode[], zoom: number): TransformerOptions {
	let xAnchorsEnabled = true;
	let yAnchorsEnabled = true;
	let cornerAnchorsEnabled = true;
	let rotateEnabled = true;
	let flipEnabled = true;

	const nodeRects: Rect[] = [];

	if (nodes.length === 1 && nodes[0].type === 'line') {
		return { ...INITIAL_TRANSFORMER_OPTIONS, padding: (MIN_BOX_NODE_SIZE / 2) * zoom };
	}

	for (const node of nodes) {
		const nodeRect =
			node.type === 'drawnLine'
				? getRect(getDrawnLineBox(node))
				: isLineNode(node)
					? getPointsBounds(node.points, getLineTension(node))
					: getRect({ ...node, rotation: isNodeSupportsRotation(node) ? node.rotation : 0 });

		nodeRects.push(nodeRect);

		if (isContainerNode(node)) {
			rotateEnabled = false;
			flipEnabled = false;
		}

		if (node.type === 'text') {
			yAnchorsEnabled = false;
		}

		if (
			nodes.length > 1 &&
			isNodeSupportsRotation(node) &&
			!isAxisAlignedAngle(normalizeAngle(node.rotation))
		) {
			yAnchorsEnabled = false;
			xAnchorsEnabled = false;
		}
	}

	const rectBounds = getRectsBounds(nodeRects);

	if (!rectBounds || rectBounds.width < 0.01 || rectBounds.height < 0.01) {
		return { ...INITIAL_TRANSFORMER_OPTIONS, padding: (MIN_BOX_NODE_SIZE / 2) * zoom };
	}

	const anchors = [
		...(cornerAnchorsEnabled ? CORNER_ANCHOR_NAMES : EMPTY_ARRAY),
		...(xAnchorsEnabled ? X_ANCHOR_NAMES : EMPTY_ARRAY),
		...(yAnchorsEnabled ? Y_ANCHOR_NAMES : EMPTY_ARRAY),
	];

	return {
		anchors: [
			...(cornerAnchorsEnabled ? CORNER_ANCHOR_NAMES : EMPTY_ARRAY),
			...(xAnchorsEnabled ? X_ANCHOR_NAMES : EMPTY_ARRAY),
			...(yAnchorsEnabled ? Y_ANCHOR_NAMES : EMPTY_ARRAY),
		],
		rotateEnabled,
		flipEnabled,
		borderEnabled: anchors.length > 0,
		padding: anchors.length > 0 ? 0 : (MIN_BOX_NODE_SIZE / 2) * zoom,
	};
}

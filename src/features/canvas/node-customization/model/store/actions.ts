import { atom } from 'jotai';
import { isLineNode } from '@/features/canvas/helpers/is-line-node';
import { isShapeNode } from '@/features/canvas/helpers/is-shape-node';
import { nodeSelectionStore } from '@/features/canvas/node-selection';
import { nodesStore } from '@/features/canvas/nodes';
import { localStorageStore } from '@/features/local-storage';
import { isShapeSupportsRounding } from '../helpers/is-shape-supporting-rounding';
import { defaultLineStylesAtom, defaultShapeStylesAtom } from './state';
import type {
	ColorValue,
	CornerRadiusValue,
	OpacityValue,
	StrokeStyleValue,
	StrokeWidthValue,
} from '../types';

export const setLineStroke = atom(
	null,
	(
		get,
		set,
		params: {
			strokeColor?: ColorValue;
			strokeOpacity?: OpacityValue;
			strokeStyle?: StrokeStyleValue;
			strokeWidth?: StrokeWidthValue;
		}
	) => {
		const { strokeColor, strokeOpacity, strokeStyle, strokeWidth } = params;
		const nodes = get(nodesStore.nodesAtom);
		const nodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

		if (nodeIds.size > 0) {
			let hasChanged: boolean = false;

			const updatedNodes = nodes.map(node => {
				if (!nodeIds.has(node.id) || (!isLineNode(node) && node.type !== 'DrawnLine')) {
					return node;
				}

				if (
					(strokeColor && strokeColor === node.strokeColor) ||
					(strokeOpacity && strokeOpacity === node.strokeOpacity) ||
					(strokeWidth && strokeWidth === node.strokeWidth) ||
					(strokeStyle && strokeStyle === node.strokeStyle)
				) {
					return node;
				}

				hasChanged = true;

				return { ...node, ...params };
			});

			if (hasChanged) {
				set(nodesStore.updateNodes, {
					nodes: updatedNodes,
					storageDelay: 1500,
					historyDelay: 300,
				});

				set(defaultLineStylesAtom, prev => {
					const lineStyles = { ...prev, ...params };
					set(localStorageStore.setDefaultLineStyles, { lineStyles, delay: 1500 });

					return lineStyles;
				});
			}
		}
	}
);

export const setShapeStroke = atom(
	null,
	(
		get,
		set,
		params: {
			strokeColor?: ColorValue | null;
			strokeOpacity?: OpacityValue;
			strokeStyle?: StrokeStyleValue;
			strokeWidth?: StrokeWidthValue;
		}
	) => {
		const { strokeColor, strokeOpacity, strokeStyle, strokeWidth } = params;
		const nodes = get(nodesStore.nodesAtom);
		const nodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

		if (nodeIds.size > 0) {
			let hasChanged: boolean = false;

			const updatedNodes = nodes.map(node => {
				if (!nodeIds.has(node.id) || !isShapeNode(node)) {
					return node;
				}

				if (
					(strokeColor !== undefined && strokeColor === node.strokeColor) ||
					(strokeOpacity && strokeOpacity === node.strokeOpacity) ||
					(strokeWidth && strokeWidth === node.strokeWidth) ||
					(strokeStyle && strokeStyle === node.strokeStyle)
				) {
					return node;
				}

				hasChanged = true;

				return { ...node, ...params };
			});

			if (hasChanged) {
				set(nodesStore.updateNodes, {
					nodes: updatedNodes,
					storageDelay: 1500,
					historyDelay: 300,
				});

				set(defaultShapeStylesAtom, prev => {
					const shapeStyles = { ...prev, ...params };
					set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1500 });

					return shapeStyles;
				});
			}
		}
	}
);

export const setShapeColor = atom(
	null,
	(
		get,
		set,
		params: {
			color?: ColorValue | null;
			opacity?: OpacityValue;
		}
	) => {
		const { color, opacity } = params;
		const nodes = get(nodesStore.nodesAtom);
		const nodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

		if (nodeIds.size > 0) {
			let hasChanged: boolean = false;

			const updatedNodes = nodes.map(node => {
				if (!nodeIds.has(node.id) || !isShapeNode(node)) {
					return node;
				}

				if (
					(color !== undefined && color === node.color) ||
					(opacity && opacity === node.opacity)
				) {
					return node;
				}

				hasChanged = true;

				return { ...node, ...params };
			});

			if (hasChanged) {
				set(nodesStore.updateNodes, {
					nodes: updatedNodes,
					storageDelay: 1500,
					historyDelay: 300,
				});

				set(defaultShapeStylesAtom, prev => {
					const shapeStyles = { ...prev, ...params };
					set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1500 });

					return shapeStyles;
				});
			}
		}
	}
);

export const setShapeCornerRadius = atom(null, (get, set, cornerRadius: CornerRadiusValue) => {
	const nodes = get(nodesStore.nodesAtom);
	const nodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (nodeIds.size > 0) {
		let hasChanged: boolean = false;

		const updatedNodes = nodes.map(node => {
			if (!nodeIds.has(node.id) || !isShapeSupportsRounding(node)) {
				return node;
			}

			if (
				cornerRadius[0] === node.cornerRadius[0] &&
				cornerRadius[1] === node.cornerRadius[1] &&
				cornerRadius[2] === node.cornerRadius[2] &&
				cornerRadius[3] === node.cornerRadius[3]
			) {
				return node;
			}

			hasChanged = true;

			return { ...node, cornerRadius };
		});

		if (hasChanged) {
			set(nodesStore.updateNodes, {
				nodes: updatedNodes,
				storageDelay: 1500,
				historyDelay: 300,
			});

			set(defaultShapeStylesAtom, prev => {
				const shapeStyles = { ...prev, cornerRadius };
				set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1500 });

				return shapeStyles;
			});
		}
	}
});

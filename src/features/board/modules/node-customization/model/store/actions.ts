import { atom } from 'jotai';
import { localStorageStore } from '@/features/local-storage';
import { omit } from '@/shared/helpers';
import { nodeSelectionStore } from '../../../node-selection';
import { isLine, isNodeSupportsRounding, isShape, isDrawnLine, nodesStore } from '../../../nodes';
import { isColorsEqual } from '../helpers/is-colors-equal';
import { isCornerRadiusEqual } from '../helpers/is-corner-radius-equal';
import { isStrokesEqual } from '../helpers/is-strokes-equal';
import {
	copiedLineStylesAtom,
	copiedShapesStylesAtom,
	defaultLineStylesAtom,
	defaultShapeStylesAtom,
} from './state';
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
				if (!nodeIds.has(node.id) || (!isLine(node) && !isDrawnLine(node))) {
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
					storageDelay: 1000,
					historyDelay: 200,
				});

				set(defaultLineStylesAtom, prev => {
					const lineStyles = { ...prev, ...params };
					set(localStorageStore.setDefaultLineStyles, { lineStyles, delay: 1000 });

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
				if (!nodeIds.has(node.id) || !isShape(node)) {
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
					storageDelay: 1000,
					historyDelay: 200,
				});

				set(defaultShapeStylesAtom, prev => {
					const shapeStyles = { ...prev, ...params };
					set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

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
				if (!nodeIds.has(node.id) || !isShape(node)) {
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
					storageDelay: 1000,
					historyDelay: 200,
				});

				set(defaultShapeStylesAtom, prev => {
					const shapeStyles = { ...prev, ...params };
					set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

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
			if (!nodeIds.has(node.id) || !isNodeSupportsRounding(node)) {
				return node;
			}

			if (isCornerRadiusEqual(node.cornerRadius, cornerRadius)) {
				return node;
			}

			hasChanged = true;

			return { ...node, cornerRadius };
		});

		if (hasChanged) {
			set(nodesStore.updateNodes, {
				nodes: updatedNodes,
				storageDelay: 1000,
				historyDelay: 200,
			});

			set(defaultShapeStylesAtom, prev => {
				const shapeStyles = { ...prev, cornerRadius };
				set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

				return shapeStyles;
			});
		}
	}
});

export const copyStyles = atom(null, (get, set) => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const lines = get(nodeSelectionStore.getSelectedLines);

	if (shapes.length > 0) {
		const shape = shapes[0];

		set(copiedShapesStylesAtom, {
			color: shape.color,
			opacity: shape.opacity,
			strokeColor: shape.strokeColor,
			strokeOpacity: shape.strokeOpacity,
			strokeStyle: shape.strokeStyle,
			strokeWidth: shape.strokeWidth,
			cornerRadius: isNodeSupportsRounding(shape) ? shape.cornerRadius : undefined,
		});
	}

	if (lines.length > 0) {
		const line = lines[0];

		set(copiedLineStylesAtom, {
			strokeColor: line.strokeColor,
			strokeOpacity: line.strokeOpacity,
			strokeStyle: line.strokeStyle,
			strokeWidth: line.strokeWidth,
		});
	}
});

export const pasteStyles = atom(null, (get, set) => {
	const nodes = get(nodesStore.nodesAtom);
	const nodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
	const copiedShapeStyles = get(copiedShapesStylesAtom);
	const copiedLineStyles = get(copiedLineStylesAtom);

	if (nodeIds.size === 0 || (!copiedLineStyles && !copiedShapeStyles)) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!nodeIds.has(node.id)) {
			return node;
		}

		if (copiedLineStyles && (isLine(node) || isDrawnLine(node))) {
			if (!isStrokesEqual(copiedLineStyles, node)) {
				hasChanged = true;
				return { ...node, ...copiedLineStyles };
			}
		}

		if (copiedShapeStyles && isShape(node)) {
			if (isNodeSupportsRounding(node) && copiedShapeStyles.cornerRadius) {
				if (
					!isCornerRadiusEqual(node.cornerRadius, copiedShapeStyles.cornerRadius) ||
					!isStrokesEqual(copiedShapeStyles, node) ||
					!isColorsEqual(copiedShapeStyles, node)
				) {
					hasChanged = true;
					return { ...node, ...copiedShapeStyles, cornerRadius: copiedShapeStyles.cornerRadius };
				}
			}

			if (!isStrokesEqual(copiedShapeStyles, node) || !isColorsEqual(copiedShapeStyles, node)) {
				hasChanged = true;
				return { ...node, ...omit(copiedShapeStyles, ['cornerRadius']) };
			}
		}

		return node;
	});

	if (hasChanged) {
		set(nodesStore.updateNodes, {
			nodes: updatedNodes,
			storageDelay: 1000,
			historyDelay: 200,
		});
	}

	if (copiedShapeStyles) {
		set(defaultShapeStylesAtom, prev => {
			const shapeStyles = {...copiedShapeStyles, cornerRadius: copiedShapeStyles.cornerRadius || prev.cornerRadius}

			set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

			return shapeStyles;
		});
	}

	if (copiedLineStyles) {
		set(defaultLineStylesAtom, copiedLineStyles);
		set(localStorageStore.setDefaultLineStyles, { lineStyles: copiedLineStyles, delay: 1000 });
	}
});

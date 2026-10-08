import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { localStorageStore } from '@/features/local-storage';
import { omit } from '@/shared/helpers';
import { removeMarks } from '@/shared/ui/editable';
import { nodeSelectionStore } from '../../../node-selection';
import {
	isDrawnLineNode,
	isFrameNode,
	isLineNode,
	isNodeSupportsRounding,
	isNodeSupportsText,
	isShapeNode,
	isTextNode,
	nodesStore,
} from '../../../nodes';
import {
	copiedFrameStylesAtom,
	copiedLineStylesAtom,
	copiedShapesStylesAtom,
	copiedTextNodeStylesAtom,
	defaultFrameStylesAtom,
	defaultLineStylesAtom,
	defaultShapeStylesAtom,
	defaultTextNodeStylesAtom,
} from './state';
import type {
	FrameStyles,
	LineStyles,
	ShapeFont,
	ShapeStyles,
	TextNodeStyles,
} from '../types';

export const setLineStyles = atom(null, (get, set, styles: Partial<LineStyles>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || (!isLineNode(node) && !isDrawnLineNode(node))) {
			return node;
		}

		const updatedNode = { ...node, ...styles };

		if (isEqual(updatedNode, node)) {
			return node;
		}

		hasChanged = true;

		return updatedNode;
	});

	if (hasChanged) {
		set(nodesStore.updateNodes, {
			nodes: updatedNodes,
			storageDelay: 1000,
			historyDelay: 200,
		});

		set(defaultLineStylesAtom, prev => {
			const lineStyles: LineStyles = { ...prev, ...styles };
			set(localStorageStore.setDefaultLineStyles, { lineStyles, delay: 1000 });

			return lineStyles;
		});
	}
});

export const setShapeStyles = atom(null, (get, set, styles: Partial<ShapeStyles>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || !isShapeNode(node)) {
			return node;
		}

		if (isNodeSupportsRounding(node)) {
			const updatedNode = { ...node, ...styles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		} else {
			const updatedNode = { ...node, ...omit(styles, ['cornerRadius']) };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}
	});

	if (hasChanged) {
		set(nodesStore.updateNodes, {
			nodes: updatedNodes,
			storageDelay: 1000,
			historyDelay: 200,
		});

		set(defaultShapeStylesAtom, prev => {
			const shapeStyles: ShapeStyles = { ...prev, ...styles };
			set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

			return shapeStyles;
		});
	}
});

export const setFrameStyles = atom(null, (get, set, styles: Partial<FrameStyles>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || node.type !== 'Frame') {
			return node;
		}

		const updatedNode = { ...node, ...styles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
	});

	if (hasChanged) {
		set(nodesStore.updateNodes, {
			nodes: updatedNodes,
			storageDelay: 1000,
			historyDelay: 200,
		});

		set(defaultFrameStylesAtom, prev => {
			const frameStyles: FrameStyles = { ...prev, ...styles };
			set(localStorageStore.setDefaultFrameStyles, { frameStyles, delay: 1000 });

			return frameStyles;
		});
	}
});

export const setTextStyles = atom(null, (get, set, textStyles: Partial<ShapeFont>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	if (selectedNodeIds.size === 0) {
		return;
	}

	let hasChanged: boolean = false;
	let hasShape: boolean = false;
	let hasTextNode: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || !isNodeSupportsText(node)) {
			return node;
		}

		if (isShapeNode(node)) {
			const updatedNode = { ...node, ...textStyles };

			if (textStyles.fontColor) {
				updatedNode.text = removeMarks(updatedNode.text, ['color']);
			}

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasShape = true;
			hasChanged = true;

			return updatedNode;
		}

		if (isTextNode(node)) {
			const updatedNode = { ...node, ...omit(textStyles, ['verticalTextAlign']) };

			if (textStyles.fontColor) {
				updatedNode.text = removeMarks(updatedNode.text, ['color']);
			}

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasTextNode = true;
			hasChanged = true;

			return updatedNode;
		}

		return node;
	});

	if (hasChanged) {
		set(nodesStore.updateNodes, {
			nodes: updatedNodes,
			storageDelay: 1000,
			historyDelay: 200,
		});

		if (hasShape) {
			set(defaultShapeStylesAtom, prev => {
				const shapeStyles: ShapeStyles = { ...prev, ...textStyles };
				set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

				return shapeStyles;
			});
		}

		if (hasTextNode) {
			set(defaultTextNodeStylesAtom, prev => {
				const textNodeStyles: TextNodeStyles = {
					...prev,
					...omit(textStyles, ['verticalTextAlign']),
				};
				set(localStorageStore.setDefaultTextNodeStyles, { textNodeStyles, delay: 1000 });

				return textNodeStyles;
			});
		}
	}
});

export const copyStyles = atom(null, (get, set) => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const frames = get(nodeSelectionStore.getSelectedFrames)
	const lines = get(nodeSelectionStore.getSelectedLines);
	const drawnLines = get(nodeSelectionStore.getSelectedDrawnLines)
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);
	const lineNodes = lines.length > 0 ? lines : drawnLines

	if (frames.length > 0) {
		const frame = frames[0]

		set(copiedFrameStylesAtom, {
			fillColor: frame.fillColor
		})
	}

	if (textNodes.length > 0) {
		const textNode = textNodes[0];

		set(copiedTextNodeStylesAtom, {
			fontFamily: textNode.fontFamily,
			fontColor: textNode.fontColor,
			fontSize: textNode.fontSize,
			horizontalTextAlign: textNode.horizontalTextAlign,
		});
	}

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
			fontFamily: shape.fontFamily,
			fontColor: shape.fontColor,
			fontSize: shape.fontSize,
			verticalTextAlign: shape.verticalTextAlign,
			horizontalTextAlign: shape.horizontalTextAlign,
		});
	}

	if (lineNodes.length > 0) {
		const line = lineNodes[0];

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
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
	const copiedShapeStyles = get(copiedShapesStylesAtom);
	const copiedLineStyles = get(copiedLineStylesAtom);
	const copiedTextNodeStyles = get(copiedTextNodeStylesAtom);
	const copiedFrameStyles = get(copiedFrameStylesAtom)

	if (
		selectedNodeIds.size === 0 ||
		(!copiedLineStyles && !copiedShapeStyles && !copiedTextNodeStyles && !copiedFrameStyles)
	) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id)) {
			return node;
		}

		if (copiedFrameStyles && isFrameNode(node)) {
			const updatedNode = { ...node, ...copiedFrameStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true

			return updatedNode
		}

		if (copiedLineStyles && (isLineNode(node) || isDrawnLineNode(node))) {
			const updatedNode = { ...node, ...copiedLineStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}

		if (copiedTextNodeStyles && isTextNode(node)) {
			const updatedNode = { ...node, ...copiedTextNodeStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}

		if (copiedShapeStyles && isShapeNode(node)) {
			if (isNodeSupportsRounding(node)) {
				const updatedNode = { ...node, ...omit(copiedShapeStyles, ['cornerRadius']) };

				if (isEqual(updatedNode, node)) {
					return node;
				}

				hasChanged = true;

				return updatedNode;
			} else {
				const updatedNode = { ...node, ...copiedShapeStyles };

				if (isEqual(updatedNode, node)) {
					return node;
				}

				hasChanged = true;

				return updatedNode;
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
			const shapeStyles: ShapeStyles = {
				...copiedShapeStyles,
				cornerRadius: copiedShapeStyles.cornerRadius || prev.cornerRadius,
			};

			set(localStorageStore.setDefaultShapeStyles, { shapeStyles, delay: 1000 });

			return shapeStyles;
		});
	}

	if (copiedLineStyles) {
		set(defaultLineStylesAtom, copiedLineStyles);
		set(localStorageStore.setDefaultLineStyles, { lineStyles: copiedLineStyles, delay: 1000 });
	}

	if (copiedTextNodeStyles) {
		set(defaultTextNodeStylesAtom, copiedTextNodeStyles);
		set(localStorageStore.setDefaultTextNodeStyles, {
			textNodeStyles: copiedTextNodeStyles,
			delay: 1000,
		});
	}

	if (copiedFrameStyles) {
		set(defaultFrameStylesAtom, copiedFrameStyles)
		set(localStorageStore.setDefaultFrameStyles, {
			frameStyles: copiedFrameStyles,
			delay: 1000
		})
	}
});

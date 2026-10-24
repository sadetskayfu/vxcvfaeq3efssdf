import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { localStorageStore } from '@/features/local-storage';
import { omit } from '@/shared/helpers';
import { removeMarks } from '@/shared/ui/editable';
import { nodeSelectionStore } from '../../../node-selection';
import {
	isDrawnLineNode,
	isFigureNode,
	isFrameNode,
	isImageNode,
	isLineNode,
	isNodeSupportsRounding,
	isNodeSupportsText,
	isTextNode,
	nodesStore,
} from '../../../nodes';
import {
	copiedDrawnLineStylesAtom,
	copiedFigureStylesAtom,
	copiedFrameStylesAtom,
	copiedImageStylesAtom,
	copiedLineStylesAtom,
	copiedTextNodeStylesAtom,
	defaultFigureStylesAtom,
	defaultFrameStylesAtom,
	defaultLineStylesAtom,
	defaultTextNodeStylesAtom,
} from './state';
import type {
	DrawnLineCustomization,
	FigureCustomization,
	FrameCustomization,
	LineCustomization,
	TextAlignYValue,
	TextCustomization,
} from '../types';

export const setLineStyles = atom(null, (get, set, styles: Partial<LineCustomization>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
	const selectedLinesIds = get(nodeSelectionStore.getSelectedLinesIds)

	if (selectedLinesIds.length === 0) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || !isLineNode(node)) {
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
			compareBeforeHistoryPush: true,
		});

		set(defaultLineStylesAtom, prev => {
			const lineStyles: LineCustomization = { ...prev, ...styles };

			set(localStorageStore.setDefaultLineStyles, { lineStyles, delay: 1000 });

			return lineStyles;
		});
	}
});

export const setDrawnLineStyles = atom(
	null,
	(get, set, styles: Partial<DrawnLineCustomization>) => {
		const nodes = get(nodesStore.nodesAtom);
		const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
		const selectedDrawnLinesIds = get(nodeSelectionStore.getSelectedDrawnLinesIds)

		if (selectedDrawnLinesIds.length === 0) {
			return;
		}

		let hasChanged: boolean = false;

		const updatedNodes = nodes.map(node => {
			if (!selectedNodeIds.has(node.id) || !isDrawnLineNode(node)) {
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
				compareBeforeHistoryPush: true,
			});
		}
	}
);

export const setFigureStyles = atom(null, (get, set, styles: Partial<FigureCustomization>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
	const selectedFigureIds = get(nodeSelectionStore.getSelectedFiguresIds)

	if (selectedFigureIds.length === 0) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || !isFigureNode(node)) {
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
			compareBeforeHistoryPush: true,
		});

		set(defaultFigureStylesAtom, prev => {
			const figureStyles: FigureCustomization = { ...prev, ...styles };

			set(localStorageStore.setDefaultFigureStyles, { figureStyles, delay: 1000 });

			return figureStyles;
		});
	}
});

export const setFrameStyles = atom(null, (get, set, styles: Partial<FrameCustomization>) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);
	const selectedFrameIds = get(nodeSelectionStore.getSelectedFramesIds)

	if (selectedFrameIds.length === 0) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id) || !isFrameNode(node)) {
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
			compareBeforeHistoryPush: true,
		});

		set(defaultFrameStylesAtom, prev => {
			const frameStyles: FrameCustomization = { ...prev, ...styles };

			set(localStorageStore.setDefaultFrameStyles, { frameStyles, delay: 1000 });

			return frameStyles;
		});
	}
});

export const setTextStyles = atom(
	null,
	(get, set, textStyles: Partial<TextCustomization> & { textAlignY?: TextAlignYValue }) => {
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

			if (isFigureNode(node)) {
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
				const updatedNode = { ...node, ...omit(textStyles, ['textAlignY']) };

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
				compareBeforeHistoryPush: true,
			});

			if (hasShape) {
				set(defaultFigureStylesAtom, prev => {
					const figureStyles: FigureCustomization = { ...prev, ...textStyles };

					set(localStorageStore.setDefaultFigureStyles, { figureStyles, delay: 1000 });

					return figureStyles;
				});
			}

			if (hasTextNode) {
				set(defaultTextNodeStylesAtom, prev => {
					const textNodeStyles: TextCustomization = {
						...prev,
						...omit(textStyles, ['textAlignY']),
					};
					set(localStorageStore.setDefaultTextNodeStyles, {
						textStyles: textNodeStyles,
						delay: 1000,
					});

					return textNodeStyles;
				});
			}
		}
	}
);

export const copyStyles = atom(null, (get, set) => {
	const figures = get(nodeSelectionStore.getSelectedFigures);
	const frames = get(nodeSelectionStore.getSelectedFrames);
	const lines = get(nodeSelectionStore.getSelectedLines);
	const drawnLines = get(nodeSelectionStore.getSelectedDrawnLines);
	const images = get(nodeSelectionStore.getSelectedImages);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	if (frames.length > 0) {
		const frame = frames[0];

		set(copiedFrameStylesAtom, {
			fillColor: frame.fillColor,
		});
	}

	if (textNodes.length > 0) {
		const textNode = textNodes[0];

		set(copiedTextNodeStylesAtom, {
			fontFamily: textNode.fontFamily,
			fontColor: textNode.fontColor,
			fontSize: textNode.fontSize,
			lineHeight: textNode.lineHeight,
			textAlignX: textNode.textAlignX,
		});
	}

	if (figures.length > 0) {
		const shape = figures[0];

		set(copiedFigureStylesAtom, {
			fillColor: shape.fillColor,
			fillOpacity: shape.fillOpacity,
			opacity: shape.opacity,
			strokeColor: shape.strokeColor,
			strokeOpacity: shape.strokeOpacity,
			strokeStyle: shape.strokeStyle,
			strokeWidth: shape.strokeWidth,
			cornerRadius: isNodeSupportsRounding(shape) ? shape.cornerRadius : undefined,
			fontFamily: shape.fontFamily,
			fontColor: shape.fontColor,
			fontSize: shape.fontSize,
			textAlignY: shape.textAlignY,
			textAlignX: shape.textAlignX,
			lineHeight: shape.lineHeight,
		});
	}

	if (lines.length > 0) {
		const line = lines[0];

		set(copiedLineStylesAtom, {
			strokeColor: line.strokeColor,
			strokeOpacity: line.strokeOpacity,
			strokeStyle: line.strokeStyle,
			strokeWidth: line.strokeWidth,
			rounded: line.rounded,
			endHead: line.endHead,
			startHead: line.startHead,
		});
	}

	if (drawnLines.length > 0) {
		const line = drawnLines[0];

		set(copiedDrawnLineStylesAtom, {
			strokeColor: line.strokeColor,
			strokeOpacity: line.strokeOpacity,
			strokeStyle: line.strokeStyle,
			strokeWidth: line.strokeWidth,
		});
	}

	if (images.length > 0) {
		const image = images[0];

		set(copiedImageStylesAtom, {
			cornerRadius: image.cornerRadius,
			opacity: image.opacity,
		});
	}
});

export const pasteStyles = atom(null, (get, set) => {
	const nodes = get(nodesStore.nodesAtom);
	const selectedNodeIds = get(nodeSelectionStore.selectedNodeIdsAtom);

	const copiedFigureStyles = get(copiedFigureStylesAtom);
	const copiedLineStyles = get(copiedLineStylesAtom);
	const copiedTextNodeStyles = get(copiedTextNodeStylesAtom);
	const copiedFrameStyles = get(copiedFrameStylesAtom);
	const copiedImageStyles = get(copiedImageStylesAtom);
	const copiedDrawnLineStyles = get(copiedDrawnLineStylesAtom);

	if (
		selectedNodeIds.size === 0 ||
		(!copiedLineStyles &&
			!copiedFigureStyles &&
			!copiedTextNodeStyles &&
			!copiedFrameStyles &&
			!copiedDrawnLineStyles &&
			!copiedImageStyles)
	) {
		return;
	}

	let hasChanged: boolean = false;

	const updatedNodes = nodes.map(node => {
		if (!selectedNodeIds.has(node.id)) {
			return node;
		}

		if (isFrameNode(node) && copiedFrameStyles) {
			const updatedNode = { ...node, ...copiedFrameStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}

		if (isLineNode(node) && copiedLineStyles) {
			const updatedNode = { ...node, ...copiedLineStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}

		if (isTextNode(node) && copiedTextNodeStyles) {
			const updatedNode = { ...node, ...copiedTextNodeStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}

		if (isFigureNode(node) && copiedFigureStyles) {
			if (isNodeSupportsRounding(node)) {
				const updatedNode = { ...node, ...copiedFigureStyles };

				if (isEqual(updatedNode, node)) {
					return node;
				}

				hasChanged = true;

				return updatedNode;
			} else {
				const updatedNode = { ...node, ...omit(copiedFigureStyles, ['cornerRadius']) };

				if (isEqual(updatedNode, node)) {
					return node;
				}

				hasChanged = true;

				return updatedNode;
			}
		}

		if (isImageNode(node) && copiedImageStyles) {
			const updatedNode = { ...node, ...copiedImageStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

			hasChanged = true;

			return updatedNode;
		}

		if (isDrawnLineNode(node) && copiedDrawnLineStyles) {
			const updatedNode = { ...node, ...copiedDrawnLineStyles };

			if (isEqual(updatedNode, node)) {
				return node;
			}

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
	}

	if (copiedFigureStyles) {
		set(defaultFigureStylesAtom, copiedFigureStyles);
		set(localStorageStore.setDefaultFigureStyles, {
			figureStyles: copiedFigureStyles,
			delay: 1000,
		});
	}

	if (copiedLineStyles) {
		set(defaultLineStylesAtom, copiedLineStyles);
		set(localStorageStore.setDefaultLineStyles, { lineStyles: copiedLineStyles, delay: 1000 });
	}

	if (copiedTextNodeStyles) {
		set(defaultTextNodeStylesAtom, copiedTextNodeStyles);
		set(localStorageStore.setDefaultTextNodeStyles, {
			textStyles: copiedTextNodeStyles,
			delay: 1000,
		});
	}

	if (copiedFrameStyles) {
		set(defaultFrameStylesAtom, copiedFrameStyles);
		set(localStorageStore.setDefaultFrameStyles, {
			frameStyles: copiedFrameStyles,
			delay: 1000,
		});
	}
});

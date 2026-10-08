import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { hexToRgb, myBoardsStore, rgbToRgba } from '@/features/my-boards';
import { nodeSelectionStore } from '../../../node-selection';
import { isNodeSupportsRounding } from '../../../nodes';
import {
	copiedFrameStylesAtom,
	copiedLineStylesAtom,
	copiedShapesStylesAtom,
	copiedTextNodeStylesAtom,
	editableNodeIdAtom,
} from './state';
import type {
	ColorValue,
	CornerRadiusValue,
	FontFamilyValue,
	HorizontalTextAlignValue,
	OpacityValue,
	VerticalTextAlignValue,
} from '../types';

export const getColor = atomFamily(
	({ value, opacity }: { value: ColorValue | null; opacity: OpacityValue }) =>
		atom(get => {
			if (value === null) {
				return 'transparent';
			}

			const colors = get(myBoardsStore.boardColorsAtom);
			const hex = colors[value].hex;

			return rgbToRgba(hexToRgb(hex), opacity);
		}),
	(a, b) => a.value === b.value && a.opacity === b.opacity
);

export const getLineStroke = atom(get => {
	const lines = get(nodeSelectionStore.getSelectedLines);
	const drawnLines = get(nodeSelectionStore.getSelectedDrawnLines);

	const firstLine = lines.length > 0 ? lines[0] : drawnLines[0];

	return {
		color: firstLine?.strokeColor ?? 1,
		opacity: firstLine?.strokeOpacity ?? 1,
		width: firstLine?.strokeWidth ?? 1,
		style: firstLine?.strokeStyle ?? 'solid',
	};
});

export const getShapeStroke = atom(get => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const firstShape = shapes[0];

	return {
		color: firstShape?.strokeColor ?? null,
		opacity: firstShape?.strokeOpacity ?? 1,
		width: firstShape?.strokeWidth ?? 1,
		style: firstShape?.strokeStyle ?? 'solid',
	};
});

export const getShapeCornerRadius = atom((get): CornerRadiusValue => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);

	if (shapes.length > 0) {
		const shape = shapes.find(shape => isNodeSupportsRounding(shape));

		if (shape) {
			return shape.cornerRadius;
		}
	}

	return [0, 0, 0, 0];
});

export const getShapeColor = atom((get): { color: ColorValue | null; opacity: OpacityValue } => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);

	if (shapes.length > 0) {
		return {
			color: shapes[0].color,
			opacity: shapes[0].opacity,
		};
	}

	return {
		color: null,
		opacity: 1,
	};
});

export const getFrameColor = atom((get): ColorValue | null => {
	const frames = get(nodeSelectionStore.getSelectedFrames);

	if (frames.length > 0) {
		return frames[0].fillColor
	}

	return null
});

export const getTextColor = atom((get): ColorValue => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = textNodes.length > 0 ? textNodes[0] : shapes.length > 0 ? shapes[0] : null;

	return node ? node.fontColor : 1;
});

export const getFontFamily = atom((get): FontFamilyValue => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = textNodes.length > 0 ? textNodes[0] : shapes.length > 0 ? shapes[0] : null;

	return node ? node.fontFamily : 'Arial';
});

export const getFontSize = atom((get): number => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = textNodes.length > 0 ? textNodes[0] : shapes.length > 0 ? shapes[0] : null;

	return node ? Math.round(node.fontSize) : 16;
});

export const getHorizontalTextAlign = atom((get): HorizontalTextAlignValue => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = shapes.length > 0 ? shapes[0] : textNodes.length > 0 ? textNodes[0] : null;

	if (node) {
		return node.horizontalTextAlign;
	}

	return 'center';
});

export const getVerticalTextAlign = atom((get): VerticalTextAlignValue => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);

	const node = shapes.length > 0 ? shapes[0] : null;

	if (node) {
		return node.verticalTextAlign;
	}

	return 'middle';
});

export const hasCopiedLineStyles = atom(get => {
	const copiedStyles = get(copiedLineStylesAtom);

	return Boolean(copiedStyles);
});

export const hasCopiedShapeStyles = atom(get => {
	const copiedStyles = get(copiedShapesStylesAtom);

	return Boolean(copiedStyles);
});

export const hasCopiedTextNodeStyles = atom(get => {
	const copiedStyles = get(copiedTextNodeStylesAtom);

	return Boolean(copiedStyles);
});

export const hasCopiedFrameStyles = atom(get => {
	const copiedStyles = get(copiedFrameStylesAtom);

	return Boolean(copiedStyles);
});

export const isNodeEditing = atomFamily((nodeId: string) =>
	atom(get => {
		const editableNodeId = get(editableNodeIdAtom);

		return editableNodeId === nodeId;
	})
);

export const hasEditableNode = atom(get => {
	return Boolean(get(editableNodeIdAtom));
});

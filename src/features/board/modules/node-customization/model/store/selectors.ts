import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { hexToRgb, myBoardsStore, rgbToRgba } from '@/features/my-boards';
import { nodeSelectionStore } from '../../../node-selection';
import { isNodeSupportsRounding } from '../../../nodes';
import {
	copiedDrawnLineStylesAtom,
	copiedFigureStylesAtom,
	copiedFrameStylesAtom,
	copiedImageStylesAtom,
	copiedLineStylesAtom,
	copiedTextNodeStylesAtom,
} from './state';
import type {
	ColorValue,
	CornerRadiusValue,
	FontFamilyValue,
	OpacityValue,
	TextAlignXValue,
	TextAlignYValue,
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

export const getFigureStroke = atom(get => {
	const figures = get(nodeSelectionStore.getSelectedFigures);
	const firstFigure = figures[0];

	return {
		color: firstFigure?.strokeColor ?? null,
		opacity: firstFigure?.strokeOpacity ?? 1,
		width: firstFigure?.strokeWidth ?? 1,
		style: firstFigure?.strokeStyle ?? 'solid',
	};
});

export const getFigureCornerRadius = atom((get): CornerRadiusValue => {
	const figures = get(nodeSelectionStore.getSelectedFigures);

	if (figures.length > 0) {
		const figure = figures.find(figure => isNodeSupportsRounding(figure));

		if (figure && figure.cornerRadius) {
			return figure.cornerRadius;
		}
	}

	return [0, 0, 0, 0];
});

export const getFigureFillColor = atom(
	(get): { color: ColorValue | null; opacity: OpacityValue } => {
		const figures = get(nodeSelectionStore.getSelectedFigures);

		if (figures.length > 0) {
			return {
				color: figures[0].fillColor,
				opacity: figures[0].fillOpacity,
			};
		}

		return {
			color: null,
			opacity: 1,
		};
	}
);

export const getFrameFillColor = atom((get): ColorValue | null => {
	const frames = get(nodeSelectionStore.getSelectedFrames);

	if (frames.length > 0) {
		return frames[0].fillColor;
	}

	return null;
});

export const getTextColor = atom((get): ColorValue => {
	const figures = get(nodeSelectionStore.getSelectedFigures);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = textNodes.length > 0 ? textNodes[0] : figures.length > 0 ? figures[0] : null;

	return node ? node.fontColor : 1;
});

export const getFontFamily = atom((get): FontFamilyValue => {
	const figures = get(nodeSelectionStore.getSelectedFigures);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = textNodes.length > 0 ? textNodes[0] : figures.length > 0 ? figures[0] : null;

	return node ? node.fontFamily : 'Turret Road';
});

export const getFontSize = atom((get): number => {
	const figures = get(nodeSelectionStore.getSelectedFigures);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = textNodes.length > 0 ? textNodes[0] : figures.length > 0 ? figures[0] : null;

	return node ? Math.round(node.fontSize) : 16;
});

export const getTextAlignX = atom((get): TextAlignXValue => {
	const figures = get(nodeSelectionStore.getSelectedFigures);
	const textNodes = get(nodeSelectionStore.getSelectedTextNodes);

	const node = figures.length > 0 ? figures[0] : textNodes.length > 0 ? textNodes[0] : null;

	if (node) {
		return node.textAlignX;
	}

	return 'center';
});

export const getTextAlignY = atom((get): TextAlignYValue => {
	const figures = get(nodeSelectionStore.getSelectedFigures);

	const node = figures.length > 0 ? figures[0] : null;

	if (node) {
		return node.textAlignY;
	}

	return 'middle';
});

export const hasCopiedLineStyles = atom(get => {
	const copiedStyles = get(copiedLineStylesAtom);

	return Boolean(copiedStyles);
});

export const hasCopiedDrawnLineStyles = atom(get => {
	const copiedStyles = get(copiedDrawnLineStylesAtom);

	return Boolean(copiedStyles);
});

export const hasCopiedFigureStyles = atom(get => {
	const copiedStyles = get(copiedFigureStylesAtom);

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

export const hasCopiedImageStyles = atom(get => {
	const copiedStyles = get(copiedImageStylesAtom);

	return Boolean(copiedStyles);
});

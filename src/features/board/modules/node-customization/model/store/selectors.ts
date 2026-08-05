import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { hexToRgb, myBoardsStore, rgbToRgba } from '@/features/my-boards';
import { nodeSelectionStore } from '../../../node-selection';
import { isNodeSupportsRounding } from '../../../nodes';
import { copiedLineStylesAtom, copiedShapesStylesAtom } from './state';
import type { ColorValue, CornerRadiusValue, OpacityValue } from '../types';

export const getColor = atomFamily(
	({ value, opacity }: { value: ColorValue | null; opacity: OpacityValue }) =>
		atom(get => {
			if (value === null) {
				return 'transparent';
			}

			const colors = get(myBoardsStore.boardColorsAtom);
			const hex = colors[value].hex

			return rgbToRgba(hexToRgb(hex), opacity)
		}),
	(a, b) => a.value === b.value && a.opacity === b.opacity
);

export const getLineStroke = atom(get => {
	const lines = get(nodeSelectionStore.getSelectedLines);
	const firstLine = lines[0];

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

export const hasShapeSupportsRounding = atom(get => {
	const shapes = get(nodeSelectionStore.getSelectedShapes);
	const shape = shapes.find(shape => isNodeSupportsRounding(shape));

	return Boolean(shape);
});

export const hasCopiedLineStyles = atom(get => {
	const copiedStyles = get(copiedLineStylesAtom);

	return Boolean(copiedStyles);
});

export const hasCopiedShapeStyles = atom(get => {
	const copiedStyles = get(copiedShapesStylesAtom);

	return Boolean(copiedStyles);
});

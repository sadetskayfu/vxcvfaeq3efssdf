import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { nodeSelectionStore } from '@/features/canvas/node-selection';
import { myBoardsStore } from '@/features/my-boards';
import { applyOpacityToColor } from '../helpers/apply-opacity-to-color';
import { isShapeSupportsRounding } from '../helpers/is-shape-supporting-rounding';
import type { ColorValue, CornerRadiusValue, OpacityValue } from '../types';

export const getColor = atomFamily(
	({ value, opacity }: { value: ColorValue | null; opacity: OpacityValue }) =>
		atom(get => {
			if (value === null) {
				return 'transparent';
			}

			const colors = get(myBoardsStore.boardColorsAtom);

			const rgb = colors[value].rgb;
			const rgba = applyOpacityToColor(rgb, opacity);

			return rgba;
		}),
	(a, b) => a.value === b.value && a.opacity === b.opacity
);

export const getLineStroke = atom(get => {
	const lines = get(nodeSelectionStore.selectedLines);
	const firstLine = lines[0];

	return {
		color: firstLine?.strokeColor ?? 1,
		opacity: firstLine?.strokeOpacity ?? 1,
		width: firstLine?.strokeWidth ?? 1,
		style: firstLine?.strokeStyle ?? 'solid',
	};
});

export const getShapeStroke = atom(get => {
	const shapes = get(nodeSelectionStore.selectedShapes);
	const firstShape = shapes[0];

	return {
		color: firstShape?.strokeColor ?? null,
		opacity: firstShape?.strokeOpacity ?? 1,
		width: firstShape?.strokeWidth ?? 1,
		style: firstShape?.strokeStyle ?? 'solid',
	};
});

export const getShapeCornerRadius = atom((get): CornerRadiusValue => {
	const shapes = get(nodeSelectionStore.selectedShapes);

	if (shapes.length > 0) {
		const shape = shapes.find(shape => isShapeSupportsRounding(shape));

		if (shape) {
			return shape.cornerRadius;
		}
	}

	return [0, 0, 0, 0];
});

export const getShapeColor = atom((get): { color: ColorValue | null; opacity: OpacityValue } => {
	const shapes = get(nodeSelectionStore.selectedShapes);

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

export const hasShapeSupportingRounding = atom(get => {
	const shapes = get(nodeSelectionStore.selectedShapes);
	const shape = shapes.find(shape => isShapeSupportsRounding(shape));

	return Boolean(shape);
});

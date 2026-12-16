import { atom } from 'jotai';
import type { ColorsArray } from '../../model/color';

export const DEFAULT_COLOR_PRESETS: ColorsArray = [
	{ type: 'solid', rgba: { r: 150, g: 120, b: 100, a: 1 } },
	{ type: 'solid', rgba: { r: 150, g: 100, b: 100, a: 1 } },
	{ type: 'solid', rgba: { r: 100, g: 100, b: 100, a: 1 } },
	{ type: 'solid', rgba: { r: 100, g: 100, b: 100, a: 1 } },
	{ type: 'solid', rgba: { r: 100, g: 100, b: 100, a: 1 } },
	{
		type: 'linear',
		angle: 100,
		stops: [
			{ rgba: { r: 100, g: 100, b: 100, a: 1 }, position: 0 },
			{ rgba: { r: 100, g: 100, b: 100, a: 1 }, position: 100 },
		],
	},
	{
		type: 'radial',
		position: { x: 50, y: 50 },
		stops: [
			{ rgba: { r: 100, g: 100, b: 100, a: 1 }, position: 0 },
			{ rgba: { r: 100, g: 100, b: 100, a: 1 }, position: 100 },
		],
	},
];

export const colorPresetsAtom = atom<ColorsArray>(DEFAULT_COLOR_PRESETS);

import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { colorToCss } from '../../utils/colors';
import { colorPresetsAtom } from './store';

export const getColorPresetByIndex = atomFamily((index: number) =>
	atom(get => {
		const presets = get(colorPresetsAtom);

		return presets[index];
	})
);

export const getColorCssStringByIndex = atomFamily((index: number | null | undefined) =>
	atom(get => {
		if (typeof index !== 'number') {
			return '';
		}

		const preset = get(getColorPresetByIndex(index));

		if (!preset) {
			return '';
		}

		return colorToCss(preset);
	})
);

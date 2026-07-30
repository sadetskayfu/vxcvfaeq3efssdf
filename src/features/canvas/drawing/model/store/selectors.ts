import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { activeDrawingPresetIndex, drawingPresets } from './state';

export const getDrawingPresetByIndex = atomFamily((index: number) =>
	atom(get => {
		const presets = get(drawingPresets);

		return presets[index];
	})
);

export const getActivePreset = atom(get => {
	const presets = get(drawingPresets);
	const activeIndex = get(activeDrawingPresetIndex);

	return presets[activeIndex];
});

export const getIsActiveDrawingPreset = atomFamily((index: number) =>
	atom(get => {
		const activeIndex = get(activeDrawingPresetIndex);

		return activeIndex === index;
	})
);

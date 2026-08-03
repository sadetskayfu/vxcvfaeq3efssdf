import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { activeDrawingPresetIndexAtom, drawingPresetsAtom } from './state';

export const getDrawingPresetByIndex = atomFamily((index: number) =>
	atom(get => {
		const presets = get(drawingPresetsAtom);

		return presets[index];
	})
);

export const getActivePreset = atom(get => {
	const presets = get(drawingPresetsAtom);
	const activeIndex = get(activeDrawingPresetIndexAtom);

	return presets[activeIndex];
});

export const isActiveDrawingPreset = atomFamily((index: number) =>
	atom(get => {
		const activeIndex = get(activeDrawingPresetIndexAtom);

		return activeIndex === index;
	})
);

import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { activeDrawingPresetIndexAtom, drawingPresetsAtom } from './state';

export const getDrawingPresetsLength = atom(get => {
	return get(drawingPresetsAtom).length;
});

export const getDrawingPresetsIndexList = atom(get => {
	const presetsLength = get(getDrawingPresetsLength);

	return Array.from({ length: presetsLength }, (_, i) => i);
});

export const getDrawingPresetByIndex = atomFamily((index: number) =>
	atom(get => {
		const presets = get(drawingPresetsAtom);

		return presets[index];
	})
);

export const getActiveDrawingPreset = atom(get => {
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

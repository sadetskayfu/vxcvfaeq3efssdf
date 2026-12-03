import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { colorPresetsAtom } from './store';
import type { Color, ColorsArray } from '../../model/color';

export const setColorPresets = atom(null, (get, set, colors: ColorsArray) => {
	const activeBoardId = get(myBoardsStore.activeBoardIdAtom);

	set(colorPresetsAtom, colors);

	if (activeBoardId) {
		myLocalStorage.setItem({
			item: colors,
			key: myLocalStorage.getKey([myLocalStorage.keys.ColorPresets, activeBoardId]),
		});
	}
});

export const updateColorPresetByIndex = atom(
	null,
	(get, set, { color, index }: { color: Color; index: number }) => {
		const activeBoardId = get(myBoardsStore.activeBoardIdAtom);
		const presets = get(colorPresetsAtom);

		if (index < 0 || index >= presets.length) {
			return;
		}
		if (isEqual(presets[index], color)) {
			return;
		}

		const newPresets = [...presets];
		newPresets[index] = color;

		set(colorPresetsAtom, newPresets);

		if (activeBoardId) {
			myLocalStorage.setItem({
				item: newPresets,
				key: myLocalStorage.getKey([myLocalStorage.keys.ColorPresets, activeBoardId]),
			});
		}
	}
);
